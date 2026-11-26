import { Fragment, useEffect, useMemo, useState } from 'react';
import ExerciseCard from './ExerciseCard';
import ExercisePicker from './ExercisePicker';
import { Button, Icon, LinkButton, useNow } from './ui';
import { defaultMetrics } from '../lib/exercises';
import { buildLastIndex, computeGroups, entriesVolume, fmtKg, formatTime, moveItem, newSet, toggleLink, uid } from '../lib/utils';
import { unlockAudio } from '../lib/sound';

export default function WorkoutView({ workout, exercises, exerciseMap, history, settings, onUpdate, onFinish, onCancel, onStartRest, onCreateExercise }) {
  const [picker, setPicker] = useState(false);
  const now = useNow(1000);
  const groups = computeGroups(workout.entries);
  const lastIndex = useMemo(() => buildLastIndex(history), [history]);
  const volume = entriesVolume(workout.entries);
  const doneSets = workout.entries.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  useWakeLock(settings.wakeLock);

  const setEntries = (fn) => onUpdate((w) => ({ ...w, entries: fn(w.entries) }));

  const addExercises = (ids, asSuperset) => {
    const gid = asSuperset ? uid() : null;
    setEntries((list) => [
      ...list,
      ...ids.map((exerciseId) => {
        const ex = exerciseMap.get(exerciseId);
        const prev = lastIndex.get(exerciseId);
        const count = Math.max(1, prev?.sets.length || 3);
        return { id: uid(), exerciseId, groupId: gid, metrics: defaultMetrics(ex), sets: Array.from({ length: count }, newSet) };
      }),
    ]);
  };

  const handleSetDone = (entryIdx, setIdx, placeholders) => {
    unlockAudio();
    const entry = workout.entries[entryIdx];
    const set = entry.sets[setIdx];
    const markingDone = !set.done;
    const patch = { done: markingDone };
    if (markingDone) {
      // Lege velden automatisch invullen met de waarden van de vorige keer.
      for (const k of ['weight', 'reps', 'distance', 'time']) {
        if (set[k] === '' && placeholders[k]) patch[k] = placeholders[k];
      }
    }
    setEntries((list) => list.map((e, i) => (i === entryIdx ? { ...e, sets: e.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)) } : e)));
    const g = groups[entryIdx];
    // In een superset start de rust pas na de laatste oefening van de ronde.
    if (markingDone && settings.autoRest && (!g || g.isLast)) onStartRest(settings.restDefault);
  };

  return (
    <div>
      <div className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur pt-safe border-b border-zinc-900">
        <div className="max-w-xl mx-auto px-4 pb-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <input
              value={workout.name}
              onChange={(e) => onUpdate((w) => ({ ...w, name: e.target.value }))}
              className="w-full bg-transparent text-xl font-bold outline-none truncate"
              aria-label="Naam van de workout"
            />
            <p className="text-sm text-zinc-400 tabular">
              <span className="text-accent">{formatTime((now - workout.startedAt) / 1000)}</span> · {fmtKg(volume)} kg · {doneSets} sets
            </p>
          </div>
          <Button variant="primary" onClick={onFinish}>Voltooien</Button>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-3 pt-4 space-y-3">
        {workout.entries.length === 0 && (
          <div className="text-center text-zinc-500 py-10">
            <Icon name="dumbbell" className="w-10 h-10 mx-auto mb-2 text-zinc-700" />
            Voeg je eerste oefening toe.
          </div>
        )}
        {workout.entries.map((entry, i) => {
          const g = groups[i];
          const linkedToNext = g && !g.isLast;
          return (
            <Fragment key={entry.id}>
              <ExerciseCard
                entry={entry}
                exercise={exerciseMap.get(entry.exerciseId)}
                group={g}
                prev={lastIndex.get(entry.exerciseId)}
                canUp={i > 0}
                canDown={i < workout.entries.length - 1}
                onChange={(next) => setEntries((list) => list.map((e) => (e.id === entry.id ? next : e)))}
                onSetDone={(setIdx, ph) => handleSetDone(i, setIdx, ph)}
                onMove={(dir) => setEntries((list) => moveItem(list, i, dir))}
                onRemove={() => window.confirm('Oefening verwijderen uit deze workout?') && setEntries((list) => list.filter((e) => e.id !== entry.id))}
              />
              {i < workout.entries.length - 1 && (
                <LinkButton linked={linkedToNext} color={g?.color} onClick={() => setEntries((list) => toggleLink(list, i))} />
              )}
            </Fragment>
          );
        })}

        <Button variant="secondary" className="w-full !min-h-14 border border-dashed border-zinc-700" onClick={() => setPicker(true)}>
          <Icon name="plus" /> Oefening toevoegen
        </Button>
        <Button variant="danger" className="w-full" onClick={onCancel}>Workout annuleren</Button>
      </div>

      <ExercisePicker open={picker} onClose={() => setPicker(false)} exercises={exercises} onPick={addExercises} onCreateExercise={onCreateExercise} />
    </div>
  );
}

/** Houdt het scherm aan tijdens het trainen (iOS 16.4+, Chrome). */
function useWakeLock(enabled) {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return;
    let lock = null;
    let cancelled = false;
    const request = async () => {
      try {
        lock = await navigator.wakeLock.request('screen');
        if (cancelled) lock.release();
      } catch {
        /* niet toegestaan, geen probleem */
      }
    };
    const onVisible = () => document.visibilityState === 'visible' && request();
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  }, [enabled]);
}
