import { Icon } from './ui';
import { haptic } from '../lib/dialog';

const TABS = [
  { id: 'train', label: 'Training', icon: 'dumbbell' },
  { id: 'templates', label: "Schema's", icon: 'list' },
  { id: 'history', label: 'Voortgang', icon: 'chart' },
  { id: 'settings', label: 'Instellingen', icon: 'gear' },
];

export default function TabBar({ tab, onChange, activeWorkout }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/85 backdrop-blur-xl border-t border-white/5 pb-safe">
      <div className="max-w-xl mx-auto grid grid-cols-4 h-[4.25rem] px-2">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { if (!on) haptic(6); onChange(t.id); }}
              className={`press relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${on ? 'text-accent' : 'text-zinc-500'}`}
            >
              <span className={`flex items-center justify-center w-14 h-8 rounded-full transition-colors ${on ? 'bg-accent/15' : ''}`}>
                <Icon name={t.icon} className="w-[22px] h-[22px]" strokeWidth={on ? 2.4 : 2} />
              </span>
              {t.label}
              {t.id === 'train' && activeWorkout && !on && <span className="absolute top-2 right-[28%] w-2 h-2 rounded-full bg-accent ring-2 ring-zinc-950 animate-pulse" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
