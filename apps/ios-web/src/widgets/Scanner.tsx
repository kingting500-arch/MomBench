import { useEffect, useRef, useState } from 'react';
import type { DietScanResponse, IngredientScan, ScanType } from '@mombench/shared-contract';
import { api, ApiError, uuid } from '../api/client';
import { useApp } from '../state/store';
import { pick } from '../i18n';
import { fileToResizedDataUrl } from '../lib/image';
import { copyText } from '../lib/ux';
import { Md } from '../lib/md';
import { getTakeoutNote, localScan } from '../lib/ingredientCheck';
import { Level, Seg, Sheet } from '../design-system/components';
import { IconCamera, IconCopy, IconImage } from '../design-system/icons';

const TYPES: Array<{ value: ScanType; label: [string, string, string]; hint: [string, string, string] }> = [
  {
    value: 'package_label',
    label: ['拍配料表', 'Label', '影配料表'],
    hint: [
      '超市包装背面的配料表 / 营养成分表（本地 OCR ~2s 秒判）',
      'Ingredient label on packaged foods (~2s local OCR + AI verdict)',
      '超市包裝背面嘅配料表 / 營養標籤（本地 OCR ~2 秒即判）',
    ],
  },
  {
    value: 'restaurant_menu',
    label: ['拍菜单', 'Menu', '影餐牌'],
    hint: [
      '餐厅或外卖菜单，帮你挑 2–3 道安心菜',
      'Restaurant or delivery menu — suggests 2–3 pregnancy-safe picks',
      '餐廳或外賣餐牌，幫你揀 2–3 道安心菜式',
    ],
  },
  {
    value: 'dish_photo',
    label: ['拍餐盘', 'Dish', '影餸菜'],
    hint: [
      '面前这盘菜，看看熟没熟、有没有雷',
      'Snap the dish in front of you to check doneness & hidden risks',
      '面前呢碟餸，睇下熟唔熟、有冇孕期地雷',
    ],
  },
];

