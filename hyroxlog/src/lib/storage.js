const PREFIX = 'hyroxlog:';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.warn('Opslaan mislukt', err);
  }
}

export function clearAll() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}

// Vraag de browser om de data niet automatisch op te ruimen.
export function requestPersistence() {
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}
