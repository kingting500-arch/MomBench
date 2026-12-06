import { useCallback, useEffect, useMemo, useState } from 'react';
import type { HospitalBagGroup, HospitalBagItem } from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { pick, type Locale } from '../i18n';
import { localizeBagItem } from '../i18n/contentPack';
import { softTap } from '../lib/ux';
import { CardHead, Check, Empty, Seg, Sheet } from '../design-system/components';

export const BAG_META: Record<HospitalBagGroup, { emoji: string; label: string; full: string }> = {
  documents_bag: { emoji: '📄', label: '证件袋', full: '① 证件资料袋' },
  mom_bag: { emoji: '👜', label: '妈妈包', full: '② 妈妈产房住院包' },
  baby_bag: { emoji: '🍼', label: '宝宝包', full: '③ 宝宝院内护理包' },
};

const BAG_LABELS: Record<HospitalBagGroup, { emoji: string; label: [string, string, string]; full: [string, string, string] }> = {
  documents_bag: {
    emoji: '📄',
    label: ['证件袋', 'Documents', '證件袋'],
    full: ['① 证件资料袋', '① Documents Folder', '① 證件資料袋'],
  },
  mom_bag: {
    emoji: '👜',
    label: ['妈妈包', 'Mom Bag', '媽媽袋'],
    full: ['② 妈妈产房住院包', '② Mom Delivery & Ward Bag', '② 媽媽產房住院袋'],
  },
  baby_bag: {
    emoji: '🍼',
    label: ['宝宝包', 'Baby Bag', 'BB 袋'],
    full: ['③ 宝宝院内护理包', '③ Baby Hospital Care Bag', '③ BB 院內護理袋'],
  },
};

function bagMeta(locale: Locale, g: HospitalBagGroup) {
  const m = BAG_LABELS[g];
  return {
    emoji: m.emoji,
    label: pick(locale, m.label[0], m.label[1], m.label[2]),
    full: pick(locale, m.full[0], m.full[1], m.full[2]),
  };
}

const GROUPS: HospitalBagGroup[] = ['documents_bag', 'mom_bag', 'baby_bag'];

function normItem(raw: unknown): HospitalBagItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const name = r.itemName ?? r.item_name;
  if (!name) return null;
  const group = String(r.bagGroup ?? r.bag_group ?? 'mom_bag') as HospitalBagGroup;
  return {
    id: String(r.id ?? uuid()),
    bagGroup: BAG_META[group] ? group : 'mom_bag',
    itemName: String(name),
    quantitySpec: String(r.quantitySpec ?? r.quantity_spec ?? ''),
    recommendedByWeek: Number(r.recommendedByWeek ?? r.recommended_by_week ?? 32),
    storageLocationNote: (r.storageLocationNote ?? r.storage_location_note ?? null) as string | null,
    whyNeededNote: (r.whyNeededNote ?? r.why_needed_note ?? null) as string | null,
    isPacked: Boolean(r.isPacked ?? r.is_packed),
  };
}

function extractList(res: unknown): HospitalBagItem[] | null {
  const list = Array.isArray(res) ? res : ((res as Record<string, unknown>)?.items ?? (res as Record<string, unknown>)?.bag);
  if (!Array.isArray(list)) return null;
  return list.map(normItem).filter(Boolean) as HospitalBagItem[];
}

/** Shared data hook: cached in IndexedDB so the husband can find the bag even offline. */
export function useHospitalBag() {
  const { lastEvent, contentPack } = useApp();
  const [rawItems, setItems] = useState<HospitalBagItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const cached = await kvGet<HospitalBagItem[]>('bag.items');
    if (cached?.length) {
      setItems((cur) => (cur.length ? cur : cached));
      setLoaded(true);
    }
    try {
      const list = extractList(await api.get<unknown>('/api/hospital-bag', 8000));
      if (list) {
        setItems(list);
        void kvSet('bag.items', list);
      }
    } catch {
      if (!cached?.length) {
        const { loadBundledHospitalBag } = await import('../offline/bundledFoods');
        const bundled = await loadBundledHospitalBag();
        if (bundled.length) setItems((cur) => (cur.length ? cur : bundled));
      }
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (lastEvent?.entityType !== 'hospital_bag_item') return;
    const p = normItem(lastEvent.payload);
    if (p) {
      setItems((list) => {
        const next = lastEvent.op === 'delete' ? list.filter((x) => x.id !== p.id) : list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? { ...x, ...p } : x)) : [...list, p];
        void kvSet('bag.items', next);
        return next;
      });
    } else void load();
  }, [lastEvent, load]);

  const patchLocal = useCallback((id: string, patch: Partial<HospitalBagItem>) => {
    setItems((list) => {
      const next = list.map((x) => (x.id === id ? { ...x, ...patch } : x));
      void kvSet('bag.items', next);
      return next;
    });
  }, []);

  const items = useMemo(() => rawItems.map((it) => localizeBagItem(it, contentPack)), [rawItems, contentPack]);

  return { items, setItems, loaded, load, patchLocal };
}

