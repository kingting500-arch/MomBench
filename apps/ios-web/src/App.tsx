import { useEffect, useState } from 'react';
import { useApp, type Tab } from './state/store';
import { greeting, todayISO, addDays, trimesterLabel } from './lib/gestation';
import { fmtDadName, fmtGestBadge, fmtMomName, LOCALE_OPTIONS, localeMeta, pick, type Locale } from './i18n';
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

function getTabs(locale: Locale): Array<{ key: Tab; label: string; Icon: typeof IconToday }> {
  return [
    { key: 'today', label: pick(locale, '今日', 'Today', '今日'), Icon: IconToday },
    { key: 'diet', label: pick(locale, '能不能吃', 'Safety', '食唔食得'), Icon: IconBowl },
    { key: 'health', label: pick(locale, '产检与健康', 'Checkups', '產檢健康'), Icon: IconStetho },
    { key: 'toolbox', label: pick(locale, '百宝箱', 'Toolbox', '百寶箱'), Icon: IconBox },
  ];
}

function TopBar() {
  const {
    profile,
    gestation,
    view,
    setView,
    online,
    outbox,
    isNight,
    cycleNight,
    locale,
    cycleLocale,
    setCalibrateOpen,
  } = useApp();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const name =
    view === 'dad' ? fmtDadName(locale, profile.dadNickname) : fmtMomName(locale, profile.momNickname);
  const langInfo = localeMeta(locale);
  const daysLeft = Math.max(0, gestation.daysUntilEdd);

  const quickButtons = (cls: string) => (
    <div className={`topbar-quick-btns ${cls}`}>
      <button
        type="button"
        className="icon-btn lang-btn"
        onClick={cycleLocale}
        aria-label={pick(
          locale,
          `当前语言：${langInfo.label}，点击切换简体中文、English 或粵語`,
          `Language: ${langInfo.label}. Tap to switch Chinese, English, or Cantonese`,
          `目前語言：${langInfo.label}，輕點切換簡體中文、English 或粵語`,
        )}
        title={pick(locale, '切换语言 (简 / EN / 粵)', 'Switch language (简 / EN / 粵)', '切換語言 (简 / EN / 粵)')}
      >
        {langInfo.short}
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={cycleNight}
        aria-label={
          isNight
            ? pick(locale, '切换到日间模式', 'Switch to daylight theme', '切換到日間模式')
            : pick(locale, '切换到夜间暖光模式', 'Switch to twilight night theme', '切換到星夜護眼模式')
        }
        title={pick(locale, '夜间暖光模式', 'Night mode', '星夜護眼模式')}
      >
        {isNight ? <IconSun /> : <IconMoon />}
      </button>
    </div>
  );

  return (
    <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="topbar-inner">
        <div className="topbar-row">
          <div className="greet">
            <div className="greet-hello">
              {view === 'dad'
                ? pick(
                    locale,
                    `${name}，今天也辛苦啦 · 陪护台`,
                    `${name}, thank you for being here · Partner Hub`,
                    `${name}，今日辛苦晒 · 陪護台`,
                  )
                : greeting(name, locale)}
            </div>
            <div className="greet-title">
              <button
                className="gest-badge"
                onClick={() => setCalibrateOpen(true)}
                aria-label={pick(
                  locale,
                  `当前孕周 孕 ${gestation.weeks} 周加 ${gestation.days} 天，点击校准末次月经或预产期`,
                  `Current gestation Week ${gestation.weeks} plus ${gestation.days} days, tap to calibrate dates or language`,
                  `目前孕週 孕 ${gestation.weeks} 週加 ${gestation.days} 日，輕點校準預產期或語言`,
                )}
              >
                <span className="dot" />
                {fmtGestBadge(locale, gestation.weeks, gestation.days)}
              </button>
              <span className="gest-meta">
                {trimesterLabel(gestation.trimester, locale)} ·{' '}
                {pick(locale, `距预产期 ${daysLeft} 天`, `${daysLeft}d to due date`, `距預產期 ${daysLeft} 日`)}
              </span>
              {!online ? (
                <span
                  className="status-pill"
                  role="status"
                  title={pick(
                    locale,
                    '食物库与计时器正常可用，记录会在回家连上 Wi-Fi 后自动同步',
                    'Offline dictionaries & timers stay ready and sync automatically on home Wi-Fi',
                    '食物庫同計時器離線照常用，返到屋企連 Wi-Fi 會自動同步',
                  )}
                >
                  {pick(
                    locale,
                    `🌿 外出离线守护中${outbox ? ` · ${outbox} 条待同步` : ''}`,
                    `🌿 Offline Guard${outbox ? ` · ${outbox} queued` : ''}`,
                    `🌿 外出離線守護中${outbox ? ` · ${outbox} 條待同步` : ''}`,
                  )}
                </span>
              ) : outbox > 0 ? (
                <span className="status-pill syncing" role="status">
                  <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />{' '}
                  {pick(locale, `同步中 ${outbox}`, `Syncing ${outbox}`, `同步緊 ${outbox}`)}
                </span>
              ) : null}
            </div>
          </div>
          {quickButtons('topbar-quick-mobile')}
        </div>
        <div className="topbar-actions">
          <div className="capsule" data-side={view} role="group" aria-label={pick(locale, '视角切换', 'Switch view', '切換視角')}>
            <span className="capsule-thumb" />
            <button aria-pressed={view === 'mom'} onClick={() => setView('mom')}>
              {pick(locale, '🌸 准妈妈空间', '🌸 Mama Space', '🌸 準媽媽空間')}
            </button>
            <button aria-pressed={view === 'dad'} onClick={() => setView('dad')}>
              {pick(locale, '🤝 准爸爸陪护台', '🤝 Partner Hub', '🤝 準爸爸陪護台')}
            </button>
          </div>
          {quickButtons('topbar-quick-desktop')}
        </div>
      </div>
    </header>
  );
}

