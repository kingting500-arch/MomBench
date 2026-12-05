import { useEffect, useRef, useState } from 'react';
import type { DietScanResponse, IngredientScan, ScanType } from '@mombench/shared-contract';
import { api, ApiError, uuid } from '../api/client';
import { useApp } from '../state/store';
import { fileToResizedDataUrl } from '../lib/image';
import { copyText } from '../lib/ux';
import { Md } from '../lib/md';
import { localScan, TAKEOUT_NOTE } from '../lib/ingredientCheck';
import { Level, Seg, Sheet } from '../design-system/components';
import { IconCamera, IconCopy, IconImage } from '../design-system/icons';

const TYPES: Array<{ value: ScanType; label: string; hint: string }> = [
  { value: 'package_label', label: '拍配料表', hint: '超市包装背面的配料表 / 营养成分表（本地 OCR ~2s 秒判）' },
  { value: 'restaurant_menu', label: '拍菜单', hint: '餐厅或外卖菜单，帮你挑 2–3 道安心菜' },
  { value: 'dish_photo', label: '拍餐盘', hint: '面前这盘菜，看看熟没熟、有没有雷' },
];

function resolveEngineBadge(modelUsed?: string): { cls: string; text: string } | null {
  const m = (modelUsed ?? '').trim().toLowerCase();
  if (!m) return null;
  if (m === 'local') return { cls: '', text: '🌿 本地离线字典初筛' };
  if (m.includes('rapidocr') || (m.includes('ocr') && m.includes('flash'))) {
    return { cls: 'sage', text: '⚡ 本地OCR + 极速闪判' };
  }
  if (m.includes('deepseek-flash') || m.includes('nutrition_text')) {
    return { cls: 'sage', text: '⚡ DeepSeek 极速判读' };
  }
  return { cls: 'peach', text: '🔍 多模态视觉深扫' };
}

