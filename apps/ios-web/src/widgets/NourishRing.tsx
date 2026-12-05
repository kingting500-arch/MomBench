import type { SixDimNourishment } from '@mombench/shared-contract';

export const DIMS: Array<{ key: keyof SixDimNourishment; label: string; short: string; color: string; tip: string }> = [
  { key: 'dimProtein', label: '优质蛋白', short: '蛋白', color: '#E58A7B', tip: '一个鸡蛋、一杯奶或一掌心鱼虾豆腐' },
  { key: 'dimFolateVit', label: '叶酸维生素', short: '叶酸', color: '#7FAE93', tip: '深绿叶菜 + 每日叶酸片' },
  { key: 'dimHemeIron', label: '血红素铁', short: '铁', color: '#C9705F', tip: '瘦牛肉/鸭血每周 2–3 次' },
  { key: 'dimCalciumVd', label: '钙与维D', short: '钙', color: '#E3B55E', tip: '奶 300–500ml + 晒晒太阳' },
  { key: 'dimDhaFat', label: 'DHA好脂肪', short: 'DHA', color: '#6E9FB0', tip: '低汞鱼每周 2–3 次 / 一小把坚果' },
  { key: 'dimFiberWater', label: '膳食纤维饮水', short: '纤维', color: '#9DB86E', tip: '全谷杂粮 + 温水 8 杯' },
];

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
  const lit = DIMS.filter((d) => (values[d.key] ?? 0) >= 0.6).length;
  return (
    <svg width="100%" style={{ maxWidth: size }} viewBox="-120 -120 240 240" role="img" aria-label={`六维温和滋养花瓣环，今日点亮 ${lit} 瓣`} className="petal-ring">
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
              fontSize="11"
              fontWeight="700"
              fill="var(--ink-2)"
              style={{ fontFamily: 'var(--font-round)' }}
            >
              {d.short}
            </text>
          </g>
        );
      })}
      <circle r="30" fill="url(#pr-core)" stroke="var(--line)" />
      {gentle ? (
        <>
          <text y="-3" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--sage)">
            吃得下
          </text>
          <text y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--sage)">
            就是胜利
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
          <text y="16" textAnchor="middle" fontSize="9" fill="var(--ink-3)">
            今日点亮
          </text>
        </>
      )}
    </svg>
  );
}
