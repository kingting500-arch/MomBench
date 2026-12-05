import type { HaleLactationCode, MedSkincareItem, TrafficLightLevel } from '@mombench/shared-contract';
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

const HALE_LABEL: Record<HaleLactationCode, { label: string; cls: string }> = {
  L1: { label: 'L1 · 哺乳最安全', cls: 'sage' },
  L2: { label: 'L2 · 哺乳较安全', cls: 'sage' },
  L3: { label: 'L3 · 哺乳中等安全', cls: 'amber' },
  L4: { label: 'L4 · 哺乳可能有害', cls: 'coral' },
  L5: { label: 'L5 · 哺乳严禁使用', cls: 'coral' },
};

export function MedRow({ item, onOpen }: { item: MedSkincareItem; onOpen: (m: MedSkincareItem) => void }) {
  const trimesterDiffers = item.t1Level !== item.t2Level || item.t2Level !== item.t3Level;
  return (
    <button className={`food-row lvl-${item.pregnancyLevel}`} onClick={() => onOpen(item)}>
      <span className="food-emoji">{medCatEmoji(item.category, item.kind)}</span>
      <span className="grow">
        <span className="food-name">
          {item.canonicalName}
          {item.englishGenericName && (
            <span className="tiny faint" style={{ fontWeight: 500, marginLeft: 6 }}>
              {item.englishGenericName}
            </span>
          )}
        </span>
        <span className="food-verdict">{item.oneLineVerdict}</span>
        {trimesterDiffers && (
          <span className="med-tri-mini" aria-label="分孕周风险差异">
            <span className={`med-tri-pill lvl-${item.t1Level}`}>T1 {MED_LEVEL_TEXT[item.t1Level]}</span>
            <span className={`med-tri-pill lvl-${item.t2Level}`}>T2 {MED_LEVEL_TEXT[item.t2Level]}</span>
            <span className={`med-tri-pill lvl-${item.t3Level}`}>T3 {MED_LEVEL_TEXT[item.t3Level]}</span>
          </span>
        )}
      </span>
      <Level level={item.pregnancyLevel} text={MED_LEVEL_TEXT[item.pregnancyLevel]} />
    </button>
  );
}

function TrimesterBadge({ label, level }: { label: string; level: TrafficLightLevel }) {
  return (
    <div className={`stage-badge lvl-${level}`}>
      <span className="tiny muted">{label}</span>
      <b>
        {LEVEL_EMOJI[level]} {MED_LEVEL_TEXT[level]}
      </b>
    </div>
  );
}

export function MedDetailSheet({ item, onClose }: { item: MedSkincareItem | null; onClose: () => void }) {
  if (!item) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const hale = item.haleCategory ? HALE_LABEL[item.haleCategory] : null;

  return (
    <Sheet open onClose={onClose} title={item.canonicalName} icon={medCatEmoji(item.category, item.kind)} labelledBy="med-title">
      <div className="stack">
        <div className={`verdict-hero lvl-${item.pregnancyLevel}`}>
          <Level
            level={item.pregnancyLevel}
            size="lg"
            text={`${LEVEL_EMOJI[item.pregnancyLevel]} 孕期${MED_LEVEL_TEXT[item.pregnancyLevel]}`}
          />
          <p className="verdict-line">{item.oneLineVerdict}</p>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="tag">{item.kind === 'skincare' ? '🧴 护肤 / 美妆' : '💊 孕期用药'}</span>
            <span className="tag peach">{item.category}</span>
            {item.englishGenericName && <span className="tag">{item.englishGenericName}</span>}
          </div>
        </div>

        {item.requiresDoctorConsult && (
          <div className="med-consult-pill" role="note">
            <span aria-hidden="true">🩺</span>
            <span>涉及用药，请先咨询产科医生确认剂量与适应症</span>
          </div>
        )}

        <div className="stage-row" aria-label="分孕期安全等级">
          <TrimesterBadge label="孕早期 T1" level={item.t1Level} />
          <TrimesterBadge label="孕中期 T2" level={item.t2Level} />
          <TrimesterBadge label="孕晚期 T3" level={item.t3Level} />
        </div>

        <div className="med-lact-card">
          <div className="row" style={{ gap: 8 }}>
            <span className="small muted">🤱 哺乳期</span>
            <Level level={item.lactationLevel} text={MED_LEVEL_TEXT[item.lactationLevel]} />
          </div>
          {hale && <span className={`tag ${hale.cls}`}>Hale {hale.label}</span>}
        </div>

        {item.trimesterDiffMd && (
          <details className="fold" open>
            <summary>📅 孕早 / 中 / 晚期差异说明</summary>
            <Md text={item.trimesterDiffMd} />
          </details>
        )}

        {item.safeUsageMd && (
          <details className="fold" open>
            <summary>✅ 安全用法与温和替代建议</summary>
            <Md text={item.safeUsageMd} />
          </details>
        )}

        {item.fdaEvidenceMd && (
          <div className="evidence-callout fda-med">
            <div className="evidence-callout-title">🛡️ FDA 官方说明书循证警示</div>
            <Md text={item.fdaEvidenceMd} />
          </div>
        )}

        {item.authorityRefs && (
          <div className="refs">
            <span className="eyebrow">权威出处</span>
            <div className="small muted">{item.authorityRefs}</div>
          </div>
        )}

        <p className="tiny faint">离线字典即时返回 · 孕期用药剂量与适应症请以产科医生或药师评估为准。</p>
      </div>
    </Sheet>
  );
}
