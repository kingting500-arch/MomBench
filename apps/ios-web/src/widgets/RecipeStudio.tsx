import { useState } from 'react';
import type { CreatePartnerWishRequest, GeneratedRecipe, GenerateRecipesResponse, PartnerWish } from '@mombench/shared-contract';
import { api, sendOrQueue } from '../api/client';
import { useApp } from '../state/store';
import { Md } from '../lib/md';
import { CardHead } from '../design-system/components';

const MOODS = [
  { key: '酸甜开胃防反胃', emoji: '🍅' },
  { key: '清淡无油烟汤面', emoji: '🍜' },
  { key: '补铁补钙快手菜', emoji: '🥩' },
  { key: '晚间低升糖加餐', emoji: '🌙' },
];

/** Offline fallback — gentle first-trimester picks so the button never feels broken away from home. */
const OFFLINE_RECIPES: GeneratedRecipe[] = [
  {
    id: 'off-1',
    dishName: '番茄滑蛋疙瘩汤',
    subtitle: '酸甜暖胃，一锅搞定',
    cravingMood: '酸甜开胃防反胃',
    prepTimeMinutes: 15,
    giLevel: 'medium',
    keyNutrients: ['优质蛋白', '番茄红素'],
    ingredients: [
      { name: '番茄', amount: '2 个' },
      { name: '鸡蛋', amount: '2 个' },
      { name: '面粉', amount: '3 勺' },
      { name: '小青菜', amount: '1 把', optional: true },
    ],
    stepsMd: '1. 番茄去皮切块，少油炒出汁\n2. 加热水煮开，面粉淋少量水搅成小疙瘩下锅\n3. 鸡蛋打散沿锅边淋入，**蛋液完全凝固熟透**再关火\n4. 出锅前放青菜，少盐即可',
    cookingSafetyNote: '鸡蛋必须完全凝固熟透；少盐，不放味精鸡精过量。',
    antiNauseaHighlight: '酸味能压住恶心感，温热汤水好入口',
  },
  {
    id: 'off-2',
    dishName: '柠檬蒸鳕鱼配软米饭',
    subtitle: '低汞高 DHA，几乎无油烟',
    cravingMood: '清淡无油烟汤面',
    prepTimeMinutes: 20,
    giLevel: 'low',
    keyNutrients: ['DHA', '优质蛋白'],
    ingredients: [
      { name: '鳕鱼（银鳕/真鳕）', amount: '150g' },
      { name: '柠檬', amount: '半个' },
      { name: '姜丝', amount: '少许' },
      { name: '米饭', amount: '1 小碗' },
    ],
    stepsMd: '1. 鳕鱼解冻吸干水分，铺姜丝挤少许柠檬汁\n2. 水开后大火蒸 8–10 分钟，**筷子能轻松插透、鱼肉不透明发白**为熟\n3. 淋少许蒸鱼豉油，配软米饭',
    cookingSafetyNote: '选正规渠道冷冻鳕鱼，务必蒸熟透；油鱼（蜡鱼）不是鳕鱼，不要买。',
  },
  {
    id: 'off-3',
    dishName: '番茄炖牛腩（少油版）',
    subtitle: '补血红素铁，炖软好消化',
    cravingMood: '补铁补钙快手菜',
    prepTimeMinutes: 60,
    giLevel: 'low',
    keyNutrients: ['血红素铁', '优质蛋白', '维生素C'],
    ingredients: [
      { name: '牛腩', amount: '300g' },
      { name: '番茄', amount: '3 个' },
      { name: '土豆', amount: '1 个', optional: true },
      { name: '姜片', amount: '3 片' },
    ],
    stepsMd: '1. 牛腩冷水下锅焯水去浮沫\n2. 番茄炒出汁，加牛腩和热水\n3. 小火炖 50 分钟至软烂，**中心无血色**\n4. 加土豆再炖 10 分钟，少盐',
    cookingSafetyNote: '牛肉焯水并彻底炖熟；少放酱油防浮肿；不加料酒或确保长时间沸煮。',
    husbandPrepTip: '可以周末一次炖好分装冷冻，吃前彻底加热至滚烫。',
  },
];

function toWish(r: GeneratedRecipe): CreatePartnerWishRequest {
  const md = [
    r.subtitle ? `_${r.subtitle}_` : '',
    `**食材**：${r.ingredients.map((i) => `${i.name} ${i.amount}`).join('、')}`,
    r.stepsMd,
  ]
    .filter(Boolean)
    .join('\n\n');
  return {
    dishName: r.dishName,
    recipeMd: md,
    shoppingItems: r.ingredients.map((i) => `${i.name} ${i.amount}`.trim()),
    cookingSafetyNote: [r.cookingSafetyNote, r.husbandPrepTip].filter(Boolean).join(' '),
  };
}

