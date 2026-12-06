import type { SixDimNourishment } from '@mombench/shared-contract';
import { pick, type Locale } from '../i18n';
import { useApp } from '../state/store';

export interface NourishDim {
  key: keyof SixDimNourishment;
  label: string;
  labelEn: string;
  labelHk: string;
  short: string;
  shortEn: string;
  shortHk: string;
  color: string;
  tip: string;
  tipEn: string;
  tipHk: string;
}

export const DIMS: NourishDim[] = [
  {
    key: 'dimProtein',
    label: '优质蛋白',
    labelEn: 'Quality Protein',
    labelHk: '優質蛋白',
    short: '蛋白',
    shortEn: 'Protein',
    shortHk: '蛋白',
    color: '#E58A7B',
    tip: '一个鸡蛋、一杯奶或一掌心鱼虾豆腐',
    tipEn: 'An egg, a glass of milk, or a palm-sized serving of fish, shrimp, or tofu',
    tipHk: '一隻雞蛋、一杯牛奶，或者一掌心魚蝦豆腐',
  },
  {
    key: 'dimFolateVit',
    label: '叶酸维生素',
    labelEn: 'Folate & Vitamins',
    labelHk: '葉酸維他命',
    short: '叶酸',
    shortEn: 'Folate',
    shortHk: '葉酸',
    color: '#7FAE93',
    tip: '深绿叶菜 + 每日叶酸片',
    tipEn: 'Dark leafy greens + your daily folic acid tablet',
    tipHk: '深綠葉菜 + 每日葉酸片',
  },
  {
    key: 'dimHemeIron',
    label: '血红素铁',
    labelEn: 'Heme Iron',
    labelHk: '血紅素鐵',
    short: '铁',
    shortEn: 'Iron',
    shortHk: '鐵質',
    color: '#C9705F',
    tip: '瘦牛肉/鸭血每周 2–3 次',
    tipEn: 'Lean beef or iron-rich cooked dishes 2–3 times a week',
    tipHk: '瘦牛肉／鴨血每週 2–3 次',
  },
  {
    key: 'dimCalciumVd',
    label: '钙与维D',
    labelEn: 'Calcium & Vit D',
    labelHk: '鈣與維他命 D',
    short: '钙',
    shortEn: 'Calcium',
    shortHk: '鈣+VD',
    color: '#E3B55E',
    tip: '奶 300–500ml + 晒晒太阳',
    tipEn: '300–500 ml milk or dairy + gentle daily sunlight',
    tipHk: '牛奶 300–500ml + 曬下太陽',
  },
  {
    key: 'dimDhaFat',
    label: 'DHA好脂肪',
    labelEn: 'DHA & Healthy Fats',
    labelHk: 'DHA 好脂肪',
    short: 'DHA',
    shortEn: 'DHA',
    shortHk: 'DHA',
    color: '#6E9FB0',
    tip: '低汞鱼每周 2–3 次 / 一小把坚果',
    tipEn: 'Low-mercury fish 2–3 times a week or a small handful of nuts',
    tipHk: '低汞魚每週 2–3 次 / 一小撮堅果',
  },
  {
    key: 'dimFiberWater',
    label: '膳食纤维饮水',
    labelEn: 'Fiber & Hydration',
    labelHk: '膳食纖維飲水',
    short: '纤维',
    shortEn: 'Fiber',
    shortHk: '纖維水',
    color: '#9DB86E',
    tip: '全谷杂粮 + 温水 8 杯',
    tipEn: 'Whole grains & veggies + 8 cups of warm water',
    tipHk: '全穀雜糧 + 8 杯暖水',
  },
];

export function dimLabel(d: NourishDim, locale: Locale): string {
  return pick(locale, d.label, d.labelEn, d.labelHk);
}

export function dimShort(d: NourishDim, locale: Locale): string {
  return pick(locale, d.short, d.shortEn, d.shortHk);
}

