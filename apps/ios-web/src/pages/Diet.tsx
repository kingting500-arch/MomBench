import { useEffect, useMemo, useState } from 'react';
import type { FoodSafetyItem, MedSkincareItem, MedSkincareKind, ScanType, TrafficLightLevel } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { ensureFoods, foodsCount, foodsSource, onFoodsChanged, searchFoods } from '../offline/foodSearch';
import { ensureMeds, medsCount, medsSource, onMedsChanged, searchMeds } from '../offline/medSearch';
import { SectionHead, Empty } from '../design-system/components';
import { IconCamera, IconSearch, IconClose } from '../design-system/icons';
import { FoodDetailSheet, FoodRow } from '../widgets/FoodDetail';
import { MedDetailSheet, MedRow } from '../widgets/MedDetail';
import { ScannerSheet } from '../widgets/Scanner';
import { NourishPanel } from '../widgets/NourishPanel';
import { RecipeStudio } from '../widgets/RecipeStudio';

type LookupMode = 'food' | 'med';

const CATS = ['全部', '饮品奶茶', '水产海鲜', '时令水果', '肉禽蛋', '蔬菜菌菇', '主食杂粮', '零食调料', '中药滋补'];
const LEVELS: Array<{ v: TrafficLightLevel | 'all'; label: string; cls: string }> = [
  { v: 'all', label: '全部', cls: '' },
  { v: 'green', label: '🟢 安心吃', cls: 'sage' },
  { v: 'yellow', label: '🟡 适量吃', cls: 'amber' },
  { v: 'red', label: '🔴 严禁吃', cls: 'coral' },
];
const HOT = ['三文鱼', '螃蟹', '奶茶', '咖啡', '西瓜', '溏心蛋', '榴莲', '火锅', '小龙虾', '荔枝', '酸奶', '羊肉'];

const MED_KINDS: Array<{ v: MedSkincareKind | 'all'; label: string }> = [
  { v: 'all', label: '全部' },
  { v: 'medication', label: '💊 孕期用药' },
  { v: 'skincare', label: '🧴 护肤美妆' },
];
const MED_ONLY_CATS = ['退烧镇痛', '感冒止咳', '抗感染抗生素', '胃肠止吐通便', '过敏外用药', '孕期补充剂'];
const SKINCARE_ONLY_CATS = ['护肤保湿清洁', '功效抗老祛痘', '彩妆防晒美发'];
const MED_LEVELS: Array<{ v: TrafficLightLevel | 'all'; label: string; cls: string }> = [
  { v: 'all', label: '全部', cls: '' },
  { v: 'green', label: '🟢 安心用', cls: 'sage' },
  { v: 'yellow', label: '🟡 谨慎用', cls: 'amber' },
  { v: 'red', label: '🔴 禁用', cls: 'coral' },
];
const MED_HOT = ['对乙酰氨基酚', '布洛芬', '视黄醇/A醇', '水杨酸', '烟酰胺', '乳果糖', '头孢', '防晒霜'];

