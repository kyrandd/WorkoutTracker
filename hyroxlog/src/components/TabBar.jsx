import { Icon } from './ui';

const TABS = [
  { id: 'train', label: 'Training', icon: 'dumbbell' },
  { id: 'templates', label: "Schema's", icon: 'list' },
  { id: 'history', label: 'Geschiedenis', icon: 'clock' },
  { id: 'settings', label: 'Instellingen', icon: 'gear' },
];

export default function TabBar({ tab, onChange, activeWorkout }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur border-t border-zinc-900 pb-safe">
      <div className="max-w-xl mx-auto grid grid-cols-4 h-16">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => onChange(t.id)} className={`relative flex flex-col items-center justify-center gap-1 text-[11px] ${tab === t.id ? 'text-accent' : 'text-zinc-500'}`}>
            <Icon name={t.icon} className="w-6 h-6" />
            {t.label}
            {t.id === 'train' && activeWorkout && tab !== 'train' && <span className="absolute top-2 right-[30%] w-2 h-2 rounded-full bg-accent animate-pulse" />}
          </button>
        ))}
      </div>
    </nav>
  );
}
