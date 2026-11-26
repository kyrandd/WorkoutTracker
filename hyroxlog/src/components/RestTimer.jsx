import { Icon, useNow } from './ui';
import { formatTime } from '../lib/utils';
import { unlockAudio } from '../lib/sound';

const PRESETS = [60, 90, 120, 180];

export default function RestTimer({ rest, flash, onStart, onAdjust, onStop }) {
  const now = useNow(250, !!rest);
  const remaining = rest ? Math.max(0, (rest.endsAt - now) / 1000) : 0;
  const pct = rest ? Math.min(100, (remaining / rest.duration) * 100) : 0;

  return (
    <div className="fixed left-0 right-0 z-40" style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))' }}>
      <div className="max-w-xl mx-auto px-3 pb-2">
        <div className={`rounded-2xl border shadow-2xl shadow-black/60 overflow-hidden ${flash ? 'bg-accent text-zinc-950 border-accent' : 'bg-zinc-900/95 backdrop-blur border-zinc-800'}`}>
          {rest ? (
            <div className="relative">
              <div className="absolute inset-y-0 left-0 bg-accent/15 transition-[width] duration-300" style={{ width: `${pct}%` }} />
              <div className="relative flex items-center gap-2 p-2">
                <button type="button" onClick={() => onAdjust(-15)} className="h-12 px-3 rounded-xl bg-zinc-800 text-sm font-semibold">−15</button>
                <div className="flex-1 text-center">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-400">Rust</div>
                  <div className="text-2xl font-bold tabular leading-none">{formatTime(remaining)}</div>
                </div>
                <button type="button" onClick={() => onAdjust(15)} className="h-12 px-3 rounded-xl bg-zinc-800 text-sm font-semibold">+15</button>
                <button type="button" onClick={onStop} aria-label="Timer stoppen" className="h-12 w-12 rounded-xl bg-zinc-800 flex items-center justify-center"><Icon name="x" /></button>
              </div>
            </div>
          ) : flash ? (
            <div className="h-16 flex items-center justify-center font-bold text-lg">Rust voorbij – volgende set!</div>
          ) : (
            <div className="flex items-center gap-1.5 p-2">
              <span className="text-xs uppercase tracking-wider text-zinc-500 px-1.5">Rust</span>
              {PRESETS.map((s) => (
                <button key={s} type="button" onClick={() => { unlockAudio(); onStart(s); }} className="flex-1 h-12 rounded-xl bg-zinc-800 active:bg-zinc-700 font-semibold tabular">
                  {s < 120 ? `${s}s` : `${s / 60}m`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
