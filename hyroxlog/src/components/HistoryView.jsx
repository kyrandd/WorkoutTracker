import { useState } from 'react';
import { Button, Icon } from './ui';
import { computeGroups, fmtKg, fmtNum, formatDate, formatDuration, formatTime } from '../lib/utils';

export default function HistoryView({ history, onDelete, onRepeat, onSaveAsTemplate }) {
  const [open, setOpen] = useState(null);

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-2 pb-4">
        <h1 className="text-2xl font-bold">Geschiedenis</h1>
        <p className="text-sm text-zinc-500">{history.length} voltooide {history.length === 1 ? 'training' : 'trainingen'}</p>
      </header>

      {history.length === 0 && <p className="text-zinc-500 text-center py-10">Je voltooide trainingen verschijnen hier.</p>}

      <div className="space-y-3">
        {history.map((w) => {
          const isOpen = open === w.id;
          const setCount = w.exercises.reduce((n, e) => n + e.sets.length, 0);
          return (
            <div key={w.id} className="rounded-2xl bg-zinc-900 border border-zinc-800/60 overflow-hidden">
              <button type="button" onClick={() => setOpen(isOpen ? null : w.id)} className="w-full text-left p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold truncate">{w.name}</span>
                  <span className="text-sm text-zinc-500 shrink-0">{formatDate(w.startedAt)}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <Mini label="Duur" value={formatDuration(w.durationMs)} />
                  <Mini label="Volume" value={`${fmtKg(w.volume)} kg`} />
                  <Mini label="Sets" value={setCount} />
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 border-t border-zinc-800/80">
                  <Details workout={w} />
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <Button className="!px-2 text-sm" onClick={() => onRepeat(w)}><Icon name="repeat" className="w-4 h-4" />Herhaal</Button>
                    <Button className="!px-2 text-sm" onClick={() => onSaveAsTemplate(w)}><Icon name="copy" className="w-4 h-4" />Schema</Button>
                    <Button variant="danger" className="!px-2 text-sm" onClick={() => window.confirm('Deze training definitief verwijderen?') && onDelete(w.id)}>
                      <Icon name="trash" className="w-4 h-4" />Wis
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-xl bg-zinc-800/50 py-2">
      <div className="font-semibold tabular text-sm">{value}</div>
      <div className="text-[11px] text-zinc-500">{label}</div>
    </div>
  );
}

function Details({ workout }) {
  const groups = computeGroups(workout.exercises);
  return (
    <div className="mt-3 space-y-3">
      <p className="text-xs text-zinc-500">
        {formatDate(workout.startedAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </p>
      {workout.exercises.map((e, i) => {
        const g = groups[i];
        return (
          <div key={i} className="flex gap-2">
            <span className={`w-1 rounded-full shrink-0 ${g ? g.color.bar : 'bg-zinc-700'}`} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm">
                {e.name}
                {g && <span className={`ml-2 text-[10px] font-bold ${g.color.text}`}>SUPERSET {g.letter}</span>}
              </div>
              <ol className="text-sm text-zinc-400 tabular">
                {e.sets.map((s, j) => (
                  <li key={j}>
                    <span className="text-zinc-600 mr-2">{s.dropset ? 'D' : j + 1}</span>
                    {describeSet(e.type, s)}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function describeSet(type, s) {
  const parts = [];
  if (type === 'strength') {
    parts.push(s.weight !== null ? `${fmtNum(s.weight)} kg × ${fmtNum(s.reps ?? 0)}` : `${fmtNum(s.reps ?? 0)} reps`);
    if (s.rpe !== null) parts.push(`RPE ${fmtNum(s.rpe)}`);
    if (s.dropset) parts.push('dropset');
  } else {
    if (s.weight !== null) parts.push(`${fmtNum(s.weight)} kg`);
    if (s.distance !== null) parts.push(`${fmtNum(s.distance)} m`);
    if (s.reps !== null) parts.push(`${fmtNum(s.reps)} reps`);
    if (s.time !== null) parts.push(formatTime(s.time));
  }
  return parts.join(' · ') || '—';
}
