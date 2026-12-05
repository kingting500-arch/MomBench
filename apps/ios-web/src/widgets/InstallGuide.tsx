import { useEffect, useMemo, useState } from 'react';
import type { CertInfoResponse } from '@mombench/shared-contract';
import { api } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { copyText } from '../lib/ux';
import { CardHead } from '../design-system/components';
import { IconCopy } from '../design-system/icons';

function getDefaultInfo(): CertInfoResponse {
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '192.168.1.100';
  return {
    httpsUrl: `https://${host}:8445`,
    httpUrl: `http://${host}:8085`,
    lanIp: host,
    mdnsHost: 'mom.local',
    mobileconfigUrl: '/api/cert/ios.mobileconfig',
    caldavUrl: '/caldav/calendars/family/prenatal/',
  };
}

const DEFAULT_INFO: CertInfoResponse = getDefaultInfo();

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
  const { toast } = useApp();
  return (
    <div className="tb-url">
      <code aria-label={label}>{url}</code>
      <button
        className="icon-btn"
        style={{ boxShadow: 'none', background: 'var(--card-sunk)' }}
        aria-label={`复制${label}`}
        onClick={async () => toast((await copyText(url)) ? `已复制${label}` : '复制失败，请长按手动复制')}
      >
        <IconCopy />
      </button>
    </div>
  );
}

export function InstallGuide() {
  const { online } = useApp();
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
        title={<span id="tb-install-title">iPhone 安装引导</span>}
        sub="连接家庭 Wi-Fi，把安孕工作台添加到主屏幕。"
        right={<span className={`tag ${doneCount >= 2 ? 'sage' : 'peach'}`}>{doneCount}/2</span>}
      />

      <a href="/iphone.html" className="btn soft">打开安装页面</a>
      <div className="tb-steps">
        <div className={`tb-step ${secure ? 'done' : ''}`}>
          <div className="tb-step-num">{secure ? '✓' : '1'}</div>
          <div>
            <div className="tb-step-title">安装家庭根证书（HTTPS 绿锁）</div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {secure ? '已通过 HTTPS 安全访问，离线缓存与相机权限已解锁 🌿' : '用 iPhone 的 Safari 打开并下载描述文件，然后按下面路径安装并开启信任：'}
            </p>
            {!secure && (
              <>
                <a className="btn peach sm" style={{ marginTop: 10 }} href={mobileconfigHref} download="MomBench-Home-CA.mobileconfig">
                  ⬇️ 下载 MomBench 家庭证书
                </a>
                <div className="tb-path">
                  <span>设置</span>→<span>已下载描述文件</span>→<span>安装</span>
                </div>
                <div className="tb-path">
                  <span>通用</span>→<span>关于本机</span>→<span>证书信任设置</span>→<span>开启「MomBench Home Root CA」</span>
                </div>
              </>
            )}
            <UrlRow label="安全访问地址" url={info.httpsUrl} />
            <p className="tiny faint" style={{ marginTop: 6 }}>
              也可以用 <b>{mdnsUrl}</b>；未装证书的访客设备可用 {info.httpUrl}
            </p>
          </div>
        </div>

        <div className={`tb-step ${standalone ? 'done' : ''}`}>
          <div className="tb-step-num">{standalone ? '✓' : '2'}</div>
          <div>
            <div className="tb-step-title">添加到主屏幕（全屏独立 App）</div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {standalone ? '正在以主屏幕 App 方式运行，灵动岛与底部横条已完美适配 ✨' : '在 Safari 打开上面的 HTTPS 地址后：'}
            </p>
            {!standalone && (
              <div className="tb-path">
                <span>分享 ⬆︎</span>→<span>添加到主屏幕</span>→<span>添加</span>
              </div>
            )}
          </div>
        </div>

        <div className="tb-step">
          <div className="tb-step-num">3</div>
          <div>
            <div className="tb-step-title">可选 · 订阅产检日历</div>
            <p className="small muted" style={{ marginTop: 4 }}>
              产检日与前一晚 21:30 空腹提醒会出现在两人 iPhone 锁屏日历里。
            </p>
            <a className="btn soft sm" style={{ marginTop: 10 }} href={webcal}>
              📅 一键订阅日历
            </a>
            <div className="tb-path">
              <span>设置</span>→<span>日历</span>→<span>账户</span>→<span>添加账户</span>→<span>其他</span>→<span>添加 CalDAV 账户</span>
            </div>
            <UrlRow label="CalDAV 地址" url={caldavFull} />
          </div>
        </div>
      </div>

      {!fromServer && (
        <p className="tiny faint" style={{ marginTop: 10 }}>
          {online ? '正在读取家庭服务器地址…' : '🌿 外出离线中，显示的是默认家庭内网地址'}
        </p>
      )}
    </section>
  );
}
