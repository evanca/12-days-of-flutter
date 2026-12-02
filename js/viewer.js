// Full-screen carousel: swipe, arrow keys, or the buttons.
const dialog = document.querySelector('#viewer');
const part = name => dialog.querySelector(`[data-part="${name}"]`);
const [heading, track, count, links, prev, next] = ['title', 'track', 'count', 'links', 'prev', 'next'].map(part);
let current = 0;

function mark(index) {
  current = index;
  const total = track.children.length;
  count.textContent = `${index + 1} of ${total}`;
  [...track.children].forEach((slide, i) => slide.toggleAttribute('data-current', i === index));
  prev.disabled = index === 0;
  next.disabled = index === total - 1;
  if (document.activeElement === document.body) dialog.focus();
}

function show(index, behavior) {
  const slide = track.children[Math.max(0, Math.min(track.children.length - 1, index))];
  track.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2, behavior });
  mark([...track.children].indexOf(slide));
}

// After a swipe, the slide in the middle of the track is the current one.
const middle = new IntersectionObserver(
  entries => {
    const hit = entries.find(entry => entry.isIntersecting);
    if (hit && dialog.open) mark([...track.children].indexOf(hit.target));
  },
  { root: track, rootMargin: '0px -49.5%' },
);

const link = (href, text) => Object.assign(document.createElement('a'), { href, textContent: text, target: '_blank', rel: 'noopener noreferrer' });

export function openViewer({ day, title, folder, slides, post }) {
  heading.textContent = `Day ${day}: ${title}`;
  middle.disconnect();
  track.replaceChildren(...slides.map(({ src, alt }, i) => {
    const image = Object.assign(new Image(1080, 1350), { src: `${folder}/${src}`, alt, loading: i < 2 ? 'eager' : 'lazy' });
    image.addEventListener('click', () => show(i, 'smooth'));
    return image;
  }));
  links.replaceChildren(...(post ? [link(post, 'LinkedIn post')] : []));
  dialog.showModal();
  show(0, 'instant');
  [...track.children].forEach(slide => middle.observe(slide));
}

prev.addEventListener('click', () => show(current - 1, 'smooth'));
next.addEventListener('click', () => show(current + 1, 'smooth'));
part('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('keydown', event => {
  const index = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: track.children.length - 1 }[event.key];
  if (index === undefined) return;
  event.preventDefault();
  show(index, 'smooth');
});
new ResizeObserver(() => { if (dialog.open) show(current, 'instant'); }).observe(dialog);

export const onViewerClose = run => dialog.addEventListener('close', run);
