import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ClipKnowledgeRequest, EvidenceArticle, FactCheckBadge } from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { pick, type Locale } from '../i18n';
import { localizeArticle } from '../i18n/contentPack';
import { Md } from '../lib/md';
import { relTime } from '../lib/ux';
import { CardHead, Empty, Sheet } from '../design-system/components';
import { IconClose, IconSearch, IconSpark } from '../design-system/icons';

export const BADGE_META: Record<FactCheckBadge, { emoji: string; label: string; short: string }> = {
  verified_guideline: { emoji: '✅', label: '权威吻合', short: '靠谱可借鉴' },
  mixed_experience: { emoji: '⚠️', label: '个体差异', short: '因人而异' },
  myth_warning: { emoji: '❌', label: '辟谣避坑', short: '伪科学 / 智商税' },
};

const BADGE_LABELS: Record<FactCheckBadge, [string, string, string]> = {
  verified_guideline: ['权威吻合', 'Guideline-Backed', '權威吻合'],
  mixed_experience: ['个体差异', 'Varies by Person', '因人而異'],
  myth_warning: ['辟谣避坑', 'Myth Warning', '闢謠避坑'],
};

function badgeLabel(locale: Locale, badge: FactCheckBadge): string {
  const t = BADGE_LABELS[badge];
  return pick(locale, t[0], t[1], t[2]);
}

const STAGE_FILTERS = ['全部', '孕早期护航', '产检与排畸', '营养与控糖', '分娩与产后'] as const;
type StageFilter = (typeof STAGE_FILTERS)[number];
type BadgeFilter = 'all' | FactCheckBadge;

const STAGE_LABELS: Record<StageFilter, [string, string, string]> = {
  全部: ['全部', 'All', '全部'],
  孕早期护航: ['孕早期护航', 'First Trimester', '孕早期護航'],
  产检与排畸: ['产检与排畸', 'Checkups & Scans', '產檢與照結構'],
  营养与控糖: ['营养与控糖', 'Nutrition & GDM', '營養與控糖'],
  分娩与产后: ['分娩与产后', 'Birth & Postpartum', '分娩與產後'],
};

function stageLabel(locale: Locale, s: string): string {
  const t = STAGE_LABELS[s as StageFilter];
  return t ? pick(locale, t[0], t[1], t[2]) : s;
}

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
    title: String(a.title ?? ''),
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
  const { locale } = useApp();
  const m = BADGE_META[badge];
  return (
    <span className={`tb-badge ${badge}`}>
      {m.emoji} {badgeLabel(locale, badge)}
    </span>
  );
}

const SAMPLE_MYTHS: Record<Locale, string[]> = {
  'zh-CN': ['孕妇不能吃螃蟹，吃了会流产', '怀孕了不能碰猫，必须送走', '多喝骨头汤补钙，宝宝骨头长得好', '孕早期吃燕窝宝宝皮肤白'],
  en: [
    'Eating crab during pregnancy causes miscarriage',
    'Pregnant women must rehome their pet cat',
    'Bone broth is the best way to get calcium for baby',
    "Eating bird's nest makes baby's skin fairer",
  ],
  'zh-HK': ['大肚婆唔可以食蟹，食咗會小產', '有咗 BB 唔可以掂貓，一定要送走', '多飲豬骨湯補鈣，BB 骨骼生得好', '孕早期食燕窩 BB 皮膚會白啲'],
};