function groupLocation(items: HospitalBagItem[]): string | null {
  const freq = new Map<string, number>();
  items.forEach((i) => {
    const n = i.storageLocationNote?.trim();
    if (n) freq.set(n, (freq.get(n) ?? 0) + 1);
  });
  let best: string | null = null;
  let max = 0;
  freq.forEach((v, k) => {
    if (v > max) {
      max = v;
      best = k;
    }
  });
  return best;
}

function Ring({ value, total }: { value: number; total: number }) {
  const { locale } = useApp();
  const pct = total ? value / total : 0;
  const r = 32;
  const c = 2 * Math.PI * r;
  return (
    <div className="tb-ring" aria-label={pick(locale, `已装好 ${value} / ${total}`, `Packed ${value} of ${total}`, `已執好 ${value} / ${total}`)}>
      <svg viewBox="0 0 78 78">
        <circle className="track" cx="39" cy="39" r={r} fill="none" strokeWidth="8" />
        <circle className="val" cx="39" cy="39" r={r} fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <div className="tb-ring-label">
        {Math.round(pct * 100)}%<small>{pick(locale, '已装好', 'Packed', '已執好')}</small>
      </div>
    </div>
  );
}

export function HospitalBag() {
  const { gestation, toast, view, locale } = useApp();
  const { items, setItems, loaded, patchLocal } = useHospitalBag();
  const [group, setGroup] = useState<HospitalBagGroup>('documents_bag');
  const [editing, setEditing] = useState<HospitalBagItem | null>(null);
  const [groupLocEdit, setGroupLocEdit] = useState<HospitalBagGroup | null>(null);
  const [adding, setAdding] = useState(false);

  const packed = items.filter((i) => i.isPacked).length;
  const groupItems = useMemo(
    () => items.filter((i) => i.bagGroup === group).sort((a, b) => Number(a.isPacked) - Number(b.isPacked) || a.recommendedByWeek - b.recommendedByWeek),
    [items, group],
  );
  const loc = groupLocation(items.filter((i) => i.bagGroup === group));
  const w = gestation.weeks;
  const activeBag = bagMeta(locale, group);

  const toggle = async (it: HospitalBagItem) => {
    const next = !it.isPacked;
    if (next) softTap(720, 0.04);
    patchLocal(it.id, { isPacked: next });
    try {
      const r = await sendOrQueue(
        'PATCH',
        `/api/hospital-bag/${encodeURIComponent(it.id)}`,
        { isPacked: next },
        pick(locale, `待产包：${it.itemName}`, `Hospital bag: ${it.itemName}`, `走佬袋：${it.itemName}`),
      );
      if (r.queued) {
        toast(pick(locale, '🌿 离线已记下，回家自动同步', '🌿 Saved offline — will sync on home Wi-Fi', '🌿 離線已記低，返屋企自動同步'));
      }
    } catch {
      patchLocal(it.id, { isPacked: it.isPacked });
      toast(pick(locale, '没有保存成功，请稍后再试', 'Could not save — please try again later', '未能儲存，請稍後再試'));
    }
  };

  const stageNote =
    w < 28
      ? pick(
          locale,
          `现在孕 ${w} 周，待产包不用急 🌿 建议孕 30 周前慢慢备齐、34 周装好放玄关，提前看看清单心里有数就好。`,
          `You're at Week ${w} — no rush yet 🌿 Aim to gather items before Week 30 and pack them by the door around Week 34.`,
          `而家孕 ${w} 週，走佬袋唔使急 🌿 建議孕 30 週前慢慢買齊、34 週執好放玄關，提早睇下清單心裏有數就得。`,
        )
      : w < 34
        ? pick(
            locale,
            `孕 ${w} 周：可以开始按清单采购啦，34 周前装包并写下存放位置。`,
            `Week ${w}: Great time to start shopping from the list — pack up and note where each bag lives by Week 34.`,
            `孕 ${w} 週：可以開始跟清單買嘢啦，34 週前執好袋兼寫低擺放位置。`,
          )
        : pick(
            locale,
            `孕 ${w} 周：请确认三袋都已装好，并让老公记住存放位置，随时可以出发！`,
            `Week ${w}: Double-check all three bags are packed and make sure your partner knows where they are — ready to go anytime!`,
            `孕 ${w} 週：記住確認三個袋都執好晒，同埋叫老公記熟擺放位置，隨時可以出發！`,
          );

  return (
    <section className="card tb-anchor" id="tb-bag" aria-labelledby="tb-bag-title">
      <CardHead
        icon="👜"
        title={<span id="tb-bag-title">{pick(locale, '三袋式入院待产包', '3-Bag Hospital Checklist', '三袋式入院走佬袋')}</span>}
        sub={pick(
          locale,
          '分袋装好 + 写清放在哪，发动时老公闭着眼也能找到',
          'Packed by bag with exact storage spots so your partner can grab them in seconds',
          '分袋執好 + 寫清放喺邊，作動嗰陣老公合埋眼都搵到',
        )}
      />

      <div className="tb-bag-summary">
        <Ring value={packed} total={items.length} />
        <div className="grow">
          <div className="strong">
            {pick(locale, `已装好 ${packed} / ${items.length} 件`, `${packed} / ${items.length} items packed`, `已執好 ${packed} / ${items.length} 件`)}
          </div>
          <p className="small muted" style={{ marginTop: 4 }}>
            {stageNote}
          </p>
        </div>
      </div>

      <div className="tb-bag-tabs">
        <Seg
          value={group}
          onChange={setGroup}
          ariaLabel={pick(locale, '选择待产包', 'Select hospital bag', '選擇走佬袋')}
          options={GROUPS.map((g) => {
            const gi = items.filter((i) => i.bagGroup === g);
            const gm = bagMeta(locale, g);
            return {
              value: g,
              label: (
                <>
                  <span>
                    {gm.emoji} {gm.label}
                  </span>
                  <small>
                    {gi.filter((i) => i.isPacked).length}/{gi.length}
                  </small>
                </>
              ),
            };
          })}
        />
      </div>

      <button className="tb-location" onClick={() => setGroupLocEdit(group)}>
        <span className="pin">📍</span>
        <span className="grow">
          <b>
            {activeBag.full} · {pick(locale, '存放位置', 'Storage Spot', '擺放位置')}
          </b>
          <span className="small">
            {loc ??
              (view === 'dad'
                ? pick(locale, '还没写放在哪，和老婆一起定个位置吧', 'No location set yet — pick a spot together with Mama', '仲未寫放喺邊，同老婆一齊定個位啦')
                : pick(
                    locale,
                    '点这里写下放在哪（例如：玄关柜第二层灰色行李箱）',
                    'Tap to note where it lives (e.g. Hallway closet, grey carry-on)',
                    '撳呢度寫低放喺邊（例如：玄關櫃第二層灰色喼）',
                  ))}
          </span>
        </span>
        <span className="tiny muted">{pick(locale, '编辑', 'Edit', '編輯')}</span>
      </button>

      {!loaded ? (
        <div className="stack-sm">
          <div className="skeleton" style={{ height: 56 }} />
          <div className="skeleton" style={{ height: 56 }} />
          <div className="skeleton" style={{ height: 56 }} />
        </div>
      ) : groupItems.length === 0 ? (
        <Empty emoji={activeBag.emoji}>
          {items.length === 0
            ? pick(
                locale,
                '外出离线中，连上家里 Wi-Fi 后会自动载入完整清单',
                'Offline right now — connect to home Wi-Fi to load the full checklist',
                '外出離線中，返屋企連上 Wi-Fi 會自動載入完整清單',
              )
            : pick(locale, '这一袋还没有物品，点下方添加', 'No items in this bag yet — tap below to add one', '呢個袋仲未有物品，撳下面新增')}
        </Empty>
      ) : (
        <div className="stack-sm">
          {groupItems.map((it) => (
            <Check
              key={it.id}
              checked={it.isPacked}
              onToggle={() => void toggle(it)}
              title={it.itemName}
              sub={
                <>
                  {it.quantitySpec}
                  {it.quantitySpec ? ' · ' : ''}
                  {pick(locale, `建议 W${it.recommendedByWeek} 前`, `Pack by W${it.recommendedByWeek}`, `建議 W${it.recommendedByWeek} 前`)}
                  {it.storageLocationNote && it.storageLocationNote !== loc ? ` · 📍${it.storageLocationNote}` : ''}
                </>
              }
              right={
                <span
                  className="tb-mini-btn"
                  role="button"
                  tabIndex={0}
                  aria-label={pick(locale, `编辑 ${it.itemName}`, `Edit ${it.itemName}`, `編輯 ${it.itemName}`)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditing(it);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      setEditing(it);
                    }
                  }}
                >
                  ✎
                </span>
              }
            />
          ))}
        </div>
      )}

      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setAdding(true)}>
        {pick(locale, `＋ 添加物品到${activeBag.label}`, `+ Add item to ${activeBag.label}`, `＋ 新增物品到${activeBag.label}`)}
      </button>

      <ItemEditor
        item={editing}
        onClose={() => setEditing(null)}
        onSaved={(patch) => {
          if (editing) patchLocal(editing.id, patch);
        }}
      />
      <GroupLocationEditor
        group={groupLocEdit}
        current={groupLocEdit ? groupLocation(items.filter((i) => i.bagGroup === groupLocEdit)) : null}
        items={items}
        onClose={() => setGroupLocEdit(null)}
        onApplied={(g, note) =>
          setItems((list) => {
            const next = list.map((x) => (x.bagGroup === g ? { ...x, storageLocationNote: note } : x));
            void kvSet('bag.items', next);
            return next;
          })
        }
      />
      <AddItem
        open={adding}
        group={group}
        defaultLocation={loc}
        onClose={() => setAdding(false)}
        onAdded={(it) =>
          setItems((list) => {
            const next = [...list, it];
            void kvSet('bag.items', next);
            return next;
          })
        }
      />
    </section>
  );
}

