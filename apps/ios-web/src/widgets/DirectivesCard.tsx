import { useCallback, useEffect, useState } from 'react';
import type { CreateDirectivePayload, MedicalDirective, MedicalDirectiveCategory } from '@mombench/shared-contract';
import { useApp } from '../state/store';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { pick } from '../i18n';
import { localizeDirective } from '../i18n/contentPack';
import { Seg, Sheet } from '../design-system/components';
import { IconPlus, IconShield } from '../design-system/icons';

const CAT: Record<
  MedicalDirectiveCategory,
  { label: [string, string, string]; short: [string, string, string]; emoji: string; cls: string }
> = {
  allergy: {
    label: ['过敏 / 禁忌', 'Allergies & Avoidances', '過敏 / 禁忌'],
    short: ['过敏', 'Allergy', '過敏'],
    emoji: '🚫',
    cls: 'coral',
  },
  doctor_order: {
    label: ['医生叮嘱', "Doctor's Orders", '醫生叮囑'],
    short: ['医生叮嘱', 'Orders', '醫囑'],
    emoji: '🩺',
    cls: 'sage',
  },
  supplement_plan: {
    label: ['在服补剂 / 药', 'Supplements & Meds', '正服補劑 / 藥物'],
    short: ['在服补剂', 'Meds', '補劑/藥'],
    emoji: '💊',
    cls: 'peach',
  },
  condition: {
    label: ['身体状况', 'Health Conditions', '身體狀況'],
    short: ['身体状况', 'Condition', '狀況'],
    emoji: '🌿',
    cls: 'amber',
  },
};
const ORDER: MedicalDirectiveCategory[] = ['allergy', 'doctor_order', 'supplement_plan', 'condition'];

function asList(res: unknown): MedicalDirective[] {
  if (Array.isArray(res)) return res as MedicalDirective[];
  const r = res as Record<string, unknown> | null;
  const l = r?.directives ?? r?.items;
  return Array.isArray(l) ? (l as MedicalDirective[]) : [];
}

