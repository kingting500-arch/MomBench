import { useCallback, useEffect, useState } from 'react';
import type { BackupSnapshotInfo } from '@mombench/shared-contract';
import { api } from '../api/client';
import { useApp } from '../state/store';
import { pick } from '../i18n';
import { relTime } from '../lib/ux';
import { CardHead } from '../design-system/components';
import { IconChevron } from '../design-system/icons';
import { KnowledgeBase } from '../widgets/KnowledgeBase';
import { HospitalBag } from '../widgets/HospitalBag';
import { Keepsake } from '../widgets/Keepsake';
import { InstallGuide } from '../widgets/InstallGuide';
import { ModelMatrix } from '../widgets/ModelMatrix';
import './toolbox.css';

const TILES: Array<{ id: string; emoji: string; title: [string, string, string]; sub: [string, string, string] }> = [
  { id: 'tb-knowledge', emoji: '🔍', title: ['谣言粉碎机', 'Fact-Checker', '謠言粉碎機'], sub: ['网帖一贴就核验', 'Verify posts & PubMed', '網帖一貼即核驗'] },
  { id: 'tb-bag', emoji: '👜', title: ['待产包', 'Hospital Bag', '走佬袋清單'], sub: ['三袋 + 存放位置', '3-bag checklist', '三袋 + 存放位置'] },
  { id: 'tb-keepsake', emoji: '📖', title: ['时光纪念册', 'Keepsake Book', '時光紀念冊'], sub: ['打印 / 存 PDF', 'Print or save PDF', '列印 / 存 PDF'] },
  { id: 'tb-install', emoji: '📲', title: ['安装到主屏幕', 'Install PWA', '安裝到主畫面'], sub: ['证书 · 日历订阅', 'CA cert · CalDAV', '證書 · 日曆訂閱'] },
  { id: 'tb-admin', emoji: '🧠', title: ['AI 模型矩阵', 'AI Model Matrix', 'AI 模型矩陣'], sub: ['家庭管理员设置', 'Home admin settings', '家庭管理員設定'] },
];

function fmtBytes(n: number) {
  if (!Number.isFinite(n) || n <= 0) return '—';
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function normBackup(raw: unknown): BackupSnapshotInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = ((raw as Record<string, unknown>).snapshot ?? (raw as Record<string, unknown>).backup ?? raw) as Record<string, unknown>;
  if (!r.filename && !r.filePath && !r.file_path) return null;
  return {
    filename: String(r.filename ?? String(r.filePath ?? r.file_path ?? '').split(/[\\/]/).pop()),
    filePath: String(r.filePath ?? r.file_path ?? ''),
    sizeBytes: Number(r.sizeBytes ?? r.size_bytes ?? 0),
    createdAt: String(r.createdAt ?? r.created_at ?? ''),
    mirroredToWindows: Boolean(r.mirroredToWindows ?? r.mirrored_to_windows),
  };
}

