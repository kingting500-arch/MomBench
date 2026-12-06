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
import { pick, type Locale } from '../i18n';
import { Seg, Sheet, Toggle } from '../design-system/components';

interface ExtendedRouterConfig extends ModelRouterConfig {
  ocrAvailable?: boolean;
}

const SLOT_ORDER: ModelSlotKey[] = ['clinical_rigor', 'warm_companion', 'nutrition_text', 'fast_vision_scan'];

const SLOT_META: Record<
  ModelSlotKey,
  {
    emoji: string;
    label: [string, string, string];
    desc: [string, string, string];
    recommend: [string, string, string];
    defaultModel: string;
    defaultBaseUrl: string;
  }
> = {
  clinical_rigor: {
    emoji: '🩺',
    label: ['临床循证判读', 'Clinical Evidence & Scans', '臨床循證判讀'],
    desc: [
      '产检报告/B超解读、网帖辟谣，以及日常聊天涉医问题自动升舱（gpt-6-luna 原生专线）',
      'Lab & ultrasound reports, myth fact-checking, and medical escalation from chat (gpt-6-luna native route)',
      '產檢報告／超聲波解讀、網帖闢謠，以及日常傾偈涉醫問題自動升艙（gpt-6-luna 原生專線）',
    ],
    recommend: [
      'OpenAI Responses 原生 gpt-6-luna 极速解读产检报告/B超与涉医升舱（~2s 首字），异常自动级联 gpt-5.6-luna 与家庭 Sub2API。',
      'OpenAI Responses native gpt-6-luna interprets lab/ultrasound reports & medical escalations (~2s TTFT), auto-cascading to gpt-5.6-luna and home Sub2API.',
      'OpenAI Responses 原生 gpt-6-luna 極速解讀產檢報告／超聲波同涉醫升艙（~2s 首字），異常自動級聯 gpt-5.6-luna 同家庭 Sub2API。',
    ],
    defaultModel: 'gpt-6-luna',
    defaultBaseUrl: 'https://api.example.com',
  },
  warm_companion: {
    emoji: '💗',
    label: ['日常陪伴与家常食谱', 'Daily Companion & Recipes', '日常陪伴與家常食譜'],
    desc: [
      '日常情绪倾诉、孕反安抚与地道家常孕期食谱（claude-sonnet-4.5 温柔流式专线）',
      'Emotional support, morning sickness reassurance, and home-cooked pregnancy recipes (claude-sonnet-4.5 streaming route)',
      '日常情緒傾訴、孕吐安撫同地道家常孕期食譜（claude-sonnet-4.5 溫柔流式專線）',
    ],
    recommend: [
      'claude-sonnet-4.5 温柔助产士流式陪伴与地道开胃食谱（自动级联 deepseek-flash 与家庭 Sub2API 兜底）。',
      'claude-sonnet-4.5 warm midwife streaming companion and appetizing home recipes (auto-cascades to deepseek-flash and home Sub2API fallback).',
      'claude-sonnet-4.5 溫柔助產士流式陪伴同地道開胃食譜（自動級聯 deepseek-flash 同家庭 Sub2API 兜底）。',
    ],
    defaultModel: 'claude-sonnet-4.5',
    defaultBaseUrl: 'https://api.example.com/v1',
  },
  nutrition_text: {
    emoji: '🥣',
    label: ['极速配料文字与营养环', 'Fast Ingredients & Nutrition Rings', '極速成分文字與營養環'],
    desc: [
      '本地 RapidOCR 配料文字秒判与三餐六维温和滋养环（deepseek-flash 极速闪判）',
      'Instant verdict on local RapidOCR ingredient labels & 6-ring daily meal nourishment (deepseek-flash ultra-fast route)',
      '本地 RapidOCR 成分表文字秒判同三餐六維溫和滋養環（deepseek-flash 極速閃判）',
    ],
    recommend: [
      'deepseek-flash 极速处理配料表 OCR 文字判读与三餐六维滋养环（严控成本仅允许 Flash）。',
      'deepseek-flash handles ingredient OCR text analysis and 6-ring nutrition summaries at minimal cost (Flash-only guardrail enforced).',
      'deepseek-flash 極速處理成分表 OCR 文字判讀同三餐六維滋養環（嚴控成本僅限 Flash）。',
    ],
    defaultModel: 'deepseek-flash',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
  },
  fast_vision_scan: {
    emoji: '⚡',
    label: ['配料识字与视觉深扫', 'Label OCR & Visual Meal Scan', '成分識字與視覺深掃'],
    desc: [
      '本地 RapidOCR 极速识字扫雷（~2s）+ 无字菜品照片 gpt-6-luna 原生多模态视觉深扫',
      'Local RapidOCR fast label scan (~2s) + gpt-6-luna native multimodal vision for text-free meal photos',
      '本地 RapidOCR 極速識字掃雷（~2s）+ 無字餸菜相片 gpt-6-luna 原生多模態視覺深掃',
    ],
    recommend: [
      '包装配料与菜单优先走本地 RapidOCR + deepseek-flash（~2s）；无字餐盘照片走 gpt-6-luna 原生视觉秒扫。',
      'Packaged labels & menus prioritize local RapidOCR + deepseek-flash (~2s); text-free dish photos use gpt-6-luna native vision.',
      '包裝成分同餐牌優先行本地 RapidOCR + deepseek-flash（~2s）；無字餐碟相片行 gpt-6-luna 原生視覺秒掃。',
    ],
    defaultModel: 'gpt-6-luna',
    defaultBaseUrl: 'https://api.example.com',
  },
};

