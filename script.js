'use strict';
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const media = (q) => window.matchMedia(q);
const wide = media('(max-width: 900px)'), phone = media('(max-width: 700px)'), calm = media('(prefers-reduced-motion: reduce)');

/* ---------- Settings ---------- */

// Start position of every window, in screen pixels. The last three are open at the start, in this stacking order.
const START = {
  blog: [130, 48], likes: [180, 130], recs: [200, 60], works: [230, 150], skills: [170, 170], now: [260, 200], elsewhere: [300, 120],
  terminal: [120, 240], titration: [150, 56], radio: [300, 180], display: [270, 130],
  index: [16, 52], about: [246, 62], player: [330, 324]
};
const OPEN_AT_START = ['index', 'about', 'player'];
const PAGES = ['about', 'blog', 'likes', 'recs', 'works', 'skills', 'now', 'elsewhere'];
const TABS = ['music', 'films', 'books', 'stuff', 'shows'];
const WALLS = ['Dots', 'Bondi', 'Lab notebook', 'Mountains'];
const COFFEE = ['Still curious, not yet awake.', 'Better. One more and the QC report writes itself.', 'That was the good stuff.', 'The cup is a render. It never runs out.'];
const HELP = ['about blog likes recs works skills now links', 'lab radio music display search night rain coffee clear'];
// Addresses that open a window under another name. The rest use the window's own id.
const ALIAS = { 'bangunlah-sebab-diam-itu-ada-harganya': 'blog', atheras: 'works', laptops: 'works' };

const SCREEN_SCALE = 0.9007;
// The page never scrolls. The scene covers the browser window and the bottom of the table is cropped when needed.
// Below 0.86 the 15px window text drops under about 11.5px. COMPUTER is the height that must always stay visible.
const MIN_SCALE = 0.86, COMPUTER = 740;

/* ---------- State ---------- */

const store = {
  load() { try { return JSON.parse(localStorage.getItem('irzi-os')) || {}; } catch (e) { return {}; } },
  keep(patch) { try { localStorage.setItem('irzi-os', JSON.stringify({ ...store.load(), ...patch })); } catch (e) {} }
};
const saved = store.load();
const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
const state = {
  full: false, night: false, autoNight: isNight(), rain: false, radio: false, sfx: false, big: false,
  crt: saved.crt !== false,
  wall: WALLS[saved.wall] ? saved.wall : 0,
  best: Number.isFinite(saved.best) ? saved.best : null,
  sips: 0, track: 0, k: 1
};

/* ---------- Windows ---------- */

const desk = $('#desk'), screen = $('#screen');
const wins = {};
let order = [];

for (const id of Object.keys(START)) {
  const el = document.getElementById(id);
  wins[id] = { el, body: $('.body', el), x: 0, y: 0, show: false, rolled: false, scroll: 0, from: null };
}
const active = () => order.filter((id) => wins[id].show).pop();
const scale = () => state.full ? 1 : state.k * SCREEN_SCALE;

