import { Icon } from './ui';
import { daysAgo, fmtKg, formatDate, formatDuration, weeklyVolume } from '../lib/utils';

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return 'Nachtsessie?';
  if (h < 12) return 'Goedemorgen';
  if (h < 18) return 'Goedemiddag';
  return 'Goedenavond';
}

function weekStreak(weeks) {
  let streak = 0;
  // De huidige week telt mee als er al getraind is; anders begin bij vorige week.
  let i = weeks.length - 1;
  if (weeks[i].count === 0) i--;
  for (; i >= 0 && weeks[i].count > 0; i--) streak++;
  return streak;
}

export default function StartView({ templates, history, exerciseMap, onStartEmpty, onStartTemplate, onGoTemplates }) {
  const weeks = weeklyVolume(history, 8);
  const thisWeek = weeks[weeks.length - 1];
  const maxVol = Math.max(...weeks.map((w) => w.volume), 1);
  const streak = weekStreak(weeks);
  const last = history[0];
  const lastByTemplate = new Map();
  for (const w of history) if (w.templateId && !lastByTemplate.has(w.templateId)) lastByTemplate.set(w.templateId, w.startedAt);

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-3 pb-5 anim-rise">
        <p className="text-sm text-zinc-500 capitalize">{formatDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="text-[34px] font-bold tracking-tight leading-tight">
          {greeting()}
          <span className="text-accent">.</span>
        </h1>
      </header>

      <section className="anim-rise rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] p-4" style={{ animationDelay: '60ms' }}>
        <div className="grid grid-cols-3 gap-2">
          <Stat value={thisWeek.count} label="Deze week" />
          <Stat value={fmtKg(thisWeek.volume)} unit="kg" label="Volume week" />
          <Stat value={streak} unit={streak === 1 ? 'week' : 'weken'} label="Reeks" icon={streak > 0 ? 'flame' : null} />
        </div>
        <div className="mt-4 flex items-end gap-1.5 h-20">
          {weeks.map((w, i) => {
            const h = w.volume ? Math.max(8, (w.volume / maxVol) * 100) : 4;
            const current = i === weeks.length - 1;
            return (
              <div key={w.from} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className={`w-full rounded-lg transition-all duration-700 ${current ? 'bg-accent shadow-[0_0_16px_rgba(200,245,59,0.45)]' : w.volume ? 'bg-white/20' : 'bg-white/5'}`}
                  style={{ height: `${h}%` }}
                  title={`${fmtKg(w.volume)} kg`}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-zinc-600">
          <span>8 weken geleden</span>
          <span>nu</span>
        </div>
      </section>

      <button
        type="button"
        onClick={onStartEmpty}
        className="press anim-rise mt-4 w-full h-16 rounded-3xl bg-accent text-zinc-950 text-lg font-bold flex items-center justify-center gap-2 shadow-[0_12px_32px_-10px_rgba(200,245,59,0.65)]"
        style={{ animationDelay: '120ms' }}
      >
        <Icon name="bolt" className="w-6 h-6" /> Start lege workout
      </button>

      <div className="mt-8 flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">Jouw schema's</h2>
        <button type="button" onClick={onGoTemplates} className="text-sm font-semibold text-accent h-10 px-2">Beheren</button>
      </div>
      {templates.length === 0 ? (
        <button type="button" onClick={onGoTemplates} className="press w-full py-8 rounded-3xl border border-dashed border-white/10 text-zinc-500">
          Maak je eerste schema aan
        </button>
      ) : (
        <div className="space-y-2.5">
          {templates.map((t, i) => {
            const names = t.items.map((it) => exerciseMap.get(it.exerciseId)?.name).filter(Boolean);
            const lastDone = lastByTemplate.get(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onStartTemplate(t)}
                className="press anim-rise w-full text-left p-4 rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] flex items-center gap-3"
                style={{ animationDelay: `${160 + i * 50}ms` }}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[17px] truncate">{t.name}</div>
                  <div className="text-[13px] text-zinc-500 truncate mt-0.5">
                    {names.slice(0, 3).join(' · ')}
                    {names.length > 3 ? ` +${names.length - 3}` : ''}
                  </div>
                  <div className="text-[11px] text-zinc-600 mt-1.5">{lastDone ? `Laatst: ${daysAgo(lastDone)}` : 'Nog niet gedaan'} · {t.items.length} oefeningen</div>
                </div>
                <span className="w-12 h-12 shrink-0 rounded-2xl bg-accent text-zinc-950 flex items-center justify-center">
                  <Icon name="play" className="w-5 h-5 translate-x-px" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {last && (
        <>
          <h2 className="mt-8 mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">Laatste training</h2>
          <div className="p-4 rounded-3xl bg-zinc-900/60 ring-1 ring-white/[0.06] flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/5 flex items-center justify-center text-zinc-400">
              <Icon name="clock" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold truncate">{last.name}</div>
              <div className="text-sm text-zinc-500">
                {daysAgo(last.startedAt)} · {formatDuration(last.durationMs)} · {fmtKg(last.volume)} kg
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ value, unit, label, icon }) {
  return (
    <div>
      <div className="flex items-baseline gap-1">
        {icon && <Icon name={icon} className="w-4 h-4 text-orange-400 self-center" />}
        <span className="text-2xl font-bold tabular tracking-tight">{value}</span>
        {unit && <span className="text-xs text-zinc-500">{unit}</span>}
      </div>
      <div className="text-[11px] text-zinc-500 mt-0.5">{label}</div>
    </div>
  );
}
