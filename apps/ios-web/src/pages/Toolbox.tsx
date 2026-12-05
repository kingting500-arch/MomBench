import { useCallback, useEffect, useState } from 'react';
import type { BackupSnapshotInfo } from '@mombench/shared-contract';
import { api } from '../api/client';
import { useApp } from '../state/store';
import { relTime } from '../lib/ux';
import { CardHead } from '../design-system/components';
import { IconChevron } from '../design-system/icons';
import { KnowledgeBase } from '../widgets/KnowledgeBase';
import { HospitalBag } from '../widgets/HospitalBag';
import { Keepsake } from '../widgets/Keepsake';
import { InstallGuide } from '../widgets/InstallGuide';
import { ModelMatrix } from '../widgets/ModelMatrix';
import './toolbox.css';

const TILES: Array<{ id: string; emoji: string; title: string; sub: string }> = [
  { id: 'tb-knowledge', emoji: '🔍', title: '谣言粉碎机', sub: '网帖一贴就核验' },
  { id: 'tb-bag', emoji: '👜', title: '待产包', sub: '三袋 + 存放位置' },
  { id: 'tb-keepsake', emoji: '📖', title: '时光纪念册', sub: '打印 / 存 PDF' },
  { id: 'tb-install', emoji: '📲', title: '安装到主屏幕', sub: '证书 · 日历订阅' },
  { id: 'tb-admin', emoji: '🧠', title: 'AI 模型矩阵', sub: '家庭管理员设置' },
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
  const { online, toast } = useApp();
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
      toast('💾 已完成一次一致性热备');
    } catch (e) {
      toast(`备份没有成功：${(e as Error).message || '请稍后再试'}`);
    } finally {
      setBusy(false);
    }
  };

  const latest = list[0];
  return (
    <div className="card sunk">
      <CardHead
        icon="💾"
        title="家庭数据热备"
        sub="SQLite VACUUM INTO 原子快照 · 每日 03:30 自动 · 保留 30 天"
        right={latest?.mirroredToWindows ? <span className="tag sage">已镜像 Win</span> : undefined}
      />
      {!loaded ? (
        <div className="skeleton" style={{ height: 40 }} />
      ) : latest ? (
        <div className="small">
          最近一次：<b>{relTime(latest.createdAt) || latest.createdAt}</b> · {fmtBytes(latest.sizeBytes)}
          <div className="tiny faint" style={{ overflowWrap: 'anywhere', marginTop: 2 }}>
            {latest.filename} · 共 {list.length} 份快照
          </div>
        </div>
      ) : (
        <p className="small muted">{online ? '还没有快照，点下方立即创建一份。' : '🌿 外出离线中，回家后可查看备份状态。'}</p>
      )}
      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={create} disabled={!online || busy}>
        {busy ? <span className="spinner" /> : '💾'} 立即热备一次
      </button>
    </div>
  );
}

export default function ToolboxPage() {
  const { gestation, view } = useApp();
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
        <div className="eyebrow">百宝箱 · 孕 {gestation.weeks} 周</div>
        <h1>{view === 'dad' ? '准爸爸的工具箱' : '慢慢来的百宝箱'}</h1>
        <p>
          {gestation.weeks < 13
            ? '孕早期只需要留意叶酸和休息，待产包、纪念册都可以慢慢准备；看到吓人的网帖，先丢进谣言粉碎机核验一下 🌿'
            : '循证知识、待产准备和家庭设置都收在这里，需要的时候随手翻一翻。'}
        </p>
        <div className="hscroll tb-tiles" role="navigation" aria-label="百宝箱快捷入口">
          {TILES.map((t) => (
            <button key={t.id} className="tb-tile" onClick={() => jump(t.id)}>
              <span className="em">{t.emoji}</span>
              <b>{t.title}</b>
              <span>{t.sub}</span>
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
                  AI 专精模型矩阵
                </span>
                <span className="card-sub">家庭管理员设置 · 四级智能分级路由、SSE 秒回、本地 OCR 与热备</span>
              </span>
              <span className="chev">
                <IconChevron />
              </span>
            </button>
            {adminOpen && (
              <div id="tb-admin-body" className="stack" style={{ marginTop: 12 }}>
                <ModelMatrix />
                <BackupCard />
                <p className="tiny faint">所有密钥仅保存在家庭服务器本地（0600 权限），页面永不回显明文。</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