function paint() {
  const top = active();
  order.forEach((id, i) => {
    const w = wins[id], s = w.el.style;
    s.left = w.x + 'px'; s.top = w.y + 'px'; s.zIndex = i + 1;
    w.el.classList.toggle('show', w.show);
    w.el.classList.toggle('rolled', w.rolled);
    w.el.classList.toggle('off', id !== top);
    $('[data-roll]', w.el).setAttribute('aria-expanded', !w.rolled);
  });
  drawBars();
}
function raise(id) { order = [...order.filter((x) => x !== id), id]; }
function front(id) { if (active() !== id) { raise(id); paint(); remember(); } }
function place() {
  order = Object.keys(START);
  for (const id of order) {
    const [x, y] = phone.matches ? [8, 50] : START[id];
    Object.assign(wins[id], { x, y, rolled: false, show: phone.matches ? id === 'index' : OPEN_AT_START.includes(id) });
  }
}
function setRolled(id, rolled) {
  const w = wins[id];
  if (rolled) w.scroll = w.body.scrollTop;
  w.rolled = rolled;
  paint(); remember();
  if (!rolled) w.body.scrollTop = w.scroll;
}
function open(id, { focus = true, address = id } = {}) {
  const w = wins[id];
  blip(660);
  closeFind(false);
  if (!w.show) w.from = document.activeElement;
  w.show = true; w.rolled = false;
  raise(id); paint();
  if (focus) w.el.focus({ preventScroll: true });
  visit(id === 'index' ? '' : address);
}
function close(id) {
  const w = wins[id], held = w.el.contains(document.activeElement);
  w.show = false;
  paint();
  if (held) {
    const next = active(), back = w.from;
    if (back && back !== document.body && back.isConnected && back.getClientRects().length) back.focus({ preventScroll: true });
    else if (next) wins[next].el.focus({ preventScroll: true });
  }
  if (windowFor(address()) === id) visit('', true); else remember();
}
function openRecs(tab, options) { pickTab(tab); open('recs', options); }
function pickTab(tab) {
  TABS.forEach((t) => { document.getElementById(t).hidden = t !== tab; });
  $$('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab));
}
function tidy() { place(); paint(); visit(''); }

// Dragging: pointer distance is divided by the scale, so the window stays under the cursor.
let drag = null;
for (const id of Object.keys(wins)) {
  const w = wins[id], bar = $('.bar', w.el);
  bar.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button')) return;
    const box = desk.getBoundingClientRect(), k = scale();
    drag = { id, k, sx: e.clientX, sy: e.clientY, x: w.x, y: w.y, mx: box.width / k - 80, my: box.height / k - 40 };
    bar.setPointerCapture(e.pointerId);
    front(id);
  });
  bar.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== id) return;
    w.x = Math.max(0, Math.min(drag.mx, drag.x + (e.clientX - drag.sx) / drag.k));
    w.y = Math.max(36, Math.min(drag.my, drag.y + (e.clientY - drag.sy) / drag.k));
    w.el.style.left = w.x + 'px'; w.el.style.top = w.y + 'px';
  });
  for (const end of ['pointerup', 'pointercancel']) bar.addEventListener(end, () => { drag = null; });
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) setRolled(id, !w.rolled); });
  $('[data-close]', bar).addEventListener('click', () => { blip(440); close(id); });
  $('[data-roll]', bar).addEventListener('click', () => setRolled(id, !w.rolled));
  // Tabbing into a covered window brings it forward, so focus is never hidden.
  w.el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) front(id); });
}

/* ---------- Address and Back button ---------- */

const address = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; } };
const windowFor = (hash) => ALIAS[hash] || (TABS.includes(hash) ? 'recs' : wins[hash] ? hash : null);
const snapshot = () => ({ order, shown: order.filter((id) => wins[id].show), rolled: order.filter((id) => wins[id].rolled) });
function remember() { try { history.replaceState(snapshot(), ''); } catch (e) {} }
function visit(hash, replace) {
  const url = hash ? '#' + hash : location.pathname + location.search;
  try { history[replace || hash === address() ? 'replaceState' : 'pushState'](snapshot(), '', url); } catch (e) {}
  retitle();
}
function retitle() {
  const id = windowFor(address()), name = id && wins[id].el.dataset.title;
  document.title = name ? name + ' - irzi' : 'irzi';
}
function route(options) {
  const hash = address(), id = windowFor(hash);
  if (TABS.includes(hash)) openRecs(hash, { ...options, address: hash });
  else if (id) open(id, { ...options, address: hash });
}
window.addEventListener('popstate', (e) => {
  const s = e.state;
  if (!s || !s.shown) { route({ focus: false }); return; }
  order = s.order.slice();
  for (const id of order) { wins[id].show = s.shown.includes(id); wins[id].rolled = s.rolled.includes(id); }
  if (TABS.includes(address())) pickTab(address());
  closeFind(false); paint(); retitle();
});

/* ---------- Layout ---------- */

