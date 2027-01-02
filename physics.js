// Real rigid bodies for everything on the shelf. One unit is ten centimetres, so gravity is 98.
import * as C from './vendor/cannon.js';
const V = C.Vec3;
export function physics({ items, tops, R, nest, rug, deck, random = Math.random }) {
  const w = new C.World({ gravity: new V(0, -98, 0) }); w.allowSleep = true; w.broadphase = new C.SAPBroadphase(w); w.solver.iterations = 14; w.solver.tolerance = .0005;
  const M = new C.Material('thing'), G = new C.Material('ground'), K = new C.Material('cat'); w.addContactMaterial(new C.ContactMaterial(M, G, { friction: .36, restitution: .14 })); w.addContactMaterial(new C.ContactMaterial(M, M, { friction: .3, restitution: .06 })); w.addContactMaterial(new C.ContactMaterial(M, K, { friction: .05, restitution: 0 })); w.defaultContactMaterial.contactEquationStiffness = 1e7;
  const fixed = (shape, x, y, z, q) => { const b = new C.Body({ type: C.Body.STATIC, material: G, collisionFilterGroup: 2, collisionFilterMask: 1 }); b.addShape(shape); b.position.set(x, y, z); if (q) b.quaternion.copy(q); w.addBody(b); return b; }, box = (a, b, c) => new C.Box(new V(a, b, c)), turn = (x, y, z, a) => new C.Quaternion().setFromAxisAngle(new V(x, y, z), a);
  // room: big boxes rather than planes, so nothing can slip through
  fixed(box(40, 5, 40), 10, -5, 10); fixed(box(40, 30, 3), 10, 20, -5.78); fixed(box(3, 30, 40), -14.55, 20, 10); fixed(box(40, 30, 3), 10, 20, 12.9); fixed(box(3, 30, 40), 12.7, 20, 10);
  fixed(new C.Cylinder(rug.r, rug.r, rug.h, 28), rug.x, rug.h / 2, rug.z); fixed(new C.Cylinder(2.5, 2.62, .74, 20), nest[0], nest[1] + .37, nest[2]);
  // shelf: three boards and two bends
  const T = .12, L = 6, D = 1.87; tops.forEach((y, i) => fixed(box(L, T, D), 0, y - T, 0));
  for (const [cx, cy, s] of [[-L, (tops[1] + tops[2]) / 2 - .068, 1], [L, (tops[0] + tops[1]) / 2 - .068, -1]]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + s * Math.PI * (i + .5) / 9, r = R - .05; fixed(box(r * Math.PI / 18 + .04, .1, D), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0, turn(0, 0, 1, a + Math.PI / 2)); }
  fixed(box(2.2, .25, 1.6), deck.x, deck.y + .25, deck.z); fixed(new C.Cylinder(.62, .62, .1, 12), -5.55, tops[1] + .05, -.2); fixed(new C.Cylinder(.12, .12, 1.7, 8), -5.55, tops[1] + .9, -.2); fixed(new C.Cylinder(.5, 1, .8, 12), -5.55, tops[1] + 2.05, -.2);
  const list = items.map((t) => {
    const b = new C.Body({ mass: t.mass || 1, material: M, allowSleep: true, sleepSpeedLimit: .9, sleepTimeLimit: .3, linearDamping: .04, angularDamping: .12, collisionFilterGroup: 1, collisionFilterMask: 7 });
    t.shapes.forEach(([h, o = [0, 0, 0], e]) => b.addShape(new C.Box(new V(...h)), new V(...o), e ? turn(1, 0, 0, e) : undefined)); b.t = t; t.b = b; t.loose = false; b.addEventListener('wakeup', () => { if (!t.loose && t.on) { t.loose = true; t.freed && t.freed(); } });
    b.addEventListener('collide', (e) => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (t.hit && v > 7 && e.body.material !== K) t.hit(v); }); t.on = false; return t;
  });
  const shelve = (t, p, q) => { const b = t.b; b.position.set(p.x, p.y + .004, p.z); b.quaternion.set(q.x, q.y, q.z, q.w); b.velocity.setZero(); b.angularVelocity.setZero(); b.force.setZero(); b.torque.setZero(); b.previousPosition.copy(b.position); b.interpolatedPosition.copy(b.position); if (!t.on) { w.addBody(b); t.on = true; } t.loose = false; b.sleep(); b.aabbNeedsUpdate = true; };
  const take = (t) => { if (t.on) { w.removeBody(t.b); t.on = false; } t.loose = false; stir(); };
  const stir = () => list.forEach((t) => { if (t.on && t.loose) t.b.wakeUp(); });
  // the cat pushes with four round bumpers
  const cat = [.62, .68, .62, .5].map((r) => { const b = new C.Body({ type: C.Body.KINEMATIC, material: K, collisionFilterGroup: 4, collisionFilterMask: 1 }); b.addShape(new C.Sphere(r)); b.position.set(0, -50, 0); w.addBody(b); return b; });
  function push(ps, dt) { cat.forEach((b, i) => { const p = ps && ps[i]; if (!p) { b.position.set(0, -50, 0); b.velocity.setZero(); b.off = true; return; } if (b.off) { b.position.set(p.x, p.y, p.z); b.off = false; } b.velocity.set((p.x - b.position.x) / dt, (p.y - b.position.y) / dt, (p.z - b.position.z) / dt); }); }
  const shove = (t, x, y, z) => { const b = t.b; b.wakeUp(); b.velocity.x += x; b.velocity.y += y; b.velocity.z += z; b.angularVelocity.set((random() - .5) * 6, (random() - .5) * 5, (random() - .5) * 5); t.drive = .1; t.z = z; };
  function step(dt) { const n = Math.max(1, Math.round(dt * 150)), h = dt / n; for (let i = 0; i < n; i++) { w.step(h); for (const t of list) if (t.loose) { if (t.drive > 0) { t.drive -= h; if (t.b.position.z < 1.9) t.b.velocity.z = Math.max(t.b.velocity.z, t.z); } const v = t.b.velocity, s = v.length(), a = t.b.angularVelocity, q = a.length(); if (s > 42) v.scale(42 / s, v); if (q > 24) a.scale(24 / q, a); } } }
  const awake = () => list.some((t) => t.loose && t.b.sleepState !== C.Body.SLEEPING);
  return { w, list, shelve, take, stir, push, shove, step, awake };
}