function slotMeta(locale: Locale, key: ModelSlotKey) {
  const m = SLOT_META[key];
  return {
    emoji: m.emoji,
    label: pick(locale, m.label[0], m.label[1], m.label[2]),
    desc: pick(locale, m.desc[0], m.desc[1], m.desc[2]),
    recommend: pick(locale, m.recommend[0], m.recommend[1], m.recommend[2]),
    defaultModel: m.defaultModel,
    defaultBaseUrl: m.defaultBaseUrl,
  };
}

const PROVIDERS: Array<{ value: ModelProviderType; label: [string, string, string]; baseUrl: string; models: string[] }> = [
  {
    value: 'openai_responses',
    label: ['OpenAI Responses 原生 (Codex 号池)', 'OpenAI Responses Native (Codex)', 'OpenAI Responses 原生（Codex 號池）'],
    baseUrl: 'https://api.example.com',
    models: ['gpt-6-luna', 'gpt-5.6-luna', 'gpt-5.6-terra'],
  },
  {
    value: 'openai_compatible',
    label: ['OpenAI 兼容', 'OpenAI Compatible', 'OpenAI 兼容'],
    baseUrl: 'http://192.168.1.100:8180/v1',
    models: ['claude-sonnet-4.5', 'claude-haiku-4.5', 'deepseek-flash', 'gpt-5.6', 'gpt-5-6-mini', 'gpt-6'],
  },
  {
    value: 'anthropic_native',
    label: ['Anthropic', 'Anthropic', 'Anthropic'],
    baseUrl: 'https://api.anthropic.com',
    models: ['claude-sonnet-4.5', 'claude-haiku-4.5', 'claude-sonnet-5-5', 'claude-opus-5-5'],
  },
  {
    value: 'gemini_native',
    label: ['Gemini', 'Gemini', 'Gemini'],
    baseUrl: 'https://generativelanguage.googleapis.com',
    models: ['gemini-3.8-flash', 'gemini-4-flash'],
  },
];