function ItemEditor({ item, onClose, onSaved }: { item: HospitalBagItem | null; onClose: () => void; onSaved: (p: Partial<HospitalBagItem>) => void }) {
  const { toast, locale } = useApp();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => {
    if (item) {
      setName(item.itemName);
      setQty(item.quantitySpec);
      setNote(item.storageLocationNote ?? '');
    }
  }, [item]);
  const save = async () => {
    if (!item) return;
    const patch = { itemName: name.trim() || item.itemName, quantitySpec: qty.trim(), storageLocationNote: note.trim() || null };
    onSaved(patch);
    onClose();
    try {
      const r = await sendOrQueue(
        'PATCH',
        `/api/hospital-bag/${encodeURIComponent(item.id)}`,
        patch,
        pick(locale, `待产包：${patch.itemName}`, `Hospital bag: ${patch.itemName}`, `走佬袋：${patch.itemName}`),
      );
      toast(
        r.queued
          ? pick(locale, '🌿 离线已记下，回家自动同步', '🌿 Saved offline — will sync on home Wi-Fi', '🌿 離線已記低，返屋企自動同步')
          : pick(locale, '已保存', 'Saved', '已儲存'),
      );
    } catch {
      toast(pick(locale, '没有保存成功，请稍后再试', 'Could not save — please try again later', '未能儲存，請稍後再試'));
    }
  };
  return (
    <Sheet open={!!item} onClose={onClose} title={pick(locale, '编辑物品', 'Edit Item', '編輯物品')} icon="✎">
      {item && (
        <div className="stack">
          {item.whyNeededNote && <p className="small muted">💡 {item.whyNeededNote}</p>}
          <label className="field">
            <span>{pick(locale, '物品名称', 'Item Name', '物品名稱')}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span>{pick(locale, '数量 / 规格', 'Quantity / Size', '數量 / 規格')}</span>
            <input className="input" value={qty} onChange={(e) => setQty(e.target.value)} placeholder={pick(locale, '例如：2 包 · M 码', 'e.g. 2 packs · Size M', '例如：2 包 · M 碼')} />
          </label>
          <label className="field">
            <span>{pick(locale, '📍 单独存放位置（可选）', '📍 Separate Storage Spot (optional)', '📍 獨立擺放位置（可選）')}</span>
            <input
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={pick(locale, '例如：卧室衣柜左侧抽屉', 'e.g. Left bedroom closet drawer', '例如：睡房衣櫃左邊櫃桶')}
            />
          </label>
          <button className="btn block" onClick={save}>
            {pick(locale, '保存', 'Save', '儲存')}
          </button>
        </div>
      )}
    </Sheet>
  );
}

