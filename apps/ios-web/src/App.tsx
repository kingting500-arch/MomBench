import { useEffect, useState } from 'react';
import { useApp, type Tab } from './state/store';
import { greeting, todayISO, addDays, trimesterLabel } from './lib/gestation';
import { Seg, Sheet, Toggle } from './design-system/components';
import {
  IconBowl,
  IconBox,
  IconMoon,
  IconPlus,
  IconStetho,
  IconSun,
  IconToday,
} from './design-system/icons';
import TodayPage from './pages/Today';
import DietPage from './pages/Diet';
import PartnerPage from './pages/Partner';
import HealthPage from './pages/Health';
import ToolboxPage from './pages/Toolbox';
import { CaptureSheet } from './pages/Capture';
import { UrgentOverlay } from './widgets/UrgentCard';

const TABS: Array<{ key: Tab; label: string; Icon: typeof IconToday }> = [
  { key: 'today', label: '今日', Icon: IconToday },
  { key: 'diet', label: '能不能吃', Icon: IconBowl },
  { key: 'health', label: '产检与健康', Icon: IconStetho },
  { key: 'toolbox', label: '百宝箱', Icon: IconBox },
];

function TopBar() {
  const { profile, gestation, view, setView, online, outbox, isNight, cycleNight, setCalibrateOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const name = view === 'dad' ? profile.dadNickname || '老公' : profile.momNickname || '老婆';

  return (
    <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="topbar-inner">
        <div className="topbar-row">
          <div className="greet">
            <div className="greet-hello">
              {view === 'dad' ? `${name}，今天也辛苦啦 · 陪护台` : greeting(name)}
            </div>
            <div className="greet-title">
              <button
                className="gest-badge"
                onClick={() => setCalibrateOpen(true)}
                aria-label={`当前孕周 孕 ${gestation.weeks} 周加 ${gestation.days} 天，点击校准末次月经或预产期`}
              >
                <span className="dot" />孕 {gestation.weeks} 周 + {gestation.days} 天
              </button>
              <span className="gest-meta">
                {trimesterLabel(gestation.trimester)} · 距预产期 {Math.max(0, gestation.daysUntilEdd)} 天
              </span>
              {!online ? (
                <span className="status-pill" role="status" title="食物库与计时器正常可用，记录会在回家连上 Wi-Fi 后自动同步">
                  🌿 外出离线守护中{outbox ? ` · ${outbox} 条待同步` : ''}
                </span>
              ) : outbox > 0 ? (
                <span className="status-pill syncing" role="status">
                  <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> 同步中 {outbox}
                </span>
              ) : null}
            </div>
          </div>
          <button
            className="icon-btn topbar-theme-mobile"
            onClick={cycleNight}
            aria-label={isNight ? '切换到日间模式' : '切换到夜间暖光模式'}
            title="夜间暖光模式"
          >
            {isNight ? <IconSun /> : <IconMoon />}
          </button>
        </div>
        <div className="topbar-actions">
          <div className="capsule" data-side={view} role="group" aria-label="视角切换">
            <span className="capsule-thumb" />
            <button aria-pressed={view === 'mom'} onClick={() => setView('mom')}>
              🌸 准妈妈空间
            </button>
            <button aria-pressed={view === 'dad'} onClick={() => setView('dad')}>
              🤝 准爸爸陪护台
            </button>
          </div>
          <button
            className="icon-btn topbar-theme-desktop"
            onClick={cycleNight}
            aria-label={isNight ? '切换到日间模式' : '切换到夜间暖光模式'}
            title="夜间暖光模式"
          >
            {isNight ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </div>
    </header>
  );
}

function TabBar() {
  const { tab, setTab, openCapture } = useApp();
  const [a, b, c, d] = TABS;
  const item = (t: (typeof TABS)[number]) => (
    <button key={t.key} className="tab" aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
      <t.Icon />
      <span>{t.label}</span>
    </button>
  );
  return (
    <nav className="tabbar" aria-label="主导航">
      <div className="tabbar-inner">
        {item(a!)}
        {item(b!)}
        <div className="tab-fab-wrap">
          <button className="tab-fab" onClick={() => openCapture()} aria-label="随手拍 / 随手记">
            <IconPlus />
          </button>
          <span>随手拍/记</span>
        </div>
        {item(c!)}
        {item(d!)}
      </div>
    </nav>
  );
}

function SideNav() {
  const { tab, setTab, openCapture, view, setView } = useApp();
  return (
    <aside className="sidenav" aria-label="侧边导航">
      <div className="sidenav-brand">
        <img src="/icon.svg" alt="" />
        安孕工作台
      </div>
      {view === 'mom' ? (
        <>
          {TABS.slice(0, 2).map((t) => (
            <button key={t.key} aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
              <t.Icon /> {t.label}
            </button>
          ))}
          <button className="side-capture" onClick={() => openCapture()}>
            <IconPlus /> 随手拍 / 记
          </button>
          {TABS.slice(2).map((t) => (
            <button key={t.key} aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
              <t.Icon /> {t.label}
            </button>
          ))}
        </>
      ) : (
        <button aria-current="page" onClick={() => setView('dad')}>
          🤝 陪护台总览
        </button>
      )}
      <div className="sidenav-foot">
        🔒 100% 家庭内网私有
        <br />
        零广告 · 零遥测 · 离线可用
      </div>
    </aside>
  );
}

function CalibrateSheet() {
  const { calibrateOpen, setCalibrateOpen, profile, updateProfile, toast } = useApp();
  const [mode, setMode] = useState<'lmp' | 'edd'>('lmp');
  const [lmp, setLmp] = useState(profile.lmpDate ?? '');
  const [edd, setEdd] = useState(profile.eddDate ?? '');
  const [mom, setMom] = useState(profile.momNickname);
  const [dad, setDad] = useState(profile.dadNickname);
  const [hospital, setHospital] = useState(profile.hospitalName ?? '');
  const [h, setH] = useState(profile.prePregnancyHeightCm ? String(profile.prePregnancyHeightCm) : '');
  const [w, setW] = useState(profile.prePregnancyWeightKg ? String(profile.prePregnancyWeightKg) : '');
  const [ms, setMs] = useState(profile.morningSicknessMode);
  const [gdm, setGdm] = useState(profile.gdmControlMode);

  useEffect(() => {
    if (!calibrateOpen) return;
    setLmp(profile.lmpDate ?? '');
    setEdd(profile.eddDate ?? '');
    setMom(profile.momNickname);
    setDad(profile.dadNickname);
    setHospital(profile.hospitalName ?? '');
    setH(profile.prePregnancyHeightCm ? String(profile.prePregnancyHeightCm) : '');
    setW(profile.prePregnancyWeightKg ? String(profile.prePregnancyWeightKg) : '');
    setMs(profile.morningSicknessMode);
    setGdm(profile.gdmControlMode);
  }, [calibrateOpen, profile]);

  const preview = mode === 'lmp' && lmp ? addDays(lmp, 280) : edd;
  const previewDays = preview ? 280 - Math.round((new Date(preview + 'T00:00:00').getTime() - new Date(todayISO() + 'T00:00:00').getTime()) / 86400000) : 0;

  const save = async () => {
    const patch = {
      momNickname: mom.trim() || '老婆',
      dadNickname: dad.trim() || '老公',
      hospitalName: hospital.trim() || null,
      prePregnancyHeightCm: h ? Number(h) : null,
      prePregnancyWeightKg: w ? Number(w) : null,
      morningSicknessMode: ms,
      gdmControlMode: gdm,
      ...(mode === 'lmp' && lmp ? { lmpDate: lmp, eddDate: addDays(lmp, 280) } : {}),
      ...(mode === 'edd' && edd ? { eddDate: edd } : {}),
    };
    await updateProfile(patch);
    toast('已更新孕期档案 🌿');
    setCalibrateOpen(false);
  };

  return (
    <Sheet open={calibrateOpen} onClose={() => setCalibrateOpen(false)} title="校准孕周与档案" icon="🗓️" labelledBy="calib-title">
      <div className="stack">
        <Seg
          value={mode}
          onChange={setMode}
          ariaLabel="校准方式"
          options={[
            { value: 'lmp', label: '按末次月经 (LMP)' },
            { value: 'edd', label: '按 B 超矫正预产期' },
          ]}
        />
        {mode === 'lmp' ? (
          <label className="field">
            <span>末次月经第一天</span>
            <input className="input" type="date" value={lmp} max={todayISO()} onChange={(e) => setLmp(e.target.value)} />
          </label>
        ) : (
          <label className="field">
            <span>预产期（以医生 B 超矫正为准）</span>
            <input className="input" type="date" value={edd} onChange={(e) => setEdd(e.target.value)} />
          </label>
        )}
        {preview && previewDays >= 0 && (
          <div className="card tint-peach" style={{ padding: 14 }}>
            <div className="small">
              换算结果：<b>孕 {Math.floor(previewDays / 7)} 周 + {previewDays % 7} 天</b> · 预产期 {preview}
            </div>
            <div className="tiny muted">EDD = LMP + 280 天；首次 B 超后建议以医生矫正的预产期为准。</div>
          </div>
        )}
        <div className="grid-2">
          <label className="field">
            <span>她的昵称</span>
            <input className="input" value={mom} onChange={(e) => setMom(e.target.value)} />
          </label>
          <label className="field">
            <span>他的昵称</span>
            <input className="input" value={dad} onChange={(e) => setDad(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>建档医院</span>
          <input className="input" placeholder="例如：XX 市妇幼保健院" value={hospital} onChange={(e) => setHospital(e.target.value)} />
        </label>
        <div className="grid-2">
          <label className="field">
            <span>孕前身高 (cm)</span>
            <input className="input" inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="162" />
          </label>
          <label className="field">
            <span>孕前体重 (kg)</span>
            <input className="input" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="52" />
          </label>
        </div>
        <div className="card sunk" style={{ padding: '6px 14px' }}>
          <Toggle checked={ms} onChange={setMs} label="孕早期反胃宽容模式" sub="收起营养缺口催促，优先止吐轻食" />
          <div className="divider" />
          <Toggle checked={gdm} onChange={setGdm} label="GDM 控糖辅助视图" sub="显示 GI 标签与餐后血糖配对" />
        </div>
        <button className="btn lg block" onClick={save}>
          保存
        </button>
      </div>
    </Sheet>
  );
}

function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-wrap" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.msg}
        </div>
      ))}
    </div>
  );
}

function PageFallback() {
  return (
    <div className="stack" style={{ paddingTop: 8 }}>
      <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
      <div className="skeleton" style={{ height: 110, borderRadius: 24 }} />
    </div>
  );
}

export default function App() {
  const { view, tab } = useApp();
  return (
    <div className={`app ${view === 'mom' ? 'with-side' : 'dad-mode'}`} data-view={view}>
      {view === 'mom' && <SideNav />}
      <div className="app-col">
        <TopBar />
        <main className="main" key={view + tab}>
          {view === 'dad' ? (
            <PartnerPage />
          ) : tab === 'today' ? (
            <TodayPage />
          ) : tab === 'diet' ? (
            <DietPage />
          ) : tab === 'health' ? (
            <HealthPage />
          ) : (
            <ToolboxPage />
          )}
        </main>
      </div>
      {view === 'mom' && <TabBar />}
      <CaptureSheet />
      <CalibrateSheet />
      <UrgentOverlay />
      <Toasts />
    </div>
  );
}
