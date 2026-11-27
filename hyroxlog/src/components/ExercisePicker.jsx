import { useMemo, useState } from 'react';
import { Button, Icon, Modal } from './ui';
import { ALL_METRICS, CATEGORIES, METRIC_LABELS } from '../lib/exercises';
import { uid } from '../lib/utils';

const FILTERS = ['Alles', 'Kracht', 'HYROX', ...CATEGORIES.filter((c) => c !== 'HYROX')];

export default function ExercisePicker({ open, onClose, exercises, onPick, onCreateExercise }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Alles');
  const [selected, setSelected] = useState([]);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises
      .filter((e) => {
        if (filter === 'Kracht') return e.type === 'strength';
        if (filter === 'HYROX') return e.type === 'hyrox';
        if (filter !== 'Alles') return e.category === filter;
        return true;
      })
      .filter((e) => !q || e.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'nl'));
  }, [exercises, query, filter]);

  const close = () => {
    setSelected([]);
    setQuery('');
    setCreating(false);
    onClose();
  };

  const confirm = (asSuperset) => {
    onPick(selected, asSuperset);
    close();
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <Modal
      open={open}
      onClose={close}
      title={creating ? 'Eigen oefening' : 'Oefening kiezen'}
      footer={
        !creating && (
          <div className="flex gap-2">
            <Button variant="primary" className="flex-1" disabled={!selected.length} onClick={() => confirm(false)}>
              Toevoegen{selected.length ? ` (${selected.length})` : ''}
            </Button>
            {selected.length >= 2 && (
              <Button className="flex-1 !bg-sky-400/15 !text-sky-200 !ring-sky-400/30" onClick={() => confirm(true)}>
                <Icon name="link" className="w-4 h-4" /> Als superset
              </Button>
            )}
          </div>
        )
      }
    >
      {creating ? (
        <CreateExercise
          initialName={query}
          onCancel={() => setCreating(false)}
          onSave={(ex) => {
            onCreateExercise(ex);
            setSelected((s) => [...s, ex.id]);
            setCreating(false);
            setQuery('');
          }}
        />
      ) : (
        <>
          <div className="relative">
            <Icon name="search" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek oefening…"
              className="w-full h-12 pl-10 pr-3 rounded-2xl bg-white/5 ring-1 ring-white/10 outline-none focus:ring-accent"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-3 -mx-4 px-4">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`press shrink-0 px-3.5 h-9 rounded-full text-sm font-medium ${filter === f ? 'bg-accent text-zinc-950 font-semibold' : 'bg-white/5 text-zinc-300'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="press w-full flex items-center gap-3 px-4 h-14 rounded-2xl border border-dashed border-white/15 text-zinc-300 mb-2"
          >
            <Icon name="plus" /> Eigen oefening toevoegen{query ? `: “${query}”` : ''}
          </button>
          <ul className="divide-y divide-white/[0.04]">
            {list.map((e) => {
              const idx = selected.indexOf(e.id);
              const on = idx !== -1;
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => toggle(e.id)} className="w-full flex items-center gap-3 py-3 text-left">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition ${
                        on ? 'bg-accent text-zinc-950 anim-pop' : 'ring-1 ring-inset ring-white/15'
                      }`}
                    >
                      {on ? idx + 1 : ''}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block truncate">{e.name}</span>
                      <span className="block text-xs text-zinc-500">
                        {e.category}
                        {e.custom ? ' · eigen' : ''}
                      </span>
                    </span>
                    {e.type === 'hyrox' && <span className="text-[10px] font-bold text-accent border border-accent/40 rounded px-1.5 py-0.5">HYROX</span>}
                  </button>
                </li>
              );
            })}
            {!list.length && <li className="py-8 text-center text-zinc-500">Geen oefeningen gevonden.</li>}
          </ul>
        </>
      )}
    </Modal>
  );
}

function CreateExercise({ initialName, onSave, onCancel }) {
  const [name, setName] = useState(initialName || '');
  const [type, setType] = useState('strength');
  const [category, setCategory] = useState('Borst');
  const [metrics, setMetrics] = useState(['distance', 'time']);

  const save = () => {
    if (!name.trim()) return;
    onSave({
      id: `custom-${uid()}`,
      name: name.trim(),
      type,
      category: type === 'hyrox' && !['HYROX', 'Cardio'].includes(category) ? 'HYROX' : category,
      metrics: type === 'hyrox' ? (metrics.length ? metrics : ['time']) : undefined,
      custom: true,
    });
  };

  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm text-zinc-400">Naam</span>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full h-12 px-4 rounded-2xl bg-white/5 ring-1 ring-white/10 outline-none focus:ring-accent" />
      </label>
      <div>
        <span className="text-sm text-zinc-400">Type</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {[
            ['strength', 'Kracht'],
            ['hyrox', 'HYROX / cardio'],
          ].map(([v, l]) => (
            <button key={v} type="button" onClick={() => { setType(v); setCategory(v === 'hyrox' ? 'HYROX' : 'Borst'); }} className={`h-12 rounded-xl ${type === v ? 'bg-accent text-zinc-950 font-semibold' : 'bg-zinc-900'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="text-sm text-zinc-400">Categorie</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {(type === 'hyrox' ? ['HYROX', 'Cardio'] : CATEGORIES.filter((c) => !['HYROX', 'Cardio'].includes(c))).map((c) => (
            <button key={c} type="button" onClick={() => setCategory(c)} className={`px-3 h-10 rounded-full text-sm ${category === c ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {type === 'hyrox' && (
        <div>
          <span className="text-sm text-zinc-400">Velden om te loggen</span>
          <div className="mt-1 flex flex-wrap gap-2">
            {ALL_METRICS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetrics((ms) => (ms.includes(m) ? ms.filter((x) => x !== m) : ALL_METRICS.filter((x) => ms.includes(x) || x === m)))}
                className={`px-3 h-10 rounded-full text-sm ${metrics.includes(m) ? 'bg-accent text-zinc-950 font-semibold' : 'bg-zinc-900'}`}
              >
                {METRIC_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2 pt-2">
        <Button className="flex-1" onClick={onCancel}>Annuleren</Button>
        <Button variant="primary" className="flex-1" disabled={!name.trim()} onClick={save}>Opslaan</Button>
      </div>
    </div>
  );
}
