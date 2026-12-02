// The current time. On localhost, ?now=2026-12-02T08:00:00+02:00 starts the clock at that moment,
// so reveals can be tested early. Anywhere else the parameter does nothing.
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const asked = local ? Date.parse(new URLSearchParams(location.search).get('now') ?? '') : NaN;
const offset = Number.isNaN(asked) ? 0 : asked - Date.now();

export const now = () => Date.now() + offset;
