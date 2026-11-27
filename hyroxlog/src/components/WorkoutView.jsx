import { Fragment, useEffect, useMemo, useState } from 'react';
import ExerciseCard from './ExerciseCard';
import ExercisePicker from './ExercisePicker';
import { Button, Icon, LinkButton, Sheet, useNow } from './ui';
import { defaultMetrics } from '../lib/exercises';
import {
  buildBestIndex,
  buildLastIndex,
  computeGroups,
  e1rm,
  entriesVolume,
  fmtKg,
  fmtNum,
  formatDuration,
  formatTime,
  isPR,
  moveItem,
  newSet,
  normalizeSet,
  toggleLink,
  uid,
} from '../lib/utils';
import { unlockAudio } from '../lib/sound';
import { confirmDialog, haptic, toast } from '../lib/dialog';

export default function WorkoutView({ workout, exercises, exerciseMap, history, settings, onUpdate, onSave, onDiscard, onStartRest, onCreateExercise }) {
  const [picker, setPicker] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const now = useNow(1000);
  const groups = computeGroups(workout.entries);
  const lastIndex = useMemo(() => buildLastIndex(history), [history]);
  const bestIndex = useMemo(() => buildBestIndex(history), [history]);
  const volume = entriesVolume(workout.entries);
  const totalSets = workout.entries.reduce((n, e) => n + e.sets.length, 0);
  const doneSets = workout.entries.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const progress = totalSets ? doneSets / totalSets : 0;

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
    const ex = exerciseMap.get(entry.exerciseId);
    const type = ex?.type || 'strength';
    const markingDone = !set.done;
    const patch = { done: markingDone, pr: false };

    if (markingDone) {
      for (const k of ['weight', 'reps', 'distance', 'time']) {
        if (set[k] === '' && placeholders[k]) patch[k] = placeholders[k];
      }
      // PR-check t.o.v. geschiedenis én eerdere sets van deze sessie.
      const hist = bestIndex.get(entry.exerciseId);
      if (hist) {
        const best = { e1rm: hist.e1rm, times: { ...hist.times } };
        entry.sets.forEach((s, j) => {
          if (j === setIdx || !s.done || s.warmup) return;
          const n = normalizeSet(s);
          best.e1rm = Math.max(best.e1rm, e1rm(n.weight, n.reps));
          if (n.distance && n.time) {
            const k = String(n.distance);
            if (!best.times[k] || n.time < best.times[k]) best.times[k] = n.time;
          }
        });
        const candidate = normalizeSet({ ...set, ...patch });
        if (isPR(type, candidate, best)) {
          patch.pr = true;
          haptic([30, 40, 30]);
          const what = type === 'strength' ? `${fmtNum(candidate.weight)} kg × ${fmtNum(candidate.reps)}` : `${fmtNum(candidate.distance)} m in ${formatTime(candidate.time)}`;
          toast(`🏆 Nieuw PR · ${ex?.name} · ${what}`, 'pr');
        } else haptic(15);
      } else haptic(15);
    }

    setEntries((list) => list.map((e, i) => (i === entryIdx ? { ...e, sets: e.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)) } : e)));
    const g = groups[entryIdx];
    if (markingDone && settings.autoRest && (!g || g.isLast)) onStartRest(settings.restDefault);
  };

  const openSets = workout.entries.reduce((n, e) => n + e.sets.filter((s) => !s.done && (s.weight || s.reps || s.distance || s.time)).length, 0);
  const prCount = workout.entries.reduce((n, e) => n + e.sets.filter((s) => s.done && s.pr).length, 0);

  return (
    <div>
      <div className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl pt-safe">
        <div className="max-w-xl mx-auto px-4 pb-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <input
              value={workout.name}
              onChange={(e) => onUpdate((w) => ({ ...w, name: e.target.value }))}
              className="w-full bg-transparent text-xl font-bold outline-none truncate"
              aria-label="Naam van de workout"
            />
            <div className="flex items-center gap-3 text-sm text-zinc-400 tabular">
              <span className="inline-flex items-center gap-1 text-accent font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                {formatTime((now - workout.startedAt) / 1000)}
              </span>
              <span>{fmtKg(volume)} kg</span>
              <span>{doneSets}/{totalSets} sets</span>
            </div>
          </div>
          <Button variant="primary" onClick={() => setFinishing(true)}>Klaar</Button>
        </div>
        <div className="h-[3px] bg-white/5">
          <div className="h-full bg-accent transition-[width] duration-500 ease-out shadow-[0_0_12px_rgba(200,245,59,0.8)]" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <div className="max-w-xl mx-auto px-3 pt-4 space-y-3">
        {workout.entries.length === 0 && (
          <div className="anim-rise text-center py-14">
            <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-accent/10 text-accent flex items-center justify-center">
              <Icon name="dumbbell" className="w-8 h-8" />
            </div>
            <p className="font-semibold">Lege workout</p>
            <p className="text-sm text-zinc-500 mt-1">Voeg je eerste oefening toe om te beginnen.</p>
          </div>
        )}
        {workout.entries.map((entry, i) => {
          const g = groups[i];
          return (
            <Fragment key={entry.id}>
              <ExerciseCard
                index={i}
                entry={entry}
                exercise={exerciseMap.get(entry.exerciseId)}
                group={g}
                prev={lastIndex.get(entry.exerciseId)}
                canUp={i > 0}
                canDown={i < workout.entries.length - 1}
                onChange={(next) => setEntries((list) => list.map((e) => (e.id === entry.id ? next : e)))}
                onSetDone={(setIdx, ph) => handleSetDone(i, setIdx, ph)}
                onMove={(dir) => setEntries((list) => moveItem(list, i, dir))}
                onRemove={() => setEntries((list) => list.filter((e) => e.id !== entry.id))}
              />
              {i < workout.entries.length - 1 && <LinkButton linked={g && !g.isLast} color={g?.color} onClick={() => { haptic(10); setEntries((list) => toggleLink(list, i)); }} />}
            </Fragment>
          );
        })}

        <Button variant="secondary" className="w-full !min-h-14 !rounded-3xl" onClick={() => setPicker(true)}>
          <Icon name="plus" /> Oefening toevoegen
        </Button>
        <button
          type="button"
          className="w-full h-12 text-sm text-zinc-500 active:text-red-300"
          onClick={async () => {
            if (await confirmDialog({ title: 'Workout annuleren?', message: 'Alle ingevulde sets van deze sessie gaan verloren.', confirmLabel: 'Ja, annuleren', cancelLabel: 'Verder trainen', danger: true })) onDiscard();
          }}
        >
          Workout annuleren
        </button>
      </div>

      <ExercisePicker open={picker} onClose={() => setPicker(false)} exercises={exercises} onPick={addExercises} onCreateExercise={onCreateExercise} />

      <Sheet open={finishing} onClose={() => setFinishing(false)}>
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-accent text-zinc-950 flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(200,245,59,0.7)]">
            <Icon name="trophy" className="w-7 h-7" />
          </div>
          <h3 className="mt-3 text-2xl font-bold">{doneSets ? 'Sterk gewerkt!' : 'Nog geen sets afgevinkt'}</h3>
          <p className="text-zinc-400 text-sm mt-1">{workout.name}</p>
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2 text-center">
          {[
            ['Duur', formatDuration(now - workout.startedAt)],
            ['Volume', `${fmtKg(volume)}`],
            ['Sets', doneSets],
            ["PR's", prCount],
          ].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-white/5 py-3">
              <div className="text-lg font-bold tabular">{v}</div>
              <div className="text-[11px] text-zinc-500">{l}</div>
            </div>
          ))}
        </div>
        {openSets > 0 && (
          <p className="mt-3 text-sm text-amber-300/90 bg-amber-400/10 rounded-xl px-3 py-2">
            {openSets} ingevulde {openSets === 1 ? 'set is' : 'sets zijn'} niet afgevinkt en {openSets === 1 ? 'wordt' : 'worden'} niet opgeslagen.
          </p>
        )}
        <div className="mt-5 grid gap-2">
          {doneSets > 0 ? (
            <Button variant="primary" className="!min-h-14 text-lg" onClick={() => { setFinishing(false); onSave(); }}>
              Opslaan
            </Button>
          ) : (
            <Button variant="danger" className="!min-h-14" onClick={() => { setFinishing(false); onDiscard(); }}>
              Verwijderen zonder op te slaan
            </Button>
          )}
          <Button onClick={() => setFinishing(false)}>Verder trainen</Button>
        </div>
      </Sheet>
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
        /* niet toegestaan */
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
