import { useState } from 'react';
import { Icon, IconButton, SupersetBadge } from './ui';
import { ALL_METRICS, METRIC_LABELS } from '../lib/exercises';
import { formatDate, formatTime, newSet, parseTime, setToInput, summarizeSets } from '../lib/utils';

const inputCls =
  'w-full h-12 min-w-0 rounded-lg bg-zinc-800/80 text-center text-base tabular outline-none border border-transparent focus:border-accent placeholder:text-zinc-600';

export default function ExerciseCard({ entry, exercise, group, prev, onChange, onSetDone, onRemove, onMove, canUp, canDown }) {
  const [menu, setMenu] = useState(false);
  const type = exercise?.type || 'strength';
  const metrics = type === 'hyrox' ? entry.metrics : ['weight', 'reps'];

  const updateSet = (idx, patch) => onChange({ ...entry, sets: entry.sets.map((s, i) => (i === idx ? { ...s, ...patch } : s)) });
  const addSet = () => {
    const last = entry.sets[entry.sets.length - 1];
    // Neem de waarden van de vorige set over als startpunt (niet afgevinkt).
    const base = newSet();
    if (last) Object.assign(base, { weight: last.weight, reps: last.reps, distance: last.distance, time: last.time });
    onChange({ ...entry, sets: [...entry.sets, base] });
  };
  const removeSet = (idx) => onChange({ ...entry, sets: entry.sets.filter((_, i) => i !== idx) });
  const toggleMetric = (m) => {
    const has = entry.metrics.includes(m);
    const next = has ? entry.metrics.filter((x) => x !== m) : ALL_METRICS.filter((x) => entry.metrics.includes(x) || x === m);
    if (next.length) onChange({ ...entry, metrics: next });
  };

  const placeholderFor = (idx) => setToInput(prev?.sets[Math.min(idx, prev.sets.length - 1)]);

  const cols =
    type === 'strength'
      ? '2rem minmax(0,1fr) minmax(0,1fr) 3.25rem 2.5rem 3rem'
      : `2rem repeat(${metrics.length}, minmax(0,1fr)) 3rem`;

  return (
    <div className={`relative rounded-2xl bg-zinc-900 overflow-hidden ${group ? `border ${group.color.border}` : 'border border-zinc-800/60'}`}>
      {group && <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${group.color.bar}`} />}
      <div className={`p-3 ${group ? 'pl-4' : ''}`}>
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            {group && <SupersetBadge group={group} />}
            <h3 className="text-lg font-semibold leading-tight mt-0.5 truncate">{exercise?.name || 'Onbekende oefening'}</h3>
            <p className="text-sm text-zinc-400 truncate">
              {prev ? (
                <>
                  <span className="text-zinc-500">Vorige ({formatDate(prev.date, { day: 'numeric', month: 'short' })}):</span>{' '}
                  <span className="text-accent/90">{summarizeSets(type, prev.sets)}</span>
                </>
              ) : (
                <span className="text-zinc-600">Nog geen eerdere data</span>
              )}
            </p>
          </div>
          <IconButton name="dots" label="Opties" onClick={() => setMenu((m) => !m)} />
        </div>

        {menu && (
          <div className="mt-2 p-2 rounded-xl bg-zinc-800/70 space-y-2">
            {type === 'hyrox' && (
              <div>
                <p className="text-xs text-zinc-400 px-1 mb-1">Velden</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_METRICS.map((m) => (
                    <button key={m} type="button" onClick={() => toggleMetric(m)} className={`px-3 h-9 rounded-full text-sm ${entry.metrics.includes(m) ? 'bg-accent text-zinc-950 font-semibold' : 'bg-zinc-900 text-zinc-300'}`}>
                      {METRIC_LABELS[m]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button type="button" disabled={!canUp} onClick={() => onMove(-1)} className="flex-1 h-11 rounded-lg bg-zinc-900 disabled:opacity-30 inline-flex items-center justify-center gap-1"><Icon name="up" className="w-4 h-4" />Omhoog</button>
              <button type="button" disabled={!canDown} onClick={() => onMove(1)} className="flex-1 h-11 rounded-lg bg-zinc-900 disabled:opacity-30 inline-flex items-center justify-center gap-1"><Icon name="down" className="w-4 h-4" />Omlaag</button>
              <button type="button" onClick={onRemove} className="flex-1 h-11 rounded-lg bg-red-500/15 text-red-300 inline-flex items-center justify-center gap-1"><Icon name="trash" className="w-4 h-4" />Verwijder</button>
            </div>
          </div>
        )}

        <div className="mt-3 grid gap-1.5 text-[11px] uppercase tracking-wider text-zinc-500 px-0.5" style={{ gridTemplateColumns: cols }}>
          <span className="text-center">Set</span>
          {type === 'strength' ? (
            <>
              <span className="text-center">kg</span>
              <span className="text-center">Reps</span>
              <span className="text-center">RPE</span>
              <span className="text-center">Drop</span>
            </>
          ) : (
            metrics.map((m) => (
              <span key={m} className="text-center">{m === 'time' ? 'mm:ss' : METRIC_LABELS[m]}</span>
            ))
          )}
          <span />
        </div>

        <div className="mt-1 space-y-1.5">
          {entry.sets.map((set, idx) => {
            const ph = placeholderFor(idx);
            return (
              <div key={set.id} className={`grid gap-1.5 items-center rounded-xl p-0.5 transition ${set.done ? 'bg-accent/10' : ''}`} style={{ gridTemplateColumns: cols }}>
                <button
                  type="button"
                  onClick={() => window.confirm(`Set ${idx + 1} verwijderen?`) && removeSet(idx)}
                  className={`h-12 rounded-lg text-sm font-semibold tabular ${set.dropset ? 'text-fuchsia-300' : 'text-zinc-400'}`}
                  aria-label={`Set ${idx + 1}, tik om te verwijderen`}
                >
                  {set.dropset ? 'D' : idx + 1}
                </button>
                {type === 'strength' ? (
                  <>
                    <input className={inputCls} inputMode="decimal" placeholder={ph.weight || 'kg'} value={set.weight} onChange={(e) => updateSet(idx, { weight: e.target.value })} />
                    <input className={inputCls} inputMode="numeric" placeholder={ph.reps || 'reps'} value={set.reps} onChange={(e) => updateSet(idx, { reps: e.target.value })} />
                    <input className={inputCls} inputMode="decimal" placeholder={ph.rpe || '–'} value={set.rpe} onChange={(e) => updateSet(idx, { rpe: e.target.value })} />
                    <button
                      type="button"
                      onClick={() => updateSet(idx, { dropset: !set.dropset })}
                      className={`h-12 rounded-lg text-xs font-bold ${set.dropset ? 'bg-fuchsia-500/25 text-fuchsia-200' : 'bg-zinc-800/80 text-zinc-500'}`}
                      aria-pressed={set.dropset}
                    >
                      D
                    </button>
                  </>
                ) : (
                  metrics.map((m) =>
                    m === 'time' ? (
                      <input
                        key={m}
                        className={inputCls}
                        inputMode="numeric"
                        placeholder={ph.time || '0:00'}
                        value={set.time}
                        onChange={(e) => updateSet(idx, { time: e.target.value })}
                        onBlur={(e) => {
                          const t = parseTime(e.target.value);
                          updateSet(idx, { time: t === null ? '' : formatTime(t) });
                        }}
                      />
                    ) : (
                      <input
                        key={m}
                        className={inputCls}
                        inputMode={m === 'reps' ? 'numeric' : 'decimal'}
                        placeholder={ph[m] || METRIC_LABELS[m]}
                        value={set[m]}
                        onChange={(e) => updateSet(idx, { [m]: e.target.value })}
                      />
                    )
                  )
                )}
                <button
                  type="button"
                  onClick={() => onSetDone(idx, ph)}
                  className={`h-12 rounded-lg flex items-center justify-center transition ${set.done ? 'bg-accent text-zinc-950' : 'bg-zinc-800 text-zinc-400 active:bg-zinc-700'}`}
                  aria-label={set.done ? 'Set ongedaan maken' : 'Set voltooien'}
                >
                  <Icon name="check" className="w-6 h-6" strokeWidth={3} />
                </button>
              </div>
            );
          })}
        </div>

        <button type="button" onClick={addSet} className="mt-2 w-full h-11 rounded-xl bg-zinc-800/60 text-zinc-300 inline-flex items-center justify-center gap-2 active:bg-zinc-800">
          <Icon name="plus" className="w-4 h-4" /> Set toevoegen
        </button>
      </div>
    </div>
  );
}
