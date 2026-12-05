import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type {
  ModelProviderType,
  ModelRouterConfig,
  ModelSlotConfig,
  ModelSlotKey,
  ModelSlotTestRequest,
  ModelSlotTestResponse,
  ModelStatusSummary,
  UpdateModelRouterRequest,
} from '@mombench/shared-contract';
import { sharedLocalOcr } from './ocr.ts';

function configureGlobalKeepAliveDispatcher(): void {
  try {
    // Initialize Node 24's built-in undici dispatcher and set 60s/120s HTTP Keep-Alive pool
    new Request('http://127.0.0.1');
    const sym = Symbol.for('undici.globalDispatcher.1');
    const g = globalThis as Record<
      symbol,
      { constructor?: new (opts: Record<string, unknown>) => unknown } | undefined
    >;
    const current = g[sym];
    const AgentCtor = current?.constructor;
    if (typeof AgentCtor === 'function') {
      g[sym] = new AgentCtor({
        keepAliveTimeout: 60_000,
        keepAliveMaxTimeout: 120_000,
        connections: 32,
      }) as { constructor?: new (opts: Record<string, unknown>) => unknown };
    }
  } catch {
    // Fall back safely to default global fetch dispatcher
  }
}

configureGlobalKeepAliveDispatcher();

interface StoredSlotSecret {
  provider: ModelProviderType;
  baseUrl: string;
  model: string;
  apiKey?: string;
  temperature?: number;
  timeoutMs?: number;
  enabled: boolean;
}

interface StoredRouterVault {
  fallbackSub2ApiBaseUrl: string;
  fallbackSub2ApiKey?: string;
  slots: Record<ModelSlotKey, StoredSlotSecret>;
  updatedAt: string;
  _archived_grok?: unknown;
  [extraKey: string]: unknown;
}

export interface ChatCompletionInput {
  slot: ModelSlotKey;
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  imageBase64?: string;
  expectJson?: boolean;
  maxTokens?: number;
}

export interface ChatCompletionOutput {
  content: string;
  providerUsed: ModelProviderType;
  modelUsed: string;
  usingFallback: boolean;
  latencyMs: number;
}

export type ChatStreamEvent =
  | {
      type: 'delta';
      delta: string;
      providerUsed: ModelProviderType;
      modelUsed: string;
      usingFallback: boolean;
    }
  | {
      type: 'done';
      content: string;
      providerUsed: ModelProviderType;
      modelUsed: string;
      usingFallback: boolean;
      latencyMs: number;
    };

const DEFAULT_SUB2API_BASE =
  process.env.MOMBENCH_FALLBACK_BASE_URL ||
  process.env.MOMBENCH_SUB2API_BASE_URL ||
  'http://127.0.0.1:8180/v1';

/**
 * STRICT COST GUARDRAIL:
 * For DeepSeek endpoints or models, ONLY allow `deepseek-flash`!
 * Never permit any Pro or Reasoner model.
 */
export function enforceModelCostGuardrail(rawModel: string, baseUrl = ''): string {
  const trimmed = (rawModel || '').trim();
  const lowerModel = trimmed.toLowerCase();
  const lowerUrl = (baseUrl || '').toLowerCase();
  if (lowerUrl.includes('deepseek.com') || lowerModel.startsWith('deepseek')) {
    return 'deepseek-flash';
  }
  return trimmed;
}

const SLOT_METADATA: Record<
  ModelSlotKey,
  {
    label: string;
    description: string;
    defaultProvider: ModelProviderType;
    defaultBaseUrl: string;
    defaultModel: string;
    fallbackSub2Model: string;
    temperature: number;
    timeoutMs: number;
  }
> = {
  clinical_rigor: {
    label: '临床循证判读与辟谣中枢',
    description: '产检报告/B超解读、网帖辟谣，以及日常聊天涉医问题自动升舱（gpt-6-luna 原生专线 + 家庭 gpt-5.6 兜底）',
    defaultProvider: 'openai_compatible',
    defaultBaseUrl: DEFAULT_SUB2API_BASE,
    defaultModel: 'gpt-5.6',
    fallbackSub2Model: 'gpt-5.6',
    temperature: 0.2,
    timeoutMs: 65000,
  },
  warm_companion: {
    label: '日常情绪陪伴与暖胃食谱',
    description: '日常情绪倾诉、孕反安抚与地道家常孕期食谱（claude-sonnet-4.5 温柔流式专线，自动级联 deepseek-flash）',
    defaultProvider: 'openai_compatible',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-flash',
    fallbackSub2Model: 'gpt-5.6',
    temperature: 0.55,
    timeoutMs: 45000,
  },
  fast_vision_scan: {
    label: '配料表识字扫雷与菜品视觉',
    description: '本地 RapidOCR 极速识字扫雷（~2s）+ 无字菜品照片 gpt-6-luna 原生多模态视觉深扫',
    defaultProvider: 'openai_compatible',
    defaultBaseUrl: DEFAULT_SUB2API_BASE,
    defaultModel: 'gpt-5.6',
    fallbackSub2Model: 'gpt-5.6',
    temperature: 0.15,
    timeoutMs: 45000,
  },
  nutrition_text: {
    label: '极速配料文字与营养环闪判',
    description: '本地 RapidOCR 配料文字秒判与三餐六维温和滋养环（deepseek-flash 极速闪判）',
    defaultProvider: 'openai_compatible',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-flash',
    fallbackSub2Model: 'gpt-5.6',
    temperature: 0.35,
    timeoutMs: 35000,
  },
};

const SLOT_KEYS = Object.keys(SLOT_METADATA) as ModelSlotKey[];