function fit() {
  const width = root.clientWidth, height = window.innerHeight;
  state.k = Math.min(height / COMPUTER, Math.max(height / 1120, width / 1920, MIN_SCALE));
  root.style.setProperty('--k', state.k);
  // Part of the 1920px scene that is on the page
  const half = width / state.k / 2, bottom = height / state.k, from = Math.max(0, 960 - half), to = Math.min(1920, 960 + half);
  $$('.hot').forEach((h) => {
    const x = parseFloat(h.style.left), w = parseFloat(h.style.width), y = parseFloat(h.style.top), tall = parseFloat(h.style.height), a = Math.max(x, from), b = Math.min(x + w, to);
    h.style.visibility = b - a < Math.min(w, 120) * 0.5 || bottom - y < Math.min(tall, 120) * 0.5 ? 'hidden' : '';
    const label = h.firstElementChild.offsetWidth / 2 + 8;
    h.style.setProperty('--lx', Math.max(from + label, Math.min(to - label, x + w / 2)) - x + 'px');
  });
  keepInside();
}
function keepInside() {
  const k = scale(), box = desk.getBoundingClientRect();
  for (const w of Object.values(wins)) {
    w.x = Math.max(0, Math.min(w.x, box.width / k - 80));
    w.y = Math.max(36, Math.min(w.y, box.height / k - 40));
  }
  paint();
}
function setFull(full) {
  state.full = full;
  root.classList.toggle('full', full);
  $('#full').textContent = full ? 'Show computer' : 'Full screen';
  fit(); drawRain();
}
let wasPhone = false;
function relayout() {
  if (phone.matches && !wasPhone) place();
  wasPhone = phone.matches;
  setFull(wide.matches);
}
wide.addEventListener('change', relayout);
phone.addEventListener('change', relayout);
window.addEventListener('resize', fit);

function tick() {
  $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (isNight() !== state.autoNight) { state.autoNight = isNight(); setNight(state.autoNight); }
}

let quiet;
function say(text, ms = 3200) {
  clearTimeout(quiet);
  $('#toast').textContent = text;
  quiet = setTimeout(() => { $('#toast').textContent = ''; }, ms);
}

/* ---------- Switches ---------- */

