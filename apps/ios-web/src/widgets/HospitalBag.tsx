import { useCallback, useEffect, useMemo, useState } from 'react';
import type { HospitalBagGroup, HospitalBagItem } from '@mombench/shared-contract';
import { api, sendOrQueue, uuid } from '../api/client';
import { kvGet, kvSet } from '../offline/db';
import { useApp } from '../state/store';
import { softTap } from '../lib/ux';
import { CardHead, Check, Empty, Seg, Sheet } from '../design-system/components';

export const BAG_META: Record<HospitalBagGroup, { emoji: string; label: string; full: string }> = {
  documents_bag: { emoji: '📄', label: '证件袋', full: '① 证件资料袋' },
  mom_bag: { emoji: '👜', label: '妈妈包', full: '② 妈妈产房住院包' },
  baby_bag: { emoji: '🍼', label: '宝宝包', full: '③ 宝宝院内护理包' },
};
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
  const { lastEvent } = useApp();
  const [items, setItems] = useState<HospitalBagItem[]>([]);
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
  const pct = total ? value / total : 0;
  const r = 32;
  const c = 2 * Math.PI * r;
  return (
    <div className="tb-ring" aria-label={`已装好 ${value} / ${total}`}>
      <svg viewBox="0 0 78 78">
        <circle className="track" cx="39" cy="39" r={r} fill="none" strokeWidth="8" />
        <circle className="val" cx="39" cy="39" r={r} fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <div className="tb-ring-label">
        {Math.round(pct * 100)}%<small>已装好</small>
      </div>
    </div>
  );
}

