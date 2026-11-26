import { uid } from './utils';

export const METRIC_LABELS = { weight: 'kg', distance: 'meter', time: 'tijd', reps: 'reps' };
export const ALL_METRICS = ['weight', 'distance', 'reps', 'time'];
export const CATEGORIES = ['Borst', 'Rug', 'Schouders', 'Armen', 'Benen', 'Core', 'HYROX', 'Cardio'];

const s = (id, name, category) => ({ id, name, category, type: 'strength' });
const h = (id, name, metrics, category = 'HYROX') => ({ id, name, category, type: 'hyrox', metrics });

export const BUILTIN_EXERCISES = [
  // Borst
  s('bench-press', 'Bench Press', 'Borst'),
  s('incline-db-press', 'Incline Dumbbell Press', 'Borst'),
  s('incline-bench', 'Incline Bench Press', 'Borst'),
  s('db-bench', 'Dumbbell Bench Press', 'Borst'),
  s('cable-fly', 'Cable Fly', 'Borst'),
  s('pec-deck', 'Pec Deck', 'Borst'),
  s('dips', 'Dips', 'Borst'),
  s('push-ups', 'Push-ups', 'Borst'),
  // Rug
  s('pull-ups', 'Pull-ups', 'Rug'),
  s('chin-ups', 'Chin-ups', 'Rug'),
  s('lat-pulldown', 'Lat Pulldown', 'Rug'),
  s('barbell-row', 'Barbell Row', 'Rug'),
  s('db-row', 'Dumbbell Row', 'Rug'),
  s('seated-cable-row', 'Seated Cable Row', 'Rug'),
  s('t-bar-row', 'T-Bar Row', 'Rug'),
  s('chest-supported-row', 'Chest Supported Row', 'Rug'),
  s('straight-arm-pulldown', 'Straight Arm Pulldown', 'Rug'),
  s('deadlift', 'Deadlift', 'Rug'),
  // Schouders
  s('overhead-press', 'Overhead Press', 'Schouders'),
  s('db-shoulder-press', 'Dumbbell Shoulder Press', 'Schouders'),
  s('landmine-press', 'Landmine Press', 'Schouders'),
  s('lateral-raise', 'Lateral Raise', 'Schouders'),
  s('cable-lateral-raise', 'Cable Lateral Raise', 'Schouders'),
  s('rear-delt-fly', 'Rear Delt Fly', 'Schouders'),
  s('face-pulls', 'Face Pulls', 'Schouders'),
  // Armen
  s('biceps-curl', 'Biceps Curl', 'Armen'),
  s('db-curl', 'Dumbbell Curl', 'Armen'),
  s('hammer-curl', 'Hammer Curl', 'Armen'),
  s('incline-curl', 'Incline Dumbbell Curl', 'Armen'),
  s('cable-curl', 'Cable Curl', 'Armen'),
  s('triceps-pushdown', 'Triceps Pushdown', 'Armen'),
  s('overhead-triceps', 'Overhead Triceps Extension', 'Armen'),
  s('skull-crushers', 'Skull Crushers', 'Armen'),
  // Benen
  s('back-squat', 'Back Squat', 'Benen'),
  s('front-squat', 'Front Squat', 'Benen'),
  s('rdl', 'Romanian Deadlift', 'Benen'),
  s('leg-press', 'Leg Press', 'Benen'),
  s('hack-squat', 'Hack Squat', 'Benen'),
  s('bulgarian-split-squat', 'Bulgarian Split Squat', 'Benen'),
  s('walking-lunges', 'Walking Lunges', 'Benen'),
  s('leg-curl', 'Leg Curl', 'Benen'),
  s('leg-extension', 'Leg Extension', 'Benen'),
  s('hip-thrust', 'Hip Thrust', 'Benen'),
  s('calf-raise', 'Calf Raise', 'Benen'),
  // Core
  s('plank', 'Plank (sec als reps)', 'Core'),
  s('hanging-leg-raise', 'Hanging Leg Raise', 'Core'),
  s('cable-crunch', 'Cable Crunch', 'Core'),
  s('ab-wheel', 'Ab Wheel Rollout', 'Core'),
  s('russian-twist', 'Russian Twist', 'Core'),
  s('pallof-press', 'Pallof Press', 'Core'),
  // HYROX-stations
  h('skierg', 'SkiErg', ['distance', 'time']),
  h('sled-push', 'Sled Push', ['weight', 'distance', 'time']),
  h('sled-pull', 'Sled Pull', ['weight', 'distance', 'time']),
  h('burpee-broad-jumps', 'Burpee Broad Jumps', ['distance', 'reps', 'time']),
  h('rowing', 'Rowing', ['distance', 'time']),
  h('farmers-carry', 'Farmers Carry', ['weight', 'distance', 'time']),
  h('sandbag-lunges', 'Sandbag Lunges', ['weight', 'distance', 'time']),
  h('wall-balls', 'Wall Balls', ['weight', 'reps', 'time']),
  h('running', 'Running', ['distance', 'time']),
  h('roxzone', 'Roxzone / Compromised Run', ['distance', 'time']),
  // Overige conditionering
  h('assault-bike', 'Assault Bike', ['distance', 'time'], 'Cardio'),
  h('bikeerg', 'BikeErg', ['distance', 'time'], 'Cardio'),
  h('kb-swings', 'Kettlebell Swings', ['weight', 'reps', 'time'], 'Cardio'),
  h('box-jumps', 'Box Jumps', ['reps', 'time'], 'Cardio'),
  h('burpees', 'Burpees', ['reps', 'time'], 'Cardio'),
  h('double-unders', 'Double Unders', ['reps', 'time'], 'Cardio'),
];

export function defaultMetrics(ex) {
  if (!ex) return ['weight', 'reps'];
  return ex.type === 'hyrox' ? ex.metrics?.length ? ex.metrics : ['distance', 'time'] : ['weight', 'reps'];
}

export function makeExampleTemplate() {
  const a = uid();
  const b = uid();
  const item = (exerciseId, sets, groupId = null) => ({ id: uid(), exerciseId, sets, groupId });
  return {
    id: uid(),
    name: 'Voorbeeld: Push + HYROX',
    createdAt: Date.now(),
    items: [
      item('bench-press', 3),
      item('incline-db-press', 3),
      item('landmine-press', 3, a),
      item('hanging-leg-raise', 3, a),
      item('triceps-pushdown', 3),
      item('skierg', 3, b),
      item('wall-balls', 3, b),
    ],
  };
}
