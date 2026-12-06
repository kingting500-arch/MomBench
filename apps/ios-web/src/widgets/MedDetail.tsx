import type { HaleLactationCode, MedSkincareItem, TrafficLightLevel } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { medCatLabel, medLevelText, pick } from '../i18n';
import { Md } from '../lib/md';
import { Level, LEVEL_EMOJI, Sheet } from '../design-system/components';

export const MED_LEVEL_TEXT: Record<TrafficLightLevel, string> = {
  green: '安心用',
  yellow: '谨慎用',
  red: '禁用',
};

const MED_CAT_EMOJI: Record<string, string> = {
  退烧镇痛: '🌡️',
  感冒止咳: '🤧',
  抗感染抗生素: '🦠',
  胃肠止吐通便: '🩺',
  过敏外用药: '🩹',
  孕期补充剂: '💊',
  护肤保湿清洁: '🧴',
  功效抗老祛痘: '✨',
  彩妆防晒美发: '☀️',
};

export const medCatEmoji = (category?: string, kind?: string) =>
  (category && MED_CAT_EMOJI[category]) || (kind === 'skincare' ? '🧴' : '💊');

function getHaleLabel(code: HaleLactationCode, locale: 'zh-CN' | 'en' | 'zh-HK'): { label: string; cls: string } {
  const map: Record<HaleLactationCode, { text: [string, string, string]; cls: string }> = {
    L1: { text: ['L1 · 哺乳最安全', 'L1 · Safest in Lactation', 'L1 · 哺乳最安全'], cls: 'sage' },
    L2: { text: ['L2 · 哺乳较安全', 'L2 · Safer in Lactation', 'L2 · 哺乳較安全'], cls: 'sage' },
    L3: { text: ['L3 · 哺乳中等安全', 'L3 · Moderately Safe', 'L3 · 哺乳中等安全'], cls: 'amber' },
    L4: { text: ['L4 · 哺乳可能有害', 'L4 · Possibly Hazardous', 'L4 · 哺乳可能有害'], cls: 'coral' },
    L5: { text: ['L5 · 哺乳严禁使用', 'L5 · Contraindicated', 'L5 · 哺乳嚴禁使用'], cls: 'coral' },
  };
  const e = map[code];
  return { label: pick(locale, e.text[0], e.text[1], e.text[2]), cls: e.cls };
}

export function MedRow({ item, onOpen }: { item: MedSkincareItem; onOpen: (m: MedSkincareItem) => void }) {
  const { locale } = useApp();
  const trimesterDiffers = item.t1Level !== item.t2Level || item.t2Level !== item.t3Level;
  const showGeneric =
    Boolean(item.englishGenericName) &&
    !item.canonicalName.toLowerCase().includes(item.englishGenericName!.toLowerCase());
  return (
    <button className={`food-row lvl-${item.pregnancyLevel}`} onClick={() => onOpen(item)}>
      <span className="food-emoji">{medCatEmoji(item.category, item.kind)}</span>
      <span className="grow">
        <span className="food-name">
          {item.canonicalName}
          {showGeneric && (
            <span className="tiny faint" style={{ fontWeight: 500, marginLeft: 6 }}>
              {item.englishGenericName}
            </span>
          )}
        </span>
        <span className="food-verdict">{item.oneLineVerdict.replace(/\*\*/g, '')}</span>
        {trimesterDiffers && (
          <span className="med-tri-mini" aria-label={pick(locale, '分孕周风险差异', 'Trimester risk split', '分孕週風險差異')}>
            <span className={`med-tri-pill lvl-${item.t1Level}`}>T1 {medLevelText(locale, item.t1Level)}</span>
            <span className={`med-tri-pill lvl-${item.t2Level}`}>T2 {medLevelText(locale, item.t2Level)}</span>
            <span className={`med-tri-pill lvl-${item.t3Level}`}>T3 {medLevelText(locale, item.t3Level)}</span>
          </span>
        )}
      </span>
      <Level level={item.pregnancyLevel} text={medLevelText(locale, item.pregnancyLevel)} />
    </button>
  );
}

function TrimesterBadge({ label, level }: { label: string; level: TrafficLightLevel }) {
  const { locale } = useApp();
  return (
    <div className={`stage-badge lvl-${level}`}>
      <span className="tiny muted">{label}</span>
      <b>
        {LEVEL_EMOJI[level]} {medLevelText(locale, level)}
      </b>
    </div>
  );
}

