import { Icon, useNow } from './ui';
import { formatTime } from '../lib/utils';
import { unlockAudio } from '../lib/sound';
import { haptic } from '../lib/dialog';

const PRESETS = [60, 90, 120, 180];
const R = 22;
const C = 2 * Math.PI * R;

export default function RestTimer({ rest, flash, onStart, onAdjust, onStop }) {
  const now = useNow(200, !!rest);
  const remaining = rest ? Math.max(0, (rest.endsAt - now) / 1000) : 0;
  const frac = rest ? Math.min(1, remaining / rest.duration) : 0;

  return (
    <div className="fixed left-0 right-0 z-40 pointer-events-none" style={{ bottom: 'calc(4.25rem + env(safe-area-inset-bottom))' }}>
      <div className="max-w-xl mx-auto px-3 pb-2 pointer-events-auto">
        <div
          className={`rounded-3xl ring-1 shadow-2xl shadow-black/70 overflow-hidden transition-colors duration-300 ${
            flash ? 'bg-accent text-zinc-950 ring-accent' : 'bg-zinc-900/90 backdrop-blur-xl ring-white/10'
          }`}
        >
          {rest ? (
            <div className="flex items-center gap-2 p-2 pl-2.5">
              <div className="relative w-14 h-14 shrink-0">
                <svg viewBox="0 0 52 52" className="w-14 h-14 -rotate-90">
                  <circle cx="26" cy="26" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                  <circle
                    cx="26"
                    cy="26"
                    r={R}
                    fill="none"
                    stroke="#c8f53b"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    strokeDashoffset={C * (1 - frac)}
                    style={{ transition: 'stroke-dashoffset 0.25s linear' }}
                  />
                </svg>
                <Icon name="clock" className="absolute inset-0 m-auto w-5 h-5 text-zinc-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">Rust</div>
                <div className="text-[28px] font-bold tabular leading-none tracking-tight">{formatTime(remaining)}</div>
              </div>
              <button type="button" onClick={() => { haptic(8); onAdjust(-15); }} className="press h-12 w-12 rounded-2xl bg-white/[0.06] text-sm font-bold">−15</button>
              <button type="button" onClick={() => { haptic(8); onAdjust(15); }} className="press h-12 w-12 rounded-2xl bg-white/[0.06] text-sm font-bold">+15</button>
              <button type="button" onClick={onStop} aria-label="Rust overslaan" className="press h-12 w-12 rounded-2xl bg-accent text-zinc-950 flex items-center justify-center">
                <Icon name="skip" className="w-5 h-5" />
              </button>
            </div>
          ) : flash ? (
            <div className="h-[4.5rem] flex items-center justify-center gap-2 font-bold text-lg anim-pop">
              <Icon name="bolt" /> Rust voorbij, volgende set!
            </div>
          ) : (
            <div className="flex items-center gap-1.5 p-2">
              <span className="w-10 flex justify-center text-zinc-500">
                <Icon name="clock" />
              </span>
              {PRESETS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { unlockAudio(); haptic(10); onStart(s); }}
                  className="press flex-1 h-12 rounded-2xl bg-white/[0.06] font-semibold tabular text-zinc-200"
                >
                  {s < 120 ? `${s}s` : `${s / 60} min`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
