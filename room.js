// The living room around the shelf. One unit is ten centimetres.
import * as T from './vendor/three.js';
import { std, mesh, slab, draw, chrome } from './things.js';
import { outside } from './outside.js';
const X = -11.6, Z = -2.8; // where the left wall and the back wall stand

export function room(small) {
  const nest = small ? [4.7, .14, 6.7] : [-8.35, 0, 3.75];
  const g = new T.Group(), flat = (c, o) => std(c, .95, o), white = std('#f6f2ea', .6);
  const put = (o, shadow = true) => { o.castShadow = shadow; o.receiveShadow = true; g.add(o); return o; };
  const noise = (w, h, fn) => { const q = draw(w, h, fn); q.colorSpace = T.NoColorSpace; q.wrapS = q.wrapT = T.RepeatWrapping; return q; };
  const plaster = noise(512, 512, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 4 + Math.random() * 26, v = Math.random() < .5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},.022)`; for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) { c.beginPath(); c.ellipse(x + a, y + b, r, r * .45, i, 0, 7); c.fill(); } } });
  const wall = (col, u, v) => { const b = plaster.clone(); b.repeat.set(u, v); b.needsUpdate = true; return flat(col, { bumpMap: b, bumpScale: 1.6 }); };
  const soft = (kind) => draw(256, 256, (c) => { const q = kind === 'spot' ? c.createRadialGradient(128, 128, 20, 128, 128, 128) : c.createLinearGradient(0, 256, 0, 0); q.addColorStop(0, 'rgba(38,20,14,1)'); q.addColorStop(.35, 'rgba(38,20,14,.42)'); q.addColorStop(.7, 'rgba(38,20,14,.1)'); q.addColorStop(1, 'rgba(38,20,14,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); });
  const spotT = soft('spot'), edgeT = soft('edge'), shade = (tex, w, h, o) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.renderOrder = 1; g.add(m); return m; };
  const under = (x, z, w, d, o, y = .012) => { const m = shade(spotT, w, d, o); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
  // walls
  const back = put(new T.Mesh(new T.PlaneGeometry(70, 60), wall('#9fc6e4', 9, 8)), false); back.position.set(X + 35, 30, Z);
  const w = new T.Shape([[Z - 1, 0], [60, 0], [60, 60], [Z - 1, 60]].map((p) => new T.Vector2(...p))), win = { z0: -.6, z1: 8.6, y0: 2.6, y1: 17 };
  w.holes.push(new T.Path([[win.z0, win.y0], [win.z0, win.y1], [win.z1, win.y1], [win.z1, win.y0]].map((p) => new T.Vector2(...p))));
  const wg = new T.ExtrudeGeometry(w, { depth: .8, bevelEnabled: false }); wg.rotateY(-Math.PI / 2); // shape x runs along +z, wall grows towards -x
  const left = put(new T.Mesh(wg, wall('#b2d2ea', .13, .13))); left.position.x = X;
  put(slab(70, .9, .16, .05, white, X + 35, .45, Z + .08), false); put(slab(.16, .9, 62, .05, white, X + .08, .45, Z + 31), false);
  { const a = shade(edgeT, 70, 3.2, .2); a.position.set(X + 35, 1.6, Z + .012); const b = shade(edgeT, 62, 3, .24); b.rotation.set(-Math.PI / 2, 0, 0); b.position.set(X + 35, .008, Z + 1.5); const c = shade(edgeT, 60, 3.4, .22); c.rotation.z = -Math.PI / 2; c.position.set(X + 1.72, 30, Z + .014); const d = shade(edgeT, 62, 3, .2); d.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); d.position.set(X + 1.5, .009, Z + 31); }
  under(0, -.2, 17, 6.4, .5); under(0, 1.2, 15, 7, .25, .014); { const a = shade(spotT, 19, 13, .16); a.position.set(.4, 4.2, Z + .016); }
  // window
  const wz = (win.z0 + win.z1) / 2, wh = win.y1 - win.y0, wy = (win.y0 + win.y1) / 2, wd = win.z1 - win.z0, fx = X - .35;
  for (const z of [win.z0 + .12, wz, win.z1 - .12]) put(slab(.3, wh, .24, .05, white, fx, wy, z));
  for (const y of [win.y0 + .12, win.y0 + wh * .62, win.y1 - .12]) put(slab(.3, .24, wd, .05, white, fx, y, wz));
  put(slab(1.5, .22, wd + .8, .08, white, X + .25, win.y0 - .1, wz));
  const yard = outside(small); g.add(yard.g);
  // glass, with a faint sheen so the garden sits behind something
  const gl = new T.Mesh(new T.PlaneGeometry(wd, wh), new T.MeshPhysicalMaterial({ color: '#eaf6fb', transparent: true, opacity: .07, roughness: .03, envMapIntensity: 2.2, depthWrite: false })); gl.rotation.y = Math.PI / 2; gl.position.set(fx, wy, wz); g.add(gl);
  { const pot = (z, col, r) => { const o = new T.Group(); o.position.set(X + .45, win.y0 + .02, z); o.add(mesh(new T.CylinderGeometry(r, r * .78, r * 1.7, 32), std(col, .5), 0, r * .85, 0), mesh(new T.CylinderGeometry(r * .9, r * .9, .06, 28), flat('#3a261c'), 0, r * 1.68, 0)); g.add(o); return o; }, a = pot(6.9, '#d8674a', .42), b = pot(1, '#f4ede0', .36), sg = std('#7fae86', .6), cg = std('#4f9a63', .55);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k * 2; i++) { const q = new T.Group(), l = mesh(new T.SphereGeometry(.17 - k * .03, 14, 10), sg, .27 - k * .09, .1, 0); l.scale.set(1.5, .42, .8); l.rotation.z = .35 + k * .35; q.add(l); q.position.y = .72 + k * .09; q.rotation.y = i / (9 - k * 2) * 6.283 + k; a.add(q); }
    for (const [x, h, r, z] of [[0, .95, .17, 0], [.1, .5, .11, .14]]) { const q = mesh(new T.CapsuleGeometry(r, h, 8, 20), cg, x, .62 + h / 2, z); b.add(q); } }
  // curtain
  const cm = std('#fffaf0', .9, { side: T.DoubleSide, transparent: true, opacity: .86 }), curtains = [];
  for (const [z, len] of [[win.z1 + .7, 3.1], [win.z0 - .55, 1.7]]) { const c = new T.Mesh(new T.PlaneGeometry(len, 18, 44, 14), cm); c.rotation.y = Math.PI / 2; c.position.set(X + .75, 9.3, z); c.receiveShadow = true; g.add(c); curtains.push({ c, p: c.geometry.attributes.position, o: c.geometry.attributes.position.array.slice() }); }
  const rod = put(mesh(new T.CylinderGeometry(.09, .09, 15, 20), chrome, X + .75, 18.35, 4)); rod.rotation.x = Math.PI / 2;
  // floor
  const rows = 10, N = 1280, plan = []; for (let r = 0; r < rows; r++) { let x = -((r * 433) % 560); while (x < N) { const l = 430 + ((r * 97 + Math.abs(x)) % 190); plan.push([x, r * N / rows, l, N / rows, Math.random()]); x += l; } }
  const wood = draw(N, N, (c) => { for (const [x, y, l, h, k] of plan) { c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip(); c.fillStyle = `hsl(${30 + k * 5} ${44 + k * 9}% ${61 + k * 9}%)`; c.fillRect(x, y, l, h); const cy = y + h * (.2 + k * .6); for (let i = -11; i < 12; i++) { c.strokeStyle = `rgba(112,64,26,${.05 + Math.random() * .1})`; c.lineWidth = .8 + Math.random() * 1.6; const o = i * 9 + Math.random() * 5, b = k > .6 ? 26 * Math.exp(-i * i / 20) : 5; c.beginPath(); c.moveTo(x, cy + o); c.bezierCurveTo(x + l * .35, cy + o - b * Math.sign(i || 1), x + l * .6, cy + o + b * Math.sign(i || 1), x + l, cy + o + Math.random() * 6); c.stroke(); } for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(95,52,20,.13)'; c.fillRect(x + Math.random() * l, y + Math.random() * h, 8 + Math.random() * 26, 1); } c.restore(); c.strokeStyle = 'rgba(66,36,14,.6)'; c.lineWidth = 2; c.strokeRect(x, y, l, h); } });
  const grain = noise(N, N, (c) => { c.fillStyle = '#b4b4b4'; c.fillRect(0, 0, N, N); for (const [x, y, l, h, k] of plan) { c.fillStyle = `rgba(${k > .5 ? 255 : 0},${k > .5 ? 255 : 0},${k > .5 ? 255 : 0},.06)`; c.fillRect(x, y, l, h); c.strokeStyle = '#202020'; c.lineWidth = 4; c.strokeRect(x, y, l, h); } });
  for (const q of [wood, grain]) { q.wrapS = q.wrapT = T.RepeatWrapping; q.repeat.set(70 / 12, 62 / 12); }
  const floor = put(new T.Mesh(new T.PlaneGeometry(70, 62), std('#ffffff', .5, { map: wood, bumpMap: grain, bumpScale: 2.2, roughnessMap: grain, envMapIntensity: .75 })), false); floor.rotation.x = -Math.PI / 2; floor.position.set(X + 35, 0, Z + 31);
  // rug
  const RUG = { x: small ? 4.6 : 1.9, z: small ? 8.7 : 9.3, r: 6.7, h: .16 };
  const rugT = draw(1400, 1400, (c, W) => { c.fillStyle = '#f5ecdc'; c.fillRect(0, 0, W, W); const blob = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; i ? c.quadraticCurveTo(p[0], p[1], ...m) : c.moveTo(...m); }); const q = pts[0], n = pts[1]; c.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); c.fill(); };
    blob('#2f5cc4', [[160, 330], [420, 90], [640, 260], [600, 520], [330, 560], [220, 760], [60, 620]]); blob('#eeb032', [[820, 130], [1180, 200], [1290, 480], [1060, 560], [860, 430]]); blob('#d8674a', [[640, 720], [960, 640], [1250, 760], [1180, 1040], [860, 1000], [700, 1120], [520, 960]]); blob('#7fae86', [[200, 980], [430, 1010], [520, 1230], [330, 1330], [140, 1180]]); blob('#1d1013', [[700, 1200], [820, 1160], [900, 1250], [800, 1330], [690, 1300]]);
    c.globalAlpha = .5; c.strokeStyle = '#00000010'; c.lineWidth = 2; for (let r = 8; r < 990; r += 9) { c.beginPath(); c.arc(700, 700, r, 0, 7); c.stroke(); } c.globalAlpha = 1; for (let i = 0; i < 90000; i++) { c.fillStyle = Math.random() < .5 ? '#0000000e' : '#ffffff1e'; c.fillRect(Math.random() * W, Math.random() * W, 3, 3); } });
  const pile = noise(700, 700, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 700, 700); for (let i = 0; i < 60000; i++) { const v = Math.random() * 255; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.beginPath(); c.arc(Math.random() * 700, Math.random() * 700, 1.6, 0, 7); c.fill(); } }); pile.repeat.set(2, 2);
  under(RUG.x, RUG.z, RUG.r * 2.25, RUG.r * 2.25, .32, .016); const rugS = new T.Shape(); rugS.absarc(0, 0, RUG.r - .12, 0, 7); const rug = put(new T.Mesh(new T.CylinderGeometry(RUG.r - .06, RUG.r, RUG.h, 120), [flat('#e6dac4', { bumpMap: pile, bumpScale: 3 }), flat('#ffffff', { map: rugT, bumpMap: pile, bumpScale: 5 }), flat('#e9dfcb')]), false); rug.position.set(RUG.x, RUG.h / 2, RUG.z); rug.rotation.y = .5;
  // the cat's bed
  { const wool = flat('#f6eddd', { bumpMap: pile, bumpScale: 6 }), bed = new T.Group(), ring = mesh(new T.TorusGeometry(2.15, .44, 24, 64), wool, 0, .36, 0); ring.rotation.x = Math.PI / 2; ring.scale.z = .95; const pad = mesh(new T.CylinderGeometry(2.1, 2.1, .3, 48), flat('#e58a6b', { bumpMap: pile, bumpScale: 5 }), 0, .17, 0); bed.add(ring, pad); bed.position.set(...nest); g.add(bed); under(nest[0], nest[2], 6.6, 6.6, .55, nest[1] + .035); }
  // poster, an original print
  const art = draw(700, 940, (c, W, H) => { c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0b02e'; c.beginPath(); c.arc(440, 300, 170, 0, 7); c.fill(); c.fillStyle = '#c8201a'; c.beginPath(); c.moveTo(60, 760); c.bezierCurveTo(160, 430, 330, 470, 380, 760); c.fill(); c.fillStyle = '#2b57c9'; c.beginPath(); c.moveTo(270, 760); c.bezierCurveTo(360, 560, 560, 540, 640, 760); c.fill(); c.fillStyle = '#1d1013'; c.fillRect(60, 760, 580, 14); c.strokeStyle = '#1d1013'; c.lineWidth = 9; c.beginPath(); for (let x = 60; x <= 640; x += 4) c.lineTo(x, 840 + Math.sin(x * .05) * 20); c.stroke(); });
  put(slab(3.75, 4.9, .18, .04, std('#2a1a16', .4), 4.6, 11.55, Z + .1)); { const a = shade(spotT, 5.6, 7, .28); a.position.set(4.75, 11.3, Z + .018); const b = shade(spotT, 4, 4, .3); b.position.set(-1.8, 11.55, Z + .018); } const p = put(new T.Mesh(new T.PlaneGeometry(3.45, 4.6), flat('#fff', { map: art })), false); p.position.set(4.6, 11.55, Z + .2);
  // clock
  const clock = new T.Group(); clock.position.set(-1.9, 11.75, Z + .15); g.add(clock);
  const dial = mesh(new T.CylinderGeometry(1.35, 1.35, .2, 64), [std('#c8201a', .35), flat('#fffaf0'), white]); dial.rotation.x = Math.PI / 2; clock.add(dial);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, t = new T.Mesh(new T.BoxGeometry(.08, i % 3 ? .16 : .3, .03), std('#1d1013')); t.position.set(Math.sin(a) * 1.1, Math.cos(a) * 1.1, .12); t.rotation.z = -a; clock.add(t); }
  const hand = (l, wd2, c, z) => { const h = new T.Group(), b = new T.Mesh(new T.BoxGeometry(wd2, l, .03), std(c)); b.position.y = l / 2 - .12; h.add(b); h.position.z = z; clock.add(h); return h; }, hh = hand(.78, .11, '#1d1013', .14), mh = hand(1.12, .08, '#1d1013', .17), sh = hand(1.15, .03, '#c8201a', .2);
  // plant
  const plant = new T.Group(); plant.position.set(10.9, 0, -.5); g.add(plant);
  plant.add(mesh(new T.LatheGeometry([[0, 0], [1.05, 0], [1.2, .1], [1.5, 2.5], [1.42, 2.55], [1.34, 2.3], [0, 2.3]].map((q) => new T.Vector2(...q)), 56), std('#f4ede0', .45)));
  plant.add(mesh(new T.CylinderGeometry(1.33, 1.33, .1, 40), flat('#3a261c'), 0, 2.3, 0));
  const greens = ['#3f9a4a', '#2f8040', '#57b052', '#378f58'].map((c) => std(c, .5, { side: T.DoubleSide })), leaves = [];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, tall = 5.2 + (i % 5) * 1.15, lean = .9 + (i % 4) * .38, len = 3.1 + (i % 3) * .5, wide = .95 + (i % 3) * .14, L = new T.Group(); L.position.y = 2.3; L.rotation.y = a;
    const tip = new T.Vector3(lean, tall, 0), curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(lean * .25, tall * .7, 0), tip); L.add(mesh(new T.TubeGeometry(curve, 20, .055, 8), std('#6aa84f', .6)));
    const lg = new T.PlaneGeometry(len, 2, 18, 8), q = lg.attributes.position; for (let k = 0; k < q.count; k++) { const u = (q.getX(k) + len / 2) / len, v = q.getY(k), wv = Math.sin(Math.PI * Math.min(1, u * .96 + .02)) ** .7 * wide; q.setXYZ(k, u * len * (1 - .12 * u), .55 * u - 1.35 * u * u + Math.abs(v) * .28 * wv, v * wv); } lg.computeVertexNormals();
    const leaf = mesh(lg, greens[i % 4]); leaf.position.copy(tip); leaf.rotation.z = .35; L.add(leaf); plant.add(L); leaves.push({ L, s: i * 1.7 });
  }
  // armchair, one rounded back wrapped around a fat cushion
  { const knit = noise(600, 600, (c) => { c.fillStyle = '#555'; c.fillRect(0, 0, 600, 600); for (let i = 0; i < 9000; i++) { const x = Math.random() * 600, y = Math.random() * 600, v = 90 + Math.random() * 165; c.strokeStyle = `rgba(${v},${v},${v},.55)`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 3 + Math.random() * 4, Math.random() * 6, Math.random() * 6 + 3); c.stroke(); } }); knit.repeat.set(9, 5); const k2 = knit.clone(); k2.repeat.set(6, 6); k2.needsUpdate = true;
    const chair = new T.Group(), cloth = flat('#eeae2e', { bumpMap: knit, bumpScale: 2.2 }), cush = flat('#f5bd47', { bumpMap: k2, bumpScale: 2.2 }); chair.position.set(17.3, 0, 3.6); chair.rotation.y = -.72; g.add(chair);
    const arc = [], seg = 64, sides = 28, vs = [], uv = [], ix = []; for (let i = 0; i <= seg; i++) { const u = i / seg, a = Math.PI * (-.16 + 1.32 * u), top = 3.9 + 2.7 * Math.sin(Math.PI * u) ** 1.25, end = Math.min(1, Math.min(u, 1 - u) * 16), rd = Math.sqrt(1 - (1 - end) ** 2); arc.push([Math.cos(a), -Math.sin(a), top, rd]); }
    arc.forEach(([cx, cz, top, rd], i) => { for (let j = 0; j <= sides; j++) { const b = j / sides * Math.PI * 2, px = Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** .62 * .82 * (.35 + .65 * rd), h = .75 + (top - .75) * (.5 + .5 * Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** .62) * (.86 + .14 * rd), lean = (h - .75) * .07; vs.push(cx * (3.75 + px + lean), h, cz * (3.5 + px + lean)); uv.push(i / seg, j / sides); if (i < seg && j < sides) { const q = i * (sides + 1) + j; ix.push(q, q + 1, q + sides + 1, q + 1, q + sides + 2, q + sides + 1); } } });
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(vs, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); bg.setIndex(ix); bg.computeVertexNormals(); cloth.side = T.DoubleSide; chair.add(mesh(bg, cloth));
    const round = (r, h, y, m, sq = .3) => { const q = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + Math.PI * i / 20; q.push(new T.Vector2(Math.max(0, r - sq + Math.cos(a) * sq), y + (Math.sin(a) * .5 + .5) * h)); } q.unshift(new T.Vector2(0, y)); q.push(new T.Vector2(0, y + h + .12)); return mesh(new T.LatheGeometry(q, 64), m); };
    chair.add(round(3.5, 1.5, .7, cloth), round(3.15, 1.25, 2.15, cush, .55)); const pill = slab(3, 2.8, 1, .48, flat('#e88fb0', { bumpMap: k2, bumpScale: 2 }), -.6, 4.75, -1.7); pill.rotation.set(-.3, .15, .16); chair.add(pill); for (const a of [.6, 2.5, 3.8, 5.6]) chair.add(mesh(new T.CylinderGeometry(.2, .14, .8, 16), std('#7a4a2c'), Math.cos(a) * 2.9, .4, Math.sin(a) * 2.7)); under(17.3, 3.6, 12, 12, .6, .013); }
  under(10.9, -.5, 5.4, 5, .55, .013);
  // dust in the sunlight
  const motes = new T.BufferGeometry(), mp = new Float32Array(46 * 3), ms = Array.from({ length: 46 }, () => [X + 1 + Math.random() * 9, 1.5 + Math.random() * 11, .5 + Math.random() * 8, Math.random() * 7]); motes.setAttribute('position', new T.BufferAttribute(mp, 3)); const mm = new T.PointsMaterial({ color: '#fff7e0', size: .055, transparent: true, opacity: .55, depthWrite: false }), dust = new T.Points(motes, mm); dust.frustumCulled = false; g.add(dust);
  return {
    g, rug: RUG, nest,
    night(k) { yard.night(k); mm.opacity = .55 * (1 - k); },
    tick(t, dt) {
      yard.tick(t);
      ms.forEach(([x, y, z, q], i) => { mp[i * 3] = x + Math.sin(t * .13 + q) * .9; mp[i * 3 + 1] = y + Math.sin(t * .09 + q * 2) * .8; mp[i * 3 + 2] = z + Math.cos(t * .11 + q) * .8; }); motes.attributes.position.needsUpdate = true;
      leaves.forEach(({ L, s }) => { L.rotation.z = Math.sin(t * .8 + s) * .018; L.rotation.x = Math.cos(t * .63 + s) * .014; });
      curtains.forEach(({ c, p: q, o }, n) => { for (let i = 0; i < q.count; i++) { const x = o[i * 3], y = o[i * 3 + 1], low = (9 - y) / 18; q.setZ(i, Math.sin(x * 7.5) * .2 + low * low * (Math.sin(t * .7 + x * .8 + n) * .28 + .25)); } q.needsUpdate = true; c.geometry.computeVertexNormals(); });
      const d = new Date(); hh.rotation.z = -(d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6; mh.rotation.z = -(d.getMinutes() + d.getSeconds() / 60) * Math.PI / 30; sh.rotation.z = -d.getSeconds() * Math.PI / 30;
    }
  };
}
