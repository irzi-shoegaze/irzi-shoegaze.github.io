// The titration game. Everything, buttons included, is drawn on the handheld's own screen.
export function titration(canvas, changed) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, ink = '#1d1013', F = 'Schibsted,Arial'; let s, best = null, hot = '', down = '', focus = '', drops = [], swirl = 0, t = 0; try { best = JSON.parse(localStorage.getItem('irzi-titration')); } catch (e) {}
  const keys = [{ id: '1', x: 388, w: 178, l: '1 mL' }, { id: '0.1', x: 580, w: 178, l: '0.1 mL' }, { id: '0.05', x: 772, w: 178, l: '1 drop' }, { id: 'check', x: 964, w: 206, l: 'Check', main: 1 }].map((b) => ({ ...b, y: 512, h: 150 })), again = { id: 'fresh', x: 388, y: 512, w: 782, h: 150, l: 'Try a new sample', main: 1 }, top = { id: 'fresh', x: 930, y: 30, w: 240, h: 88, l: 'New sample', small: 1 };
  const shown = () => s.done ? [again] : [...keys, top];
  const fresh = () => { s = { v: 0, end: Math.round((13 + Math.random() * 9) * 20) / 20, done: false, msg: 'Add titrant until the flask\njust turns faint pink.' }; drops = []; swirl = 0; paint(); };
  const pink = (d) => d < 0 ? '#eef7f8' : d < .12 ? '#fbc9dd' : d < .5 ? '#f386b1' : '#d92a78';
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function paint() {
    const d = Math.round((s.v - s.end) * 100) / 100, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#d8f1f2'); sky.addColorStop(1, '#f7f3e4'); g.fillStyle = sky; g.fillRect(0, 0, W, H); g.fillStyle = '#eeb032'; g.fillRect(0, H - 42, 356, 42); g.fillStyle = '#d99a1e'; g.fillRect(0, H - 42, 356, 7);
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#5d4b4e'; g.lineWidth = 11; g.beginPath(); g.moveTo(74, H - 46); g.lineTo(74, 30); g.moveTo(74, 96); g.lineTo(188, 96); g.moveTo(34, H - 46); g.lineTo(150, H - 46); g.stroke();
    // burette
    const bt = 26, full = 318, used = s.v / 25 * full; g.fillStyle = '#ffffffd0'; rr(190, bt, 52, full, 8); g.fill(); g.save(); rr(190, bt, 52, full, 8); g.clip(); g.fillStyle = '#59b3dc'; g.fillRect(190, bt + 8 + used * .96, 52, full); g.fillStyle = '#ffffff55'; g.fillRect(198, bt, 9, full); g.restore(); g.strokeStyle = ink; g.lineWidth = 7; rr(190, bt, 52, full, 8); g.stroke(); g.lineWidth = 4; for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(242, bt + 8 + i * 30.5); g.lineTo(i % 5 ? 226 : 214, bt + 8 + i * 30.5); g.stroke(); }
    g.lineWidth = 8; g.beginPath(); g.moveTo(216, bt + full); g.lineTo(216, 388); g.stroke(); g.save(); g.translate(216, 364); g.rotate(drops.length ? Math.PI / 2 : 0); g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.stroke(); g.restore();
    // flask
    const shape = () => { g.beginPath(); g.moveTo(188, 420); g.lineTo(188, 470); g.lineTo(112, 626); g.quadraticCurveTo(104, 650, 128, 652); g.lineTo(304, 652); g.quadraticCurveTo(328, 650, 320, 626); g.lineTo(244, 470); g.lineTo(244, 420); g.closePath(); };
    shape(); g.fillStyle = '#ffffffa8'; g.fill(); g.save(); shape(); g.clip(); const wob = Math.sin(t * 16) * 5 * swirl, lv = 558 - s.v * .9; g.fillStyle = pink(d); g.beginPath(); g.moveTo(80, lv + wob); g.quadraticCurveTo(216, lv - wob * 2, 350, lv - wob); g.lineTo(350, 660); g.lineTo(80, 660); g.fill();
    if (swirl > 0 && d < 0 && d > -3) { const near = d > -.7 ? 1 : .55, r = g.createRadialGradient(216, lv + 22, 4, 216, lv + 30, 40 + 90 * near * (1.3 - swirl)); r.addColorStop(0, `rgba(238,70,140,${.85 * swirl * near})`); r.addColorStop(1, 'rgba(238,70,140,0)'); g.fillStyle = r; g.fillRect(80, lv, 280, 120); } g.fillStyle = '#ffffff66'; g.fillRect(136, 420, 12, 300); g.restore(); shape(); g.strokeStyle = ink; g.lineWidth = 8; g.stroke(); rr(180, 410, 72, 16, 8); g.fillStyle = '#fff'; g.fill(); g.stroke();
    g.fillStyle = '#59b3dc'; for (const q of drops) { const y = 392 + (lv - 392) * q.k * q.k; g.beginPath(); g.ellipse(216, y, 7 * q.s, 10 * q.s, 0, 0, 7); g.fill(); }
    // words
    g.fillStyle = ink; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '800 54px ' + F; g.fillText('Titration', 388, 92); g.font = '800 158px ' + F; const num = s.v.toFixed(2); g.fillText(num, 380, 262); const nw = g.measureText(num).width; g.font = '700 56px ' + F; g.fillText('mL', 396 + nw, 262);
    g.font = '600 47px ' + F; s.msg.split('\n').forEach((l, i) => g.fillText(l, 388, 352 + i * 58)); if (best !== null) { g.font = '600 36px ' + F; g.fillStyle = '#5d4b4e'; g.fillText('Your best: ' + best.toFixed(2) + ' mL off', 388, 478); }
    for (const b of shown()) { const on = down === b.id, lit = hot === b.id, y = b.y + (on ? 6 : 0), r = b.small ? 44 : 34; if (!on && !b.small) { g.fillStyle = b.main ? '#8d120e' : '#cfc4b2'; rr(b.x, b.y + 9, b.w, b.h, r); g.fill(); } g.fillStyle = b.main ? (lit ? '#db2c25' : '#c8201a') : b.small ? (lit ? '#ffffff' : '#ffffffb5') : lit ? '#ffffff' : '#fdfbf7'; rr(b.x, y, b.w, b.h, r); g.fill(); if (focus === b.id) { g.strokeStyle = '#2b57c9'; g.lineWidth = 9; rr(b.x - 9, y - 9, b.w + 18, b.h + 18, r + 9); g.stroke(); } g.fillStyle = b.main ? '#fff' : ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${b.small ? 36 : 48}px ` + F; g.fillText(b.l, b.x + b.w / 2, y + b.h / 2 + 3); }
    changed(s.msg.replace('\n', ' ') + (s.v ? ' ' + num + ' mL.' : ''));
  }
  const add = (ml) => { if (s.done) return; s.v = Math.min(25, Math.round((s.v + ml) * 100) / 100); drops.push({ k: 0, s: ml > .5 ? 1.7 : ml > .07 ? 1.2 : .9 }); const d = s.v - s.end; s.msg = s.v >= 25 ? 'The burette is empty.\nCheck what you have.' : d >= .5 ? 'That is very pink.\nToo much titrant.' : d >= -.001 ? 'Faint pink, and it stays.\nTime to check.' : d > -.7 ? 'Pink flashes, then fades.\nOne drop at a time.' : d > -2.5 ? 'A pink swirl, then gone.\nSlow down.' : 'Still clear.\nKeep going.'; paint(); };
  const check = () => { if (s.done) return; const d = Math.round((s.v - s.end) * 100) / 100; if (d < 0) s.msg = 'Not yet.\nThe pink has to stay.'; else { s.done = true; if (best === null || d < best) { best = d; try { localStorage.setItem('irzi-titration', JSON.stringify(d)); } catch (e) {} } s.msg = (d <= .05 ? 'Within a drop. Perfect.' : d <= .2 ? 'Good work. Accepted.' : d <= .6 ? 'A little over.' : 'Overshot.') + '\nYou were ' + d.toFixed(2) + ' mL off.'; } paint(); };
  const press = (id) => id === 'check' ? check() : id === 'fresh' ? fresh() : add(+id);
  fresh();
  return {
    press, paint, state: () => s,
    at: (u, v) => { const x = u * W, y = (1 - v) * H, b = shown().find((q) => x > q.x - 8 && x < q.x + q.w + 8 && y > q.y - 10 && y < q.y + q.h + 14); return b ? b.id : ''; },
    look: (h, d, f) => { if (h !== undefined && h !== hot) { hot = h; paint(); } if (d !== undefined && d !== down) { down = d; paint(); } if (f !== undefined && f !== focus) { focus = f; paint(); } },
    tick: (dt) => { if (!drops.length && swirl <= 0) return false; t += dt; drops.forEach((q) => { q.k += dt * 3.6; if (q.k >= 1) swirl = 1; }); drops = drops.filter((q) => q.k < 1); swirl = Math.max(0, swirl - dt * 1.1); paint(); return true; }
  };
}
