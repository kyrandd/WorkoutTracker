import { useMemo, useState } from 'react';
import { Button, Icon, Segmented, Sparkline } from './ui';
import { computeGroups, exerciseProgress, fmtKg, fmtNum, formatDate, formatDuration, formatTime } from '../lib/utils';
import { confirmDialog } from '../lib/dialog';

export default function HistoryView({ history, onDelete, onRepeat, onSaveAsTemplate }) {
  const [view, setView] = useState('workouts');

  return (
    <div className="max-w-xl mx-auto px-4 pt-safe">
      <header className="pt-3 pb-4">
        <h1 className="text-[28px] font-bold tracking-tight">Voortgang</h1>
        <p className="text-sm text-zinc-500">
          {history.length} voltooide {history.length === 1 ? 'training' : 'trainingen'}
        </p>
      </header>
      <Segmented
        value={view}
        onChange={setView}
        options={[
          ['workouts', 'Trainingen'],
          ['progress', 'Progressie'],
        ]}
      />
      <div className="mt-4">
        {view === 'workouts' ? (
          <Workouts history={history} onDelete={onDelete} onRepeat={onRepeat} onSaveAsTemplate={onSaveAsTemplate} />
        ) : (
          <Progress history={history} />
        )}
      </div>
    </div>
  );
}

