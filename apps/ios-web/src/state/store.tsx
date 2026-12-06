import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  BootstrapResponse,
  CurrentGestation,
  GestationWeekGuide,
  PartnerWish,
  PregnancyProfile,
  RedFlagAlert,
  SupplementType,
  SyncEvent,
  UpdateProfilePayload,
} from '@mombench/shared-contract';
import { api, isReachable, onReachability, sendOrQueue } from '../api/client';
import { kvGet, kvSet, outboxCount } from '../offline/db';
import { ensureFoods, refreshFoodsFromServer } from '../offline/foodSearch';
import { ensureMeds, refreshMedsFromServer } from '../offline/medSearch';
import { onSyncEvent, setBaseSeq, startSync } from '../offline/sync';
import { addDays, computeGestation, todayISO } from '../lib/gestation';
import { localeMeta, nextLocale, pick, resolveInitialLocale, type Locale } from '../i18n';
import {
  loadContentPack,
  localizeDirective,
  localizeMilestone,
  localizeWeekGuide,
  setActiveContentPack,
  type ContentPack,
} from '../i18n/contentPack';

export type View = 'mom' | 'dad';
export type Tab = 'today' | 'diet' | 'health' | 'toolbox';
export type NightPref = 'auto' | 'on' | 'off';

export interface DailyHabits {
  date: string;
  supplements: SupplementType[];
  waterCups: number;
}

export interface CaptureIntent {
  text?: string;
  mode?: 'photo' | 'voice' | 'link' | 'text';
}

interface Ctx {
  boot: BootstrapResponse | null;
  profile: PregnancyProfile;
  gestation: CurrentGestation;
  online: boolean;
  outbox: number;
  view: View;
  setView: (v: View) => void;
  tab: Tab;
  setTab: (t: Tab) => void;
  nightPref: NightPref;
  isNight: boolean;
  cycleNight: () => void;
  locale: Locale;
  setLocale: (l: Locale) => void;
  cycleLocale: () => void;
  contentPack: ContentPack | null;
  captureOpen: CaptureIntent | null;
  openCapture: (i?: CaptureIntent) => void;
  closeCapture: () => void;
  urgent: (RedFlagAlert & { fromPartner?: boolean }) | null;
  showUrgent: (a: (RedFlagAlert & { fromPartner?: boolean }) | null) => void;
  toast: (msg: string) => void;
  toasts: Array<{ id: number; msg: string }>;
  refresh: () => Promise<void>;
  updateProfile: (p: UpdateProfilePayload) => Promise<void>;
  wishes: PartnerWish[];
  setWishes: (fn: (w: PartnerWish[]) => PartnerWish[]) => void;
  reloadWishes: () => Promise<void>;
  daily: DailyHabits;
  setDaily: (fn: (d: DailyHabits) => DailyHabits) => void;
  lastEvent: SyncEvent | null;
  calibrateOpen: boolean;
  setCalibrateOpen: (b: boolean) => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}

function defaultProfile(): PregnancyProfile {
  const today = todayISO();
  return {
    id: 'primary',
    momNickname: '老婆',
    dadNickname: '老公',
    lmpDate: addDays(today, -35),
    eddDate: addDays(today, 245),
    fetusCount: 1,
    prePregnancyHeightCm: null,
    prePregnancyWeightKg: null,
    gdmControlMode: false,
    morningSicknessMode: true,
    hospitalName: null,
    updatedAt: new Date().toISOString(),
  };
}

