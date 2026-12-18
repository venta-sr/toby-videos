const OL = '#2b1536', OUT = 13;
export const OUTFITS = {
  foreman: { skin: '#f1b88a', shirt: '#d9a441', pants: '#3d5a8a', hat: 'hard', hatC: '#ffd23a', boots: '#4a2e1c', mustache: true, bib: true },
  eng: { skin: '#e8a87c', shirt: '#7fb7e6', pants: '#33445c', hat: 'hard', hatC: '#f5f5f0', glasses: true, boots: '#2b1f2e', tie: true },
  wrk1: { skin: '#c98b5e', shirt: '#f08a2b', pants: '#46506a', hat: 'hard', hatC: '#ff8a1f', vest: true, boots: '#3a2a1c' },
  wrk2: { skin: '#f4c9a0', shirt: '#6bb26a', pants: '#5a4a3a', hat: 'hard', hatC: '#ffb900', vest: true, boots: '#3a2a1c' },
  baker: { skin: '#f1b88a', shirt: '#ffffff', pants: '#4a5568', hat: 'chef', hatC: '#ffffff', apron: true, boots: '#2b1f2e' },
  guy: { skin: '#f1c29a', shirt: '#e0483e', pants: '#3b5b9a', hat: 'cap', hatC: '#2f6fd6', boots: '#f2f2f2' },
  wood: { skin: '#f1c29a', shirt: '#3f8f5a', pants: '#3b5b9a', hat: 'cap', hatC: '#e0483e', glasses: true, apron: true, boots: '#4a2e1c' },
  capt: { skin: '#f1c29a', shirt: '#ffffff', pants: '#1c2340', hat: 'pcap', hatC: '#1c2340', tie: true, mustache: true, boots: '#1c1c22' },
  copi: { skin: '#e8b48a', shirt: '#ffffff', pants: '#1c2340', hat: 'pcap', hatC: '#1c2340', tie: true, boots: '#1c1c22' },
  stew: { skin: '#f1c29a', shirt: '#2f3f6a', pants: '#2a2f45', hat: 'hair', hair: '#6b4226', tie: true, boots: '#1c1c22' },
  stew2: { skin: '#e9b890', shirt: '#2f3f6a', pants: '#2a2f45', hat: 'long', hair: '#3a2a1e', boots: '#1c1c22', skirt: '#2a2f45' },
  jul: { skin: '#f6d0b0', shirt: '#7fb7e6', pants: '#f6d0b0', hat: 'long', hair: '#e8c060', boots: '#f4f4f0', skirt: '#5a8fd6' },
  yama: { skin: '#f0c49a', shirt: '#ece4cc', pants: '#4a4a3a', hat: 'hair', hair: '#1c1c22', boots: '#2b1f1a' },
  boss: { skin: '#eab88e', shirt: '#3a3f4a', pants: '#2e323a', hat: 'hair', hair: '#2a2a2a', glasses: true, tie: true, mustache: true, boots: '#1c1c22' },
  elder: { skin: '#e9b48a', shirt: '#3a4f6a', pants: '#2e323a', hat: 'hair', hair: '#e8e8e8', glasses: true, boots: '#1c1c22' },
  teen: { skin: '#f1c29a', shirt: '#e8b23a', pants: '#b9a27a', hat: 'hair', hair: '#5a3a1e', boots: '#4a2e1c' },
  fb: { skin: '#f1c29a', shirt: '#2f6fd6', pants: '#f4f4f0', hat: 'helmet', hatC: '#2f6fd6', boots: '#1c1c22', num: '1' },
  big: { skin: '#b9784a', shirt: '#2f6fd6', pants: '#f4f4f0', hat: 'helmet', hatC: '#2f6fd6', boots: '#1c1c22', num: '1' },
  sci: { skin: '#f0bf96', shirt: '#f4f4f0', pants: '#4a5568', hat: 'hair', hair: '#6b4226', glasses: true, tie: true, boots: '#2b1f2e' },
  hobo: { skin: '#e9b48a', shirt: '#8a6a48', pants: '#5a5a58', hat: 'beanie', hatC: '#6a7a5a', hair: '#e8e8e8', beard: true, boots: '#3a2a1c' },
  tycoon: { skin: '#e9b48a', shirt: '#24305a', pants: '#24305a', hat: 'hair', hair: '#f2f2f2', beard: true, tie: true, boots: '#0e0e12' },
  chadap: { skin: '#f8d6b8', shirt: '#2fa8e0', pants: '#efe6d2', hat: 'hair', hair: '#f2cf5a', boots: '#f4f4f0', apron: true },
  tobyelf: { skin: '#f3c49c', shirt: '#2f9a4a', pants: '#c8202a', hat: 'elf', hatC: '#2f9a4a', hair: '#7a4520', boots: '#c8202a' },
  chadw: { skin: '#f8d6b8', shirt: '#1c4a8a', pants: '#2a2f45', hat: 'hair', hair: '#f2cf5a', boots: '#4a2e1c' },
  pike: { skin: '#e9b48a', shirt: '#4a4a52', pants: '#2a2a32', hat: 'hair', hair: '#5a5a5a', glasses: true, mustache: true, tie: true, boots: '#1c1c22' },
  brock: { skin: '#f1c29a', shirt: '#2f5fb8', pants: '#2a2f45', hat: 'hair', hair: '#3a2a1e', glasses: true, tie: true, boots: '#1c1c22' },
  santa: { skin: '#f1c29a', shirt: '#d8283a', pants: '#d8283a', hat: 'santa', hatC: '#d8283a', hair: '#f3f3f3', beard: true, boots: '#1c1c22' },
  lily: { skin: '#f6d0b0', shirt: '#ff8ab8', pants: '#f6d0b0', hat: 'long', hair: '#e8c060', boots: '#ffffff', skirt: '#ff8ab8' },
  nanny: { skin: '#d8a07a', shirt: '#3a4a7a', pants: '#2a2f45', hat: 'long', hair: '#1c1c22', skirt: '#2a2f45', boots: '#1c1c22' },
  reporter: { skin: '#f1c29a', shirt: '#c8202a', pants: '#1c1c24', hat: 'long', hair: '#8a4a2a', skirt: '#1c1c24', boots: '#1c1c22' },
  momw: { skin: '#f3c49c', shirt: '#7a4a8a', pants: '#3a3f5a', hat: 'long', hair: '#7a4520', boots: '#2b1f2e', skirt: '#3a3f5a' },
  toby: { skin: '#f3c49c', shirt: '#ff7a1a', pants: '#2a3a5a', hat: 'bcap', hatC: '#e0483e', hatC2: '#a8281f', hair: '#7a4520', boots: '#f4f4f0' },
  chad: { skin: '#f8d6b8', shirt: '#2fa8e0', pants: '#efe6d2', hat: 'hair', hair: '#f2cf5a', boots: '#f4f4f0' },
  mom: { skin: '#f3c49c', shirt: '#b8588a', pants: '#3a3f5a', hat: 'long', hair: '#7a4520', boots: '#2b1f2e', skirt: '#3a3f5a' },
  rich: { skin: '#f1c29a', shirt: '#1c1c24', pants: '#1c1c24', hat: 'hair', hair: '#b8b8b8', glasses: true, tie: true, boots: '#0e0e12' },
  shopk: { skin: '#e9b48a', shirt: '#7aa04a', pants: '#4a4a3a', hat: 'long', hair: '#e8e8e8', glasses: true, boots: '#2b1f1a', skirt: '#6a4a3a', apron: true },
  kid1: { skin: '#c98b5e', shirt: '#3fa05a', pants: '#2a3a5a', hat: 'hair', hair: '#1c1c22', boots: '#f4f4f0' },
  kid2: { skin: '#f6d0b0', shirt: '#e8b23a', pants: '#2a2f45', hat: 'long', hair: '#e8c060', boots: '#f4f4f0', skirt: '#5a8fd6' },
  kid3: { skin: '#8a5a3a', shirt: '#e0483e', pants: '#3b3b4a', hat: 'hair', hair: '#1c1c22', boots: '#f4f4f0' },
  kid4: { skin: '#f1c29a', shirt: '#8a5ad0', pants: '#2a3a5a', hat: 'long', hair: '#3a2a1e', boots: '#f4f4f0', skirt: '#2a3a5a' },
  andreas: { skin: '#e8b48a', shirt: '#9cc8ec', pants: '#1c2340', hat: 'hair', hair: '#2a1a12', tie: true, boots: '#1c1c22' },
  fpil: { skin: '#f1c29a', shirt: '#5a6a4a', pants: '#5a6a4a', hat: 'helmet', hatC: '#e8e8e0', boots: '#1c1c22' },
  pw1: { skin: '#f6d0b0', shirt: '#e0483e', pants: '#2a2f45', hat: 'long', hair: '#6b4226', boots: '#1c1c22', skirt: '#2a2f45' },
  pw2: { skin: '#d8a07a', shirt: '#3fa05a', pants: '#3b3b4a', hat: 'hair', hair: '#1c1c22', boots: '#1c1c22' },
  old: { skin: '#e9b48a', shirt: '#b8a47a', pants: '#5a4a3a', hat: 'hard', hatC: '#f5f5f0', hair: '#f3f3f3', beard: true, glasses: true, boots: '#3a2a1c', bib: true },
};
// arm poses: [Ex,Ey,Hx,Hy] left then right ; front=true draws arms over the head
const P = {
  hang: { L: [190, 520, 195, 625], R: [410, 520, 405, 625] },
  hip: { L: [150, 500, 218, 575], R: [450, 500, 382, 575] },
  up: { L: [160, 330, 140, 205], R: [440, 330, 460, 205] },
  point: { L: [190, 520, 195, 625], R: [480, 420, 575, 340] },
  pointL: { L: [120, 420, 25, 340], R: [410, 520, 405, 625] },
  temple: { L: [190, 520, 195, 625], R: [455, 380, 352, 190], front: true },
  hold: { L: [200, 520, 262, 548], R: [400, 520, 338, 548] },
  wave: { L: [190, 520, 195, 625], R: [455, 350, 500, 250] },
  shrug: { L: [140, 490, 90, 430], R: [460, 490, 510, 430] },
  cross: { L: [225, 540, 360, 515], R: [375, 540, 240, 515] },
  tug: { L: [250, 540, 350, 600], R: [350, 540, 420, 600] },
  cover: { L: [185, 330, 232, 232], R: [415, 330, 368, 232], front: true },
  fist: { L: [150, 360, 150, 270], R: [450, 360, 450, 270] },
  raise: { L: [190, 520, 195, 625], R: [470, 360, 510, 250] },
  gun: { L: [225, 540, 300, 560], R: [405, 520, 450, 530] },
};
const L2 = (a, b, t) => a + (b - a) * t;
function shape(c, fn, fill, lw = OUT * 1.7) { c.beginPath(); fn(c); c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); c.fillStyle = fill; c.fill(); }
function limb(c, pts, w, col) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [cc, ww] of [[OL, w + OUT * 2], [col, w]]) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = cc; c.lineWidth = ww; c.stroke(); } }
function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function eyes(c, o, s) {
  const k = s.face, look = s.look || 0, bl = s.blink || 0;
  const wide = k === 'shock' ? 1.18 : k === 'smug' || k === 'tired' ? .62 : 1;
  for (const sx of [-44, 44]) {
    const cx = 300 + sx, cy = 232;
    if (bl > .5) { c.strokeStyle = OL; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 20, cy + 4); c.quadraticCurveTo(cx, cy + 14, cx + 20, cy + 4); c.stroke(); continue; }
    shape(c, q => q.ellipse(cx, cy, 24 * (k === 'shock' ? 1.1 : 1), 30 * wide, 0, 0, 7), '#fff', 7);
    c.fillStyle = OL; c.beginPath(); c.arc(cx + look * 9, cy + 5, k === 'shock' ? 8 : 12, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + look * 9 + 4, cy, 4, 0, 7); c.fill();
    if (k === 'smug' || k === 'tired') { c.fillStyle = o.skin; c.beginPath(); c.rect(cx - 28, cy - 36, 56, 36 * (1 - wide) + 14); c.fill(); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(cx - 25, cy - 36 * (1 - wide) - 2 + 8); c.lineTo(cx + 25, cy - 36 * (1 - wide) - 2 + 8); c.stroke(); }
  }
  c.strokeStyle = OL; c.lineWidth = 9; c.lineCap = 'round';
  const br = { neutral: [0, 0], grin: [-6, -6], shock: [-16, -16], worry: [10, -10], smug: [4, -6], tired: [8, 8], angry: [16, -16], talk: [-3, -3] }[k] || [0, 0];
  for (const [sx, d] of [[-44, br[0]], [44, br[1]]]) { const cx = 300 + sx, yy = 190 - (k === 'shock' ? 14 : 0); c.beginPath(); c.moveTo(cx - 24, yy + (sx < 0 ? d * .6 : -d * .6)); c.lineTo(cx + 24, yy + (sx < 0 ? -d * .6 : d * .6)); c.stroke(); }
}
function mouth(c, o, s) {
  const k = s.face; c.strokeStyle = OL; c.lineWidth = 8; c.lineCap = 'round'; c.fillStyle = '#7a1f2e';
  if (k === 'grin') { c.beginPath(); c.moveTo(250, 290); c.quadraticCurveTo(300, 360, 350, 290); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(262, 294); c.lineTo(338, 294); c.quadraticCurveTo(320, 308, 300, 308); c.quadraticCurveTo(280, 308, 262, 294); c.fill(); }
  else if (k === 'shock') { c.beginPath(); c.ellipse(300, 316, 24, 32, 0, 0, 7); c.stroke(); c.fill(); }
  else if (k === 'worry') { c.beginPath(); c.moveTo(262, 318); c.quadraticCurveTo(281, 298, 300, 318); c.quadraticCurveTo(319, 338, 338, 318); c.stroke(); }
  else if (k === 'smug') { c.beginPath(); c.moveTo(266, 312); c.quadraticCurveTo(308, 326, 344, 290); c.stroke(); }
  else if (k === 'tired') { c.beginPath(); c.moveTo(272, 314); c.lineTo(328, 314); c.stroke(); }
  else if (k === 'angry') { c.beginPath(); c.moveTo(264, 322); c.quadraticCurveTo(300, 296, 336, 322); c.stroke(); }
  else if (k === 'talk') { const op = s.talk ? 1 : .35; c.beginPath(); c.ellipse(300, 312, 24, 8 + 20 * op, 0, 0, 7); c.stroke(); c.fill(); }
  else { c.beginPath(); c.moveTo(268, 306); c.quadraticCurveTo(300, 326, 332, 306); c.stroke(); }
}
export function drawChar(c, s) {
  const o = OUTFITS[s.o], t = s.t || 0; c.clearRect(0, 0, 600, 1000);
  const bob = (s.still ? 0 : Math.sin(t * 2.4 + (s.seed || 0)) * 4), walk = s.walk || 0, mv = s.moving ? 1 : 0;
  // legs
  for (const side of [-1, 1]) {
    const ph = Math.sin(walk * Math.PI * 2 + (side > 0 ? 0 : Math.PI)) * mv, fx = 300 + side * 38 + ph * 40, fy = 940 - Math.max(0, ph) * 34;
    limb(c, [[300 + side * 36, 640], [fx, fy]], 58, o.pants);
    shape(c, q => q.ellipse(fx + side * 8, fy + 24, 50, 27, 0, 0, 7), o.boots);
  }
  c.save(); c.translate(0, bob);
  // torso
  shape(c, q => rr(q, 205, 385, 190, 270, 70), o.shirt);
  if (o.bib) { shape(c, q => rr(q, 232, 520, 136, 150, 30), o.pants, OUT * 1.3); limb(c, [[250, 520], [235, 410]], 18, o.pants); limb(c, [[350, 520], [365, 410]], 18, o.pants); }
  if (o.vest) { shape(c, q => { q.moveTo(212, 400); q.lineTo(285, 400); q.lineTo(285, 640); q.lineTo(212, 640); q.closePath(); }, '#ff8a1f', OUT * 1.2); shape(c, q => { q.moveTo(388, 400); q.lineTo(315, 400); q.lineTo(315, 640); q.lineTo(388, 640); q.closePath(); }, '#ff8a1f', OUT * 1.2); c.fillStyle = '#f4ec9a'; c.fillRect(214, 500, 70, 22); c.fillRect(316, 500, 70, 22); c.fillRect(214, 570, 70, 22); c.fillRect(316, 570, 70, 22); }
  if (o.apron) { shape(c, q => rr(q, 228, 450, 144, 210, 40), '#f4f1e6', OUT * 1.2); shape(c, q => rr(q, 258, 540, 84, 56, 14), '#e0dccb', 8); }
  if (o.skirt) { shape(c, q => { q.moveTo(212, 580); q.lineTo(388, 580); q.lineTo(420, 730); q.lineTo(180, 730); q.closePath(); }, o.skirt); }
  if (o.num) { c.font = '900 110px "DejaVu Sans", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#2b1536'; c.strokeText(o.num, 300, 520); c.fillStyle = '#ffd23a'; c.fillText(o.num, 300, 520); c.textAlign = 'left'; }
  if (o.tie) { shape(c, q => { q.moveTo(290, 392); q.lineTo(310, 392); q.lineTo(318, 500); q.lineTo(300, 524); q.lineTo(282, 500); q.closePath(); }, '#d6453d', 8); }
  // arms
  const pa = P[s.pose?.[0] || 'hang'], pb = P[s.pose?.[1] || s.pose?.[0] || 'hang'], mx = s.pose?.[2] || 0;
  const arms = []; for (const side of ['L', 'R']) {
    const a = pa[side], b = pb[side], e = [L2(a[0], b[0], mx), L2(a[1], b[1], mx)], h = [L2(a[2], b[2], mx), L2(a[3], b[3], mx)];
    if (side === 'R' && s.wave) h[0] += Math.sin(t * 11) * 24, h[1] += Math.cos(t * 11) * 6;
    if (s.shake) { h[0] += Math.sin(t * 40) * 6; h[1] += Math.cos(t * 37) * 6; }
    arms.push({ side, sh: side === 'L' ? [215, 425] : [385, 425], e, h });
  }
  const front = (pa.front || pb.front);
  const drawArms = () => { for (const a of arms) limb(c, [a.sh, a.e, a.h], 40, o.shirt); const mid = arms.map(a => a.h); if (s.prop === 'blueprint') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2; limb(c, [[cx - 82, cy - 6], [cx + 82, cy + 6]], 62, '#f4f1e6'); c.strokeStyle = '#4a86c8'; c.lineWidth = 5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * 20, cy - 24); c.lineTo(cx + i * 20 + 2, cy + 28); c.stroke(); } }
    if (s.prop === 'pipe') { const [p, q2] = mid; limb(c, [[Math.min(p[0], q2[0]) - 150, p[1] + 14], [Math.max(p[0], q2[0]) + 150, q2[1] + 14]], 44, '#8e9aa8'); c.strokeStyle = '#d7dee6'; c.lineWidth = 7; c.beginPath(); c.moveTo(Math.min(p[0], q2[0]) - 140, p[1] + 4); c.lineTo(Math.max(p[0], q2[0]) + 140, q2[1] + 4); c.stroke(); }
    if (s.prop === 'tank') { const h = arms[0].h; shape(c, q => rr(q, h[0] - 30, h[1] - 20, 60, 150, 26), '#3fa05a', OUT * 1.2); shape(c, q => rr(q, h[0] - 14, h[1] - 44, 28, 30, 8), '#9aa3ad', OUT); }
    if (s.prop === 'mic') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 22, h[1] - 50, 44, 66, 14), '#1c1c22', OUT); }
    if (s.prop === 'sandwich') { const h = arms[1].h; const cx = h[0], cy = h[1] - 34; shape(c, q => { q.moveTo(cx - 62, cy + 30); q.lineTo(cx + 62, cy + 30); q.lineTo(cx, cy - 56); q.closePath(); }, '#f2d39a', OUT); c.fillStyle = '#a8602a'; c.fillRect(cx - 44, cy + 10, 88, 10); c.fillStyle = '#c9833a'; c.beginPath(); c.moveTo(cx - 50, cy + 26); c.lineTo(cx + 50, cy + 26); c.lineTo(cx, cy - 46); c.closePath(); c.strokeStyle = '#a8602a'; c.lineWidth = 8; c.stroke(); }
    if (s.prop === 'ladle') { const h = arms[1].h; limb(c, [[h[0], h[1]], [h[0] + 20, h[1] - 120]], 16, '#9aa3ad'); shape(c, q => q.ellipse(h[0] - 4, h[1] + 16, 40, 26, 0, 0, 7), '#9aa3ad', OUT); }
    if (s.prop === 'star') { const h = arms[1].h; shape(c, q => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; q.lineTo(h[0] + Math.cos(a) * r, h[1] - 50 + Math.sin(a) * r); } q.closePath(); }, '#ffd23a', OUT); }
    if (s.prop === 'envelope') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 60, h[1] - 70, 120, 80, 8), '#f8f2e0', OUT); c.strokeStyle = '#2b1536'; c.lineWidth = 6; c.beginPath(); c.moveTo(h[0] - 58, h[1] - 68); c.lineTo(h[0], h[1] - 30); c.lineTo(h[0] + 58, h[1] - 68); c.stroke(); c.fillStyle = '#3fa05a'; c.font = '900 34px sans-serif'; c.fillText('$', h[0] + 20, h[1] + 2); }
    if (s.prop === 'globe') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 54, h[1] - 20, 108, 40, 10), '#8a5a3a', OUT); shape(c, q => q.arc(h[0], h[1] - 70, 58, 0, 7), '#cfeaff', OUT); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(h[0] - 36 + (i * 37) % 72, h[1] - 100 + (i * 23) % 60, 5, 0, 7); c.fill(); } shape(c, q => { q.moveTo(h[0] - 22, h[1] - 30); q.lineTo(h[0], h[1] - 78); q.lineTo(h[0] + 22, h[1] - 30); q.closePath(); }, '#2f7a46', 5); }
    if (s.prop === 'shovel') { const h = arms[1].h; limb(c, [[h[0], h[1] - 160], [h[0] + 10, h[1] + 160]], 16, '#8a5a3a'); shape(c, q => { q.moveTo(h[0] - 40, h[1] + 150); q.lineTo(h[0] + 60, h[1] + 160); q.lineTo(h[0] + 50, h[1] + 250); q.lineTo(h[0] - 50, h[1] + 240); q.closePath(); }, '#9aa3ad', OUT); }
    if (s.prop === 'bowl') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2 - 20; shape(c, q => { q.moveTo(cx - 80, cy - 20); q.quadraticCurveTo(cx, cy + 70, cx + 80, cy - 20); q.closePath(); }, '#f4f4f0', OUT); c.fillStyle = '#d8803a'; c.beginPath(); c.ellipse(cx, cy - 20, 74, 14, 0, 0, 7); c.fill(); }
    if (s.prop === 'gift') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2 - 40; shape(c, q => rr(q, cx - 80, cy - 60, 160, 110, 10), '#e0483e', OUT); c.fillStyle = '#ffd23a'; c.fillRect(cx - 12, cy - 60, 24, 110); c.fillRect(cx - 80, cy - 14, 160, 22); shape(c, q => { q.ellipse(cx - 26, cy - 72, 26, 14, -.4, 0, 7); q.ellipse(cx + 26, cy - 72, 26, 14, .4, 0, 7); }, '#ffd23a', 6); }
    if (s.prop === 'mic2') { const h = arms[1].h; limb(c, [[h[0], h[1]], [h[0] + 6, h[1] - 70]], 18, '#2a2a32'); shape(c, q => q.arc(h[0] + 8, h[1] - 86, 22, 0, 7), '#4a4a52', OUT); }
    if (s.prop === 'phone') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 30, h[1] - 80, 60, 100, 14), '#1c1c22', OUT); c.fillStyle = '#7fd2ff'; c.fillRect(h[0] - 22, h[1] - 72, 44, 76); }
    if (s.prop === 'cash') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2 - 20; for (let k = 0; k < 3; k++) { shape(c, q => rr(q, cx - 90, cy - 30 - k * 22, 180, 60, 8), '#5cbf5a', OUT); } c.fillStyle = '#f4f4f0'; c.fillRect(cx - 14, cy - 76, 28, 60); }
    if (s.prop === 'shoes') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2 - 20; for (const dx of [-50, 50]) { shape(c, q => { q.moveTo(cx + dx - 60, cy + 20); q.lineTo(cx + dx - 60, cy - 30); q.quadraticCurveTo(cx + dx - 40, cy - 60, cx + dx, cy - 50); q.quadraticCurveTo(cx + dx + 40, cy - 10, cx + dx + 64, cy - 4); q.lineTo(cx + dx + 64, cy + 20); q.closePath(); }, '#e8dcc0', OUT); shape(c, q => rr(q, cx + dx - 64, cy + 10, 130, 22, 8), '#f8f8f4', OUT); c.fillStyle = '#d8403a'; c.fillRect(cx + dx - 20, cy - 28, 40, 10); } }
    if (s.prop === 'gun') { const h = arms[1].h; limb(c, [[h[0] - 30, h[1]], [h[0] + 85, h[1] - 18]], 38, '#e65a3a'); limb(c, [[h[0] + 85, h[1] - 18], [h[0] + 125, h[1] - 28]], 20, '#9aa3ad'); }
    if (s.prop === 'hotdog') { const [p, q2] = mid; const cx = (p[0] + q2[0]) / 2, cy = (p[1] + q2[1]) / 2 - 30; limb(c, [[cx - 120, cy], [cx + 120, cy]], 54, '#c4553a'); c.strokeStyle = '#f2c230'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(cx - 100 + i * 25, cy + (i % 2 ? -8 : 8)); c.stroke(); }
    if (s.prop === 'candy') { const h = arms[1].h; shape(c, q => { q.moveTo(h[0] - 40, h[1] - 70); q.lineTo(h[0] + 40, h[1] - 70); q.lineTo(h[0] + 34, h[1] + 10); q.lineTo(h[0] - 34, h[1] + 10); q.closePath(); }, '#ff6a9a', 8); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(h[0], h[1] - 30, 12, 0, 7); c.fill(); }
    if (s.prop === 'can') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 46, h[1] - 100, 92, 120, 12), '#d6242e', 8); shape(c, q => rr(q, h[0] + 20, h[1] - 120, 24, 30, 6), '#9aa3ad', 6); }
    if (s.prop === 'mug') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 34, h[1] - 80, 68, 82, 10), '#ffffff', 8); c.strokeStyle = '#2b1536'; c.lineWidth = 8; c.beginPath(); c.arc(h[0] + 40, h[1] - 40, 18, -1.4, 1.4); c.stroke(); c.fillStyle = '#6b3a1e'; c.fillRect(h[0] - 26, h[1] - 74, 52, 12); }
    if (s.prop === 'calc') { const h = arms[1].h; shape(c, q => rr(q, h[0] - 40, h[1] - 90, 80, 110, 10), '#4a5568', 8); c.fillStyle = '#9fe6a0'; c.fillRect(h[0] - 30, h[1] - 80, 60, 24); }
    if (s.prop === 'tear') { const [p, q2] = mid; c.save(); c.translate((p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2 - 20); shape(c, q => { q.moveTo(-90, -40); q.lineTo(-10, -50); q.lineTo(-20, 30); q.lineTo(-95, 20); q.closePath(); }, '#f4f1e6', 8); shape(c, q => { q.moveTo(95, -34); q.lineTo(14, -44); q.lineTo(22, 36); q.lineTo(90, 26); q.closePath(); }, '#f4f1e6', 8); c.restore(); }
    for (const a of arms) shape(c, q => q.arc(a.h[0], a.h[1], 31, 0, 7), o.skin, 10); };
  if (!front) drawArms();
  // head
  c.save(); c.translate(300, 370); c.rotate(s.lean || 0); c.translate(-300, -370);
  shape(c, q => q.ellipse(300, 235, 112, 128, 0, 0, 7), o.skin);
  if (o.hair) { shape(c, q => q.ellipse(190, 235, 30, 52, 0, 0, 7), o.hair, 8); shape(c, q => q.ellipse(410, 235, 30, 52, 0, 0, 7), o.hair, 8); }
  if (o.beard) { const L = s.beard ?? 0.3, ext = 330 + L * 300; shape(c, q => { q.moveTo(192, 262); q.quadraticCurveTo(190, ext * .92, 300, ext); q.quadraticCurveTo(410, ext * .92, 408, 262); q.quadraticCurveTo(300, 330, 192, 262); q.closePath(); }, '#f3f3f3', 9); }
  c.fillStyle = 'rgba(160,80,50,.35)'; c.beginPath(); c.ellipse(300, 266, 15, 12, 0, 0, 7); c.fill(); c.strokeStyle = OL; c.lineWidth = 5; c.stroke();
  c.fillStyle = 'rgba(255,120,110,.35)'; c.beginPath(); c.ellipse(222, 290, 20, 12, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(378, 290, 20, 12, 0, 0, 7); c.fill();
  eyes(c, o, s);
  if (o.glasses) { c.strokeStyle = OL; c.lineWidth = 7; for (const sx of [-44, 44]) { c.beginPath(); c.ellipse(300 + sx, 232, 36, 38, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(336, 228); c.lineTo(264, 228); c.stroke(); }
  mouth(c, o, s);
  if (s.mask || s.omask) { c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(232, 300); c.lineTo(190, 250); c.moveTo(368, 300); c.lineTo(410, 250); c.stroke(); shape(c, q => q.ellipse(300, 312, 56, 46, 0, 0, 7), s.mask ? '#ffd23a' : '#e8f4f6', OUT * 1.2); }
  if (o.mustache) { shape(c, q => { q.moveTo(300, 285); q.quadraticCurveTo(255, 262, 238, 300); q.quadraticCurveTo(268, 296, 300, 296); q.quadraticCurveTo(332, 296, 362, 300); q.quadraticCurveTo(345, 262, 300, 285); q.closePath(); }, '#5a3418', 7); }
  if (s.sweat) { c.fillStyle = '#7fd2ff'; c.strokeStyle = OL; c.lineWidth = 6; const dy = (t * 80) % 40; c.beginPath(); c.moveTo(395, 160 + dy); c.quadraticCurveTo(418, 196 + dy, 406, 212 + dy); c.quadraticCurveTo(394, 224 + dy, 382, 212 + dy); c.quadraticCurveTo(372, 196 + dy, 395, 160 + dy); c.closePath(); c.stroke(); c.fill(); }
  if (o.hat === 'elf') { shape(c, q => { q.moveTo(186, 176); q.quadraticCurveTo(200, 40, 330, 20); q.quadraticCurveTo(440, 10, 470, 70); q.quadraticCurveTo(420, 60, 380, 90); q.quadraticCurveTo(400, 130, 414, 176); q.closePath(); }, o.hatC); shape(c, q => rr(q, 176, 156, 248, 36, 16), '#c8202a', OUT * 1.1); shape(c, q => q.arc(472, 74, 18, 0, 7), '#ffd23a', OUT * .8); }
  if (o.hat === 'santa') { shape(c, q => { q.moveTo(188, 176); q.quadraticCurveTo(196, 50, 310, 46); q.quadraticCurveTo(420, 50, 440, 120); q.quadraticCurveTo(460, 170, 430, 200); q.quadraticCurveTo(420, 150, 408, 176); q.closePath(); }, o.hatC); shape(c, q => rr(q, 174, 152, 252, 42, 20), '#f8f8f4', OUT * 1.1); shape(c, q => q.arc(432, 206, 26, 0, 7), '#f8f8f4', OUT * .9); }
  if (o.hat === 'beanie') { shape(c, q => { q.moveTo(188, 186); q.quadraticCurveTo(190, 70, 300, 66); q.quadraticCurveTo(410, 70, 412, 186); q.closePath(); }, o.hatC); shape(c, q => rr(q, 180, 160, 240, 40, 16), o.hatC, OUT * 1.2); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(200 + i * 33, 164); c.lineTo(200 + i * 33, 196); c.stroke(); } }
  if (o.hat === 'cap') { shape(c, q => { q.moveTo(192, 176); q.quadraticCurveTo(196, 62, 300, 60); q.quadraticCurveTo(404, 62, 408, 176); q.closePath(); }, o.hatC); shape(c, q => q.ellipse(318, 176, 140, 24, 0, 0, 7), o.hatC, OUT * 1.4); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(255, 105, 28, 12, -.5, 0, 7); c.fill(); }
  if (o.hat === 'hard') { shape(c, q => { q.moveTo(186, 168); q.quadraticCurveTo(190, 46, 300, 44); q.quadraticCurveTo(410, 46, 414, 168); q.closePath(); }, o.hatC); shape(c, q => rr(q, 160, 152, 280, 36, 16), o.hatC, OUT * 1.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(250, 96, 30, 14, -.5, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 8; c.beginPath(); c.moveTo(300, 50); c.lineTo(300, 150); c.stroke(); }
  if (o.hat === 'bcap') { // backwards cap + messy hair tufts
    for (const [x0, y0, x1, y1, x2, y2] of [[196, 196, 168, 170, 204, 160], [404, 196, 432, 170, 396, 160], [222, 178, 200, 150, 236, 150], [378, 178, 400, 150, 364, 150]]) shape(c, q => { q.moveTo(x0, y0); q.lineTo(x1, y1); q.lineTo(x2, y2); q.closePath(); }, o.hair);
    shape(c, q => q.ellipse(300, 66, 96, 24, 0, 0, 7), o.hatC2 || '#b8302a', OUT * 1.2);
    shape(c, q => { q.moveTo(188, 184); q.quadraticCurveTo(190, 70, 300, 66); q.quadraticCurveTo(410, 70, 412, 184); q.quadraticCurveTo(300, 160, 188, 184); q.closePath(); }, o.hatC);
    shape(c, q => { q.moveTo(266, 176); q.quadraticCurveTo(300, 132, 334, 176); q.closePath(); }, o.hair, OUT);
    shape(c, q => q.arc(300, 68, 12, 0, 7), o.hatC2 || '#b8302a', OUT * .8);
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(250, 110, 30, 12, -.5, 0, 7); c.fill(); }
  if (o.hat === 'hair') { shape(c, q => { q.moveTo(190, 200); q.quadraticCurveTo(186, 92, 300, 96); q.quadraticCurveTo(414, 92, 410, 200); q.quadraticCurveTo(380, 140, 330, 146); q.quadraticCurveTo(300, 120, 262, 146); q.quadraticCurveTo(214, 140, 190, 200); q.closePath(); }, o.hair); }
  if (o.hat === 'helmet') { shape(c, q => { q.moveTo(176, 250); q.quadraticCurveTo(170, 40, 300, 38); q.quadraticCurveTo(430, 40, 424, 250); q.lineTo(392, 250); q.quadraticCurveTo(396, 150, 300, 150); q.quadraticCurveTo(204, 150, 208, 250); q.closePath(); }, o.hatC); c.fillStyle = '#ffffff'; c.fillRect(292, 44, 16, 104); c.strokeStyle = '#9aa3ad'; c.lineWidth = 10; c.beginPath(); c.moveTo(200, 262); c.lineTo(400, 262); c.moveTo(214, 292); c.lineTo(386, 292); c.moveTo(250, 250); c.lineTo(250, 300); c.moveTo(350, 250); c.lineTo(350, 300); c.stroke(); }
  if (s.bandage) { c.save(); shape(c, q => rr(q, 186, 150, 228, 44, 20), '#f8f6ee', 7); shape(c, q => { q.moveTo(170, 175); q.lineTo(214, 160); q.lineTo(232, 196); q.lineTo(186, 210); q.closePath(); }, '#f8f6ee', 7); shape(c, q => rr(q, 352, 300, 54, 40, 8), '#f8f6ee', 6); c.restore(); }
  if (o.hat === 'long') { shape(c, q => { q.moveTo(180, 400); q.quadraticCurveTo(150, 250, 190, 160); q.quadraticCurveTo(210, 80, 300, 84); q.quadraticCurveTo(390, 80, 410, 160); q.quadraticCurveTo(450, 250, 420, 400); q.lineTo(380, 400); q.quadraticCurveTo(400, 250, 380, 180); q.quadraticCurveTo(330, 150, 300, 140); q.quadraticCurveTo(250, 150, 220, 180); q.quadraticCurveTo(200, 250, 220, 400); q.closePath(); }, o.hair); }
  if (o.hat === 'pcap') { shape(c, q => { q.moveTo(176, 150); q.quadraticCurveTo(180, 60, 300, 56); q.quadraticCurveTo(420, 60, 424, 150); q.closePath(); }, o.hatC); shape(c, q => rr(q, 186, 128, 228, 34, 10), '#e8c040'); shape(c, q => q.ellipse(300, 160, 150, 20, 0, 0, 7), '#111118'); shape(c, q => q.arc(300, 100, 20, 0, 7), '#e8c040', 6); }
  if (o.hat === 'chef') { for (const [x, y, r] of [[236, 84, 54], [364, 84, 54], [300, 44, 62]]) shape(c, q => q.arc(x, y, r, 0, 7), '#fff', OUT * 1.3); shape(c, q => rr(q, 214, 100, 172, 70, 14), '#fff', OUT * 1.4); }
  c.restore();
  if (front) drawArms();
  c.restore();
}
