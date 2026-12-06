import { useEffect, useMemo, useState } from 'react';
import type { FoodSafetyItem, MedSkincareItem, MedSkincareKind, ScanType, TrafficLightLevel } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { foodCatLabel, foodLevelText, medCatLabel, medLevelText, pick, type Locale } from '../i18n';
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
function getFoodLevels(locale: Locale): Array<{ v: TrafficLightLevel | 'all'; label: string; cls: string }> {
  return [
    { v: 'all', label: pick(locale, '全部', 'All', '全部'), cls: '' },
    { v: 'green', label: `🟢 ${foodLevelText(locale, 'green')}`, cls: 'sage' },
    { v: 'yellow', label: `🟡 ${foodLevelText(locale, 'yellow')}`, cls: 'amber' },
    { v: 'red', label: `🔴 ${foodLevelText(locale, 'red')}`, cls: 'coral' },
  ];
}
function getHotFoods(locale: Locale): Array<{ label: string; query: string }> {
  return [
    { label: pick(locale, '三文鱼', 'Salmon', '三文魚'), query: '三文鱼' },
    { label: pick(locale, '螃蟹', 'Crab', '螃蟹'), query: '螃蟹' },
    { label: pick(locale, '奶茶', 'Milk Tea', '奶茶'), query: '奶茶' },
    { label: pick(locale, '咖啡', 'Coffee', '咖啡'), query: '咖啡' },
    { label: pick(locale, '西瓜', 'Watermelon', '西瓜'), query: '西瓜' },
    { label: pick(locale, '溏心蛋', 'Soft Egg', '溏心蛋'), query: '溏心蛋' },
    { label: pick(locale, '榴莲', 'Durian', '榴槤'), query: '榴莲' },
    { label: pick(locale, '火锅', 'Hotpot', '打邊爐'), query: '火锅' },
    { label: pick(locale, '小龙虾', 'Crayfish', '小龍蝦'), query: '小龙虾' },
    { label: pick(locale, '荔枝', 'Lychee', '荔枝'), query: '荔枝' },
    { label: pick(locale, '酸奶', 'Yogurt', '乳酪'), query: '酸奶' },
    { label: pick(locale, '羊肉', 'Lamb', '羊肉'), query: '羊肉' },
  ];
}

function getMedKinds(locale: Locale): Array<{ v: MedSkincareKind | 'all'; label: string }> {
  return [
    { v: 'all', label: pick(locale, '全部', 'All', '全部') },
    { v: 'medication', label: pick(locale, '💊 孕期用药', '💊 Medications', '💊 孕期用藥') },
    { v: 'skincare', label: pick(locale, '🧴 护肤美妆', '🧴 Skincare', '🧴 護膚美妝') },
  ];
}
const MED_ONLY_CATS = ['退烧镇痛', '感冒止咳', '抗感染抗生素', '胃肠止吐通便', '过敏外用药', '孕期补充剂'];
const SKINCARE_ONLY_CATS = ['护肤保湿清洁', '功效抗老祛痘', '彩妆防晒美发'];
function getMedLevels(locale: Locale): Array<{ v: TrafficLightLevel | 'all'; label: string; cls: string }> {
  return [
    { v: 'all', label: pick(locale, '全部', 'All', '全部'), cls: '' },
    { v: 'green', label: `🟢 ${medLevelText(locale, 'green')}`, cls: 'sage' },
    { v: 'yellow', label: `🟡 ${medLevelText(locale, 'yellow')}`, cls: 'amber' },
    { v: 'red', label: `🔴 ${medLevelText(locale, 'red')}`, cls: 'coral' },
  ];
}
function getMedHot(locale: Locale): Array<{ label: string; query: string }> {
  return [
    { label: pick(locale, '对乙酰氨基酚', 'Acetaminophen', '撲熱息痛'), query: '对乙酰氨基酚' },
    { label: pick(locale, '布洛芬', 'Ibuprofen', '布洛芬'), query: '布洛芬' },
    { label: pick(locale, '视黄醇/A醇', 'Retinol', '視黃醇/A醇'), query: '视黄醇/A醇' },
    { label: pick(locale, '水杨酸', 'Salicylic Acid', '水楊酸'), query: '水杨酸' },
    { label: pick(locale, '烟酰胺', 'Niacinamide', '煙酰胺'), query: '烟酰胺' },
    { label: pick(locale, '乳果糖', 'Lactulose', '乳果糖'), query: '乳果糖' },
    { label: pick(locale, '头孢', 'Cephalosporin', '頭孢'), query: '头孢' },
    { label: pick(locale, '防晒霜', 'Sunscreen', '防曬霜'), query: '防晒霜' },
  ];
}

