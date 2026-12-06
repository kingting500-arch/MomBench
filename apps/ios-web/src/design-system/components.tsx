import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { TrafficLightLevel } from '@mombench/shared-contract';
import { IconCheck, IconClose } from './icons';

/* ---------------- Bottom sheet ---------------- */
export function Sheet({
  open,
  onClose,
  title,
  children,
  icon,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  labelledBy?: string;
}) {
  const startY = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const prev = document.body.style.overflow;
    if (isCoarse) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      if (isCoarse) document.body.style.overflow = prev;
      if (opener && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        ref={sheetRef}
        onTouchStart={(e) => {
          const body = sheetRef.current?.querySelector('.sheet-body');
          if (body && body.scrollTop > 0) return;
          startY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(e) => {
          if (startY.current == null || !sheetRef.current) return;
          const dy = (e.touches[0]?.clientY ?? 0) - startY.current;
          if (dy > 0 && window.innerWidth < 720) sheetRef.current.style.transform = `translateY(${dy}px)`;
        }}
        onTouchEnd={(e) => {
          if (startY.current == null || !sheetRef.current) return;
          const dy = (e.changedTouches[0]?.clientY ?? 0) - startY.current;
          startY.current = null;
          sheetRef.current.style.transform = '';
          if (dy > 110 && window.innerWidth < 720) onClose();
        }}
      >
        <div className="sheet-grip" />
        {(title || icon) && (
          <div className="sheet-head">
            {icon && <div className="card-icon">{icon}</div>}
            <h2 className="sheet-title" id={labelledBy}>
              {title}
            </h2>
            <button
              className="icon-btn"
              onClick={onClose}
              aria-label={typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'Close' : typeof document !== 'undefined' && document.documentElement.lang === 'zh-HK' ? '關閉' : '关闭'}
            >
              <IconClose />
            </button>
          </div>
        )}
        <div className="sheet-body">{children}</div>
      </div>
    </>,
    document.body,
  );
}

/* ---------------- Toggle row ---------------- */
export function Toggle({
  checked,
  onChange,
  label,
  sub,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <button className="toggle-row" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      {icon && <span className="card-icon">{icon}</span>}
      <span className="grow">
        <span className="check-title" style={{ display: 'block' }}>
          {label}
        </span>
        {sub && <span className="check-sub">{sub}</span>}
      </span>
      <span className="switch" aria-checked={checked} />
    </button>
  );
}

/* ---------------- Segmented ---------------- */
export function Seg<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: Array<{ value: T; label: ReactNode }>;
  onChange: (v: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="seg" role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Check row ---------------- */
export function Check({
  checked,
  onToggle,
  title,
  sub,
  right,
}: {
  checked: boolean;
  onToggle: () => void;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <button className="check" role="checkbox" aria-checked={checked} onClick={onToggle}>
      <span className="check-box">
        <IconCheck />
      </span>
      <span className="grow">
        <span className="check-title" style={{ display: 'block' }}>
          {title}
        </span>
        {sub && <span className="check-sub">{sub}</span>}
      </span>
      {right}
    </button>
  );
}

/* ---------------- Traffic light ---------------- */
export const LEVEL_TEXT: Record<TrafficLightLevel, string> = {
  green: '安心吃',
  yellow: '适量吃',
  red: '严禁吃',
};
export const LEVEL_EMOJI: Record<TrafficLightLevel, string> = { green: '🟢', yellow: '🟡', red: '🔴' };

export function Level({ level, size, text }: { level: TrafficLightLevel; size?: 'lg'; text?: string }) {
  const loc = typeof document !== 'undefined' ? document.documentElement.lang : 'zh-CN';
  const fallback =
    loc === 'en'
      ? level === 'green'
        ? 'Safe'
        : level === 'yellow'
          ? 'Moderate'
          : 'Avoid'
      : loc === 'zh-HK'
        ? level === 'green'
          ? '安心食'
          : level === 'yellow'
            ? '適量食'
            : '嚴禁食'
        : LEVEL_TEXT[level];
  return <span className={`level ${level} ${size ?? ''}`}>{text ?? fallback ?? level}</span>;
}

export function CardHead({ icon, title, sub, right }: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="card-head">
      {icon && <div className="card-icon">{icon}</div>}
      <div className="grow">
        <div className="card-title">{title}</div>
        {sub && <div className="card-sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function SectionHead({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <div className="section-sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function Empty({ emoji = '🌿', children }: { emoji?: string; children: ReactNode }) {
  return (
    <div className="empty">
      <span className="emoji">{emoji}</span>
      <div>{children}</div>
    </div>
  );
}