function resolveEngineBadge(locale: 'zh-CN' | 'en' | 'zh-HK', modelUsed?: string): { cls: string; text: string } | null {
  const m = (modelUsed ?? '').trim().toLowerCase();
  if (!m) return null;
  if (m === 'local') return { cls: '', text: pick(locale, '🌿 本地离线字典初筛', '🌿 Offline Local Check', '🌿 本地離線字典初篩') };
  if (m.includes('rapidocr') || (m.includes('ocr') && m.includes('flash'))) {
    return { cls: 'sage', text: pick(locale, '⚡ 本地OCR + 极速闪判', '⚡ Local OCR + Fast AI', '⚡ 本地 OCR + 極速閃判') };
  }
  if (m.includes('deepseek-flash') || m.includes('nutrition_text')) {
    return { cls: 'sage', text: pick(locale, '⚡ DeepSeek 极速判读', '⚡ Fast AI Verdict', '⚡ 極速 AI 判讀') };
  }
  return { cls: 'peach', text: pick(locale, '🔍 多模态视觉深扫', '🔍 Multimodal Vision Scan', '🔍 多模態視覺深掃') };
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
  const { toast, locale } = useApp();
  const note = scan.takeoutNoteSuggestion || (scan.scanType !== 'package_label' ? getTakeoutNote(locale) : null);
  const effectiveModel = modelUsed ?? (scan as IngredientScan & { modelUsed?: string }).modelUsed;
  const engineBadge = resolveEngineBadge(locale, effectiveModel);

  return (
    <div className="stack scan-result">
      <div className={`verdict-hero lvl-${scan.overallLevel}`}>
        <div className="row wrap" style={{ gap: 8 }}>
          <Level
            level={scan.overallLevel}
            size="lg"
            text={
              scan.overallLevel === 'green'
                ? pick(locale, '🟢 安心吃', '🟢 Safe', '🟢 安心食')
                : scan.overallLevel === 'yellow'
                  ? pick(locale, '🟡 适量吃', '🟡 Moderate', '🟡 適量食')
                  : pick(locale, '🔴 建议避开', '🔴 Avoid', '🔴 建議避開')
            }
          />
          {engineBadge && <span className={`tag ${engineBadge.cls} scan-engine-tag`}>{engineBadge.text}</span>}
        </div>
        {scan.productOrShopName && <div className="small muted">{scan.productOrShopName}</div>}
        <p className="verdict-line">{scan.oneLineVerdict}</p>
      </div>
      {scan.flaggedIngredients?.length > 0 && (
        <div className="card sunk" style={{ padding: 14 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            {pick(locale, '揪出的风险项', 'Flagged Ingredients', '揪出嘅風險項')}
          </div>
          <div className="stack-sm">
            {scan.flaggedIngredients.map((f, i) => (
              <div key={i} className="flag-row">
                <Level
                  level={f.level}
                  text={
                    f.level === 'red'
                      ? pick(locale, '避开', 'Avoid', '避開')
                      : f.level === 'yellow'
                        ? pick(locale, '注意', 'Watch', '留意')
                        : pick(locale, '安心', 'Safe', '安心')
                  }
                />
                <div className="grow">
                  <b>{f.name}</b>
                  <div className="small muted">{f.reason}</div>
                  {f.safeAlternative && (
                    <div className="small" style={{ color: 'var(--sage)' }}>
                      {pick(locale, '替代：', 'Swap: ', '替代：')}
                      {f.safeAlternative}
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
          <b>{pick(locale, '这家店推荐这样点 🌿', 'Safe Picks from This Menu 🌿', '呢間鋪推薦咁樣點 🌿')}</b>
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
          <div className="eyebrow">{pick(locale, '孕妇餐外卖备注 · 一键复制', 'Pregnancy Delivery Note · 1-Tap Copy', '孕婦餐外賣備註 · 一鍵複製')}</div>
          <p>{note}</p>
          <button
            className="btn soft block"
            onClick={async () => {
              const ok = await copyText(note);
              toast(
                ok
                  ? pick(locale, '已复制，粘贴到外卖备注即可 📋', 'Copied — paste into delivery notes 📋', '已複製，貼落外賣備註就得 📋')
                  : pick(locale, '复制失败，请长按文字手动复制', 'Copy failed — long-press text manually', '複製失敗，請長按文字手動複製'),
              );
              onCopy?.(note);
            }}
          >
            <IconCopy style={{ width: 18, height: 18 }} /> {pick(locale, '复制外卖备注', 'Copy Note', '複製外賣備註')}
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
  const { boot, gestation, showUrgent, online, locale } = useApp();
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

  const pickPhoto = async (f?: File | null) => {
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
        { scanType: type, imageBase64: img ?? undefined, textQuery: text.trim() || undefined, clientUuid: uuid(), locale },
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

  const typeObj = TYPES.find((t) => t.value === type);
  const hint = typeObj ? pick(locale, typeObj.hint[0], typeObj.hint[1], typeObj.hint[2]) : '';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={pick(locale, '拍一下 · 能不能吃', 'Snap & Check Food Safety', '影一下 · 食唔食得')}
      icon="📷"
      labelledBy="scan-title"
    >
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
          options={TYPES.map((t) => ({ value: t.value, label: pick(locale, t.label[0], t.label[1], t.label[2]) }))}
          ariaLabel={pick(locale, '扫描类型', 'Scan mode', '掃描類型')}
        />
        <p className="small muted">{hint}</p>

        <div className={`shot ${img ? 'has' : ''}`}>
          {img ? (
            <img src={img} alt={pick(locale, '待扫描图片预览', 'Preview photo to scan', '待掃描相片預覽')} />
          ) : (
            <div className="shot-empty">
              <IconCamera style={{ width: 34, height: 34 }} />
              <span>{pick(locale, '对准文字拍清楚一点就好', 'Frame the text clearly and snap', '對準文字影清楚少少就得')}</span>
            </div>
          )}
        </div>
        <div className="grid-2">
          <button className="btn peach" disabled={busy} onClick={() => camRef.current?.click()}>
            <IconCamera style={{ width: 20, height: 20 }} /> {img ? pick(locale, '重拍', 'Retake', '重影') : pick(locale, '拍照', 'Camera', '影相')}
          </button>
          <button className="btn ghost" disabled={busy} onClick={() => albumRef.current?.click()}>
            <IconImage style={{ width: 20, height: 20 }} /> {pick(locale, '相册', 'Photos', '相簿')}
          </button>
        </div>
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void pickPhoto(e.target.files?.[0])} />
        <input ref={albumRef} type="file" accept="image/*" hidden onChange={(e) => void pickPhoto(e.target.files?.[0])} />

        <textarea
          className="textarea"
          style={{ minHeight: 80 }}
          placeholder={
            type === 'package_label'
              ? pick(
                  locale,
                  '也可以直接输入配料，如：生牛乳、白砂糖、阿斯巴甜…',
                  'Or paste ingredients, e.g.: pasteurized milk, sugar, aspartame…',
                  '亦可以直接輸入配料，例如：生牛乳、白砂糖、阿斯巴甜…',
                )
              : pick(
                  locale,
                  '也可以输入菜名，如：番茄牛腩、毛血旺、刺身拼盘…',
                  'Or type dish names, e.g.: tomato beef, sashimi platter, soft cheese…',
                  '亦可以輸入菜名，例如：番茄牛腩、刺身拼盤、生醃海鮮…',
                )
          }
          value={text}
          readOnly={busy}
          onChange={(e) => {
            setText(e.target.value);
            setScan(null);
            setModelUsed(undefined);
            setErr('');
          }}
        />
        {!online && (
          <div className="tip-line">
            {pick(
              locale,
              '🌿 离家中：会先用手机本地字典初筛；回家连上 Wi-Fi 可获得完整 AI 扫雷。',
              '🌿 Offline: checks local safety rules first; reconnect to home Wi‑Fi for full AI scanning.',
              '🌿 出街離線中：會先用手機本地字典初篩；返屋企連 Wi‑Fi 可做完整 AI 掃雷。',
            )}
          </div>
        )}
        {err && <div className="tip-line warn">{err}</div>}
        {busy && (
          <div className={`scan-stage-banner ${visionStage ? 'vision' : 'ocr'}`} role="status" aria-live="polite">
            {img
              ? visionStage
                ? pick(locale, '🔍 未见清晰印刷配料，正在调用多模态视觉深扫菜品…', '🔍 Switching to multimodal vision scan…', '🔍 未見清晰印刷配料，轉用多模態視覺深掃菜品…')
                : pick(locale, '⚡ 正在本地极速识字扫雷…', '⚡ Fast local OCR + safety check…', '⚡ 本地極速識字掃雷中…')
              : pick(locale, '⚡ 正在极速判读配料与医嘱禁忌…', '⚡ Checking ingredients & personal allergies…', '⚡ 極速判讀配料同個人醫囑禁忌中…')}
          </div>
        )}
        <button className="btn lg block" onClick={run} disabled={busy || (!img && !text.trim())}>
          {busy ? (
            <>
              <span className="spinner" />{' '}
              {img && visionStage
                ? pick(locale, '多模态视觉深扫中…', 'Deep vision scanning…', '多模態視覺深掃中…')
                : pick(locale, '极速扫雷中…', 'Scanning…', '極速掃雷中…')}
            </>
          ) : (
            pick(locale, '开始扫雷', 'Scan Safety', '開始掃雷')
          )}
        </button>
        {scan && <ScanResult scan={scan} modelUsed={modelUsed} />}
        <p className="tiny faint center">
          {pick(
            locale,
            `孕周 ${gestation.weeks} 周 · 个人过敏与医嘱已自动叠加`,
            `Week ${gestation.weeks} · Personal allergies & OB directives applied`,
            `孕 ${gestation.weeks} 週 · 已自動疊加個人過敏同醫囑禁忌`,
          )}
        </p>
      </div>
    </Sheet>
  );
}
