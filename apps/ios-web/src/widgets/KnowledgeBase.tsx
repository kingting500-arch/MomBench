import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ClipKnowledgeRequest, EvidenceArticle, FactCheckBadge } from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { Md } from '../lib/md';
import { relTime } from '../lib/ux';
import { CardHead, Empty, Sheet } from '../design-system/components';
import { IconClose, IconSearch, IconSpark } from '../design-system/icons';

export const BADGE_META: Record<FactCheckBadge, { emoji: string; label: string; short: string }> = {
  verified_guideline: { emoji: '✅', label: '权威吻合', short: '靠谱可借鉴' },
  mixed_experience: { emoji: '⚠️', label: '个体差异', short: '因人而异' },
  myth_warning: { emoji: '❌', label: '辟谣避坑', short: '伪科学 / 智商税' },
};

const STAGE_FILTERS = ['全部', '孕早期护航', '产检与排畸', '营养与控糖', '分娩与产后'] as const;
type StageFilter = (typeof STAGE_FILTERS)[number];
type BadgeFilter = 'all' | FactCheckBadge;

function normArticle(raw: unknown): EvidenceArticle | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const a = (r.article ?? r) as Record<string, unknown>;
  if (!a.title && !a.cleanMarkdown && !a.clean_markdown) return null;
  let tags = (a.tags ?? a.tags_json) as unknown;
  if (typeof tags === 'string') {
    try {
      tags = JSON.parse(tags);
    } catch {
      tags = [];
    }
  }
  const badge = String(a.factCheckBadge ?? a.fact_check_badge ?? 'mixed_experience') as FactCheckBadge;
  const pmidRaw = a.pmid;
  const doiRaw = a.doi;
  const evRaw = a.evidenceLevel ?? a.evidence_level;
  const stageRaw = a.gestationStageTag ?? a.gestation_stage_tag;
  return {
    id: String(a.id ?? uuid()),
    sourceUrlOrOrigin: (a.sourceUrlOrOrigin ?? a.source_url_or_origin ?? null) as string | null,
    title: String(a.title ?? '未命名收藏'),
    cleanMarkdown: String(a.cleanMarkdown ?? a.clean_markdown ?? ''),
    tags: Array.isArray(tags) ? (tags as string[]) : [],
    factCheckBadge: BADGE_META[badge] ? badge : 'mixed_experience',
    factCheckSummaryMd: String(a.factCheckSummaryMd ?? a.fact_check_summary_md ?? ''),
    pmid: pmidRaw ? String(pmidRaw).trim() : undefined,
    doi: doiRaw ? String(doiRaw).trim() : undefined,
    evidenceLevel: evRaw ? String(evRaw).trim() : undefined,
    gestationStageTag: stageRaw ? String(stageRaw).trim() : undefined,
    createdAt: String(a.createdAt ?? a.created_at ?? new Date().toISOString()),
  };
}

function mergeArticles(primary: EvidenceArticle[], fallback: EvidenceArticle[]): EvidenceArticle[] {
  const byId = new Map<string, EvidenceArticle>();
  for (const a of primary) byId.set(a.id, a);
  for (const a of fallback) {
    if (!byId.has(a.id)) byId.set(a.id, a);
  }
  return [...byId.values()];
}

export function BadgePill({ badge }: { badge: FactCheckBadge }) {
  const m = BADGE_META[badge];
  return (
    <span className={`tb-badge ${badge}`}>
      {m.emoji} {m.label}
    </span>
  );
}

const SAMPLE_MYTHS = ['孕妇不能吃螃蟹，吃了会流产', '怀孕了不能碰猫，必须送走', '多喝骨头汤补钙，宝宝骨头长得好', '孕早期吃燕窝宝宝皮肤白'];

