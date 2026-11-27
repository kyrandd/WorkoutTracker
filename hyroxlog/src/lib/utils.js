export const uid = () =>
  globalThis.crypto?.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

/** Parseert "62,5" of "62.5" naar een getal; leeg of ongeldig geeft null. */
export function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/** "3:45" → 225, "345" → 225, "90" → 90 seconden. */
export function parseTime(v) {
  if (v === null || v === undefined || v === '') return null;
  const str = String(v).trim();
  if (str.includes(':')) {
    const parts = str.split(':').map((p) => parseInt(p || '0', 10));
    if (parts.some((p) => Number.isNaN(p))) return null;
    return parts.reduce((acc, p) => acc * 60 + p, 0);
  }
  const digits = str.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length <= 2) return parseInt(digits, 10);
  return parseInt(digits.slice(0, -2), 10) * 60 + parseInt(digits.slice(-2), 10);
}

export function formatTime(sec) {
  if (sec === null || sec === undefined) return '';
  const t = Math.max(0, Math.round(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function formatDuration(ms) {
  const min = Math.max(0, Math.round(ms / 60000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}u ${String(min % 60).padStart(2, '0')}m`;
}

const nf = new Intl.NumberFormat('nl-BE', { maximumFractionDigits: 2 });
export const fmtNum = (n) => (n === null || n === undefined ? '' : nf.format(n));
export const fmtKg = (n) => new Intl.NumberFormat('nl-BE', { maximumFractionDigits: 0 }).format(n);

export function formatDate(ts, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('nl-BE', opts).format(new Date(ts));
}

export function newSet() {
  return { id: uid(), weight: '', reps: '', rpe: '', distance: '', time: '', dropset: false, warmup: false, done: false };
}

/** Volume (kg) van een set: gewicht × reps. */
export function setVolume(set) {
  const w = num(set.weight);
  const r = num(set.reps);
  return w !== null && r !== null ? w * r : 0;
}

export function entriesVolume(entries) {
  return entries.reduce(
    (sum, e) => sum + e.sets.filter((s) => s.done).reduce((a, s) => a + setVolume(s), 0),
    0
  );
}

/** Zet een invoer-set om naar een opgeslagen set met getallen. */
export function normalizeSet(set) {
  return {
    weight: num(set.weight),
    reps: num(set.reps),
    rpe: num(set.rpe),
    distance: num(set.distance),
    time: parseTime(set.time),
    dropset: !!set.dropset,
    warmup: !!set.warmup,
    pr: !!set.pr,
  };
}

/** Opgeslagen set → invoerwaarden (voor placeholders en automatisch invullen). */
export function setToInput(saved) {
  if (!saved) return {};
  return {
    weight: saved.weight !== null && saved.weight !== undefined ? fmtNum(saved.weight) : '',
    reps: saved.reps !== null && saved.reps !== undefined ? fmtNum(saved.reps) : '',
    rpe: saved.rpe !== null && saved.rpe !== undefined ? fmtNum(saved.rpe) : '',
    distance: saved.distance !== null && saved.distance !== undefined ? fmtNum(saved.distance) : '',
    time: saved.time !== null && saved.time !== undefined ? formatTime(saved.time) : '',
  };
}

export const GROUP_COLORS = [
  { bar: 'bg-sky-400', text: 'text-sky-300', soft: 'bg-sky-400/10', border: 'border-sky-400/50', ring: 'ring-sky-400/40' },
  { bar: 'bg-fuchsia-400', text: 'text-fuchsia-300', soft: 'bg-fuchsia-400/10', border: 'border-fuchsia-400/50', ring: 'ring-fuchsia-400/40' },
  { bar: 'bg-amber-400', text: 'text-amber-300', soft: 'bg-amber-400/10', border: 'border-amber-400/50', ring: 'ring-amber-400/40' },
  { bar: 'bg-emerald-400', text: 'text-emerald-300', soft: 'bg-emerald-400/10', border: 'border-emerald-400/50', ring: 'ring-emerald-400/40' },
  { bar: 'bg-rose-400', text: 'text-rose-300', soft: 'bg-rose-400/10', border: 'border-rose-400/50', ring: 'ring-rose-400/40' },
];

/**
 * Bepaalt superset-groepen: opeenvolgende items met dezelfde groupId (minstens 2).
 * Geeft per index null of { letter, color, isFirst, isLast, size, pos }.
 */
export function computeGroups(list) {
  const out = list.map(() => null);
  let letterIdx = 0;
  let i = 0;
  while (i < list.length) {
    const g = list[i].groupId;
    let j = i;
    if (g) while (j + 1 < list.length && list[j + 1].groupId === g) j++;
    if (g && j > i) {
      const letter = String.fromCharCode(65 + (letterIdx % 26));
      const color = GROUP_COLORS[letterIdx % GROUP_COLORS.length];
      letterIdx++;
      for (let k = i; k <= j; k++) {
        out[k] = { letter, color, isFirst: k === i, isLast: k === j, size: j - i + 1, pos: k - i + 1 };
      }
    }
    i = j + 1;
  }
  return out;
}

/** Koppelt item i aan i+1 (of ontkoppelt als ze al gekoppeld zijn). */
export function toggleLink(list, i) {
  if (i < 0 || i >= list.length - 1) return list;
  const next = list.map((x) => ({ ...x }));
  const a = next[i];
  const b = next[i + 1];
  if (a.groupId && a.groupId === b.groupId) {
    const fresh = uid();
    const old = a.groupId;
    for (let j = i + 1; j < next.length && next[j].groupId === old; j++) next[j].groupId = fresh;
  } else {
    const gid = a.groupId || uid();
    a.groupId = gid;
    const oldB = b.groupId;
    if (oldB) {
      for (let j = i + 1; j < next.length && next[j].groupId === oldB; j++) next[j].groupId = gid;
    } else {
      b.groupId = gid;
    }
  }
  return next;
}

export function moveItem(list, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Korte samenvatting van sets, bv. "3x8 @ 65kg" of "1000m · 3:45". */
export function summarizeSets(type, allSets) {
  const sets = (allSets || []).filter((s) => !s.warmup);
  if (!sets.length) return '';
  if (type === 'strength') {
    const first = sets[0];
    const same = sets.every((s) => s.weight === first.weight && s.reps === first.reps);
    if (same) {
      return first.weight !== null
        ? `${sets.length}x${fmtNum(first.reps ?? 0)} @ ${fmtNum(first.weight)}kg`
        : `${sets.length}x${fmtNum(first.reps ?? 0)}`;
    }
    return sets
      .map((s) => (s.weight !== null ? `${fmtNum(s.reps ?? 0)}×${fmtNum(s.weight)}kg` : fmtNum(s.reps ?? 0)))
      .join(', ');
  }
  const part = (s) =>
    [
      s.weight !== null && s.weight !== undefined && `${fmtNum(s.weight)}kg`,
      s.distance !== null && s.distance !== undefined && `${fmtNum(s.distance)}m`,
      s.reps !== null && s.reps !== undefined && `${fmtNum(s.reps)} reps`,
      s.time !== null && s.time !== undefined && formatTime(s.time),
    ]
      .filter(Boolean)
      .join(' · ');
  const parts = sets.map(part);
  const same = parts.every((p) => p === parts[0]);
  return same ? (sets.length > 1 ? `${sets.length}x ${parts[0]}` : parts[0]) : parts.join(' | ');
}

/** Index: exerciseId → { date, sets } van de meest recente training. History staat nieuwste-eerst. */
export function buildLastIndex(history) {
  const idx = new Map();
  for (const w of history) {
    for (const e of w.exercises) {
      if (!idx.has(e.exerciseId) && e.sets.length) idx.set(e.exerciseId, { date: w.startedAt, sets: e.sets });
    }
  }
  return idx;
}

export function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Geschatte 1RM (Epley). */
export function e1rm(weight, reps) {
  if (!weight || !reps || weight <= 0 || reps <= 0) return 0;
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

/** Beste prestaties per oefening uit de geschiedenis (voor PR-detectie). */
export function buildBestIndex(history) {
  const idx = new Map();
  for (const w of history) {
    for (const e of w.exercises) {
      const cur = idx.get(e.exerciseId) || { e1rm: 0, times: {} };
      for (const s of e.sets) {
        if (s.warmup) continue;
        cur.e1rm = Math.max(cur.e1rm, e1rm(s.weight, s.reps));
        if (s.distance && s.time) {
          const key = String(s.distance);
          if (!cur.times[key] || s.time < cur.times[key]) cur.times[key] = s.time;
        }
      }
      idx.set(e.exerciseId, cur);
    }
  }
  return idx;
}

/** Is deze (genormaliseerde) set een PR t.o.v. eerdere beste prestaties? */
export function isPR(type, set, best) {
  if (!best || set.warmup) return false;
  if (type === 'strength') {
    const v = e1rm(set.weight, set.reps);
    return best.e1rm > 0 && v > best.e1rm + 0.01;
  }
  if (set.distance && set.time) {
    const prev = best.times[String(set.distance)];
    return !!prev && set.time < prev;
  }
  return false;
}

/** Volume per week (maandag-start) voor de laatste n weken. */
export function weeklyVolume(history, weeks = 8) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const from = new Date(start);
    from.setDate(from.getDate() - 7 * (weeks - 1 - i));
    return { from: from.getTime(), volume: 0, count: 0 };
  });
  for (const w of history) {
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (w.startedAt >= buckets[i].from) {
        if (i === buckets.length - 1 || w.startedAt < buckets[i + 1].from) {
          buckets[i].volume += w.volume || 0;
          buckets[i].count += 1;
        }
        break;
      }
    }
  }
  return buckets;
}

/** Progressie per oefening: één punt per training (oudste eerst). */
export function exerciseProgress(history) {
  const map = new Map();
  for (let i = history.length - 1; i >= 0; i--) {
    const w = history[i];
    for (const e of w.exercises) {
      const work = e.sets.filter((s) => !s.warmup);
      if (!work.length) continue;
      let value = null;
      let label = '';
      if (e.type === 'strength') {
        const best = work.reduce((a, s) => (e1rm(s.weight, s.reps) > e1rm(a.weight, a.reps) ? s : a), work[0]);
        value = e1rm(best.weight, best.reps);
        label = best.weight !== null ? `${fmtNum(best.weight)} kg × ${fmtNum(best.reps ?? 0)}` : `${fmtNum(best.reps ?? 0)} reps`;
        if (!value) {
          value = Math.max(...work.map((s) => s.reps || 0));
          label = `${fmtNum(value)} reps`;
        }
      } else {
        const timed = work.filter((s) => s.time);
        if (timed.length) {
          const best = timed.reduce((a, s) => (s.time < a.time ? s : a), timed[0]);
          value = best.time;
          label = [best.distance && `${fmtNum(best.distance)} m`, formatTime(best.time)].filter(Boolean).join(' in ');
        } else {
          value = Math.max(...work.map((s) => s.reps || s.distance || 0));
          label = fmtNum(value);
        }
      }
      if (!map.has(e.exerciseId)) map.set(e.exerciseId, { exerciseId: e.exerciseId, name: e.name, type: e.type, lowerIsBetter: e.type !== 'strength' && work.some((s) => s.time), points: [] });
      map.get(e.exerciseId).points.push({ date: w.startedAt, value, label });
    }
  }
  return [...map.values()].sort((a, b) => b.points[b.points.length - 1].date - a.points[a.points.length - 1].date);
}

export function daysAgo(ts) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d <= 0) return 'vandaag';
  if (d === 1) return 'gisteren';
  return `${d} dagen geleden`;
}
