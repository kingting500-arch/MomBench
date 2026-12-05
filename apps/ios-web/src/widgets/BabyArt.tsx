import { sizeForWeek } from '../lib/gestation';

/**
 * Organic hand-drawn-feel SVG of this week's size metaphor.
 * Week 5 gets a dedicated glowing sesame seed with the neural-tube highlight.
 */
export function BabyArt({ week, size = 168 }: { week: number; size?: number }) {
  const s = sizeForWeek(week);
  const id = `ba${week}`;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={`宝宝本周像${s.name}`} className="baby-art">
      <defs>
        <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFE3CF" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#F9C9AE" stopOpacity="0.35" />
          <stop offset="1" stopColor="#F9C9AE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={lighten(s.hue)} />
          <stop offset="1" stopColor={s.hue} />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9CC4A9" />
          <stop offset="1" stopColor="#4E876C" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* breathing halo rings */}
      <circle cx="100" cy="104" r="92" fill={`url(#${id}-halo)`} className="ba-halo" />
      <circle cx="100" cy="104" r="64" fill="none" stroke="#F2B39F" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="2 6" className="ba-orbit" />
      <circle cx="100" cy="104" r="80" fill="none" stroke="#9CC4A9" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="1 8" className="ba-orbit rev" />

      {s.art === 'sesame' || s.art === 'seed' ? (
        <g className="ba-float">
          {/* sesame seed: teardrop with soft ridge */}
          <path
            d="M100 58c14 14 30 34 30 54 0 18-13 30-30 30s-30-12-30-30c0-20 16-40 30-54Z"
            fill={`url(#${id}-body)`}
            transform="rotate(-14 100 104)"
          />
          <path
            d="M100 58c14 14 30 34 30 54 0 18-13 30-30 30"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.5"
            strokeWidth="2"
            transform="rotate(-14 100 104)"
          />
          {/* neural tube highlight (W5 focus) */}
          {s.art === 'sesame' && (
            <g transform="rotate(-14 100 104)">
              <path d="M100 74c-3 12-3 26 0 52" stroke="#FFF6E8" strokeWidth="6" strokeLinecap="round" fill="none" filter={`url(#${id}-soft)`} className="ba-tube" />
              <path d="M100 74c-3 12-3 26 0 52" stroke="#FFFBF3" strokeWidth="2.2" strokeLinecap="round" fill="none" strokeDasharray="3 4" className="ba-tube-dash" />
              <circle cx="100" cy="98" r="4.2" fill="#FFE1D2" className="ba-heart" />
            </g>
          )}
          <ellipse cx="88" cy="92" rx="7" ry="12" fill="#fff" opacity="0.35" transform="rotate(-24 88 92)" />
        </g>
      ) : s.art === 'bean' ? (
        <g className="ba-float">
          <path d="M70 110c-6-26 12-46 34-44 22 2 34 22 26 40-6 13-18 12-24 22-8 14-30 8-36-18Z" fill={`url(#${id}-body)`} />
          <ellipse cx="92" cy="90" rx="9" ry="13" fill="#fff" opacity="0.35" transform="rotate(-30 92 90)" />
        </g>
      ) : s.art === 'berry' ? (
        <g className="ba-float">
          <circle cx="100" cy="110" r="38" fill={`url(#${id}-body)`} />
          <path d="M100 74c-6-10-16-12-24-10 6 8 14 12 24 10Zm0 0c6-10 16-12 24-10-6 8-14 12-24 10Z" fill={`url(#${id}-leaf)`} />
          <ellipse cx="86" cy="98" rx="9" ry="13" fill="#fff" opacity="0.35" transform="rotate(-30 86 98)" />
        </g>
      ) : (
        <g className="ba-float">
          <path
            d={s.art === 'big' ? 'M100 52c34 0 56 26 56 56s-24 50-56 50-56-20-56-50 22-56 56-56Z' : 'M100 64c26 0 44 20 44 44s-18 42-44 42-44-18-44-42 18-44 44-44Z'}
            fill={`url(#${id}-body)`}
          />
          {s.art === 'big' && (
            <path d="M70 70c-8 24-8 52 4 78M100 54v104M130 70c8 24 8 52-4 78" stroke="#fff" strokeOpacity="0.22" strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          <path d="M100 66c-2-10 2-18 10-22" stroke="#7A5C45" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M108 52c10-10 26-8 32 0-10 8-24 8-32 0Z" fill={`url(#${id}-leaf)`} />
          <ellipse cx="80" cy="90" rx="10" ry="16" fill="#fff" opacity="0.3" transform="rotate(-28 80 90)" />
        </g>
      )}

      {/* sparkles */}
      <g fill="#F2B39F" className="ba-sparkle">
        <path d="M40 54l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" opacity="0.7" />
        <path d="M160 140l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" opacity="0.6" />
        <circle cx="156" cy="56" r="2.4" fill="#9CC4A9" opacity="0.8" />
        <circle cx="46" cy="150" r="2" fill="#9CC4A9" opacity="0.7" />
      </g>
    </svg>
  );
}

function lighten(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 46);
  const g = Math.min(255, ((n >> 8) & 255) + 46);
  const b = Math.min(255, (n & 255) + 46);
  return `rgb(${r},${g},${b})`;
}