export default function DietPage() {
  const { online, locale } = useApp();
  const [mode, setMode] = useState<LookupMode>('food');
  const levels = getFoodLevels(locale);
  const hotFoods = getHotFoods(locale);
  const medKinds = getMedKinds(locale);
  const medLevels = getMedLevels(locale);
  const medHot = getMedHot(locale);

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
          <div className="capsule diet-mode-capsule" data-side={mode} role="group" aria-label={pick(locale, '切换饮食查询或用药护肤查询', 'Switch Food or Medication/Skincare safety', '切換飲食查詢或用藥護膚查詢')}>
            <span className="capsule-thumb" />
            <button type="button" aria-pressed={mode === 'food'} onClick={() => setMode('food')}>
              {pick(locale, '🍽️ 饮食能不能吃', '🍽️ Food Safety', '🍽️ 飲食食唔食得')}
            </button>
            <button type="button" aria-pressed={mode === 'med'} onClick={() => setMode('med')}>
              {pick(locale, '💊 用药 / 护肤能不能用', '💊 Meds & Skincare', '💊 用藥 / 護膚用唔用得')}
            </button>
          </div>

          {mode === 'food' ? (
            <>
              <section className="diet-hero">
                <h1 className="diet-title">
                  {pick(locale, '想吃什么，问一下就安心', 'Craving something? Check in a second', '想食乜嘢，查一查就安心')}
                </h1>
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
                    placeholder={pick(locale, '搜食物或拼音首字母，如 swy', 'Search foods, e.g. salmon / coffee / enoki', '搜尋食物或拼音，例如 三文魚 / 咖啡 / swy')}
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setLimit(40);
                    }}
                    aria-label={pick(locale, '搜索食物', 'Search foods', '搜尋食物')}
                  />
                  {q ? (
                    <button
                      className="search-cam"
                      style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
                      onClick={() => setQ('')}
                      aria-label={pick(locale, '清空', 'Clear', '清空')}
                    >
                      <IconClose />
                    </button>
                  ) : (
                    <button className="search-cam" onClick={() => setScan('package_label')} aria-label={pick(locale, '拍配料表', 'Scan ingredient label', '影配料表')}>
                      <IconCamera />
                    </button>
                  )}
                </div>
                {!searching && (
                  <div className="scan-trio">
                    <button onClick={() => setScan('package_label')}>
                      <span>🏷️</span>
                      {pick(locale, '拍配料表', 'Scan Label', '影配料表')}
                    </button>
                    <button onClick={() => setScan('restaurant_menu')}>
                      <span>📜</span>
                      {pick(locale, '拍菜单', 'Scan Menu', '影餐牌')}
                    </button>
                    <button onClick={() => setScan('dish_photo')}>
                      <span>🍲</span>
                      {pick(locale, '拍餐盘', 'Scan Dish', '影餐盤')}
                    </button>
                  </div>
                )}
              </section>

              <div className="hscroll" role="group" aria-label={pick(locale, '食物分类', 'Food categories', '食物分類')}>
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
                    {foodCatLabel(locale, c)}
                  </button>
                ))}
              </div>
              <div className="hscroll" role="group" aria-label={pick(locale, '红绿灯筛选', 'Safety level filter', '紅綠燈篩選')} style={{ marginTop: -6 }}>
                {levels.map((l) => (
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
                    {pick(locale, '大家常问', 'Most Checked', '大家常問')}
                  </span>
                  {hotFoods.map((h) => (
                    <button key={h.query} className="tag" style={{ minHeight: 36, padding: '0 14px', fontSize: 13.5 }} onClick={() => setQ(h.label)}>
                      {h.label}
                    </button>
                  ))}
                </div>
              )}

              <section className="card food-list">
                <div className="row between tiny faint" style={{ marginBottom: 6 }}>
                  <span>
                    {searching || filtering
                      ? pick(locale, `找到 ${totalMatches} 条`, `${totalMatches} matches`, `搵到 ${totalMatches} 條`)
                      : pick(locale, '食物目录', 'Food Directory', '食物目錄')}
                  </span>
                  <span>
                    {total ? pick(locale, `${total} 种 · `, `${total} items · `, `${total} 種 · `) : ''}
                    {src === 'server' || src === 'idb'
                      ? online
                        ? pick(locale, '已离线缓存', 'Cached offline', '已離線快取')
                        : pick(locale, '离线字典', 'Offline library', '離線字典')
                      : src === 'bundled'
                        ? pick(locale, '内置字典', 'Bundled', '內置字典')
                        : pick(locale, '加载中', 'Loading', '載入中')}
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
                <h1 className="diet-title">
                  {pick(locale, '用药护肤，按孕周查安心', 'Meds & Skincare, Checked by Trimester', '用藥護膚，按孕週查清楚')}
                </h1>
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
                    placeholder={pick(
                      locale,
                      '搜药名、护肤成分或拼音，如 blf / ac / yxa',
                      'Search meds or skincare, e.g. ibuprofen / retinol / niacinamide',
                      '搜尋藥名、護膚成分或英文名，如 布洛芬 / retinol / yxa',
                    )}
                    value={medQ}
                    onChange={(e) => {
                      setMedQ(e.target.value);
                      setMedLimit(40);
                    }}
                    aria-label={pick(locale, '搜索用药或护肤成分', 'Search medications or skincare', '搜尋用藥或護膚成分')}
                  />
                  {medQ && (
                    <button
                      className="search-cam"
                      style={{ background: 'var(--card-sunk)', color: 'var(--ink-2)' }}
                      onClick={() => setMedQ('')}
                      aria-label={pick(locale, '清空', 'Clear', '清空')}
                    >
                      <IconClose />
                    </button>
                  )}
                </div>
              </section>

              <div className="hscroll" role="group" aria-label={pick(locale, '用药或护肤类型', 'Kind filter', '用藥或護膚類型')}>
                {medKinds.map((k) => (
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

              <div className="hscroll" role="group" aria-label={pick(locale, '用药与护肤分类', 'Categories', '用藥與護膚分類')} style={{ marginTop: -6 }}>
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
                    {medCatLabel(locale, c)}
                  </button>
                ))}
              </div>

              <div className="hscroll" role="group" aria-label={pick(locale, '孕期安全等级筛选', 'Safety level', '孕期安全等級篩選')} style={{ marginTop: -6 }}>
                {medLevels.map((l) => (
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
                    {pick(locale, '高频用药与护肤成分', 'Common Meds & Actives', '常見用藥與護膚成分')}
                  </span>
                  {medHot.map((h) => (
                    <button
                      key={h.query}
                      className="tag"
                      style={{ minHeight: 36, padding: '0 14px', fontSize: 13.5 }}
                      onClick={() => {
                        setMedQ(h.label);
                        setMedLimit(40);
                      }}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              )}

              <section className="card food-list">
                <div className="row between tiny faint" style={{ marginBottom: 6 }}>
                  <span>
                    {medSearching || medFiltering
                      ? pick(locale, `找到 ${medTotalMatches} 条`, `${medTotalMatches} matches`, `搵到 ${medTotalMatches} 條`)
                      : pick(locale, '用药与护肤目录', 'Meds & Skincare Directory', '用藥與護膚目錄')}
                  </span>
                  <span>
                    {medTotal ? pick(locale, `${medTotal} 种 · `, `${medTotal} items · `, `${medTotal} 種 · `) : ''}
                    {medSrc === 'server' || medSrc === 'idb'
                      ? online
                        ? pick(locale, '已离线缓存', 'Cached offline', '已離線快取')
                        : pick(locale, '离线字典', 'Offline library', '離線字典')
                      : medSrc === 'bundled'
                        ? pick(locale, '内置字典', 'Bundled', '內置字典')
                        : pick(locale, '加载中', 'Loading', '載入中')}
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
          <SectionHead
            title={pick(locale, '今天吃得怎么样', 'Today’s Gentle Nourishment', '今日食得點樣')}
            sub={pick(locale, '零卡路里焦虑 · 只看被照顾到了没有', 'Zero calorie anxiety · Gentle balance only', '零卡路里焦慮 · 只睇有冇好好照顧自己')}
          />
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
