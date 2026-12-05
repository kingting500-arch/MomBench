import { useCallback, useEffect, useState } from 'react';
import type {
  ModelProviderType,
  ModelRouterConfig,
  ModelSlotConfig,
  ModelSlotKey,
  ModelSlotTestResponse,
} from '@mombench/shared-contract';
import { api } from '../api/client';
import { useApp } from '../state/store';
import { Seg, Sheet, Toggle } from '../design-system/components';

interface ExtendedRouterConfig extends ModelRouterConfig {
  ocrAvailable?: boolean;
}

const SLOT_ORDER: ModelSlotKey[] = ['clinical_rigor', 'warm_companion', 'nutrition_text', 'fast_vision_scan'];

const SLOT_META: Record<ModelSlotKey, { emoji: string; label: string; desc: string; recommend: string; defaultModel: string; defaultBaseUrl: string }> = {
  clinical_rigor: {
    emoji: '🩺',
    label: '临床循证判读',
    desc: '产检报告/B超解读、网帖辟谣，以及日常聊天涉医问题自动升舱（gpt-6-luna 原生专线）',
    recommend: 'OpenAI Responses 原生 gpt-6-luna 极速解读产检报告/B超与涉医升舱（~2s 首字），异常自动级联 gpt-5.6-luna 与家庭 Sub2API。',
    defaultModel: 'gpt-6-luna',
    defaultBaseUrl: 'https://api.openai.com',
  },
  warm_companion: {
    emoji: '💗',
    label: '日常陪伴与家常食谱',
    desc: '日常情绪倾诉、孕反安抚与地道家常孕期食谱（claude-sonnet-4.5 温柔流式专线）',
    recommend: 'claude-sonnet-4.5 温柔助产士流式陪伴与地道开胃食谱（自动级联 deepseek-flash 与家庭 Sub2API 兜底）。',
    defaultModel: 'claude-sonnet-4.5',
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
  nutrition_text: {
    emoji: '🥣',
    label: '极速配料文字与营养环',
    desc: '本地 RapidOCR 配料文字秒判与三餐六维温和滋养环（deepseek-flash 极速闪判）',
    recommend: 'deepseek-flash 极速处理配料表 OCR 文字判读与三餐六维滋养环（严控成本仅允许 Flash）。',
    defaultModel: 'deepseek-flash',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
  },
  fast_vision_scan: {
    emoji: '⚡',
    label: '配料识字与视觉深扫',
    desc: '本地 RapidOCR 极速识字扫雷（~2s）+ 无字菜品照片 gpt-6-luna 原生多模态视觉深扫',
    recommend: '包装配料与菜单优先走本地 RapidOCR + deepseek-flash（~2s）；无字餐盘照片走 gpt-6-luna 原生视觉秒扫。',
    defaultModel: 'gpt-6-luna',
    defaultBaseUrl: 'https://api.openai.com',
  },
};

const PROVIDERS: Array<{ value: ModelProviderType; label: string; baseUrl: string; models: string[] }> = [
  {
    value: 'openai_responses',
    label: 'OpenAI Responses 原生',
    baseUrl: 'https://api.openai.com',
    models: ['gpt-6-luna', 'gpt-5.6-luna', 'gpt-5.6-terra'],
  },
  {
    value: 'openai_compatible',
    label: 'OpenAI 兼容',
    baseUrl: 'http://127.0.0.1:8180/v1',
    models: ['claude-sonnet-4.5', 'claude-haiku-4.5', 'deepseek-flash', 'gpt-5.6', 'gpt-5-6-mini', 'gpt-6'],
  },
  {
    value: 'anthropic_native',
    label: 'Anthropic',
    baseUrl: 'https://api.anthropic.com',
    models: ['claude-sonnet-4.5', 'claude-haiku-4.5', 'claude-sonnet-5-5', 'claude-opus-5-5'],
  },
  {
    value: 'gemini_native',
    label: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    models: ['gemini-3.8-flash', 'gemini-4-flash'],
  },
];

const PROVIDER_LABEL: Record<ModelProviderType, string> = {
  openai_responses: 'OpenAI Responses 原生 (Codex 号池)',
  openai_compatible: 'OpenAI 兼容 / Sub2API',
  anthropic_native: 'Anthropic 原生',
  gemini_native: 'Gemini 原生',
};

function isDisallowedDeepSeekModel(modelName: string): boolean {
  const lower = modelName.trim().toLowerCase();
  return lower.startsWith('deepseek') && lower !== 'deepseek-flash';
}

function defaultSlot(slot: ModelSlotKey): ModelSlotConfig {
  const m = SLOT_META[slot];
  return {
    slot,
    label: m.label,
    description: m.desc,
    provider: m.defaultModel.includes('luna') ? 'openai_responses' : 'openai_compatible',
    baseUrl: m.defaultBaseUrl,
    model: m.defaultModel,
    hasCustomKey: false,
    usingFallback: m.defaultModel === 'gpt-5.6',
    enabled: true,
  };
}

function normConfig(raw: unknown): ExtendedRouterConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = ((raw as Record<string, unknown>).config ?? raw) as Record<string, unknown>;
  const slotsRaw = r.slots as unknown;
  const slots = {} as Record<ModelSlotKey, ModelSlotConfig>;
  const arr: unknown[] = Array.isArray(slotsRaw)
    ? slotsRaw
    : slotsRaw && typeof slotsRaw === 'object'
      ? Object.entries(slotsRaw).map(([k, v]) => ({ slot: k, ...(v as object) }))
      : [];
  for (const s of arr) {
    if (!s || typeof s !== 'object') continue;
    const o = s as Record<string, unknown>;
    const key = String(o.slot ?? '') as ModelSlotKey;
    if (!SLOT_META[key]) continue;
    // Never keep a raw key in UI state, even if a buggy server echoes one back.
    const { apiKey: _drop, ...rest } = o;
    const merged = { ...defaultSlot(key), ...(rest as Partial<ModelSlotConfig>), slot: key };
    if (isDisallowedDeepSeekModel(merged.model)) {
      merged.model = 'deepseek-flash';
    }
    slots[key] = merged;
  }
  SLOT_ORDER.forEach((k) => {
    if (!slots[k]) slots[k] = defaultSlot(k);
  });
  return {
    fallbackSub2ApiBaseUrl: String(r.fallbackSub2ApiBaseUrl ?? 'http://127.0.0.1:8180/v1'),
    fallbackConnected: Boolean(r.fallbackConnected),
    ocrAvailable: typeof r.ocrAvailable === 'boolean' ? r.ocrAvailable : undefined,
    slots,
    updatedAt: String(r.updatedAt ?? ''),
  };
}

