// What the cat does, and what happens to the things it runs into.
import * as T from './vendor/three.js';
import { makeCat, poses, blend, copy } from './cat.js';
import { sound, call } from './meow.js';
import { physics } from './physics.js';
const { sin, cos, PI, hypot, atan2, max, min, abs, random } = Math, V = T.Vector3, S = .95;
const near = (a) => atan2(sin(a), cos(a)), rnd = (a, b) => a + random() * (b - a);

export function mess({ things, tops, R, deckTop, deck, calm, rug, nest, onChange }) {
  const BED = { x: nest[0] - .15, y: nest[1] + .33, z: nest[2] - .3, r: nest[1] ? .1 : .5 };
  const cat = makeCat(), g = cat.g; g.scale.setScalar(S); g.position.set(BED.x, BED.y, BED.z); g.rotation.y = BED.r;
  let now = copy(poses.sleep), want = copy(poses.sleep), rate = 6, t = 0, act = null, anger = 0, since = 99, talk = 0, loud = 1, gape = 0, todo = 0, ph = 0, heading = BED.r, look = [0, 0], level = -1, moving = false, blink = 3, swing = 0;
  const level0 = tops, body = new V(), A = new V(), Q = new T.Quaternion(), M = new T.Matrix4();

  // ---------- voice ----------
  const say = (name, r, v, open = .8, len = .7) => { call(name, r, v); talk = len / r; loud = open; };
  const left = (lv) => things.some((t) => t.state === 'shelf' && (lv === undefined || where(t) === lv)), you = (o = .5) => eye - PI / 2 + o; let eye = .42;

  // ---------- moving ----------
  const leg = (o, k, f, stride, lift, stance) => { f = ((f % 1) + 1) % 1; if (f < stance) o[k + 'x'] = stride * (.5 - f / stance); else { const q = (f - stance) / (1 - stance); o[k + 'x'] = stride * (q - .5); o[k + 'y'] = sin(q * PI) * lift; } };
  function gait(v, dt) { const o = copy(poses.stand), run = v > 6; ph += dt * (run ? 1.3 + v * .17 : v * .58);
    if (run) { const c = cos(ph * 2 * PI), s = sin(ph * 2 * PI); leg(o, 'fr', ph, 1.9, .62, .42); leg(o, 'fl', ph + .12, 1.9, .62, .42); leg(o, 'br', ph + .5, 1.8, .5, .42); leg(o, 'bl', ph + .6, 1.8, .5, .42); Object.assign(o, { y: -.16 + .14 * s, pit: .1 * c, sp: -.12 - .2 * c, cp: .1 + .1 * c, hp: .02 - .1 * c, t0z: 1.2, t1z: .2 + .15 * s, t2z: -.2 - .2 * s, t3z: -.3, fb: .2, ear: .75, pupil: .9, brow: .8 }); o.fp = o.fry > .05 ? -.7 : 0; o.bp = o.bry > .05 ? -.9 : 0; }
    else { leg(o, 'br', ph, .82, .26, .64); leg(o, 'fr', ph + .25, .82, .24, .64); leg(o, 'bl', ph + .5, .82, .26, .64); leg(o, 'fl', ph + .75, .82, .24, .64); Object.assign(o, { y: -.04 + .03 * sin(ph * 4 * PI), sy: .07 * sin(ph * 2 * PI), cy: -.07 * sin(ph * 2 * PI), t0z: .35, t1z: .1, t1x: .15 * sin(ph * 2 * PI), t2z: -.2, t3z: -.4 }); }
    Object.assign(want, o); rate = 26; }
  const face = (a, dt, k = 9) => { heading += near(a - heading) * (1 - Math.exp(-dt * k)); };
  function* go(x, z, v, lv = -1, over = null) { level = lv; const y0 = lv < 0 ? 0 : level0[lv]; for (let i = 0; i < 600; i++) { const dt = yield, dx = x - g.position.x, dz = z - g.position.z, d = hypot(dx, dz), turn = abs(near(atan2(-dz, dx) - heading)); if (d < .25) break; face(atan2(-dz, dx), dt, v > 6 ? 13 : 6); const q = min(d, v * dt * max(.25, cos(min(1.4, turn)))); g.position.x += (lv >= 0 ? dx / d : cos(heading)) * q; g.position.z += (lv >= 0 ? dz / d : -sin(heading)) * q; if (lv < 0 && d < 1.2) { g.position.x += dx * dt * 5; g.position.z += dz * dt * 5; } const up = over ? over(g.position.x) : 0; g.position.y += (y0 + up - g.position.y) * min(1, dt * 16); gait(v, dt); if (lv >= 0) sweep(lv); } }
  function* hop(x, y, z, high, lv, quick = 1) { const from = g.position.clone(), a = atan2(-(z - from.z), x - from.x), d = hypot(x - from.x, y - from.y, z - from.z); rate = 20; Object.assign(want, poses.crouch); for (let s = 0; s < .16; s += yield) face(a, .016, 16); level = lv; const T0 = (.24 + d * .03) * quick; let hit = false; for (let s = 0; s < T0;) { s += yield; const k = min(1, s / T0); heading += near(a - heading) * .3; g.position.lerpVectors(from, A.set(x, y, z), k); g.position.y += sin(k * PI) * high; Object.assign(want, poses.leap); want.pit = .75 - 1.35 * k; rate = 18; if (lv >= 0 && k > .8 && !hit) { hit = true; sweep(lv, 1.6); } } Object.assign(want, poses.crouch); sound('book', 1.5, .3); for (let s = 0; s < .07; s += yield); }
  function* hold(pose, s, more = {}, r = 9) { rate = r; for (let q = 0; q < s;) { const dt = yield; q += dt; Object.assign(want, pose, more); } }

  // ---------- one lap per angry click ----------
  const laps = [
    function* () { yield* go(-4.4, 5.2, 13); yield* hop(-5.1, level0[2], -.2, 1.6, 2); yield* go(4.9, -.75, 12.5, 2, (x) => x > .7 ? deckTop : 0); yield* hop(8.1, 0, 4.4, 1.3, -1); },
    function* () { yield* go(6.3, 5.4, 13); yield* hop(4.9, level0[1], .1, .9, 1); yield* go(-4, -.7, 12, 1); yield* hop(-4.6, 0, 5, .5, -1); },
    function* () { yield* go(-7.2, 4.6, 13); yield* hop(-6.3, level0[0], .2, .7, 0); yield* go(4.7, -.7, 12, 0); yield* hop(5.4, 0, 5.4, .5, -1); }
  ]; let lap = 0;
  function* rampage() { moving = true; yield* hold(poses.crouch, .22, {}, 14); while (todo > 0 && left()) { todo--; struck.clear(); say(random() < .5 ? 'scream' : 'mad', rnd(.95, 1.2), .8, .95, 1); const q = [0, 1, 2].map((i) => (lap + i) % 3).find((i) => left(2 - i)); yield* laps[q](); lap = q + 1; } todo = 0;
    moving = false; yield* attack(1); moving = true; yield* home(); }
  // ears flat, and a swipe at whoever clicked
  function* attack(n = 2) { say('attack', rnd(.96, 1.06), 1, .95, 4.1); for (let s = 0; s < .28;) { const dt = yield; s += dt; face(you(), dt, 16); Object.assign(want, poses.cross); rate = 20; }
    for (let i = 0; i < n; i++) { const k = (i + swing++) % 2 ? 'fr' : 'fl'; for (let s = 0; s < .62;) { const dt = yield; s += dt; face(you(), dt, 10); Object.assign(want, poses.cross); const up = s < .2 ? s / .2 : 1, hit = max(0, min(1, (s - .2) / .09)), back = max(0, min(1, (s - .42) / .2)); want[k + 'x'] += (1.3 + hit * .8) * up * (1 - back); want[k + 'y'] += (1.6 - hit * .8) * up * (1 - back); want.fp = -.9 * up * (1 - back); want.x += hit * .5 * (1 - back); want.hp += .1; want.pit += .08 * up * (1 - back); rate = 30; } }
    for (let s = 0; s < 2.3;) { const dt = yield; s += dt; face(you(), dt, 8); Object.assign(want, poses.cross); want.hr = sin(s * 1.7) * .09; want.t1x = sin(s * 9) * .22; want.t2x = sin(s * 9 - 1) * .3; rate = 12; } }
  function* home() { moving = true; yield* go(BED.x + 1.1, BED.z + 1, hypot(g.position.x - BED.x, g.position.z - BED.z) > 4 ? 4.6 : 3); const p = g.position.clone(); for (let s = 0; s < .5;) { const dt = yield; s += dt; const k = min(1, s / .5), e = k * k * (3 - 2 * k); g.position.lerpVectors(p, A.set(BED.x, BED.y, BED.z), e); g.position.y += sin(k * PI) * .18; face(BED.r, dt, 7); gait(3, dt); } moving = false; yield* settle(); }
  function* settle() { const cross = !left(); for (let i = 0; i < 40; i++) { const dt = yield; face(cross ? you(.35) : BED.r, dt, 7); Object.assign(want, poses.sit, cross ? { ear: .8, brow: .7, pupil: .6 } : {}); rate = 6; } yield* hold(poses.sit, cross ? 5 : 2.2, cross ? { ear: .8, brow: .7, pupil: .6, t1x: .3 } : {}, 6); for (let i = 0; i < 30; i++) { const dt = yield; face(BED.r, dt, 6); Object.assign(want, poses.loaf); rate = 3.2; } yield* hold(poses.loaf, 5, {}, 3.2); yield* nap(); }
  function* nap() { for (;;) { yield* hold(poses.sleep, 9, {}, 2.4); } }
  function* annoyed(pose, s, more, at) { for (let q = 0; q < s;) { const dt = yield; q += dt; if (at !== undefined) face(you(at), dt, 7); rate = 7; Object.assign(want, pose, more); } yield* settle(); }
  function* furious() { yield* attack(2); yield* settle(); }

  function poke() {
    anger = max(0, anger - max(0, since - 1.5) * .3) + 1; since = 0; const n = Math.floor(anger + .01);
    if (moving) { if (left()) todo = min(todo + 1, 4); say(random() < .5 ? 'scream' : 'mad', rnd(.95, 1.2), .85, 1, .9); return n; }
    if (!left()) { anger = max(anger, 7); act = furious(); } // nothing left to break, so it is all for you
    else if (n <= 3) { say(n === 2 ? 'grum2' : 'grum', n === 3 ? .94 : 1, .7 + n * .07, .1, 2.2); act = annoyed(poses.loaf, 3, { lid: .5 - n * .1, hp: -.02 + n * .03, ear: n * .08 }); } // just grumbles
    else if (n <= 5) { say('mad', n === 4 ? .94 : 1.02, .75, .45, 1.1); act = annoyed(poses.sit, 3.2, { ear: n === 4 ? .3 : .5, brow: n === 4 ? .15 : .4, hp: -.42, t1x: .3 }, .75); }
    else if (n === 6) { say('yowl', 1, .9, .55, 3); act = annoyed(poses.sit, 3.4, { ear: .85, brow: .8, pupil: .5, hp: -.34, t1x: .3 }, .55); }
    else if (n <= 8 || calm()) act = furious();
    else { todo = n > 10 ? 2 : 1; act = rampage(); }
    act.next(); return n;
  }
  act = nap(); act.next();

  // ---------- things that fall ----------
  const where = (t) => t.p0.y > level0[2] - .05 ? 2 : t.p0.y > level0[1] - .05 ? 1 : 0, loose = new Set(), all = [];
  const shapes = { book: (m) => [[[m.w / 2, m.h / 2, m.t / 2]]], case: (m) => [[[m.w / 2, m.h / 2, m.t / 2]]], record: () => [[[1, 1, .035]]], frame: () => [[[.87, .97, .06]]], paper: (m) => [[[m.w / 2, m.h / 2, .04]]], laptop: () => [[[1.52, .05, 1.05], [0, -.95, .3]], [[1.52, 1, .04], [0, .04, -.98], -.24]], cup: () => [[[.42, .5, .42]]], card: () => [[[.75, .54, .02], [0, 0, .2], -.34], [[.75, .54, .02], [0, 0, -.2], .34]], handheld: () => [[[1.25, .53, .1]], [[.55, .035, .27], [0, -.56, .02]]], watch: () => [[[.25, .48, .48]], [[.36, .34, .1], [0, 0, .55]]], buds: () => [[[.72, .1, .72], [0, -.1, 0]]] };
  const noise = { cup: 'plate', buds: 'plate', watch: 'plate', laptop: 'plank', handheld: 'plank', frame: 'plank', paper: 'flap' };
  for (const t of things) { const b = { t, shapes: shapes[t.k](t.m), mass: t.k === 'laptop' ? 2.5 : 1, last: 0 }; b.freed = () => { if (t.state !== 'shelf') return; t.state = 'loose'; t.up = 0; loose.add(t); onChange(loose.size); }; b.hit = (v) => { if (clock - b.last < .14) return; b.last = clock; sound(noise[t.k] || (random() < .5 ? 'book' : 'book2'), rnd(.85, 1.25), min(.55, v * .016)); }; t.b = b; all.push(b); }
  const ph3 = physics({ items: all, tops: level0, R, nest, rug, deck }); let clock = 0, settled = true;
  const struck = new Set();
  function sweep(lv, far = .95) { const fx = cos(heading), x = g.position.x + fx * 1.5; for (const t of things) { if (struck.has(t) || !t.b.on || !/shelf|loose/.test(t.state)) continue; const p = t.b.b.position; if (p.y < level0[lv] - .1 || p.y > level0[lv] + 2.6 || abs(p.z) > 1.95 || abs(p.x - x) > far) continue; struck.add(t); ph3.shove(t.b, fx * rnd(-3, 5), rnd(lv === 2 ? 6 : 4, lv === 2 ? 13 : 8), rnd(15, 28)); } }
  function fall(dt) {
    clock += dt; for (const b of all) { const s = b.t.state; if (s === 'shelf') { if (!b.on) ph3.shelve(b, b.t.p0, b.t.q0); } else if (s !== 'loose' && b.on) { ph3.take(b); loose.delete(b.t); settled = false; onChange(loose.size); } }
    const busy = moving || !settled; if (!busy) return false; ph3.push(moving ? [0, 1, 2, 3].map((i) => cat.bones[i].getWorldPosition(new V())) : null, max(dt, .004)); ph3.step(max(dt, .004)); for (const t of loose) { const p = t.b.b.position, q = t.b.b.quaternion; t.g.position.set(p.x, p.y, p.z); t.g.quaternion.set(q.x, q.y, q.z, q.w); } settled = !moving && !ph3.awake(); return true;
  }

  // ---------- every frame ----------
  function tick(time, dt, view, night) {
    eye = view.yaw || eye; t = time; since += dt; act.next(dt); g.rotation.y = heading; let busy = fall(dt) || moving || talk > 0 || since < 9; rate = calm() ? 60 : rate; blend(now, want, 1 - Math.exp(-dt * rate));
    const o = copy(now), sleepy = now.lid > .8, br = sin(t * (sleepy ? 1.5 : 2.4)); if (!moving) { o.y += br * .018; o.sp += br * .012; o.t3x += sin(t * 1.1) * .16 * (1 + now.ear * 2); o.t2x += sin(t * 1.1 - .7) * .1 * (1 + now.ear * 2); o.t3z += sin(t * .8) * .06; }
    talk -= dt; gape += ((talk > 0 ? loud * (.75 + .25 * sin(t * 22)) : 0) - gape) * min(1, dt * 20); o.mouth = talk > 0 ? max(gape, .02) : max(o.mouth * .6, gape); if (!sleepy) o.hp += gape * .14;
    if (!sleepy && !moving) { look[0] += ((-view.px * .45) - look[0]) * min(1, dt * 4); look[1] += ((view.py * .2) - look[1]) * min(1, dt * 4); o.hy += look[0]; o.hp += look[1]; blink -= dt; if (blink < .14) o.lid = max(o.lid, .95); if (blink < 0) blink = rnd(1.6, 5); }
    o.pupil = min(1, o.pupil + night * .35); cat.apply(o, t); g.updateMatrixWorld(true); return busy;
  }
  cat.hit.forEach((o) => { o.userData.cat = true; }); g.traverse((o) => { o.userData.cat = true; });
  const tidy = () => { let i = 0; for (const t of [...loose]) { t.state = 'back'; t.wait = .25 + i++ * .045; } sound('book', 1.1, .3); };
  return { g, hit: cat.hit, thin: cat.thin, poke, tick, tidy, loose, BED, state: () => ({ anger, moving, loose: loose.size, x: g.position.x, y: g.position.y, z: g.position.z, log: sound.log }) };
}
