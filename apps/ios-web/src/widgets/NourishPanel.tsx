import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MealLog, MealSlot, SixDimNourishment } from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { useApp } from '../state/store';
import { pick, type Locale } from '../i18n';
import { todayISO } from '../lib/gestation';
import { fmtTime } from '../lib/ux';
import { CardHead, Seg, Toggle } from '../design-system/components';
import { DIMS, NourishRing, dimLabel, dimTip } from './NourishRing';

function guessSlot(): MealSlot {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 14) return 'lunch';
  if (h < 17) return 'afternoon_snack';
  if (h < 21) return 'dinner';
  return 'late_snack';
}

function slotLabel(slot: MealSlot | string, locale: Locale): string {
  switch (slot) {
    case 'breakfast':
      return pick(locale, '早餐', 'Breakfast', '早餐');
    case 'morning_snack':
      return pick(locale, '上午加餐', 'AM Snack', '上午小食');
    case 'lunch':
      return pick(locale, '午餐', 'Lunch', '午餐');
    case 'afternoon_snack':
      return pick(locale, '下午加餐', 'PM Snack', '下午茶');
    case 'dinner':
      return pick(locale, '晚餐', 'Dinner', '晚餐');
    case 'late_snack':
      return pick(locale, '夜宵', 'Late Snack', '宵夜');
    default:
      return slot;
  }
}

export function sumNourishment(meals: MealLog[]): SixDimNourishment {
  const z: SixDimNourishment = { dimProtein: 0, dimFolateVit: 0, dimHemeIron: 0, dimCalciumVd: 0, dimDhaFat: 0, dimFiberWater: 0 };
  for (const m of meals) for (const d of DIMS) z[d.key] += Number(m[d.key] ?? 0);
  return z;
}

