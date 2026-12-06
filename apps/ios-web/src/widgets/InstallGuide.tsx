import { useEffect, useMemo, useState } from 'react';
import type { CertInfoResponse } from '@mombench/shared-contract';
import { api } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { pick } from '../i18n';
import { copyText } from '../lib/ux';
import { CardHead } from '../design-system/components';
import { IconCopy } from '../design-system/icons';

const DEFAULT_INFO: CertInfoResponse = {
  httpsUrl: 'https://192.168.1.100:8445',
  httpUrl: 'http://192.168.1.100:8085',
  lanIp: '192.168.1.100',
  mdnsHost: 'mom.local',
  mobileconfigUrl: '/api/cert/ios.mobileconfig',
  caldavUrl: '/caldav/calendars/family/prenatal/',
};

function isStandalone(): boolean {
  try {
    return (
      (navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches
    );
  } catch {
    return false;
  }
}

function join(base: string, path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return base.replace(/\/+$/, '') + (path.startsWith('/') ? path : `/${path}`);
}

function UrlRow({ label, url }: { label: string; url: string }) {
  const { toast, locale } = useApp();
  return (
    <div className="tb-url">
      <code aria-label={label}>{url}</code>
      <button
        className="icon-btn"
        style={{ boxShadow: 'none', background: 'var(--card-sunk)' }}
        aria-label={pick(locale, `复制${label}`, `Copy ${label}`, `複製${label}`)}
        onClick={async () =>
          toast(
            (await copyText(url))
              ? pick(locale, `已复制${label}`, `Copied ${label}`, `已複製${label}`)
              : pick(locale, '复制失败，请长按手动复制', 'Copy failed — long-press to copy manually', '複製失敗，請長按手動複製'),
          )
        }
      >
        <IconCopy />
      </button>
    </div>
  );
}

export function InstallGuide() {
  const { online, locale } = useApp();
  const [info, setInfo] = useState<CertInfoResponse>(DEFAULT_INFO);
  const [fromServer, setFromServer] = useState(false);
  const standalone = useMemo(isStandalone, []);
  const secure = typeof window !== 'undefined' && location.protocol === 'https:' && window.isSecureContext;

  useEffect(() => {
    (async () => {
      const cached = await kvGet<CertInfoResponse>('cert.info');
      if (cached?.httpsUrl) setInfo({ ...DEFAULT_INFO, ...cached });
      try {
        const res = await api.get<CertInfoResponse>('/api/cert/info', 6000);
        if (res && res.httpsUrl) {
          const merged = { ...DEFAULT_INFO, ...res };
          setInfo(merged);
          setFromServer(true);
          void kvSet('cert.info', merged);
        }
      } catch {
        /* offline: defaults */
      }
    })();
  }, []);

  // Download the profile over plain HTTP before the CA is trusted; same origin once already on HTTPS.
  const mobileconfigHref = secure ? info.mobileconfigUrl : join(location.protocol === 'http:' ? location.origin : info.httpUrl, info.mobileconfigUrl);
  const caldavFull = join(info.httpsUrl, info.caldavUrl);
  const icsUrl = join(info.httpsUrl, info.caldavUrl.replace(/\/?$/, '/') + 'prenatal.ics');
  const webcal = icsUrl.replace(/^https?:/i, 'webcal:');
  const mdnsUrl = info.httpsUrl.replace(/\/\/[^:/]+/, `//${info.mdnsHost}`);

  const steps = [
    { done: secure, key: 'cert' },
    { done: standalone, key: 'home' },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <section className="card tb-anchor" id="tb-install" aria-labelledby="tb-install-title">
      <CardHead
        icon="📲"
        title={<span id="tb-install-title">{pick(locale, 'iPhone 安装引导', 'iPhone Install Guide', 'iPhone 安裝指引')}</span>}
        sub={pick(
          locale,
          '连接家庭 Wi-Fi，把安孕工作台添加到主屏幕。',
          'Connect to home Wi-Fi and add MomBench to your iPhone Home Screen.',
          '連接屋企 Wi-Fi，將安孕工作台加到主畫面。',
        )}
        right={<span className={`tag ${doneCount >= 2 ? 'sage' : 'peach'}`}>{doneCount}/2</span>}
      />

      <a href="/iphone.html" className="btn soft">
        {pick(locale, '打开安装页面', 'Open Install Page', '開啟安裝頁面')}
      </a>
      {fromServer && info.httpUrl.replace(/\/$/, '') === DEFAULT_INFO.httpUrl && (
        <details className="week-details">
          <summary>{pick(locale, '用另一台 iPhone 扫码安装', 'Scan QR from another iPhone', '用另一部 iPhone 掃碼安裝')}</summary>
          <img
            src="/iphone-install-qr.png"
            alt={pick(locale, '安孕工作台家庭内网安装二维码', 'MomBench home LAN install QR code', '安孕工作台家庭內網安裝二維碼')}
            width="200"
            height="200"
          />
        </details>
      )}
      <div className="tb-steps">
        <div className={`tb-step ${secure ? 'done' : ''}`}>
          <div className="tb-step-num">{secure ? '✓' : '1'}</div>
          <div>
            <div className="tb-step-title">
              {pick(locale, '安装家庭根证书（HTTPS 绿锁）', 'Install Home Root CA (HTTPS Lock)', '安裝家庭根證書（HTTPS 綠鎖）')}
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {secure
                ? pick(
                    locale,
                    '已通过 HTTPS 安全访问，离线缓存与相机权限已解锁 🌿',
                    'Connected securely over HTTPS — offline cache & camera access are unlocked 🌿',
                    '已透過 HTTPS 安全連線，離線緩存同相機權限已經解鎖 🌿',
                  )
                : pick(
                    locale,
                    '用 iPhone 的 Safari 打开并下载描述文件，然后按下面路径安装并开启信任：',
                    'Open in iPhone Safari to download the profile, then install and enable trust below:',
                    '用 iPhone 嘅 Safari 開啟並下載描述檔，然後跟住下面路徑安裝同開啟信任：',
                  )}
            </p>
            {!secure && (
              <>
                <a className="btn peach sm" style={{ marginTop: 10 }} href={mobileconfigHref} download="MomBench-Home-CA.mobileconfig">
                  {pick(locale, '⬇️ 下载 MomBench 家庭证书', '⬇️ Download MomBench Home CA Profile', '⬇️ 下載 MomBench 家庭證書')}
                </a>
                <div className="tb-path">
                  <span>{pick(locale, '设置', 'Settings', '設定')}</span>→
                  <span>{pick(locale, '已下载描述文件', 'Profile Downloaded', '已下載描述檔')}</span>→
                  <span>{pick(locale, '安装', 'Install', '安裝')}</span>
                </div>
                <div className="tb-path">
                  <span>{pick(locale, '通用', 'General', '一般')}</span>→
                  <span>{pick(locale, '关于本机', 'About', '關於本機')}</span>→
                  <span>{pick(locale, '证书信任设置', 'Certificate Trust Settings', '證書信任設定')}</span>→
                  <span>
                    {pick(
                      locale,
                      '开启「MomBench Home Root CA」',
                      'Enable "MomBench Home Root CA"',
                      '開啟「MomBench Home Root CA」',
                    )}
                  </span>
                </div>
              </>
            )}
            <UrlRow label={pick(locale, '安全访问地址', 'HTTPS URL', '安全連線網址')} url={info.httpsUrl} />
            <p className="tiny faint" style={{ marginTop: 6 }}>
              {locale === 'en' ? (
                <>
                  You can also use <b>{mdnsUrl}</b>; guest devices without the CA can open {info.httpUrl}
                </>
              ) : locale === 'zh-HK' ? (
                <>
                  亦可以用 <b>{mdnsUrl}</b>；未裝證書嘅訪客裝置可以用 {info.httpUrl}
                </>
              ) : (
                <>
                  也可以用 <b>{mdnsUrl}</b>；未装证书的访客设备可用 {info.httpUrl}
                </>
              )}
            </p>
          </div>
        </div>

        <div className={`tb-step ${standalone ? 'done' : ''}`}>
          <div className="tb-step-num">{standalone ? '✓' : '2'}</div>
          <div>
            <div className="tb-step-title">
              {pick(locale, '添加到主屏幕（全屏独立 App）', 'Add to Home Screen (Standalone App)', '加到主畫面（全螢幕獨立 App）')}
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {standalone
                ? pick(
                    locale,
                    '正在以主屏幕 App 方式运行，灵动岛与底部横条已完美适配 ✨',
                    'Running as a standalone Home Screen app with full Dynamic Island & safe-area support ✨',
                    '正以主畫面 App 模式運行，動態島同底部橫條已經完美適配 ✨',
                  )
                : pick(locale, '在 Safari 打开上面的 HTTPS 地址后：', 'After opening the HTTPS URL above in Safari:', '喺 Safari 開啟上面嘅 HTTPS 網址之後：')}
            </p>
            {!standalone && (
              <div className="tb-path">
                <span>{pick(locale, '分享 ⬆︎', 'Share ⬆︎', '分享 ⬆︎')}</span>→
                <span>{pick(locale, '添加到主屏幕', 'Add to Home Screen', '加至主畫面')}</span>→
                <span>{pick(locale, '添加', 'Add', '新增')}</span>
              </div>
            )}
          </div>
        </div>

        <div className="tb-step">
          <div className="tb-step-num">3</div>
          <div>
            <div className="tb-step-title">
              {pick(locale, '可选 · 订阅产检日历', 'Optional · Subscribe to Prenatal Calendar', '可選 · 訂閱產檢日曆')}
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {pick(
                locale,
                '产检日与前一晚 21:30 空腹提醒会出现在两人 iPhone 锁屏日历里。',
                'Checkup dates and 21:30 night-before fasting alerts appear right on both iPhones.',
                '產檢日同前一晚 21:30 空腹提醒會直接出現喺兩位 iPhone 嘅鎖定畫面日曆。',
              )}
            </p>
            <a className="btn soft sm" style={{ marginTop: 10 }} href={webcal}>
              {pick(locale, '📅 一键订阅日历', '📅 Subscribe to Calendar', '📅 一鍵訂閱日曆')}
            </a>
            <div className="tb-path">
              <span>{pick(locale, '设置', 'Settings', '設定')}</span>→
              <span>{pick(locale, '日历', 'Calendar', '日曆')}</span>→
              <span>{pick(locale, '账户', 'Accounts', '帳戶')}</span>→
              <span>{pick(locale, '添加账户', 'Add Account', '加入帳戶')}</span>→
              <span>{pick(locale, '其他', 'Other', '其他')}</span>→
              <span>{pick(locale, '添加 CalDAV 账户', 'Add CalDAV Account', '加入 CalDAV 帳戶')}</span>
            </div>
            <UrlRow label={pick(locale, 'CalDAV 地址', 'CalDAV URL', 'CalDAV 網址')} url={caldavFull} />
          </div>
        </div>
      </div>

      {!fromServer && (
        <p className="tiny faint" style={{ marginTop: 10 }}>
          {online
            ? pick(locale, '正在读取家庭服务器地址…', 'Fetching home server address…', '正在讀取家庭伺服器網址⋯')
            : pick(locale, '🌿 外出离线中，显示的是默认家庭内网地址', '🌿 Offline — showing default home LAN addresses', '🌿 外出離線中，顯示嘅係預設家庭內網網址')}
        </p>
      )}
    </section>
  );
}