export function MedDetailSheet({ item, onClose }: { item: MedSkincareItem | null; onClose: () => void }) {
  const { locale } = useApp();
  if (!item) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const hale = item.haleCategory ? getHaleLabel(item.haleCategory, locale) : null;
  const showGeneric =
    Boolean(item.englishGenericName) &&
    !item.canonicalName.toLowerCase().includes(item.englishGenericName!.toLowerCase());
  const title = showGeneric ? `${item.canonicalName} (${item.englishGenericName})` : item.canonicalName;

  return (
    <Sheet open onClose={onClose} title={title} icon={medCatEmoji(item.category, item.kind)} labelledBy="med-title">
      <div className="stack">
        <div className={`verdict-hero lvl-${item.pregnancyLevel}`}>
          <Level
            level={item.pregnancyLevel}
            size="lg"
            text={pick(
              locale,
              `孕期${medLevelText(locale, item.pregnancyLevel)}`,
              `Pregnancy: ${medLevelText(locale, item.pregnancyLevel)}`,
              `孕期${medLevelText(locale, item.pregnancyLevel)}`,
            )}
          />
          <p className="verdict-line">{item.oneLineVerdict}</p>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="tag">
              {item.kind === 'skincare'
                ? pick(locale, '🧴 护肤 / 美妆', '🧴 Skincare', '🧴 護膚 / 美妝')
                : pick(locale, '💊 孕期用药', '💊 Medication', '💊 孕期用藥')}
            </span>
            <span className="tag peach">{medCatLabel(locale, item.category)}</span>
            {item.englishGenericName && <span className="tag">{item.englishGenericName}</span>}
          </div>
        </div>

        {item.requiresDoctorConsult && (
          <div className="med-consult-pill" role="note">
            <span aria-hidden="true">🩺</span>
            <span>
              {pick(
                locale,
                '涉及用药，请先咨询产科医生确认剂量与适应症',
                'Medication involved — confirm dosing and suitability with your OB/GYN first',
                '涉及食藥，請先問清楚產科醫生確認劑量同適應症',
              )}
            </span>
          </div>
        )}

        <div className="stage-row" aria-label={pick(locale, '分孕期安全等级', 'Trimester safety', '分孕期安全等級')}>
          <TrimesterBadge label={pick(locale, '孕早期 T1', '1st Tri (T1)', '孕早期 T1')} level={item.t1Level} />
          <TrimesterBadge label={pick(locale, '孕中期 T2', '2nd Tri (T2)', '孕中期 T2')} level={item.t2Level} />
          <TrimesterBadge label={pick(locale, '孕晚期 T3', '3rd Tri (T3)', '孕晚期 T3')} level={item.t3Level} />
        </div>

        <div className="med-lact-card">
          <div className="row" style={{ gap: 8 }}>
            <span className="small muted">{pick(locale, '🤱 哺乳期', '🤱 Breastfeeding', '🤱 哺乳期')}</span>
            <Level level={item.lactationLevel} text={medLevelText(locale, item.lactationLevel)} />
          </div>
          {hale && <span className={`tag ${hale.cls}`}>Hale {hale.label}</span>}
        </div>

        {item.trimesterDiffMd && (
          <details className="fold" open>
            <summary>{pick(locale, '📅 孕早 / 中 / 晚期差异说明', '📅 Trimester-by-Trimester Notes', '📅 孕早 / 中 / 晚期差異說明')}</summary>
            <Md text={item.trimesterDiffMd} />
          </details>
        )}

        {item.safeUsageMd && (
          <details className="fold" open>
            <summary>{pick(locale, '✅ 安全用法与温和替代建议', '✅ Safe Use & Gentle Alternatives', '✅ 安全用法與溫和替代建議')}</summary>
            <Md text={item.safeUsageMd} />
          </details>
        )}

        {item.fdaEvidenceMd && (
          <div className="evidence-callout fda-med">
            <div className="evidence-callout-title">
              {pick(locale, '🛡️ FDA 官方说明书循证警示', '🛡️ FDA PLLR Official Label Evidence', '🛡️ FDA 官方說明書循證警示')}
            </div>
            <Md text={item.fdaEvidenceMd} />
          </div>
        )}

        {item.authorityRefs && (
          <div className="refs">
            <span className="eyebrow">{pick(locale, '权威出处', 'References', '權威出處')}</span>
            <div className="small muted">{item.authorityRefs}</div>
          </div>
        )}

        <p className="tiny faint">
          {pick(
            locale,
            '离线字典即时返回 · 孕期用药剂量与适应症请以产科医生或药师评估为准。',
            'Instant offline library · Always confirm medication dosage with your OB or pharmacist.',
            '離線字典即時返回 · 孕期用藥劑量同適應症請以產科醫生或藥劑師評估為準。',
          )}
        </p>
      </div>
    </Sheet>
  );
}
