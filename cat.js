// The cat: one smooth skinned mesh, shells of fur, eyes, whiskers and a small pose engine.
import * as T from './vendor/three.js';
import { mesh as D } from './catdata.js';
import { std, mesh } from './things.js';
const un = (s, C) => new C(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer), V3 = T.Vector3, Qn = T.Quaternion, { sin, cos, PI, hypot, atan2, acos, min, max, abs } = Math;
const J = D.J.map((j) => new V3(...j)), XX = new V3(1, 0, 0), YY = new V3(0, 1, 0), ZZ = new V3(0, 0, 1);
const LEGS = { fr: [4, 5, 6, 1], fl: [7, 8, 9, 1], br: [17, 18, 19, 0], bl: [14, 15, 16, 0] };

// A pose is a flat list of numbers, so that any two can be blended. Angles in radians, feet as offsets from standing.
const KEYS = 'x y roll pit sp sy cp cy hp hy hr t0z t0y t1z t1x t2z t2x t3z t3x frx fry frz flx fly flz brx bry brz blx bly blz fp bp fb ear lid mouth puff pupil brow'.split(' ');
const P = (o) => Object.fromEntries(KEYS.map((k) => [k, o[k] || 0]));
export const poses = {
  stand: P({ fb: 1, t0z: .5, t1z: .2, t2z: -.25, t3z: -.3, pupil: .3 }),
  sleep: P({ y: -1.26, pit: -.03, sp: .06, sy: -.72, cp: -.42, cy: -.8, hp: -.12, hy: -.55, hr: -.35, t0z: 1.75, t0y: .95, t1x: .72, t2x: .8, t3x: .75, frx: -.05, fry: .05, frz: .95, flx: -.1, fly: .05, flz: 1.0, brx: 1.05, brz: .15, blx: 1.0, blz: .25, fb: -1, lid: 1, pupil: .3 }),
  loaf: P({ y: -1.24, pit: .02, sp: .06, sy: -.3, cp: .1, cy: -.35, hp: -.12, hy: -.3, t0z: 1.75, t0y: .95, t1x: .7, t2x: .75, t3x: .7, frx: .2, fry: .02, frz: .4, flx: .1, fly: .02, flz: .42, brx: 1.05, blx: 1.0, fb: -1, pupil: .3 }),
  sit: P({ x: .1, y: -1.34, pit: .6, sp: .1, cp: -.02, hp: -.55, t0z: 1.05, t0y: .75, t1x: .5, t2x: .7, t3x: .7, frx: -.42, flx: -.5, frz: -.06, flz: .06, brx: 1.0, blx: 1.0, brz: .14, blz: -.14, fb: -1, pupil: .35 }),
  cross: P({ y: -.14, pit: -.05, sp: .05, cp: .02, hp: .02, t0z: .95, t1z: .15, t2z: -.2, t3z: -.2, frx: .12, flx: -.06, brx: .22, blx: .06, fb: 1, ear: .9, pupil: .6, brow: .9, mouth: .15 }),
  crouch: P({ y: -.95, pit: -.1, sp: .1, cp: .1, hp: .05, t0z: 1.3, t1z: .2, t2z: -.2, frx: .25, flx: .2, brx: .5, blx: .45, fb: -1, ear: .7, pupil: .9, brow: .8 }),
  leap: P({ y: .1, pit: .12, sp: .12, cp: .05, hp: -.15, t0z: 1.35, t1z: .1, t2z: .1, frx: 1.1, fry: .95, flx: .9, fly: .75, brx: -.75, bry: .55, blx: -.9, bly: .7, fp: -.5, bp: -1.1, fb: 1, ear: .8, pupil: .9, brow: .8 })
};