export default function DietPage() {
  const { online } = useApp();
  const [mode, setMode] = useState<LookupMode>('food');

  // Food state
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('全部');
  const [level, setLevel] = useState<TrafficLightLevel | 'all'>('all');
  const [limit, setLimit] = useState(40);
  const [ver, setVer] = useState(0);
  const [open, setOpen] = useState<FoodSafetyItem | null>(null);
  const [scan, setScan] = useState<ScanType | null>(null);

  // Med & skincare state
  const [medQ, setMedQ] = useState('');
  const [medKind, setMedKind] = useState<MedSkincareKind | 'all'>('all');
  const [medCat, setMedCat] = useState('全部');
  const [medLevel, setMedLevel] = useState<TrafficLightLevel | 'all'>('all');
  const [medLimit, setMedLimit] = useState(40);
  const [medVer, setMedVer] = useState(0);
  const [openMed, setOpenMed] = useState<MedSkincareItem | null>(null);

  useEffect(() => {
    void ensureFoods();
    void ensureMeds();
    const offFood = onFoodsChanged(() => setVer((v) => v + 1));
    const offMed = onMedsChanged(() => setMedVer((v) => v + 1));
    return () => {
      offFood();
      offMed();
    };
  }, []);

  // Food computed
  const { results, totalMatches } = useMemo(() => searchFoods({ q, category: cat, level, limit }), [q, cat, level, limit, ver]);
  const filtering = cat !== '全部' || level !== 'all';
  const searching = !!q.trim();
  const resetFilters = () => {
    setCat('全部');
    setLevel('all');
    setLimit(40);
  };
  const total = foodsCount();
  const src = foodsSource();

  // Med computed
  const medCats = useMemo(() => {
    if (medKind === 'medication') return ['全部', ...MED_ONLY_CATS];
    if (medKind === 'skincare') return ['全部', ...SKINCARE_ONLY_CATS];
    return ['全部', ...MED_ONLY_CATS, ...SKINCARE_ONLY_CATS];
  }, [medKind]);

  const { results: medResults, totalMatches: medTotalMatches } = useMemo(
    () => searchMeds({ q: medQ, kind: medKind, category: medCat, level: medLevel, limit: medLimit }),
    [medQ, medKind, medCat, medLevel, medLimit, medVer],
  );
  const medFiltering = medKind !== 'all' || medCat !== '全部' || medLevel !== 'all';
  const medSearching = !!medQ.trim();
  const resetMedFilters = () => {
    setMedKind('all');
    setMedCat('全部');
    setMedLevel('all');
    setMedLimit(40);
  };
  const medTotal = medsCount();
  const medSrc = medsSource();

  return (
    <div className="page">
      <div className="page-grid two">
        <div className="col">
          <div className="capsule diet-mode-capsule" data-side={mode} role="group" aria-label="切换饮食查询或用药护肤查询">
            <span className="capsule-thumb" />
            <button type="button" aria-pressed={mode === 'food'} onClick={() => setMode('food')}>
              🍽️ 饮食能不能吃
            </button>
            <button type="button" aria-pressed={mode === 'med'} onClick={() => setMode('med')}>
              💊 用药 / 护肤能不能用
            </button>
          </div>

          {mode === 'food' ? (
            <>
              <section className="diet-hero">
                <div className="eyebrow">孕期能不能吃 · 离线秒查</div>
                <h1 className="diet-title">想吃什么，问一下就安心</h1>
                <div className="search">
                  <span className="search-icon">
                    <IconSearch />
                  </span>
                  <input
                    className="input"
                    type="search"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    placeholder="搜食物或拼音首字母，如 swy"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setLimit(40);
                    }}
                    aria-label="搜索食物"
                  />
                  {q ? (
                    <button
                      className="search-cam"
                      style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
                      onClick={() => setQ('')}
                      aria-label="清空"
                    >
                      <IconClose />
                    </button>
                  ) : (
                    <button className="search-cam" onClick={() => setScan('package_label')} aria-label="拍配料表">
                      <IconCamera />
                    </button>
                  )}
                </div>
                {!searching && (
                  <div className="scan-trio">
                    <button onClick={() => setScan('package_label')}>
                      <span>🏷️</span>拍配料表
                    </button>
                    <button onClick={() => setScan('restaurant_menu')}>
                      <span>📜</span>拍菜单
                    </button>
                    <button onClick={() => setScan('dish_photo')}>
                      <span>🍲</span>拍餐盘
                    </button>
                  </div>
                )}
              </section>

              <div className="hscroll" role="group" aria-label="食物分类">
                {CATS.map((c) => (
                  <button
                    key={c}
                    className="chip"
                    aria-pressed={cat === c}
                    onClick={() => {
                      setCat(c);
                      setLimit(40);
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="hscroll" role="group" aria-label="红绿灯筛选" style={{ marginTop: -6 }}>
                {LEVELS.map((l) => (
                  <button
                    key={l.v}
                    className={`chip ${l.cls}`}
                    aria-pressed={level === l.v}
                    onClick={() => {
                      setLevel(l.v);
                      setLimit(40);
                    }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              {!q && cat === '全部' && level === 'all' && (
                <div className="row wrap" style={{ gap: 8 }}>
                  <span className="tiny faint" style={{ width: '100%' }}>
                    大家常问
                  </span>
                  {HOT.map((h) => (
                    <button key={h} className="tag" style={{ minHeight: 36, padding: '0 14px', fontSize: 13.5 }} onClick={() => setQ(h)}>
                      {h}
                    </button>
                  ))}
                </div>
              )}

              <section className="card food-list">
                <div className="row between tiny faint" style={{ marginBottom: 6 }}>
                  <span>{searching || filtering ? `找到 ${totalMatches} 条` : '食物目录'}</span>
                  <span>
                    {total ? `${total} 种 · ` : ''}
                    {src === 'server' || src === 'idb' ? (online ? '已离线缓存' : '离线字典') : src === 'bundled' ? '内置字典' : '加载中'}
                  </span>
                </div>
                {results.length ? (
                  results.map((f) => <FoodRow key={f.id} item={f} onOpen={setOpen} />)
                ) : total === 0 ? (
                  <div className="stack-sm" style={{ padding: 8 }}>
                    <div className="skeleton" style={{ height: 52 }} />
                    <div className="skeleton" style={{ height: 52 }} />
                    <div className="skeleton" style={{ height: 52 }} />
                  </div>
                ) : (
                  <Empty emoji="🔍">
                    {filtering ? '当前筛选下没有匹配的食物' : `字典里暂时没有「${q}」`}
                    <br />
                    {filtering && (
                      <button className="link-btn" onClick={resetFilters}>
                        清除筛选
                      </button>
                    )}
                    <button className="link-btn" onClick={() => setScan('dish_photo')}>
                      拍一下让 AI 帮你看看 →
                    </button>
                  </Empty>
                )}
                {results.length < totalMatches && (
                  <button className="btn ghost block" onClick={() => setLimit((n) => n + 40)}>
                    显示更多食物（{results.length}/{totalMatches}）
                  </button>
                )}
              </section>
            </>
          ) : (
            <>
              <section className="diet-hero">
                <div className="eyebrow">孕期用药与护肤 · 离线秒查 · FDA + Hale</div>
                <h1 className="diet-title">用药护肤，按孕周查安心</h1>
                <div className="search">
                  <span className="search-icon">
                    <IconSearch />
                  </span>
                  <input
                    className="input"
                    type="search"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    placeholder="搜药名、护肤成分或拼音，如 blf / ac / yxa"
                    value={medQ}
                    onChange={(e) => {
                      setMedQ(e.target.value);
                      setMedLimit(40);
                    }}
                    aria-label="搜索用药或护肤成分"
                  />
                  {medQ && (
                    <button
                      className="search-cam"
                      style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
                      onClick={() => setMedQ('')}
                      aria-label="清空"
                    >
                      <IconClose />
                    </button>
                  )}
                </div>
              </section>

              <div className="hscroll" role="group" aria-label="用药或护肤类型">
                {MED_KINDS.map((k) => (
                  <button
                    key={k.v}
                    className="chip"
                    aria-pressed={medKind === k.v}
                    onClick={() => {
                      setMedKind(k.v);
                      setMedCat('全部');
                      setMedLimit(40);
                    }}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="hscroll" role="group" aria-label="用药与护肤分类" style={{ marginTop: -6 }}>
                {medCats.map((c) => (
                  <button
                    key={c}
                    className="chip"
                    aria-pressed={medCat === c}
                    onClick={() => {
                      setMedCat(c);
                      setMedLimit(40);
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="hscroll" role="group" aria-label="孕期安全等级筛选" style={{ marginTop: -6 }}>
                {MED_LEVELS.map((l) => (
                  <button
                    key={l.v}
                    className={`chip ${l.cls}`}
                    aria-pressed={medLevel === l.v}
                    onClick={() => {
                      setMedLevel(l.v);
                      setMedLimit(40);
                    }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              {!medQ && !medFiltering && (
                <div className="row wrap" style={{ gap: 8 }}>
                  <span className="tiny faint" style={{ width: '100%' }}>
                    高频用药与护肤成分
                  </span>
                  {MED_HOT.map((h) => (
                    <button
                      key={h}
                      className="tag"
                      style={{ minHeight: 36, padding: '0 14px', fontSize: 13.5 }}
                      onClick={() => {
                        setMedQ(h);
                        setMedLimit(40);
                      }}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              )}

              <section className="card food-list">
                <div className="row between tiny faint" style={{ marginBottom: 6 }}>
                  <span>{medSearching || medFiltering ? `找到 ${medTotalMatches} 条` : '用药与护肤目录'}</span>
                  <span>
                    {medTotal ? `${medTotal} 种 · ` : ''}
                    {medSrc === 'server' || medSrc === 'idb' ? (online ? '已离线缓存' : '离线字典') : medSrc === 'bundled' ? '内置字典' : '加载中'}
                  </span>
                </div>
                {medResults.length ? (
                  medResults.map((m) => <MedRow key={m.id} item={m} onOpen={setOpenMed} />)
                ) : medTotal === 0 ? (
                  <div className="stack-sm" style={{ padding: 8 }}>
                    <div className="skeleton" style={{ height: 52 }} />
                    <div className="skeleton" style={{ height: 52 }} />
                    <div className="skeleton" style={{ height: 52 }} />
                  </div>
                ) : (
                  <Empty emoji="💊">
                    {medFiltering ? '当前筛选下没有匹配的药品或成分' : `字典里暂时没有「${medQ}」`}
                    <br />
                    {medFiltering && (
                      <button className="link-btn" onClick={resetMedFilters}>
                        清除筛选
                      </button>
                    )}
                    <span className="tiny muted" style={{ display: 'block', marginTop: 4 }}>
                      可尝试输入中文通用名、英文名或拼音首字母（如 blf / dyxajf / ac / yxa）
                    </span>
                  </Empty>
                )}
                {medResults.length < medTotalMatches && (
                  <button className="btn ghost block" onClick={() => setMedLimit((n) => n + 40)}>
                    显示更多条目（{medResults.length}/{medTotalMatches}）
                  </button>
                )}
              </section>
            </>
          )}
        </div>

        <div className="col">
          <SectionHead title="今天吃得怎么样" sub="零卡路里焦虑 · 只看被照顾到了没有" />
          <NourishPanel />
          <RecipeStudio />
        </div>
      </div>

      <FoodDetailSheet item={open} onClose={() => setOpen(null)} />
      <MedDetailSheet item={openMed} onClose={() => setOpenMed(null)} />
      <ScannerSheet open={!!scan} onClose={() => setScan(null)} initialType={scan ?? 'package_label'} />
    </div>
  );
}
