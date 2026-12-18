import { THREE, scene, cam, renderer, applyLight, sky, Card, drawFx, present, lerp, clamp, sstep, easeOut, rng, FX } from './engine.js';
import { world, SETS } from './world.js';
import { drawChar } from './chars.js';
import { PH, TOTAL } from './ph.js';
const FPS = 30, S = SETS;
const tex = fn => { const c = document.createElement('canvas'); c.width = c.height = 128; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
FX.bill = tex(x => { x.fillStyle = '#6ccf6a'; x.strokeStyle = '#2b1536'; x.lineWidth = 6; x.fillRect(14, 38, 100, 52); x.strokeRect(14, 38, 100, 52); x.fillStyle = '#2b1536'; x.font = '900 34px "DejaVu Sans"'; x.textAlign = 'center'; x.fillText('$', 64, 76); });
FX.tear = tex(x => { x.fillStyle = '#7fd2ff'; x.strokeStyle = '#2b1536'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 20); x.quadraticCurveTo(96, 70, 80, 96); x.quadraticCurveTo(64, 112, 48, 96); x.quadraticCurveTo(32, 70, 64, 20); x.fill(); x.stroke(); });
const cards = Array.from({ length: 9 }, () => new Card(2.25));
const SH = []; const D = (f0, set, light, c0, c1, o = {}) => SH.push({ f0, set, light, c0, c1, ...o });
D(0, 'school', 'morning', [-2.2, 1.5, 6.0, -4.0, 1.1, 2.2, 38], [-2.5, 1.45, 5.3, -4.0, 1.1, 2.2, 36], { act: 'hook' });
D(76, 'school', 'morning', [-3.6, 1.6, 1.7, .4, 1.0, 6.2, 44], [-3.4, 1.55, 2.0, .4, 1.0, 6.2, 42], { act: 'limoHook', label: 'THE NEXT DAY...' });
D(181, 'school', 'morning', [0, 1.6, 7.0, 0, 1.15, -1, 40], [0, 1.55, 6.0, 0, 1.1, -1, 40], { act: 'intro', label: 'THIS IS ME, TOBY' });
D(321, 'school', 'morning', [3.0, 2.3, 9.5, -2, 1.3, 1, 44], [2.4, 2.1, 8.4, -2, 1.3, 1, 42], { act: 'gate', label: 'ONE MORNING' });
D(427, 'school', 'morning', [-3.5, 1.35, 4.2, -4.6, 1.0, 2.0, 32], [-3.6, 1.3, 3.8, -4.6, 1.0, 2.0, 28], { act: 'hungry' });
D(468, 'school', 'morning', [-2.7, 1.5, 6.6, -4.0, 1.1, 2.3, 40], [-2.8, 1.45, 6.0, -4.0, 1.1, 2.3, 38], { act: 'give' });
D(528, 'school', 'morning', [3.7, 1.6, 6.6, 1.4, 1.4, 2.6, 38], [3.4, 1.6, 6.0, 1.4, 1.4, 2.6, 36], { act: 'film' });
D(578, 'school', 'morning', [1.6, 1.5, 3.4, -4.0, 1.0, 2.2, 30], [1.4, 1.5, 3.2, -4.0, 1.0, 2.2, 26], { act: 'rec' });
D(651, 'cls', 'room', [0, 2.6, 6.4, 0, 1.0, .2, 46], [0, 2.4, 5.6, 0, 1.0, .2, 46], { act: 'laugh' });
D(685, 'cls', 'sad', [2.2, 1.6, 3.6, 1.0, 1.3, .85, 46], [2.0, 1.55, 3.2, 1.0, 1.3, .85, 42], { act: 'hungry2' });
D(735, 'school', 'morning', [7.2, 2.0, 1.9, -1, 1.0, 6.2, 46], [6.6, 1.9, 2.1, -1, 1.0, 6.2, 44], { act: 'limo', label: 'NEXT MORNING' });
D(830, 'school', 'morning', [2.4, 1.4, 2.4, -.6, 1.0, 5.0, 42], [2.2, 1.4, 2.7, -.6, 1.0, 5.0, 40], { act: 'door' });
D(861, 'school', 'morning', [1.2, 1.6, 1.6, -.6, 1.45, 4.4, 38], [1.0, 1.6, 1.9, -.6, 1.45, 4.2, 32], { act: 'reveal' });
D(924, 'school', 'morning', [-1.0, 1.7, -2.4, -.9, 1.4, 3.5, 40], [-1.0, 1.68, -1.8, -.9, 1.4, 3.5, 38], { act: 'talk' });
D(980, 'tower', 'morning', [0, 1.6, 14, 0, 6, -6, 52], [0, 1.8, 12, 0, 11, -6, 52], { act: 'tower' });
D(1019, 'school', 'morning', [-.7, 1.65, .8, -.3, 1.6, 3.6, 34], [-.6, 1.65, 1.7, -.3, 1.6, 3.6, 30], { act: 'talk2' });
D(1090, 'kitchen', 'room', [1.8, 1.7, 3.2, .1, 1.3, -.6, 40], [1.5, 1.65, 2.7, .1, 1.3, -.6, 38], { act: 'mom' });
D(1217, 'school', 'morning', [2.8, 1.6, 5.4, 1.6, 1.5, 3.0, 34], [2.6, 1.6, 4.9, 1.6, 1.5, 3.0, 30], { act: 'ring' });
D(1264, 'office', 'room', [1.8, 1.7, 3.4, 1.4, 1.5, -1.5, 40], [1.7, 1.68, 2.9, 1.4, 1.5, -1.5, 38], { act: 'dad' });
D(1350, 'office', 'room', [1.6, 1.75, 1.3, 1.4, 1.6, -1.7, 34], [1.6, 1.72, 1.0, 1.4, 1.6, -1.7, 30], { act: 'beg' });
D(1426, 'school', 'morning', [-.7, 1.65, 1.5, -.3, 1.6, 3.6, 32], [-.6, 1.65, 1.8, -.3, 1.6, 3.6, 28], { act: 'smile' });
D(1474, 'shelter', 'room', [.8, 1.6, 3.0, 0, 1.3, -.8, 52], [.7, 1.6, 2.7, 0, 1.3, -.8, 50], { act: 'shelter' });
D(1545, 'school', 'morning', [-.6, 1.65, 4.95, -.6, 1.45, 1.0, 48], [-.6, 1.65, 4.7, -.6, 1.45, 1.0, 44], { act: 'karma' });
D(1614, 'school', 'golden', [0, 1.6, 7.0, 0, 1.15, -1, 40], [0, 1.6, 6.2, 0, 1.1, -1, 40], { act: 'end' });
SH.forEach((s, i) => s.f1 = i + 1 < SH.length ? SH[i + 1].f0 : TOTAL);
const V = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function act(s, f, lt, k) {
  const A = [], L = []; const t = f / FPS; const bl = sd => ((f + sd) % 97) < 3 ? 1 : 0; const O = S[s.set];
  const ad = a => A.push({ seed: A.length * 1.7, blink: bl(A.length * 37), t, pose: ['hang', 'hang', 1], face: 'neutral', ...a, x: O[0] + a.x, z: O[2] + a.z });
  let vig = .3, flash = 0; const talk = () => Math.floor(t * 7) % 2;
  const limo = (x = 0) => { world.limo.position.set(O[0] + x, 0, O[2] + 6.2); world.limo.rotation.y = Math.PI; };
  world.limo.position.y = -50; world.car.visible = false; world.limoDoor.rotation.y = 0;
  const hobo = (a = {}) => ad({ o: 'hobo', x: -4.7, y: -.3, z: 2.05, face: 'tired', ...a });
  const kidsSide = (face = 'shock') => [[-2.6, 2.9, 'kid1'], [2.4, 2.8, 'kid2'], [3.4, 3.2, 'kid3'], [-3.4, 3.3, 'kid4']].forEach(([x, z, o], i) => ad({ o, x, y: 0, z, face, look: x > 0 ? -1 : 1, blink: bl(i * 13) }));
  const kids = (laughing) => { const pos = [[-1, .85, 'kid1'], [-3, .85, 'kid2'], [3, .85, 'kid3'], [-1, -.95, 'kid4'], [1, -.95, 'guy'], [-3, -.95, 'pw1'], [1, 2.65, 'teen']];
    pos.forEach(([x, z, o], i) => ad({ o, x, y: -.38, z, face: laughing ? 'grin' : 'neutral', talk: laughing ? Math.floor(t * 9 + i) % 2 : 0, pose: laughing ? ['hold', i % 2 ? 'point' : 'shrug', 1] : ['hold', 'hold', 1], look: laughing ? .6 : 0 })); };
  switch (s.act) {
    case 'hook': hobo({ face: f > 40 ? 'grin' : 'tired', prop: f > 40 ? 'sandwich' : null, pose: f > 40 ? ['hang', 'hold', 1] : ['hang', 'hang', 1] }); ad({ o: 'toby', x: -3.4, y: 0, z: 2.6, pose: f > 40 ? ['hang', 'hang', 1] : ['hang', 'point', 1], prop: f > 40 ? null : 'sandwich', face: 'grin', look: -1 }); break;
    case 'limoHook': limo(.4); ad({ o: 'toby', x: -1.7, y: 0, z: 4.5, face: 'shock', pose: ['up', 'up', 1], look: 1 }); ad({ o: 'kid1', x: -.6, y: 0, z: 4.0, face: 'shock', look: 1 }); ad({ o: 'kid2', x: -3.4, y: 0, z: 3.4, face: 'shock', look: 1 }); break;
    case 'intro': ad({ o: 'toby', x: 0, y: 0, z: 2.0, pose: f >= 210 ? ['hang', 'up', 1] : ['hang', 'wave', 1], prop: f >= 210 ? 'sandwich' : null, face: f >= 274 ? 'tired' : 'grin', wave: Math.sin(t * 8) }); break;
    case 'gate': hobo(); { const w = clamp(lt / 2.6); ad({ o: 'toby', x: lerp(2.0, -2.6, w), y: 0, z: 2.9, face: lt > 2.6 ? 'worry' : 'neutral', walk: w < 1 ? t * 7 : 0, moving: w < 1, look: -1 }); } break;
    case 'hungry': hobo({ face: 'tired', blink: lt > .6 ? 1 : 0 }); vig = .5; break;
    case 'give': { const g = f > 492; hobo({ face: g ? 'grin' : 'shock', prop: g ? 'sandwich' : null, pose: g ? ['hang', 'hold', 1] : ['hang', 'hang', 1], look: 1 }); ad({ o: 'toby', x: -3.4, y: 0, z: 2.6, pose: g ? ['hang', 'hang', 1] : ['hang', 'point', 1], prop: g ? null : 'sandwich', face: 'grin', look: -1 }); if (g) for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.3; L.push({ tex: 'spark', x: O[0] - 4.1 + Math.cos(a) * .7, y: 1.3 + Math.sin(a * 1.4) * .3, z: O[2] + 2.4, s: .12, a: .9 }); } break; }
    case 'film': hobo({ face: 'grin', prop: 'sandwich', pose: ['hang', 'hold', 1] }); ad({ o: 'toby', x: -3.4, y: 0, z: 2.6, face: 'grin' }); ad({ o: 'chad', x: 1.6, y: 0, z: 3.0, pose: ['hang', 'temple', 1], prop: 'phone', face: f >= 556 ? 'grin' : 'smug', talk: f >= 556 ? talk() : 0, look: -1 }); break;
    case 'rec': hobo({ face: 'grin', prop: 'sandwich', pose: ['hang', 'hold', 1] }); ad({ o: 'toby', x: -3.4, y: 0, z: 2.6, face: 'neutral', look: 1 }); break;
    case 'laugh': kids(true); ad({ o: 'chad', x: 2.2, y: 0, z: 1.3, pose: ['up', 'temple', 1], prop: 'phone', face: 'grin', talk: talk() }); ad({ o: 'toby', x: 1, y: -.38, z: .85, face: 'worry', look: 0 }); break;
    case 'hungry2': ad({ o: 'toby', x: 1, y: -.38, z: .85, face: 'tired', blink: lt > .7 ? 1 : 0 }); vig = .65; break;
    case 'limo': { const cx = lerp(-45, 0, easeOut(clamp(lt / 2.2))); limo(cx); ad({ o: 'toby', x: 2.7, y: 0, z: 3.5, face: lt > 1.4 ? 'shock' : 'neutral', look: -1 }); [[1.7, 3.4, 'kid2']].forEach(([x, z, o], i) => ad({ o, x, y: 0, z, face: lt > 1.4 ? 'shock' : 'neutral', look: -1 })); for (let i = 0; i < 6; i++) if (lt < 2.2) L.push({ tex: 'dust', x: O[0] + cx + 4.6 + i * .4, y: .3, z: O[2] + 6.4, s: .4 + i * .1, a: .6 - i * .08 }); break; }
    case 'door': limo(); world.limoDoor.rotation.y = 1.2 * easeOut(clamp(lt / .6));  break;
    case 'reveal': limo(); world.limoDoor.rotation.y = 1.2; { const w = clamp(lt / 1.0); ad({ o: 'tycoon', x: -.6, y: 0, z: lerp(5.0, 4.1, w), face: 'grin', walk: w < 1 ? t * 7 : 0, moving: w < 1, pose: ['hang', 'hang', 1] }); } break;
    case 'talk': limo(); world.limoDoor.rotation.y = 1.2; ad({ o: 'tycoon', x: -.2, y: 0, z: 3.8, face: 'talk', talk: talk(), pose: ['hang', 'point', 1], look: -1 }); ad({ o: 'toby', x: -1.7, y: 0, z: 3.4, face: 'shock', look: 1 }); break;
    case 'tower': for (let i = 0; i < 8; i++) { const a = t * 1.2 + i; L.push({ tex: 'spark', x: O[0] - 4 + i * 1.1, y: 6 + Math.sin(a) * 3 + i * .6, z: O[2] - 1.5, s: .35, a: .8 }); } break;
    case 'talk2': case 'smile': limo(); world.limoDoor.rotation.y = 1.2; ad({ o: 'tycoon', x: -.3, y: 0, z: 3.6, face: s.act === 'smile' ? 'smug' : 'talk', talk: s.act === 'smile' ? 0 : talk(), pose: s.act === 'smile' ? ['cross', 'cross', 1] : ['hang', 'hip', 1] }); break;
    case 'mom': ad({ o: 'mom', x: -.3, y: 0, z: -.6, pose: ['temple', 'temple', 1], face: 'grin', blink: 1 }); ad({ o: 'toby', x: .6, y: 0, z: -.4, pose: f >= 1168 ? ['up', 'up', 1] : ['hold', 'hold', 1], face: 'grin' }); for (let i = 0; i < 2; i++) L.push({ tex: 'tear', x: O[0] - .35 + i * .14, y: 1.62 - ((lt * .5 + i * .3) % .4), z: O[2] - .4, s: .07, a: .9 }); if (f >= 1168) for (let i = 0; i < 14; i++) { const r = rng(i * 7); L.push({ tex: 'bill', x: O[0] - 1.4 + r() * 2.6, y: 3.0 - ((t * .8 + r()) % 1) * 3, z: O[2] - 1 + r() * 1.2, s: .22, a: 1, rot: t * 2 + i }); } break;
    case 'ring': ad({ o: 'chad', x: 1.6, y: 0, z: 3.0, pose: ['hang', 'temple', 1], prop: 'phone', face: f > 1250 ? 'worry' : 'shock' }); break;
    case 'dad': ad({ o: 'rich', x: 1.4, y: 0, z: -1.7, pose: ['hang', 'temple', 1], prop: 'phone', face: f > 1290 ? 'shock' : 'neutral', talk: f > 1290 ? 0 : talk() }); break;
    case 'beg': ad({ o: 'rich', x: 1.4, y: 0, z: -1.7, pose: ['up', 'temple', 1], prop: 'phone', face: 'worry', talk: talk() }); for (let i = 0; i < 3; i++) L.push({ tex: 'tear', x: O[0] + 1.15 + i * .25, y: 2.0 - ((lt * .6 + i * .33) % .5), z: O[2] - 1.5, s: .07, a: .9 }); vig = .45; flash = lt < .1 ? .3 : 0; break;
    case 'shelter': ad({ o: 'chadap', x: .3, y: 0, z: -1.4, pose: ['hang', 'hold', 1], prop: 'ladle', face: 'angry' }); ad({ o: 'hobo', x: -.12, y: 0, z: 1.3, face: 'grin', look: 1 }); ad({ o: 'pw1', x: -1.5, y: 0, z: 1.4, face: 'grin', look: 1 }); break;
    case 'karma': limo(); world.limoDoor.rotation.y = 1.2; ad({ o: 'toby', x: -1.1, y: 0, z: 1.9, pose: ['cross', 'cross', 1], face: 'smug', blink: f > 1580 && f < 1590 ? 1 : 0, look: .4 }); ad({ o: 'tycoon', x: -.1, y: 0, z: 1.6, face: 'grin', pose: ['hang', 'up', 1], look: -1 }); break;
    case 'end': ad({ o: 'toby', x: 0, y: 0, z: 2.0, pose: ['hang', 'wave', 1], face: 'grin', wave: Math.sin(t * 8) }); break;
  }
  return { A, L, vig, flash };
}
const F = (w, sz) => `${w} ${sz}px Poppins, "DejaVu Sans", Arial`;
function overlay(s, lt, f, st) { return x => {
  const tag = (txt, y, col = '#ffd23a') => { x.save(); x.font = F(900, 44); x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(txt).width; x.fillStyle = 'rgba(16,10,28,.86)'; x.strokeStyle = '#2b1536'; x.lineWidth = 8; x.beginPath(); x.roundRect(540 - w / 2 - 30, y - 40, w + 60, 80, 24); x.fill(); x.stroke(); x.fillStyle = col; x.fillText(txt, 540, y + 2); x.restore(); };
  if (s.label) { const a = clamp(lt / .25) * clamp(((s.f1 - s.f0) / FPS - lt) / .25); x.save(); x.globalAlpha = a; tag(s.label, 420); x.restore(); }
  const big = (txt, y, col = '#ffd23a', sz = 170, rot = 0) => { x.save(); x.translate(540, y); x.rotate(rot); x.textAlign = 'center'; x.font = F(900, sz); x.lineWidth = sz * .12; x.lineJoin = 'round'; x.strokeStyle = '#2b1536'; x.strokeText(txt, 0, 0); x.fillStyle = col; x.fillText(txt, 0, 0); x.restore(); };
  const pop = k0 => easeOut(clamp((f - k0) / 8)); const fade = (k0, txtFn) => { if (f < k0) return; x.save(); x.globalAlpha = pop(k0); txtFn(); x.restore(); };
  if (s.act === 'intro') { fade(212, () => { tag('MY LUNCH:', 1120); const p = pop(212); x.save(); x.translate(800, 860); x.scale(p * 1.3, p * 1.3); x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#2b1536'; x.fillStyle = '#f2d39a'; x.beginPath(); x.moveTo(-90, 50); x.lineTo(90, 50); x.lineTo(0, -80); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#a8602a'; x.fillRect(-70, 22, 140, 14); x.fillStyle = '#c9833a'; x.beginPath(); x.moveTo(-74, 44); x.lineTo(74, 44); x.lineTo(0, -64); x.closePath(); x.fill(); x.restore(); }); fade(274, () => big('EVERY. DAY.', 1250, '#ffffff', 120, -.05)); }
  if (s.act === 'hungry') fade(436, () => big('GRRR...', 1180, '#ffd23a', 150, -.06));
  if (s.act === 'hungry2') fade(700, () => big('GRRR...', 520, '#ffd23a', 130, .05));
  if (s.act === 'film') fade(558, () => big('LOOK!', 330, '#9cff5a', 180, .06));
  if (s.act === 'rec') { x.save(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; const c = (a, b, dx, dy) => { x.beginPath(); x.moveTo(a, b + dy); x.lineTo(a, b); x.lineTo(a + dx, b); x.stroke(); }; c(90, 330, 120, 120); c(990, 330, -120, 120); c(90, 1590, 120, -120); c(990, 1590, -120, -120);
    if (Math.floor(f / 12) % 2) { x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(140, 500, 22, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.font = F(900, 46); x.fillText('REC  00:0' + Math.min(9, Math.floor(lt + 3)), 180, 516);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.roundRect(120, 1180, 840, 170, 30); x.fill(); x.fillStyle = '#fff'; x.font = F(800, 40); x.fillText('chad_rich_', 160, 1240); x.font = F(700, 38); x.fillText('broke kid feeds broke old man lol', 160, 1300); x.restore(); }
  if (s.act === 'laugh') { const r = rng(3); for (let i = 0; i < 7; i++) { const a = clamp((f - 651 - i * 4) / 6); if (a <= 0) continue; x.save(); x.globalAlpha = a; x.translate(180 + r() * 720, 520 + r() * 600); x.rotate((r() - .5) * .5); x.font = F(900, 70); x.textAlign = 'center'; x.lineWidth = 10; x.strokeStyle = '#2b1536'; x.strokeText('HA HA', 0, 0); x.fillStyle = '#fff'; x.fillText('HA HA', 0, 0); x.restore(); } }
  if (s.act === 'reveal') fade(898, () => big('IN A SUIT?!', 470, '#ffffff', 130, -.04));
  if (s.act === 'tower') fade(988, () => tag('OWNER • BILLIONAIRE', 1150, '#5cff9d'));
  if (s.act === 'mom') { fade(1100, () => tag('RENT: PAID FOREVER', 520, '#5cff9d')); fade(1170, () => tag('COLLEGE: PAID', 620, '#5cff9d')); }
  if (s.act === 'ring') { if (f < 1262) { x.save(); x.globalAlpha = .6 + .4 * Math.sin(f); big('RING! RING!', 460, '#ffffff', 120, Math.sin(f * .8) * .05); x.restore(); } fade(1250, () => tag('IT WAS HIS DAD...', 560)); }
  if (s.act === 'dad') { fade(1268, () => tag("CHAD'S DAD", 420)); fade(1300, () => tag('WORKS AT STERLING TECH', 520, '#ff7a6a')); }
  if (s.act === 'beg') fade(1352, () => big('PLEASE!', 460, '#ff6a5a', 170, -.05));
  if (s.act === 'shelter') fade(1514, () => tag('EVERY. SATURDAY.', 420));
  if (s.act === 'karma') fade(1548, () => big('KARMA?', 1250, '#ffd23a', 140, -.05));
  if (s.act === 'end') { const a = clamp(lt / .4); x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.font = F(900, 110); x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#2b1536'; x.strokeText('FOLLOW TOBY', 540, 560); x.fillStyle = '#ffd23a'; x.fillText('FOLLOW TOBY', 540, 560); x.font = F(900, 52); x.lineWidth = 10; x.strokeText('FOR MORE STORIES', 540, 650); x.fillStyle = '#fff'; x.fillText('FOR MORE STORIES', 540, 650); x.restore(); }
  const since = f - s.f0; if (since < 3 && s.f0 > 0) { x.fillStyle = `rgba(255,255,255,${.35 * (1 - since / 3)})`; x.fillRect(0, 0, 1080, 1920); }
}; }
window.renderFrame = f => {
  let si = 0; for (let i = 0; i < SH.length; i++) if (f >= SH[i].f0) si = i; const s = SH[si]; const lt = (f - s.f0) / FPS, dur = (s.f1 - s.f0) / FPS; const k = sstep(clamp(lt / dur) * .9 + .05);
  const st = act(s, f, lt, k); const O = S[s.set];
  const pos = add3(O, V(s.c0, s.c1, k)), look = add3(O, V(s.c0.slice(3), s.c1.slice(3), k));
  const sh = s.act === 'beg' || s.act === 'limoHook' ? .02 : .006; cam.position.set(pos[0] + Math.sin(f * .9) * sh, pos[1] + Math.cos(f * .7) * sh, pos[2]); cam.fov = lerp(s.c0[6], s.c1[6], k); cam.near = .05; cam.far = 2000; cam.updateProjectionMatrix(); cam.lookAt(...look); cam.updateMatrixWorld(); sky.position.copy(cam.position);
  applyLight(s.light, null, 0, add3(O, [0, 1, 0]), (s.set === 'school' || s.set === 'tower') ? 16 : 8);
  cards.forEach((cd, i) => { const a = st.A[i]; if (!a) { cd.hide(); return; } drawChar(cd.ctx, a); cd.t.needsUpdate = true; cd.m.visible = true; cd.blob.visible = Math.abs(a.y) < .01; cd.m.position.set(a.x, a.y, a.z); cd.m.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z), 0); cd.blob.position.set(a.x, .02, a.z); });
  drawFx(st.L); renderer.render(scene, cam);
  return present(st.flash, st.vig, overlay(s, lt, f, st));
};
window.TOTAL = TOTAL; window.ready = true;