export function KnowledgeBase() {
  const { online, toast, lastEvent, locale, contentPack } = useApp();
  const [articles, setArticles] = useState<EvidenceArticle[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<EvidenceArticle | null>(null);
  const [stage, setStage] = useState<StageFilter>('全部');
  const [filter, setFilter] = useState<BadgeFilter>('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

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
      const res = await sendOrQueue<unknown>(
        'POST',
        '/api/knowledge/clip',
        body,
        pick(locale, '谣言粉碎机核验', 'Fact-check verification', '謠言粉碎機核驗'),
      );
      if (res.queued) {
        toast(
          pick(
            locale,
            '🌿 已存入离线收件箱，回家连上 Wi-Fi 自动核验',
            '🌿 Saved to offline inbox — will auto-verify on home Wi-Fi',
            '🌿 已存入離線收件箱，返屋企連上 Wi-Fi 自動核驗',
          ),
        );
        setInput('');
      } else {
        const art = normArticle(res.data);
        if (art) {
          setResult(art);
          setArticles((list) => [art, ...list.filter((x) => x.id !== art.id)]);
          setInput('');
        } else {
          toast(pick(locale, '核验完成，已收进知识库', 'Verified and saved to Knowledge Base', '核驗完成，已收進知識庫'));
        }
      }
    } catch (e) {
      toast(
        pick(
          locale,
          `核验暂时没成功：${(e as Error).message || '请稍后再试'}`,
          `Verification failed: ${(e as Error).message || 'Please try again later'}`,
          `核驗暫時未能成功：${(e as Error).message || '請稍後再試'}`,
        ),
      );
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
    const filtered =
      stage === '全部'
        ? articles
        : articles.filter((a) => a.gestationStageTag === stage || a.tags.some((t) => t.replace(/^#/, '') === stage));
    return filtered.map((a) => localizeArticle(a, contentPack));
  }, [articles, stage, contentPack]);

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
          (a.gestationStageTag &&
            (a.gestationStageTag.toLowerCase().includes(qq) || stageLabel(locale, a.gestationStageTag).toLowerCase().includes(qq))) ||
          a.tags.some((t) => t.toLowerCase().includes(qq)) ||
          a.factCheckSummaryMd.toLowerCase().includes(qq) ||
          a.cleanMarkdown.toLowerCase().includes(qq)),
    );
  }, [stageFiltered, filter, q, locale]);

  const resultView = useMemo(() => (result ? localizeArticle(result, contentPack) : null), [result, contentPack]);
  const open = useMemo(() => {
    if (!openId) return null;
    const raw = articles.find((x) => x.id === openId) ?? (result?.id === openId ? result : null);
    return raw ? localizeArticle(raw, contentPack) : null;
  }, [openId, articles, result, contentPack]);

  const pubmedCount = useMemo(() => articles.filter((a) => Boolean(a.pmid)).length, [articles]);
  const untitled = pick(locale, '未命名收藏', 'Untitled Clip', '未命名收藏');
  const sampleMyths = SAMPLE_MYTHS[locale];

  return (
    <section className="card tb-anchor" id="tb-knowledge" aria-labelledby="tb-knowledge-title">
      <CardHead
        icon="🔍"
        title={
          <span id="tb-knowledge-title">
            {pick(locale, '谣言粉碎机 · PubMed 循证百科', 'Fact-Checker · PubMed Evidence Library', '謠言粉碎機 · PubMed 循證百科')}
          </span>
        }
        sub={pick(
          locale,
          '粘贴小红书 / 公众号的文字或链接，对照中华医学会 · ACOG · PubMed 权威指南核验',
          'Paste any social post, claim, or URL to verify against ACOG, WHO & PubMed clinical guidelines',
          '貼上社交帖文、長輩說法或連結，對照 ACOG · WHO · PubMed 權威指南即時核驗',
        )}
      />

      <div className="stack-sm">
        <textarea
          className="textarea"
          placeholder={pick(
            locale,
            '例如：「孕妇不能吃螃蟹，吃了会流产」\n或粘贴一条 https:// 文章链接',
            'e.g. "Eating crab during pregnancy causes miscarriage"\nor paste an https:// article link',
            '例如：「大肚婆唔可以食蟹，食咗會小產」\n或者貼上一條 https:// 文章連結',
          )}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label={pick(locale, '粘贴要核验的文字或链接', 'Paste text or link to fact-check', '貼上要核驗嘅文字或連結')}
          rows={3}
        />
        <div className="hscroll" aria-label={pick(locale, '常见说法示例', 'Common pregnancy myths', '常見說法例子')}>
          {sampleMyths.map((s) => (
            <button key={s} className="chip" onClick={() => setInput(s)}>
              {s}
            </button>
          ))}
        </div>
        <button className="btn block" onClick={submit} disabled={busy || !input.trim()}>
          {busy ? <span className="spinner" /> : <IconSpark width={20} height={20} />}
          {busy
            ? pick(locale, '正在对照权威指南…', 'Checking clinical guidelines…', '正在對照權威指南⋯')
            : online
              ? pick(locale, '帮我核验一下', 'Fact-Check This', '幫我核驗一下')
              : pick(locale, '先存下，回家自动核验', 'Save to Verify on Home Wi-Fi', '先存低，返屋企自動核驗')}
        </button>
      </div>

      {resultView && (
        <div className={`tb-verdict ${resultView.factCheckBadge}`} style={{ marginTop: 14 }} role="status">
          <div className="row between wrap">
            <BadgePill badge={resultView.factCheckBadge} />
            <span className="tiny muted">{pick(locale, '已收进知识库', 'Saved to library', '已收進知識庫')}</span>
          </div>
          <div className="card-title" style={{ marginTop: 10 }}>
            {resultView.title || untitled}
          </div>
          <Md text={resultView.factCheckSummaryMd} className="small" />
          <button className="link-btn" onClick={() => setOpenId(resultView.id)}>
            {pick(locale, '查看完整核验 →', 'View full fact-check →', '查看完整核驗 →')}
          </button>
        </div>
      )}

      <div className="divider" style={{ margin: '16px 0 12px' }} />

      <div className="row between wrap" style={{ marginBottom: 10, gap: 8 }}>
        <div className="strong">{pick(locale, '循证百科与收藏', 'Evidence Library & Clips', '循證百科與收藏')}</div>
        <span className="tb-count-pill" aria-label={pick(locale, '权威循证文章总数', 'Total evidence-based articles', '權威循證文章總數')}>
          📚{' '}
          {pick(
            locale,
            articles.length >= 30 ? `${articles.length} 篇权威循证文章` : `${articles.length} 篇`,
            articles.length >= 30 ? `${articles.length} Evidence Articles` : `${articles.length} Articles`,
            articles.length >= 30 ? `${articles.length} 篇權威循證文章` : `${articles.length} 篇`,
          )}
          {pubmedCount > 0
            ? pick(locale, ` · 含 ${pubmedCount} 篇 PubMed`, ` · ${pubmedCount} PubMed`, ` · 含 ${pubmedCount} 篇 PubMed`)
            : ''}
        </span>
      </div>

      <div className="search" style={{ marginBottom: 10 }}>
        <span className="search-icon">
          <IconSearch />
        </span>
        <input
          className="input"
          style={{ minHeight: 48, paddingRight: q ? 58 : 16, fontSize: 16, borderRadius: 16 }}
          placeholder={pick(
            locale,
            '搜标题、阶段、PMID 或标签：#孕早期 #OGTT…',
            'Search titles, stages, PMID, or tags: #OGTT…',
            '搜尋標題、階段、PMID 或標籤：#孕早期 #OGTT⋯',
          )}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label={pick(locale, '搜索知识库', 'Search knowledge base', '搜尋知識庫')}
        />
        {q && (
          <button
            className="search-cam"
            style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
            onClick={() => setQ('')}
            aria-label={pick(locale, '清空知识库搜索', 'Clear search', '清除搜尋')}
          >
            <IconClose />
          </button>
        )}
      </div>

      <div className="hscroll" role="group" aria-label={pick(locale, '孕期阶段筛选', 'Filter by pregnancy stage', '按孕期階段篩選')} style={{ marginBottom: 4 }}>
        {STAGE_FILTERS.map((s) => (
          <button key={s} className="chip sage" aria-pressed={stage === s} onClick={() => setStage(s)}>
            {stageLabel(locale, s)}
            {stageCounts[s] > 0 ? ` · ${stageCounts[s]}` : ''}
          </button>
        ))}
      </div>

      <div className="hscroll" role="group" aria-label={pick(locale, '核验结论筛选', 'Filter by verdict', '按核驗結論篩選')} style={{ marginBottom: 6 }}>
        {(['all', 'verified_guideline', 'mixed_experience', 'myth_warning'] as BadgeFilter[]).map((b) => (
          <button
            key={b}
            className={`chip ${b === 'verified_guideline' ? 'sage' : b === 'mixed_experience' ? 'amber' : b === 'myth_warning' ? 'coral' : ''}`}
            aria-pressed={filter === b}
            onClick={() => setFilter(b)}
          >
            {b === 'all' ? pick(locale, '全部结论', 'All Verdicts', '全部結論') : `${BADGE_META[b].emoji} ${badgeLabel(locale, b)}`} · {counts[b]}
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
              ? pick(locale, '还没有收藏，粘贴一条网帖试试吧', 'No saved articles yet — paste a claim or link above to try', '仲未有收藏，貼一條網帖試下啦')
              : pick(
                  locale,
                  '外出离线中，回家连上 Wi-Fi 就能看到全部收藏',
                  'Offline right now — connect to home Wi-Fi to load your full library',
                  '外出離線中，返屋企連上 Wi-Fi 就可以睇到全部收藏',
                )
            : pick(locale, '没有符合条件的文章', 'No matching articles found', '搵唔到符合條件嘅文章')}
        </Empty>
      ) : (
        <div className="list">
          {visible.map((a) => (
            <button key={a.id} className="tb-article" onClick={() => setOpenId(a.id)}>
              <span className="tb-article-dot">{BADGE_META[a.factCheckBadge].emoji}</span>
              <span className="grow">
                <span className="tb-article-title">{a.title || untitled}</span>
                <span className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                  <span className={`tag ${a.factCheckBadge === 'verified_guideline' ? 'sage' : a.factCheckBadge === 'myth_warning' ? 'coral' : 'amber'}`}>
                    {badgeLabel(locale, a.factCheckBadge)}
                  </span>
                  {a.gestationStageTag && <span className="tag peach">{stageLabel(locale, a.gestationStageTag)}</span>}
                  {a.pmid && <span className="tb-pmid">📚 PubMed PMID: {a.pmid}</span>}
                  {a.tags.slice(0, 2).map((t) => (
                    <span key={t} className="tag">
                      {t.startsWith('#') ? t : `#${t}`}
                    </span>
                  ))}
                  <span className="tiny faint">{relTime(a.createdAt, locale)}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open ? open.title || untitled : undefined} icon={open ? BADGE_META[open.factCheckBadge].emoji : undefined}>
        {open && (
          <div className="stack">
            <div className={`tb-verdict ${open.factCheckBadge}`}>
              <div className="row wrap between" style={{ gap: 8 }}>
                <BadgePill badge={open.factCheckBadge} />
                {open.gestationStageTag && <span className="tag peach">{stageLabel(locale, open.gestationStageTag)}</span>}
              </div>
              <div className="eyebrow" style={{ marginTop: 12 }}>
                {pick(locale, '循证核验摘要', 'Evidence Fact-Check Summary', '循證核驗摘要')}
              </div>
              <Md text={open.factCheckSummaryMd || pick(locale, '暂无核验摘要', 'No fact-check summary yet', '暫無核驗摘要')} />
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
                {pick(locale, '来源：', 'Source: ', '來源：')}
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
                {pick(locale, '本地防死链正文快照', 'Local Offline Snapshot', '本地防死鏈正文快照')}
              </div>
              <Md text={open.cleanMarkdown || pick(locale, '（正文为空）', '(No body content)', '（正文為空）')} />
            </div>
            <p className="tiny faint">
              {pick(
                locale,
                '核验结果仅供参考，不替代产检医生的当面诊断。',
                'For reference only — does not replace in-person advice from your OB-GYN.',
                '核驗結果僅供參考，唔能夠取代產檢醫生嘅當面診斷。',
              )}
            </p>
          </div>
        )}
      </Sheet>
    </section>
  );
}
