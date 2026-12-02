import { now } from './clock.js';
import { loadDay } from './days.js';
import { createDoor, refuse, showState } from './door.js';
import { DAYS, isDated, opensAt, revealDate } from './schedule.js';
import { isOpened, markOpened } from './store.js';
import { onViewerClose, openViewer } from './viewer.js';

const RETRY_MS = 5 * 60 * 1000;
const DOOR_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
const days = Array.from({ length: DAYS }, (_, i) => i + 1);
const content = new Map(); // day -> carousel, or null when it isn't uploaded yet
const message = document.querySelector('#message');
const doors = new Map(days.map(day => [day, createDoor(day, press)]));
document.querySelector('#doors').append(...doors.values());

const year = new Date(now()).getFullYear();
if (year > 2026) document.querySelector('#years').textContent = `2026-${year}`;

function stateOf(day, time) {
  if (opensAt(day) > time) return day === days.find(d => isDated(d) && opensAt(d) > time) ? 'next' : 'locked';
  if (!content.get(day)) return 'late';
  return isOpened(day) ? 'opened' : 'ready';
}

function draw() {
  const time = now();
  for (const [day, door] of doors) showState(door, stateOf(day, time), { now: time, title: content.get(day)?.title });
}

async function load(day) {
  content.set(day, content.get(day) ?? null);
  content.set(day, await loadDay(day));
  draw();
  if (!content.get(day)) setTimeout(load, RETRY_MS, day);
}

function tick() {
  for (const day of days) if (opensAt(day) <= now() && !content.has(day)) load(day);
  draw();
}

function press(day) {
  const door = doors.get(day);
  const state = stateOf(day, now());
  message.textContent = '';
  if (state === 'opened') return enter(day);
  if (state !== 'ready') {
    refuse(door);
    if (state === 'late') message.textContent = `Day ${day} comes later today.`;
    else if (isDated(day)) message.textContent = `Day ${day} opens on ${revealDate(day)}.`;
    else message.textContent = `Day ${day} isn’t open yet.`;
    return;
  }
  door.classList.add('opening');
  setTimeout(() => {
    markOpened(day);
    door.classList.remove('opening');
    draw();
    enter(day);
  }, DOOR_MS);
}

function enter(day) {
  history.replaceState(null, '', `#day-${day}`);
  openViewer(content.get(day));
}

onViewerClose(() => history.replaceState(null, '', location.pathname + location.search));

// A shared link such as #day-1 opens that day, once it's out.
async function followLink() {
  const day = Number(location.hash.match(/^#day-(\d+)$/)?.[1]);
  if (!days.includes(day) || opensAt(day) > now()) return;
  await load(day);
  if (!content.get(day)) return;
  markOpened(day);
  draw();
  enter(day);
}

tick();
setInterval(tick, 1000);
followLink();
addEventListener('hashchange', followLink);