function setSwitch(name, on) {
  $$(`[data-switch="${name}"]`).forEach((b) => b.setAttribute('aria-checked', on));
  $$(`.hot[data-act="${name}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
}
function setNight(on) { state.night = on; root.classList.toggle('night', on); setSwitch('night', on); }
function toggleNight() { blip(state.night ? 520 : 330); setNight(!state.night); }
function setCrt(on) { state.crt = on; root.classList.toggle('no-crt', !on); setSwitch('crt', on); }
function setWall(i) {
  state.wall = i;
  WALLS.forEach((_, n) => screen.classList.toggle('wall-' + n, n === i));
  $$('[data-wall]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.wall === i));
}
function toggleRain() {
  state.rain = !state.rain;
  if (audio()) wet.gain.setTargetAtTime(state.rain ? 0.22 : 0, ac.currentTime, 0.5);
  setSwitch('rain', state.rain);
  $('[data-label="rain"]').textContent = state.rain ? 'Stop rain' : 'Add rain';
  drawRain();
  say(state.rain ? 'Here it comes again.' : 'The rain stops.');
}

let rainLoop;
function drawRain() {
  cancelAnimationFrame(rainLoop);
  const g = $('#rain').getContext('2d');
  g.clearRect(0, 0, 1920, 736);
  if (!state.rain || state.full) return;
  const drops = Array.from({ length: 230 }, () => ({ x: Math.random() * 1960, y: Math.random() * 736, z: 0.4 + Math.random() * 0.8 }));
  let last = 0;
  const step = (now) => {
    const t = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
    last = now;
    g.clearRect(0, 0, 1920, 736); g.save(); g.beginPath(); g.rect(0, 0, 496, 736); g.rect(1424, 0, 496, 736); g.clip(); g.lineCap = 'round';
    for (const d of drops) {
      g.strokeStyle = `rgba(232,243,255,${0.34 * d.z})`; g.lineWidth = 1.7 * d.z;
      g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - 5 * d.z, d.y + 34 * d.z); g.stroke();
      d.y += 24 * d.z * t; d.x -= 3.4 * d.z * t;
      if (d.y > 736) { d.y = -40; d.x = Math.random() * 1960; }
    }
    g.restore();
    if (!calm.matches) rainLoop = requestAnimationFrame(step);
  };
  step(0);
}

/* ---------- Sound: the audio context is only made inside a click or key press ---------- */

let ac, main, scope, wet, band, beat;
function audio() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A();
    main = ac.createGain(); main.gain.value = $('#vol').value / 100;
    scope = ac.createAnalyser(); scope.fftSize = 128; scope.smoothingTimeConstant = 0.85;
    main.connect(scope); scope.connect(ac.destination);
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const n = ac.createBufferSource(); n.buffer = buf; n.loop = true;
    const lo = ac.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 1500;
    const hi = ac.createBiquadFilter(); hi.type = 'highpass'; hi.frequency.value = 260;
    wet = ac.createGain(); wet.gain.value = 0;
    n.connect(lo); lo.connect(hi); hi.connect(wet); wet.connect(main); n.start();
    band = ac.createGain(); band.gain.value = 0; band.connect(main);
  }
  ac.resume();
  return ac;
}
function note(f, at, len, loud, type) {
  const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
  o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = type === 'triangle' ? 900 : 2200;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + (len > 2 ? 0.9 : 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(l); l.connect(g); g.connect(band); o.start(at); o.stop(at + len + 0.1);
}
function playBar(i) {
  if (!state.radio) return;
  const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], hz = (m) => 440 * Math.pow(2, (m - 69) / 12), at = ac.currentTime + 0.06;
  chords[i % 4].forEach((m) => note(hz(m), at, 4.8, 0.07, 'triangle'));
  note(hz(chords[i % 4][0] - 12), at, 3.6, 0.13, 'sine');
  for (let b = 0; b < 4; b += 0.5) if (Math.random() < 0.42) note(hz([72, 74, 76, 79, 81][Math.floor(Math.random() * 5)]), at + b + Math.random() * 0.03, 1.4, 0.05, 'sine');
  beat = setTimeout(() => playBar(i + 1), 4000);
}
function playRadio() {
  if (!audio()) { say('This browser has no audio.'); return; }
  state.radio = !state.radio;
  clearTimeout(beat);
  band.gain.setTargetAtTime(state.radio ? 1 : 0, ac.currentTime, 0.2);
  $('[data-act="play"]').textContent = state.radio ? 'Pause' : 'Play';
  if (state.radio) playBar(0);
}
function blip(f) {
  if (!state.sfx || !audio()) return;
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime;
  o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.05, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
  o.connect(g); g.connect(main); o.start(at); o.stop(at + 0.08);
}
let barLoop;
function drawBars() {
  cancelAnimationFrame(barLoop);
  if (!wins.radio.show || wins.radio.rolled) return;
  const g = $('#bars').getContext('2d'), data = new Uint8Array(64);
  const step = () => {
    if (scope && !calm.matches) scope.getByteFrequencyData(data);
    g.clearRect(0, 0, 540, 140);
    for (let i = 0; i < 27; i++) {
      const lit = 1 + Math.round(data[i + 1] / 255 * 11);
      for (let j = 0; j < lit; j++) { g.fillStyle = j > 8 ? '#FFC94A' : '#4FD0EC'; g.fillRect(i * 20 + 3, 128 - j * 11, 15, 8); }
    }
    if (!calm.matches) barLoop = requestAnimationFrame(step);
  };
  step();
}
$('#vol').addEventListener('input', (e) => { if (main) main.gain.value = e.target.value / 100; });
calm.addEventListener('change', () => { drawRain(); drawBars(); });

/* ---------- Titration ---------- */

const freshLab = () => ({ v: 0, end: Math.round((13 + Math.random() * 9) * 20) / 20, done: false, n: 0, msg: 'The flask is clear.' });
let lab = freshLab();
function drawLab() {
  const d = lab.v - lab.end, h = Math.round(lab.v / 25 * 125), drop = $('#lab-drop');
  $('#lab-vol').textContent = lab.v.toFixed(2);
  $('#lab-msg').textContent = lab.msg;
  $('#lab-level').setAttribute('y', 20 + h);
  $('#lab-level').setAttribute('height', 134 - h);
  $('#lab-flask').setAttribute('fill', d < -0.7 ? '#EAF6F8' : d < 0 ? '#F9EEF3' : d < 0.12 ? '#FBCFE0' : d < 0.5 ? '#F58DB8' : '#DB2C7C');
  drop.setAttribute('class', lab.n ? 'd' + lab.n % 2 : '');
  $('#lab-best').textContent = state.best === null ? 'No result yet.' : 'Your best: off by ' + state.best.toFixed(2) + ' mL';
}
function pour(ml) {
  if (lab.done) return;
  const v = Math.min(25, Math.round((lab.v + ml) * 100) / 100), d = v - lab.end;
  blip(900);
  lab.v = v; lab.n++;
  lab.msg = v >= 25 ? 'The burette is empty.' : d >= 0.5 ? 'That is very pink.' : d >= 0 ? 'Faint pink, and it stays.' : d > -0.7 ? 'Pink flashes, then fades. Close.' : d > -2.5 ? 'A pink swirl where the drop lands.' : 'The flask is clear.';
  drawLab();
}
function judge() {
  if (lab.done) return;
  const d = Math.round((lab.v - lab.end) * 100) / 100;
  if (d < 0) lab.msg = 'Not yet. The pink does not hold.';
  else {
    lab.done = true;
    lab.msg = (d <= 0.05 ? 'Within a drop. Sign the report.' : d <= 0.2 ? 'Good work. Accepted.' : d <= 0.6 ? 'A little over. Run a duplicate.' : 'Overshot. Try a new sample.') + ' Endpoint ' + lab.end.toFixed(2) + ' mL, off by ' + d.toFixed(2) + '.';
    state.best = state.best === null ? d : Math.min(state.best, d);
    store.keep({ best: state.best });
  }
  drawLab();
}

/* ---------- Music player: reads the Music list in the recommendations ---------- */

const songs = $$('#music li');
function showTrack(i) {
  state.track = (i + songs.length) % songs.length;
  const li = songs[state.track], p = wins.player.el;
  $('img', p).src = $('img', li).getAttribute('src');
  $('.song', p).textContent = $('h4', li).textContent;
  $('.by', p).textContent = $('.by', li).textContent;
}

/* ---------- Blog ---------- */

const blog = wins.blog.body;
blog.addEventListener('scroll', () => {
  $('.read i').style.width = Math.round(blog.scrollTop / Math.max(1, blog.scrollHeight - blog.clientHeight) * 100) + '%';
}, { passive: true });
function bigger() {
  state.big = !state.big;
  blog.classList.toggle('big', state.big);
  $('[data-act="bigger"]').textContent = state.big ? 'Teks normal' : 'Perbesar teks';
}

/* ---------- Search ---------- */

const finder = $('#find'), q = $('#q'), hits = $('#hits');
const go = (label, kind, run) => ({ label, kind, run });
const command = (label, run) => go(label, 'command', () => { closeFind(); run(); });
const catalogue = [
  ...PAGES.map((id) => go(id, 'page', () => open(id))),
  go('Titration game', 'app', () => open('titration')), go('Terrace radio', 'app', () => open('radio')), go('Music player', 'app', () => open('player')),
  go('Terminal', 'app', () => open('terminal')), go('Display and wallpaper', 'app', () => open('display')),
  go($('.post h3').textContent, 'post', () => open('blog')),
  ...$$('.work h3').map((h) => go(h.textContent, 'work', () => open('works'))),
  command('Night on or off', toggleNight), command('Rain on or off', toggleRain), command('Clean up windows', tidy),
  ...TABS.flatMap((t) => [
    go(t[0].toUpperCase() + t.slice(1), 'recs', () => openRecs(t)),
    ...$$(`#${t} h4`).map((h) => go(h.textContent, t, () => openRecs(t)))
  ])
];
let found = [], sel = 0, findFrom = null;
function openFind() {
  if (finder.hidden) findFrom = document.activeElement;
  finder.hidden = false;
  q.value = ''; sel = 0;
  listHits();
  q.focus({ preventScroll: true });
}
function closeFind(refocus = true) {
  if (finder.hidden) return;
  // Hand focus back first, so a window opened from search knows where to return to.
  if (findFrom && findFrom.isConnected) findFrom.focus({ preventScroll: true });
  if (refocus === false && document.activeElement === q) q.blur();
  finder.hidden = true;
}
function listHits() {
  const text = q.value.trim().toLowerCase();
  found = catalogue.filter((h) => (h.label + ' ' + h.kind).toLowerCase().includes(text)).slice(0, 7);
  hits.replaceChildren(...found.map((h, i) => {
    const b = document.createElement('button'), label = document.createElement('span'), kind = document.createElement('span');
    b.type = 'button'; b.id = 'hit-' + i; b.tabIndex = -1; b.className = 'row';
    b.setAttribute('role', 'option');
    label.className = 'label'; label.textContent = h.label;
    kind.className = 'kind'; kind.textContent = h.kind;
    b.append(label, ' ', kind);
    b.addEventListener('click', h.run);
    return b;
  }));
  $('#nohits').textContent = found.length ? '' : 'Nothing by that name. Try “books” or “night”.';
  markHit();
}
function markHit() {
  [...hits.children].forEach((b, i) => { b.classList.toggle('on', i === sel); b.setAttribute('aria-selected', i === sel); });
  if (found.length) q.setAttribute('aria-activedescendant', 'hit-' + sel); else q.removeAttribute('aria-activedescendant');
}
q.addEventListener('input', () => { sel = 0; listHits(); });
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(found.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); markHit(); }
  if (e.key === 'Enter' && !e.isComposing && found[sel]) { e.preventDefault(); found[sel].run(); }
  if (e.key === 'Tab') e.preventDefault();
});

