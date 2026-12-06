import { useCallback, useEffect, useRef, useState } from 'react';
import type { WeekAudioManifestItem } from '@mombench/shared-contract';
import { api } from '../api/client';
import { pick, type Locale } from '../i18n';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';

const AUDIO_CACHE_NAME = 'mombench-audio-v1';

type ManifestEntry = Partial<WeekAudioManifestItem> & { week: number };

const manifestPromises: Partial<Record<Locale, Promise<Record<number, ManifestEntry>>>> = {};

async function loadAudioManifest(locale: Locale): Promise<Record<number, ManifestEntry>> {
  const existing = manifestPromises[locale];
  if (existing) return existing;
  const p = (async () => {
    const toMap = (items: ManifestEntry[]) => {
      const m: Record<number, ManifestEntry> = {};
      for (const it of items) {
        if (it && typeof it.week === 'number') m[it.week] = it;
      }
      return m;
    };
    const kvKey = locale === 'zh-CN' ? 'audio.weeks.manifest' : `audio.weeks.manifest.${locale}`;
    const apiPath =
      locale === 'zh-CN'
        ? '/api/audio/weeks/manifest'
        : `/api/audio/weeks/manifest?lang=${encodeURIComponent(locale)}`;
    try {
      const res = await api.get<ManifestEntry[] | { items?: ManifestEntry[] }>(apiPath, 5000);
      const list = Array.isArray(res) ? res : res?.items;
      if (Array.isArray(list) && list.length) {
        const map = toMap(list);
        void kvSet(kvKey, list);
        return map;
      }
    } catch {
      /* offline or not ready yet — fall back to cached manifest or direct URL */
    }
    const cached = await kvGet<ManifestEntry[]>(kvKey);
    const fallback = Array.isArray(cached) ? toMap(cached) : {};
    if (!Object.keys(fallback).length) delete manifestPromises[locale];
    return fallback;
  })();
  manifestPromises[locale] = p;
  return p;
}

function clampWeek(w: number): number {
  if (!Number.isFinite(w)) return 1;
  return Math.max(1, Math.min(40, Math.round(w)));
}

function weekAudioUrl(week: number, locale: Locale): string {
  const fn = `week-${String(clampWeek(week)).padStart(2, '0')}.mp3`;
  if (locale === 'en') return `/audio/weeks/en/${fn}`;
  if (locale === 'zh-HK') return `/audio/weeks/zh-HK/${fn}`;
  return `/audio/weeks/${fn}`;
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function isUrlCached(url: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const hit = await cache.match(url, { ignoreVary: true });
    return Boolean(hit);
  } catch {
    return false;
  }
}