function mapSlots<T>(build: (key: ModelSlotKey) => T): Record<ModelSlotKey, T> {
  return Object.fromEntries(SLOT_KEYS.map((key) => [key, build(key)])) as Record<ModelSlotKey, T>;
}

export function maskSecretKey(rawKey?: string): string | undefined {
  if (!rawKey || !rawKey.trim()) return undefined;
  const trimmed = rawKey.trim();
  if (trimmed.startsWith('sk-ant-')) return 'sk-ant-***';
  if (trimmed.startsWith('sk-')) return 'sk-***';
  if (trimmed.startsWith('AIza')) return 'AIza***';
  return 'sk-***';
}

function parseDataUrlImage(imageInput: string): { mimeType: string; base64Data: string; dataUrl: string } {
  const trimmed = imageInput.trim();
  const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
  if (match) {
    return {
      mimeType: match[1]!,
      base64Data: match[2]!.replace(/\s+/g, ''),
      dataUrl: `data:${match[1]!};base64,${match[2]!.replace(/\s+/g, '')}`,
    };
  }
  const cleanB64 = trimmed.replace(/\s+/g, '');
  const mimeType = cleanB64.startsWith('/9j/')
    ? 'image/jpeg'
    : cleanB64.startsWith('iVBOR')
      ? 'image/png'
      : cleanB64.startsWith('UklGR')
        ? 'image/webp'
        : 'image/jpeg';
  return {
    mimeType,
    base64Data: cleanB64,
    dataUrl: `data:${mimeType};base64,${cleanB64}`,
  };
}

export function extractJsonFromModelText<T>(rawText: string, fallback: T): T {
  const text = rawText.trim();
  if (!text) return fallback;
  try {
    return JSON.parse(text) as T;
  } catch {
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch?.[1]) {
      try {
        return JSON.parse(fenceMatch[1].trim()) as T;
      } catch {
        // Continue to brace extraction
      }
    }
    const firstObj = text.indexOf('{');
    const lastObj = text.lastIndexOf('}');
    if (firstObj !== -1 && lastObj > firstObj) {
      try {
        return JSON.parse(text.slice(firstObj, lastObj + 1)) as T;
      } catch {
        // Ignore
      }
    }
    const firstArr = text.indexOf('[');
    const lastArr = text.lastIndexOf(']');
    if (firstArr !== -1 && lastArr > firstArr) {
      try {
        return JSON.parse(text.slice(firstArr, lastArr + 1)) as T;
      } catch {
        // Ignore
      }
    }
    return fallback;
  }
}

async function fetchWithTransientRetry(
  url: string,
  init: Omit<RequestInit, 'signal'>,
  timeoutMs: number
): Promise<Response> {
  const backoffDelays = [500, 1500];
  let lastError: unknown;
  for (let attempt = 0; attempt <= backoffDelays.length; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      });
      if ((res.status === 429 || res.status >= 502) && attempt < backoffDelays.length) {
        await res.text().catch(() => '');
        await new Promise((resolve) => setTimeout(resolve, backoffDelays[attempt]));
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < backoffDelays.length) {
        await new Promise((resolve) => setTimeout(resolve, backoffDelays[attempt]));
        continue;
      }
      throw err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Model fetch failed');
}