function isNightNow(pref: NightPref) {
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  const d = new Date();
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 21.5 || h < 7;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [boot, setBoot] = useState<BootstrapResponse | null>(null);
  const [localProfile, setLocalProfile] = useState<PregnancyProfile | null>(null);
  const [online, setOnline] = useState<boolean>(isReachable());
  const [outbox, setOutbox] = useState(0);
  const [view, setViewState] = useState<View>(() => (localStorage.getItem('mb.view') as View) || (location.hash.includes('dad') ? 'dad' : 'mom'));
  const [tab, setTabState] = useState<Tab>(() => (sessionStorage.getItem('mb.tab') as Tab) || 'today');
  const [nightPref, setNightPref] = useState<NightPref>(() => (localStorage.getItem('mb.night') as NightPref) || 'auto');
  const [locale, setLocaleState] = useState<Locale>(() => resolveInitialLocale());
  const [contentPack, setContentPack] = useState<ContentPack | null>(null);
  const [clockTick, setClockTick] = useState(0);
  const [captureOpen, setCaptureOpen] = useState<CaptureIntent | null>(null);
  const [urgent, setUrgent] = useState<Ctx['urgent']>(null);
  const [toasts, setToasts] = useState<Ctx['toasts']>([]);
  const [wishes, setWishesState] = useState<PartnerWish[]>([]);
  const [daily, setDailyState] = useState<DailyHabits>({ date: todayISO(), supplements: [], waterCups: 0 });
  const [lastEvent, setLastEvent] = useState<SyncEvent | null>(null);
  const [calibrateOpen, setCalibrateOpen] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;

  const profile = boot?.profile ?? localProfile ?? defaultProfile();
  const [bundledGuide, setBundledGuide] = useState<GestationWeekGuide | null>(null);
  const rawGestation = useMemo(
    () => computeGestation(profile, boot?.currentGestation?.weekGuide ?? bundledGuide),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile.eddDate, profile.lmpDate, boot?.currentGestation?.weekGuide, bundledGuide, clockTick],
  );
  const gestation = useMemo(
    () => ({
      ...rawGestation,
      weekGuide: localizeWeekGuide(rawGestation.weekGuide, contentPack),
    }),
    [rawGestation, contentPack],
  );
  const localizedBoot = useMemo(() => {
    if (!boot || !contentPack) return boot;
    return {
      ...boot,
      todaySummary: boot.todaySummary
        ? {
            ...boot.todaySummary,
            nextMilestone: boot.todaySummary.nextMilestone
              ? localizeMilestone(boot.todaySummary.nextMilestone, contentPack)
              : boot.todaySummary.nextMilestone,
          }
        : boot.todaySummary,
      activeDirectives: boot.activeDirectives
        ? boot.activeDirectives.map((d) => localizeDirective(d, contentPack))
        : boot.activeDirectives,
    };
  }, [boot, contentPack]);

  // Offline-first: if the server's week guide isn't available (or is for another week), use the bundled authoritative one.
  useEffect(() => {
    const serverGuide = boot?.currentGestation?.weekGuide;
    if (serverGuide && serverGuide.week === gestation.weeks) return;
    if (bundledGuide && bundledGuide.week === gestation.weeks) return;
    let alive = true;
    void import('../offline/bundledFoods').then((m) =>
      m.loadBundledWeekGuide(gestation.weeks).then((g) => {
        if (alive && g) setBundledGuide(g);
      }),
    );
    return () => {
      alive = false;
    };
  }, [gestation.weeks, boot?.currentGestation?.weekGuide, bundledGuide]);

  const isNight = useMemo(() => isNightNow(nightPref), [nightPref, clockTick]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isNight ? 'night' : 'day');
    const meta = document.querySelectorAll('meta[name="theme-color"]');
    meta.forEach((m) => m.setAttribute('content', isNight ? '#151621' : '#F1F5FC'));
  }, [isNight]);

  useEffect(() => {
    const meta = localeMeta(locale);
    document.documentElement.lang = meta.htmlLang;
    document.title = meta.docTitle;
    if (locale === 'zh-CN') {
      setContentPack(null);
      setActiveContentPack(null);
      return;
    }
    let alive = true;
    void loadContentPack(locale).then((pack) => {
      if (!alive) return;
      setContentPack(pack);
      setActiveContentPack(pack);
    });
    return () => {
      alive = false;
    };
  }, [locale]);

  useEffect(() => {
    const t = window.setInterval(() => setClockTick((x) => x + 1), 60000);
    return () => window.clearInterval(t);
  }, []);

  const toast = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const applyBoot = useCallback((b: BootstrapResponse) => {
    setBoot(b);
    if (b.partnerWishes) setWishesState(b.partnerWishes);
    if (b.seq) setBaseSeq(b.seq);
    // hydrate today's habits from server vitals if we have nothing local yet
    const v = b.todaySummary?.vitals;
    if (v) {
      setDailyState((d) =>
        d.date === todayISO() && d.supplements.length === 0 && d.waterCups === 0
          ? { date: d.date, supplements: v.supplementsTaken ?? [], waterCups: v.waterCups ?? 0 }
          : d,
      );
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const b = await api.get<BootstrapResponse>('/api/bootstrap', 8000);
      if (b && b.profile) {
        applyBoot(b);
        await kvSet('bootstrap', b);
      }
    } catch {
      /* offline: keep snapshot */
    }
  }, [applyBoot]);

  const reloadWishes = useCallback(async () => {
    try {
      const w = await api.get<PartnerWish[] | { wishes: PartnerWish[] }>('/api/wishes', 6000);
      const list = Array.isArray(w) ? w : w?.wishes;
      if (Array.isArray(list)) setWishesState(list);
    } catch {
      /* offline */
    }
  }, []);

  // Boot: snapshot first (instant), then network.
  useEffect(() => {
    (async () => {
      const [snap, lp, d] = await Promise.all([
        kvGet<BootstrapResponse>('bootstrap'),
        kvGet<PregnancyProfile>('profile.local'),
        kvGet<DailyHabits>(`daily.${todayISO()}`),
      ]);
      if (lp) setLocalProfile(lp);
      if (snap?.profile) applyBoot(snap);
      if (d) setDailyState(d);
      void ensureFoods();
      void ensureMeds();
      void refresh();
      setOutbox(await outboxCount());
    })();
    startSync(() => {
      void refresh();
      void refreshFoodsFromServer();
      void refreshMedsFromServer();
    });
    const off = onReachability(setOnline);
    const onOutbox = async () => setOutbox(await outboxCount());
    window.addEventListener('mb:outbox', onOutbox);
    return () => {
      off();
      window.removeEventListener('mb:outbox', onOutbox);
    };
  }, [applyBoot, refresh]);

  // Live sync events from /ws
  useEffect(
    () =>
      onSyncEvent((e) => {
        setLastEvent(e);
        if (e.entityType === 'partner_wish') {
          const p = e.payload as PartnerWish | undefined;
          if (p && p.id) {
            setWishesState((list) => {
              const i = list.findIndex((x) => x.id === p.id);
              if (e.op === 'delete') return list.filter((x) => x.id !== p.id);
              if (i === -1) return [p, ...list];
              const copy = list.slice();
              copy[i] = { ...copy[i]!, ...p };
              return copy;
            });
            if (e.op === 'create' && viewRef.current === 'dad') toast(`💗 老婆想吃：${p.dishName}`);
            if (e.op === 'update' && viewRef.current === 'mom' && p.status === 'cooked') toast(`🍲 ${p.dishName} 已投喂，老公做好啦！`);
          } else void reloadWishes();
        } else if (e.entityType === 'emergency_alert') {
          const a = (e.payload ?? {}) as Partial<RedFlagAlert> & { message?: string };
          if (viewRef.current === 'dad') {
            setUrgent({
              triggered: true,
              severity: a.severity ?? 'urgent_er',
              title: a.title ?? a.message ?? '老婆发来紧急求助，请立即联系她！',
              immediateActions: a.immediateActions ?? ['立即给老婆打电话确认情况', '准备好证件与待产包，随时陪同就医'],
              notifyPartnerSuggested: false,
              summaryMd: a.summaryMd,
              fromPartner: true,
            });
          }
        } else if (e.entityType === 'profile' || e.entityType === 'directive' || e.entityType === 'prenatal_milestone') {
          void refresh();
        }
      }),
    [refresh, reloadWishes, toast],
  );

  const setView = useCallback((v: View) => {
    setViewState(v);
    localStorage.setItem('mb.view', v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    sessionStorage.setItem('mb.tab', t);
    window.scrollTo({ top: 0 });
  }, []);

  const cycleNight = useCallback(() => {
    setNightPref((p) => {
      const currentlyNight = isNightNow(p);
      const next: NightPref = currentlyNight ? 'off' : 'on';
      localStorage.setItem('mb.night', next);
      return next;
    });
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem('mb.locale', l);
    } catch {
      /* ignore */
    }
  }, []);

  const cycleLocale = useCallback(() => {
    setLocaleState((cur) => {
      const next = nextLocale(cur);
      try {
        localStorage.setItem('mb.locale', next);
      } catch {
        /* ignore */
      }
      const label = pick(next, '已切换为简体中文', 'Switched to English', '已切換為粵語');
      const id = Date.now() + Math.random();
      setToasts((t) => [...t.slice(-2), { id, msg: `🌐 ${label}` }]);
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2200);
      return next;
    });
  }, []);

  const updateProfile = useCallback(
    async (patch: UpdateProfilePayload) => {
      const merged = { ...profile, ...patch, updatedAt: new Date().toISOString() } as PregnancyProfile;
      if (patch.lmpDate && !patch.eddDate) merged.eddDate = addDays(patch.lmpDate, 280);
      setLocalProfile(merged);
      await kvSet('profile.local', merged);
      setBoot((b) => (b ? { ...b, profile: merged } : b));
      const res = await sendOrQueue<unknown>('PUT', '/api/profile', patch as Record<string, unknown>, '更新孕期档案');
      if (!res.queued) void refresh();
    },
    [profile, refresh],
  );

  const setWishes = useCallback((fn: (w: PartnerWish[]) => PartnerWish[]) => setWishesState(fn), []);

  const dailyTimer = useRef<number | undefined>(undefined);
  const setDaily = useCallback((fn: (d: DailyHabits) => DailyHabits) => {
    setDailyState((prev) => {
      const base = prev.date === todayISO() ? prev : { date: todayISO(), supplements: [], waterCups: 0 };
      const next = fn(base);
      void kvSet(`daily.${next.date}`, next);
      window.clearTimeout(dailyTimer.current);
      dailyTimer.current = window.setTimeout(() => {
        void sendOrQueue('POST', '/api/vitals', {
          recordedAt: new Date().toISOString(),
          supplementsTaken: next.supplements,
          waterCups: next.waterCups,
        }).catch(() => undefined);
      }, 1500);
      return next;
    });
  }, []);

  const value: Ctx = {
    boot: localizedBoot,
    profile,
    gestation,
    online,
    outbox,
    view,
    setView,
    tab,
    setTab,
    nightPref,
    isNight,
    cycleNight,
    locale,
    setLocale,
    cycleLocale,
    contentPack,
    captureOpen,
    openCapture: (i) => setCaptureOpen(i ?? {}),
    closeCapture: () => setCaptureOpen(null),
    urgent,
    showUrgent: setUrgent,
    toast,
    toasts,
    refresh,
    updateProfile,
    wishes,
    setWishes,
    reloadWishes,
    daily,
    setDaily,
    lastEvent,
    calibrateOpen,
    setCalibrateOpen,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
