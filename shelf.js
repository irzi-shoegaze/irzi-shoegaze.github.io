import * as T from './vendor/three.js';
import { make, shelf, turntable, lampObj, vinyl, typed } from './things.js';
import { room } from './room.js';
import { titration } from './titration.js';
import * as sound from './sound.js';
import { mess } from './mess.js';

const $ = (id) => document.getElementById(id), root = document.documentElement;
const sheet = $('sheet'), tip = $('tip'), status = $('status'), V = T.Vector3;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => innerWidth <= 760;
const arts = [...document.querySelectorAll('.sheet article')];
const name = (a) => a.querySelector('h2').textContent;
const picture = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#8a7a74'; g.fillRect(0, 0, 64, 64); ok(c); }; i.src = src; });

// ---------- plain list, only where 3D is missing ----------
function asList() { root.classList.add('list'); $('credits').hidden = false; arts.forEach((a) => { a.hidden = true; }); }
let held = null, playing = null, song = null, night = false, dirty = 60;
const draw = (n = 60) => { dirty = Math.max(dirty, n); };

// ---------- scene ----------
let gl; try { gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
if (!gl) asList(); else start();

async function start() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 2, 340), pr = new T.PMREMGenerator(gl);
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.autoUpdate = false; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NeutralToneMapping;
  document.body.prepend(gl.domElement); gl.domElement.setAttribute('aria-hidden', 'true');
  scene.environment = pr.fromScene(new T.RoomEnvironment(), .04).texture; scene.background = new T.Color(); scene.fog = new T.Fog('#dbe9ee', 72, 330);
  const sky = new T.HemisphereLight('#ffffff', '#e2b98e', 1), sun = new T.DirectionalLight('#fff0d8', 1), fill = new T.DirectionalLight('#fff6ea', 1);
  sun.position.set(-32, 17, 12.5); sun.target.position.set(0, 4, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -18, near: 4, far: 80 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 5; fill.position.set(12, 15, 24); scene.add(sky, sun, sun.target, fill);
  const home = room(phone()); scene.add(home.g);

  const S = shelf(), [y0, y1, y2] = S.tops; scene.add(S.o);
  const deck = turntable(); deck.o.position.set(3.25, y2, 0); scene.add(deck.o);
  const lamp = lampObj(); lamp.o.position.set(-5.55, y1, -.2); scene.add(lamp.o);
  const bulb = new T.PointLight('#ffb057', 0, 44, 1.15); bulb.position.set(-5.35, y1 + 1.5, .5); bulb.castShadow = true; bulb.shadow.mapSize.setScalar(1024); bulb.shadow.bias = -.004; bulb.shadow.normalBias = .04; bulb.shadow.radius = 10; scene.add(bulb);

  await Promise.all([document.fonts.load('800 40px Schibsted'), document.fonts.load('500 40px Schibsted'), document.fonts.load('800 40px Newsreader'), document.fonts.load('400 40px Newsreader')]).catch(() => {});
  const imgs = await Promise.all(arts.map((a) => a.dataset.kind === 'frame' ? picture('images/pfp.jpg') : a.dataset.kind === 'paper' ? picture('images/bangunlah-sebab-diam-itu-ada-harganya.jpg') : a.dataset.img ? picture('images/' + a.dataset.img + '.jpg') : a.dataset.type ? typed(a.dataset.kind === 'book' ? 1.36 : 2, 2, a.dataset.type.split('|'), a.dataset.sub, ...a.dataset.ink.split(',')) : null));

  // ---------- where things stand ----------
  const Y = Math.PI / 2, things = [], by = {}, sizes = { 'little-prince': [1.95, .2], educated: [2.1, .34], 'nice-guy': [2.05, .24], 'fear-and-trembling': [1.9, .22], persuasion: [1.85, .28], 'superior-man': [2, .2], 'steve-jobs': [2.15, .46] };
  let bx = -5.75, cx = -3.55, rx = -5.35;
  arts.forEach((el, i) => {
    const k = el.dataset.kind, a = { img: imgs[i], mark: el.id === 'fear-and-trembling', title: name(el), by: k === 'book' ? (el.dataset.sub.startsWith('Reading') ? 'Kierkegaard' : el.dataset.sub.split(' ').pop()) : '', text: k === 'paper' ? el.querySelector('.read').textContent.replace(/\s+/g, ' ').trim() : '' };
    if (sizes[el.id]) [a.h, a.t] = sizes[el.id];
    const m = make[k](a), p = new V(), r = new T.Euler();
    const stand = (x, y, z, ry = 0, rz = 0) => { p.set(x, y + (m.base ?? m.h / 2), z); r.set(0, ry, rz, 'YXZ'); };
    if (k === 'book') { stand(bx + m.t / 2, y2, .35, Y); bx += m.t + .025; }
    if (k === 'case') { stand(cx, y1, .75, Y); cx += .25; }
    if (k === 'record') { stand(rx, y0, .1, Y, 0); r.set(0, Y, 0, 'YXZ'); rx += .315; }
    if (k === 'frame') { stand(-2.45, y2, -.8, .2); r.x = -.13; }
    if (k === 'paper') { p.set(-.35, y2 + .06, .1); r.set(-Y, 0, .12, 'XYZ'); }
    if (k === 'laptop') stand(.35, y1, 0, .12);
    if (k === 'cup') stand(2.75, y1, .2);
    if (k === 'card') stand(4.35, y1, .7, .28);
    if (k === 'handheld') { stand(1.45, y0, .7, .22); r.x = -.2; p.y += .1; }
    if (k === 'watch') stand(3.45, y0, .8, .35);
    if (k === 'buds') stand(5.05, y0, .6, .2);
    const g = new T.Group(); g.add(m.o); g.position.copy(p); g.rotation.copy(r); scene.add(g);
    const pad = new T.Mesh(new T.BoxGeometry(Math.max(m.w, phone() ? 1.5 : .7), Math.max(m.h, phone() ? 1.3 : .7), Math.max(m.t, .24))); pad.visible = false; g.add(pad);
    const t = { el, id: el.id, k, m, g, p0: p.clone(), q0: g.quaternion.clone(), up: 0, state: 'shelf', wait: 0, disc: m.disc, slide: 0, img: imgs[i] };
    g.traverse((o) => { o.userData.t = t; }); things.push(t); by[t.id] = t;
  });
  deck.o.traverse((o) => { o.userData.deck = true; }); lamp.o.traverse((o) => { o.userData.lamp = true; });
  const toy = by['switch-oled'].m, game = titration(toy.screen.image, (msg) => { toy.screen.needsUpdate = true; if ($('said').textContent !== msg) $('said').textContent = msg; draw(4); });
  const pet = mess({ things, tops: S.tops, R: S.R, deckTop: .5, deck: { x: 3.25, y: y2, z: 0 }, calm: () => calm.matches, rug: home.rug, nest: home.nest, onChange: () => { label(); draw(30); } }); scene.add(pet.g);
  const spare = {}; things.filter((t) => t.k === 'record').forEach((t) => { const d = vinyl(t.img); d.visible = false; scene.add(d); spare[t.id] = d; });
  const spot = new V(-.45, .6, 0).add(deck.o.position);

  // ---------- keyboard list ----------
  const ul = document.createElement('ul'); $('keys').append(ul);
  things.forEach((t) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = name(t.el) + ', ' + t.el.dataset.sub; b.onclick = () => hold(t); b.onfocus = () => { hover = t; draw(); }; b.onblur = () => { if (hover === t) hover = null; draw(); }; li.append(b); ul.append(li); });
  { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = 'Switch the lamp'; b.onclick = () => light(!night); li.append(b); ul.append(li); }

  // ---------- picking up and putting back ----------
  let hover = null, from = null;
  const quiet = (t) => /handheld|watch|buds/.test(t.k);
  function hold(t, still) {
    if (held === t) return; if (held) put(true);
    held = t; t.state = 'held'; t.wait = .17; hover = null; arts.forEach((a) => { a.hidden = a !== t.el; }); const q = quiet(t);
    sheet.classList.toggle('wide', t.el.hasAttribute('data-wide')); sheet.classList.toggle('on', !q); $('full').hidden = t.k !== 'paper'; $('bar').hidden = !q; $('pad').hidden = t.k !== 'handheld'; $('foot').hidden = q; sheet.scrollTop = 0; $('credits').hidden = !/record|book|case/.test(t.k); $('thanks').hidden = t.k !== 'record';
    if (t.k === 'record') sound.load(t.el.dataset.itunes);
    if (!still) { from = document.activeElement; (q ? $('drop') : sheet).focus({ preventScroll: true }); } if (location.hash.slice(1) !== t.id) history.replaceState(null, '', '#' + t.id); label(); draw(90);
  }
  function put(swap) {
    if (full) grow(false); if (!held) return; held.state = 'back'; held.wait = .24; held = null;
    if (!swap) { sheet.classList.remove('on'); $('bar').hidden = true; $('foot').hidden = false; history.replaceState(null, '', location.pathname + location.search); if (from && from.isConnected && from.closest('#keys')) from.focus({ preventScroll: true }); from = null; } label(); draw(90);
  }
  $('drop').onclick = () => put();
  for (const b of $('pad').querySelectorAll('button')) { b.onclick = () => game.press(b.dataset.key); b.onfocus = () => game.look(undefined, undefined, b.matches(':focus-visible') ? b.dataset.key : ''); b.onblur = () => game.look(undefined, undefined, ''); }
  let pour = 0; const key = () => { if (!held || held.k !== 'handheld' || held.wait > 0) return ''; ray.setFromCamera(mouse, cam); const h = ray.intersectObject(toy.glass, false)[0]; return h ? game.at(h.uv.x, h.uv.y) : ''; }, drip = (id, first) => { game.press(id); clearTimeout(pour); if (+id) pour = setTimeout(() => drip(id), first ? 420 : 130); }, letGo = () => { clearTimeout(pour); game.look(undefined, ''); };
  $('tidy').onclick = () => { pet.tidy(); draw(120); };
  $('back').onclick = () => put();
  // the article can take the whole screen
  let full = false, fullAt = 0; const grow = (on) => { full = on; fullAt = performance.now(); sheet.classList.toggle('full', on); $('full').textContent = on ? 'Exit full screen' : 'Full screen'; $('full').setAttribute('aria-pressed', on); draw(90); };
  $('full').onclick = () => { const r = sheet.scrollTop / Math.max(1, sheet.scrollHeight - sheet.clientHeight); grow(!full); sheet.scrollTop = r * (sheet.scrollHeight - sheet.clientHeight); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (full) grow(false); else put(); } });
  const old = { 'bangunlah-sebab-diam-itu-ada-harganya': 'blog', laptops: 'works', atheras: 'works', likes: 'about', elsewhere: 'about', titration: 'switch-oled' }; // addresses from the previous site
  const route = () => { const id = location.hash.slice(1), t = by[old[id] || id]; if (t) hold(t, true); }; addEventListener('hashchange', route);

  // ---------- the record player ----------
  const acts = {};
  things.filter((t) => t.k === 'record').forEach((t) => {
    const go = document.createElement('button'), note = document.createElement('p'); go.type = 'button'; go.className = 'go'; note.className = 'song'; note.setAttribute('role', 'status');
    go.onclick = () => playing === t ? stop() : play(t); if (t.el.dataset.itunes) t.el.append(go); else note.textContent = 'This one is not on iTunes, so it stays silent.'; t.el.append(note); acts[t.id] = { go, note };
  });
  sound.onSong((s) => { song = s || { none: true }; label(); });
  function label() {
    Object.keys(acts).forEach((id) => { const { go, note } = acts[id], on = playing === by[id]; go.textContent = on ? 'Stop' : 'Play this record'; if (!by[id].el.dataset.itunes) return; note.textContent = '';
      if (on && song && song.name) { const b = document.createElement('b'), a = document.createElement('a'); b.textContent = song.name; a.href = song.url; a.textContent = 'Listen on Apple Music'; note.append(b, document.createElement('br'), a); } else if (on) note.textContent = song ? 'No sound here. This page can’t reach iTunes.' : 'Finding a song…'; });
    $('stop').hidden = !playing; status.textContent = playing ? (song && song.none ? 'No sound here. This page can’t reach iTunes.' : song ? 'Playing ' + song.name + ', ' + playing.el.dataset.sub : 'Finding a song…') : held ? (held.k === 'record' && held.el.dataset.itunes ? 'Drag it onto the turntable, or press play.' : '') : pet.loose.size ? 'The cat knocked down ' + pet.loose.size + (pet.loose.size === 1 ? ' thing.' : ' things.') : 'Pick anything up. The records play.'; $('tidy').hidden = !pet.loose.size;
  }
  const disc = { t: null, mode: '', wait: 0 };
  function play(t) {
    if (!t.el.dataset.itunes) { if (t.state === 'drag') { t.state = held === t ? 'held' : 'back'; } status.textContent = 'This one is not on iTunes.'; draw(); return; }
    if (disc.t && disc.t !== t) { spare[disc.t.id].visible = false; }
    const d = spare[t.id]; if (disc.t !== t) { scene.updateMatrixWorld(true); t.disc.matrixWorld.decompose(d.position, d.quaternion, d.scale); }
    d.visible = true; t.disc.visible = false; disc.t = t; disc.mode = 'on'; disc.wait = .45; playing = t; song = null; sound.play(t.el.dataset.itunes);
    if (held === t && phone()) put(); else if (t.state === 'drag') { t.state = 'back'; t.wait = .1; if (held === t) put(); } label(); draw(120);
  }
  function stop() { sound.stop(); playing = song = null; if (disc.t) { disc.mode = 'off'; disc.wait = .5; } label(); draw(120); }
  $('stop').onclick = stop;

  // ---------- light ----------
  let lit = 0;
  function light(on) { night = on; root.classList.toggle('night', on); draw(120); }
  const asked = root.dataset.theme, hr = new Date().getHours(); light(asked ? asked === 'dark' : hr >= 18 || hr < 6); lit = night ? 1 : 0;

  // ---------- camera ----------
  const view = { yaw: phone() ? .74 : .42, pitch: .3, ty: phone() ? .74 : .42, tp: .3, px: 0, py: 0, sx: 0, sy: 0, d: 40 }, look = new V(.3, phone() ? 5 : 5.3, 0), corners = [];
  for (const x of [-7.9, 7.9]) for (const y of [0, 9.6]) for (const z of [-1.9, 1.9]) corners.push(new V(x, y, z));
  let W = 0, H = 0; const free = { w: 0, h: 0 };
  const aim = (d) => { const yw = view.yaw + view.px * .07, p = view.pitch - view.py * .05; cam.position.set(Math.sin(yw) * Math.cos(p), Math.sin(p), Math.cos(yw) * Math.cos(p)).multiplyScalar(d).add(look); cam.lookAt(look); cam.updateMatrixWorld(); };
  function size() { W = innerWidth; H = innerHeight; gl.setSize(W, H, false); cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix(); const keep = [view.px, view.py]; view.px = view.py = 0;
    const v = new V(), mx = phone() ? .98 : .8, my = phone() ? .86 : .8; let lo = 12, hi = 110; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; aim(d); const fit = corners.every((c) => { v.copy(c).project(cam); return Math.abs(v.x) < mx && Math.abs(v.y) < my; }); if (fit) hi = d; else lo = d; } view.d = hi; [view.px, view.py] = keep; draw(); }
  addEventListener('resize', size); size();

  // ---------- pointer ----------
  const ray = new T.Raycaster(), mouse = new T.Vector2(9, 9), cv = gl.domElement; let down = null;
  const hit = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects([...things.map((t) => t.g), deck.o, lamp.o, ...pet.hit, S.o], true)[0]; return h ? h.object.userData : {}; };
  const at = (e) => { mouse.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); };
  const overDeck = (e) => { const p = spot.clone().project(cam), dx = (p.x + 1) / 2 * W - e.clientX, dy = (1 - p.y) / 2 * H - e.clientY; return Math.hypot(dx, dy) < Math.max(70, W * .11); };
  cv.addEventListener('pointerdown', (e) => { at(e); const id = key(); if (id) { down = { key: id }; game.look(id, id); drip(id, true); cv.setPointerCapture(e.pointerId); draw(); return; } down = { x: e.clientX, y: e.clientY, u: hit(), yaw: view.ty, pitch: view.tp, moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    at(e); if (down && down.key) { if (key() !== down.key) letGo(); return; } if (e.pointerType === 'mouse') { view.sx = mouse.x; view.sy = mouse.y; }
    if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.moved && Math.hypot(dx, dy) > 8) { down.moved = true; const t = down.u.t; if (t && t.k === 'record' && playing !== t) { t.state = 'drag'; t.wait = 0; status.textContent = 'Drop it on the turntable.'; } }
      if (down.moved) { if (down.u.t && down.u.t.state === 'drag') { cv.style.cursor = 'grabbing'; } else if (held && down.u.t === held) { held.spin = dx * .008; } else { view.ty = Math.max(-.1, Math.min(1.05, down.yaw - dx * .005)); view.tp = Math.max(.1, Math.min(.8, down.pitch + dy * .004)); } } draw(); return; }
    const id = key(); game.look(e.pointerType === 'mouse' ? id : ''); const u = hit(), t = u.t && /shelf|loose/.test(u.t.state) ? u.t : null; cv.style.cursor = id || u.t || u.deck || u.lamp || u.cat ? 'pointer' : 'grab'; if (e.pointerType === 'mouse') { hover = t; over = u.deck ? 'deck' : u.lamp ? 'lamp' : ''; } draw();
  });
  let over = '';
  cv.addEventListener('pointerleave', () => { game.look(''); hover = null; over = ''; draw(); });
  const up = (e) => {
    if (!down) return; if (down.key) { letGo(); down = null; draw(); return; } const { u, moved } = down, t = u.t; down = null; cv.style.cursor = ''; draw();
    if (t && t.state === 'drag') { if (e.type === 'pointerup' && overDeck(e)) play(t); else { if (held === t) t.state = 'held'; else { t.state = 'back'; t.wait = .15; } label(); } return; }
    if (held) held.spin = 0; if (moved || e.type !== 'pointerup') return;
    if (t && t !== held) hold(t); else if (u.deck) { if (held && held.k === 'record') play(held); else if (playing) stop(); else { put(); status.textContent = 'Pull out a record first.'; } } else if (u.cat) { pet.poke(); draw(200); } else if (u.lamp) light(!night); else if (!t) put();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  // ---------- every frame ----------
  const haze = new T.Color('#cfe4f2'), dusk = new T.Color('#1b1c3c'), day = new T.Color('#a8cdec'), dark = new T.Color('#151016'), warm = new T.Color('#fff0d8'), moon = new T.Color('#93a9ff'), P = new V(), Q = new T.Quaternion(), E = new T.Euler(), A = new V(), B = new V();
  let slow = 0, seen = 0, step = 0; // on a weak graphics chip, draw fewer pixels and less fur
  let last = performance.now(), off = 0, offY = 0, arm = deck.angle(1.9), lift = .05, spin = 0;
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden || full && now - fullAt > 600) return;
    const busy = dirty > 0 || playing; if (!busy && (calm.matches || now - last < 32)) return; // a calm room draws at half speed
    if (busy && step < 3 && now - last < 400) { slow += now - last; if (++seen === 50) { if (slow / seen > 30) { step++; if (step === 2) pet.thin(); else { gl.setPixelRatio(Math.max(1, gl.getPixelRatio() * .7)); gl.setSize(W, H, false); } } slow = seen = 0; } }
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; dirty--; gl.shadowMap.needsUpdate = busy; home.tick(calm.matches ? 0 : now / 1000, dt); home.night(lit); if (pet.tick(calm.matches ? 0 : now / 1000, dt, view, lit)) draw(3); if (game.tick(dt)) draw(3);
    const ease = (k) => calm.matches ? 1 : 1 - Math.exp(-dt * k), go = ease(9);
    lit += ((night ? 1 : 0) - lit) * ease(5); scene.background.lerpColors(day, dark, lit); scene.fog.color.lerpColors(haze, dusk, lit);
    sky.intensity = 1.05 - .84 * lit; sun.intensity = 4.4 - 3.7 * lit; sun.color.lerpColors(warm, moon, lit); fill.intensity = .8 - .68 * lit; scene.environmentIntensity = .42 - .28 * lit; bulb.intensity = 44 * lit; bulb.visible = lit > .01; lamp.glass.emissiveIntensity = 1.1 * lit;
    view.yaw += (view.ty - view.yaw) * ease(10); view.pitch += (view.tp - view.pitch) * ease(10); const k2 = ease(4); view.px += ((calm.matches ? 0 : view.sx) - view.px) * k2; view.py += ((calm.matches ? 0 : view.sy) - view.py) * k2;
    const open = sheet.classList.contains('on'), sw = open && !phone() ? Math.min(sheet.offsetWidth, 620) : 0, sh = open && phone() ? Math.min(sheet.offsetHeight, H * .74) : 0;
    off += (sw / 2 - off) * go; offY += (sh / 2 - offY) * go; cam.setViewOffset(W, H, off, offY, W, H); aim(view.d * (1 + .25 * Math.min(1, off / (W * .3)) )); free.w = W - sw; free.h = H - sh - 60;
    for (const t of things) {
      const { g, m } = t; if (t.state === 'loose') { g.scale.setScalar(1); continue; } t.wait -= dt; let s = 1;
      if (t.state === 'shelf' || t.state === 'back' || t.wait > 0) {
        t.up += ((hover === t ? 1 : 0) - t.up) * ease(14); P.copy(t.p0); Q.copy(t.q0); const out = t.wait > 0 ? 1 : 0;
        if (t.k === 'paper') P.y += t.up * .18 + out * 1.6; else { P.z += t.up * .42 + out * (t.k === 'record' ? 3.6 : 2.2); P.y += out * .35; }
        if (t.state === 'back' && t.wait <= 0) { if (g.position.distanceTo(t.p0) < .01) t.state = 'shelf'; }
      } else {
        const drag = t.state === 'drag', D = view.d * .5, per = 2 * D * Math.tan(cam.fov * Math.PI / 360) / H, rec = t.k === 'record';
        const nx = drag ? mouse.x : ((free.w - (rec ? free.w * .16 : 0)) / 2) / W * 2 - 1, ny = drag ? mouse.y : 1 - ((free.h / 2) + 52) / H * 2;
        ray.setFromCamera(A.set(nx, ny, 0), cam); P.copy(ray.ray.direction).multiplyScalar(D / ray.ray.direction.dot(cam.getWorldDirection(B))).add(ray.ray.origin);
        s = Math.min(.66 * free.h * per / m.h, (rec ? .5 : t.k === 'handheld' ? (phone() ? 1.62 : .74) : .62) * free.w * per / m.w) * (m.big || 1); if (drag) s = Math.min(s, .5);
        t.turn = (t.turn || 0) + ((t.spin || 0) - (t.turn || 0)) * ease(12); E.set((rec ? 0 : (m.tilt ? m.tilt * (t.k === 'buds' ? -1 : 1) : .0)) - view.py * .12, (rec || t.k === 'paper' ? -.1 : t.k === 'handheld' ? 0 : t.k === 'book' || t.k === 'case' ? .42 : -.3) + view.px * .16 + t.turn, 0); Q.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(E));
      }
      if (m.stand) m.stand.visible = t.state !== 'held';
      g.position.lerp(P, go); g.quaternion.slerp(Q, go); g.scale.lerp(A.setScalar(s), go);
      if (t.disc) { const want = (t.state === 'held' || t.state === 'drag') && disc.t !== t && t.wait <= 0 ? 1.25 : 0; t.slide += (want - t.slide) * ease(7); t.disc.position.x = t.slide; t.disc.visible = t.slide > .02 && disc.t !== t; }
    }
    if (disc.t) { const d = spare[disc.t.id]; disc.wait -= dt;
      if (disc.mode === 'on') { P.copy(spot); if (disc.wait > 0) P.y += 1.7; d.position.lerp(P, ease(disc.wait > 0 ? 9 : 11)); spin -= dt * 3.49 * (disc.wait > 0 ? 0 : 1); Q.setFromEuler(E.set(0, spin, 0)); d.quaternion.slerp(Q, disc.wait > -.4 ? ease(10) : 1); d.scale.lerp(A.setScalar(1), go); deck.platter.rotation.y = spin; }
      else { P.copy(spot); P.y += 1.6; if (disc.wait < .2) { P.copy(disc.t.g.position); P.z += disc.wait < -.15 ? 0 : 3; Q.copy(disc.t.q0).multiply(new T.Quaternion().setFromAxisAngle(A.set(1, 0, 0), Math.PI / 2)); d.quaternion.slerp(Q, go); } d.position.lerp(P, go); if (disc.wait < -.7) { d.visible = false; disc.t = null; } draw(5); } }
    const on = playing && disc.wait < -.25, to = deck.angle(playing && disc.wait < .1 ? 1.42 - .7 * sound.progress() : 1.9); arm += (to - arm) * ease(3.5); lift += ((on && Math.abs(to - arm) < .02 ? 0 : .07) - lift) * ease(6); deck.arm.rotation.y = arm; deck.reach.rotation.x = -lift;
    gl.render(scene, cam);
    const u = hover || (over === 'deck' ? { deck: 1 } : over === 'lamp' ? { lamp: 1 } : null);
    if (u && !down) { if (u.el) P.copy(u.g.position).add(A.set(0, u.m.h / 2 + .15, 0)); else if (u.deck) P.copy(spot).add(A.set(0, .9, 0)); else P.copy(lamp.o.position).add(A.set(0, 2.7, 0)); P.project(cam);
      const txt = u.el ? [name(u.el), u.el.dataset.sub] : u.deck ? ['Turntable', playing ? 'Click to stop' : 'Drop a record here'] : ['Lamp', night ? 'Click to turn it off' : 'Click to turn it on']; if (tip.dataset.for !== txt.join()) { tip.dataset.for = txt.join(); tip.textContent = txt[0]; const b = document.createElement('span'); b.textContent = txt[1]; tip.append(b); }
      const hw = tip.offsetWidth / 2 + 10; tip.style.transform = `translate(${Math.max(hw, Math.min(W - hw, (P.x + 1) / 2 * W))}px,${Math.max(66, (1 - P.y) / 2 * H)}px) translate(-50%,-100%)`; tip.classList.add('on'); } else tip.classList.remove('on');
  }
  bulb.visible = !night; gl.compile(scene, cam); bulb.visible = night; // both light set-ups ready before the first frame
  label(); route(); requestAnimationFrame(frame); root.dataset.ready = '1';
  window.shelf = { pet, game, glass: toy.glass, things: by, view, spot, cam, state: () => ({ held: held && held.id, playing: playing && playing.id, night }), at: (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; } };
}