async function cacheAudioForOffline(url: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const existing = await cache.match(url, { ignoreVary: true });
    if (existing) return true;
    const res = await fetch(url, { cache: 'default' });
    if (res.ok && res.status === 200) {
      await cache.put(url, res.clone());
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function WeekAudioPlayer({ currentWeek }: { currentWeek: number }) {
  const { locale } = useApp();
  const baseWeek = clampWeek(currentWeek);
  const [week, setWeek] = useState<number>(baseWeek);
  const [manifest, setManifest] = useState<Record<number, ManifestEntry>>({});
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [cached, setCached] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setWeek(baseWeek);
  }, [baseWeek]);

  useEffect(() => {
    let alive = true;
    void loadAudioManifest(locale).then((m) => {
      if (alive) setManifest(m);
    });
    return () => {
      alive = false;
    };
  }, [locale]);

  const info = manifest[week];
  const audioUrl =
    info?.url && /^\/audio\/weeks\/(?:(?:en|zh-HK)\/)?week-\d{2}\.mp3$/.test(info.url)
      ? info.url
      : weekAudioUrl(week, locale);
  const effectiveDuration = duration > 0 && Number.isFinite(duration) ? duration : info?.durationSec ?? 0;

  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setPlaying(false);
    setLoading(false);
    setCurrentTime(0);
    setDuration(0);
    setNotice(null);
    let alive = true;
    void isUrlCached(audioUrl).then((hit) => {
      if (alive) setCached(hit);
    });
    return () => {
      alive = false;
    };
  }, [audioUrl]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.muted = muted;
  }, [muted]);

  const togglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      setLoading(false);
      return;
    }
    setNotice(null);
    setLoading(true);
    try {
      await el.play();
      setPlaying(true);
      setLoading(false);
      void cacheAudioForOffline(audioUrl).then((ok) => {
        if (ok) setCached(true);
      });
    } catch {
      setPlaying(false);
      setLoading(false);
      setNotice(
        cached
          ? pick(locale, '音频暂无法播放，请再轻点一次重试', 'Could not play audio—please tap once more', '音頻暫時播唔到，請再輕點試一次')
          : pick(
              locale,
              '离线状态下需先在家里播放一次，即可离线随时收听',
              'Play once on home Wi-Fi to save this week for offline bedtime listening',
              '離線狀態下需先喺屋企播一次，之後出街都可以離線聽',
            ),
      );
    }
  }, [audioUrl, cached, locale, playing]);

  const onSeek = (val: number) => {
    const el = audioRef.current;
    setCurrentTime(val);
    if (el && Number.isFinite(val)) {
      try {
        el.currentTime = val;
      } catch {
        /* metadata not ready yet */
      }
    }
  };

  const stepWeek = (delta: number) => {
    setWeek((w) => clampWeek(w + delta));
  };

  const pct = effectiveDuration > 0 ? Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100)) : 0;

  return (
    <section
      className={`card wap wap-card ${playing ? 'is-playing' : ''}`}
      aria-label={pick(
        locale,
        `第 ${week} 周宝宝睡前语音故事`,
        `Week ${week} Bedtime Baby Audio Story`,
        `第 ${week} 週 BB 睡前語音故事`,
      )}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="none"
        playsInline
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlaying={() => {
          setPlaying(true);
          setLoading(false);
          setNotice(null);
        }}
        onPause={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onEnded={() => {
          setPlaying(false);
          setLoading(false);
          setCurrentTime(0);
        }}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onError={() => {
          setPlaying(false);
          setLoading(false);
          setNotice(
            pick(
              locale,
              '故事音频暂时未能加载，回家连上 Wi-Fi 听一次就会离线保存',
              'Audio temporarily unavailable — play once on home Wi-Fi to cache offline',
              '故事音頻暫時載入唔到，返屋企連 Wi-Fi 聽一次就會自動離線儲存',
            ),
          );
        }}
      />

      <div className="wap-head">
        <div className="wap-title">
          <span aria-hidden="true">🎧</span>
          <span>
            {pick(locale, '闭眼听宝宝故事', 'Bedtime Baby Story', '合埋眼聽 BB 故事')}
          </span>
        </div>
        <div className="wap-week-pill" role="group" aria-label={pick(locale, '切换故事孕周', 'Switch story week', '切換故事孕週')}>
          <button
            type="button"
            className="wap-step-btn"
            onClick={() => stepWeek(-1)}
            disabled={week <= 1}
            aria-label={pick(locale, '听上一周宝宝故事', 'Previous week story', '聽上一週故事')}
          >
            ‹
          </button>
          <span className="wap-week-num">
            {pick(locale, `第 ${week} 周`, `Week ${week}`, `第 ${week} 週`)}
          </span>
          <button
            type="button"
            className="wap-step-btn"
            onClick={() => stepWeek(1)}
            disabled={week >= 40}
            aria-label={pick(locale, '听下一周宝宝故事', 'Next week story', '聽下一週故事')}
          >
            ›
          </button>
        </div>
      </div>

      <div className="wap-controls">
        <button
          type="button"
          className="wap-play"
          onClick={() => void togglePlay()}
          aria-label={
            playing
              ? pick(locale, `暂停第 ${week} 周宝宝故事`, `Pause Week ${week} story`, `暫停第 ${week} 週故事`)
              : pick(locale, `播放第 ${week} 周宝宝故事`, `Play Week ${week} story`, `播放第 ${week} 週故事`)
          }
          aria-pressed={playing}
        >
          {loading ? (
            <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
          ) : playing ? (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <rect x="6.5" y="5" width="4" height="14" rx="1.5" />
              <rect x="13.5" y="5" width="4" height="14" rx="1.5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d="M8.5 5.5v13l11-6.5-11-6.5Z" />
            </svg>
          )}
        </button>

        <div className="wap-track-wrap">
          <input
            type="range"
            className="wap-scrubber"
            min={0}
            max={effectiveDuration > 0 ? effectiveDuration : 100}
            step={0.2}
            value={effectiveDuration > 0 ? Math.min(currentTime, effectiveDuration) : 0}
            disabled={effectiveDuration <= 0}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label={pick(locale, '音频播放进度', 'Audio playback progress', '音頻播放進度')}
            style={{ ['--wap-pct' as string]: `${pct}%` }}
          />
          <div className="wap-meta">
            <span className="wap-time">
              {fmtTime(currentTime)} / {effectiveDuration > 0 ? fmtTime(effectiveDuration) : '--:--'}
            </span>
            <span className="wap-sub">
              {info?.title || pick(locale, `孕 ${week} 周温和睡前陪伴`, `Week ${week} Bedtime Companion`, `孕 ${week} 週溫柔睡前陪伴`)}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="wap-icon-btn"
          onClick={() => setMuted((m) => !m)}
          aria-label={
            muted
              ? pick(locale, '取消静音', 'Unmute', '取消靜音')
              : pick(locale, '静音', 'Mute', '靜音')
          }
          aria-pressed={muted}
        >
          {muted ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="m21 9-6 6M15 9l6 6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
            </svg>
          )}
        </button>
      </div>

      {(cached || week !== baseWeek || info?.scriptPreview) && (
        <div className="wap-foot">
          <span className="wap-preview">
            {info?.scriptPreview || pick(locale, `第 ${week} / 40 周温柔语音陪伴`, `Week ${week} / 40 gentle bedtime narration`, `第 ${week} / 40 週溫柔語音陪伴`)}
          </span>
          <div className="row" style={{ gap: 6, flexShrink: 0 }}>
            {cached && <span className="tag sage">{pick(locale, '已离线', 'Offline', '已離線')}</span>}
            {week !== baseWeek && (
              <button
                type="button"
                className="wap-back-btn"
                onClick={() => setWeek(baseWeek)}
                aria-label={pick(locale, `回到当前第 ${baseWeek} 周`, `Return to Week ${baseWeek}`, `返去第 ${baseWeek} 週`)}
              >
                {pick(locale, `回第 ${baseWeek} 周`, `Week ${baseWeek}`, `返第 ${baseWeek} 週`)}
              </button>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div className="tiny muted" role="status">
          {notice}
        </div>
      )}
    </section>
  );
}