export function RecipeCard({ r }: { r: GeneratedRecipe }) {
  const { toast, setWishes, profile } = useApp();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    const payload = toWish(r);
    const optimistic: PartnerWish = {
      id: `tmp-${Date.now()}`,
      dishName: payload.dishName,
      recipeMd: payload.recipeMd,
      shoppingItems: payload.shoppingItems ?? [],
      cookingSafetyNote: payload.cookingSafetyNote,
      status: 'wished',
      createdAt: new Date().toISOString(),
    };
    try {
      const res = await sendOrQueue<PartnerWish | { wish: PartnerWish }>('POST', '/api/wishes', payload as unknown as Record<string, unknown>, `心愿：${r.dishName}`);
      const real = res.data && 'wish' in res.data ? res.data.wish : (res.data as PartnerWish | undefined);
      setWishes((list) => [real?.id ? real : optimistic, ...list.filter((w) => w.id !== real?.id)]);
      setSent(true);
      toast(res.queued ? '🌿 已暂存，回家后自动发给' + profile.dadNickname : `💗 已发给${profile.dadNickname}，买菜清单同步好了`);
    } catch {
      toast('发送失败，稍后再试');
    }
  };

  return (
    <article className="recipe">
      <div className="row top">
        <div className="grow">
          <div className="recipe-name">{r.dishName}</div>
          {r.subtitle && <div className="small muted">{r.subtitle}</div>}
        </div>
        <span className="tag">{r.prepTimeMinutes} 分钟</span>
      </div>
      <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
        <span className={`tag ${r.giLevel === 'high' ? 'amber' : 'sage'}`}>{r.giLevel === 'low' ? '低 GI' : r.giLevel === 'medium' ? '中 GI' : '高 GI'}</span>
        {r.keyNutrients?.slice(0, 3).map((n) => (
          <span key={n} className="tag peach">
            {n}
          </span>
        ))}
      </div>
      {r.antiNauseaHighlight && <div className="tip-line" style={{ marginTop: 10 }}>🍋 {r.antiNauseaHighlight}</div>}
      {open && (
        <div className="stack-sm" style={{ marginTop: 10 }}>
          <div className="small">
            <b>食材：</b>
            {r.ingredients.map((i) => `${i.name} ${i.amount}${i.optional ? '（可选）' : ''}`).join('、')}
          </div>
          <Md text={r.stepsMd} />
          <div className="tip-line warn">🛡️ {r.cookingSafetyNote}</div>
        </div>
      )}
      <div className="grid-2" style={{ marginTop: 12 }}>
        <button className="btn ghost sm" onClick={() => setOpen((o) => !o)}>
          {open ? '收起做法' : '看做法'}
        </button>
        <button className="btn peach sm" onClick={send} disabled={sent}>
          {sent ? '✓ 已发给老公' : '💗 馋这个，发给老公'}
        </button>
      </div>
    </article>
  );
}

export function RecipeStudio() {
  const { online, toast, boot } = useApp();
  const [mood, setMood] = useState(MOODS[0]!.key);
  const [pantry, setPantry] = useState('');
  const [busy, setBusy] = useState(false);
  const [recipes, setRecipes] = useState<GeneratedRecipe[]>([]);
  const [offlineNote, setOfflineNote] = useState(false);

  const gen = async () => {
    setBusy(true);
    setOfflineNote(false);
    try {
      const r = await api.post<GenerateRecipesResponse | GeneratedRecipe[]>('/api/diet/recipes/generate', { cravingMood: mood, pantryItems: pantry.trim() || undefined }, 60000);
      const list = Array.isArray(r) ? r : r?.recipes;
      if (list?.length) setRecipes(list);
      else throw new Error('empty');
    } catch {
      let pool: GeneratedRecipe[] = [];
      try {
        const m = await import('../offline/bundledFoods');
        pool = await m.loadBundledRecipes();
      } catch {
        /* noop */
      }
      if (!pool.length) pool = OFFLINE_RECIPES;
      const allergyKeywords = (boot?.activeDirectives ?? [])
        .filter((d) => d.isActive && d.category === 'allergy')
        .flatMap((d) =>
          `${d.title} ${d.detailNote ?? ''}`
            .replace(/过敏|不耐受|禁食|对|避免/g, ' ')
            .split(/[、,，\s/（）()]+/)
            .filter((k) => k.length >= 1),
        );
      const expandSeafood = allergyKeywords.some((k) => /海鲜|水产|虾|蟹|鱼|贝/.test(k));
      const safePool = pool.filter((r) => {
        const hay = `${r.dishName} ${r.ingredients.map((i) => i.name).join(' ')}`;
        if (expandSeafood && /虾|蟹|鱼|蛤|蛏|贝|蚝|鳕|鲑|三文鱼|海鲜/.test(hay)) return false;
        return !allergyKeywords.some((k) => k && hay.includes(k));
      });
      const filteredPool = safePool.length ? safePool : pool;
      const matching = filteredPool.filter((r) => r.cravingMood === mood);
      const picks = (matching.length >= 2 ? matching : [...matching, ...filteredPool.filter((r) => r.cravingMood !== mood)]).slice(0, 3);
      setRecipes(picks);
      setOfflineNote(true);
      if (online) toast('AI 主厨在忙，先送上 3 道安心家常菜');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <CardHead icon="👩‍🍳" title="今天馋什么？AI 开胃食谱" sub="结合孕周与个人禁忌，一键发给老公买菜下厨" />
      <div className="mood-grid">
        {MOODS.map((m) => (
          <button key={m.key} className="mood" aria-pressed={mood === m.key} onClick={() => setMood(m.key)}>
            <span>{m.emoji}</span>
            {m.key}
          </button>
        ))}
      </div>
      <input className="input" style={{ marginTop: 10 }} placeholder="冰箱里有什么？如：番茄、鸡蛋、牛肉（可不填）" value={pantry} onChange={(e) => setPantry(e.target.value)} />
      <button className="btn block" style={{ marginTop: 10 }} onClick={gen} disabled={busy}>
        {busy ? (
          <>
            <span className="spinner" /> 温柔助产士主厨构思中…
          </>
        ) : (
          '✨ 生成 2–3 道开胃食谱'
        )}
      </button>
      {offlineNote && <p className="tiny faint" style={{ marginTop: 8 }}>🌿 当前为离线精选食谱，回家连上 Wi-Fi 后可生成专属 AI 食谱。</p>}
      {recipes.length > 0 && (
        <div className="stack" style={{ marginTop: 14 }}>
          {recipes.map((r) => (
            <RecipeCard key={r.id} r={r} />
          ))}
        </div>
      )}
    </section>
  );
}
