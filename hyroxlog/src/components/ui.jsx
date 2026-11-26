import { useEffect, useState } from 'react';

const paths = {
  dumbbell: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  dots: 'M12 6h.01M12 12h.01M12 18h.01',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  play: 'M7 5l12 7-12 7V5Z',
  edit: 'M4 20h4L19 9l-4-4L4 16v4Z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-4.3-4.3',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
};

export function Icon({ name, className = 'w-5 h-5', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const variants = {
  primary: 'bg-accent text-zinc-950 font-semibold active:brightness-90',
  secondary: 'bg-zinc-800 text-zinc-100 active:bg-zinc-700',
  ghost: 'bg-transparent text-zinc-300 active:bg-zinc-800',
  danger: 'bg-red-500/15 text-red-300 active:bg-red-500/25',
};

export function Button({ variant = 'secondary', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 min-h-12 text-base transition select-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ name, label, className = '', ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={`inline-flex items-center justify-center w-11 h-11 rounded-xl text-zinc-400 active:bg-zinc-800 ${className}`} {...props}>
      <Icon name={name} />
    </button>
  );
}

export function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950">
      <div className="pt-safe border-b border-zinc-800/80">
        <div className="flex items-center gap-2 px-3 h-14 max-w-xl mx-auto w-full">
          <IconButton name="x" label="Sluiten" onClick={onClose} />
          <h2 className="text-lg font-semibold truncate">{title}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-xl mx-auto w-full p-4">{children}</div>
      </div>
      {footer && (
        <div className="border-t border-zinc-800/80 pb-safe">
          <div className="max-w-xl mx-auto w-full p-3">{footer}</div>
        </div>
      )}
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
      <span className={`relative shrink-0 w-12 h-7 rounded-full transition ${checked ? 'bg-accent' : 'bg-zinc-700'}`}>
        <span className={`absolute top-1 w-5 h-5 rounded-full bg-zinc-950 transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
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
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md ${group.color.soft} ${group.color.text}`}>
      Superset {group.letter} · {group.pos}/{group.size}
    </span>
  );
}

/** Knop tussen twee items om ze als superset te koppelen of te ontkoppelen. */
export function LinkButton({ linked, color, onClick }) {
  return (
    <div className="flex justify-center -my-1 relative z-10">
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 h-8 rounded-full border transition ${
          linked ? `${color?.soft} ${color?.text} ${color?.border}` : 'border-zinc-800 bg-zinc-950 text-zinc-500 active:bg-zinc-800'
        }`}
      >
        <Icon name="link" className="w-3.5 h-3.5" />
        {linked ? 'Gekoppeld · tik om te ontkoppelen' : 'Koppel als superset'}
      </button>
    </div>
  );
}