function normTest(raw: unknown, slot: ModelSlotKey): ModelSlotTestResponse {
  const r = ((raw as Record<string, unknown>)?.result ?? raw ?? {}) as Record<string, unknown>;
  return {
    slot,
    ok: Boolean(r.ok),
    latencyMs: Number(r.latencyMs ?? r.latency_ms ?? 0),
    providerUsed: (r.providerUsed ?? 'openai_compatible') as ModelProviderType,
    modelUsed: String(r.modelUsed ?? ''),
    sampleReply: r.sampleReply as string | undefined,
    error: r.error as string | undefined,
  };
}

export function ModelMatrix() {
  const { online, toast, boot } = useApp();
  const [cfg, setCfg] = useState<ExtendedRouterConfig | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [tests, setTests] = useState<Partial<Record<ModelSlotKey, ModelSlotTestResponse | 'running'>>>({});
  const [editing, setEditing] = useState<ModelSlotKey | null>(null);

  const load = useCallback(async () => {
    try {
      const c = normConfig(await api.get<unknown>('/api/settings/models', 8000));
      if (c) {
        setCfg(c);
        setLoadError(false);
      }
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const runTest = async (slot: ModelSlotKey, overrideConfig?: Partial<ModelSlotConfig>) => {
    setTests((t) => ({ ...t, [slot]: 'running' }));
    try {
      const res = await api.post<unknown>('/api/settings/models/test', overrideConfig ? { slot, overrideConfig } : { slot }, 45000);
      setTests((t) => ({ ...t, [slot]: normTest(res, slot) }));
    } catch (e) {
      setTests((t) => ({
        ...t,
        [slot]: { slot, ok: false, latencyMs: 0, providerUsed: 'openai_compatible', modelUsed: '', error: (e as Error).message || '连接失败' },
      }));
    }
  };

  const saveSlot = async (slot: ModelSlotKey, patch: Partial<ModelSlotConfig>) => {
    if (patch.model && isDisallowedDeepSeekModel(patch.model)) {
      toast('💡 成本护栏生效：DeepSeek 仅允许使用 deepseek-flash');
      patch = { ...patch, model: 'deepseek-flash' };
    }
    try {
      const res = await api.put<unknown>('/api/settings/models', { slots: { [slot]: patch } }, 15000);
      const c = normConfig(res);
      if (c && c.slots[slot]) setCfg(c);
      else await load();
      toast('✅ 模型槽位已保存（密钥仅保存在家庭服务器）');
      return true;
    } catch (e) {
      toast(`保存失败：${(e as Error).message || '请检查网络'}`);
      return false;
    }
  };

  const view = cfg ?? normConfig({ slots: {} })!;
  const bootOcr = (boot?.modelStatus as unknown as { ocrAvailable?: boolean } | undefined)?.ocrAvailable;
  const ocrAvailable = view.ocrAvailable ?? bootOcr;

  return (
    <div className="stack">
      <div className="row wrap" style={{ gap: 8 }}>
        <span className={`status-pill ${view.fallbackConnected ? '' : 'syncing'}`}>
          {cfg ? (view.fallbackConnected ? '🟢 Sub2API 内网兜底在线' : '🟡 Sub2API 兜底未连通') : online ? '读取中…' : '🌿 外出离线中'}
        </span>
        {ocrAvailable !== undefined && (
          <span className={`status-pill ${ocrAvailable ? '' : 'syncing'}`}>
            {ocrAvailable ? '⚡ 本地 RapidOCR 识字在线' : '🔍 本地 OCR 未就绪 · 视觉兜底'}
          </span>
        )}
        <span className="tiny faint" style={{ overflowWrap: 'anywhere' }}>
          家庭通道：{view.fallbackSub2ApiBaseUrl}
        </span>
      </div>
      {loadError && !cfg && <p className="small muted">连上家里 Wi-Fi 后可查看与配置四级模型矩阵；未配置的槽位会自动回退到同机 Sub2API。</p>}

      {SLOT_ORDER.map((k) => {
        const s = view.slots[k];
        const m = SLOT_META[k];
        const t = tests[k];
        return (
          <div className="tb-slot" key={k} data-slot={k}>
            <div className="tb-slot-head">
              <span className="tb-slot-emoji">{m.emoji}</span>
              <div className="grow">
                <div className="row wrap" style={{ gap: 6 }}>
                  <b>{m.label}</b>
                  <span className="tag">{k}</span>
                  {s.usingFallback ? <span className="tag amber">家庭 gpt-5.6 通道</span> : <span className="tag sage">极速专线</span>}
                  {!s.enabled && <span className="tag coral">已停用</span>}
                </div>
                <div className="tiny muted" style={{ marginTop: 4 }}>
                  {m.desc}
                </div>
              </div>
            </div>
            <dl className="tb-kv">
              <dt>服务商</dt>
              <dd>{PROVIDER_LABEL[s.provider] ?? s.provider}</dd>
              <dt>当前使用</dt>
              <dd>{s.usingFallback ? 'gpt-5.6 · 家庭通道' : s.model}</dd>
              {s.usingFallback && s.hasCustomKey && (
                <>
                  <dt>已配置专线</dt>
                  <dd>{s.model}</dd>
                </>
              )}
              <dt>密钥</dt>
              <dd>{s.hasCustomKey ? s.apiKeyMasked || '已配置（已脱敏）' : '未单独配置 · 走家庭 Sub2API'}</dd>
            </dl>
            <div className="tiny faint">💡 {m.recommend}</div>
            {t && t !== 'running' && (
              <div className={`tb-test ${t.ok ? 'ok' : 'fail'}`} role="status">
                {t.ok ? (
                  <>
                    <b style={{ color: 'var(--sage)' }}>✓ 连通 · {t.latencyMs}ms</b>
                    {t.modelUsed && <span className="muted"> · {t.modelUsed}</span>}
                    {t.sampleReply && <div style={{ marginTop: 4 }}>「{t.sampleReply.slice(0, 120)}」</div>}
                  </>
                ) : (
                  <>
                    <b style={{ color: 'var(--coral)' }}>✗ 测试未通过</b>
                    <div className="muted" style={{ marginTop: 2, overflowWrap: 'anywhere' }}>
                      {t.error || '请检查地址、模型名与密钥'}
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="grid-2">
              <button className="btn soft sm" onClick={() => void runTest(k)} disabled={!online || t === 'running'}>
                {t === 'running' ? <span className="spinner" /> : '⚡'} {s.hasCustomKey ? '测试专线' : '测试家庭通道'}
              </button>
              <button className="btn ghost sm" onClick={() => setEditing(k)} disabled={!cfg}>
                ✎ 配置
              </button>
            </div>
          </div>
        );
      })}

      <SlotEditor
        slot={editing}
        current={editing ? view.slots[editing] : null}
        onClose={() => setEditing(null)}
        onSave={async (k, patch) => {
          const ok = await saveSlot(k, patch);
          if (ok) setEditing(null);
        }}
        onTest={(k, patch) => runTest(k, patch)}
        testResult={editing ? tests[editing] : undefined}
      />
    </div>
  );
}

function SlotEditor({
  slot,
  current,
  onClose,
  onSave,
  onTest,
  testResult,
}: {
  slot: ModelSlotKey | null;
  current: ModelSlotConfig | null;
  onClose: () => void;
  onSave: (k: ModelSlotKey, patch: Partial<ModelSlotConfig>) => Promise<void>;
  onTest: (k: ModelSlotKey, patch: Partial<ModelSlotConfig>) => Promise<void>;
  testResult?: ModelSlotTestResponse | 'running';
}) {
  const { toast } = useApp();
  const [provider, setProvider] = useState<ModelProviderType>('openai_compatible');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [temperature, setTemperature] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (current) {
      setProvider(current.provider);
      setBaseUrl(current.baseUrl);
      setModel(isDisallowedDeepSeekModel(current.model) ? 'deepseek-flash' : current.model);
      setEnabled(current.enabled);
      setTemperature(current.temperature != null ? String(current.temperature) : '');
      setApiKey('');
    }
  }, [current, slot]);

  if (!slot || !current) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const p = PROVIDERS.find((x) => x.value === provider) ?? PROVIDERS[0]!;

  const normalizeModel = (rawModel: string): string => {
    const trimmed = rawModel.trim();
    if (isDisallowedDeepSeekModel(trimmed)) {
      toast('💡 成本护栏：DeepSeek 仅允许使用 deepseek-flash');
      setModel('deepseek-flash');
      return 'deepseek-flash';
    }
    return trimmed;
  };

  const patch = (): Partial<ModelSlotConfig> => {
    const safeModel = normalizeModel(model);
    const out: Partial<ModelSlotConfig> = { provider, baseUrl: baseUrl.trim(), model: safeModel, enabled };
    if (apiKey.trim()) out.apiKey = apiKey.trim();
    const temp = parseFloat(temperature);
    if (Number.isFinite(temp)) out.temperature = temp;
    return out;
  };

  return (
    <Sheet open onClose={onClose} title={`配置 · ${SLOT_META[slot].label}`} icon={SLOT_META[slot].emoji}>
      <form
        className="stack"
        autoComplete="off"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          await onSave(slot, patch());
          setApiKey('');
          setBusy(false);
        }}
      >
        <p className="small muted">{SLOT_META[slot].recommend} 留空密钥则保持原样；未配置专属密钥时自动回退同机 Sub2API。</p>
        <div className="field tb-provider-seg">
          <span>服务商</span>
          <Seg
            value={provider}
            onChange={(v) => {
              setProvider(v);
              const np = PROVIDERS.find((x) => x.value === v) ?? PROVIDERS[0]!;
              setBaseUrl(np.baseUrl);
              if (!np.models.includes(model)) setModel(np.models[0]!);
            }}
            options={PROVIDERS.map((x) => ({ value: x.value, label: x.label }))}
            ariaLabel="选择服务商"
          />
        </div>
        <label className="field">
          <span>Base URL</span>
          <input className="input" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} inputMode="url" spellCheck={false} autoCapitalize="off" />
        </label>
        {provider === 'openai_responses' && (
          <div className="row wrap" style={{ gap: 8, marginTop: -4 }}>
            <button
              type="button"
              className="tag sage"
              onClick={() => {
                setBaseUrl('https://api.openai.com');
                setModel('gpt-6-luna');
              }}
            >
              🚀 OpenAI Responses 原生
            </button>
          </div>
        )}
        {provider === 'openai_compatible' && (
          <div className="row wrap" style={{ gap: 8, marginTop: -4 }}>
            <button
              type="button"
              className="tag peach"
              onClick={() => {
                setBaseUrl('https://api.openai.com/v1');
                setModel('claude-sonnet-4.5');
              }}
            >
              🌸 OpenAI 兼容中转 (claude-sonnet-4.5)
            </button>
            <button
              type="button"
              className="tag sage"
              onClick={() => {
                setBaseUrl('https://api.deepseek.com/v1');
                setModel('deepseek-flash');
              }}
            >
              ⚡ DeepSeek 官方 (deepseek-flash)
            </button>
            <button
              type="button"
              className="tag"
              onClick={() => {
                setBaseUrl('http://127.0.0.1:8180/v1');
                setModel('gpt-5.6');
              }}
            >
              🏠 本地内网兼容网关 (Sub2API / OneAPI)
            </button>
          </div>
        )}
        <label className="field">
          <span>模型名（DeepSeek 仅限 deepseek-flash）</span>
          <input className="input" value={model} onChange={(e) => setModel(e.target.value)} list={`models-${slot}`} spellCheck={false} autoCapitalize="off" />
          <datalist id={`models-${slot}`}>
            {p.models.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        <div className="row wrap" style={{ gap: 8 }}>
          {p.models.map((m) => (
            <button type="button" key={m} className="chip" aria-pressed={model === m} onClick={() => setModel(m)}>
              {m}
            </button>
          ))}
        </div>
        <label className="field">
          <span>API Key（只写不回显）</span>
          <input
            className="input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={current.hasCustomKey ? `已配置 ${current.apiKeyMasked ?? 'sk-***'} · 留空保持不变` : '可留空，自动走 Sub2API 兜底'}
            autoComplete="new-password"
            spellCheck={false}
            autoCapitalize="off"
          />
        </label>
        <label className="field">
          <span>Temperature（可选）</span>
          <input className="input" value={temperature} onChange={(e) => setTemperature(e.target.value)} inputMode="decimal" placeholder="例如 0.3" />
        </label>
        <Toggle checked={enabled} onChange={setEnabled} label="启用此槽位" sub="停用后该场景自动使用 Sub2API 兜底模型" />
        {testResult && (
          <div className={`tb-test ${testResult !== 'running' && testResult.ok ? 'ok' : testResult === 'running' ? '' : 'fail'}`}>
            {testResult === 'running'
              ? '正在测试…'
              : testResult.ok
                ? `✓ 连通 · ${testResult.latencyMs}ms${testResult.modelUsed ? ` · ${testResult.modelUsed}` : ''}`
                : `✗ ${testResult.error || '测试未通过'}`}
          </div>
        )}
        <div className="grid-2">
          <button type="button" className="btn soft" disabled={testResult === 'running'} onClick={() => void onTest(slot, patch())}>
            ⚡ 先测一下
          </button>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? <span className="spinner" /> : null} 保存
          </button>
        </div>
      </form>
    </Sheet>
  );
}