const LOCATION_SUGGESTIONS: Record<Locale, string[]> = {
  'zh-CN': ['玄关柜第二层', '卧室衣柜左下', '灰色登机箱', '床头柜抽屉', '车后备箱'],
  en: ['Entryway cabinet shelf 2', 'Bedroom closet bottom left', 'Grey carry-on suitcase', 'Nightstand drawer', 'Car trunk'],
  'zh-HK': ['玄關櫃第二層', '睡房衣櫃左下', '灰色手提喼', '床頭櫃桶', '車尾箱'],
};

function GroupLocationEditor({
  group,
  current,
  items,
  onClose,
  onApplied,
}: {
  group: HospitalBagGroup | null;
  current: string | null;
  items: HospitalBagItem[];
  onClose: () => void;
  onApplied: (g: HospitalBagGroup, note: string) => void;
}) {
  const { toast, locale } = useApp();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (group) setNote(current ?? '');
  }, [group, current]);
  const apply = async () => {
    if (!group) return;
    const n = note.trim();
    if (!n) return;
    setBusy(true);
    onApplied(group, n);
    let queued = false;
    try {
      for (const it of items.filter((i) => i.bagGroup === group)) {
        const r = await sendOrQueue(
          'PATCH',
          `/api/hospital-bag/${encodeURIComponent(it.id)}`,
          { storageLocationNote: n },
          pick(locale, '待产包存放位置', 'Hospital bag location', '走佬袋擺放位置'),
        );
        queued = queued || r.queued;
      }
      const gm = bagMeta(locale, group);
      toast(
        queued
          ? pick(locale, '🌿 离线已记下，回家自动同步', '🌿 Saved offline — will sync on home Wi-Fi', '🌿 離線已記低，返屋企自動同步')
          : pick(locale, `📍 ${gm.label}位置已同步给老公`, `📍 ${gm.label} location synced to Partner`, `📍 ${gm.label}位置已同步畀老公`),
      );
    } catch {
      toast(pick(locale, '部分物品没有保存成功，请稍后再试', 'Some items failed to save — please try again', '部分物品未能儲存，請稍後再試'));
    } finally {
      setBusy(false);
      onClose();
    }
  };
  const groupFull = group ? bagMeta(locale, group).full : '';
  return (
    <Sheet
      open={!!group}
      onClose={onClose}
      title={group ? pick(locale, `${groupFull} 放在哪？`, `Where is ${groupFull}?`, `${groupFull} 放喺邊？`) : ''}
      icon="📍"
    >
      {group && (
        <div className="stack">
          <p className="small muted">
            {pick(
              locale,
              '写得越具体越好，发动时老公一眼就能找到。会同步到准爸爸陪护台。',
              'Be as specific as possible so your partner can spot it instantly when labor starts. Syncs to the Partner Hub.',
              '寫得越具體越好，作動嗰陣老公一眼就搵到，會同步到準爸爸陪護台。',
            )}
          </p>
          <input
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={pick(locale, '例如：玄关柜第二层 · 灰色登机箱', 'e.g. Entryway shelf 2 · Grey carry-on', '例如：玄關櫃第二層 · 灰色手提喼')}
            autoFocus
          />
          <div className="row wrap" style={{ gap: 8 }}>
            {LOCATION_SUGGESTIONS[locale].map((s) => (
              <button key={s} className="chip" onClick={() => setNote(s)}>
                {s}
              </button>
            ))}
          </div>
          <button className="btn block" onClick={apply} disabled={busy || !note.trim()}>
            {busy ? <span className="spinner" /> : null} {pick(locale, '应用到整袋', 'Apply to Entire Bag', '套用到成個袋')}
          </button>
        </div>
      )}
    </Sheet>
  );
}