export function NourishPanel() {
  const { boot, profile, updateProfile, daily, toast, gestation, lastEvent, locale } = useApp();
  const [meals, setMeals] = useState<MealLog[]>(boot?.todaySummary?.mealLogs ?? []);
  const [picked, setPicked] = useState<keyof SixDimNourishment | null>(null);
  const [text, setText] = useState('');
  const [slot, setSlot] = useState<MealSlot>(guessSlot());
  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [busy, setBusy] = useState(false);

  const slotOptions = useMemo<Array<{ value: MealSlot; label: string }>>(
    () => [
      { value: 'breakfast', label: pick(locale, '早餐', 'Breakfast', '早餐') },
      { value: 'lunch', label: pick(locale, '午餐', 'Lunch', '午餐') },
      { value: 'dinner', label: pick(locale, '晚餐', 'Dinner', '晚餐') },
      { value: 'afternoon_snack', label: pick(locale, '加餐', 'Snack', '加餐') },
    ],
    [locale],
  );

  const load = useCallback(async () => {
    try {
      const r = await api.get<MealLog[] | { meals: MealLog[] }>(`/api/diet/meals?date=${todayISO()}`, 6000);
      const list = Array.isArray(r) ? r : r?.meals;
      if (Array.isArray(list)) setMeals(list);
    } catch {
      /* offline */
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (lastEvent?.entityType === 'meal_log') void load();
  }, [lastEvent, load]);

  const values = useMemo(() => {
    const v = sumNourishment(meals);
    // hydration contributes to the fiber+water petal
    v.dimFiberWater = Math.min(1.15, v.dimFiberWater + daily.waterCups * 0.06);
    if (daily.supplements.includes('folate')) v.dimFolateVit = Math.max(v.dimFolateVit, 0.6);
    if (daily.supplements.includes('dha')) v.dimDhaFat = Math.max(v.dimDhaFat, 0.5);
    if (daily.supplements.includes('calcium')) v.dimCalciumVd = Math.max(v.dimCalciumVd, 0.5);
    if (daily.supplements.includes('iron')) v.dimHemeIron = Math.max(v.dimHemeIron, 0.5);
    return v;
  }, [meals, daily]);

  const gentle = profile.morningSicknessMode;
  const gdm = profile.gdmControlMode;
  const pickedDim = DIMS.find((d) => d.key === picked);

  const logMeal = async () => {
    if (!text.trim()) return;
    setBusy(true);
    const body: Record<string, unknown> = {
      clientUuid: uuid(),
      eatenAt: new Date().toISOString(),
      mealSlot: slot,
      rawInputText: text.trim(),
    };
    if (gdm && g1) body.postMeal1hGlucose = Number(g1);
    if (gdm && g2) body.postMeal2hGlucose = Number(g2);
    try {
      const r = await sendOrQueue<MealLog | { meal: MealLog }>(
        'POST',
        '/api/diet/meals',
        body,
        pick(locale, '记录餐食', 'Log meal', '記錄餐食'),
      );
      if (r.queued) {
        toast(
          pick(
            locale,
            '🌿 离家中已暂存，回家自动解析营养',
            '🌿 Saved offline — nutrients will sync once back home',
            '🌿 外出離線已暫存，返到屋企會自動分析營養',
          ),
        );
      } else {
        const m = r.data && 'meal' in r.data ? r.data.meal : (r.data as MealLog);
        if (m?.id) setMeals((list) => [...list, m]);
        toast(
          m?.gentleTip
            ? `🌸 ${m.gentleTip}`
            : pick(locale, '已记下，花瓣点亮啦 🌸', 'Logged! Your petals just lit up 🌸', '記低咗，花瓣點亮喇 🌸'),
        );
      }
      setText('');
      setG1('');
      setG2('');
    } catch {
      toast(pick(locale, '暂时没记上，稍后再试一下', 'Could not save just now — please try again in a moment', '暫時未記到，陣間再試一次'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <CardHead
        icon="🌸"
        title={pick(locale, '六维温和滋养花瓣环', '6-Petal Gentle Nourishment', '六維溫和滋養花瓣環')}
        sub={pick(
          locale,
          '不算卡路里，只看今天被照顾到了哪些方面',
          'No calorie counting — just see how you were nourished today',
          '唔計卡路里，只睇今日邊幾方面有被好好照顧到',
        )}
      />
      <div className="ring-wrap">
        <NourishRing values={values} gentle={gentle} onPick={(k) => setPicked((p) => (p === k ? null : k))} active={picked} />
      </div>
      <div className="dim-legend">
        {DIMS.map((d) => (
          <button key={d.key} className="dim-chip" aria-pressed={picked === d.key} onClick={() => setPicked((p) => (p === d.key ? null : d.key))}>
            <i style={{ background: d.color }} />
            {dimLabel(d, locale)}
          </button>
        ))}
      </div>
      {pickedDim ? (
        <div className="tip-line">
          <b>{dimLabel(pickedDim, locale)}</b>
          {pick(locale, '：', ': ', '：')}
          {dimTip(pickedDim, locale)}
        </div>
      ) : gentle ? (
        <div className="tip-line">
          {pick(
            locale,
            '🍘 宽容模式开启中：今天不提醒任何“缺口”。干馒头片、苏打饼干、白粥、柠檬温水……吃得下就是胜利。',
            '🍘 Gentle Mode is on: zero reminders about “gaps” today. Plain toast, crackers, congee, or warm lemon water — whatever stays down is a win.',
            '🍘 寬容模式開啟緊：今日唔會提醒任何「缺口」。多士、梳打餅、白粥、暖檸檬水……食得落就係勝利。',
          )}
        </div>
      ) : null}

      <div className="card sunk" style={{ padding: '4px 14px', marginTop: 12 }}>
        <Toggle
          checked={gentle}
          onChange={(v) => void updateProfile({ morningSicknessMode: v })}
          label={pick(locale, '孕早期反胃宽容模式', 'Morning Sickness Gentle Mode', '孕早期反胃寬容模式')}
          sub={
            gestation.trimester === 1
              ? pick(locale, '孕早期默认开启 · 收起营养催促', 'On by default in T1 · Hides nutrient pressure', '孕早期預設開啟 · 收起營養催促')
              : pick(locale, '胃口差的日子随时打开', 'Turn on anytime your appetite feels low', '冇胃口嘅日子隨時打開')
          }
        />
        <div className="divider" />
        <Toggle
          checked={gdm}
          onChange={(v) => void updateProfile({ gdmControlMode: v })}
          label={pick(locale, 'GDM 控糖 GI 辅助视图', 'GDM Blood Sugar & GI Helper', 'GDM 控糖 GI 輔助檢視')}
          sub={pick(locale, '每餐 GI 标签 + 餐后 1h/2h 血糖配对', 'Per-meal GI notes + 1h / 2h post-meal glucose pairing', '每餐 GI 標籤 + 餐後 1h/2h 血糖配對')}
        />
      </div>

      {gdm && (
        <div className="gdm-box">
          <div className="small">
            {pick(locale, '进餐顺序：', 'Meal order: ', '進餐順序：')}
            <b>{pick(locale, '蔬菜 → 肉蛋蛋白 → 杂粮主食', 'Veggies → Protein → Whole-grain carbs', '蔬菜 → 肉蛋蛋白 → 雜糧主食')}</b>
            {pick(
              locale,
              '；目标餐后 1h < 7.8、2h < 6.7 mmol/L',
              '; target post-meal 1h < 7.8, 2h < 6.7 mmol/L',
              '；目標餐後 1h < 7.8、2h < 6.7 mmol/L',
            )}
          </div>
          {meals.filter((m) => m.giAssessment || m.postMeal1hGlucose || m.postMeal2hGlucose).length > 0 && (
            <div className="stack-sm" style={{ marginTop: 10 }}>
              {meals.map((m) => (
                <div key={m.id} className="gdm-row">
                  <span className="tag">{slotLabel(m.mealSlot, locale)}</span>
                  <span className="grow small">{m.giAssessment || m.rawInputText}</span>
                  {m.postMeal1hGlucose != null && <span className={`tag ${m.postMeal1hGlucose >= 7.8 ? 'amber' : 'sage'}`}>1h {m.postMeal1hGlucose}</span>}
                  {m.postMeal2hGlucose != null && <span className={`tag ${m.postMeal2hGlucose >= 6.7 ? 'amber' : 'sage'}`}>2h {m.postMeal2hGlucose}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="meal-log">
        <Seg value={slot} onChange={setSlot} options={slotOptions} ariaLabel={pick(locale, '餐次', 'Meal slot', '餐次')} />
        <textarea
          className="textarea"
          style={{ minHeight: 70 }}
          placeholder={pick(
            locale,
            '一句话记一餐，如：无糖豆浆 + 肉包 + 水煮蛋',
            'Jot down a meal, e.g. unsweetened soy milk + steamed bun + boiled egg',
            '一句話記低一餐，例如：無糖豆漿 + 菜肉包 + 烚蛋',
          )}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {gdm && (
          <div className="grid-2">
            <input
              className="input"
              inputMode="decimal"
              placeholder={pick(locale, '餐后 1h 血糖', '1h post-meal glucose', '餐後 1h 血糖')}
              value={g1}
              onChange={(e) => setG1(e.target.value)}
            />
            <input
              className="input"
              inputMode="decimal"
              placeholder={pick(locale, '餐后 2h 血糖', '2h post-meal glucose', '餐後 2h 血糖')}
              value={g2}
              onChange={(e) => setG2(e.target.value)}
            />
          </div>
        )}
        <button className="btn block" onClick={logMeal} disabled={busy || !text.trim()}>
          {busy ? <span className="spinner" /> : '🌸'} {pick(locale, '记下这一餐', 'Log This Meal', '記低呢一餐')}
        </button>
      </div>

      {meals.length > 0 && (
        <div className="list" style={{ marginTop: 8 }}>
          {meals.map((m) => (
            <div key={m.id} className="list-row">
              <span className="tag">{slotLabel(m.mealSlot, locale)}</span>
              <span className="grow small">{m.rawInputText || m.parsedFoods?.map((f) => f.name).join(locale === 'en' ? ', ' : '、')}</span>
              <span className="tiny faint">{fmtTime(m.eatenAt)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
