import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { setDialogListener, setToastListener } from '../lib/dialog';

const paths = {
  dumbbell: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  dots: 'M6 12h.01M12 12h.01M18 12h.01',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  unlink: 'M18.8 13.2l1.4-1.4a4 4 0 0 0-5.7-5.7l-1.4 1.4M5.2 10.8l-1.4 1.4a4 4 0 0 0 5.7 5.7l1.4-1.4M8 8 5 5M16 16l3 3',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  play: 'M7 5l12 7-12 7V5Z',
  edit: 'M4 20h4L19 9l-4-4L4 16v4Z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-4.3-4.3',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
  flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 9-1-1-2-2-2-4-1 2-1 4-1 7 0 4 3 7 7 7Z',
  chevron: 'M9 6l6 6-6 6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  skip: 'M5 5l10 7-10 7V5ZM19 5v14',
  fire: 'M13 3s1 3-1 6-4 3-4 7a4 4 0 0 0 8 0c0-2-1-3-1-3s3 1 3 5',
  sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
};

export function Icon({ name, className = 'w-5 h-5', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const variants = {
  primary: 'bg-accent text-zinc-950 font-semibold shadow-[0_8px_24px_-8px_rgba(200,245,59,0.55)]',
  secondary: 'bg-white/[0.06] text-zinc-100 ring-1 ring-inset ring-white/[0.06] active:bg-white/10',
  ghost: 'bg-transparent text-zinc-300 active:bg-white/5',
  danger: 'bg-red-500/10 text-red-300 ring-1 ring-inset ring-red-500/20 active:bg-red-500/20',
};

export function Button({ variant = 'secondary', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`press inline-flex items-center justify-center gap-2 rounded-2xl px-4 min-h-12 text-base select-none disabled:opacity-40 disabled:active:scale-100 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ name, label, className = '', ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={`press inline-flex items-center justify-center w-11 h-11 rounded-xl text-zinc-400 active:bg-white/5 ${className}`} {...props}>
      <Icon name={name} />
    </button>
  );
}

function useBodyLock(open) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
}

/** Schermvullend venster (oefening kiezen, schema bewerken). */
export function Modal({ open, title, onClose, children, footer }) {
  useBodyLock(open);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950 anim-sheet">
      <div className="pt-safe border-b border-white/5">
        <div className="flex items-center gap-2 px-3 h-14 max-w-xl mx-auto w-full">
          <IconButton name="x" label="Sluiten" onClick={onClose} />
          <h2 className="text-lg font-semibold truncate">{title}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-xl mx-auto w-full p-4">{children}</div>
      </div>
      {footer && (
        <div className="border-t border-white/5 pb-safe bg-zinc-950/95 backdrop-blur">
          <div className="max-w-xl mx-auto w-full p-3">{footer}</div>
        </div>
      )}
    </div>,
    document.body
  );
}

/** Bottom sheet dat van onderen inschuift. */
export function Sheet({ open, onClose, title, children }) {
  useBodyLock(open);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] anim-fade" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-t-3xl bg-zinc-900 ring-1 ring-white/10 pb-safe anim-sheet">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-white/15" />
        <div className="p-4 pt-3">
          {title && <h3 className="text-lg font-semibold mb-3">{title}</h3>}
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function SheetItem({ icon, label, onClick, tone = 'default', active }) {
  const tones = { default: 'text-zinc-100', danger: 'text-red-300', amber: 'text-amber-300', fuchsia: 'text-fuchsia-300' };
  return (
    <button type="button" onClick={onClick} className={`press w-full flex items-center gap-3 px-3 h-14 rounded-2xl text-left ${active ? 'bg-white/10' : 'active:bg-white/5'} ${tones[tone]}`}>
      {icon && <Icon name={icon} />}
      <span className="flex-1">{label}</span>
      {active && <Icon name="check" className="w-5 h-5 text-accent" />}
    </button>
  );
}

/** Ontvangt confirmDialog()/promptDialog()-aanvragen en toont ze als sheet. */
export function DialogHost() {
  const [req, setReq] = useState(null);
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    setDialogListener((r) => {
      setValue(r.defaultValue || '');
      setReq(r);
    });
    return () => setDialogListener(null);
  }, []);

  useEffect(() => {
    if (req?.kind === 'prompt') setTimeout(() => inputRef.current?.select(), 350);
  }, [req]);

  const close = (result) => {
    req?.resolve(result);
    setReq(null);
  };

  return (
    <Sheet open={!!req} onClose={() => close(req?.kind === 'prompt' ? null : false)}>
      {req && (
        <div>
          <h3 className="text-xl font-semibold">{req.title}</h3>
          {req.message && <p className="mt-2 text-zinc-400 whitespace-pre-line">{req.message}</p>}
          {req.kind === 'prompt' && (
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && close(value)}
              className="mt-4 w-full h-12 px-4 rounded-2xl bg-white/5 ring-1 ring-white/10 outline-none focus:ring-accent"
            />
          )}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button onClick={() => close(req.kind === 'prompt' ? null : false)}>{req.cancelLabel || 'Annuleren'}</Button>
            <Button variant={req.danger ? 'danger' : 'primary'} className={req.danger ? '!bg-red-500 !text-white !ring-0' : ''} onClick={() => close(req.kind === 'prompt' ? value : true)}>
              {req.confirmLabel || 'OK'}
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

export function ToastHost() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    setToastListener((t) => {
      setItems((list) => [...list.slice(-2), t]);
      setTimeout(() => setItems((list) => list.filter((x) => x.id !== t.id)), 2600);
    });
    return () => setToastListener(null);
  }, []);
  const tones = {
    default: 'bg-zinc-800 text-zinc-100',
    success: 'bg-accent text-zinc-950',
    pr: 'pr-shine text-zinc-950',
  };
  return (
    <div className="fixed inset-x-0 z-[70] pointer-events-none" style={{ bottom: 'calc(10.5rem + env(safe-area-inset-bottom))' }}>
      <div className="max-w-xl mx-auto px-4 flex flex-col items-center gap-2">
        {items.map((t) => (
          <div key={t.id} className={`anim-toast px-4 py-2.5 rounded-2xl text-[15px] font-semibold text-center shadow-2xl shadow-black/50 ${tones[t.tone] || tones.default}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="w-full flex items-center justify-between gap-4 py-3 text-left">
      <span>
        <span className="block">{label}</span>
        {description && <span className="block text-sm text-zinc-500">{description}</span>}
      </span>
      <span className={`relative shrink-0 w-12 h-7 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-zinc-700'}`}>
        <span className={`absolute top-1 w-5 h-5 rounded-full bg-zinc-950 shadow transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="grid p-1 rounded-2xl bg-white/5 ring-1 ring-white/5" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={`h-10 rounded-xl text-sm font-semibold transition ${value === v ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400'}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function useNow(interval = 1000, enabled = true) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval, enabled]);
  return now;
}

export function SupersetBadge({ group }) {
  if (!group) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.12em] uppercase px-2 py-0.5 rounded-md ${group.color.soft} ${group.color.text}`}>
      <Icon name="link" className="w-3 h-3" strokeWidth={2.5} />
      Superset {group.letter} · {group.pos}/{group.size}
    </span>
  );
}

/** Compacte koppelknop tussen twee items. */
export function LinkButton({ linked, color, onClick }) {
  return (
    <div className="relative flex justify-center h-5 -my-2.5 z-10">
      <button
        type="button"
        onClick={onClick}
        aria-label={linked ? 'Superset ontkoppelen' : 'Koppelen als superset'}
        className={`press inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 h-7 -mt-1 rounded-full border bg-zinc-950 ${
          linked ? `${color?.text} ${color?.border}` : 'text-zinc-500 border-white/10'
        }`}
      >
        <Icon name={linked ? 'unlink' : 'link'} className="w-3.5 h-3.5" />
        {linked ? 'Ontkoppel' : 'Superset'}
      </button>
    </div>
  );
}

/** Kleine lijngrafiek. */
export function Sparkline({ values, width = 96, height = 32, invert = false, className = 'text-accent', strokeWidth = 2, fill = true }) {
  if (!values || values.length < 2) {
    return (
      <svg width={width} height={height} className={className}>
        <circle cx={width / 2} cy={height / 2} r="3" fill="currentColor" />
      </svg>
    );
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 4;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const norm = (v - min) / range;
    const y = pad + (invert ? norm : 1 - norm) * (height - pad * 2);
    return [x, y];
  });
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${d} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className}>
      {fill && <path d={area} fill="currentColor" opacity="0.12" />}
      <path d={d} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r={strokeWidth + 1.5} fill="currentColor" />
    </svg>
  );
}