function TabBar() {
  const { tab, setTab, openCapture, locale } = useApp();
  const tabs = getTabs(locale);
  const [a, b, c, d] = tabs;
  const item = (t: (typeof tabs)[number]) => (
    <button key={t.key} className="tab" aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
      <t.Icon />
      <span>{t.label}</span>
    </button>
  );
  return (
    <nav className="tabbar" aria-label={pick(locale, '主导航', 'Main navigation', '主導覽')}>
      <div className="tabbar-inner">
        {item(a!)}
        {item(b!)}
        <div className="tab-fab-wrap">
          <button
            className="tab-fab"
            onClick={() => openCapture()}
            aria-label={pick(locale, '随手拍 / 随手记', 'Quick Capture & Log', '隨手拍 / 隨手記')}
          >
            <IconPlus />
          </button>
          <span>{pick(locale, '随手拍/记', 'Quick Log', '隨手拍/記')}</span>
        </div>
        {item(c!)}
        {item(d!)}
      </div>
    </nav>
  );
}

function SideNav() {
  const { tab, setTab, openCapture, view, setView, locale } = useApp();
  const tabs = getTabs(locale);
  return (
    <aside className="sidenav" aria-label={pick(locale, '侧边导航', 'Side navigation', '側邊導覽')}>
      <div className="sidenav-brand">
        <img src="/icon.svg" alt="" />
        {pick(locale, '安孕工作台', 'MomBench', '安孕工作台')}
      </div>
      {view === 'mom' ? (
        <>
          {tabs.slice(0, 2).map((t) => (
            <button key={t.key} aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
              <t.Icon /> {t.label}
            </button>
          ))}
          <button className="side-capture" onClick={() => openCapture()}>
            <IconPlus /> {pick(locale, '随手拍 / 记', 'Quick Capture', '隨手拍 / 記')}
          </button>
          {tabs.slice(2).map((t) => (
            <button key={t.key} aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
              <t.Icon /> {t.label}
            </button>
          ))}
        </>
      ) : (
        <button aria-current="page" onClick={() => setView('dad')}>
          {pick(locale, '🤝 陪护台总览', '🤝 Partner Overview', '🤝 陪護台總覽')}
        </button>
      )}
      <div className="sidenav-foot">
        {pick(locale, '🔒 100% 家庭内网私有', '🔒 100% Private Home LAN', '🔒 100% 家庭內網私有')}
        <br />
        {pick(locale, '零广告 · 零遥测 · 离线可用', 'Zero ads · Zero telemetry · Offline', '零廣告 · 零追蹤 · 離線可用')}
      </div>
    </aside>
  );
}

