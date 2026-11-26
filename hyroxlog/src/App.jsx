import { useCallback, useEffect, useMemo, useState } from 'react';
import TabBar from './components/TabBar';
import StartView from './components/StartView';
import WorkoutView from './components/WorkoutView';
import TemplatesView from './components/TemplatesView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';
import RestTimer from './components/RestTimer';
import { load, save, clearAll, requestPersistence } from './lib/storage';
import { BUILTIN_EXERCISES, defaultMetrics, makeExampleTemplate } from './lib/exercises';
import { downloadJSON, entriesVolume, newSet, normalizeSet, uid } from './lib/utils';
import { beep } from './lib/sound';

const DEFAULT_SETTINGS = { restDefault: 90, autoRest: true, sound: true, wakeLock: true };
const EXPORT_VERSION = 1;

function usePersistent(key, initial) {
  const [value, setValue] = useState(() => load(key, typeof initial === 'function' ? initial() : initial));
  useEffect(() => save(key, value), [key, value]);
  return [value, setValue];
}

export default function App() {
  const [tab, setTab] = useState('train');
  const [customExercises, setCustomExercises] = usePersistent('customExercises', []);
  // Het voorbeeldschema wordt alleen bij het allereerste gebruik toegevoegd.
  const [templates, setTemplates] = usePersistent('templates', () => (load('seeded', false) ? [] : [makeExampleTemplate()]));
  const [history, setHistory] = usePersistent('history', []);
  const [active, setActive] = usePersistent('active', null);
  const [settings, setSettings] = usePersistent('settings', DEFAULT_SETTINGS);
  const [rest, setRest] = useState(null); // { endsAt, duration }
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    save('seeded', true);
    requestPersistence();
  }, []);

  const cfg = { ...DEFAULT_SETTINGS, ...settings };
  const exercises = useMemo(() => [...BUILTIN_EXERCISES, ...customExercises], [customExercises]);
  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  // ---------- Rusttimer ----------
  const startRest = useCallback((seconds) => {
    setFlash(false);
    setRest({ endsAt: Date.now() + seconds * 1000, duration: seconds });
  }, []);

  useEffect(() => {
    if (!rest) return;
    const ms = rest.endsAt - Date.now();
    const id = setTimeout(() => {
      setRest(null);
      setFlash(true);
      if (cfg.sound) {
        beep();
        navigator.vibrate?.([200, 100, 200]);
      }
      setTimeout(() => setFlash(false), 3000);
    }, Math.max(0, ms));
    return () => clearTimeout(id);
  }, [rest, cfg.sound]);

  const adjustRest = (delta) =>
    setRest((r) => {
      if (!r) return r;
      const endsAt = Math.max(Date.now() + 1000, r.endsAt + delta * 1000);
      return { endsAt, duration: Math.max(r.duration, Math.round((endsAt - Date.now()) / 1000)) };
    });

  // ---------- Workouts ----------
  const beginWorkout = (name, entries, templateId = null) => {
    if (active && !window.confirm('Er loopt al een workout. Wil je die vervangen? De huidige wordt niet opgeslagen.')) return;
    setActive({ id: uid(), name, templateId, startedAt: Date.now(), entries });
    setRest(null);
    setTab('train');
  };

  const entriesFromItems = (items) =>
    items.map((it) => {
      const ex = exerciseMap.get(it.exerciseId);
      return {
        id: uid(),
        exerciseId: it.exerciseId,
        groupId: it.groupId || null,
        metrics: it.metrics || defaultMetrics(ex),
        sets: Array.from({ length: Math.max(1, it.sets || 1) }, newSet),
      };
    });

  const startTemplate = (t) => beginWorkout(t.name, entriesFromItems(t.items), t.id);
  const startEmpty = () => beginWorkout('Workout', []);

  const updateActive = (fn) => setActive((w) => (w ? fn(w) : w));

  const finishWorkout = () => {
    const done = active.entries.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
    const open = active.entries.reduce((n, e) => n + e.sets.filter((s) => !s.done && (s.weight || s.reps || s.distance || s.time)).length, 0);
    if (!done) {
      if (window.confirm('Je hebt nog geen sets afgevinkt. Workout verwijderen zonder op te slaan?')) {
        setActive(null);
        setRest(null);
      }
      return;
    }
    const warn = open ? `\n\nLet op: ${open} ingevulde set(s) zijn niet afgevinkt en worden niet opgeslagen.` : '';
    if (!window.confirm(`Workout voltooien en opslaan?${warn}`)) return;

    const endedAt = Date.now();
    const record = {
      id: active.id,
      name: active.name.trim() || 'Workout',
      templateId: active.templateId,
      startedAt: active.startedAt,
      endedAt,
      durationMs: endedAt - active.startedAt,
      volume: Math.round(entriesVolume(active.entries)),
      exercises: active.entries
        .map((e) => {
          const ex = exerciseMap.get(e.exerciseId);
          return {
            exerciseId: e.exerciseId,
            name: ex?.name || 'Onbekende oefening',
            type: ex?.type || 'strength',
            groupId: e.groupId,
            metrics: e.metrics,
            sets: e.sets.filter((s) => s.done).map(normalizeSet),
          };
        })
        .filter((e) => e.sets.length),
    };
    setHistory((h) => [record, ...h]);
    setActive(null);
    setRest(null);
    setTab('history');
  };

  const cancelWorkout = () => {
    if (window.confirm('Workout annuleren? Alle ingevulde sets van deze sessie gaan verloren.')) {
      setActive(null);
      setRest(null);
    }
  };

  // ---------- Schema's ----------
  const saveTemplate = (t) => setTemplates((list) => (list.some((x) => x.id === t.id) ? list.map((x) => (x.id === t.id ? t : x)) : [...list, t]));
  const deleteTemplate = (id) => setTemplates((list) => list.filter((t) => t.id !== id));

  const itemsFromHistory = (w) => w.exercises.map((e) => ({ id: uid(), exerciseId: e.exerciseId, sets: e.sets.length, groupId: e.groupId, metrics: e.metrics }));

  const saveHistoryAsTemplate = (w) => {
    const name = window.prompt('Naam van het nieuwe schema', w.name);
    if (name === null) return;
    saveTemplate({ id: uid(), name: name.trim() || w.name, createdAt: Date.now(), items: itemsFromHistory(w) });
    setTab('templates');
  };

  // ---------- Back-up ----------
  const exportData = async () => {
    const data = { app: 'hyroxlog', version: EXPORT_VERSION, exportedAt: new Date().toISOString(), customExercises, templates, history, settings: cfg };
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const filename = `hyroxlog-backup-${stamp}.json`;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    try {
      const file = new File([JSON.stringify(data, null, 2)], filename, { type: 'application/json' });
      if (isTouch && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'HyroxLog back-up' });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    downloadJSON(data, filename);
  };

  const importData = (data) => {
    if (!data || typeof data !== 'object' || !Array.isArray(data.history) || !Array.isArray(data.templates)) {
      throw new Error('dit is geen geldig HyroxLog-back-upbestand.');
    }
    const msg = `Back-up importeren met ${data.history.length} trainingen en ${data.templates.length} schema's?\n\nDit VERVANGT je huidige data op dit toestel.`;
    if (!window.confirm(msg)) return null;
    setCustomExercises(Array.isArray(data.customExercises) ? data.customExercises : []);
    setTemplates(data.templates);
    setHistory([...data.history].sort((a, b) => b.startedAt - a.startedAt));
    if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    return `Import geslaagd: ${data.history.length} trainingen en ${data.templates.length} schema's.`;
  };

  const resetAll = () => {
    if (!window.confirm('Weet je het zeker? Alle trainingen, schema\'s en instellingen worden gewist.')) return;
    if (!window.confirm('Laatste bevestiging: dit kan niet ongedaan worden gemaakt. Maak eerst een export als je twijfelt.')) return;
    clearAll();
    save('seeded', true);
    setCustomExercises([]);
    setTemplates([]);
    setHistory([]);
    setActive(null);
    setSettings(DEFAULT_SETTINGS);
  };

  const addCustomExercise = (ex) => setCustomExercises((list) => [...list, ex]);

  const showTimer = !!active || !!rest || flash;

  return (
    <div className="min-h-screen" style={{ paddingBottom: showTimer ? 'calc(10rem + env(safe-area-inset-bottom))' : 'calc(5.5rem + env(safe-area-inset-bottom))' }}>
      {tab === 'train' &&
        (active ? (
          <WorkoutView
            workout={active}
            exercises={exercises}
            exerciseMap={exerciseMap}
            history={history}
            settings={cfg}
            onUpdate={updateActive}
            onFinish={finishWorkout}
            onCancel={cancelWorkout}
            onStartRest={startRest}
            onCreateExercise={addCustomExercise}
          />
        ) : (
          <StartView templates={templates} history={history} onStartEmpty={startEmpty} onStartTemplate={startTemplate} onGoTemplates={() => setTab('templates')} />
        ))}
      {tab === 'templates' && (
        <TemplatesView
          templates={templates}
          exercises={exercises}
          exerciseMap={exerciseMap}
          onSave={saveTemplate}
          onDelete={deleteTemplate}
          onStart={startTemplate}
          onCreateExercise={addCustomExercise}
        />
      )}
      {tab === 'history' && (
        <HistoryView
          history={history}
          onDelete={(id) => setHistory((h) => h.filter((w) => w.id !== id))}
          onRepeat={(w) => beginWorkout(w.name, entriesFromItems(itemsFromHistory(w)), w.templateId)}
          onSaveAsTemplate={saveHistoryAsTemplate}
        />
      )}
      {tab === 'settings' && (
        <SettingsView
          settings={cfg}
          setSettings={setSettings}
          customExercises={customExercises}
          onDeleteExercise={(id) => setCustomExercises((list) => list.filter((e) => e.id !== id))}
          onExport={exportData}
          onImport={importData}
          onReset={resetAll}
          stats={{ history: history.length, templates: templates.length, custom: customExercises.length }}
        />
      )}

      {showTimer && <RestTimer rest={rest} flash={flash} onStart={startRest} onAdjust={adjustRest} onStop={() => setRest(null)} />}
      <TabBar tab={tab} onChange={setTab} activeWorkout={!!active} />
    </div>
  );
}
