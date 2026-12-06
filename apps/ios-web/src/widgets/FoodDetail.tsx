import type { FoodSafetyItem, TrafficLightLevel } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { foodCatLabel, foodLevelText, pick } from '../i18n';
import { Md } from '../lib/md';
import { Level, Sheet } from '../design-system/components';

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

function getGiText(gi: string, locale: 'zh-CN' | 'en' | 'zh-HK'): string {
  if (gi === 'low') return pick(locale, '低 GI', 'Low GI', '低 GI');
  if (gi === 'medium') return pick(locale, '中 GI', 'Med GI', '中 GI');
  return pick(locale, '高 GI', 'High GI', '高 GI');
}

function getHgText(hg: string, locale: 'zh-CN' | 'en' | 'zh-HK'): [string, string] | null {
  if (hg === 'low') return [pick(locale, '低汞', 'Low Mercury', '低汞'), 'sage'];
  if (hg === 'medium') return [pick(locale, '中汞 · 每周≤1次', 'Moderate Mercury · ≤1×/wk', '中汞 · 每週≤1次'), 'amber'];
  if (hg === 'high_avoid') return [pick(locale, '高汞 · 孕期避免', 'High Mercury · Avoid', '高汞 · 孕期嚴禁'), 'coral'];
  return null;
}

export function FoodRow({ item, onOpen }: { item: FoodSafetyItem; onOpen: (f: FoodSafetyItem) => void }) {
  const { locale } = useApp();
  return (
    <button className={`food-row lvl-${item.pregnancyLevel}`} onClick={() => onOpen(item)}>
      <span className="food-emoji">{catEmoji(item.category)}</span>
      <span className="grow">
        <span className="food-name">
          {item.canonicalName}
          {item.fdaRecallStatsMd?.trim() && (
            <span className="tag amber" style={{ marginLeft: 6, fontSize: 10.5, padding: '1px 7px', verticalAlign: 'middle' }}>
              {pick(locale, '📊 FDA 召回背书', '📊 FDA Recall Data', '📊 FDA 召回實證')}
            </span>
          )}
        </span>
        <span className="food-verdict">{item.oneLineVerdict.replace(/\*\*/g, '')}</span>
      </span>
      <Level level={item.pregnancyLevel} text={foodLevelText(locale, item.pregnancyLevel)} />
    </button>
  );
}

function StageBadge({ label, level }: { label: string; level: TrafficLightLevel }) {
  const { locale } = useApp();
  return (
    <div className={`stage-badge lvl-${level}`}>
      <span className="tiny muted">{label}</span>
      <b>{foodLevelText(locale, level)}</b>
    </div>
  );
}

export function FoodDetailSheet({ item, onClose }: { item: FoodSafetyItem | null; onClose: () => void }) {
  const { boot, profile, locale } = useApp();
  if (!item) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const allergies = (boot?.activeDirectives ?? []).filter((d) => d.category === 'allergy' && d.isActive);
  const hay = `${item.canonicalName} ${item.aliasesPinyin}`;
  const allergyHit = allergies.find((a) => {
    const kw = a.title.replace(/过敏|不耐受|对|禁食/g, '').split(/[、,，\s/]+/).filter((x) => x.length >= 1);
    return kw.some((k) => k && hay.includes(k));
  });
  const hg = getHgText(item.mercuryRisk, locale);

  return (
    <Sheet open onClose={onClose} title={item.canonicalName} icon={catEmoji(item.category)} labelledBy="food-title">
      <div className="stack">
        <div className={`verdict-hero lvl-${item.pregnancyLevel}`}>
          <Level
            level={item.pregnancyLevel}
            size="lg"
            text={pick(
              locale,
              `孕期${foodLevelText(locale, item.pregnancyLevel)}`,
              `Pregnancy: ${foodLevelText(locale, item.pregnancyLevel)}`,
              `孕期${foodLevelText(locale, item.pregnancyLevel)}`,
            )}
          />
          <div className="verdict-line">
            <Md text={item.oneLineVerdict} />
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="tag">{foodCatLabel(locale, item.category)}</span>
            {item.giLevel && (profile.gdmControlMode || item.giLevel === 'high') && <span className={`tag ${item.giLevel === 'high' ? 'amber' : 'sage'}`}>{getGiText(item.giLevel, locale)}{item.giValue ? ` · ${item.giValue}` : ''}</span>}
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
            <b style={{ color: 'var(--coral)' }}>
              {pick(locale, `⚠️ 命中你的个人禁忌：${allergyHit.title}`, `⚠️ Personal Allergy Match: ${allergyHit.title}`, `⚠️ 命中你嘅個人禁忌：${allergyHit.title}`)}
            </b>
            <div className="small">
              {allergyHit.detailNote ||
                pick(locale, '已记录在个体医嘱与过敏基线卡中，请避开。', 'Listed in your personal medical directives—please avoid.', '已記錄喺個人醫囑同過敏清單，請避開。')}
            </div>
          </div>
        )}

        <div className="stage-row">
          <StageBadge label={pick(locale, '孕期', 'Pregnancy', '孕期')} level={item.pregnancyLevel} />
          <StageBadge label={pick(locale, '坐月子', 'Postpartum', '坐月')} level={item.postpartumLevel} />
          <StageBadge label={pick(locale, '哺乳期', 'Breastfeeding', '哺乳期')} level={item.lactationLevel} />
        </div>

        {item.safeConditionMd && (
          <details className="fold" open>
            <summary>{pick(locale, '✅ 安全吃法与定量上限', '✅ Safe Preparation & Portions', '✅ 安全食法與份量上限')}</summary>
            <Md text={item.safeConditionMd} />
          </details>
        )}
        {item.medicalRationaleMd && (
          <details className="fold" open={item.pregnancyLevel !== 'green'}>
            <summary>{pick(locale, '🔬 循证依据 · 谣言粉碎', '🔬 Clinical Rationale & Myth-Busting', '🔬 循證依據 · 謠言粉碎')}</summary>
            <Md text={item.medicalRationaleMd} />
          </details>
        )}
        {item.fdaRecallStatsMd?.trim() && (
          <div className="evidence-callout recall">
            <div className="evidence-callout-title">
              {pick(locale, '📊 FDA 真实食品安全召回数据背书', '📊 FDA Food Enforcement Recall Evidence', '📊 FDA 真實食品安全召回實證')}
            </div>
            <Md text={item.fdaRecallStatsMd} />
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
            '离线字典即时返回 · 个体情况（过敏、医嘱、控糖）以医生意见为准。',
            'Instant offline dictionary · Follow your OB/GYN for personal allergies or GDM plans.',
            '離線字典即時返回 · 個人過敏、醫囑或控糖情況以醫生意見為準。',
          )}
        </p>
      </div>
    </Sheet>
  );
}