const PROVIDER_LABELS: Record<ModelProviderType, [string, string, string]> = {
  openai_responses: ['OpenAI Responses 原生 (Codex 号池)', 'OpenAI Responses Native (Codex Pool)', 'OpenAI Responses 原生（Codex 號池）'],
  openai_compatible: ['OpenAI 兼容 / Sub2API', 'OpenAI Compatible / Sub2API', 'OpenAI 兼容 / Sub2API'],
  anthropic_native: ['Anthropic 原生', 'Anthropic Native', 'Anthropic 原生'],
  gemini_native: ['Gemini 原生', 'Gemini Native', 'Gemini 原生'],
};

function providerLabel(locale: Locale, p: ModelProviderType): string {
  const t = PROVIDER_LABELS[p];
  return t ? pick(locale, t[0], t[1], t[2]) : p;
}

function isDisallowedDeepSeekModel(modelName: string): boolean {
  const lower = modelName.trim().toLowerCase();
  return lower.startsWith('deepseek') && lower !== 'deepseek-flash';
}

function defaultSlot(slot: ModelSlotKey): ModelSlotConfig {
  const m = SLOT_META[slot];
  return {
    slot,
    label: m.label[0],
    description: m.desc[0],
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
    fallbackSub2ApiBaseUrl: String(r.fallbackSub2ApiBaseUrl ?? 'http://192.168.1.100:8180/v1'),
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
  const { online, toast, boot, locale } = useApp();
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
        [slot]: {
          slot,
          ok: false,
          latencyMs: 0,
          providerUsed: 'openai_compatible',
          modelUsed: '',
          error: (e as Error).message || pick(locale, '连接失败', 'Connection failed', '連線失敗'),
        },
      }));
    }
  };

  const saveSlot = async (slot: ModelSlotKey, patch: Partial<ModelSlotConfig>) => {
    if (patch.model && isDisallowedDeepSeekModel(patch.model)) {
      toast(
        pick(
          locale,
          '💡 成本护栏生效：DeepSeek 仅允许使用 deepseek-flash',
          '💡 Cost guardrail active: only deepseek-flash is permitted for DeepSeek',
          '💡 成本護欄生效：DeepSeek 僅容許使用 deepseek-flash',
        ),
      );
      patch = { ...patch, model: 'deepseek-flash' };
    }
    try {
      const res = await api.put<unknown>('/api/settings/models', { slots: { [slot]: patch } }, 15000);
      const c = normConfig(res);
      if (c && c.slots[slot]) setCfg(c);
      else await load();
      toast(
        pick(
          locale,
          '✅ 模型槽位已保存（密钥仅保存在家庭服务器）',
          '✅ Model slot saved (API key stays on your home server)',
          '✅ 模型槽位已儲存（密鑰只會保存喺家庭伺服器）',
        ),
      );
      return true;
    } catch (e) {
      toast(
        pick(
          locale,
          `保存失败：${(e as Error).message || '请检查网络'}`,
          `Save failed: ${(e as Error).message || 'Check your network'}`,
          `儲存失敗：${(e as Error).message || '請檢查網絡'}`,
        ),
      );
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
          {cfg
            ? view.fallbackConnected
              ? pick(locale, '🟢 Sub2API 内网兜底在线', '🟢 Home Sub2API Fallback Online', '🟢 Sub2API 內網兜底在線')
              : pick(locale, '🟡 Sub2API 兜底未连通', '🟡 Sub2API Fallback Unreachable', '🟡 Sub2API 兜底未連通')
            : online
              ? pick(locale, '读取中…', 'Loading…', '讀取中⋯')
              : pick(locale, '🌿 外出离线中', '🌿 Offline', '🌿 外出離線中')}
        </span>
        {ocrAvailable !== undefined && (
          <span className={`status-pill ${ocrAvailable ? '' : 'syncing'}`}>
            {ocrAvailable
              ? pick(locale, '⚡ 本地 RapidOCR 识字在线', '⚡ Local RapidOCR Online', '⚡ 本地 RapidOCR 識字在線')
              : pick(locale, '🔍 本地 OCR 未就绪 · 视觉兜底', '🔍 Local OCR Unavailable · Vision Fallback', '🔍 本地 OCR 未就緒 · 視覺兜底')}
          </span>
        )}
        <span className="tiny faint" style={{ overflowWrap: 'anywhere' }}>
          {pick(locale, '家庭通道：', 'Home route: ', '家庭通道：')}
          {view.fallbackSub2ApiBaseUrl}
        </span>
      </div>
      {loadError && !cfg && (
        <p className="small muted">
          {pick(
            locale,
            '连上家里 Wi-Fi 后可查看与配置四级模型矩阵；未配置的槽位会自动回退到同机 Sub2API。',
            'Connect to home Wi-Fi to view and configure the 4-tier model matrix. Unconfigured slots automatically fall back to local Sub2API.',
            '連上屋企 Wi-Fi 後可以查看同設定四級模型矩陣；未設定嘅槽位會自動回退到同機 Sub2API。',
          )}
        </p>
      )}

      {SLOT_ORDER.map((k) => {
        const s = view.slots[k];
        const m = slotMeta(locale, k);
        const t = tests[k];
        return (
          <div className="tb-slot" key={k} data-slot={k}>
            <div className="tb-slot-head">
              <span className="tb-slot-emoji">{m.emoji}</span>
              <div className="grow">
                <div className="row wrap" style={{ gap: 6 }}>
                  <b>{m.label}</b>
                  <span className="tag">{k}</span>
                  {s.usingFallback ? (
                    <span className="tag amber">{pick(locale, '家庭 gpt-5.6 通道', 'Home gpt-5.6 Route', '家庭 gpt-5.6 通道')}</span>
                  ) : (
                    <span className="tag sage">{pick(locale, '极速专线', 'Fast Dedicated Route', '極速專線')}</span>
                  )}
                  {!s.enabled && <span className="tag coral">{pick(locale, '已停用', 'Disabled', '已停用')}</span>}
                </div>
                <div className="tiny muted" style={{ marginTop: 4 }}>
                  {m.desc}
                </div>
              </div>
            </div>
            <dl className="tb-kv">
              <dt>{pick(locale, '服务商', 'Provider', '服務商')}</dt>
              <dd>{providerLabel(locale, s.provider)}</dd>
              <dt>{pick(locale, '当前使用', 'Active Model', '目前使用')}</dt>
              <dd>{s.usingFallback ? pick(locale, 'gpt-5.6 · 家庭通道', 'gpt-5.6 · Home Route', 'gpt-5.6 · 家庭通道') : s.model}</dd>
              {s.usingFallback && s.hasCustomKey && (
                <>
                  <dt>{pick(locale, '已配置专线', 'Configured Route', '已設定專線')}</dt>
                  <dd>{s.model}</dd>
                </>
              )}
              <dt>{pick(locale, '密钥', 'API Key', '密鑰')}</dt>
              <dd>
                {s.hasCustomKey
                  ? s.apiKeyMasked || pick(locale, '已配置（已脱敏）', 'Configured (masked)', '已設定（已遮罩）')
                  : pick(locale, '未单独配置 · 走家庭 Sub2API', 'Not set · Using home Sub2API', '未單獨設定 · 行家庭 Sub2API')}
              </dd>
            </dl>
            <div className="tiny faint">💡 {m.recommend}</div>
            {t && t !== 'running' && (
              <div className={`tb-test ${t.ok ? 'ok' : 'fail'}`} role="status">
                {t.ok ? (
                  <>
                    <b style={{ color: 'var(--sage)' }}>
                      {pick(locale, `✓ 连通 · ${t.latencyMs}ms`, `✓ Connected · ${t.latencyMs}ms`, `✓ 已連通 · ${t.latencyMs}ms`)}
                    </b>
                    {t.modelUsed && <span className="muted"> · {t.modelUsed}</span>}
                    {t.sampleReply && (
                      <div style={{ marginTop: 4 }}>
                        {locale === 'en' ? `"${t.sampleReply.slice(0, 120)}"` : `「${t.sampleReply.slice(0, 120)}」`}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <b style={{ color: 'var(--coral)' }}>{pick(locale, '✗ 测试未通过', '✗ Test Failed', '✗ 測試未通過')}</b>
                    <div className="muted" style={{ marginTop: 2, overflowWrap: 'anywhere' }}>
                      {t.error || pick(locale, '请检查地址、模型名与密钥', 'Check base URL, model name, and API key', '請檢查網址、模型名稱同密鑰')}
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="grid-2">
              <button className="btn soft sm" onClick={() => void runTest(k)} disabled={!online || t === 'running'}>
                {t === 'running' ? <span className="spinner" /> : '⚡'}{' '}
                {s.hasCustomKey
                  ? pick(locale, '测试专线', 'Test Route', '測試專線')
                  : pick(locale, '测试家庭通道', 'Test Home Route', '測試家庭通道')}
              </button>
              <button className="btn ghost sm" onClick={() => setEditing(k)} disabled={!cfg}>
                {pick(locale, '✎ 配置', '✎ Configure', '✎ 設定')}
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
  const { toast, locale } = useApp();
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
  const m = slotMeta(locale, slot);

  const normalizeModel = (rawModel: string): string => {
    const trimmed = rawModel.trim();
    if (isDisallowedDeepSeekModel(trimmed)) {
      toast(
        pick(
          locale,
          '💡 成本护栏：DeepSeek 仅允许使用 deepseek-flash',
          '💡 Cost guardrail: only deepseek-flash is allowed for DeepSeek',
          '💡 成本護欄：DeepSeek 僅容許使用 deepseek-flash',
        ),
      );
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
    <Sheet open onClose={onClose} title={pick(locale, `配置 · ${m.label}`, `Configure · ${m.label}`, `設定 · ${m.label}`)} icon={m.emoji}>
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
        <p className="small muted">
          {m.recommend}{' '}
          {pick(
            locale,
            '留空密钥则保持原样；未配置专属密钥时自动回退同机 Sub2API。',
            'Leave API key blank to keep the existing one; without a dedicated key, this slot falls back to local Sub2API.',
            '密鑰留空會維持原樣；未設定專屬密鑰時會自動回退同機 Sub2API。',
          )}
        </p>
        <div className="field tb-provider-seg">
          <span>{pick(locale, '服务商', 'Provider', '服務商')}</span>
          <Seg
            value={provider}
            onChange={(v) => {
              setProvider(v);
              const np = PROVIDERS.find((x) => x.value === v) ?? PROVIDERS[0]!;
              setBaseUrl(np.baseUrl);
              if (!np.models.includes(model)) setModel(np.models[0]!);
            }}
            options={PROVIDERS.map((x) => ({ value: x.value, label: pick(locale, x.label[0], x.label[1], x.label[2]) }))}
            ariaLabel={pick(locale, '选择服务商', 'Select provider', '選擇服務商')}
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
                setBaseUrl('https://api.example.com');
                setModel('gpt-6-luna');
              }}
            >
              🚀 Custom Gateway Codex (gpt-6-luna)
            </button>
          </div>
        )}
        {provider === 'openai_compatible' && (
          <div className="row wrap" style={{ gap: 8, marginTop: -4 }}>
            <button
              type="button"
              className="tag peach"
              onClick={() => {
                setBaseUrl('https://api.example.com/v1');
                setModel('claude-sonnet-4.5');
              }}
            >
              🌸 Custom Gateway Claude (claude-sonnet-4.5)
            </button>
            <button
              type="button"
              className="tag sage"
              onClick={() => {
                setBaseUrl('https://api.deepseek.com/v1');
                setModel('deepseek-flash');
              }}
            >
              {pick(locale, '⚡ DeepSeek 官方 (deepseek-flash)', '⚡ DeepSeek Official (deepseek-flash)', '⚡ DeepSeek 官方 (deepseek-flash)')}
            </button>
            <button
              type="button"
              className="tag"
              onClick={() => {
                setBaseUrl('http://192.168.1.100:8180/v1');
                setModel('gpt-5.6');
              }}
            >
              {pick(locale, '🏠 家庭 Sub2API (gpt-5.6)', '🏠 Home Sub2API (gpt-5.6)', '🏠 家庭 Sub2API (gpt-5.6)')}
            </button>
          </div>
        )}
        <label className="field">
          <span>{pick(locale, '模型名（DeepSeek 仅限 deepseek-flash）', 'Model Name (DeepSeek restricted to deepseek-flash)', '模型名稱（DeepSeek 僅限 deepseek-flash）')}</span>
          <input className="input" value={model} onChange={(e) => setModel(e.target.value)} list={`models-${slot}`} spellCheck={false} autoCapitalize="off" />
          <datalist id={`models-${slot}`}>
            {p.models.map((mod) => (
              <option key={mod} value={mod} />
            ))}
          </datalist>
        </label>
        <div className="row wrap" style={{ gap: 8 }}>
          {p.models.map((mod) => (
            <button type="button" key={mod} className="chip" aria-pressed={model === mod} onClick={() => setModel(mod)}>
              {mod}
            </button>
          ))}
        </div>
        <label className="field">
          <span>{pick(locale, 'API Key（只写不回显）', 'API Key (write-only, never echoed)', 'API Key（只寫入不回顯）')}</span>
          <input
            className="input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={
              current.hasCustomKey
                ? pick(
                    locale,
                    `已配置 ${current.apiKeyMasked ?? 'sk-***'} · 留空保持不变`,
                    `Configured ${current.apiKeyMasked ?? 'sk-***'} · Leave blank to keep`,
                    `已設定 ${current.apiKeyMasked ?? 'sk-***'} · 留空保持不變`,
                  )
                : pick(locale, '可留空，自动走 Sub2API 兜底', 'Optional — leave blank for Sub2API fallback', '可留空，自動行 Sub2API 兜底')
            }
            autoComplete="new-password"
            spellCheck={false}
            autoCapitalize="off"
          />
        </label>
        <label className="field">
          <span>{pick(locale, 'Temperature（可选）', 'Temperature (optional)', 'Temperature（可選）')}</span>
          <input
            className="input"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            inputMode="decimal"
            placeholder={pick(locale, '例如 0.3', 'e.g. 0.3', '例如 0.3')}
          />
        </label>
        <Toggle
          checked={enabled}
          onChange={setEnabled}
          label={pick(locale, '启用此槽位', 'Enable this slot', '啟用呢個槽位')}
          sub={pick(locale, '停用后该场景自动使用 Sub2API 兜底模型', 'When disabled, this task falls back to Sub2API automatically', '停用後該場景會自動使用 Sub2API 兜底模型')}
        />
        {testResult && (
          <div className={`tb-test ${testResult !== 'running' && testResult.ok ? 'ok' : testResult === 'running' ? '' : 'fail'}`}>
            {testResult === 'running'
              ? pick(locale, '正在测试…', 'Testing…', '正在測試⋯')
              : testResult.ok
                ? `${pick(locale, `✓ 连通 · ${testResult.latencyMs}ms`, `✓ Connected · ${testResult.latencyMs}ms`, `✓ 已連通 · ${testResult.latencyMs}ms`)}${testResult.modelUsed ? ` · ${testResult.modelUsed}` : ''}`
                : `✗ ${testResult.error || pick(locale, '测试未通过', 'Test failed', '測試未通過')}`}
          </div>
        )}
        <div className="grid-2">
          <button type="button" className="btn soft" disabled={testResult === 'running'} onClick={() => void onTest(slot, patch())}>
            {pick(locale, '⚡ 先测一下', '⚡ Test First', '⚡ 先測一下')}
          </button>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? <span className="spinner" /> : null} {pick(locale, '保存', 'Save', '儲存')}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
