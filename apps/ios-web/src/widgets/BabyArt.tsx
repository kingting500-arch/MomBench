import { useState } from 'react';
import { sizeForWeek } from '../lib/gestation';
import { pick } from '../i18n';
import { useApp } from '../state/store';

/**
 * Maps gestational weeks 1–40 to 12 bespoke hand-painted botanical watercolor
 * baby-size illustrations ("Sunlit Sky Conservatory" series).
 */
export function watercolorArtForWeek(week: number): string {
  const w = Math.min(40, Math.max(1, Math.round(week || 1)));
  if (w <= 6) return '/art/baby/01_sprout.webp';
  if (w <= 8) return '/art/baby/02_berry.webp';
  if (w === 9) return '/art/baby/03_cherry.webp';
  if (w === 10) return '/art/baby/04_kumquat.webp';
  if (w <= 13) return '/art/baby/05_lime.webp';
  if (w <= 15) return '/art/baby/06_lemon.webp';
  if (w <= 18) return '/art/baby/07_avocado.webp';
  if (w <= 23) return '/art/baby/08_mango.webp';
  if (w <= 27) return '/art/baby/09_corn.webp';
  if (w <= 30) return '/art/baby/10_pumpkin.webp';
  if (w <= 35) return '/art/baby/11_pineapple.webp';
  return '/art/baby/12_watermelon.webp';
}

export function BabyArt({ week, size = 184 }: { week: number; size?: number }) {
  const { locale } = useApp();
  const s = sizeForWeek(week, locale);
  const src = watercolorArtForWeek(week);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const useFallback = failedSrc === src;
  const alt = pick(locale, `宝宝本周像${s.name}`, `Baby this week is the size of a ${s.name}`, `BB 今個星期好似${s.name}`);

  if (!useFallback) {
    return (
      <div className="baby-wc-stage" style={{ width: size, height: size }}>
        <img
          src={src}
          alt={alt}
          width={size}
          height={size}
          className="baby-wc-img"
          loading="eager"
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      </div>
    );
  }

  /* Graceful botanical SVG fallback if offline before first precache */
  const id = `ba${week}`;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={alt} className="baby-art">
      <defs>
        <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FCE8A6" stopOpacity="0.82" />
          <stop offset="0.58" stopColor="#A9D4F5" stopOpacity="0.34" />
          <stop offset="1" stopColor="#F8C3D2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={lighten(s.hue)} />
          <stop offset="1" stopColor={s.hue} />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7AC4A4" />
          <stop offset="1" stopColor="#277255" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="104" r="90" fill={`url(#${id}-halo)`} />
      <circle cx="100" cy="108" r="40" fill={`url(#${id}-body)`} />
      <path d="M100 68c-2-10 3-18 11-22" stroke="#6E5A48" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M108 54c10-10 26-8 32 0-10 8-24 8-32 0Z" fill={`url(#${id}-leaf)`} />
      <ellipse cx="86" cy="96" rx="9" ry="13" fill="#fff" opacity="0.34" transform="rotate(-28 86 96)" />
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