/* ---------- Terminal ---------- */

const prompt = $('.prompt input');
let log = ['irzi os 2.0 ready. type help'], past = [], at = 0;
function drawLog() {
  $('.log').replaceChildren(...log.map((t) => { const d = document.createElement('div'); d.textContent = t; return d; }));
}
const COMMANDS = { about: 'about', blog: 'blog', likes: 'likes', recs: 'recs', works: 'works', skills: 'skills', now: 'now', links: 'elsewhere', music: 'player', lab: 'titration', radio: 'radio', display: 'display' };
function run(c) {
  let out = ['unknown command. type help'], then = null;
  if (c === 'help') out = HELP;
  else if (Object.hasOwn(COMMANDS, c)) { out = ['opening ' + c]; then = () => open(COMMANDS[c], { focus: false }); }
  else if (c === 'coffee') out = [COFFEE[state.sips++ % 4].toLowerCase()];
  else if (c === 'night') { out = [state.night ? 'good morning' : 'good night']; then = toggleNight; }
  else if (c === 'rain') { out = ['asking the sky']; then = toggleRain; }
  else if (c === 'search') { out = ['press / any time']; then = openFind; }
  else if (c === 'whoami') out = ['a visitor. welcome'];
  past.push(c); at = past.length;
  log = c === 'clear' ? [] : [...log, '> ' + c, ...out].slice(-12);
  prompt.value = '';
  drawLog();
  if (then) then();
}
prompt.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && prompt.value.trim()) run(prompt.value.trim().toLowerCase());
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
    prompt.value = past[at] || '';
  }
});

