import type { FoodSafetyItem, TrafficLightLevel } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { Md } from '../lib/md';
import { Level, LEVEL_TEXT, Sheet } from '../design-system/components';

const CAT_EMOJI: Record<string, string> = {
  主食杂粮: '🍚',
  肉禽蛋: '🥚',
  水产海鲜: '🐟',
  蔬菜菌菇: '🥬',
  时令水果: '🍑',
  饮品奶茶: '🧋',
  零食调料: '🍪',
  中药滋补: '🌿',
};
export const catEmoji = (c?: string) => (c && CAT_EMOJI[c]) || '🍽️';

const GI_TEXT: Record<string, string> = { low: '低 GI', medium: '中 GI', high: '高 GI' };
const HG_TEXT: Record<string, [string, string]> = {
  low: ['低汞', 'sage'],
  medium: ['中汞 · 每周≤1次', 'amber'],
  high_avoid: ['高汞 · 孕期避免', 'coral'],
};

export function FoodRow({ item, onOpen }: { item: FoodSafetyItem; onOpen: (f: FoodSafetyItem) => void }) {
  return (
    <button className={`food-row lvl-${item.pregnancyLevel}`} onClick={() => onOpen(item)}>
      <span className="food-emoji">{catEmoji(item.category)}</span>
      <span className="grow">
        <span className="food-name">
          {item.canonicalName}
          {item.fdaRecallStatsMd?.trim() && (
            <span className="tag amber" style={{ marginLeft: 6, fontSize: 10.5, padding: '1px 7px', verticalAlign: 'middle' }}>
              📊 FDA 召回背书
            </span>
          )}
        </span>
        <span className="food-verdict">{item.oneLineVerdict}</span>
      </span>
      <Level level={item.pregnancyLevel} />
    </button>
  );
}

function StageBadge({ label, level }: { label: string; level: TrafficLightLevel }) {
  return (
    <div className={`stage-badge lvl-${level}`}>
      <span className="tiny muted">{label}</span>
      <b>{LEVEL_TEXT[level]}</b>
    </div>
  );
}

export function FoodDetailSheet({ item, onClose }: { item: FoodSafetyItem | null; onClose: () => void }) {
  const { boot, profile } = useApp();
  if (!item) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const allergies = (boot?.activeDirectives ?? []).filter((d) => d.category === 'allergy' && d.isActive);
  const hay = `${item.canonicalName} ${item.aliasesPinyin}`;
  const allergyHit = allergies.find((a) => {
    const kw = a.title.replace(/过敏|不耐受|对|禁食/g, '').split(/[、,，\s/]+/).filter((x) => x.length >= 1);
    return kw.some((k) => k && hay.includes(k));
  });
  const hg = HG_TEXT[item.mercuryRisk];

  return (
    <Sheet open onClose={onClose} title={item.canonicalName} icon={catEmoji(item.category)} labelledBy="food-title">
      <div className="stack">
        <div className={`verdict-hero lvl-${item.pregnancyLevel}`}>
          <Level level={item.pregnancyLevel} size="lg" text={`${item.pregnancyLevel === 'green' ? '🟢' : item.pregnancyLevel === 'yellow' ? '🟡' : '🔴'} 孕期${LEVEL_TEXT[item.pregnancyLevel]}`} />
          <p className="verdict-line">{item.oneLineVerdict}</p>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="tag">{item.category}</span>
            {item.giLevel && (profile.gdmControlMode || item.giLevel === 'high') && <span className={`tag ${item.giLevel === 'high' ? 'amber' : 'sage'}`}>{GI_TEXT[item.giLevel]}{item.giValue ? ` · ${item.giValue}` : ''}</span>}
            {item.category === '水产海鲜' && hg && <span className={`tag ${hg[1]}`}>{hg[0]}</span>}
            {item.keyNutrients?.slice(0, 4).map((n) => (
              <span key={n} className="tag peach">
                {n}
              </span>
            ))}
          </div>
        </div>

        {allergyHit && (
          <div className="card tint-coral" style={{ padding: 14 }}>
            <b style={{ color: 'var(--coral)' }}>⚠️ 命中你的个人禁忌：{allergyHit.title}</b>
            <div className="small">{allergyHit.detailNote || '已记录在个体医嘱与过敏基线卡中，请避开。'}</div>
          </div>
        )}

        <div className="stage-row">
          <StageBadge label="孕期" level={item.pregnancyLevel} />
          <StageBadge label="坐月子" level={item.postpartumLevel} />
          <StageBadge label="哺乳期" level={item.lactationLevel} />
        </div>

        {item.safeConditionMd && (
          <details className="fold" open>
            <summary>✅ 安全吃法与定量上限</summary>
            <Md text={item.safeConditionMd} />
          </details>
        )}
        {item.medicalRationaleMd && (
          <details className="fold" open={item.pregnancyLevel !== 'green'}>
            <summary>🔬 循证依据 · 谣言粉碎</summary>
            <Md text={item.medicalRationaleMd} />
          </details>
        )}
        {item.fdaRecallStatsMd?.trim() && (
          <div className="evidence-callout recall">
            <div className="evidence-callout-title">📊 FDA 真实食品安全召回数据背书</div>
            <Md text={item.fdaRecallStatsMd} />
          </div>
        )}
        {item.authorityRefs && (
          <div className="refs">
            <span className="eyebrow">权威出处</span>
            <div className="small muted">{item.authorityRefs}</div>
          </div>
        )}
        <p className="tiny faint">离线字典即时返回 · 个体情况（过敏、医嘱、控糖）以医生意见为准。</p>
      </div>
    </Sheet>
  );
}