export function makeCat() {
  const g = new T.Group(), p = un(D.p, Int16Array), n = un(D.n, Int8Array), c = un(D.c, Uint8Array), N = p.length / 3, pos = Float32Array.from(p, (v) => v / 6000), G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(Float32Array.from(n, (v) => v / 127), 3)); G.setIndex(new T.BufferAttribute(un(D.i, Uint16Array), 1));
  G.setAttribute('skinIndex', new T.BufferAttribute(un(D.s, Uint8Array), 4)); G.setAttribute('skinWeight', new T.BufferAttribute(un(D.w, Uint8Array), 4, true));
  const col = new Float32Array(N * 3), fur = new Float32Array(N * 4), mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], w = c[i * 2] / 255, k = c[i * 2 + 1] / 255, head = x > 1.85 && y > 2, tail = x < -1.45 && y > 2.75;
    col.set(mixc(mixc([.012, .0105, .0125], [.93, .9, .85], w), head && x > 2.8 ? [.5, .2, .19] : [.5, .25, .23], k), i * 3);
    let len = head ? .75 - .62 * T.MathUtils.smoothstep(x, 2.45, 2.72) : tail ? 1.05 : y < .9 ? .2 + y * .6 : 1; if (head && y > 3.12) len = .28; len *= 1 - min(1, k * 1.5);
    const dir = tail ? [-.25, 1, 0] : y < 1.1 && x < 2 ? [-.25, -1, 0] : head ? [-1, -.1, z * .8] : [-1, -.45, 0]; fur.set([...dir, max(.0, len)], i * 4);
  }
  G.setAttribute('color', new T.BufferAttribute(col, 3)); G.setAttribute('fur', new T.BufferAttribute(fur, 4));
  const bones = J.map((j, i) => { const b = new T.Bone(); b.position.copy(j); if (D.par[i] >= 0) b.position.sub(J[D.par[i]]); return b; }); bones.forEach((b, i) => { if (D.par[i] >= 0) bones[D.par[i]].add(b); });
  g.add(bones[0]); bones[0].updateMatrixWorld(true); const sk = new T.Skeleton(bones), id = new T.Matrix4(), uP = { value: 0 }, LAY = innerWidth <= 760 ? 8 : 13;
  for (let l = 0; l <= LAY; l++) {
    const k = l / LAY, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .9, side: l ? T.DoubleSide : T.FrontSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uK = { value: k }; s.uniforms.uP = uP;
      s.vertexShader = 'attribute vec4 fur; uniform float uK, uP; varying vec3 vB; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', `vB = position; float up = clamp(normal.y * .8 + .35, 0., 1.) + step(position.x, -1.4) * step(2.7, position.y) * 1.3; vL = fur.w; float len = fur.w * (.085 + uP * up * .2); vec3 cb = normalize(fur.xyz); cb -= normal * dot(cb, normal);
        vec3 transformed = position + normal * (len * uK * (.8 + .2 * uP) - .012) + cb * len * uK * uK * (.95 - .8 * uP * up);`);
      s.fragmentShader = `uniform float uK, uP; varying vec3 vB; varying float vL;
        float h3(vec3 q) { q = fract(q * vec3(.1031, .11369, .13787)); q += dot(q, q.yzx + 19.19); return fract((q.x + q.y) * q.z); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vB * 27.; vec3 ce = floor(q); float r = h3(ce), d = length(fract(q) - .5 - (vec3(h3(ce + 7.), h3(ce + 13.), h3(ce + 23.)) - .5) * .4) * 1.25;
        if (uK > 0. && (vL < .02 || uK > r * (1.15 - d * .55))) discard; diffuseColor.rgb *= mix(.55, 1.25, uK) * (1. + (h3(ce + 3.) - .5) * clamp(vL * 1.6, .12, .8));`).replace('#include <opaque_fragment>', `float rim = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5); outgoingLight += rim * (.35 + .65 * uK) * vec3(.05, .045, .05) * (directionalLights[0].color * .35 + .12);
        #include <opaque_fragment>`);
    }; m.customProgramCacheKey = () => 'fur';
    const o = new T.SkinnedMesh(G, m); o.bind(sk, id); o.castShadow = l === 0; o.receiveShadow = true; o.frustumCulled = false; if (l) o.raycast = () => {}; g.add(o);
  }
  // ---------- face, fixed to the head bone ----------
  const head = bones[3], at = (o, x, y, z) => { o.position.set(x, y, z).sub(J[3]); head.add(o); return o; }, dark = std('#0f0d10', .9), lidM = std('#171418', .85), R = .135;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; { const q = cv.getContext('2d'), r = q.createRadialGradient(128, 128, 8, 128, 128, 126); r.addColorStop(0, '#d9e86a'); r.addColorStop(.45, '#e2b93a'); r.addColorStop(.8, '#a9781c'); r.addColorStop(.93, '#3a2608'); r.addColorStop(1, '#0c0806'); q.fillStyle = r; q.fillRect(0, 0, 256, 256); q.globalAlpha = .18; q.strokeStyle = '#3a2608'; for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * PI; q.beginPath(); q.moveTo(128 + cos(a) * 34, 128 + sin(a) * 34); q.lineTo(128 + cos(a + .05) * 110, 128 + sin(a + .05) * 110); q.stroke(); } }
  const iris = new T.CanvasTexture(cv); iris.colorSpace = T.SRGBColorSpace; const eyes = [];
  let ex = 0, side = {}; for (const s of [-1, 1]) { ex = -9; for (let i = 0; i < N; i++) { const x = pos[i * 3]; if (abs(pos[i * 3 + 1] - 2.8) < .05 && abs(pos[i * 3 + 2] - s * .25) < .05 && x > ex) ex = x; } side[s] = ex; }
  for (const s of [-1, 1]) {
    const e = new T.Group(); at(e, side[s] - .1, 2.8, s * .245); e.rotation.y = -s * .42; const bg = new T.SphereGeometry(R, 28, 20), u = bg.attributes.uv, bp = bg.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + bp.getZ(i) / R / 2, .5 + bp.getY(i) / R / 2);
    const ball = mesh(bg, new T.MeshPhysicalMaterial({ map: iris, roughness: .25, clearcoat: 1, clearcoatRoughness: .05, emissiveMap: iris, emissive: '#ffffff', emissiveIntensity: .12 })), pup = new T.Mesh(new T.SphereGeometry(1, 20, 16), new T.MeshBasicMaterial({ color: '#050304' })); pup.position.x = R * .72; pup.scale.set(R * .31, R * .78, R * .3); const spark = new T.Mesh(new T.SphereGeometry(R * .11, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff' })); spark.position.set(R * .96, R * .36, R * .2);
    const dome = new T.SphereGeometry(R * 1.09, 26, 12, 0, 2 * PI, 0, PI / 2), up = new T.Mesh(dome, lidM), lo = new T.Mesh(dome, lidM); const lw = new T.Group(); lw.rotation.x = PI; lw.add(lo); lidM.side = T.DoubleSide; ball.castShadow = false; e.add(ball, pup, spark, up, lw); eyes.push({ e, s, pup, up, lo, spark });
  }
  const whisk = new T.MeshBasicMaterial({ color: '#fff8ee', transparent: true, opacity: .75 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.28 + i * .17, l = .72 + (i % 2) * .12, cu = new T.QuadraticBezierCurve3(new V3(2.84, 2.47 + i * .022, s * .15), new V3(2.9, 2.5 + a * .5, s * (.15 + l * .5)), new V3(2.72, 2.42 + a * 1.1, s * (.15 + l))), w = new T.Mesh(new T.TubeGeometry(cu, 12, .0055, 4), whisk); w.position.copy(J[3]).negate(); head.add(w); }
  const mouth = at(new T.Group(), 2.83, 2.395, 0), gum = new T.Mesh(new T.SphereGeometry(1, 20, 14), std('#7a1822', .5)), jaw = mesh(new T.SphereGeometry(1, 20, 14), std('#cfc6bb', .95)), tongue = new T.Mesh(new T.SphereGeometry(1, 16, 10), std('#e0788a', .55)); mouth.add(gum, jaw, tongue);
  const fangs = [-1, 1].map((s) => { const f = new T.Mesh(new T.ConeGeometry(.014, .07, 8), std('#fffaf0', .3)); f.rotation.x = PI; f.position.set(.045, .0, s * .05); mouth.add(f); return f; });
  head.scale.setScalar(1.1);
const hm = new T.MeshBasicMaterial(), hit = [[0, .95, .1, -.1], [1, .9, .5, 0], [2, .8, .3, .1], [3, .72, .25, .1]].map(([i, r, x, y]) => { const o = new T.Mesh(new T.SphereGeometry(r, 14, 10), hm); o.visible = false; o.position.set(x, y, 0); bones[i].add(o); return o; });

  // ---------- from numbers to bones ----------
  const wq = J.map(() => new Qn()), wp = J.map(() => new V3()), a = new Qn(), b = new Qn(), v = new V3(), w = new V3(), E = new T.Euler();
  const turn = (i, q) => { bones[i].quaternion.copy(q); const pr = D.par[i]; if (pr < 0) { wq[i].copy(q); wp[i].copy(bones[i].position); } else { wq[i].multiplyQuaternions(wq[pr], q); wp[i].copy(J[i]).sub(J[pr]).applyQuaternion(wq[pr]).add(wp[pr]); } };
  function apply(o, t) {
    bones[0].position.copy(J[0]); bones[0].position.x += o.x; bones[0].position.y += o.y;
    turn(0, a.setFromEuler(E.set(o.roll, 0, o.pit, 'XZY'))); turn(1, a.setFromEuler(E.set(0, o.sy, o.sp, 'YZX'))); turn(2, a.setFromEuler(E.set(0, o.cy, o.cp, 'YZX'))); turn(3, a.setFromEuler(E.set(o.hr, o.hy, o.hp, 'YZX')));
    turn(10, a.setFromAxisAngle(YY, o.t0y).multiply(b.setFromAxisAngle(ZZ, o.t0z))); [[11, o.t1z, o.t1x], [12, o.t2z, o.t2x], [13, o.t3z, o.t3x]].forEach(([i, z, x]) => turn(i, a.setFromAxisAngle(XX, x).multiply(b.setFromAxisAngle(ZZ, z))));
    for (const k in LEGS) {
      const [A, B, C, pr] = LEGS[k], f = k[0] === 'f', bend = f ? o.fb : -1; w.copy(J[A]).sub(J[pr]).applyQuaternion(wq[pr]).add(wp[pr]); v.copy(J[C]); v.x += o[k + 'x']; v.y += o[k + 'y']; v.z += o[k + 'z']; v.sub(w).applyQuaternion(a.copy(wq[pr]).invert());
      const u1x = J[B].x - J[A].x, u1y = J[B].y - J[A].y, u2x = J[C].x - J[B].x, u2y = J[C].y - J[B].y, L1 = hypot(u1x, u1y), L2 = hypot(u2x, u2y), dz = J[C].z - J[A].z; v.y = min(v.y, -.06); const ph = -atan2(v.z - dz, -v.y), vy = -hypot(v.y, v.z - dz); let d = hypot(v.x, vy); const al = atan2(vy, v.x); d = max(abs(L1 - L2) + .03, min(L1 + L2 - .004, d));
      const th = al + bend * acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), kx = cos(th) * L1, ky = sin(th) * L1, t1 = th - atan2(u1y, u1x), t2 = atan2(sin(al) * d - ky, cos(al) * d - kx) - atan2(u2y, u2x) - t1;
      turn(A, a.setFromAxisAngle(XX, ph).multiply(b.setFromAxisAngle(ZZ, t1))); turn(B, a.setFromAxisAngle(ZZ, t2)); turn(C, a.copy(wq[B]).invert().multiply(b.setFromAxisAngle(ZZ, f ? o.fp : o.bp)));
    }
    const tw = sin(t * 2.3) * sin(t * .7) > .82 ? .25 : 0; for (const [i, s] of [[20, -1], [21, 1]]) bones[i].quaternion.setFromEuler(E.set(s * (o.ear * .75 + (i === 20 ? tw : 0)), s * -o.ear * .5, o.ear * .75));
    for (const e of eyes) { const l = o.lid, f = -.92 + l * 1.0 + o.brow * .32 * (1 - l); e.up.rotation.set(e.s * o.brow * .3, 0, -f); e.lo.rotation.z = (1 - l) * .95 - .06; e.pup.scale.z = R * (.16 + o.pupil * .5); e.pup.visible = e.spark.visible = l < .75; }
    const m = o.mouth; mouth.visible = m > .03; gum.scale.set(.085, .03 + m * .085, .088); gum.position.set(0, -m * .05, 0); tongue.scale.set(.06, .018, .05); tongue.position.set(.03, -.02 - m * .08, 0); jaw.scale.set(.1, .045, .1); jaw.position.set(-.02, -.02 - m * .125, 0); fangs.forEach((f) => { f.position.y = -.02 - m * .02; f.visible = m > .3; }); uP.value = o.puff;
  }
  return { g, apply, hit, bones, eyes, thin() { g.children.filter((o) => o.isSkinnedMesh).forEach((o, i) => { o.visible = i % 2 === 0; }); } };
}
export const blend = (o, to, k) => { for (const q of KEYS) o[q] += (to[q] - o[q]) * k; return o; };
export const copy = (o) => ({ ...o });
