// Remembers the doors this visitor opened. Works without storage, for the visit only.
const KEY = '12-days-of-flutter:opened';
let opened = new Set();
try { opened = new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* storage is off */ }

export const isOpened = day => opened.has(day);

export function markOpened(day) {
  opened.add(day);
  try { localStorage.setItem(KEY, JSON.stringify([...opened])); } catch { /* storage is off */ }
}