/** 个体医嘱与过敏禁忌基线卡 — injected into EVERY AI call on the server (PregnancyContextCompiler). */
export function DirectivesCard() {
  const { boot, profile, updateProfile, toast, lastEvent, locale, contentPack } = useApp();
  const [list, setList] = useState<MedicalDirective[]>(boot?.activeDirectives ?? []);
  const [adding, setAdding] = useState(false);
  const [editingBase, setEditingBase] = useState(false);
  const [showResolved, setShowResolved] = useState(false);
  const [cat, setCat] = useState<MedicalDirectiveCategory>('allergy');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [hospital, setHospital] = useState(profile.hospitalName ?? '');

  const load = useCallback(async () => {
    try {
      const res = await api.get<unknown>('/api/directives', 8000);
      const l = asList(res);
      setList(l);
      void kvSet('directives', l);
    } catch {
      const cached = await kvGet<MedicalDirective[]>('directives');
      if (cached?.length) setList(cached);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (lastEvent?.entityType === 'directive') void load();
  }, [lastEvent, load]);
  useEffect(() => {
    if (!list.length && boot?.activeDirectives?.length) setList(boot.activeDirectives);
  }, [boot?.activeDirectives]); // eslint-disable-line react-hooks/exhaustive-deps

  const localizedList = list.map((d) => localizeDirective(d, contentPack));
  const active = localizedList.filter((d) => d.isActive);
  const resolved = localizedList.filter((d) => !d.isActive);

  const add = async () => {
    if (!title.trim()) return;
    const payload: CreateDirectivePayload & { clientUuid: string } = {
      clientUuid: uuid(),
      category: cat,
      title: title.trim(),
      detailNote: detail.trim() || null,
      isActive: true,
    };
    const optimistic: MedicalDirective = {
      id: payload.clientUuid,
      category: cat,
      title: payload.title,
      detailNote: payload.detailNote,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setList((l) => [optimistic, ...l]);
    setAdding(false);
    setTitle('');
    setDetail('');
    try {
      const r = await sendOrQueue<MedicalDirective | { directive: MedicalDirective }>(
        'POST',
        '/api/directives',
        payload as unknown as Record<string, unknown>,
        pick(locale, '新增医嘱禁忌', 'Add medical directive', '新增醫囑禁忌'),
      );
      if (r.data) {
        const real = (r.data as { directive?: MedicalDirective }).directive ?? (r.data as MedicalDirective);
        if (real?.id) setList((l) => l.map((x) => (x.id === optimistic.id ? real : x)));
      }
      toast(
        r.queued
          ? pick(locale, '已离线记下，回家后同步给 AI 记忆', 'Saved offline — will sync to AI memory at home', '已離線記低，返屋企後會同步畀 AI 記憶')
          : pick(locale, '已记下，之后每次 AI 建议都会遵守 🛡️', 'Saved — every future AI reply will respect this 🛡️', '記低咗啦，之後每次 AI 建議都會跟足 🛡️'),
      );
    } catch {
      toast(pick(locale, '保存失败，稍后再试', 'Could not save — please try again later', '儲存失敗，遲啲再試'));
    }
  };

  const setActive = async (d: MedicalDirective, isActive: boolean) => {
    const patch = { isActive, resolvedAt: isActive ? null : new Date().toISOString() };
    setList((l) => l.map((x) => (x.id === d.id ? { ...x, ...patch } : x)));
    try {
      const r = await sendOrQueue(
        'PATCH',
        `/api/directives/${encodeURIComponent(d.id)}`,
        patch,
        pick(locale, '更新医嘱状态', 'Update directive status', '更新醫囑狀態'),
      );
      toast(
        r.queued
          ? pick(locale, '已离线保存', 'Saved offline', '已離線儲存')
          : isActive
            ? pick(locale, '已恢复', 'Restored', '已恢復')
            : pick(locale, '已标记解除，历史会保留', 'Marked resolved — kept in history', '已標記解除，記錄會保留'),
      );
    } catch {
      toast(pick(locale, '更新失败', 'Update failed', '更新失敗'));
    }
  };

  const bmi =
    profile.prePregnancyHeightCm && profile.prePregnancyWeightKg
      ? (profile.prePregnancyWeightKg / (profile.prePregnancyHeightCm / 100) ** 2).toFixed(1)
      : null;

  return (
    <div className="dir">
      <div className="dir-base">
        <div className="dir-base-cell">
          <span className="tiny muted">{pick(locale, '孕前身高 / 体重', 'Pre-preg Height / Weight', '孕前身高 / 體重')}</span>
          <b>
            {profile.prePregnancyHeightCm ?? '—'} cm · {profile.prePregnancyWeightKg ?? '—'} kg
          </b>
        </div>
        <div className="dir-base-cell">
          <span className="tiny muted">{pick(locale, '孕前 BMI', 'Pre-preg BMI', '孕前 BMI')}</span>
          <b>{bmi ?? '—'}</b>
        </div>
        <div className="dir-base-cell wide">
          <span className="tiny muted">{pick(locale, '建档医院', 'Prenatal Hospital', '產檢醫院')}</span>
          {editingBase ? (
            <div className="row">
              <input
                className="input"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                placeholder={pick(locale, '如：市妇幼保健院', 'e.g. City Women & Children Hospital', '例如：瑪麗醫院 / 養和醫院')}
              />
              <button
                className="btn sm"
                onClick={async () => {
                  await updateProfile({ hospitalName: hospital.trim() || null });
                  setEditingBase(false);
                }}
              >
                {pick(locale, '好', 'Save', '好')}
              </button>
            </div>
          ) : (
            <button className="dir-hosp" onClick={() => setEditingBase(true)}>
              <b>{profile.hospitalName || pick(locale, '还没建档 · 轻点填写', 'Not set · Tap to add', '未填醫院 · 輕點填寫')}</b>
            </button>
          )}
        </div>
      </div>

      <div className="stack-sm" style={{ marginTop: 12 }}>
        {ORDER.map((c) => {
          const items = active.filter((d) => d.category === c);
          if (!items.length) return null;
          return (
            <div key={c} className="dir-group">
              <div className="eyebrow">
                {CAT[c].emoji} {pick(locale, ...CAT[c].label)}
              </div>
              {items.map((d) => (
                <div key={d.id} className={`dir-item tone-${CAT[c].cls}`}>
                  <span className="grow">
                    <span className="strong" style={{ display: 'block' }}>
                      {d.title}
                    </span>
                    {d.detailNote && <span className="tiny muted">{d.detailNote}</span>}
                  </span>
                  <button
                    className="link-btn"
                    onClick={() => setActive(d, false)}
                    aria-label={pick(locale, `解除 ${d.title}`, `Resolve ${d.title}`, `解除 ${d.title}`)}
                  >
                    {pick(locale, '解除', 'Resolve', '解除')}
                  </button>
                </div>
              ))}
            </div>
          );
        })}
        {!active.length && (
          <p className="small muted">
            {pick(
              locale,
              '还没有记录。有过敏食物、医生叮嘱（如「少吃高糖水果」）或正在吃的补剂，都可以记在这里。',
              'Nothing recorded yet. Add food allergies, doctor instructions (e.g., "limit high-sugar fruits"), or current supplements here.',
              '暫時未有記錄。有過敏食物、醫生叮囑（例如「少食高糖生果」）或者食緊嘅補劑，都可以記低喺度。',
            )}
          </p>
        )}
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn soft sm" onClick={() => setAdding(true)}>
          <IconPlus width={18} height={18} /> {pick(locale, '添加', 'Add', '新增')}
        </button>
        {resolved.length > 0 && (
          <button className="link-btn" onClick={() => setShowResolved((s) => !s)}>
            {showResolved
              ? pick(locale, '收起', 'Hide', '收起')
              : pick(locale, `已解除 ${resolved.length} 条`, `Resolved (${resolved.length})`, `已解除 ${resolved.length} 項`)}
          </button>
        )}
      </div>
      {showResolved && (
        <div className="list" style={{ marginTop: 6 }}>
          {resolved.map((d) => (
            <div className="list-row small" key={d.id}>
              <span className="grow faint" style={{ textDecoration: 'line-through' }}>
                {CAT[d.category]?.emoji} {d.title}
              </span>
              <button className="link-btn" onClick={() => setActive(d, true)}>
                {pick(locale, '恢复', 'Restore', '恢復')}
              </button>
            </div>
          ))}
        </div>
      )}

      <Sheet
        open={adding}
        onClose={() => setAdding(false)}
        title={pick(locale, '添加个体医嘱 / 禁忌', 'Add Personal Directive / Allergy', '新增個人醫囑 / 禁忌')}
        icon={<IconShield />}
      >
        <div className="stack">
          <Seg
            value={cat}
            onChange={setCat}
            options={ORDER.map((c) => ({ value: c, label: pick(locale, ...CAT[c].short) }))}
            ariaLabel={pick(locale, '类型', 'Category', '類別')}
          />
          <label className="field">
            <span>{pick(locale, '一句话', 'Short Note', '一句話重點')}</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                cat === 'allergy'
                  ? pick(locale, '如：虾蟹过敏', 'e.g. Shellfish allergy', '例如：蝦蟹過敏')
                  : cat === 'doctor_order'
                    ? pick(
                        locale,
                        '如：胎盘低置，避免深蹲与长途颠簸',
                        'e.g. Low-lying placenta — avoid squats and bumpy rides',
                        '例如：胎盤低置，避免深蹲同長途顛簸',
                      )
                    : cat === 'supplement_plan'
                      ? pick(locale, '如：每日叶酸 400μg', 'e.g. Folic acid 400 μg daily', '例如：每日葉酸 400μg')
                      : pick(locale, '如：轻度缺铁性贫血', 'e.g. Mild iron-deficiency anemia', '例如：輕度缺鐵性貧血')
              }
            />
          </label>
          <label className="field">
            <span>{pick(locale, '补充说明（可选）', 'Details (optional)', '補充說明（可選）')}</span>
            <textarea
              className="textarea"
              style={{ minHeight: 80 }}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={pick(
                locale,
                '哪次产检、哪位医生说的、持续到什么时候…',
                'Which visit, which doctor mentioned it, how long it applies…',
                '邊次產檢、邊位醫生講嘅、要維持到幾時⋯⋯',
              )}
            />
          </label>
          <p className="tiny muted">
            {pick(
              locale,
              '🛡️ 保存后，能不能吃、食谱推荐和每一次 AI 回答都会自动遵守这条，不再需要每次重复交代。',
              '🛡️ Once saved, food checks, recipe ideas, and every AI reply will automatically respect this — no need to repeat yourself.',
              '🛡️ 儲存後，食唔食得、食譜推薦同每一次 AI 回覆都會自動跟足呢條，唔使每次重複再講。',
            )}
          </p>
          <button className="btn block" disabled={!title.trim()} onClick={add}>
            {pick(locale, '保存', 'Save', '儲存')}
          </button>
        </div>
      </Sheet>
    </div>
  );
}
