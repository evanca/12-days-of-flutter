import { countdown, opensAt, revealDate } from './schedule.js';

function span(name, text = '', ...children) {
  const el = document.createElement('span');
  el.className = name;
  el.append(text, ...children);
  return el;
}

function icon(day) {
  const [svg, use] = ['svg', 'use'].map(tag => document.createElementNS('http://www.w3.org/2000/svg', tag));
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#icon-${day}`);
  svg.append(use);
  return svg;
}

export function createDoor(day, onPress) {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(
    span('inside', '', span('number', day), span('topic'), icon(day)),
    span('leaf', '', span('number', day), span('note'), icon(day)),
  );
  button.addEventListener('click', () => onPress(day));

  const item = document.createElement('li');
  item.className = 'door';
  item.dataset.day = day;
  item.style.setProperty('--i', day - 1);
  item.append(button);
  return item;
}

// States: locked, next (counting down), late (time passed, nothing uploaded), ready, opened.
export function showState(item, state, { now, title } = {}) {
  const day = Number(item.dataset.day);
  const [button, note] = [item.querySelector('button'), item.querySelector('.note')];
  if (state === 'next') note.replaceChildren('Opens in ', span('time', countdown(opensAt(day) - now)));
  if (item.dataset.state === state) return;

  item.dataset.state = state;
  item.querySelector('.topic').textContent = title ?? '';
  if (state !== 'next') note.textContent = { ready: 'Open', late: 'Later today' }[state] ?? '';
  button.setAttribute('aria-disabled', String(!['ready', 'opened'].includes(state)));
  button.setAttribute('aria-label', state === 'next' ? `Day ${day}, opens on ${revealDate(day)}` : {
    locked: `Day ${day}, not open yet`,
    late: `Day ${day}, comes later today`,
    ready: `Open day ${day}`,
    opened: `Day ${day}: ${title}`,
  }[state]);
}

export function refuse(item) {
  item.classList.remove('refused');
  void item.offsetWidth; // restart the shake
  item.classList.add('refused');
}