export function ScanResult({
  scan,
  modelUsed,
  onCopy,
}: {
  scan: IngredientScan;
  modelUsed?: string;
  onCopy?: (t: string) => void;
}) {
  const { toast } = useApp();
  const note = scan.takeoutNoteSuggestion || (scan.scanType !== 'package_label' ? TAKEOUT_NOTE : null);
  const effectiveModel = modelUsed ?? (scan as IngredientScan & { modelUsed?: string }).modelUsed;
  const engineBadge = resolveEngineBadge(effectiveModel);

  return (
    <div className="stack scan-result">
      <div className={`verdict-hero lvl-${scan.overallLevel}`}>
        <div className="row wrap" style={{ gap: 8 }}>
          <Level
            level={scan.overallLevel}
            size="lg"
            text={scan.overallLevel === 'green' ? '🟢 安心吃' : scan.overallLevel === 'yellow' ? '🟡 适量吃' : '🔴 建议避开'}
          />
          {engineBadge && <span className={`tag ${engineBadge.cls} scan-engine-tag`}>{engineBadge.text}</span>}
        </div>
        {scan.productOrShopName && <div className="small muted">{scan.productOrShopName}</div>}
        <p className="verdict-line">{scan.oneLineVerdict}</p>
      </div>
      {scan.flaggedIngredients?.length > 0 && (
        <div className="card sunk" style={{ padding: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            揪出的风险项
          </div>
          <div className="stack-sm">
            {scan.flaggedIngredients.map((f, i) => (
              <div key={i} className="flag-row">
                <Level level={f.level} text={f.level === 'red' ? '避开' : f.level === 'yellow' ? '注意' : '安心'} />
                <div className="grow">
                  <b>{f.name}</b>
                  <div className="small muted">{f.reason}</div>
                  {f.safeAlternative && (
                    <div className="small" style={{ color: 'var(--sage)' }}>
                      替代：{f.safeAlternative}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {scan.recommendedDishes && scan.recommendedDishes.length > 0 && (
        <div className="card tint-sage" style={{ padding: 14 }}>
          <b>这家店推荐这样点 🌿</b>
          <ul className="md" style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {scan.recommendedDishes.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}
      {scan.aiAdviceMd && <Md text={scan.aiAdviceMd} />}
      {note && (
        <div className="takeout">
          <div className="eyebrow">孕妇餐外卖备注 · 一键复制</div>
          <p>{note}</p>
          <button
            className="btn soft block"
            onClick={async () => {
              const ok = await copyText(note);
              toast(ok ? '已复制，粘贴到外卖备注即可 📋' : '复制失败，请长按文字手动复制');
              onCopy?.(note);
            }}
          >
            <IconCopy style={{ width: 18, height: 18 }} /> 复制外卖备注
          </button>
        </div>
      )}
    </div>
  );
}

export function ScannerSheet({
  open,
  onClose,
  initialType = 'package_label',
  initialImage,
}: {
  open: boolean;
  onClose: () => void;
  initialType?: ScanType;
  initialImage?: string | null;
}) {
  const { boot, gestation, showUrgent, online } = useApp();
  const [type, setType] = useState<ScanType>(initialType);
  const [img, setImg] = useState<string | null>(initialImage ?? null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [visionStage, setVisionStage] = useState(false);
  const [err, setErr] = useState('');
  const [scan, setScan] = useState<IngredientScan | null>(null);
  const [modelUsed, setModelUsed] = useState<string | undefined>(undefined);
  const camRef = useRef<HTMLInputElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const generation = useRef(0);

  useEffect(() => {
    generation.current++;
    setBusy(false);
    setVisionStage(false);
    if (open) {
      setType(initialType);
      setImg(initialImage ?? null);
      setScan(null);
      setModelUsed(undefined);
      setErr('');
      setText('');
    }
  }, [open, initialType, initialImage]);

  useEffect(() => {
    if (!busy || !img) {
      setVisionStage(false);
      return;
    }
    setVisionStage(false);
    const timer = window.setTimeout(() => {
      setVisionStage(true);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [busy, img]);

  const pick = async (f?: File | null) => {
    if (!f) return;
    setErr('');
    try {
      setImg(await fileToResizedDataUrl(f, 1600));
      setScan(null);
      setModelUsed(undefined);
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const run = async () => {
    if (!img && !text.trim()) {
      setErr('拍一张照片，或输入配料 / 菜名都可以');
      return;
    }
    const request = ++generation.current;
    setBusy(true);
    setScan(null);
    setModelUsed(undefined);
    setErr('');
    try {
      const res = await api.post<DietScanResponse>(
        '/api/diet/scan',
        { scanType: type, imageBase64: img ?? undefined, textQuery: text.trim() || undefined, clientUuid: uuid() },
        75000,
      );
      if (generation.current !== request) return;
      setScan(res.scan);
      setModelUsed(res.modelUsed);
      if (res.redFlagAlert?.triggered) showUrgent(res.redFlagAlert);
    } catch (error) {
      if (generation.current !== request) return;
      if (!text.trim()) {
        setErr(
          error instanceof ApiError && error.status === 422
            ? '照片尚未识别。' + error.message
            : '照片尚未识别。请检查家庭网络后重试，也可以手动输入配料。',
        );
        return;
      }
      const directives = boot?.activeDirectives ?? [];
      const local = localScan(text, type, directives);
      if (local.overallLevel !== 'green') {
        setScan(local);
        setModelUsed('local');
      }
      const prefix = img ? '照片尚未识别。' : '';
      setErr(
        prefix +
          (local.overallLevel === 'green'
            ? '本地文字初筛没有匹配到提醒，暂时无法给出食用结论。'
            : '以下仅为你输入的文字匹配到的本地提醒。'),
      );
    } finally {
      if (generation.current === request) setBusy(false);
    }
  };

  const hint = TYPES.find((t) => t.value === type)?.hint;

  return (
    <Sheet open={open} onClose={onClose} title="拍一下 · 能不能吃" icon="📷" labelledBy="scan-title">
      <div className="stack">
        <Seg
          value={type}
          onChange={(v) => {
            generation.current++;
            setBusy(false);
            setType(v);
            setScan(null);
            setModelUsed(undefined);
            setErr('');
          }}
          options={TYPES.map((t) => ({ value: t.value, label: t.label }))}
          ariaLabel="扫描类型"
        />
        <p className="small muted">{hint}</p>

        <div className={`shot ${img ? 'has' : ''}`}>
          {img ? (
            <img src={img} alt="待扫描图片预览" />
          ) : (
            <div className="shot-empty">
              <IconCamera style={{ width: 34, height: 34 }} />
              <span>对准文字拍清楚一点就好</span>
            </div>
          )}
        </div>
        <div className="grid-2">
          <button className="btn peach" disabled={busy} onClick={() => camRef.current?.click()}>
            <IconCamera style={{ width: 20, height: 20 }} /> {img ? '重拍' : '拍照'}
          </button>
          <button className="btn ghost" disabled={busy} onClick={() => albumRef.current?.click()}>
            <IconImage style={{ width: 20, height: 20 }} /> 相册
          </button>
        </div>
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void pick(e.target.files?.[0])} />
        <input ref={albumRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />

        <textarea
          className="textarea"
          style={{ minHeight: 80 }}
          placeholder={type === 'package_label' ? '也可以直接输入配料，如：生牛乳、白砂糖、阿斯巴甜…' : '也可以输入菜名，如：番茄牛腩、毛血旺、刺身拼盘…'}
          value={text}
          readOnly={busy}
          onChange={(e) => {
            setText(e.target.value);
            setScan(null);
            setModelUsed(undefined);
            setErr('');
          }}
        />
        {!online && <div className="tip-line">🌿 离家中：会先用手机本地字典初筛；回家连上 Wi-Fi 可获得完整 AI 扫雷。</div>}
        {err && <div className="tip-line warn">{err}</div>}
        {busy && (
          <div className={`scan-stage-banner ${visionStage ? 'vision' : 'ocr'}`} role="status" aria-live="polite">
            {img
              ? visionStage
                ? '🔍 未见清晰印刷配料，正在调用多模态视觉深扫菜品…'
                : '⚡ 正在本地极速识字扫雷…'
              : '⚡ 正在极速判读配料与医嘱禁忌…'}
          </div>
        )}
        <button className="btn lg block" onClick={run} disabled={busy || (!img && !text.trim())}>
          {busy ? (
            <>
              <span className="spinner" /> {img && visionStage ? '多模态视觉深扫中…' : '极速扫雷中…'}
            </>
          ) : (
            '开始扫雷'
          )}
        </button>
        {scan && <ScanResult scan={scan} modelUsed={modelUsed} />}
        <p className="tiny faint center">孕周 {gestation.weeks} 周 · 个人过敏与医嘱已自动叠加</p>
      </div>
    </Sheet>
  );
}