function AddItem({
  open,
  group,
  defaultLocation,
  onClose,
  onAdded,
}: {
  open: boolean;
  group: HospitalBagGroup;
  defaultLocation: string | null;
  onClose: () => void;
  onAdded: (it: HospitalBagItem) => void;
}) {
  const { toast, locale } = useApp();
  const [g, setG] = useState<HospitalBagGroup>(group);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [week, setWeek] = useState(32);
  useEffect(() => {
    if (open) {
      setG(group);
      setName('');
      setQty('');
      setWeek(32);
    }
  }, [open, group]);
  const add = async () => {
    if (!name.trim()) return;
    const body = {
      bagGroup: g,
      itemName: name.trim(),
      quantitySpec: qty.trim() || pick(locale, '1 份', '1 pc', '1 份'),
      recommendedByWeek: week,
      storageLocationNote: defaultLocation,
      isPacked: false,
    };
    const temp: HospitalBagItem = { id: `local-${uuid()}`, ...body };
    onClose();
    try {
      const r = await sendOrQueue<unknown>(
        'POST',
        '/api/hospital-bag',
        body,
        pick(locale, `待产包新增：${body.itemName}`, `Add hospital bag item: ${body.itemName}`, `走佬袋新增：${body.itemName}`),
      );
      const created = r.data ? normItem((r.data as Record<string, unknown>)?.item ?? r.data) : null;
      onAdded(created ?? temp);
      const gm = bagMeta(locale, g);
      toast(
        r.queued
          ? pick(locale, '🌿 离线已记下，回家自动同步', '🌿 Saved offline — will sync on home Wi-Fi', '🌿 離線已記低，返屋企自動同步')
          : pick(locale, `已加入${gm.label}`, `Added to ${gm.label}`, `已加入${gm.label}`),
      );
    } catch {
      toast(pick(locale, '没有添加成功，请稍后再试', 'Could not add item — please try again later', '未能新增，請稍後再試'));
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={pick(locale, '添加待产包物品', 'Add Hospital Bag Item', '新增走佬袋物品')} icon="＋">
      <div className="stack">
        <Seg
          value={g}
          onChange={setG}
          options={GROUPS.map((x) => {
            const xm = bagMeta(locale, x);
            return { value: x, label: `${xm.emoji} ${xm.label}` };
          })}
          ariaLabel={pick(locale, '选择分袋', 'Select bag group', '選擇分袋')}
        />
        <label className="field">
          <span>{pick(locale, '物品名称', 'Item Name', '物品名稱')}</span>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={pick(locale, '例如：吸管杯、产褥垫、宝宝帽子', 'e.g. Straw cup, maternity pads, baby beanie', '例如：飲管杯、產褥墊、BB 帽')}
          />
        </label>
        <div className="grid-2">
          <label className="field">
            <span>{pick(locale, '数量 / 规格', 'Quantity / Size', '數量 / 規格')}</span>
            <input className="input" value={qty} onChange={(e) => setQty(e.target.value)} placeholder={pick(locale, '1 个', '1 pc', '1 個')} />
          </label>
          <label className="field">
            <span>{pick(locale, '建议备齐孕周', 'Target Week', '建議備齊孕週')}</span>
            <input className="input" type="number" inputMode="numeric" min={12} max={40} value={week} onChange={(e) => setWeek(Math.min(40, Math.max(12, Number(e.target.value) || 32)))} />
          </label>
        </div>
        <button className="btn block" onClick={add} disabled={!name.trim()}>
          {pick(locale, '加入清单', 'Add to Checklist', '加入清單')}
        </button>
      </div>
    </Sheet>
  );
}

/** Compact readiness bar for the Partner (准爸爸陪护台) view. */
export function HospitalBagProgress({ onOpen }: { onOpen?: () => void }) {
  const { locale } = useApp();
  const { items, loaded } = useHospitalBag();
  const packed = items.filter((i) => i.isPacked).length;
  const pct = items.length ? Math.round((packed / items.length) * 100) : 0;
  return (
    <div className="card">
      <CardHead
        icon="👜"
        title={pick(locale, '待产包准备进度', 'Hospital Bag Readiness', '走佬袋準備進度')}
        sub={
          loaded && items.length
            ? pick(locale, `已装好 ${packed} / ${items.length} 件`, `${packed} / ${items.length} items packed`, `已執好 ${packed} / ${items.length} 件`)
            : pick(locale, '连上家里 Wi-Fi 后同步清单', 'Syncs on home Wi-Fi', '連上屋企 Wi-Fi 後同步清單')
        }
        right={
          onOpen ? (
            <button className="link-btn" onClick={onOpen}>
              {pick(locale, '查看 →', 'View →', '查看 →')}
            </button>
          ) : undefined
        }
      />
      <div className="progress sage" style={{ marginBottom: 12 }}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="tb-progress-mini">
        {GROUPS.map((g) => {
          const gi = items.filter((i) => i.bagGroup === g);
          const gp = gi.filter((i) => i.isPacked).length;
          const loc = groupLocation(gi);
          const gm = bagMeta(locale, g);
          return (
            <div key={g} className="row between top">
              <div className="grow">
                <b>
                  {gm.emoji} {gm.label}
                </b>
                <div className="tiny muted">📍 {loc ?? pick(locale, '存放位置待定', 'Storage spot TBD', '擺放位置待定')}</div>
              </div>
              <span className={`tag ${gi.length && gp === gi.length ? 'sage' : ''}`}>
                {gp}/{gi.length}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
