// Cat and crash sounds, kept inside the page so they always play.
import { sounds } from './catdata.js';
let ac = null, voice = null; const buf = {};
function wake() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); for (const k in sounds) { const b = Uint8Array.from(atob(sounds[k]), (c) => c.charCodeAt(0)).buffer; buf[k] = ac.decodeAudioData(b).catch(() => null); } } if (ac.state === 'suspended') ac.resume(); return ac; }
export async function sound(name, rate = 1, gain = .8, wait = 0) { const c = wake(); if (!c) return; const b = await buf[name]; if (!b) return; const s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.value = gain; s.connect(v).connect(c.destination); s.start(c.currentTime + wait); sound.log.push(name); }
sound.log = [];
// The cat has one throat: a new call cuts off the old one.
export async function call(name, rate = 1, gain = .9) { const c = wake(); if (!c) return; const b = await buf[name]; if (!b) return; if (voice) { voice.v.gain.setTargetAtTime(0, c.currentTime, .03); voice.s.stop(c.currentTime + .2); } const s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.value = gain; s.connect(v).connect(c.destination); s.start(); voice = { s, v }; sound.log.push(name); }
