// Every object on the shelf. One unit is ten centimetres.
// Each thing is built facing +z and centred on its own middle.
import * as T from './vendor/three.js';
const V = T.Vector3;
export const std = (color, rough = .6, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...more });
export const chrome = std('#d9dce0', .18, { metalness: 1 });
export const alu = std('#c9cccf', .36, { metalness: .9 });
const black = std('#151316', .45), bone = std('#efe9dd', .55), paper = std('#f0e9da', .9);
const shade = (m) => { m.castShadow = m.receiveShadow = true; return m; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = shade(new T.Mesh(g, m)); o.position.set(x, y, z); return o; };
export const slab = (w, h, d, r, m, x, y, z) => mesh(new T.RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const plane = (w, h, m, x, y, z) => mesh(new T.PlaneGeometry(w, h), m, x, y, z);
const cyl = (r, h, m, x, y, z, r2 = r) => mesh(new T.CylinderGeometry(r, r2, h, 56), m, x, y, z);
const group = (...a) => { const g = new T.Group(); a.forEach((o) => g.add(o)); return g; };

export function draw(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Crops a picture to fill w by h, as object-fit: cover does.
const cover = (img, w, h) => draw(Math.round(w * 220), Math.round(h * 220), (g, W, H) => {
  const s = Math.max(W / img.width, H / img.height); g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
});
function edge(img) { // average colour of the picture's left edge
  const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, img.width * .07, img.height, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
}
const css = (c) => `rgb(${c.join()})`, pale = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11 > 140;
const spine = (w, h, bg, title, by) => draw(Math.round(w * 400), Math.round(h * 400), (g, W, H) => {
  g.fillStyle = css(bg); g.fillRect(0, 0, W, H); g.fillStyle = pale(bg) ? '#1d1013' : '#fff';
  g.translate(W / 2, 0); g.rotate(Math.PI / 2); g.textBaseline = 'middle';
  let size = W * .5; const room = H * (by ? .62 : .84); do { g.font = `800 ${size}px Schibsted,Arial`; size *= .94; } while (g.measureText(title).width > room);
  g.fillText(title, H * .06, 0);
  if (by) { g.font = `500 ${Math.min(size, W * .3)}px Schibsted,Arial`; g.textAlign = 'right'; g.fillText(by, H * .95, 0); }
});
const tex = (map, rough = .55) => new T.MeshStandardMaterial({ map, roughness: rough });

// A cover set in type, for things without a picture of their own.
export function typed(w, h, lines, by, bg, fg) {
  const c = document.createElement('canvas'); c.width = Math.round(w * 260); c.height = Math.round(h * 260); const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = 'alphabetic';
  let size = W; do { size *= .96; g.font = `800 ${size}px Schibsted,Arial`; } while (Math.max(...lines.map((l) => g.measureText(l).width)) > W * .86 || lines.length * size * .95 > H * .62);
  lines.forEach((l, i) => g.fillText(l, W * .07, H * .05 + size * (.86 + i * .95))); g.font = `600 ${W * .075}px Schibsted,Arial`; g.fillText(by, W * .07, H * .95); return c;
}
export const make = {
  book(a) {
    const w = 1.36, h = a.h || 2.05, t = a.t || .24, c = a.img ? edge(a.img) : [32, 58, 52];
    const front = a.img ? cover(a.img, w, h) : draw(300, 452, (g, W, H) => {
      g.fillStyle = css(c); g.fillRect(0, 0, W, H); g.strokeStyle = '#e9d9b8'; g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36);
      g.fillStyle = '#f3e7cd'; g.textAlign = 'center'; g.font = '700 46px Newsreader,Georgia'; ['Fear', 'and', 'Trembling'].forEach((l, i) => g.fillText(l, W / 2, 130 + i * 52));
      g.font = '500 22px Schibsted,Arial'; g.fillText('Søren Kierkegaard', W / 2, H - 52);
    });
    const plain = std(css(c), .6), o = group(box(w - .05, h - .09, t - .06, paper, .01, 0, 0));
    o.add(mesh(new T.BoxGeometry(w, h, .035), [plain, plain, plain, plain, tex(front), plain], 0, 0, t / 2 - .017), box(w, h, .035, plain, 0, 0, -t / 2 + .017));
    o.add(mesh(new T.BoxGeometry(.035, h, t), [plain, tex(spine(t, h, c, a.title, a.by)), plain, plain, plain, plain], -w / 2 + .01, 0, 0));
    if (a.mark) o.add(box(.16, .5, .012, std('#c8201a', .8), .3, h / 2 + .12, .02));
    return { o, w, h, t };
  },
  case(a) {
    const w = 1.35, h = 1.9, t = .15, c = edge(a.img), dark = [20, 18, 21];
    const o = group(slab(w, h, t, .03, black), plane(w - .05, h - .05, tex(cover(a.img, w - .05, h - .05), .3), .01, 0, t / 2 + .002));
    const s = plane(t - .012, h - .05, tex(spine(t, h, Math.max(...c) < 40 ? dark : c, a.title, ''), .3), -w / 2 - .002, 0, 0); s.rotation.y = -Math.PI / 2; o.add(s);
    return { o, w, h, t };
  },
  record(a) {
    const w = 3.15, o = new T.Group(), c = edge(a.img), side = std(css(c), .7);
    o.add(mesh(new T.BoxGeometry(w, w, .05), [std('#e8e2d6', .9), side, side, side, tex(cover(a.img, 2.4, 2.4), .5), side]));
    const disc = vinyl(a.img); disc.rotation.x = Math.PI / 2; disc.visible = false; o.add(disc);
    return { o, w, h: w, t: .06, disc };
  },
  frame(a) {
    const o = group(slab(1.75, 1.95, .1, .03, std('#26181b', .35)), plane(1.55, 1.75, bone, 0, 0, .052), plane(1.25, 1.25, tex(cover(a.img, 1.25, 1.25)), 0, .1, .055));
    const leg = box(.3, 1.4, .04, black, 0, -.22, -.24); leg.rotation.x = .28; o.add(leg); return { o, w: 1.75, h: 1.95, t: .12 };
  },
  paper(a) {
    const w = 2.25, h = 2.9, face = draw(900, 1160, (g, W, H) => {
      g.fillStyle = '#f1ebdd'; g.fillRect(0, 0, W, H); g.fillStyle = '#1d1013'; g.textAlign = 'center';
      g.font = '800 104px Newsreader,Georgia'; g.fillText('Irzi', W / 2, 112); g.fillRect(44, 140, W - 88, 4); g.font = '500 24px Schibsted,Arial'; g.fillText('Nov 28, 2026', W / 2, 176); g.fillRect(44, 194, W - 88, 2);
      g.textAlign = 'left'; g.font = '800 78px Newsreader,Georgia'; ['Bangunlah, Sebab', 'Diam Itu Ada', 'Harganya'].forEach((l, i) => g.fillText(l, 44, 276 + i * 76));
      const ih = 812 * .5; g.drawImage(a.img, 0, a.img.height * .06, a.img.width, a.img.width * .5, 44, 462, 812, ih);
      g.font = '400 21px Newsreader,Georgia'; const words = a.text.split(' '); let x = 44, y = 462 + ih + 40, line = '';
      for (const q of words) { if (g.measureText(line + q).width > 250) { g.fillText(line, x, y); line = ''; y += 26; if (y > H - 30) { y = 462 + ih + 40; x += 281; if (x > W - 200) break; } } line += q + ' '; }
    });
    const o = group(box(w, h, .03, paper, .05, -.04, -.035), box(w, h, .03, paper, -.03, .03, -.01)); const f = plane(w, h, tex(face, .9), -.03, .03, .007); o.add(f);
    return { o, w, h, t: .08 };
  },
  laptop() {
    const o = new T.Group(), keys = draw(900, 620, (g, W, H) => { g.fillStyle = '#c9cccf'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b181b'; for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) if (!(r === 4 && k > 3 && k < 9)) g.fillRect(50 + k * 62, 36 + r * 62, 54, 54); g.fillRect(50 + 4 * 62, 36 + 4 * 62, 5 * 62 - 8, 54); g.fillStyle = '#b9bcc0'; g.fillRect(300, 380, 300, 200); });
    const screen = draw(1100, 700, (g, W, H) => {
      g.fillStyle = '#f7c948'; g.fillRect(0, 0, W, H); g.fillStyle = '#1d1013'; g.font = '800 60px Schibsted,Arial'; g.fillText('Websites I made', 56, 104);
      [['Atheras', 'Website', 'atheras67.my.id', '#c8201a'], ['Laptop', 'List', 'shoegaze-laptop.netlify.app', '#1d1013']].forEach((q, i) => { const x = 56 + i * 504; g.fillStyle = q[3]; g.fillRect(x, 160, 484, 480); g.fillStyle = '#fff'; g.font = '800 92px Schibsted,Arial'; g.fillText(q[0], x + 32, 280); g.fillText(q[1], x + 32, 370); g.font = '500 30px Schibsted,Arial'; g.fillText(q[2], x + 32, 604); });
    });
    const base = slab(3.05, .1, 2.1, .045, alu, 0, -.95, .3); o.add(base); const k = plane(2.95, 2, tex(keys, .5), 0, -.897, .3); k.rotation.x = -Math.PI / 2; k.castShadow = false; o.add(k);
    const lid = new T.Group(); lid.position.set(0, -.93, -.74); lid.rotation.x = -.24; lid.add(slab(3.05, 2, .07, .035, alu, 0, 1, 0), plane(2.95, 1.9, black, 0, 1, .036));
    const s = new T.Mesh(new T.PlaneGeometry(2.82, 1.79), new T.MeshBasicMaterial({ map: screen, toneMapped: false })); s.position.set(0, 1.01, .039); lid.add(s); o.add(lid);
    return { o, w: 3.05, h: 2, t: 2.1, tilt: .35 };
  },
  cup() {
    const o = new T.Group(), wall = mesh(new T.LatheGeometry([[0, -.5], [.38, -.5], [.42, -.46], [.44, .46], [.4, .46], [.38, -.4], [0, -.4]].map((p) => new T.Vector2(...p)), 48), std('#f3ede2', .25)); o.add(wall);
    const stick = (r, h, m, x, z, rx, rz) => { const s = group(cyl(r, h, m, 0, h / 2, 0)); s.position.set(x, -.38, z); s.rotation.set(rx, 0, rz); o.add(s); return { s, h }; };
    stick(.035, 1.5, std('#1d1013', .5), -.15, .1, .1, .17); stick(.04, 1.35, std('#1f5fd0', .35), .1, .15, .16, -.1); stick(.035, 1.42, std('#f7c948', .5), .02, -.15, -.15, .05);
    const d = stick(.028, 1.15, chrome, .17, -.05, -.05, -.24); d.s.add(slab(.2, .55, .2, .08, std('#c8201a', .3), 0, 1.36, 0));
    return { o, w: 1, h: 2, t: .9, base: .5, big: .75 };
  },
  card() {
    const w = 1.5, h = 1.15, face = draw(750, 575, (g, W, H) => { g.fillStyle = '#fdfbf7'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8201a'; g.fillRect(0, 0, W, 120); g.fillStyle = '#fff'; g.font = '800 78px Schibsted,Arial'; g.fillText('Now', 40, 88); g.fillStyle = '#1d1013'; g.font = '600 44px Schibsted,Arial'; ['Reading Kierkegaard', 'Learning languages', 'Building this shelf'].forEach((l, i) => g.fillText(l, 40, 222 + i * 104)); });
    const a = box(w, h, .025, bone, 0, 0, .2), f = plane(w, h, tex(face, .8), 0, 0, .015), b = box(w, h, .025, bone, 0, 0, -.2); a.add(f); a.rotation.x = -.34; b.rotation.x = .34;
    return { o: group(a, b), w, h: 1.1, t: .8, tilt: .34 };
  },
  handheld() {
    const body = std('#2348c7', .35), o = group(slab(2.5, 1.06, .15, .07, body), plane(1.5, .88, black, 0, 0, .077));
    const scr = draw(1200, 696, () => {});
    const s = new T.Mesh(new T.PlaneGeometry(1.38, .8), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); s.position.z = .08; o.add(s);
    const knob = (x, y, r = .12) => { const c = cyl(r, .1, black, x, y, .11); c.rotation.x = Math.PI / 2; o.add(c); };
    knob(-1, .22); knob(1, -.18); [[1, .32], [1.11, .21], [.89, .21], [1, .1]].forEach((p) => knob(p[0], p[1], .045)); o.add(box(.26, .08, .05, black, -1, -.2, .09), box(.08, .26, .05, black, -1, -.2, .09));
    const st = box(1.1, .07, .55, alu, 0, -.56, .02); o.add(st); return { o, w: 2.5, h: 1.12, t: .2, screen: scr, glass: s, stand: st };
  },
  watch() {
    const R = .48, o = new T.Group(), leather = std('#3a2118', .7, { side: T.DoubleSide });
    const strap = mesh(new T.CylinderGeometry(R, R, .42, 64, 1, true), leather); strap.rotation.z = Math.PI / 2; const pad = mesh(new T.CylinderGeometry(R - .03, R - .03, .62, 48), std('#e9e1d2', .95)); pad.rotation.z = Math.PI / 2; o.add(strap, pad);
    const t = new Date(), dial = draw(400, 400, (g) => { g.translate(200, 200); g.fillStyle = '#16314f'; g.beginPath(); g.arc(0, 0, 200, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#f4efe4'; g.lineCap = 'round';
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillRect(-6, -180, 12, i % 3 ? 30 : 46); g.restore(); } const hand = (a, l, w) => { g.save(); g.rotate(a); g.lineWidth = w; g.beginPath(); g.moveTo(0, 20); g.lineTo(0, -l); g.stroke(); g.restore(); }; hand((t.getHours() % 12 + t.getMinutes() / 60) * Math.PI / 6, 88, 15); hand(t.getMinutes() * Math.PI / 30, 138, 11); g.strokeStyle = '#ff6a5c'; hand(t.getSeconds() * Math.PI / 30, 150, 4); });
    const c = cyl(.34, .16, chrome, 0, 0, R + .03); c.rotation.x = Math.PI / 2; const d = mesh(new T.CircleGeometry(.3, 48), tex(dial, .25), 0, 0, R + .113), crown = cyl(.05, .08, chrome, .37, 0, R + .03); crown.rotation.z = Math.PI / 2;
    const ring = mesh(new T.TorusGeometry(.31, .028, 12, 60), chrome, 0, 0, R + .11); o.add(c, d, crown, ring); return { o, w: .8, h: .98, t: 1.1, tilt: .12, big: .7 };
  },
  buds() {
    const o = new T.Group(), dish = mesh(new T.LatheGeometry([[0, -.2], [.72, -.2], [.9, 0], [.86, .02], [.7, -.14], [0, -.14]].map((p) => new T.Vector2(...p)), 64), std('#f3ede2', .3)); o.add(dish);
    const shell = new T.MeshPhysicalMaterial({ color: '#2a2530', roughness: .12, clearcoat: 1, metalness: .4 });
    [[-.28, .1, .3], [.3, .16, -.5]].forEach(([x, z, r]) => { const b = new T.Group(), e = mesh(new T.SphereGeometry(.19, 32, 24), shell); e.scale.set(1, .72, 1.25); const f = cyl(.16, .02, chrome, 0, .13, 0), n = cyl(.06, .16, chrome, 0, .0, .24); n.rotation.x = 1.3; const tip = mesh(new T.SphereGeometry(.1, 24, 16), std('#e9e1d2', .8), 0, -.02, .33); b.add(e, f, n, tip); b.position.set(x, .0, z); b.rotation.y = r; o.add(b); });
    const pts = []; for (let i = 0; i <= 90; i++) { const q = i / 90, a = q * Math.PI * 5; pts.push(new V(Math.cos(a) * (.5 + .08 * Math.sin(a * 2.3)), -.1 + .03 * Math.sin(a * 3), Math.sin(a) * (.46 + .07 * Math.cos(a * 1.7)))); }
    o.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, .018, 8), std('#b9a7a0', .5))); return { o, w: 1.8, h: .6, t: 1.8, base: .2, tilt: -.9, big: .8 };
  }
};
export function vinyl(img) {
  const g1 = draw(1024, 1024, (g) => { g.fillStyle = '#131114'; g.fillRect(0, 0, 1024, 1024); for (let r = 190; r < 505; r += 3) { g.strokeStyle = `rgba(255,255,255,${r % 51 < 3 ? .0 : .035 + Math.random() * .03})`; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
    g.save(); g.beginPath(); g.arc(512, 512, 172, 0, 7); g.clip(); g.drawImage(img, 340, 340, 344, 344); g.restore(); g.fillStyle = '#efe9dd'; g.beginPath(); g.arc(512, 512, 12, 0, 7); g.fill(); });
  const top = new T.MeshPhysicalMaterial({ map: g1, roughness: .55, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .35 });
  return mesh(new T.CylinderGeometry(1.5, 1.5, .02, 96), [std('#131114', .4), top, top]);
}
// One sheet of steel bent into an S.
export function shelf() {
  const t = .1, d = 3.7, L = 6, lv = [.05, 3.72, 7.39], R = (lv[1] - lv[0]) / 2, mid = [];
  for (let i = 0; i <= 2; i++) mid.push([L - i * L, lv[2]]);
  for (let i = 1; i <= 48; i++) { const a = Math.PI / 2 + Math.PI * i / 48; mid.push([-L + Math.cos(a) * R, lv[1] + R + Math.sin(a) * R]); }
  for (let i = 1; i <= 2; i++) mid.push([-L + i * L, lv[1]]);
  for (let i = 1; i <= 48; i++) { const a = Math.PI / 2 - Math.PI * i / 48; mid.push([L + Math.cos(a) * R, lv[0] + R + Math.sin(a) * R]); }
  for (let i = 1; i <= 2; i++) mid.push([L - i * L, lv[0]]);
  const a = [], b = [];
  mid.forEach((p, i) => { const q = mid[Math.max(0, i - 1)], r = mid[Math.min(mid.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], n = Math.hypot(dx, dy); a.push(new T.Vector2(p[0] - dy / n * t / 2, p[1] + dx / n * t / 2)); b.push(new T.Vector2(p[0] + dy / n * t / 2, p[1] - dx / n * t / 2)); });
  const g = T.toCreasedNormals(new T.ExtrudeGeometry(new T.Shape([...a, ...b.reverse()]), { depth: d, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2, steps: 1 }), .5);
  g.translate(0, 0, -d / 2);
  const m = mesh(g, new T.MeshPhysicalMaterial({ color: '#c8130c', roughness: .3, clearcoat: 1, clearcoatRoughness: .22, envMapIntensity: .8 }));
  return { o: m, tops: lv.map((y) => y + t / 2 + .018), R };
}
export function turntable() {
  const o = new T.Group(), s = new T.Shape(), w = 2.25, h = 1.62, r = 1.3;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
  const g = T.toCreasedNormals(new T.ExtrudeGeometry(s, { depth: .38, bevelSize: .04, bevelThickness: .04, bevelSegments: 4, curveSegments: 40 }), .6); g.rotateX(-Math.PI / 2); g.translate(0, .04, 0);
  o.add(mesh(g, std('#ece5d8', .32)));
  const platter = new T.Group(); platter.position.set(-.45, .47, 0); platter.add(cyl(1.56, .1, chrome, 0, .05, 0), cyl(1.5, .025, std('#1a171a', .95), 0, .11, 0), cyl(.03, .16, chrome, 0, .18, 0)); o.add(platter);
  const arm = new T.Group(); arm.position.set(1.72, .46, -1.02); arm.add(cyl(.2, .2, chrome, 0, .1, 0), cyl(.11, .22, alu, 0, .25, 0));
  const reach = new T.Group(); reach.position.y = .33; const tube = cyl(.03, 2.25, chrome, 0, 0, 1.0); tube.rotation.x = Math.PI / 2; const wt = cyl(.12, .3, std('#1d1013', .4), 0, 0, -.28); wt.rotation.x = Math.PI / 2; reach.add(tube, wt, slab(.13, .07, .34, .025, std('#c8201a', .35), 0, -.03, 2.2), box(.02, .1, .02, black, 0, -.1, 2.3)); arm.add(reach); o.add(arm);
  o.add(cyl(.13, .09, chrome, 1.75, .5, 1.02));
  // Angle that puts the needle on a groove of radius r.
  const px = -2.17, pz = 1.02, dist = Math.hypot(px, pz), len = 2.3, to = Math.atan2(px, pz);
  const angle = (q) => to + Math.acos((dist * dist + len * len - q * q) / (2 * dist * len));
  return { o, platter, arm, reach, angle };
}
export function lampObj() {
  const o = new T.Group(), glass = new T.MeshStandardMaterial({ color: '#fff3df', roughness: .35, emissive: '#ffb765', emissiveIntensity: 0 });
  const cap = mesh(new T.LatheGeometry(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * .56; return new T.Vector2(Math.sin(a) * 1.02, Math.cos(a) * .82); }), 64), glass, 0, 1.75, 0); glass.side = T.DoubleSide; cap.castShadow = false;
  o.add(cyl(.62, .08, chrome, 0, .04, 0), cyl(.07, 1.95, chrome, 0, 1, 0), cap); return { o, glass };
}
