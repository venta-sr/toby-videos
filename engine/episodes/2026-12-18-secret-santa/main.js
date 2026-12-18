import { THREE, scene, cam, renderer, applyLight, sky, Card, drawFx, present, lerp, clamp, sstep, easeOut, rng, FX } from './engine.js';
import { world, SETS } from './world.js';
import { drawChar } from './chars.js';
import { PH, TOTAL } from './ph.js';
const FPS = 30, S = SETS;
const tex = fn => { const c = document.createElement('canvas'); c.width = c.height = 128; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
FX.tear = tex(x => { x.fillStyle = '#7fd2ff'; x.strokeStyle = '#2b1536'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 20); x.quadraticCurveTo(96, 70, 80, 96); x.quadraticCurveTo(64, 112, 48, 96); x.quadraticCurveTo(32, 70, 64, 20); x.fill(); x.stroke(); });
FX.chip = tex(x => { x.fillStyle = '#d9a35a'; x.strokeStyle = '#2b1536'; x.lineWidth = 5; x.beginPath(); x.moveTo(30, 60); x.lineTo(90, 40); x.lineTo(100, 70); x.lineTo(40, 90); x.closePath(); x.fill(); x.stroke(); });
FX.paper = tex(x => { x.fillStyle = '#e8413a'; x.strokeStyle = '#2b1536'; x.lineWidth = 6; x.beginPath(); x.moveTo(20, 40); x.lineTo(100, 20); x.lineTo(110, 90); x.lineTo(30, 105); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffd23a'; x.fillRect(55, 25, 14, 80); });
world.setBoard('MERRY CHRISTMAS!', 'Secret Santa today   $10 limit');
const cards = Array.from({ length: 10 }, () => new Card(2.25));
const SH = []; const D = (f0, set, light, c0, c1, o = {}) => SH.push({ f0, set, light, c0, c1, ...o });
const close = (x, y, z, dx = .25, d = 2.6, fov = 30) => [[x + dx, y + .12, z + d * 1.2, x, y + .14, z, fov], [x + dx * .8, y + .12, z + d * 1.1, x, y + .14, z, fov - 2]];
// Toby sits at (1, .85), Chad stands at (2.2, 1.3) in the classroom
D(0, 'cls', 'room', [1.6, 1.75, 5.6, 1.6, 1.35, 1.0, 40], [1.6, 1.7, 5.1, 1.6, 1.35, 1.0, 38], { act: 'hook' });
D(95, 'cls', 'room', ...close(2.2, 1.72, 1.3, -.2), { act: 'hookCry', label: 'THEN THIS HAPPENED...' });
D(166, 'cls', 'room', [0, 1.6, 6.6, 0, 1.15, 1.2, 40], [0, 1.55, 5.8, 0, 1.1, 1.2, 40], { act: 'intro', label: 'THIS IS ME, TOBY' });
D(222, 'cls', 'room', [0, 2.6, 6.6, 0, 1.0, .2, 46], [0, 2.4, 5.8, 0, 1.0, .2, 46], { act: 'class' });
D(311, 'cls', 'room', [3.4, 1.6, 4.2, 1.6, 1.2, 1.0, 40], [3.2, 1.6, 3.8, 1.6, 1.2, 1.0, 38], { act: 'throw' });
D(368, 'cls', 'room', ...close(2.2, 1.72, 1.3, -.25), { act: 'merry' });
D(424, 'cls', 'room', ...close(1, 1.42, .85, .2, 2.4), { act: 'brush' });
D(488, 'cls', 'room', [.7, 2.6, 6.6, .7, 1.0, .4, 46], [.7, 2.4, 5.9, .7, 1.0, .4, 46], { act: 'laugh' });
D(548, 'cls', 'room', ...close(1, 1.42, .85, .3, 2.4), { act: 'pulled' });
D(604, 'cls', 'room', ...close(2.2, 1.72, 1.3, -.3), { act: 'secret', label: 'HIS SECRET...' });
D(663, 'inside', 'warm', [.7, 1.3, 3.6, .7, 1.05, -.7, 40], [.7, 1.3, 3.2, .7, 1.05, -.7, 38], { act: 'flash', label: 'YEARS AGO' });
D(743, 'inside', 'sad', ...close(.9, 1.38, -.5, .2, 2.0), { act: 'alone' });
D(800, 'inside', 'sad', [-.1, 1.5, 3.0, -.1, 1.2, -.9, 38], [-.1, 1.45, 2.6, -.1, 1.2, -.9, 36], { act: 'carve', label: '2 WEEKS. EVERY NIGHT.' });
D(908, 'inside', 'warm', ...close(-.45, 1.42, -.9, .2, 2.4), { act: 'done' });
D(960, 'cls', 'room', [3.3, 1.6, 3.9, 2.2, 1.35, 1.2, 36], [3.1, 1.6, 3.5, 2.2, 1.35, 1.2, 34], { act: 'rip' });
D(1006, 'cls', 'room', [0, 2.4, 6.4, 0, 1.0, .2, 44], [0, 2.3, 5.9, 0, 1.0, .2, 44], { act: 'quiet' });
D(1057, 'cls', 'room', ...close(2.2, 1.72, 1.3, -.2, 2.4), { act: 'shake' });
D(1137, 'cls', 'sad', ...close(2.2, 1.72, 1.3, .25, 2.4), { act: 'cry' });
D(1229, 'cls', 'room', [1.3, 2.2, 5.8, 1.5, 1.05, .6, 44], [1.3, 2.1, 5.2, 1.5, 1.05, .6, 44], { act: 'stare' });
D(1272, 'cls', 'morning', [1.2, 1.6, 4.3, 1, 1.5, .85, 38], [1.15, 1.6, 3.9, 1, 1.5, .85, 36], { act: 'bag', label: 'NEXT MORNING' });
D(1355, 'cls', 'morning', ...close(1, 1.42, .85, .2, 2.4), { act: 'note' });
D(1419, 'cls', 'golden', [0, 1.6, 5.0, 0, 1.6, 2.0, 40], [0, 1.6, 4.5, 0, 1.6, 2.0, 40], { act: 'end' });
SH.forEach((s, i) => s.f1 = i + 1 < SH.length ? SH[i + 1].f0 : TOTAL);
const V = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function act(s, f, lt, k) {
  const A = [], L = []; const t = f / FPS; const bl = sd => ((f + sd) % 97) < 3 ? 1 : 0; const O = S[s.set];
  const ad = a => A.push({ seed: A.length * 1.7, blink: bl(A.length * 37), t, pose: ['hang', 'hang', 1], face: 'neutral', ...a, x: O[0] + a.x, z: O[2] + a.z });
  let vig = .3, flash = 0; const talk = () => Math.floor(t * 7) % 2;
  const T_ = a => ad({ o: 'toby', x: 1, y: -.38, z: .85, ...a });
  const C_ = a => ad({ o: 'chad', x: 2.2, y: 0, z: 1.3, ...a });
  const tears = (x, y, z) => { for (let i = 0; i < 3; i++) L.push({ tex: 'tear', x: O[0] + x + (i - 1) * .14, y: y - ((lt * .55 + i * .3) % .45), z: O[2] + z, s: .07, a: .9 }); };
  const kids = (mode) => { const pos = [[-1, .85, 'kid1'], [-3, .85, 'kid2'], [3, .85, 'kid3'], [-1, -.95, 'kid4'], [1, -.95, 'guy'], [-3, -.95, 'pw1'], [3, -.95, 'teen']];
    pos.forEach(([x, z, o], i) => ad({ o, x, y: -.38, z, face: mode === 'laugh' ? 'grin' : mode === 'shock' ? 'shock' : 'neutral', talk: mode === 'laugh' ? Math.floor(t * 9 + i) % 2 : 0, pose: mode === 'laugh' ? ['hold', i % 2 ? 'point' : 'shrug', 1] : ['hold', 'hold', 1], look: x < 2 ? .7 : -.7 })); };
  switch (s.act) {
    case 'hook': T_({ face: 'shock', pose: ['hold', 'hold', 1], prop: 'gift', look: 1 }); C_({ face: 'smug', pose: ['hip', 'point', 1], look: -1 }); break;
    case 'hookCry': C_({ face: 'worry', pose: ['hold', 'hold', 1], prop: 'gift' }); tears(0, 1.75, .05); vig = .45; break;
    case 'intro': ad({ o: 'toby', x: 0, y: 0, z: 2.0, pose: ['hang', 'wave', 1], face: 'grin', wave: Math.sin(t * 8) }); break;
    case 'class': kids('calm'); T_({ face: 'grin', prop: 'gift', pose: ['hold', 'hold', 1] }); C_({ face: 'smug', pose: ['hip', 'hip', 1] }); break;
    case 'throw': { const hit = f >= 338; T_({ face: hit ? 'shock' : 'neutral', look: 1, rotZ: hit && lt < 1.4 ? Math.sin(t * 30) * .06 : 0 }); C_({ face: 'grin', pose: hit ? ['hang', 'point', 1] : ['hang', 'up', 1], prop: hit ? null : 'gift', look: -1 });
      if (!hit) { const p = clamp((f - 322) / 16); if (f >= 322) L.push({ tex: 'pop', x: O[0] + lerp(2.0, 1.05, p), y: lerp(1.9, 1.25, p) + Math.sin(p * 3.14) * .3, z: O[2] + lerp(1.3, .9, p), s: .22, a: .0 }); }
      flash = f >= 338 && f < 341 ? .5 : 0; break; }
    case 'merry': C_({ face: 'grin', pose: ['up', 'point', 1], talk: talk() }); break;
    case 'brush': T_({ face: 'worry', pose: ['hold', 'hold', 1] }); vig = .45; break;
    case 'laugh': kids('laugh'); C_({ face: 'grin', pose: ['up', 'point', 1], talk: talk() }); T_({ face: 'worry', look: 0 }); break;
    case 'pulled': T_({ face: lt > .7 ? 'smug' : 'neutral', pose: ['hold', 'hold', 1], look: 1 }); break;
    case 'secret': C_({ face: 'neutral', pose: ['cross', 'cross', 1], look: -.4 }); vig = .5; break;
    case 'flash': ad({ o: 'old', x: .3, y: -.38, z: -.9, face: 'grin', pose: ['hold', 'hold', 1], prop: 'gift', look: 1 }); ad({ o: 'chad', x: 1.1, y: 0, z: -.5, sc: .72, face: 'grin', pose: ['up', 'up', 1], look: -1 }); for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.5; L.push({ tex: 'spark', x: O[0] + .7 + Math.cos(a) * .5, y: 1.1 + Math.sin(a * 1.3) * .25, z: O[2] - .5, s: .1, a: .9 }); } vig = .55; break;
    case 'alone': ad({ o: 'chad', x: .9, y: 0, z: -.5, sc: .72, face: 'worry', pose: ['hold', 'hold', 1] }); tears(.88, 1.27, -.45); vig = .7; break;
    case 'carve': world.inWinMat.map = world.inWinNight; world.candleLight.intensity = 3; L.push({ tex: 'flame', x: O[0] + .2, y: 1.2 + Math.sin(t * 20) * .01, z: O[2] - .2, s: .16, sy: 1.5, a: 1 });
      T_({ x: -.45, z: -.9, face: lt > 2.5 ? 'tired' : 'neutral', pose: ['hold', 'hold', 1], blink: lt > 2.5 && (f % 40) < 8 ? 1 : 0 });
      if (Math.floor(t * 6) % 2) for (let i = 0; i < 3; i++) { const r = rng(f + i); L.push({ tex: 'chip', x: O[0] - .55 + r() * .3, y: 1.05 + r() * .3, z: O[2] - .4, s: .06, a: 1, rot: r() * 6 }); } vig = .6; break;
    case 'done': world.inWinMat.map = world.inWinNight; T_({ x: -.45, z: -.9, face: 'grin', pose: ['up', 'up', 1] }); for (let i = 0; i < 6; i++) { const a = t * 2.5 + i; L.push({ tex: 'spark', x: O[0] + .2 + Math.cos(a) * .55, y: 1.55 + Math.sin(a * 1.2) * .3, z: O[2] - .6, s: .1, a: .9 }); } break;
    case 'rip': { C_({ face: lt > 1 ? 'shock' : 'smug', pose: ['hold', 'hold', 1], prop: lt < 1 ? 'gift' : null }); T_({ face: 'neutral', look: 1 }); if (lt > .7 && lt < 1.8) for (let i = 0; i < 6; i++) { const r = rng(i * 11); const p = (lt - .7) / 1.1; L.push({ tex: 'paper', x: O[0] + 2.2 + (r() - .5) * 1.6 * p, y: 1.4 + r() * .6 * p - p * p * .6, z: O[2] + 1.5, s: .12, a: 1 - p, rot: t * 4 + i }); } break; }
    case 'quiet': kids('shock'); C_({ face: 'shock', pose: ['hold', 'hold', 1] }); T_({ face: 'neutral', look: 1 }); break;
    case 'shake': C_({ face: f >= 1102 ? 'worry' : 'shock', pose: ['hold', 'hold', 1], rotZ: Math.sin(t * 40) * .02, talk: f >= 1102 && f < 1131 ? talk() : 0 }); vig = .45; break;
    case 'cry': C_({ face: 'worry', pose: ['temple', 'hold', 1] }); tears(0, 1.75, .05); vig = .55; break;
    case 'stare': kids('shock'); C_({ face: 'worry', pose: ['temple', 'hold', 1] }); T_({ face: 'grin', look: 1 }); tears(2.2, 1.75, 1.35); break;
    case 'bag': T_({ face: lt > .8 ? 'shock' : 'neutral', pose: lt > .8 ? ['up', 'up', 1] : ['hang', 'hang', 1] }); break;
    case 'note': T_({ face: 'grin', pose: ['hold', 'hold', 1], prop: 'envelope' }); for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.3; L.push({ tex: 'heart', x: O[0] + 1 + Math.cos(a) * .6, y: 1.35 + Math.sin(a * 1.4) * .3, z: O[2] + .9, s: .1, a: .9 }); } break;
    case 'end': ad({ o: 'toby', x: 0, y: 0, z: 2.0, pose: ['hang', 'wave', 1], face: 'grin', wave: Math.sin(t * 8) }); break;
  }
  return { A, L, vig, flash };
}
const F = (w, sz) => `${w} ${sz}px Poppins, "DejaVu Sans", Arial`;
function brush(x, cx, cy, sc, rot) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2b1536';
  x.fillStyle = '#7fc8ff'; x.beginPath(); x.roundRect(-220, -22, 330, 44, 22); x.fill(); x.stroke(); x.fillStyle = '#f2f2f2'; x.beginPath(); x.roundRect(110, -30, 120, 60, 10); x.fill(); x.stroke();
  x.strokeStyle = '#a8a088'; x.lineWidth = 8; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(122 + i * 12, -30); x.lineTo(118 + i * 12 + (i % 2 ? 10 : -8), -78 + (i % 3) * 8); x.stroke(); }
  x.fillStyle = '#9ac05a'; x.globalAlpha = .8; x.beginPath(); x.arc(170, -60, 16, 0, 7); x.fill(); x.restore(); }