export function dimTip(d: NourishDim, locale: Locale): string {
  return pick(locale, d.tip, d.tipEn, d.tipHk);
}

const PETAL = 'M0 0 C -15 -18, -17 -50, 0 -70 C 17 -50, 15 -18, 0 0 Z';

export function NourishRing({
  values,
  size = 240,
  gentle,
  onPick,
  active,
}: {
  values: Partial<SixDimNourishment>;
  size?: number;
  gentle?: boolean;
  onPick?: (k: keyof SixDimNourishment) => void;
  active?: keyof SixDimNourishment | null;
}) {
  const { locale } = useApp();
  const lit = DIMS.filter((d) => (values[d.key] ?? 0) >= 0.6).length;
  const ariaLabel = pick(
    locale,
    `六维温和滋养花瓣环，今日点亮 ${lit} 瓣`,
    `Six-petal gentle nourishment ring, ${lit} of 6 petals lit today`,
    `六維溫和滋養花瓣環，今日點亮 ${lit} 瓣`,
  );
  return (
    <svg width="100%" style={{ maxWidth: size }} viewBox="-120 -120 240 240" role="img" aria-label={ariaLabel} className="petal-ring">
      <defs>
        <radialGradient id="pr-core" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="var(--card)" />
          <stop offset="1" stopColor="var(--card-sunk)" />
        </radialGradient>
      </defs>
      <circle r="112" fill="none" stroke="var(--line)" strokeDasharray="2 7" />
      {DIMS.map((d, i) => {
        const v = Math.max(0, Math.min(1.15, values[d.key] ?? 0));
        const angle = i * 60;
        const isActive = active === d.key;
        const shortText = dimShort(d, locale);
        const fontSize = locale === 'en' ? '9.5' : shortText.length >= 3 ? '10' : '11';
        return (
          <g
            key={d.key}
            transform={`rotate(${angle}) translate(0 -26)`}
            className="petal"
            onClick={() => onPick?.(d.key)}
            style={{ cursor: onPick ? 'pointer' : undefined }}
          >
            <path d={PETAL} fill={d.color} opacity={0.12} stroke={d.color} strokeOpacity={isActive ? 0.9 : 0.35} strokeWidth={isActive ? 2 : 1} />
            <path
              d={PETAL}
              fill={d.color}
              opacity={0.85}
              className="petal-fill"
              transform={`scale(${(0.18 + v * 0.82).toFixed(3)})`}
            />
            <text
              y={-86}
              textAnchor="middle"
              transform={`rotate(${-angle} 0 -86)`}
              fontSize={fontSize}
              fontWeight="700"
              fill="var(--ink-2)"
              style={{ fontFamily: 'var(--font-round)' }}
            >
              {shortText}
            </text>
          </g>
        );
      })}
      <circle r="30" fill="url(#pr-core)" stroke="var(--line)" />
      {gentle ? (
        <>
          <text y="-3" textAnchor="middle" fontSize={locale === 'en' ? '9.5' : '11'} fontWeight="700" fill="var(--sage)">
            {pick(locale, '吃得下', 'Any bite', '食得落')}
          </text>
          <text y="12" textAnchor="middle" fontSize={locale === 'en' ? '9.5' : '11'} fontWeight="700" fill="var(--sage)">
            {pick(locale, '就是胜利', 'is a win', '就係勝利')}
          </text>
        </>
      ) : (
        <>
          <text y="2" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--ink)" style={{ fontFamily: 'var(--font-round)' }}>
            {lit}
            <tspan fontSize="11" fill="var(--ink-3)">
              /6
            </tspan>
          </text>
          <text y="16" textAnchor="middle" fontSize={locale === 'en' ? '8.5' : '9'} fill="var(--ink-3)">
            {pick(locale, '今日点亮', 'Lit today', '今日點亮')}
          </text>
        </>
      )}
    </svg>
  );
}