export function HospitalBag() {
  const { gestation, toast, view } = useApp();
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

  const toggle = async (it: HospitalBagItem) => {
    const next = !it.isPacked;
    if (next) softTap(720, 0.04);
    patchLocal(it.id, { isPacked: next });
    try {
      const r = await sendOrQueue('PATCH', `/api/hospital-bag/${encodeURIComponent(it.id)}`, { isPacked: next }, `待产包：${it.itemName}`);
      if (r.queued) toast('🌿 离线已记下，回家自动同步');
    } catch {
      patchLocal(it.id, { isPacked: it.isPacked });
      toast('没有保存成功，请稍后再试');
    }
  };

  const stageNote =
    w < 28
      ? `现在孕 ${w} 周，待产包不用急 🌿 建议孕 30 周前慢慢备齐、34 周装好放玄关，提前看看清单心里有数就好。`
      : w < 34
        ? `孕 ${w} 周：可以开始按清单采购啦，34 周前装包并写下存放位置。`
        : `孕 ${w} 周：请确认三袋都已装好，并让老公记住存放位置，随时可以出发！`;

  return (
    <section className="card tb-anchor" id="tb-bag" aria-labelledby="tb-bag-title">
      <CardHead icon="👜" title={<span id="tb-bag-title">三袋式入院待产包</span>} sub="分袋装好 + 写清放在哪，发动时老公闭着眼也能找到" />

      <div className="tb-bag-summary">
        <Ring value={packed} total={items.length} />
        <div className="grow">
          <div className="strong">
            已装好 {packed} / {items.length} 件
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
          ariaLabel="选择待产包"
          options={GROUPS.map((g) => {
            const gi = items.filter((i) => i.bagGroup === g);
            return {
              value: g,
              label: (
                <>
                  <span>
                    {BAG_META[g].emoji} {BAG_META[g].label}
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
          <b>{BAG_META[group].full} · 存放位置</b>
          <span className="small">{loc ?? (view === 'dad' ? '还没写放在哪，和老婆一起定个位置吧' : '点这里写下放在哪（例如：玄关柜第二层灰色行李箱）')}</span>
        </span>
        <span className="tiny muted">编辑</span>
      </button>

      {!loaded ? (
        <div className="stack-sm">
          <div className="skeleton" style={{ height: 56 }} />
          <div className="skeleton" style={{ height: 56 }} />
          <div className="skeleton" style={{ height: 56 }} />
        </div>
      ) : groupItems.length === 0 ? (
        <Empty emoji={BAG_META[group].emoji}>{items.length === 0 ? '外出离线中，连上家里 Wi-Fi 后会自动载入完整清单' : '这一袋还没有物品，点下方添加'}</Empty>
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
                  {it.quantitySpec ? ' · ' : ''}建议 W{it.recommendedByWeek} 前
                  {it.storageLocationNote && it.storageLocationNote !== loc ? ` · 📍${it.storageLocationNote}` : ''}
                </>
              }
              right={
                <span
                  className="tb-mini-btn"
                  role="button"
                  tabIndex={0}
                  aria-label={`编辑 ${it.itemName}`}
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
        ＋ 添加物品到{BAG_META[group].label}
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
        onApplied={(g, note) => setItems((list) => {
          const next = list.map((x) => (x.bagGroup === g ? { ...x, storageLocationNote: note } : x));
          void kvSet('bag.items', next);
          return next;
        })}
      />
      <AddItem
        open={adding}
        group={group}
        defaultLocation={loc}
        onClose={() => setAdding(false)}
        onAdded={(it) => setItems((list) => {
          const next = [...list, it];
          void kvSet('bag.items', next);
          return next;
        })}
      />
    </section>
  );
}

function ItemEditor({ item, onClose, onSaved }: { item: HospitalBagItem | null; onClose: () => void; onSaved: (p: Partial<HospitalBagItem>) => void }) {
  const { toast } = useApp();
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
      const r = await sendOrQueue('PATCH', `/api/hospital-bag/${encodeURIComponent(item.id)}`, patch, `待产包：${patch.itemName}`);
      toast(r.queued ? '🌿 离线已记下，回家自动同步' : '已保存');
    } catch {
      toast('没有保存成功，请稍后再试');
    }
  };
  return (
    <Sheet open={!!item} onClose={onClose} title="编辑物品" icon="✎">
      {item && (
        <div className="stack">
          {item.whyNeededNote && <p className="small muted">💡 {item.whyNeededNote}</p>}
          <label className="field">
            <span>物品名称</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span>数量 / 规格</span>
            <input className="input" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="例如：2 包 · M 码" />
          </label>
          <label className="field">
            <span>📍 单独存放位置（可选）</span>
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="例如：卧室衣柜左侧抽屉" />
          </label>
          <button className="btn block" onClick={save}>
            保存
          </button>
        </div>
      )}
    </Sheet>
  );
}

const LOCATION_SUGGESTIONS = ['玄关柜第二层', '卧室衣柜左下', '灰色登机箱', '床头柜抽屉', '车后备箱'];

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
  const { toast } = useApp();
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
        const r = await sendOrQueue('PATCH', `/api/hospital-bag/${encodeURIComponent(it.id)}`, { storageLocationNote: n }, '待产包存放位置');
        queued = queued || r.queued;
      }
      toast(queued ? '🌿 离线已记下，回家自动同步' : `📍 ${BAG_META[group].label}位置已同步给老公`);
    } catch {
      toast('部分物品没有保存成功，请稍后再试');
    } finally {
      setBusy(false);
      onClose();
    }
  };
  return (
    <Sheet open={!!group} onClose={onClose} title={group ? `${BAG_META[group].full} 放在哪？` : ''} icon="📍">
      {group && (
        <div className="stack">
          <p className="small muted">写得越具体越好，发动时老公一眼就能找到。会同步到准爸爸陪护台。</p>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="例如：玄关柜第二层 · 灰色登机箱" autoFocus />
          <div className="row wrap" style={{ gap: 8 }}>
            {LOCATION_SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => setNote(s)}>
                {s}
              </button>
            ))}
          </div>
          <button className="btn block" onClick={apply} disabled={busy || !note.trim()}>
            {busy ? <span className="spinner" /> : null} 应用到整袋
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
  const { toast } = useApp();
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
      quantitySpec: qty.trim() || '1 份',
      recommendedByWeek: week,
      storageLocationNote: defaultLocation,
      isPacked: false,
    };
    const temp: HospitalBagItem = { id: `local-${uuid()}`, ...body };
    onClose();
    try {
      const r = await sendOrQueue<unknown>('POST', '/api/hospital-bag', body, `待产包新增：${body.itemName}`);
      const created = r.data ? normItem((r.data as Record<string, unknown>)?.item ?? r.data) : null;
      onAdded(created ?? temp);
      toast(r.queued ? '🌿 离线已记下，回家自动同步' : `已加入${BAG_META[g].label}`);
    } catch {
      toast('没有添加成功，请稍后再试');
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="添加待产包物品" icon="＋">
      <div className="stack">
        <Seg value={g} onChange={setG} options={GROUPS.map((x) => ({ value: x, label: `${BAG_META[x].emoji} ${BAG_META[x].label}` }))} ariaLabel="选择分袋" />
        <label className="field">
          <span>物品名称</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：吸管杯、产褥垫、宝宝帽子" />
        </label>
        <div className="grid-2">
          <label className="field">
            <span>数量 / 规格</span>
            <input className="input" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="1 个" />
          </label>
          <label className="field">
            <span>建议备齐孕周</span>
            <input className="input" type="number" inputMode="numeric" min={12} max={40} value={week} onChange={(e) => setWeek(Math.min(40, Math.max(12, Number(e.target.value) || 32)))} />
          </label>
        </div>
        <button className="btn block" onClick={add} disabled={!name.trim()}>
          加入清单
        </button>
      </div>
    </Sheet>
  );
}

/** Compact readiness bar for the Partner (准爸爸陪护台) view. */
export function HospitalBagProgress({ onOpen }: { onOpen?: () => void }) {
  const { items, loaded } = useHospitalBag();
  const packed = items.filter((i) => i.isPacked).length;
  const pct = items.length ? Math.round((packed / items.length) * 100) : 0;
  return (
    <div className="card">
      <CardHead
        icon="👜"
        title="待产包准备进度"
        sub={loaded && items.length ? `已装好 ${packed} / ${items.length} 件` : '连上家里 Wi-Fi 后同步清单'}
        right={
          onOpen ? (
            <button className="link-btn" onClick={onOpen}>
              查看 →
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
          return (
            <div key={g} className="row between top">
              <div className="grow">
                <b>
                  {BAG_META[g].emoji} {BAG_META[g].label}
                </b>
                <div className="tiny muted">📍 {loc ?? '存放位置待定'}</div>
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