function woodCar(x, cx, cy, sc) { x.save(); x.translate(cx, cy); x.scale(sc, sc); x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2b1536';
  x.fillStyle = '#c98a48'; x.beginPath(); x.moveTo(-200, 40); x.lineTo(-200, -20); x.lineTo(-90, -30); x.lineTo(-40, -100); x.lineTo(80, -100); x.lineTo(130, -30); x.lineTo(200, -20); x.lineTo(200, 40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#e8b878'; x.beginPath(); x.moveTo(-30, -85); x.lineTo(20, -85); x.lineTo(20, -35); x.lineTo(-70, -35); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, -85); x.lineTo(75, -85); x.lineTo(110, -35); x.lineTo(40, -35); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(43,21,54,.35)'; x.lineWidth = 4; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-180 + i * 70, 0); x.quadraticCurveTo(-150 + i * 70, 20, -120 + i * 70, 5); x.stroke(); }
  x.strokeStyle = '#2b1536'; x.lineWidth = 10; for (const wx of [-110, 110]) { x.fillStyle = '#8a5a2a'; x.beginPath(); x.arc(wx, 45, 45, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#d9a35a'; x.beginPath(); x.arc(wx, 45, 16, 0, 7); x.fill(); x.stroke(); } x.restore(); }
function backpack(x, cx, cy, sc) { x.save(); x.translate(cx, cy); x.scale(sc, sc); x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2b1536';
  x.fillStyle = '#3a7bd5'; x.beginPath(); x.roundRect(-130, -150, 260, 300, 60); x.fill(); x.stroke(); x.fillStyle = '#2f62b0'; x.beginPath(); x.roundRect(-95, 10, 190, 120, 30); x.fill(); x.stroke();
  x.beginPath(); x.arc(0, -150, 50, Math.PI, 0); x.stroke(); x.fillStyle = '#ffd23a'; x.fillRect(-12, 40, 24, 30); x.strokeRect(-12, 40, 24, 30);
  x.fillStyle = '#fff'; x.save(); x.rotate(.12); x.beginPath(); x.roundRect(40, -120, 150, 100, 10); x.fill(); x.stroke(); x.fillStyle = '#2b1536'; x.font = F(900, 30); x.fillText('Sorry,', 60, -80); x.fillText('Toby.', 60, -45); x.restore(); x.restore(); }
function overlay(s, lt, f) { return x => {
  const tag = (txt, y, col = '#ffd23a') => { x.save(); x.font = F(900, 44); x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(txt).width; x.fillStyle = 'rgba(16,10,28,.86)'; x.strokeStyle = '#2b1536'; x.lineWidth = 8; x.beginPath(); x.roundRect(540 - w / 2 - 30, y - 40, w + 60, 80, 24); x.fill(); x.stroke(); x.fillStyle = col; x.fillText(txt, 540, y + 2); x.restore(); };
  if (s.label) { const a = clamp(lt / .25) * clamp(((s.f1 - s.f0) / FPS - lt) / .25); x.save(); x.globalAlpha = a; tag(s.label, 420); x.restore(); }
  const big = (txt, y, col = '#ffd23a', sz = 170, rot = 0) => { x.save(); x.translate(540, y); x.rotate(rot); x.textAlign = 'center'; x.font = F(900, sz); x.lineWidth = sz * .12; x.lineJoin = 'round'; x.strokeStyle = '#2b1536'; x.strokeText(txt, 0, 0); x.fillStyle = col; x.fillText(txt, 0, 0); x.restore(); };
  const pop = k0 => easeOut(clamp((f - k0) / 8)); const fade = (k0, fn) => { if (f < k0) return; x.save(); x.globalAlpha = pop(k0); fn(); x.restore(); };
  if (s.act === 'hook') fade(20, () => { brush(x, 540, 400, .75 * pop(20), -.15); big('USED?!', 560, '#ff6a5a', 130, -.05); });
  if (s.act === 'class') fade(265, () => tag('SECRET SANTA • $10 LIMIT', 520, '#5cff9d'));
  if (s.act === 'throw' && f >= 338) fade(338, () => big('BONK!', 470, '#ffffff', 170, -.08));
  if (s.act === 'merry') fade(372, () => big('BROKE BOY!', 470, '#ff6a5a', 130, .05));
  if (s.act === 'brush') fade(440, () => { brush(x, 540, 430, .85 * pop(440), -.1); if (f > 455) big('...USED', 620, '#ffffff', 110, .04); });
  if (s.act === 'laugh') { const r = rng(3); for (let i = 0; i < 7; i++) { const a = clamp((f - 488 - i * 4) / 6); if (a <= 0) continue; x.save(); x.globalAlpha = a; x.translate(180 + r() * 720, 520 + r() * 600); x.rotate((r() - .5) * .5); x.font = F(900, 70); x.textAlign = 'center'; x.lineWidth = 10; x.strokeStyle = '#2b1536'; x.strokeText('HA HA', 0, 0); x.fillStyle = '#fff'; x.fillText('HA HA', 0, 0); x.restore(); } }
  if (s.act === 'pulled') fade(560, () => { x.save(); x.translate(540, 460); x.rotate(-.06); x.fillStyle = '#fff8e0'; x.strokeStyle = '#2b1536'; x.lineWidth = 10; x.beginPath(); x.roundRect(-220, -90, 440, 180, 16); x.fill(); x.stroke(); x.fillStyle = '#2b1536'; x.font = F(900, 80); x.textAlign = 'center'; x.fillText('CHAD', 0, 30); x.restore(); });
  if (s.act === 'flash') { x.fillStyle = 'rgba(255,200,120,.18)'; x.fillRect(0, 0, 1080, 1920); fade(690, () => woodCar(x, 540, 480, 1.0 * pop(690))); }
  if (s.act === 'alone') fade(746, () => tag('BEFORE HE PASSED AWAY', 520, '#ffffff'));
  if (s.act === 'carve') { const n = Math.min(14, 1 + Math.floor((f - 800) / 7)); fade(810, () => big('NIGHT ' + n, 560, '#ffd23a', 120, -.04)); }
  if (s.act === 'done') fade(912, () => woodCar(x, 540, 470, 1.15 * pop(912)));
  if (s.act === 'rip' && lt > 1.1) fade(993, () => woodCar(x, 540, 470, 1.0));
  if (s.act === 'quiet') fade(1010, () => big('...', 560, '#ffffff', 200));
  if (s.act === 'shake' && f >= 1102) fade(1104, () => big('HOW DID YOU KNOW?', 470, '#ffffff', 84, -.03));
  if (s.act === 'cry') fade(1150, () => tag('THE TOUGHEST KID IN SCHOOL', 520, '#ff7a6a'));
  if (s.act === 'bag') fade(1300, () => backpack(x, 540, 500, 1.3 * pop(1300)));
  if (s.act === 'note') fade(1360, () => big('SORRY, TOBY.', 470, '#ffd23a', 130, -.04));
  if (s.act === 'end') { const a = clamp(lt / .4); x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.font = F(900, 110); x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#2b1536'; x.strokeText('FOLLOW TOBY', 540, 400); x.fillStyle = '#ffd23a'; x.fillText('FOLLOW TOBY', 540, 400); x.font = F(900, 52); x.lineWidth = 10; x.strokeText('FOR MORE STORIES', 540, 480); x.fillStyle = '#fff'; x.fillText('FOR MORE STORIES', 540, 480); x.restore(); }
  const since = f - s.f0; if (since < 3 && s.f0 > 0) { x.fillStyle = `rgba(255,255,255,${.35 * (1 - since / 3)})`; x.fillRect(0, 0, 1080, 1920); }
}; }
window.renderFrame = f => {
  let si = 0; for (let i = 0; i < SH.length; i++) if (f >= SH[i].f0) si = i; const s = SH[si]; const lt = (f - s.f0) / FPS, dur = (s.f1 - s.f0) / FPS; const k = sstep(clamp(lt / dur) * .9 + .05);
  world.limo.position.y = -80; world.car.visible = false; world.limoDoor.rotation.y = 0;
  if (world.notice) world.notice.visible = false; if (world.soup) world.soup.visible = false; if (world.bank) world.bank.visible = false; if (world.star) world.star.visible = true;
  if (world.candleLight) world.candleLight.intensity = 0; if (world.inWinMat) world.inWinMat.map = world.inWinDay;
  if (world.crash) world.crash.position.y = -80; if (world.pikeCar) world.pikeCar.position.y = -80;
  const st = act(s, f, lt, k); const O = S[s.set];
  const pos = add3(O, V(s.c0, s.c1, k)), look = add3(O, V(s.c0.slice(3), s.c1.slice(3), k));
  const sh = s.act === 'throw' && f >= 338 && f < 350 ? .03 : .006; cam.position.set(pos[0] + Math.sin(f * .9) * sh, pos[1] + Math.cos(f * .7) * sh, pos[2]); cam.fov = lerp(s.c0[6], s.c1[6], k); cam.near = .05; cam.far = 2000; cam.updateProjectionMatrix(); cam.lookAt(...look); cam.updateMatrixWorld(); sky.position.copy(cam.position);
  applyLight(s.light, null, 0, add3(O, [0, 1, 0]), 8);
  cards.forEach((cd, i) => { const a = st.A[i]; if (!a) { cd.hide(); return; } drawChar(cd.ctx, a); cd.t.needsUpdate = true; cd.m.visible = true; cd.blob.visible = Math.abs(a.y) < .01; cd.m.position.set(a.x, a.y, a.z); cd.m.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z), 0); cd.blob.position.set(a.x, .02, a.z); });
  drawFx(st.L); renderer.render(scene, cam);
  return present(st.flash, st.vig, overlay(s, lt, f));
};
window.TOTAL = TOTAL; window.ready = true;