export function KnowledgeBase() {
  const { online, toast, lastEvent } = useApp();
  const [articles, setArticles] = useState<EvidenceArticle[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<EvidenceArticle | null>(null);
  const [stage, setStage] = useState<StageFilter>('全部');
  const [filter, setFilter] = useState<BadgeFilter>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<EvidenceArticle | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<unknown>('/api/knowledge', 8000);
      const list = Array.isArray(res) ? res : ((res as Record<string, unknown>)?.articles ?? (res as Record<string, unknown>)?.items);
      if (Array.isArray(list)) {
        const arts = list.map(normArticle).filter(Boolean) as EvidenceArticle[];
        setArticles(arts);
        void kvSet('knowledge.articles', arts);
      }
    } catch {
      const [cached, bundled] = await Promise.all([
        kvGet<EvidenceArticle[]>('knowledge.articles').catch(() => undefined),
        import('../offline/bundledFoods')
          .then((m) => m.loadBundledArticles())
          .catch(() => [] as EvidenceArticle[]),
      ]);
      const cachedNorm = Array.isArray(cached) ? (cached.map(normArticle).filter(Boolean) as EvidenceArticle[]) : [];
      const merged = mergeArticles(cachedNorm, bundled);
      if (merged.length) setArticles(merged);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (lastEvent?.entityType === 'evidence_article') void load();
  }, [lastEvent, load]);

  const submit = async () => {
    const text = input.trim();
    if (!text) return;
    setBusy(true);
    setResult(null);
    const isUrl = /^https?:\/\/\S+$/i.test(text) || (/^https?:\/\//i.test(text) && text.length < 400 && !text.includes('\n'));
    const urlMatch = text.match(/https?:\/\/[^\s，。]+/i);
    const body: ClipKnowledgeRequest & Record<string, unknown> = isUrl
      ? { url: urlMatch?.[0] ?? text }
      : { rawText: text, url: urlMatch?.[0], title: text.split('\n')[0]!.slice(0, 40) };
    try {
      const res = await sendOrQueue<unknown>('POST', '/api/knowledge/clip', body, '谣言粉碎机核验');
      if (res.queued) {
        toast('🌿 已存入离线收件箱，回家连上 Wi-Fi 自动核验');
        setInput('');
      } else {
        const art = normArticle(res.data);
        if (art) {
          setResult(art);
          setArticles((list) => [art, ...list.filter((x) => x.id !== art.id)]);
          setInput('');
        } else toast('核验完成，已收进知识库');
      }
    } catch (e) {
      toast(`核验暂时没成功：${(e as Error).message || '请稍后再试'}`);
    } finally {
      setBusy(false);
    }
  };

  const stageCounts = useMemo(() => {
    const c: Record<StageFilter, number> = {
      全部: articles.length,
      孕早期护航: 0,
      产检与排畸: 0,
      营养与控糖: 0,
      分娩与产后: 0,
    };
    for (const a of articles) {
      const s = a.gestationStageTag as StageFilter | undefined;
      if (s && s in c && s !== '全部') c[s] += 1;
    }
    return c;
  }, [articles]);

  const stageFiltered = useMemo(() => {
    if (stage === '全部') return articles;
    return articles.filter((a) => a.gestationStageTag === stage || a.tags.some((t) => t.replace(/^#/, '') === stage));
  }, [articles, stage]);

  const counts = useMemo(() => {
    const c: Record<BadgeFilter, number> = { all: stageFiltered.length, verified_guideline: 0, mixed_experience: 0, myth_warning: 0 };
    stageFiltered.forEach((a) => (c[a.factCheckBadge] += 1));
    return c;
  }, [stageFiltered]);

  const visible = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return stageFiltered.filter(
      (a) =>
        (filter === 'all' || a.factCheckBadge === filter) &&
        (!qq ||
          a.title.toLowerCase().includes(qq) ||
          (a.pmid && a.pmid.toLowerCase().includes(qq)) ||
          (a.gestationStageTag && a.gestationStageTag.toLowerCase().includes(qq)) ||
          a.tags.some((t) => t.toLowerCase().includes(qq)) ||
          a.factCheckSummaryMd.toLowerCase().includes(qq) ||
          a.cleanMarkdown.toLowerCase().includes(qq)),
    );
  }, [stageFiltered, filter, q]);

  const pubmedCount = useMemo(() => articles.filter((a) => Boolean(a.pmid)).length, [articles]);

  return (
    <section className="card tb-anchor" id="tb-knowledge" aria-labelledby="tb-knowledge-title">
      <CardHead
        icon="🔍"
        title={<span id="tb-knowledge-title">谣言粉碎机 · PubMed 循证百科</span>}
        sub="粘贴小红书 / 公众号的文字或链接，对照中华医学会 · ACOG · PubMed 权威指南核验"
      />

      <div className="stack-sm">
        <textarea
          className="textarea"
          placeholder={'例如：「孕妇不能吃螃蟹，吃了会流产」\n或粘贴一条 https:// 文章链接'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="粘贴要核验的文字或链接"
          rows={3}
        />
        <div className="hscroll" aria-label="常见说法示例">
          {SAMPLE_MYTHS.map((s) => (
            <button key={s} className="chip" onClick={() => setInput(s)}>
              {s}
            </button>
          ))}
        </div>
        <button className="btn block" onClick={submit} disabled={busy || !input.trim()}>
          {busy ? <span className="spinner" /> : <IconSpark width={20} height={20} />}
          {busy ? '正在对照权威指南…' : online ? '帮我核验一下' : '先存下，回家自动核验'}
        </button>
      </div>

      {result && (
        <div className={`tb-verdict ${result.factCheckBadge}`} style={{ marginTop: 14 }} role="status">
          <div className="row between wrap">
            <BadgePill badge={result.factCheckBadge} />
            <span className="tiny muted">已收进知识库</span>
          </div>
          <div className="card-title" style={{ marginTop: 10 }}>
            {result.title}
          </div>
          <Md text={result.factCheckSummaryMd} className="small" />
          <button className="link-btn" onClick={() => setOpen(result)}>
            查看完整核验 →
          </button>
        </div>
      )}

      <div className="divider" style={{ margin: '16px 0 12px' }} />

      <div className="row between wrap" style={{ marginBottom: 10, gap: 8 }}>
        <div className="strong">循证百科与收藏</div>
        <span className="tb-count-pill" aria-label="权威循证文章总数">
          📚 {articles.length >= 30 ? `${articles.length} 篇权威循证文章` : `${articles.length} 篇`}
          {pubmedCount > 0 ? ` · 含 ${pubmedCount} 篇 PubMed` : ''}
        </span>
      </div>

      <div className="search" style={{ marginBottom: 10 }}>
        <span className="search-icon">
          <IconSearch />
        </span>
        <input
          className="input"
          style={{ minHeight: 48, paddingRight: q ? 58 : 16, fontSize: 16, borderRadius: 16 }}
          placeholder="搜标题、阶段、PMID 或标签：#孕早期 #OGTT…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="搜索知识库"
        />
        {q && (
          <button
            className="search-cam"
            style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
            onClick={() => setQ('')}
            aria-label="清空知识库搜索"
          >
            <IconClose />
          </button>
        )}
      </div>

      <div className="hscroll" role="group" aria-label="孕期阶段筛选" style={{ marginBottom: 4 }}>
        {STAGE_FILTERS.map((s) => (
          <button key={s} className="chip sage" aria-pressed={stage === s} onClick={() => setStage(s)}>
            {s}
            {stageCounts[s] > 0 ? ` · ${stageCounts[s]}` : ''}
          </button>
        ))}
      </div>

      <div className="hscroll" role="group" aria-label="核验结论筛选" style={{ marginBottom: 6 }}>
        {(['all', 'verified_guideline', 'mixed_experience', 'myth_warning'] as BadgeFilter[]).map((b) => (
          <button
            key={b}
            className={`chip ${b === 'verified_guideline' ? 'sage' : b === 'mixed_experience' ? 'amber' : b === 'myth_warning' ? 'coral' : ''}`}
            aria-pressed={filter === b}
            onClick={() => setFilter(b)}
          >
            {b === 'all' ? '全部结论' : `${BADGE_META[b].emoji} ${BADGE_META[b].label}`} · {counts[b]}
          </button>
        ))}
      </div>

      {!loaded ? (
        <div className="stack-sm" style={{ marginTop: 8 }}>
          <div className="skeleton" style={{ height: 56 }} />
          <div className="skeleton" style={{ height: 56 }} />
        </div>
      ) : visible.length === 0 ? (
        <Empty emoji="📚">
          {articles.length === 0
            ? online
              ? '还没有收藏，粘贴一条网帖试试吧'
              : '外出离线中，回家连上 Wi-Fi 就能看到全部收藏'
            : '没有符合条件的文章'}
        </Empty>
      ) : (
        <div className="list">
          {visible.map((a) => (
            <button key={a.id} className="tb-article" onClick={() => setOpen(a)}>
              <span className="tb-article-dot">{BADGE_META[a.factCheckBadge].emoji}</span>
              <span className="grow">
                <span className="tb-article-title">{a.title}</span>
                <span className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                  <span className={`tag ${a.factCheckBadge === 'verified_guideline' ? 'sage' : a.factCheckBadge === 'myth_warning' ? 'coral' : 'amber'}`}>
                    {BADGE_META[a.factCheckBadge].label}
                  </span>
                  {a.gestationStageTag && <span className="tag peach">{a.gestationStageTag}</span>}
                  {a.pmid && <span className="tb-pmid">📚 PubMed PMID: {a.pmid}</span>}
                  {a.tags.slice(0, 2).map((t) => (
                    <span key={t} className="tag">
                      {t.startsWith('#') ? t : `#${t}`}
                    </span>
                  ))}
                  <span className="tiny faint">{relTime(a.createdAt)}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.title} icon={open ? BADGE_META[open.factCheckBadge].emoji : undefined}>
        {open && (
          <div className="stack">
            <div className={`tb-verdict ${open.factCheckBadge}`}>
              <div className="row wrap between" style={{ gap: 8 }}>
                <BadgePill badge={open.factCheckBadge} />
                {open.gestationStageTag && <span className="tag peach">{open.gestationStageTag}</span>}
              </div>
              <div className="eyebrow" style={{ marginTop: 12 }}>
                循证核验摘要
              </div>
              <Md text={open.factCheckSummaryMd || '暂无核验摘要'} />
            </div>

            {(open.pmid || open.evidenceLevel || open.doi) && (
              <div className="row wrap" style={{ gap: 8 }}>
                {open.pmid && (
                  <a
                    className="tb-pmid"
                    href={`https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(open.pmid)}/`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    📚 PubMed PMID: {open.pmid} ↗
                  </a>
                )}
                {open.evidenceLevel && <span className="tag">{open.evidenceLevel}</span>}
                {open.doi && <span className="tag">DOI: {open.doi}</span>}
              </div>
            )}

            {open.tags.length > 0 && (
              <div className="row wrap" style={{ gap: 6 }}>
                {open.tags.map((t) => (
                  <span key={t} className="tag peach">
                    {t.startsWith('#') ? t : `#${t}`}
                  </span>
                ))}
              </div>
            )}
            {open.sourceUrlOrOrigin && (
              <div className="tb-source">
                来源：
                {/^https?:\/\//.test(open.sourceUrlOrOrigin) ? (
                  <a href={open.sourceUrlOrOrigin} target="_blank" rel="noreferrer noopener">
                    {open.sourceUrlOrOrigin}
                  </a>
                ) : (
                  open.sourceUrlOrOrigin
                )}
              </div>
            )}
            <div className="card sunk">
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                本地防死链正文快照
              </div>
              <Md text={open.cleanMarkdown || '（正文为空）'} />
            </div>
            <p className="tiny faint">核验结果仅供参考，不替代产检医生的当面诊断。</p>
          </div>
        )}
      </Sheet>
    </section>
  );
}
