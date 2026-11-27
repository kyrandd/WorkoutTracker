import { Fragment, useState } from 'react';
import ExercisePicker from './ExercisePicker';
import { Button, Icon, IconButton, LinkButton, Modal, SupersetBadge } from './ui';
import { computeGroups, moveItem, toggleLink, uid } from '../lib/utils';
import { confirmDialog, toast } from '../lib/dialog';

export default function TemplatesView({ templates, exercises, exerciseMap, onSave, onDelete, onStart, onCreateExercise }) {
  const [draft, setDraft] = useState(null);

  const duplicate = (t) => {
    onSave({ ...structuredClone(t), id: uid(), name: `${t.name} (kopie)`, createdAt: Date.now() });
    toast('Schema gedupliceerd');
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-3 pb-4 flex items-center justify-between">
        <h1 className="text-[28px] font-bold tracking-tight">Schema's</h1>
        <Button variant="primary" onClick={() => setDraft({ id: uid(), name: '', items: [], createdAt: Date.now(), isNew: true })}>
          <Icon name="plus" /> Nieuw
        </Button>
      </header>

      {templates.length === 0 && <p className="text-zinc-500 py-8 text-center">Nog geen schema's. Maak je eerste schema aan, bijvoorbeeld “Push A”.</p>}

      <div className="space-y-3">
        {templates.map((t) => {
          const groups = computeGroups(t.items);
          return (
            <div key={t.id} className="anim-rise rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] p-4">
              <div className="flex items-start gap-2">
                <h2 className="flex-1 text-lg font-semibold">{t.name}</h2>
                <IconButton name="copy" label="Dupliceren" onClick={() => duplicate(t)} />
                <IconButton name="edit" label="Bewerken" onClick={() => setDraft(structuredClone(t))} />
              </div>
              <ul className="mt-2 space-y-1">
                {t.items.map((it, i) => {
                  const g = groups[i];
                  return (
                    <li key={it.id} className="flex items-center gap-2 text-sm">
                      <span className={`w-1 h-5 rounded-full ${g ? g.color.bar : 'bg-white/10'}`} />
                      <span className="flex-1 truncate text-zinc-300">{exerciseMap.get(it.exerciseId)?.name || 'Onbekend'}</span>
                      {g && <span className={`text-[10px] font-bold ${g.color.text}`}>SS {g.letter}</span>}
                      <span className="text-zinc-500 tabular">{it.sets}×</span>
                    </li>
                  );
                })}
              </ul>
              <Button variant="primary" className="w-full mt-3" onClick={() => onStart(t)}>
                <Icon name="play" className="w-4 h-4" /> Start workout
              </Button>
            </div>
          );
        })}
      </div>

      {draft && (
        <TemplateEditor
          draft={draft}
          setDraft={setDraft}
          exercises={exercises}
          exerciseMap={exerciseMap}
          onCreateExercise={onCreateExercise}
          onClose={() => setDraft(null)}
          onSave={() => {
            const { isNew: _isNew, ...clean } = draft;
            onSave({ ...clean, name: clean.name.trim() || 'Naamloos schema' });
            setDraft(null);
            toast('Schema opgeslagen', 'success');
          }}
          onDelete={
            draft.isNew
              ? null
              : async () => {
                  if (await confirmDialog({ title: 'Schema verwijderen?', message: `“${draft.name}” wordt verwijderd. Je geschiedenis blijft bewaard.`, confirmLabel: 'Verwijderen', danger: true })) {
                    onDelete(draft.id);
                    setDraft(null);
                  }
                }
          }
        />
      )}
    </div>
  );
}

function TemplateEditor({ draft, setDraft, exercises, exerciseMap, onCreateExercise, onClose, onSave, onDelete }) {
  const [picker, setPicker] = useState(false);
  const groups = computeGroups(draft.items);
  const setItems = (fn) => setDraft((d) => ({ ...d, items: fn(d.items) }));

  const add = (ids, asSuperset) => {
    const gid = asSuperset ? uid() : null;
    setItems((items) => [...items, ...ids.map((exerciseId) => ({ id: uid(), exerciseId, sets: 3, groupId: gid }))]);
  };

  return (
    <Modal
      open
      title={draft.isNew ? 'Nieuw schema' : 'Schema bewerken'}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          {onDelete && (
            <Button variant="danger" onClick={onDelete} aria-label="Verwijderen">
              <Icon name="trash" />
            </Button>
          )}
          <Button variant="primary" className="flex-1" onClick={onSave}>Opslaan</Button>
        </div>
      }
    >
      <input
        value={draft.name}
        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
        placeholder="Naam, bv. Upperbody & HYROX"
        className="w-full h-14 px-4 rounded-2xl bg-white/5 ring-1 ring-white/10 text-lg font-semibold outline-none focus:ring-accent"
      />

      <div className="mt-4 space-y-3">
        {draft.items.map((it, i) => {
          const g = groups[i];
          const ex = exerciseMap.get(it.exerciseId);
          return (
            <Fragment key={it.id}>
              <div className={`relative rounded-2xl bg-zinc-900 p-3 overflow-hidden ring-1 ring-inset ${g ? g.color.ring : 'ring-white/[0.06]'}`}>
                {g && <div className={`absolute left-0 inset-y-0 w-1.5 ${g.color.bar}`} />}
                <div className="flex items-center gap-2 pl-1">
                  <div className="flex-1 min-w-0">
                    {g && <SupersetBadge group={g} />}
                    <div className="font-medium truncate">{ex?.name || 'Onbekend'}</div>
                  </div>
                  <div className="flex items-center gap-1 bg-white/5 rounded-xl">
                    <button type="button" aria-label="Minder sets" className="w-10 h-11 flex items-center justify-center" onClick={() => setItems((items) => items.map((x) => (x.id === it.id ? { ...x, sets: Math.max(1, x.sets - 1) } : x)))}>
                      <Icon name="minus" className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center tabular font-semibold">{it.sets}</span>
                    <button type="button" aria-label="Meer sets" className="w-10 h-11 flex items-center justify-center" onClick={() => setItems((items) => items.map((x) => (x.id === it.id ? { ...x, sets: Math.min(20, x.sets + 1) } : x)))}>
                      <Icon name="plus" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-1 mt-2 pl-1">
                  <IconButton name="up" label="Omhoog" disabled={i === 0} className="disabled:opacity-30" onClick={() => setItems((items) => moveItem(items, i, -1))} />
                  <IconButton name="down" label="Omlaag" disabled={i === draft.items.length - 1} className="disabled:opacity-30" onClick={() => setItems((items) => moveItem(items, i, 1))} />
                  <div className="flex-1" />
                  <IconButton name="trash" label="Verwijderen" className="text-red-300" onClick={() => setItems((items) => items.filter((x) => x.id !== it.id))} />
                </div>
              </div>
              {i < draft.items.length - 1 && <LinkButton linked={g && !g.isLast} color={g?.color} onClick={() => setItems((items) => toggleLink(items, i))} />}
            </Fragment>
          );
        })}
      </div>

      <Button className="w-full mt-4 !min-h-14 !rounded-3xl" onClick={() => setPicker(true)}>
        <Icon name="plus" /> Oefeningen toevoegen
      </Button>
      <p className="text-xs text-zinc-500 mt-3">
        Tip: selecteer in de lijst twee of meer oefeningen en kies “Als superset”, of gebruik de koppelknop tussen twee oefeningen.
      </p>

      <ExercisePicker open={picker} onClose={() => setPicker(false)} exercises={exercises} onPick={add} onCreateExercise={onCreateExercise} />
    </Modal>
  );
}