function CalibrateSheet() {
  const { calibrateOpen, setCalibrateOpen, profile, updateProfile, toast, locale, setLocale } = useApp();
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
    toast(pick(locale, '已更新孕期档案 🌿', 'Pregnancy profile updated 🌿', '已更新孕期檔案 🌿'));
    setCalibrateOpen(false);
  };

  return (
    <Sheet
      open={calibrateOpen}
      onClose={() => setCalibrateOpen(false)}
      title={pick(locale, '校准孕周、档案与语言', 'Dates, Profile & Language', '校準孕週、檔案與語言')}
      icon="🗓️"
      labelledBy="calib-title"
    >
      <div className="stack">
        <div className="field">
          <span>{pick(locale, '界面与睡前故事语言', 'App & Bedtime Story Language', '介面與睡前故事語言')}</span>
          <Seg
            value={locale}
            onChange={(l) => setLocale(l)}
            ariaLabel={pick(locale, '语言选择', 'Language selector', '語言選擇')}
            options={LOCALE_OPTIONS.map((o) => ({ value: o.code, label: o.label }))}
          />
        </div>
        <Seg
          value={mode}
          onChange={setMode}
          ariaLabel={pick(locale, '校准方式', 'Calibration method', '校準方式')}
          options={[
            { value: 'lmp', label: pick(locale, '按末次月经 (LMP)', 'By LMP Date', '按末次經期 (LMP)') },
            { value: 'edd', label: pick(locale, '按 B 超矫正预产期', 'By Ultrasound EDD', '按超聲波預產期') },
          ]}
        />
        {mode === 'lmp' ? (
          <label className="field">
            <span>{pick(locale, '末次月经第一天', 'First Day of Last Period (LMP)', '上一次嚟經第一日')}</span>
            <input className="input" type="date" value={lmp} max={todayISO()} onChange={(e) => setLmp(e.target.value)} />
          </label>
        ) : (
          <label className="field">
            <span>{pick(locale, '预产期（以医生 B 超矫正为准）', 'Estimated Due Date (OB Ultrasound)', '預產期（以醫生超聲波為準）')}</span>
            <input className="input" type="date" value={edd} onChange={(e) => setEdd(e.target.value)} />
          </label>
        )}
        {preview && previewDays >= 0 && (
          <div className="card tint-peach" style={{ padding: 14 }}>
            <div className="small">
              {pick(locale, '换算结果：', 'Calculated: ', '換算結果：')}
              <b>{fmtGestBadge(locale, Math.floor(previewDays / 7), previewDays % 7)}</b> ·{' '}
              {pick(locale, `预产期 ${preview}`, `EDD ${preview}`, `預產期 ${preview}`)}
            </div>
            <div className="tiny muted">
              {pick(
                locale,
                'EDD = LMP + 280 天；首次 B 超后建议以医生矫正的预产期为准。',
                'EDD = LMP + 280 days. Update with your OB ultrasound date after your first scan.',
                'EDD = LMP + 280 日；首次照超聲波後建議以醫生校準嘅預產期為準。',
              )}
            </div>
          </div>
        )}
        <div className="grid-2">
          <label className="field">
            <span>{pick(locale, '她的昵称', 'Mama Nickname', '佢嘅暱稱')}</span>
            <input className="input" value={mom} onChange={(e) => setMom(e.target.value)} />
          </label>
          <label className="field">
            <span>{pick(locale, '他的昵称', 'Partner Nickname', '爸爸暱稱')}</span>
            <input className="input" value={dad} onChange={(e) => setDad(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>{pick(locale, '建档医院', 'Maternity Hospital / Clinic', '產檢醫院')}</span>
          <input
            className="input"
            placeholder={pick(locale, '例如：XX 市妇幼保健院', 'e.g. City Maternity Hospital', '例如：瑪麗醫院 / 廣華醫院')}
            value={hospital}
            onChange={(e) => setHospital(e.target.value)}
          />
        </label>
        <div className="grid-2">
          <label className="field">
            <span>{pick(locale, '孕前身高 (cm)', 'Pre-preg Height (cm)', '孕前身高 (cm)')}</span>
            <input className="input" inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="162" />
          </label>
          <label className="field">
            <span>{pick(locale, '孕前体重 (kg)', 'Pre-preg Weight (kg)', '孕前體重 (kg)')}</span>
            <input className="input" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="52" />
          </label>
        </div>
        <div className="card sunk" style={{ padding: '6px 14px' }}>
          <Toggle
            checked={ms}
            onChange={setMs}
            label={pick(locale, '孕早期反胃宽容模式', 'Gentle Morning-Sickness Mode', '孕早期反胃寬容模式')}
            sub={pick(locale, '收起营养缺口催促，优先止吐轻食', 'Hide nutrient-gap pressure, prioritize gentle comfort foods', '收起營養缺口催促，優先止嘔輕食')}
          />
          <div className="divider" />
          <Toggle
            checked={gdm}
            onChange={setGdm}
            label={pick(locale, 'GDM 控糖辅助视图', 'GDM Glucose Support View', 'GDM 控糖輔助視圖')}
            sub={pick(locale, '显示 GI 标签与餐后血糖配对', 'Show glycemic index tags & post-meal glucose logging', '顯示 GI 標籤同餐後血糖記錄')}
          />
        </div>
        <button className="btn lg block" onClick={save}>
          {pick(locale, '保存', 'Save Profile', '儲存')}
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
