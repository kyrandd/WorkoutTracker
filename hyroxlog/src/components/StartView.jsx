import { Button, Icon } from './ui';
import { fmtKg, formatDate, formatDuration } from '../lib/utils';

export default function StartView({ templates, history, onStartEmpty, onStartTemplate, onGoTemplates }) {
  const weekStart = startOfWeek();
  const thisWeek = history.filter((w) => w.startedAt >= weekStart);
  const weekVolume = thisWeek.reduce((s, w) => s + (w.volume || 0), 0);
  const last = history[0];

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-2 pb-5">
        <p className="text-sm text-zinc-500">{formatDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="text-3xl font-bold tracking-tight">
          Hyrox<span className="text-accent">Log</span>
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <Stat label="Trainingen deze week" value={thisWeek.length} />
        <Stat label="Volume deze week" value={`${fmtKg(weekVolume)} kg`} />
      </div>

      <Button variant="primary" className="w-full !min-h-16 text-lg" onClick={onStartEmpty}>
        <Icon name="bolt" /> Start lege workout
      </Button>

      <div className="mt-7 flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">Start vanuit schema</h2>
        <button type="button" onClick={onGoTemplates} className="text-sm text-accent h-10 px-2">Beheren</button>
      </div>
      {templates.length === 0 ? (
        <p className="text-zinc-500 text-sm py-4">Nog geen schema's. Maak er een aan via het tabblad Schema's.</p>
      ) : (
        <div className="space-y-2">
          {templates.map((t) => (
            <button key={t.id} type="button" onClick={() => onStartTemplate(t)} className="w-full text-left p-4 rounded-2xl bg-zinc-900 border border-zinc-800/60 active:bg-zinc-800 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{t.name}</div>
                <div className="text-sm text-zinc-500">{t.items.length} oefeningen</div>
              </div>
              <span className="w-11 h-11 rounded-full bg-accent/15 text-accent flex items-center justify-center"><Icon name="play" className="w-5 h-5" /></span>
            </button>
          ))}
        </div>
      )}

      {last && (
        <>
          <h2 className="mt-7 mb-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">Laatste training</h2>
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/60">
            <div className="font-semibold">{last.name}</div>
            <div className="text-sm text-zinc-500">
              {formatDate(last.startedAt)} · {formatDuration(last.durationMs)} · {fmtKg(last.volume)} kg
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800/60">
      <div className="text-2xl font-bold tabular">{value}</div>
      <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
    </div>
  );
}

function startOfWeek() {
  const d = new Date();
  const day = (d.getDay() + 6) % 7; // maandag = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}