function BackupCard() {
  const { online, toast, locale } = useApp();
  const [list, setList] = useState<BackupSnapshotInfo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<unknown>('/api/backups', 8000);
      const arr = Array.isArray(res) ? res : ((res as Record<string, unknown>)?.backups ?? (res as Record<string, unknown>)?.items);
      if (Array.isArray(arr)) {
        setList(
          (arr.map(normBackup).filter(Boolean) as BackupSnapshotInfo[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        );
      }
    } catch {
      /* offline */
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const create = async () => {
    setBusy(true);
    try {
      const res = await api.post<unknown>('/api/backups/create', {}, 60000);
      const snap = normBackup(res);
      if (snap) setList((l) => [snap, ...l.filter((x) => x.filename !== snap.filename)]);
      else await load();
      toast(pick(locale, '💾 已完成一次一致性热备', '💾 Hot SQLite snapshot created', '💾 已完成一次一致性熱備'));
    } catch (e) {
      toast(
        pick(
          locale,
          `备份没有成功：${(e as Error).message || '请稍后再试'}`,
          `Backup failed: ${(e as Error).message || 'Please try again'}`,
          `備份未能成功：${(e as Error).message || '請稍後再試'}`,
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const latest = list[0];
  return (
    <div className="card sunk">
      <CardHead
        icon="💾"
        title={pick(locale, '家庭数据热备', 'Local SQLite Hot Backup', '家庭數據熱備')}
        sub={pick(
          locale,
          'SQLite VACUUM INTO 原子快照 · 每日 03:30 自动 · 保留 30 天',
          'Atomic SQLite VACUUM INTO · Auto daily 03:30 · 30-day retention',
          'SQLite VACUUM INTO 原子快照 · 每日 03:30 自動 · 保留 30 日',
        )}
        right={latest?.mirroredToWindows ? <span className="tag sage">{pick(locale, '已镜像 Win', 'Win Mirrored', '已鏡像 Win')}</span> : undefined}
      />
      {!loaded ? (
        <div className="skeleton" style={{ height: 40 }} />
      ) : latest ? (
        <div className="small">
          {pick(locale, '最近一次：', 'Latest: ', '最近一次：')}
          <b>{relTime(latest.createdAt) || latest.createdAt}</b> · {fmtBytes(latest.sizeBytes)}
          <div className="tiny faint" style={{ overflowWrap: 'anywhere', marginTop: 2 }}>
            {latest.filename} · {pick(locale, `共 ${list.length} 份快照`, `${list.length} snapshots`, `共 ${list.length} 份快照`)}
          </div>
        </div>
      ) : (
        <p className="small muted">
          {online
            ? pick(locale, '还没有快照，点下方立即创建一份。', 'No snapshots yet — tap below to create one now.', '仲未有快照，撳下面即刻整返份。')
            : pick(locale, '🌿 外出离线中，回家后可查看备份状态。', '🌿 Offline — check backup status once back on home Wi‑Fi.', '🌿 外出離線中，返屋企連 Wi‑Fi 後可睇備份狀態。')}
        </p>
      )}
      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={create} disabled={!online || busy}>
        {busy ? <span className="spinner" /> : '💾'} {pick(locale, '立即热备一次', 'Create Snapshot Now', '即刻熱備一次')}
      </button>
    </div>
  );
}

export default function ToolboxPage() {
  const { gestation, view, locale } = useApp();
  const [adminOpen, setAdminOpen] = useState(() => sessionStorage.getItem('mb.tb.admin') === '1');

  const jump = (id: string) => {
    if (id === 'tb-admin' && !adminOpen) {
      setAdminOpen(true);
      sessionStorage.setItem('mb.tb.admin', '1');
    }
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  return (
    <div className="page">
      <header className="tb-hero">
        <svg className="tb-hero-deco" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill="var(--peach-soft)" />
          <path d="M60 30c-8 14-26 22-26 40 0 12 11 20 26 20s26-8 26-20c0-18-18-26-26-40z" fill="var(--sage)" opacity="0.25" />
        </svg>
        <div className="eyebrow">
          {pick(locale, `百宝箱 · 孕 ${gestation.weeks} 周`, `Toolbox · Week ${gestation.weeks}`, `百寶箱 · 孕 ${gestation.weeks} 週`)}
        </div>
        <h1>
          {view === 'dad'
            ? pick(locale, '准爸爸的工具箱', "Partner's Toolbox", '準爸爸嘅工具箱')
            : pick(locale, '慢慢来的百宝箱', 'Take-It-Slow Toolbox', '慢慢嚟嘅百寶箱')}
        </h1>
        <p>
          {gestation.weeks < 13
            ? pick(
                locale,
                '孕早期只需要留意叶酸和休息，待产包、纪念册都可以慢慢准备；看到吓人的网帖，先丢进谣言粉碎机核验一下 🌿',
                'In the first trimester, focus on folate and rest — hospital bags can wait. See a scary online post? Drop it into the fact-checker first 🌿',
                '孕早期只需要留意葉酸同多啲休息，走佬袋同紀念冊可以慢慢執；見到嚇人嘅網帖，先丟入謠言粉碎機核驗下 🌿',
              )
            : pick(
                locale,
                '循证知识、待产准备和家庭设置都收在这里，需要的时候随手翻一翻。',
                'Evidence-based guides, birth prep, and local home server settings — all tucked neatly here whenever you need them.',
                '循證知識、走佬袋準備同家庭設定都收晒喺度，需要嗰陣隨時打開睇。',
              )}
        </p>
        <div className="hscroll tb-tiles" role="navigation" aria-label={pick(locale, '百宝箱快捷入口', 'Toolbox shortcuts', '百寶箱快捷入口')}>
          {TILES.map((t) => (
            <button key={t.id} className="tb-tile" onClick={() => jump(t.id)}>
              <span className="em">{t.emoji}</span>
              <b>{pick(locale, t.title[0], t.title[1], t.title[2])}</b>
              <span>{pick(locale, t.sub[0], t.sub[1], t.sub[2])}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="page-grid two" style={{ marginTop: 16 }}>
        <div className="col">
          <KnowledgeBase />
          <HospitalBag />
        </div>
        <div className="col">
          <Keepsake />
          <InstallGuide />
          <section className="card tb-anchor" id="tb-admin" aria-labelledby="tb-admin-title">
            <button
              className="tb-collapse-btn"
              aria-expanded={adminOpen}
              aria-controls="tb-admin-body"
              onClick={() => {
                setAdminOpen((o) => {
                  sessionStorage.setItem('mb.tb.admin', o ? '0' : '1');
                  return !o;
                });
              }}
            >
              <span className="card-icon">🧠</span>
              <span className="grow">
                <span className="card-title" id="tb-admin-title" style={{ display: 'block' }}>
                  {pick(locale, 'AI 专精模型矩阵', 'AI Specialized Model Matrix', 'AI 專精模型矩陣')}
                </span>
                <span className="card-sub">
                  {pick(
                    locale,
                    '家庭管理员设置 · 四级智能分级路由、SSE 秒回、本地 OCR 与热备',
                    'Home admin · 4-tier model routing, SSE streaming, local OCR & backups',
                    '家庭管理員設定 · 四級智能分級路由、SSE 即時串流、本地 OCR 同熱備',
                  )}
                </span>
              </span>
              <span className="chev">
                <IconChevron />
              </span>
            </button>
            {adminOpen && (
              <div id="tb-admin-body" className="stack" style={{ marginTop: 12 }}>
                <ModelMatrix />
                <BackupCard />
                <p className="tiny faint">
                  {pick(
                    locale,
                    '所有密钥仅保存在家庭服务器本地（0600 权限），页面永不回显明文。',
                    'All API keys stay strictly on your home server (0600 permissions) and are never echoed back to the browser.',
                    '所有密鑰只會保存喺家庭伺服器本地（0600 權限），頁面永遠唔會回顯明文。',
                  )}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
