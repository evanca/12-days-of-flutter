// When each day opens. A day without a line here stays locked and shows no date.
const REVEALS = {
  1: '2026-12-02T00:00:00+02:00',
  2: '2026-12-03T00:00:00+02:00',
  3: '2026-12-04T00:00:00+02:00',
  4: '2026-12-07T08:00:00+02:00',
  5: '2026-12-08T08:00:00+02:00',
  6: '2026-12-09T08:00:00+02:00',
  7: '2026-12-10T08:00:00+02:00',
  8: '2026-12-11T13:00:00+02:00',
  9: '2026-12-14T12:30:00+02:00',
  10: '2026-12-15T12:30:00+02:00',
  11: '2026-12-16T12:30:00+02:00',
  12: '2026-12-17T12:30:00+02:00',
};
const TIME_ZONE = 'Europe/Riga';
export const DAYS = 12;

export const opensAt = day => (day in REVEALS ? Date.parse(REVEALS[day]) : Infinity);
export const isDated = day => day in REVEALS;

const format = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', timeZone: TIME_ZONE });
export const revealDate = day => format.format(opensAt(day));

// "07:12:33", or "2d 07:12:33" when more than a day is left.
export function countdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const two = n => String(n).padStart(2, '0');
  const clock = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(two).join(':');
  const days = Math.floor(s / 86400);
  return days ? `${days}d ${clock}` : clock;
}