function Workouts({ history, onDelete, onRepeat, onSaveAsTemplate }) {
  const [open, setOpen] = useState(null);
  if (!history.length) return <Empty text="Je voltooide trainingen verschijnen hier." />;

  return (
    <div className="space-y-3">
      {history.map((w, i) => {
        const isOpen = open === w.id;
        const sets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.warmup).length, 0);
        const prs = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.pr).length, 0);
        return (
          <div key={w.id} className="anim-rise rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] overflow-hidden" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
            <button type="button" onClick={() => setOpen(isOpen ? null : w.id)} className="w-full text-left p-4">
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[17px] truncate">{w.name}</div>
                  <div className="text-[13px] text-zinc-500 capitalize">{formatDate(w.startedAt, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                </div>
                {prs > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-400/10 px-2 h-7 rounded-full">
                    <Icon name="trophy" className="w-3.5 h-3.5" /> {prs}
                  </span>
                )}
                <Icon name="chevron" className={`w-5 h-5 text-zinc-600 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
              </div>
              <div className="mt-3 flex gap-5 text-sm tabular">
                <Metric icon="clock" value={formatDuration(w.durationMs)} />
                <Metric icon="dumbbell" value={`${fmtKg(w.volume)} kg`} />
                <Metric icon="list" value={`${sets} sets`} />
              </div>
            </button>

            {isOpen && (
              <div className="px-4 pb-4 anim-fade">
                <div className="h-px bg-white/5 mb-3" />
                <Details workout={w} />
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <Button className="!px-2 text-sm" onClick={() => onRepeat(w)}>
                    <Icon name="repeat" className="w-4 h-4" />
                    Herhaal
                  </Button>
                  <Button className="!px-2 text-sm" onClick={() => onSaveAsTemplate(w)}>
                    <Icon name="copy" className="w-4 h-4" />
                    Schema
                  </Button>
                  <Button
                    variant="danger"
                    className="!px-2 text-sm"
                    onClick={async () => {
                      if (await confirmDialog({ title: 'Training verwijderen?', message: 'Dit kan niet ongedaan worden gemaakt.', confirmLabel: 'Verwijderen', danger: true })) onDelete(w.id);
                    }}
                  >
                    <Icon name="trash" className="w-4 h-4" />
                    Wis
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Metric({ icon, value }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-zinc-300">
      <Icon name={icon} className="w-4 h-4 text-zinc-500" />
      {value}
    </span>
  );
}

function Details({ workout }) {
  const groups = computeGroups(workout.exercises);
  return (
    <div className="space-y-3">
      {workout.exercises.map((e, i) => {
        const g = groups[i];
        let n = 0;
        return (
          <div key={i} className="flex gap-3">
            <span className={`w-1 rounded-full shrink-0 ${g ? g.color.bar : 'bg-white/10'}`} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-[15px]">
                {e.name}
                {g && <span className={`ml-2 text-[10px] font-bold tracking-wider ${g.color.text}`}>SUPERSET {g.letter}</span>}
              </div>
              <ol className="mt-1 space-y-0.5 text-sm text-zinc-400 tabular">
                {e.sets.map((s, j) => {
                  if (!s.warmup) n++;
                  return (
                    <li key={j} className="flex items-center gap-2">
                      <span className={`w-5 text-center text-xs font-bold ${s.warmup ? 'text-amber-300' : s.dropset ? 'text-fuchsia-300' : 'text-zinc-600'}`}>
                        {s.warmup ? 'W' : s.dropset ? 'D' : n}
                      </span>
                      <span>{describeSet(e.type, s)}</span>
                      {s.pr && <Icon name="trophy" className="w-3.5 h-3.5 text-amber-300" />}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Progress({ history }) {
  const items = useMemo(() => exerciseProgress(history), [history]);
  const [open, setOpen] = useState(null);
  if (!items.length) return <Empty text="Train een paar keer, dan zie je hier per oefening je progressie." />;

  return (
    <div className="space-y-2.5">
      <p className="text-xs text-zinc-500 px-1">Kracht: geschatte 1RM van je beste set. HYROX: je snelste tijd.</p>
      {items.map((it, i) => {
        const values = it.points.map((p) => p.value);
        const first = values[0];
        const last = values[values.length - 1];
        const better = it.lowerIsBetter ? last < first : last > first;
        const diff = it.lowerIsBetter ? first - last : last - first;
        const pct = first ? (diff / first) * 100 : 0;
        const isOpen = open === it.exerciseId;
        const lastPoint = it.points[it.points.length - 1];
        return (
          <div key={it.exerciseId} className="anim-rise rounded-3xl bg-zinc-900 ring-1 ring-white/[0.06] overflow-hidden" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
            <button type="button" onClick={() => setOpen(isOpen ? null : it.exerciseId)} className="w-full text-left p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{it.name}</div>
                <div className="text-[13px] text-zinc-500 truncate">Laatst: {lastPoint.label}</div>
              </div>
              <Sparkline values={values} invert={it.lowerIsBetter} className={better ? 'text-accent' : 'text-zinc-500'} />
              <span className={`w-14 text-right text-xs font-bold tabular ${values.length < 2 ? 'text-zinc-600' : better ? 'text-accent' : diff === 0 ? 'text-zinc-500' : 'text-red-300'}`}>
                {values.length < 2 ? 'nieuw' : `${pct >= 0 ? '+' : ''}${fmtNum(Math.round(pct * 10) / 10)}%`}
              </span>
            </button>
            {isOpen && (
              <div className="px-4 pb-4 anim-fade">
                <div className="rounded-2xl bg-white/[0.03] p-3">
                  <Sparkline values={values} invert={it.lowerIsBetter} width={320} height={110} strokeWidth={2.5} className={`w-full h-auto ${better ? 'text-accent' : 'text-zinc-400'}`} />
                </div>
                <ul className="mt-3 space-y-1 text-sm">
                  {[...it.points].reverse().slice(0, 6).map((p, j) => (
                    <li key={j} className="flex justify-between text-zinc-400 tabular">
                      <span>{formatDate(p.date, { day: 'numeric', month: 'short' })}</span>
                      <span className="text-zinc-200">
                        {p.label}
                        {it.type === 'strength' && p.value > 0 && <span className="text-zinc-500"> · ≈{fmtNum(Math.round(p.value))} kg 1RM</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="text-center py-14 text-zinc-500">
      <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-white/5 flex items-center justify-center">
        <Icon name="chart" className="w-7 h-7" />
      </div>
      {text}
    </div>
  );
}

function describeSet(type, s) {
  const parts = [];
  if (type === 'strength') {
    parts.push(s.weight !== null ? `${fmtNum(s.weight)} kg × ${fmtNum(s.reps ?? 0)}` : `${fmtNum(s.reps ?? 0)} reps`);
    if (s.rpe !== null && s.rpe !== undefined) parts.push(`RPE ${fmtNum(s.rpe)}`);
  } else {
    if (s.weight !== null) parts.push(`${fmtNum(s.weight)} kg`);
    if (s.distance !== null) parts.push(`${fmtNum(s.distance)} m`);
    if (s.reps !== null) parts.push(`${fmtNum(s.reps)} reps`);
    if (s.time !== null) parts.push(formatTime(s.time));
  }
  return parts.join(' · ') || '—';
}