/* ---------- Clicks and keys ---------- */

const ACTIONS = {
  sip: () => say(COFFEE[state.sips++ % 4]),
  books: () => openRecs('books'),
  titrate: () => open('titration'),
  tune: () => open('radio'),
  rain: toggleRain,
  night: toggleNight,
  wall: () => { setWall((state.wall + 1) % WALLS.length); store.keep({ wall: state.wall }); say('Wallpaper: ' + WALLS[state.wall]); },
  crt: () => { setCrt(!state.crt); store.keep({ crt: state.crt }); },
  sfx: () => { state.sfx = !state.sfx; setSwitch('sfx', state.sfx); blip(660); },
  bin: () => { blip(300); tidy(); say('Windows back in place.'); },
  full: () => setFull(!state.full),
  find: openFind, unfind: () => closeFind(),
  prev: () => showTrack(state.track - 1), next: () => showTrack(state.track + 1),
  play: playRadio, judge, fresh: () => { lab = freshLab(); drawLab(); }, bigger
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act],[data-open],[data-tab],[data-wall],[data-pour],a[href^="#"]');
  if (!b) return;
  const d = b.dataset;
  if (d.act) ACTIONS[d.act]();
  else if (d.open) open(d.open);
  else if (d.tab) pickTab(d.tab);
  else if (d.wall) { setWall(+d.wall); store.keep({ wall: state.wall }); }
  else if (d.pour) pour(+d.pour);
  else if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); open(b.hash.slice(1)); }
});
window.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA/.test(e.target.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openFind(); }
  else if (e.key === '/' && !typing) { e.preventDefault(); openFind(); }
  else if (e.key === 'Escape') {
    if (!finder.hidden) closeFind();
    else { const a = active(); if (a && a !== 'index') close(a); }
  }
});

/* ---------- Start ---------- */

setNight(state.autoNight);
setCrt(state.crt);
setWall(state.wall);
setSwitch('rain', false);
pickTab('music');
drawLab(); drawLog(); tick();
place(); relayout();
remember();
route({ focus: false });
setInterval(tick, 15000);
document.fonts.ready.then(fit);
if (calm.matches) $('#boot').remove();
else setTimeout(() => $('#boot').remove(), 1500);
setTimeout(() => { if (!wide.matches) say('Tip: the things on the table work too. Try the umbrella.', 9000); }, 3200);
})();
