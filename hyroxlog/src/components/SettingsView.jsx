import { useRef, useState } from 'react';
import { Button, Icon, IconButton, Toggle } from './ui';
import { confirmDialog } from '../lib/dialog';

const RESTS = [60, 90, 120, 180];

export default function SettingsView({ settings, setSettings, customExercises, onDeleteExercise, onExport, onImport, onReset, stats }) {
  const fileRef = useRef(null);
  const [message, setMessage] = useState(null);
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const result = await onImport(data);
      if (result) setMessage({ ok: true, text: result });
    } catch (err) {
      setMessage({ ok: false, text: `Import mislukt: ${err.message}` });
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-2 pb-4">
        <h1 className="text-[28px] font-bold tracking-tight">Instellingen</h1>
      </header>

      <Section title="Rusttimer">
        <p className="text-sm text-zinc-400 mb-2">Standaard rusttijd na een set</p>
        <div className="grid grid-cols-4 gap-2">
          {RESTS.map((r) => (
            <button key={r} type="button" onClick={() => set({ restDefault: r })} className={`press h-12 rounded-2xl font-semibold ${settings.restDefault === r ? 'bg-accent text-zinc-950' : 'bg-white/5'}`}>
              {r}s
            </button>
          ))}
        </div>
        <Toggle checked={settings.autoRest} onChange={(v) => set({ autoRest: v })} label="Timer automatisch starten" description="Start na het afvinken van een set (bij supersets pas na de laatste oefening)." />
        <Toggle checked={settings.sound} onChange={(v) => set({ sound: v })} label="Geluid en trilling" description="Signaal wanneer de rust voorbij is." />
        <Toggle checked={settings.wakeLock} onChange={(v) => set({ wakeLock: v })} label="Scherm aan houden" description="Tijdens een actieve workout." />
      </Section>

      <Section title="Back-up">
        <p className="text-sm text-zinc-400 mb-3">
          {stats.history} trainingen · {stats.templates} schema's · {stats.custom} eigen oefeningen. Je data staat alleen op dit toestel; maak regelmatig een back-up.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={onExport}>Export JSON</Button>
          <Button onClick={() => fileRef.current?.click()}>Import JSON</Button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />
        {message && <p className={`mt-3 text-sm ${message.ok ? 'text-accent' : 'text-red-300'}`}>{message.text}</p>}
      </Section>

      <Section title="Eigen oefeningen">
        {customExercises.length === 0 ? (
          <p className="text-sm text-zinc-500">Je hebt nog geen eigen oefeningen toegevoegd. Dat kan via “Oefening kiezen”.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {customExercises.map((e) => (
              <li key={e.id} className="flex items-center gap-2 py-1">
                <span className="flex-1 truncate">{e.name}</span>
                <span className="text-xs text-zinc-500">{e.category}</span>
                <IconButton name="trash" label="Verwijderen" className="text-red-300" onClick={async () => (await confirmDialog({ title: `“${e.name}” verwijderen?`, message: 'Je geschiedenis blijft bewaard.', confirmLabel: 'Verwijderen', danger: true })) && onDeleteExercise(e.id)} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Gevarenzone">
        <Button variant="danger" className="w-full" onClick={onReset}>
          <Icon name="trash" className="w-4 h-4" /> Alle data wissen
        </Button>
      </Section>

      <p className="text-center text-xs text-zinc-600 py-6">HyroxLog v1.1 · 100% offline · data in localStorage</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="anim-rise mb-4 rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] p-4">
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-3">{title}</h2>
      {children}
    </section>
  );
}
