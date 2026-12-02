// Loads a day's carousel. The page calls this only after the day's reveal time.
const loaded = new Map();
const isImage = name => typeof name === 'string' && /^[\w-]+\.webp$/.test(name);
const isLinkedIn = url => typeof url === 'string' && URL.canParse(url) && new URL(url).origin === 'https://www.linkedin.com';

// Keeps only what the viewer uses, and only if it looks as it should.
function check({ title, post, slides }) {
  if (typeof title !== 'string' || !Array.isArray(slides) || !slides.length || !slides.every(s => isImage(s.src))) return null;
  return {
    title,
    slides: slides.map(({ src, alt }) => ({ src, alt: String(alt ?? '') })),
    post: isLinkedIn(post) ? post : null,
  };
}

export async function loadDay(day) {
  if (loaded.has(day)) return loaded.get(day);
  const folder = `days/${String(day).padStart(2, '0')}`;
  try {
    const response = await fetch(`${folder}/day.json`, { cache: 'no-cache' });
    const data = response.ok ? check(await response.json()) : null;
    if (!data) return null;
    loaded.set(day, { day, folder, ...data });
    return loaded.get(day);
  } catch {
    return null; // offline, or the day isn't uploaded yet
  }
}
