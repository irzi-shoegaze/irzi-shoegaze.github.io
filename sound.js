// Plays 30-second previews from Apple's iTunes Search API, a random song each time.
const el = new Audio(), songs = new Map();
el.preload = 'auto';
let album = '', turn = 0, tell = () => {}, last = '';
const hush = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA';

// Ask for the songs early, so that pressing play answers at once.
export function load(id) {
  if (id && !songs.has(id)) songs.set(id, fetch(`https://itunes.apple.com/lookup?id=${id}&entity=song&limit=200&country=US`).then((r) => r.json()).then((d) => d.results.filter((s) => s.wrapperType === 'track' && s.previewUrl)).catch(() => { songs.delete(id); return null; }));
  return songs.get(id);
}
export const onSong = (fn) => { tell = fn; };
export function play(id) { el.src = hush; el.play().catch(() => {}); album = id; next(); } // the silent clip unlocks sound on phones
async function next() {
  const mine = ++turn, list = await load(album); if (mine !== turn) return;
  if (!list || !list.length) { tell(null); return; }
  const pool = list.length > 1 ? list.filter((s) => s.trackId !== last) : list, s = pool[Math.floor(Math.random() * pool.length)]; last = s.trackId;
  el.src = s.previewUrl; el.play().then(() => mine === turn && tell({ name: s.trackName, url: s.trackViewUrl })).catch(() => mine === turn && tell(null));
}
el.addEventListener('ended', () => { if (album && el.src !== hush) next(); });
export function stop() { turn++; album = ''; el.pause(); }
export const progress = () => album && el.duration > 1 ? el.currentTime / el.duration : 0;
