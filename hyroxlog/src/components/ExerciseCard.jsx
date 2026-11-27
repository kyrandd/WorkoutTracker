import { useState } from 'react';
import { Icon, IconButton, Sheet, SheetItem, SupersetBadge } from './ui';
import { ALL_METRICS, METRIC_LABELS } from '../lib/exercises';
import { formatTime, newSet, parseTime, setToInput, summarizeSets } from '../lib/utils';
import { confirmDialog, haptic } from '../lib/dialog';

const inputCls =
  'w-full h-12 min-w-0 rounded-xl bg-white/[0.05] text-center text-[17px] font-medium tabular outline-none ring-1 ring-inset ring-transparent focus:ring-accent focus:bg-white/[0.08] placeholder:text-zinc-600 placeholder:font-normal transition';

export default function ExerciseCard({ entry, exercise, group, prev, onChange, onSetDone, onRemove, onMove, canUp, canDown, index }) {
  const [menu, setMenu] = useState(false);
  const [setMenuIdx, setSetMenuIdx] = useState(null);
  const type = exercise?.type || 'strength';
  const metrics = type === 'hyrox' ? entry.metrics : ['weight', 'reps'];
  const doneCount = entry.sets.filter((s) => s.done).length;
  const allDone = entry.sets.length > 0 && doneCount === entry.sets.length;

  const updateSet = (idx, patch) => onChange({ ...entry, sets: entry.sets.map((s, i) => (i === idx ? { ...s, ...patch } : s)) });
  const addSet = () => {
    haptic(8);
    const last = entry.sets[entry.sets.length - 1];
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

  const cols = type === 'strength' ? '2.75rem minmax(0,1fr) minmax(0,1fr) 3.5rem 3.25rem' : `2.75rem repeat(${metrics.length}, minmax(0,1fr)) 3.25rem`;
  const activeSet = setMenuIdx !== null ? entry.sets[setMenuIdx] : null;

  return (
    <div
      className={`anim-rise relative rounded-3xl overflow-hidden transition-colors ${allDone ? 'bg-zinc-900/60' : 'bg-zinc-900'} ring-1 ring-inset ${group ? group.color.ring : 'ring-white/[0.06]'}`}
      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      {group && <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${group.color.bar}`} />}
      <div className={`p-3.5 ${group ? 'pl-5' : ''}`}>
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              {group && <SupersetBadge group={group} />}
              {type === 'hyrox' && !group && <span className="text-[10px] font-bold tracking-[0.12em] text-accent/90">HYROX</span>}
            </div>
            <h3 className={`text-[19px] font-semibold leading-tight truncate ${allDone ? 'text-zinc-400' : ''}`}>{exercise?.name || 'Onbekende oefening'}</h3>
            <p className="text-[13px] mt-0.5 truncate">
              {prev ? (
                <>
                  <span className="text-zinc-500">Vorige · </span>
                  <span className="text-zinc-300">{summarizeSets(type, prev.sets)}</span>
                </>
              ) : (
                <span className="text-zinc-600">Eerste keer, zet een basis neer</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <span className={`text-xs font-bold tabular px-2 h-7 rounded-full inline-flex items-center gap-1 ${allDone ? 'bg-accent text-zinc-950' : 'bg-white/5 text-zinc-400'}`}>
              {allDone && <Icon name="check" className="w-3.5 h-3.5" strokeWidth={3} />}
              {doneCount}/{entry.sets.length}
            </span>
            <IconButton name="dots" label="Opties" onClick={() => setMenu(true)} />
          </div>
        </div>

        <div className="mt-3 grid gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500" style={{ gridTemplateColumns: cols }}>
          <span className="text-center">Set</span>
          {type === 'strength' ? (
            <>
              <span className="text-center">kg</span>
              <span className="text-center">Reps</span>
              <span className="text-center">RPE</span>
            </>
          ) : (
            metrics.map((m) => (
              <span key={m} className="text-center">{m === 'time' ? 'Tijd' : METRIC_LABELS[m]}</span>
            ))
          )}
          <span />
        </div>

        <div className="mt-1.5 space-y-1.5">
          {entry.sets.map((set, idx) => {
            const ph = placeholderFor(idx);
            const label = set.warmup ? 'W' : set.dropset ? 'D' : idx + 1 - entry.sets.slice(0, idx).filter((s) => s.warmup).length;
            const labelTone = set.warmup ? 'text-amber-300 bg-amber-400/10' : set.dropset ? 'text-fuchsia-300 bg-fuchsia-400/10' : 'text-zinc-300 bg-white/[0.04]';
            return (
              <div key={set.id} className={`relative grid gap-2 items-center rounded-2xl transition-colors duration-300 ${set.done ? 'bg-accent/[0.09]' : ''}`} style={{ gridTemplateColumns: cols }}>
                <button type="button" onClick={() => setSetMenuIdx(idx)} className={`press relative h-12 rounded-xl text-sm font-bold tabular ${labelTone}`} aria-label={`Set ${idx + 1} opties`}>
                  {label}
                  {set.pr && <Icon name="trophy" className="absolute -top-1 -right-1 w-4 h-4 text-amber-300 drop-shadow" strokeWidth={2.5} />}
                </button>
                {type === 'strength' ? (
                  <>
                    <input className={inputCls} inputMode="decimal" placeholder={ph.weight || '—'} value={set.weight} onChange={(e) => updateSet(idx, { weight: e.target.value })} />
                    <input className={inputCls} inputMode="numeric" placeholder={ph.reps || '—'} value={set.reps} onChange={(e) => updateSet(idx, { reps: e.target.value })} />
                    <input className={`${inputCls} text-sm`} inputMode="decimal" placeholder={ph.rpe || '·'} value={set.rpe} onChange={(e) => updateSet(idx, { rpe: e.target.value })} />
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
                      <input key={m} className={inputCls} inputMode={m === 'reps' ? 'numeric' : 'decimal'} placeholder={ph[m] || '—'} value={set[m]} onChange={(e) => updateSet(idx, { [m]: e.target.value })} />
                    )
                  )
                )}
                <button
                  type="button"
                  onClick={() => onSetDone(idx, ph)}
                  className={`press h-12 rounded-xl flex items-center justify-center ${set.done ? 'bg-accent text-zinc-950 anim-pop shadow-[0_6px_18px_-6px_rgba(200,245,59,0.7)]' : 'bg-white/[0.06] text-zinc-500'}`}
                  aria-label={set.done ? 'Set ongedaan maken' : 'Set voltooien'}
                >
                  <Icon name="check" className="w-6 h-6" strokeWidth={3} />
                </button>
              </div>
            );
          })}
        </div>

        <button type="button" onClick={addSet} className="press mt-2.5 w-full h-11 rounded-2xl text-sm font-semibold text-zinc-400 border border-dashed border-white/10 inline-flex items-center justify-center gap-2 active:bg-white/5">
          <Icon name="plus" className="w-4 h-4" /> Set toevoegen
        </button>
      </div>

      {/* Opties voor de oefening */}
      <Sheet open={menu} onClose={() => setMenu(false)} title={exercise?.name}>
        {type === 'hyrox' && (
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Velden om te loggen</p>
            <div className="flex flex-wrap gap-2">
              {ALL_METRICS.map((m) => (
                <button key={m} type="button" onClick={() => toggleMetric(m)} className={`press px-4 h-10 rounded-full text-sm font-semibold ${entry.metrics.includes(m) ? 'bg-accent text-zinc-950' : 'bg-white/5 text-zinc-300'}`}>
                  {METRIC_LABELS[m]}
                </button>
              ))}
            </div>
          </div>
        )}
        <SheetItem icon="up" label="Naar boven" onClick={() => { onMove(-1); setMenu(false); }} />
        <SheetItem icon="down" label="Naar beneden" onClick={() => { onMove(1); setMenu(false); }} />
        <SheetItem
          icon="trash"
          tone="danger"
          label="Oefening verwijderen"
          onClick={async () => {
            setMenu(false);
            if (await confirmDialog({ title: 'Oefening verwijderen?', message: `${exercise?.name} en alle sets van deze sessie worden verwijderd.`, confirmLabel: 'Verwijderen', danger: true })) onRemove();
          }}
        />
      </Sheet>

      {/* Opties voor één set */}
      <Sheet open={setMenuIdx !== null} onClose={() => setSetMenuIdx(null)} title={`Set ${setMenuIdx !== null ? setMenuIdx + 1 : ''}`}>
        {activeSet && (
          <>
            <SheetItem icon="bolt" label="Normale set" active={!activeSet.warmup && !activeSet.dropset} onClick={() => { updateSet(setMenuIdx, { warmup: false, dropset: false }); setSetMenuIdx(null); }} />
            <SheetItem icon="flame" tone="amber" label="Opwarmset (telt niet mee in volume)" active={activeSet.warmup} onClick={() => { updateSet(setMenuIdx, { warmup: true, dropset: false }); setSetMenuIdx(null); }} />
            {type === 'strength' && (
              <SheetItem icon="down" tone="fuchsia" label="Dropset" active={activeSet.dropset} onClick={() => { updateSet(setMenuIdx, { dropset: true, warmup: false }); setSetMenuIdx(null); }} />
            )}
            <div className="h-px bg-white/5 my-2" />
            <SheetItem icon="trash" tone="danger" label="Set verwijderen" onClick={() => { removeSet(setMenuIdx); setSetMenuIdx(null); }} />
          </>
        )}
      </Sheet>
    </div>
  );
}