async function* iterateSseDataLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string, void, unknown> {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newlineIdx = buffer.indexOf('\n');
      while (newlineIdx !== -1) {
        const line = buffer.slice(0, newlineIdx).trim();
        buffer = buffer.slice(newlineIdx + 1);
        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim();
          if (payload) {
            yield payload;
          }
        }
        newlineIdx = buffer.indexOf('\n');
      }
    }
    buffer += decoder.decode();
    for (const raw of buffer.split('\n')) {
      const line = raw.trim();
      if (line.startsWith('data:')) {
        const payload = line.slice(5).trim();
        if (payload) {
          yield payload;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export class PregnancyModelRouter {
  private readonly vaultPath: string;
  private vault: StoredRouterVault;
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;

  constructor(dataDir: string) {
    const privateDir = path.join(dataDir, 'private');
    mkdirSync(privateDir, { recursive: true, mode: 0o700 });
    try {
      chmodSync(privateDir, 0o700);
    } catch {
      // Windows NTFS ignore
    }
    this.vaultPath = path.join(privateDir, 'models.json');
    this.vault = this.loadOrInitializeVault();

    // Warm local RapidOCR sidecar & TLS keep-alive sockets in background
    sharedLocalOcr.startIfNeeded();
    this.startBackgroundTlsWarmup();
  }

  private startBackgroundTlsWarmup(): void {
    const pingWarmEndpoints = () => {
      const hasDeepSeek = SLOT_KEYS.some((k) => {
        const s = this.vault.slots[k];
        return s.enabled !== false && s.apiKey && s.baseUrl.includes('api.deepseek.com');
      });
      if (hasDeepSeek) {
        fetch('https://api.deepseek.com/v1/models', {
          method: 'HEAD',
          signal: AbortSignal.timeout(4000),
        })
          .then((r) => r.arrayBuffer().catch(() => null))
          .catch(() => null);
      }

      const customOrigin = SLOT_KEYS.map((k) => this.vault.slots[k])
        .filter((s) => s.enabled !== false && s.apiKey && s.baseUrl.startsWith('https://') && !s.baseUrl.includes('api.deepseek.com'))
        .map((s) => {
          try {
            return new URL(s.baseUrl).origin;
          } catch {
            return '';
          }
        })
        .find(Boolean);
      if (customOrigin) {
        fetch(`${customOrigin}/v1/models`, {
          method: 'HEAD',
          signal: AbortSignal.timeout(4000),
        })
          .then((r) => r.arrayBuffer().catch(() => null))
          .catch(() => null);
      }
    };

    queueMicrotask(pingWarmEndpoints);
    this.keepAliveTimer = setInterval(pingWarmEndpoints, 45_000);
    this.keepAliveTimer.unref?.();
  }

  public close(): void {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private tryHydrateEnvFallbackApi(): { baseUrl?: string; apiKey?: string } {
    const apiKey = process.env.MOMBENCH_FALLBACK_API_KEY || process.env.MOMBENCH_SUB2API_KEY;
    const baseUrl = process.env.MOMBENCH_FALLBACK_BASE_URL || process.env.MOMBENCH_SUB2API_BASE_URL;
    if (apiKey) {
      return {
        baseUrl: baseUrl || DEFAULT_SUB2API_BASE,
        apiKey,
      };
    }
    return {};
  }

  private createDefaultVault(): StoredRouterVault {
    const hydrated = this.tryHydrateEnvFallbackApi();
    const baseUrl = hydrated.baseUrl || DEFAULT_SUB2API_BASE;
    return {
      fallbackSub2ApiBaseUrl: baseUrl,
      fallbackSub2ApiKey: hydrated.apiKey,
      slots: mapSlots((key) => {
        const meta = SLOT_METADATA[key];
        return {
          provider: meta.defaultProvider,
          baseUrl: key === 'clinical_rigor' || key === 'fast_vision_scan' ? baseUrl : meta.defaultBaseUrl,
          model: meta.defaultModel,
          temperature: meta.temperature,
          timeoutMs: meta.timeoutMs,
          enabled: true,
        };
      }),
      updatedAt: new Date().toISOString(),
    };
  }

  private loadOrInitializeVault(): StoredRouterVault {
    let loaded: Partial<StoredRouterVault> | null = null;
    if (existsSync(this.vaultPath)) {
      try {
        loaded = JSON.parse(readFileSync(this.vaultPath, 'utf8')) as Partial<StoredRouterVault>;
      } catch {
        loaded = null;
      }
    }
    const defaults = this.createDefaultVault();
    if (!loaded) {
      this.persistVault(defaults);
      return defaults;
    }

    const extraPreserved: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(loaded)) {
      if (!['fallbackSub2ApiBaseUrl', 'fallbackSub2ApiKey', 'slots', 'updatedAt'].includes(k)) {
        extraPreserved[k] = v;
      }
    }

    const merged: StoredRouterVault = {
      ...extraPreserved,
      fallbackSub2ApiBaseUrl: loaded.fallbackSub2ApiBaseUrl || defaults.fallbackSub2ApiBaseUrl,
      fallbackSub2ApiKey: loaded.fallbackSub2ApiKey || defaults.fallbackSub2ApiKey,
      slots: mapSlots((key) => {
        const combined = { ...defaults.slots[key], ...loaded.slots?.[key] };
        combined.model = enforceModelCostGuardrail(combined.model, combined.baseUrl);
        return combined;
      }),
      updatedAt: loaded.updatedAt || defaults.updatedAt,
    };

    if (!merged.fallbackSub2ApiKey && defaults.fallbackSub2ApiKey) {
      merged.fallbackSub2ApiKey = defaults.fallbackSub2ApiKey;
    }
    for (const k of SLOT_KEYS) {
      if ((merged.slots[k].timeoutMs ?? 0) < SLOT_METADATA[k].timeoutMs) {
        merged.slots[k].timeoutMs = SLOT_METADATA[k].timeoutMs;
      }
    }
    this.persistVault(merged);
    return merged;
  }

  private persistVault(vault: StoredRouterVault): void {
    const tempPath = this.vaultPath + '.tmp';
    writeFileSync(tempPath, JSON.stringify(vault, null, 2), { encoding: 'utf8', mode: 0o600 });
    renameSync(tempPath, this.vaultPath);
    try {
      chmodSync(this.vaultPath, 0o600);
    } catch {
      // Ignore on Windows
    }
  }

  public hasFallbackConnection(): boolean {
    return Boolean(this.vault.fallbackSub2ApiBaseUrl && this.vault.fallbackSub2ApiKey);
  }

  public resolveSlotTarget(slotKey: ModelSlotKey): {
    provider: ModelProviderType;
    model: string;
    usingFallback: boolean;
  } {
    const stored = this.vault.slots[slotKey];
    const meta = SLOT_METADATA[slotKey];
    const hasCustomKey = Boolean(stored.apiKey && stored.apiKey.trim());
    if (hasCustomKey && stored.enabled !== false) {
      return {
        provider: stored.provider,
        model: enforceModelCostGuardrail(stored.model, stored.baseUrl),
        usingFallback: false,
      };
    }
    const fallbackModel =
      !hasCustomKey && slotKey === 'clinical_rigor' && stored.provider === 'openai_compatible'
        ? enforceModelCostGuardrail(stored.model || meta.fallbackSub2Model, this.vault.fallbackSub2ApiBaseUrl)
        : meta.fallbackSub2Model;
    return {
      provider: 'openai_compatible',
      model: fallbackModel,
      usingFallback: true,
    };
  }

  public getPublicConfig(): ModelRouterConfig {
    const fallbackConnected = this.hasFallbackConnection();
    const buildSlotView = (slotKey: ModelSlotKey): ModelSlotConfig => {
      const meta = SLOT_METADATA[slotKey];
      const stored = this.vault.slots[slotKey];
      const hasCustomKey = Boolean(stored.apiKey && stored.apiKey.trim());
      const usingFallback = !hasCustomKey || stored.enabled === false;
      const displayMask = hasCustomKey
        ? maskSecretKey(stored.apiKey)
        : fallbackConnected
          ? maskSecretKey(this.vault.fallbackSub2ApiKey)
          : undefined;

      return {
        slot: slotKey,
        label: meta.label,
        description: meta.description,
        provider: stored.provider,
        baseUrl: stored.baseUrl,
        model: enforceModelCostGuardrail(stored.model, stored.baseUrl),
        apiKeyMasked: displayMask,
        hasCustomKey,
        usingFallback,
        temperature: stored.temperature ?? meta.temperature,
        timeoutMs: stored.timeoutMs ?? meta.timeoutMs,
        enabled: stored.enabled !== false,
      };
    };

    return {
      fallbackSub2ApiBaseUrl: this.vault.fallbackSub2ApiBaseUrl,
      fallbackConnected,
      ocrAvailable: sharedLocalOcr.isAvailableSync(),
      slots: mapSlots(buildSlotView),
      updatedAt: this.vault.updatedAt,
    };
  }

  public getStatusSummary(): ModelStatusSummary {
    const pub = this.getPublicConfig();
    return {
      ready: pub.fallbackConnected || Object.values(pub.slots).some((s) => s.hasCustomKey),
      sub2ApiConnected: pub.fallbackConnected,
      ocrAvailable: pub.ocrAvailable,
      activeSlots: mapSlots((slotKey) => this.resolveSlotTarget(slotKey)),
    };
  }

  public updateConfig(patch: UpdateModelRouterRequest): ModelRouterConfig {
    const next = structuredClone(this.vault);
    if (patch.fallbackSub2ApiBaseUrl?.trim()) {
      const url = patch.fallbackSub2ApiBaseUrl.trim().replace(/\/$/, '');
      if (next.fallbackSub2ApiKey && url !== next.fallbackSub2ApiBaseUrl) {
        throw Object.assign(new Error('请在服务器端一起更新兜底地址与凭据。'), { statusCode: 400 });
      }
      next.fallbackSub2ApiBaseUrl = url;
    }
    if (patch.slots) {
      for (const slotKey of SLOT_KEYS) {
        const slotPatch = patch.slots[slotKey];
        if (!slotPatch) continue;
        const current = next.slots[slotKey];
        const url = slotPatch.baseUrl?.trim().replace(/\/$/, '');
        if (url && url !== current.baseUrl && current.apiKey && (!slotPatch.apiKey || slotPatch.apiKey.includes('***'))) {
          throw Object.assign(new Error('更换服务地址时请重新填写该服务的密钥。'), { statusCode: 400 });
        }
        if (slotPatch.provider) current.provider = slotPatch.provider;
        if (typeof slotPatch.baseUrl === 'string' && slotPatch.baseUrl.trim()) {
          current.baseUrl = slotPatch.baseUrl.trim().replace(/\/$/, '');
        }
        if (typeof slotPatch.model === 'string' && slotPatch.model.trim()) {
          current.model = enforceModelCostGuardrail(slotPatch.model.trim(), current.baseUrl);
        } else {
          current.model = enforceModelCostGuardrail(current.model, current.baseUrl);
        }
        if (typeof slotPatch.temperature === 'number') {
          current.temperature = slotPatch.temperature;
        }
        if (typeof slotPatch.timeoutMs === 'number') {
          current.timeoutMs = slotPatch.timeoutMs;
        }
        if (typeof slotPatch.enabled === 'boolean') {
          current.enabled = slotPatch.enabled;
        }
        if (typeof slotPatch.apiKey === 'string') {
          const trimmedKey = slotPatch.apiKey.trim();
          if (trimmedKey === '__CLEAR__' || trimmedKey === '') {
            delete current.apiKey;
          } else if (!trimmedKey.includes('***')) {
            current.apiKey = trimmedKey;
          }
        }
      }
    }
    next.updatedAt = new Date().toISOString();
    this.persistVault(next);
    this.vault = next;
    return this.getPublicConfig();
  }

  private async invokeProvider(params: {
    provider: ModelProviderType;
    baseUrl: string;
    apiKey: string;
    model: string;
    temperature: number;
    timeoutMs: number;
    systemPrompt: string;
    userPrompt: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    imageBase64?: string;
    maxTokens?: number;
  }): Promise<string> {
    const {
      provider,
      baseUrl,
      apiKey,
      temperature,
      timeoutMs,
      systemPrompt,
      userPrompt,
      history = [],
      imageBase64,
      maxTokens = 1600,
    } = params;
    const model = enforceModelCostGuardrail(params.model, baseUrl);

    if (provider === 'openai_responses') {
      let joined = '';
      for await (const delta of this.invokeProviderStream({
        provider,
        baseUrl,
        apiKey,
        model,
        temperature,
        timeoutMs,
        systemPrompt,
        userPrompt,
        history,
        imageBase64,
        maxTokens,
      })) {
        joined += delta;
      }
      const text = joined.trim();
      if (!text) throw new Error('Empty OpenAI Responses output');
      return text;
    }

    if (provider === 'anthropic_native') {
      const cleanBase = baseUrl.replace(/\/$/, '').replace(/\/v1$/, '');
      const url = `${cleanBase}/v1/messages`;
      const messages: Array<{ role: 'user' | 'assistant'; content: unknown }> = history.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      if (imageBase64) {
        const img = parseDataUrlImage(imageBase64);
        messages.push({
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: img.mimeType,
                data: img.base64Data,
              },
            },
            { type: 'text', text: userPrompt },
          ],
        });
      } else {
        messages.push({ role: 'user', content: userPrompt });
      }

      const res = await fetchWithTransientRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model,
            max_tokens: maxTokens,
            temperature,
            system: systemPrompt,
            messages,
          }),
        },
        timeoutMs
      );

      if (!res.ok) {
        throw new Error(`Anthropic HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        content?: Array<{ type: string; text?: string }>;
      };
      const text = (data.content ?? [])
        .filter((b) => b.type === 'text' && b.text)
        .map((b) => b.text!)
        .join('\n')
        .trim();
      if (!text) throw new Error('Empty Anthropic response');
      return text;
    }

    if (provider === 'gemini_native') {
      const cleanBase = baseUrl.replace(/\/$/, '').replace(/\/v1beta$/, '');
      const url = `${cleanBase}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const contents: Array<{ role: string; parts: unknown[] }> = history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const userParts: unknown[] = [];
      if (imageBase64) {
        const img = parseDataUrlImage(imageBase64);
        userParts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.base64Data,
          },
        });
      }
      userParts.push({ text: userPrompt });
      contents.push({ role: 'user', parts: userParts });

      const res = await fetchWithTransientRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature,
              maxOutputTokens: maxTokens,
            },
          }),
        },
        timeoutMs
      );

      if (!res.ok) {
        throw new Error(`Gemini HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .map((p) => p.text ?? '')
        .join('\n')
        .trim();
      if (!text) throw new Error('Empty Gemini response');
      return text;
    }

    // Default: OpenAI-compatible (Sub2API, DeepSeek, OpenAI, OpenRouter)
    const normalizedBase = baseUrl.replace(/\/$/, '').endsWith('/v1')
      ? baseUrl.replace(/\/$/, '')
      : `${baseUrl.replace(/\/$/, '')}/v1`;
    const url = `${normalizedBase}/chat/completions`;

    const messages: Array<{ role: string; content: unknown }> = [
      { role: 'system', content: systemPrompt },
      ...history.map((m) => ({ role: m.role, content: m.content })),
    ];

    if (imageBase64) {
      const img = parseDataUrlImage(imageBase64);
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: userPrompt },
          {
            type: 'image_url',
            image_url: { url: img.dataUrl, detail: 'auto' },
          },
        ],
      });
    } else {
      messages.push({ role: 'user', content: userPrompt });
    }

    const res = await fetchWithTransientRetry(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          ...(model === 'deepseek-flash' && new URL(url).origin === 'https://api.deepseek.com'
            ? { thinking: { type: 'disabled' } }
            : {}),
        }),
      },
      timeoutMs
    );

    if (!res.ok) {
      throw new Error(`OpenAI-compatible HTTP ${res.status}`);
    }
    const compatContentType = (res.headers.get('content-type') || '').toLowerCase();
    if (compatContentType.includes('text/event-stream') && res.body) {
      let joinedSse = '';
      for await (const payload of iterateSseDataLines(res.body)) {
        if (payload === '[DONE]') break;
        try {
          const evt = JSON.parse(payload) as {
            choices?: Array<{
              delta?: { content?: string | Array<{ text?: string }> };
              message?: { content?: string };
            }>;
          };
          const deltaContent = evt.choices?.[0]?.delta?.content ?? evt.choices?.[0]?.message?.content;
          if (typeof deltaContent === 'string') {
            joinedSse += deltaContent;
          } else if (Array.isArray(deltaContent)) {
            joinedSse += deltaContent.map((c) => c.text ?? '').join('');
          }
        } catch {
          // Ignore keepalive frames
        }
      }
      const sseText = joinedSse.trim();
      if (!sseText) throw new Error('Empty OpenAI-compatible SSE response');
      return sseText;
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    const text =
      typeof rawContent === 'string'
        ? rawContent.trim()
        : Array.isArray(rawContent)
          ? rawContent.map((c) => c.text ?? '').join('\n').trim()
          : '';
    if (!text) throw new Error('Empty OpenAI-compatible response');
    return text;
  }

  private async *invokeProviderStream(params: {
    provider: ModelProviderType;
    baseUrl: string;
    apiKey: string;
    model: string;
    temperature: number;
    timeoutMs: number;
    systemPrompt: string;
    userPrompt: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    imageBase64?: string;
    maxTokens?: number;
  }): AsyncGenerator<string, void, unknown> {
    const {
      provider,
      baseUrl,
      apiKey,
      temperature,
      timeoutMs,
      systemPrompt,
      userPrompt,
      history = [],
      imageBase64,
      maxTokens = 1200,
    } = params;
    const model = enforceModelCostGuardrail(params.model, baseUrl);

    if (provider === 'openai_responses') {
      const cleanBase = baseUrl.replace(/\/$/, '').replace(/\/v1$/, '');
      const url = `${cleanBase}/v1/responses`;
      const input: Array<{ role: 'user' | 'assistant'; content: Array<Record<string, unknown>> }> = [];

      for (const m of history) {
        if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
        if (m.role === 'assistant') {
          input.push({
            role: 'assistant',
            content: [{ type: 'output_text', text: m.content }],
          });
        } else {
          input.push({
            role: 'user',
            content: [{ type: 'input_text', text: m.content }],
          });
        }
      }

      const currentUserContent: Array<Record<string, unknown>> = [
        { type: 'input_text', text: userPrompt },
      ];
      if (imageBase64) {
        const img = parseDataUrlImage(imageBase64);
        currentUserContent.push({
          type: 'input_image',
          image_url: img.dataUrl,
        });
      }
      input.push({
        role: 'user',
        content: currentUserContent,
      });

      const res = await fetchWithTransientRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            instructions: systemPrompt,
            input,
            stream: true,
          }),
        },
        timeoutMs
      );

      if (!res.ok) {
        const errBody = (await res.text().catch(() => '')).slice(0, 180);
        throw new Error(`OpenAI Responses HTTP ${res.status}${errBody ? `: ${errBody}` : ''}`);
      }
      if (!res.body) {
        throw new Error('Empty OpenAI Responses stream body');
      }

      let emittedDelta = false;
      for await (const payload of iterateSseDataLines(res.body)) {
        if (payload === '[DONE]') break;
        let ev: {
          type?: string;
          delta?: string;
          error?: { message?: string };
          response?: {
            output_text?: string;
            error?: { message?: string };
            output?: Array<{
              type?: string;
              content?: Array<{ type?: string; text?: string }>;
            }>;
          };
        };
        try {
          ev = JSON.parse(payload) as typeof ev;
        } catch {
          continue;
        }
        if (ev.type === 'response.output_text.delta' && typeof ev.delta === 'string' && ev.delta.length > 0) {
          emittedDelta = true;
          yield ev.delta;
        } else if (ev.type === 'error' || ev.type === 'response.failed') {
          const msg = ev.error?.message || ev.response?.error?.message || 'OpenAI Responses stream error';
          throw new Error(msg);
        } else if ((ev.type === 'response.completed' || ev.type === 'response.done') && !emittedDelta) {
          const directText = typeof ev.response?.output_text === 'string' ? ev.response.output_text : '';
          const nestedText = (ev.response?.output ?? [])
            .flatMap((item) => item.content ?? [])
            .map((part) => (typeof part.text === 'string' ? part.text : ''))
            .join('');
          const fallbackText = directText || nestedText;
          if (fallbackText) {
            emittedDelta = true;
            yield fallbackText;
          }
        }
      }
      return;
    }

    if (provider === 'anthropic_native') {
      const cleanBase = baseUrl.replace(/\/$/, '').replace(/\/v1$/, '');
      const url = `${cleanBase}/v1/messages`;
      const messages: Array<{ role: 'user' | 'assistant'; content: unknown }> = history.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      if (imageBase64) {
        const img = parseDataUrlImage(imageBase64);
        messages.push({
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: img.mimeType, data: img.base64Data },
            },
            { type: 'text', text: userPrompt },
          ],
        });
      } else {
        messages.push({ role: 'user', content: userPrompt });
      }

      const res = await fetchWithTransientRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model,
            max_tokens: maxTokens,
            temperature,
            system: systemPrompt,
            messages,
            stream: true,
          }),
        },
        timeoutMs
      );
      if (!res.ok) throw new Error(`Anthropic stream HTTP ${res.status}`);
      if (!res.body) throw new Error('Empty Anthropic stream body');

      for await (const payload of iterateSseDataLines(res.body)) {
        if (payload === '[DONE]') break;
        try {
          const evt = JSON.parse(payload) as {
            type?: string;
            delta?: { type?: string; text?: string };
          };
          if (evt.type === 'content_block_delta' && evt.delta?.text) {
            yield evt.delta.text;
          } else if (evt.type === 'message_stop') {
            break;
          }
        } catch {
          // Ignore non-JSON SSE control frames
        }
      }
      return;
    }

    if (provider === 'gemini_native') {
      const cleanBase = baseUrl.replace(/\/$/, '').replace(/\/v1beta$/, '');
      const url = `${cleanBase}/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
      const contents: Array<{ role: string; parts: unknown[] }> = history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const userParts: unknown[] = [];
      if (imageBase64) {
        const img = parseDataUrlImage(imageBase64);
        userParts.push({ inlineData: { mimeType: img.mimeType, data: img.base64Data } });
      }
      userParts.push({ text: userPrompt });
      contents.push({ role: 'user', parts: userParts });

      const res = await fetchWithTransientRetry(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature, maxOutputTokens: maxTokens },
          }),
        },
        timeoutMs
      );
      if (!res.ok) throw new Error(`Gemini stream HTTP ${res.status}`);
      if (!res.body) throw new Error('Empty Gemini stream body');

      for await (const payload of iterateSseDataLines(res.body)) {
        if (payload === '[DONE]') break;
        try {
          const evt = JSON.parse(payload) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const chunk = (evt.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
          if (chunk) yield chunk;
        } catch {
          // Ignore malformed chunk
        }
      }
      return;
    }

    // Default: OpenAI-compatible SSE stream (Claude relay, DeepSeek `deepseek-flash`, OpenAI-compatible fallback, etc.)
    const normalizedBase = baseUrl.replace(/\/$/, '').endsWith('/v1')
      ? baseUrl.replace(/\/$/, '')
      : `${baseUrl.replace(/\/$/, '')}/v1`;
    const url = `${normalizedBase}/chat/completions`;

    const messages: Array<{ role: string; content: unknown }> = [
      { role: 'system', content: systemPrompt },
      ...history.map((m) => ({ role: m.role, content: m.content })),
    ];
    if (imageBase64) {
      const img = parseDataUrlImage(imageBase64);
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: img.dataUrl, detail: 'auto' } },
        ],
      });
    } else {
      messages.push({ role: 'user', content: userPrompt });
    }

    const res = await fetchWithTransientRetry(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          stream: true,
          ...(model === 'deepseek-flash' && new URL(url).origin === 'https://api.deepseek.com'
            ? { thinking: { type: 'disabled' } }
            : {}),
        }),
      },
      timeoutMs
    );

    if (!res.ok) {
      throw new Error(`OpenAI-compatible stream HTTP ${res.status}`);
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
      };
      const rawContent = data.choices?.[0]?.message?.content;
      const text =
        typeof rawContent === 'string'
          ? rawContent
          : Array.isArray(rawContent)
            ? rawContent.map((c) => c.text ?? '').join('')
            : '';
      if (text) yield text;
      return;
    }

    if (!res.body) {
      throw new Error('Empty OpenAI-compatible stream body');
    }

    for await (const payload of iterateSseDataLines(res.body)) {
      if (payload === '[DONE]') break;
      try {
        const evt = JSON.parse(payload) as {
          choices?: Array<{
            delta?: { content?: string | Array<{ text?: string }> };
            message?: { content?: string };
          }>;
        };
        const deltaContent = evt.choices?.[0]?.delta?.content ?? evt.choices?.[0]?.message?.content;
        const text =
          typeof deltaContent === 'string'
            ? deltaContent
            : Array.isArray(deltaContent)
              ? deltaContent.map((c) => c.text ?? '').join('')
              : '';
        if (text) {
          yield text;
        }
      } catch {
        // Ignore non-JSON keepalive comments
      }
    }
  }

  private buildExecutionCandidates(input: ChatCompletionInput): Array<{
    provider: ModelProviderType;
    baseUrl: string;
    apiKey: string;
    model: string;
    temperature: number;
    timeoutMs: number;
    usingFallback: boolean;
  }> {
    const stored = this.vault.slots[input.slot];
    const meta = SLOT_METADATA[input.slot];
    const hasCustomKey = Boolean(stored.apiKey && stored.apiKey.trim());
    const candidates: Array<{
      provider: ModelProviderType;
      baseUrl: string;
      apiKey: string;
      model: string;
      temperature: number;
      timeoutMs: number;
      usingFallback: boolean;
    }> = [];

    const pushUnique = (cand: (typeof candidates)[number]) => {
      const dup = candidates.some(
        (c) =>
          c.provider === cand.provider &&
          c.baseUrl.replace(/\/$/, '') === cand.baseUrl.replace(/\/$/, '') &&
          c.model === cand.model &&
          c.apiKey === cand.apiKey
      );
      if (!dup) {
        candidates.push(cand);
      }
    };

    // 1. Primary custom slot
    if (hasCustomKey && stored.enabled !== false) {
      const primaryModel = enforceModelCostGuardrail(stored.model, stored.baseUrl);
      pushUnique({
        provider: stored.provider,
        baseUrl: stored.baseUrl,
        apiKey: stored.apiKey!.trim(),
        model: primaryModel,
        temperature: stored.temperature ?? meta.temperature,
        timeoutMs: stored.timeoutMs ?? meta.timeoutMs,
        usingFallback: false,
      });

      // 2a. Smart cascade for clinical_rigor / fast_vision_scan on openai_responses -> gpt-5.6-luna
      if (
        (input.slot === 'clinical_rigor' || input.slot === 'fast_vision_scan') &&
        stored.provider === 'openai_responses' &&
        primaryModel !== 'gpt-5.6-luna'
      ) {
        pushUnique({
          provider: 'openai_responses',
          baseUrl: stored.baseUrl,
          apiKey: stored.apiKey!.trim(),
          model: 'gpt-5.6-luna',
          temperature: stored.temperature ?? meta.temperature,
          timeoutMs: stored.timeoutMs ?? meta.timeoutMs,
          usingFallback: true,
        });
      }
    }

    // 2b. Smart cascade for warm_companion (text-only) -> nutrition_text (deepseek-flash)
    if (input.slot === 'warm_companion' && !input.imageBase64) {
      const nutri = this.vault.slots.nutrition_text;
      const nutriMeta = SLOT_METADATA.nutrition_text;
      if (nutri.enabled !== false && nutri.apiKey && nutri.apiKey.trim()) {
        const nutriModel = enforceModelCostGuardrail(nutri.model, nutri.baseUrl);
        pushUnique({
          provider: nutri.provider,
          baseUrl: nutri.baseUrl,
          apiKey: nutri.apiKey.trim(),
          model: nutriModel,
          temperature: stored.temperature ?? nutri.temperature ?? nutriMeta.temperature,
          timeoutMs: nutri.timeoutMs ?? nutriMeta.timeoutMs,
          usingFallback: true,
        });
      }
    }

    // 3. Home LAN Sub2API fallback (gpt-5.6)
    if (this.vault.fallbackSub2ApiKey && this.vault.fallbackSub2ApiBaseUrl) {
      const primaryFallbackModel =
        !hasCustomKey && input.slot === 'clinical_rigor' && stored.provider === 'openai_compatible'
          ? enforceModelCostGuardrail(
              stored.model || meta.fallbackSub2Model,
              this.vault.fallbackSub2ApiBaseUrl
            )
          : meta.fallbackSub2Model;

      const sub2Models =
        primaryFallbackModel === 'gpt-5-6-mini'
          ? ['gpt-5-6-mini', 'gpt-5.6']
          : [primaryFallbackModel];

      for (const fallbackModel of sub2Models) {
        pushUnique({
          provider: 'openai_compatible',
          baseUrl: this.vault.fallbackSub2ApiBaseUrl,
          apiKey: this.vault.fallbackSub2ApiKey,
          model: fallbackModel,
          temperature: stored.temperature ?? meta.temperature,
          timeoutMs: stored.timeoutMs ?? meta.timeoutMs,
          usingFallback: true,
        });
      }
    }

    return candidates;
  }

  public async *completeStream(input: ChatCompletionInput): AsyncGenerator<ChatStreamEvent, void, unknown> {
    const startMs = Date.now();
    const candidates = this.buildExecutionCandidates(input);
    if (candidates.length === 0) {
      throw new Error('家庭内网 Sub2API 凭证尚未就绪，且当前槽位未配置独立密钥');
    }

    const jsonSuffix = input.expectJson
      ? '\n\n【重要输出格式要求】：请仅输出合法、可被 JSON.parse 直接解析的纯 JSON 对象，不要附加任何解释性前后缀。'
      : '';

    let lastErr: unknown = null;
    for (const cand of candidates) {
      let fullText = '';
      try {
        for await (const delta of this.invokeProviderStream({
          provider: cand.provider,
          baseUrl: cand.baseUrl,
          apiKey: cand.apiKey,
          model: cand.model,
          temperature: cand.temperature,
          timeoutMs: cand.timeoutMs,
          systemPrompt: input.systemPrompt + jsonSuffix,
          userPrompt: input.userPrompt,
          history: input.history,
          imageBase64: input.imageBase64,
          maxTokens: input.maxTokens,
        })) {
          fullText += delta;
          yield {
            type: 'delta',
            delta,
            providerUsed: cand.provider,
            modelUsed: cand.model,
            usingFallback: cand.usingFallback,
          };
        }
        if (fullText.trim()) {
          yield {
            type: 'done',
            content: fullText.trim(),
            providerUsed: cand.provider,
            modelUsed: cand.model,
            usingFallback: cand.usingFallback,
            latencyMs: Date.now() - startMs,
          };
          return;
        }
      } catch (err) {
        if (fullText.trim()) {
          yield {
            type: 'done',
            content: fullText.trim(),
            providerUsed: cand.provider,
            modelUsed: cand.model,
            usingFallback: cand.usingFallback,
            latencyMs: Date.now() - startMs,
          };
          return;
        }
        lastErr = err;
      }
    }

    throw lastErr instanceof Error ? lastErr : new Error('流式模型响应为空');
  }

  public async complete(input: ChatCompletionInput): Promise<ChatCompletionOutput> {
    const startMs = Date.now();
    const candidates = this.buildExecutionCandidates(input);
    if (candidates.length === 0) {
      throw new Error('家庭内网 Sub2API 凭证尚未就绪，且当前槽位未配置独立密钥');
    }

    const jsonSuffix = input.expectJson
      ? '\n\n【重要输出格式要求】：请仅输出合法、可被 JSON.parse 直接解析的纯 JSON 对象，不要附加任何解释性前后缀。'
      : '';

    let lastErr: unknown = null;
    for (const cand of candidates) {
      try {
        const content = await this.invokeProvider({
          provider: cand.provider,
          baseUrl: cand.baseUrl,
          apiKey: cand.apiKey,
          model: cand.model,
          temperature: cand.temperature,
          timeoutMs: cand.timeoutMs,
          systemPrompt: input.systemPrompt + jsonSuffix,
          userPrompt: input.userPrompt,
          history: input.history,
          imageBase64: input.imageBase64,
          maxTokens: input.maxTokens,
        });
        return {
          content,
          providerUsed: cand.provider,
          modelUsed: cand.model,
          usingFallback: cand.usingFallback,
          latencyMs: Date.now() - startMs,
        };
      } catch (err) {
        lastErr = err;
      }
    }

    throw lastErr instanceof Error ? lastErr : new Error('模型推理请求超时或暂时不可达');
  }

  public async testSlot(req: ModelSlotTestRequest): Promise<ModelSlotTestResponse> {
    const startMs = Date.now();
    const stored = this.vault.slots[req.slot];
    const meta = SLOT_METADATA[req.slot];
    const override = req.overrideConfig ?? {};

    if (!stored || !meta) throw Object.assign(new Error('未知模型槽位。'), { statusCode: 400 });
    const urlChanged = override.baseUrl && override.baseUrl.trim().replace(/\/$/, '') !== stored.baseUrl;
    if (urlChanged && stored.apiKey && (!override.apiKey?.trim() || override.apiKey.includes('***'))) {
      throw Object.assign(new Error('测试新的服务地址时请填写对应密钥。'), { statusCode: 400 });
    }
    const tempKey =
      override.apiKey && !override.apiKey.includes('***') && override.apiKey.trim()
        ? override.apiKey.trim()
        : stored.apiKey;

    const useCustom = Boolean(tempKey && tempKey.trim());
    const provider: ModelProviderType = useCustom
      ? override.provider ?? stored.provider
      : 'openai_compatible';
    const baseUrl = useCustom
      ? override.baseUrl ?? stored.baseUrl
      : this.vault.fallbackSub2ApiBaseUrl;
    const rawModel = useCustom
      ? override.model ?? stored.model
      : req.slot === 'clinical_rigor' && (override.model || stored.model)
        ? override.model || stored.model
        : meta.fallbackSub2Model;
    const model = enforceModelCostGuardrail(rawModel, baseUrl);
    const apiKey = useCustom ? tempKey! : this.vault.fallbackSub2ApiKey ?? '';

    if (!apiKey) {
      return {
        slot: req.slot,
        ok: false,
        latencyMs: Date.now() - startMs,
        providerUsed: provider,
        modelUsed: model,
        error: '未配置有效 API 密钥且未检测到内网 Sub2API 凭证',
      };
    }

    try {
      const reply = await this.invokeProvider({
        provider,
        baseUrl,
        apiKey,
        model,
        temperature: 0.3,
        timeoutMs: 30000,
        systemPrompt: '你是安孕工作台的温柔助产士助手，请用不超过25个字温暖问候孕5周的准妈妈。',
        userPrompt: '连通性测速问候',
        maxTokens: 120,
      });
      return {
        slot: req.slot,
        ok: true,
        latencyMs: Date.now() - startMs,
        providerUsed: provider,
        modelUsed: model,
        sampleReply: reply.slice(0, 120),
      };
    } catch (err) {
      return {
        slot: req.slot,
        ok: false,
        latencyMs: Date.now() - startMs,
        providerUsed: provider,
        modelUsed: model,
        error: err instanceof Error ? err.message : '连接失败',
      };
    }
  }
}
