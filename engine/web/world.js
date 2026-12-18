import { THREE, scene, box, mesh, mat, inked, rng, inkThin, LIGHTS, FX } from './engine.js';
export const world = {};
Object.assign(LIGHTS, {
  room: { top: '#f4e8d8', hor: '#fff4e4', fog: '#f4e4cc', hs: '#fff6e8', hg: '#a88a6a', hi: 1.75, sun: '#fff0d8', si: .9, az: 200, el: 50, fn: 40, ff: 160 },
  night: { top: '#10163a', hor: '#2a3a70', fog: '#1a2448', hs: '#8aa0e0', hg: '#2a2440', hi: 1.25, sun: '#a8b8ff', si: .6, az: 60, el: 40, fn: 40, ff: 200 },
  sad: { top: '#3a4a6a', hor: '#8a98b0', fog: '#7a88a0', hs: '#c8d0e0', hg: '#5a5a6a', hi: 1.4, sun: '#d0d8f0', si: .6, az: 200, el: 50, fn: 40, ff: 160 },
  morning: { top: '#4aa0f0', hor: '#ffe6c0', fog: '#ffe0c0', hs: '#fff0dc', hg: '#a89a6a', hi: 1.55, sun: '#ffe8c0', si: 1.9, az: 110, el: 25, fn: 80, ff: 400 },
  studio: { top: '#1a1030', hor: '#3a2060', fog: '#24183c', hs: '#ffffff', hg: '#5a4a7a', hi: 1.6, sun: '#fff4e0', si: 2.0, az: 160, el: 60, fn: 40, ff: 200 },
});
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const OL = '#2b1536';
export const SETS = { home: [4000, 0, 0], inside: [4300, 0, 0], mall: [4600, 0, 0], party: [4900, 0, 0], news: [5200, 0, 0], school: [2100, 0, 0], office: [2400, 0, 0], tower: [2700, 0, 0], shelter: [3000, 0, 0], cls: [0, 0, 0], street: [300, 0, 0], thrift: [600, 0, 0], mansion: [900, 0, 0], kitchen: [1200, 0, 0], hall: [1500, 0, 0], shoe: [1800, 0, 0] };
world.SETS = SETS;
const floor = (S, w, d, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.set(S[0], 0, S[2]); m.receiveShadow = true; scene.add(m); return m; };
const wallT = (S, w, h, z, c, x = 0) => box(scene, { w, h, d: .2, x: S[0] + x, y: 0, z: S[2] + z, color: c, shadow: false });
// ---------- sneaker model ----------
export function sneaker(cols = {}) { const g = new THREE.Group(); const up = cols.up ?? 0xe8dcc0, sole = cols.sole ?? 0xf8f6ee, acc = cols.acc ?? 0xd8403a, acc2 = cols.acc2 ?? 0x2f5fb8;
  box(g, { w: 1.1, h: .14, d: .42, x: 0, y: 0, z: 0, color: sole, ink: true });
  const body = mesh(g, new THREE.CapsuleGeometry(.2, .6, 6, 14).rotateZ(Math.PI / 2), up, { x: -.02, y: .26, ink: true }); body.scale.set(1, .9, .95);
  mesh(g, new THREE.SphereGeometry(.22, 16, 12), up, { x: .36, y: .2, ink: true }).scale.set(1.2, .65, .95);
  mesh(g, new THREE.CylinderGeometry(.18, .21, .2, 16), up, { x: -.3, y: .4, ink: true });
  mesh(g, new THREE.TorusGeometry(.16, .035, 6, 16).rotateX(Math.PI / 2), acc2, { x: -.3, y: .5, ink: false });
  for (let i = 0; i < 4; i++) box(g, { w: .05, h: .025, d: .3, x: .02 + i * .09, y: .44 - i * .03, z: 0, color: 0xffffff, ink: false });
  for (const sz of [1, -1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .01), new THREE.MeshBasicMaterial({ color: acc })); st.position.set(-.05, .26, sz * .19); st.rotation.z = .35; g.add(st); const star = new THREE.Mesh(new THREE.CircleGeometry(.06, 5), new THREE.MeshBasicMaterial({ color: acc2 })); star.position.set(-.3, .36, sz * .2); star.rotation.y = sz > 0 ? 0 : Math.PI; g.add(star); }
  box(g, { w: .14, h: .1, d: .2, x: -.53, y: .12, z: 0, color: acc, ink: 'thin' });
  return g; }
// ---------- CLASSROOM ----------
const C = SETS.cls;
{ floor(C, 20, 14, 0xc8a070); wallT(C, 14, 4, -4, 0xf2e6c8); box(scene, { w: .2, h: 4, d: 10, x: C[0] - 6, y: 0, z: C[2] + 1, color: 0xe8d8b8, shadow: false });
  const [c, x] = cvs(1024, 400); const boardTex = tx(c);
  // chalkboard text: call world.setBoard('line 1', 'line 2') from an episode's main.js
  world.setBoard = (a, b) => { x.fillStyle = '#2f5a3a'; x.fillRect(0, 0, 1024, 400); x.strokeStyle = '#8a6a3a'; x.lineWidth = 24; x.strokeRect(0, 0, 1024, 400); x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '700 64px "DejaVu Sans"'; x.fillText(a, 80, 140); x.font = '700 48px "DejaVu Sans"'; x.fillText(b, 80, 260); boardTex.needsUpdate = true; };
  world.setBoard('MATH  2 + 2 = 4', 'Homework: page 42');
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(5, 2), new THREE.MeshBasicMaterial({ map: boardTex })); bd.position.set(C[0] + .5, 2.2, C[2] - 3.88); scene.add(bd); inked(bd, inkThin);
  for (const xx of [-4.5, 4.4]) { const [wc, wx] = cvs(64, 64); wx.fillStyle = '#9fd8ff'; wx.fillRect(0, 0, 64, 64); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ map: tx(wc) })); w.position.set(C[0] + xx, 2.2, C[2] - 3.88); scene.add(w); inked(w, inkThin); }
  world.desks = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const dx = -3 + k * 2, dz = -1.4 + r * 1.8; box(scene, { w: 1.1, h: .08, d: .7, x: C[0] + dx, y: .75, z: C[2] + dz, color: 0xd8a060 }); box(scene, { w: .08, h: .75, d: .08, x: C[0] + dx - .45, y: 0, z: C[2] + dz, color: 0x6a5a4a }); box(scene, { w: .08, h: .75, d: .08, x: C[0] + dx + .45, y: 0, z: C[2] + dz, color: 0x6a5a4a }); world.desks.push([C[0] + dx, C[2] + dz]); }
  box(scene, { w: 1.6, h: .9, d: .8, x: C[0] + 3.6, y: 0, z: C[2] - 3, color: 0x9a6a3a }); }
// ---------- STREET (Toby's tiny house) ----------
const ST = SETS.street;
{ floor(ST, 300, 300, 0x7ab84a); box(scene, { w: 300, h: .04, d: 7, x: ST[0], y: 0, z: ST[2] + 6, color: 0x4a4e56, ink: false, shadow: false }); for (let i = 0; i < 30; i++) box(scene, { w: 2, h: .05, d: .2, x: ST[0] - 60 + i * 4, y: 0, z: ST[2] + 6, color: 0xf2f2e8, ink: false, shadow: false });
  box(scene, { w: 300, h: .1, d: 1.6, x: ST[0], y: 0, z: ST[2] + 2.2, color: 0xc8c8c0, ink: false });
  const H = new THREE.Group(); H.position.set(ST[0], 0, ST[2] - 3); scene.add(H); world.house = H;
  box(H, { w: 5, h: 2.8, d: 4, x: 0, y: 0, z: 0, color: 0xd8b888 }); for (let i = 0; i < 9; i++) box(H, { w: 5.02, h: .04, d: 4.02, x: 0, y: .3 + i * .3, z: 0, color: 0xc0a070, ink: false });
  const rs = new THREE.Shape(); rs.moveTo(-2.9, 0); rs.lineTo(2.9, 0); rs.lineTo(0, 1.6); rs.closePath(); mesh(H, new THREE.ExtrudeGeometry(rs, { depth: 4.6, bevelEnabled: false }).translate(0, 0, -2.3), 0x8a4a3a, { y: 2.8 });
  box(H, { w: .9, h: 1.9, d: .1, x: -.8, y: 0, z: 2.02, color: 0x8a5a3a }); mesh(H, new THREE.SphereGeometry(.05, 8, 6), 0xe8c040, { x: -.5, y: .95, z: 2.1, ink: false });
  const [wc, wx] = cvs(64, 64); wx.fillStyle = '#ffe9a8'; wx.fillRect(0, 0, 64, 64); wx.strokeStyle = '#7a5a3a'; wx.lineWidth = 6; wx.beginPath(); wx.moveTo(32, 0); wx.lineTo(32, 64); wx.moveTo(0, 32); wx.lineTo(64, 32); wx.stroke(); const wt = tx(wc);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1), new THREE.MeshBasicMaterial({ map: wt })); win.position.set(1.1, 1.4, 2.03); H.add(win); inked(win, inkThin);
  box(H, { w: 1.4, h: .1, d: 1, x: -.8, y: 0, z: 2.5, color: 0xa88a6a }); // step
  for (let i = 0; i < 16; i++) box(scene, { w: .12, h: .8, d: .12, x: ST[0] - 7 + i * .9, y: 0, z: ST[2] + 1.2, color: 0xf4f0e6, ink: 'thin' }); box(scene, { w: 14, h: .1, d: .08, x: ST[0] - .25, y: .6, z: ST[2] + 1.2, color: 0xf4f0e6, ink: 'thin' });
  world.gate = []; // neighbours
  for (const [dx, col] of [[-10, 0xb8c8d8], [10, 0xd8c0a8], [-19, 0xc8d8b8], [19, 0xe0c8c8]]) { box(scene, { w: 6, h: 3.4, d: 5, x: ST[0] + dx, y: 0, z: ST[2] - 4, color: col }); const r2 = new THREE.Shape(); r2.moveTo(-3.4, 0); r2.lineTo(3.4, 0); r2.lineTo(0, 1.8); r2.closePath(); mesh(scene, new THREE.ExtrudeGeometry(r2, { depth: 5.6, bevelEnabled: false }).translate(0, 0, -2.8), 0x6a6a7a, { x: ST[0] + dx, y: 3.4, z: ST[2] - 4 }); }
  const r = rng(4); for (let i = 0; i < 8; i++) { const t = new THREE.Group(); t.position.set(ST[0] - 28 + i * 8, 0, ST[2] - 10 - r() * 4); scene.add(t); mesh(t, new THREE.CylinderGeometry(.2, .3, 2.4, 7), 0x7a5a3a, { y: 1.2, ink: 'thin' }); mesh(t, new THREE.SphereGeometry(1.4, 12, 10), [0x4f9e3a, 0x5aae4a][i % 2], { y: 3.0, ink: 'thin' }); } }
// black car
{ const g = new THREE.Group(); scene.add(g); world.car = g; const K = 0x1a1a22;
  box(g, { w: 4.6, h: .8, d: 1.9, x: 0, y: .35, z: 0, color: K }); const cab = box(g, { w: 2.4, h: .7, d: 1.7, x: -.3, y: 1.15, z: 0, color: K });
  for (const sz of [1, -1]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .5), new THREE.MeshBasicMaterial({ color: 0x2a3a50 })); wn.position.set(-.3, 1.48, sz * .86); wn.rotation.y = sz > 0 ? 0 : Math.PI; g.add(wn); }
  for (const [x, z] of [[1.5, .9], [-1.5, .9], [1.5, -.9], [-1.5, -.9]]) { mesh(g, new THREE.CylinderGeometry(.38, .38, .28, 18).rotateX(Math.PI / 2), 0x0e0e12, { x, y: .38, z, ink: 'thin' }); mesh(g, new THREE.CylinderGeometry(.18, .18, .3, 12).rotateX(Math.PI / 2), 0xc8ccd4, { x, y: .38, z, ink: false }); }
  for (const sz of [1, -1]) mesh(g, new THREE.SphereGeometry(.12, 8, 6), 0xfff4c0, { x: 2.3, y: .8, z: sz * .65, ink: false }); }
// ---------- THRIFT STORE ----------
const TH = SETS.thrift;
{ floor(TH, 16, 12, 0xb89870); wallT(TH, 12, 4, -3.5, 0xe8d8c0); const r = rng(9);
  for (let k = 0; k < 3; k++) { box(scene, { w: 3, h: .06, d: .5, x: TH[0] - 3.5 + k * 3.5, y: 1.9, z: TH[2] - 3.2, color: 0x8a6a4a }); box(scene, { w: .06, h: 1.9, d: .06, x: TH[0] - 3.5 + k * 3.5 - 1.4, y: 0, z: TH[2] - 3.2, color: 0x5a4a3a }); box(scene, { w: .06, h: 1.9, d: .06, x: TH[0] - 3.5 + k * 3.5 + 1.4, y: 0, z: TH[2] - 3.2, color: 0x5a4a3a }); for (let i = 0; i < 8; i++) box(scene, { w: .3, h: .9, d: .05, x: TH[0] - 3.5 + k * 3.5 - 1.2 + i * .34, y: .95, z: TH[2] - 3.15, color: [0xe0483e, 0x3fa05a, 0x2f6fd6, 0xe8b23a, 0x8a5ad0, 0xf4f4f0][(i + k) % 6], ink: 'thin' }); }
  for (let lv = 0; lv < 3; lv++) box(scene, { w: 3, h: .06, d: .7, x: TH[0] + 2.5, y: .3 + lv * .5, z: TH[2] - 1.2, color: 0x8a6a4a });
  world.rackShoes = []; for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 4; i++) { const s = sneaker({ up: [0x8a8a8a, 0x6a4a3a, 0xc8c8c8, 0x3a3a5a][(i + lv) % 4], acc: 0x5a5a5a, acc2: 0x3a3a3a }); s.scale.setScalar(.45); s.position.set(TH[0] + 1.4 + i * .72, .36 + lv * .5, TH[2] - 1.2); s.rotation.y = .5; scene.add(s); world.rackShoes.push(s); }
  const gold = sneaker(); gold.scale.setScalar(.45); gold.position.set(TH[0] + 2.5, .86, TH[2] - 1.0); gold.rotation.y = .4; scene.add(gold); world.thriftShoe = gold;
  const [c, x] = cvs(256, 128); x.fillStyle = '#ffd23a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = OL; x.lineWidth = 10; x.strokeRect(5, 5, 246, 118); x.fillStyle = OL; x.font = '900 80px "DejaVu Sans"'; x.textAlign = 'center'; x.fillText('$2', 128, 95);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), new THREE.MeshBasicMaterial({ map: tx(c), side: THREE.DoubleSide })); tag.position.set(TH[0] + 2.5, 1.2, TH[2] - .9); scene.add(tag); world.tag = tag;
  box(scene, { w: 2, h: 1, d: .8, x: TH[0] - 3, y: 0, z: TH[2] + .5, color: 0x9a6a3a }); box(scene, { w: .5, h: .3, d: .4, x: TH[0] - 3.4, y: 1, z: TH[2] + .5, color: 0x3a3a42 });
  const [sc, sx] = cvs(512, 128); sx.fillStyle = '#e0483e'; sx.fillRect(0, 0, 512, 128); sx.fillStyle = '#fff'; sx.font = '900 70px "DejaVu Sans"'; sx.textAlign = 'center'; sx.fillText('THRIFT STORE', 256, 90); const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshBasicMaterial({ map: tx(sc) })); sg.position.set(TH[0], 3.3, TH[2] - 3.38); scene.add(sg); inked(sg, inkThin); }
// ---------- MANSION (night) ----------
const MA = SETS.mansion;
{ floor(MA, 20, 14, 0x3a3048); wallT(MA, 14, 4.5, -4, 0x2a2a48); const [c, x] = cvs(512, 256); const gg = x.createLinearGradient(0, 0, 0, 256); gg.addColorStop(0, '#0a1030'); gg.addColorStop(1, '#2a3a80'); x.fillStyle = gg; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 40; i++) { x.fillStyle = '#ffe9a8'; x.fillRect(Math.random() * 512, 120 + Math.random() * 136, 6, 8); } x.fillStyle = '#fff'; x.beginPath(); x.arc(420, 50, 22, 0, 7); x.fill();
  const w = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshBasicMaterial({ map: tx(c) })); w.position.set(MA[0] - 2.5, 2.2, MA[2] - 3.88); scene.add(w); inked(w, inkThin);
  box(scene, { w: 2.6, h: .55, d: 3.2, x: MA[0] + 1.6, y: 0, z: MA[2] - 1.8, color: 0xf4f0e6 }); box(scene, { w: 2.6, h: .25, d: 3.2, x: MA[0] + 1.6, y: .55, z: MA[2] - 1.8, color: 0x2f6fd6 }); box(scene, { w: 2.6, h: 1.2, d: .2, x: MA[0] + 1.6, y: .55, z: MA[2] - 3.3, color: 0xd8b060 });
  for (let i = 0; i < 3; i++) { mesh(scene, new THREE.CylinderGeometry(.12, .16, .5, 12), 0xffd23a, { x: MA[0] + 4.3 + i * .5, y: 1.6, z: MA[2] - 3.6 }); } box(scene, { w: 2, h: .08, d: .4, x: MA[0] + 4.8, y: 1.3, z: MA[2] - 3.6, color: 0x6a4a3a });
  // sneaker wall
  world.wall = []; box(scene, { w: 6, h: 3.6, d: .2, x: MA[0] - 4.5, y: 0, z: MA[2] + 3, color: 0x1a1a2a, shadow: false });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const x0 = MA[0] - 6.6 + k * 1.05, y0 = .5 + r * .8; box(scene, { w: .95, h: .05, d: .5, x: x0, y: y0, z: MA[2] + 2.7, color: 0xf2f2f2, ink: 'thin' }); const s = sneaker({ up: [0xe0483e, 0xf4f4f0, 0x2f6fd6, 0xffd23a, 0x3fa05a][(r + k) % 5], acc: [0x1c1c22, 0xe0483e, 0xf4f4f0][(r * k) % 3], acc2: 0x1c1c22 }); s.scale.setScalar(.6); s.position.set(x0, y0 + .05, MA[2] + 2.7); s.rotation.y = Math.PI + .5; scene.add(s); }
  const sp = new THREE.PointLight(0xfff0d0, 6, 8, 1.5); sp.position.set(MA[0] - 4.5, 3.2, MA[2] + 1.5); scene.add(sp); }
// ---------- KITCHEN ----------
const KI = SETS.kitchen;
{ floor(KI, 14, 10, 0xc8b088); wallT(KI, 10, 3.4, -3, 0xf0d8a8); box(scene, { w: .2, h: 3.4, d: 7, x: KI[0] - 4, y: 0, z: KI[2] + .5, color: 0xe8c898, shadow: false });
  box(scene, { w: 1, h: 2, d: .8, x: KI[0] - 3.2, y: 0, z: KI[2] - 2.4, color: 0xf2f2ee }); box(scene, { w: 3, h: .9, d: .7, x: KI[0] + .2, y: 0, z: KI[2] - 2.5, color: 0xa86a3a }); box(scene, { w: 3, h: .08, d: .72, x: KI[0] + .2, y: .9, z: KI[2] - 2.5, color: 0xf2e6d0 });
  box(scene, { w: 1.6, h: .08, d: 1, x: KI[0] + .2, y: .78, z: KI[2] - .3, color: 0xc88a4a }); for (const [dx, dz] of [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]]) box(scene, { w: .08, h: .78, d: .08, x: KI[0] + .2 + dx, y: 0, z: KI[2] - .3 + dz, color: 0x7a5a3a });
  const [c, x] = cvs(128, 128); x.fillStyle = '#ffe9a8'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#8a6a4a'; x.lineWidth = 10; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 128); x.moveTo(0, 64); x.lineTo(128, 64); x.stroke(); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: tx(c) })); w.position.set(KI[0] + 2.4, 1.9, KI[2] - 2.88); scene.add(w); inked(w, inkThin);
  const [bc, bx] = cvs(256, 256); bx.fillStyle = '#fff8e8'; bx.fillRect(0, 0, 256, 256); bx.fillStyle = '#e0483e'; bx.font = '900 46px "DejaVu Sans"'; bx.textAlign = 'center'; bx.fillText('RENT', 128, 70); bx.fillText('OVERDUE', 128, 130); bx.fillStyle = '#2b1536'; bx.font = '700 30px "DejaVu Sans"'; bx.fillText('$1,050', 128, 200);
  const bill = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ map: tx(bc), side: THREE.DoubleSide })); bill.position.set(KI[0] - .2, 1.0, KI[2] - 2.9); scene.add(bill); inked(bill, inkThin);
  world.cash = new THREE.Group(); world.cash.position.set(KI[0] + .2, .82, KI[2] - .3); scene.add(world.cash); for (let i = 0; i < 6; i++) { const b = box(world.cash, { w: .32, h: .08, d: .16, x: -.3 + (i % 3) * .3, y: Math.floor(i / 3) * .09, z: 0, color: 0x5cbf5a, ink: 'thin' }); box(world.cash, { w: .06, h: .09, d: .17, x: -.3 + (i % 3) * .3, y: Math.floor(i / 3) * .09, z: 0, color: 0xf4f4f0, ink: false }); } }
// ---------- HALLWAY ----------
const HA = SETS.hall;
{ floor(HA, 30, 12, 0xd8d0c0); wallT(HA, 30, 3.6, -2.5, 0xe8eef4); for (let i = 0; i < 18; i++) { box(scene, { w: .62, h: 2.1, d: .5, x: HA[0] - 6 + i * .66, y: 0, z: HA[2] - 2.15, color: [0x2f6fd6, 0x2a62c4][i % 2] }); box(scene, { w: .3, h: .04, d: .02, x: HA[0] - 6 + i * .66, y: 1.7, z: HA[2] - 1.89, color: 0x1a3a7a, ink: false }); box(scene, { w: .3, h: .04, d: .02, x: HA[0] - 6 + i * .66, y: 1.6, z: HA[2] - 1.89, color: 0x1a3a7a, ink: false }); } }
// ---------- SHOE STUDIO ----------
const SH = SETS.shoe;
{ floor(SH, 30, 30, 0x1c1430); mesh(scene, new THREE.CylinderGeometry(1.2, 1.3, .5, 32), 0x3a2a5a, { x: SH[0], y: 0, z: SH[2] }); mesh(scene, new THREE.CylinderGeometry(1.25, 1.25, .06, 32), 0xffd23a, { x: SH[0], y: .5, z: SH[2], ink: false });
  world.hero = sneaker(); world.hero.position.set(SH[0], .55, SH[2]); world.hero.scale.setScalar(1.5); scene.add(world.hero);
  world.oldShoe = sneaker({ up: 0x7a7a72, acc: 0x5a5a52, acc2: 0x4a4a44, sole: 0xb8b0a0 }); world.oldShoe.position.set(SH[0], .55, SH[2]); world.oldShoe.scale.setScalar(1.5); scene.add(world.oldShoe);
  world.fake = sneaker({ up: 0xe8dcc0, acc: 0xd8403a, acc2: 0x2f5fb8 }); world.fake.position.set(SH[0], .55, SH[2]); world.fake.scale.setScalar(1.5); scene.add(world.fake);
  const sp = new THREE.SpotLight(0xffffff, 8, 12, .5, .6, 1); sp.position.set(SH[0], 5, SH[2] + 2); sp.target.position.set(SH[0], .5, SH[2]); scene.add(sp, sp.target); }
const sign = (txt, w, h, bg, fg, font, W = 1024, H = 192) => { const [c, x] = cvs(W, H); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = OL; x.lineWidth = 14; x.strokeRect(7, 7, W - 14, H - 14); x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx(c), side: THREE.DoubleSide })); return m; };
const winTex = (() => { const [c, x] = cvs(64, 64); x.fillStyle = '#9fd8ff'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(8, 56); x.lineTo(30, 8); x.lineTo(40, 8); x.lineTo(18, 56); x.fill(); return tx(c); })();
const plane = (parent, w, h, map, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); inked(m, inkThin); return m; };
// ---------- SCHOOL FRONT ----------
const SC = SETS.school;
{ floor(SC, 300, 300, 0x7ab84a); box(scene, { w: 300, h: .04, d: 8, x: SC[0], y: 0, z: SC[2] + 7, color: 0x4a4e56, ink: false, shadow: false }); for (let i = 0; i < 40; i++) box(scene, { w: 2, h: .05, d: .2, x: SC[0] - 80 + i * 4, y: 0, z: SC[2] + 7, color: 0xf2d23a, ink: false, shadow: false });
  box(scene, { w: 300, h: .12, d: 2.4, x: SC[0], y: 0, z: SC[2] + 2.4, color: 0xc8c8c0, ink: false }); box(scene, { w: 4, h: .1, d: 7, x: SC[0], y: 0, z: SC[2] - 2.2, color: 0xc8c8c0, ink: false });
  const B = new THREE.Group(); B.position.set(SC[0], 0, SC[2] - 9); scene.add(B);
  box(B, { w: 22, h: 7, d: 6, x: 0, y: 0, z: 0, color: 0xb8584a }); box(B, { w: 22.4, h: .5, d: 6.4, x: 0, y: 7, z: 0, color: 0xe8dcc8 }); box(B, { w: 6, h: 8.6, d: 6.6, x: 0, y: 0, z: .2, color: 0xc8685a }); box(B, { w: 6.4, h: .5, d: 7, x: 0, y: 8.6, z: .2, color: 0xe8dcc8 });
  for (const fl of [1.2, 4.2]) for (let i = 0; i < 8; i++) { const xx = -10 + i * 2.6 + (i >= 4 ? 4.2 : 0) - (i >= 4 ? 0 : 0); if (Math.abs(xx) < 3.4) continue; plane(B, 1.4, 1.6, winTex, xx, fl + .9, 3.02); box(B, { w: 1.7, h: .12, d: .2, x: xx, y: fl, z: 3.05, color: 0xe8dcc8, ink: 'thin' }); }
  box(B, { w: 2.6, h: 2.8, d: .2, x: 0, y: 0, z: 3.4, color: 0x3a5a8a }); box(B, { w: .06, h: 2.6, d: .1, x: 0, y: 0, z: 3.52, color: 0x1c2a4a, ink: false }); plane(B, 1, 1, winTex, -.6, 2, 3.52); plane(B, 1, 1, winTex, .6, 2, 3.52);
  const sg = sign('LINCOLN MIDDLE SCHOOL', 5.4, 1, '#f4ecd8', '#2b1536', '900 92px "DejaVu Sans"'); sg.position.set(0, 4.3, 3.55); B.add(sg); inked(sg, inkThin);
  const SB = sign('HOME OF THE EAGLES', 4.4, .7, '#2f5fb8', '#ffffff', '900 80px "DejaVu Sans"'); SB.position.set(0, 6.4, 3.55); B.add(SB);
  // flagpole
  mesh(scene, new THREE.CylinderGeometry(.06, .08, 8, 10), 0xd8dce4, { x: SC[0] + 6.5, y: 4, z: SC[2] - 3, ink: 'thin' });
  { const [c, x] = cvs(190, 100); for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8303a'; x.fillRect(0, i * 100 / 13, 190, 100 / 13 + 1); } x.fillStyle = '#2a3a7a'; x.fillRect(0, 0, 80, 54); x.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) x.fillRect(8 + k * 15, 7 + r * 12, 4, 4); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1), new THREE.MeshBasicMaterial({ map: tx(c), side: THREE.DoubleSide })); fl.position.set(SC[0] + 7.45, 7.4, SC[2] - 3); scene.add(fl); world.flag = fl; }
  // gate pillars + fence
  for (const sx of [-2.4, 2.4]) { box(scene, { w: .7, h: 2.2, d: .7, x: SC[0] + sx, y: 0, z: SC[2] + 1.0, color: 0xb8584a }); box(scene, { w: .9, h: .2, d: .9, x: SC[0] + sx, y: 2.2, z: SC[2] + 1.0, color: 0xe8dcc8 }); }
  for (const side of [-1, 1]) { for (let i = 0; i < 14; i++) box(scene, { w: .08, h: 1.5, d: .08, x: SC[0] + side * (3 + i * .5), y: 0, z: SC[2] + 1.0, color: 0x2a2a32, ink: false }); box(scene, { w: 7, h: .08, d: .08, x: SC[0] + side * 6.3, y: 1.4, z: SC[2] + 1.0, color: 0x2a2a32, ink: false }); }
  // bench
  box(scene, { w: 2.2, h: .1, d: .6, x: SC[0] - 4.2, y: .5, z: SC[2] + 2.0, color: 0x9a6a3a }); box(scene, { w: 2.2, h: .5, d: .1, x: SC[0] - 4.2, y: .6, z: SC[2] + 1.72, color: 0x9a6a3a }); for (const dx of [-.9, .9]) box(scene, { w: .1, h: .5, d: .5, x: SC[0] - 4.2 + dx, y: 0, z: SC[2] + 2.0, color: 0x3a3a42 });
  // school bus
  { const g = new THREE.Group(); g.position.set(SC[0] + 13, 0, SC[2] + 6.2); scene.add(g); box(g, { w: 9, h: 2.4, d: 2.3, x: 0, y: .5, z: 0, color: 0xf2b81a }); box(g, { w: 9.02, h: .14, d: 2.32, x: 0, y: 1.2, z: 0, color: 0x1c1c22, ink: false }); for (let i = 0; i < 7; i++) plane(g, .9, .7, winTex, -3.6 + i * 1.15, 2.2, 1.16); for (const [x, z] of [[3, 1.1], [-3, 1.1], [3, -1.1], [-3, -1.1]]) mesh(g, new THREE.CylinderGeometry(.5, .5, .3, 16).rotateX(Math.PI / 2), 0x0e0e12, { x, y: .5, z, ink: 'thin' }); }
  const r = rng(11); for (let i = 0; i < 10; i++) { const t = new THREE.Group(); const xx = -30 + i * 6.5; if (Math.abs(xx) < 12) continue; t.position.set(SC[0] + xx, 0, SC[2] - 4 - r() * 3); scene.add(t); mesh(t, new THREE.CylinderGeometry(.2, .3, 2.4, 7), 0x7a5a3a, { y: 1.2, ink: 'thin' }); mesh(t, new THREE.SphereGeometry(1.5, 12, 10), [0x4f9e3a, 0x5aae4a][i % 2], { y: 3.0, ink: 'thin' }); } }
// white limo
{ const g = new THREE.Group(); scene.add(g); world.limo = g; const W = 0xf4f4f0;
  box(g, { w: 8.4, h: .8, d: 2.0, x: 0, y: .35, z: 0, color: W }); box(g, { w: 6.2, h: .62, d: 1.8, x: -.4, y: 1.15, z: 0, color: W });
  for (const sz of [1, -1]) for (let i = 0; i < 4; i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .42), new THREE.MeshBasicMaterial({ color: 0x1c2230, side: THREE.DoubleSide })); wn.position.set(-2.9 + i * 1.5, 1.47, sz * .91); g.add(wn); }
  for (const [x, z] of [[3, .95], [-3, .95], [3, -.95], [-3, -.95]]) { mesh(g, new THREE.CylinderGeometry(.4, .4, .28, 18).rotateX(Math.PI / 2), 0x0e0e12, { x, y: .4, z, ink: 'thin' }); mesh(g, new THREE.CylinderGeometry(.2, .2, .3, 12).rotateX(Math.PI / 2), 0xd8c070, { x, y: .4, z, ink: false }); }
  for (const sz of [1, -1]) mesh(g, new THREE.SphereGeometry(.13, 8, 6), 0xfff4c0, { x: 4.2, y: .8, z: sz * .7, ink: false });
  const door = new THREE.Group(); door.position.set(.6, .35, 1.0); g.add(door); world.limoDoor = door; box(door, { w: 1.3, h: 1.4, d: .08, x: -.65, y: 0, z: 0, color: 0xeaeae4 }); const dw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .42), new THREE.MeshBasicMaterial({ color: 0x1c2230, side: THREE.DoubleSide })); dw.position.set(-.65, 1.12, .05); door.add(dw); }
// ---------- OFFICE ----------
const OF = SETS.office;
{ floor(OF, 14, 10, 0x6a6a74); wallT(OF, 12, 3.6, -3, 0xdce2ea);
  const [c, x] = cvs(512, 256); const gg = x.createLinearGradient(0, 0, 0, 256); gg.addColorStop(0, '#6ab4f0'); gg.addColorStop(1, '#d8ecff'); x.fillStyle = gg; x.fillRect(0, 0, 512, 256); const r = rng(5); for (let i = 0; i < 14; i++) { const w = 20 + r() * 30, h = 60 + r() * 150, xx = i * 37; x.fillStyle = ['#7a8aa8', '#8a9ab8', '#6a7a98'][i % 3]; x.fillRect(xx, 256 - h, w, h); x.fillStyle = '#ffe9a8'; for (let k = 0; k < 8; k++) x.fillRect(xx + 5 + (k % 2) * 10, 256 - h + 10 + Math.floor(k / 2) * 18, 5, 7); }
  plane(scene, 5, 2.4, tx(c), OF[0] - 2.2, 2.1, OF[2] - 2.88);
  const lg = sign('STERLING TECH', 2.6, .55, '#1c2a4a', '#ffd23a', '900 100px "DejaVu Sans"'); lg.position.set(OF[0] + 3, 2.4, OF[2] - 2.88); scene.add(lg); inked(lg, inkThin);
  box(scene, { w: 2.6, h: .1, d: 1.2, x: OF[0] + .6, y: .8, z: OF[2] - .9, color: 0x5a3a2a }); box(scene, { w: 2.4, h: .8, d: .1, x: OF[0] + .6, y: 0, z: OF[2] - .4, color: 0x4a2e22 }); box(scene, { w: .9, h: .55, d: .06, x: OF[0] + .2, y: .9, z: OF[2] - 1.2, color: 0x1c1c22 }); }
// ---------- TOWER ----------
const TW = SETS.tower;
{ floor(TW, 300, 300, 0x9a9aa4); const T = new THREE.Group(); T.position.set(TW[0], 0, TW[2] - 6); scene.add(T); box(T, { w: 8, h: 40, d: 8, x: 0, y: 0, z: 0, color: 0x3a5a8a });
  for (let fl = 0; fl < 26; fl++) box(T, { w: 8.04, h: .25, d: 8.04, x: 0, y: 1 + fl * 1.5, z: 0, color: 0xa8d0f0, ink: false }); for (let k = 0; k < 6; k++) box(T, { w: .12, h: 40, d: 8.06, x: -3.4 + k * 1.36, y: 0, z: 0, color: 0x2a4064, ink: false });
  const lg = sign('STERLING TECH', 7, 1.3, '#1c2a4a', '#ffd23a', '900 120px "DejaVu Sans"'); lg.position.set(0, 9, 4.08); T.add(lg); inked(lg, inkThin);
  for (const [dx, h, col] of [[-12, 22, 0x7a8aa8], [12, 26, 0x8a8aa0], [-20, 16, 0x9aa0b0], [20, 18, 0x6a7a98]]) box(scene, { w: 7, h, d: 7, x: TW[0] + dx, y: 0, z: TW[2] - 10, color: col }); }
// ---------- SHELTER ----------
const SL = SETS.shelter;
{ floor(SL, 16, 12, 0xb8b0a0); wallT(SL, 14, 3.6, -3, 0xf0e2c0); const sg = sign('COMMUNITY SHELTER', 4.8, .8, '#3fa05a', '#ffffff', '900 92px "DejaVu Sans"'); sg.position.set(SL[0], 2.8, SL[2] - 2.88); scene.add(sg); inked(sg, inkThin);
  box(scene, { w: 5, h: .9, d: .9, x: SL[0], y: 0, z: SL[2] - .6, color: 0xb8bcc4 }); box(scene, { w: 5.1, h: .08, d: 1, x: SL[0], y: .9, z: SL[2] - .6, color: 0xe8e8ec });
  for (const dx of [-2.0, 1.9]) { mesh(scene, new THREE.CylinderGeometry(.35, .3, .5, 16), 0x9aa3ad, { x: SL[0] + dx, y: 1.2, z: SL[2] - .6 }); mesh(scene, new THREE.CylinderGeometry(.33, .33, .02, 16), dx < 0 ? 0xd8803a : 0x8ab04a, { x: SL[0] + dx, y: 1.44, z: SL[2] - .6, ink: false }); } }
// ================= CHRISTMAS =================
Object.assign(LIGHTS, {
  snowday: { top: '#8ab8e8', hor: '#eef4fa', fog: '#e4ecf4', hs: '#ffffff', hg: '#b8c4d4', hi: 1.7, sun: '#fff6e8', si: 1.5, az: 140, el: 35, fn: 50, ff: 260 },
  snownight: { top: '#0c1430', hor: '#2a3c6a', fog: '#1e2c50', hs: '#a8b8e8', hg: '#3a4060', hi: 1.3, sun: '#c0ccff', si: .55, az: 60, el: 45, fn: 30, ff: 140 },
  storm: { top: '#2a3040', hor: '#5a6478', fog: '#6a7488', hs: '#b0b8c8', hg: '#4a4e5a', hi: 1.25, sun: '#d0d8e8', si: .35, az: 60, el: 45, fn: 8, ff: 55 },
  warm: { top: '#f4e0c8', hor: '#fff0dc', fog: '#f0dcc0', hs: '#fff2e0', hg: '#a8805a', hi: 1.7, sun: '#ffe8c8', si: .8, az: 200, el: 50, fn: 40, ff: 160 },
  candle: { top: '#1a1020', hor: '#3a2418', fog: '#2a1810', hs: '#ffb870', hg: '#3a2010', hi: .95, sun: '#ffa860', si: .35, az: 200, el: 50, fn: 30, ff: 120 },
  mallL: { top: '#f8ecd8', hor: '#fff6e8', fog: '#f4e8d4', hs: '#fffaf0', hg: '#c8a888', hi: 1.8, sun: '#fff4e0', si: .9, az: 200, el: 60, fn: 40, ff: 200 },
  partyL: { top: '#2a1040', hor: '#5a2a80', fog: '#3a1a58', hs: '#e8c8ff', hg: '#4a2a6a', hi: 1.45, sun: '#ffd8f0', si: .7, az: 200, el: 55, fn: 40, ff: 160 },
  xmorning: { top: '#5aa0e8', hor: '#ffe2c8', fog: '#f4e4dc', hs: '#fff4ec', hg: '#c0b8c8', hi: 1.75, sun: '#ffe4c0', si: 1.6, az: 110, el: 22, fn: 60, ff: 300 },
});
const snowM = 0xf4f8fc;
function pine(parent, x, z, s = 1, lights = false) { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); parent.add(t); mesh(t, new THREE.CylinderGeometry(.15, .2, .8, 7), 0x6a4a2a, { y: .4, ink: 'thin' });
  [[1.3, 1.4, .8], [1.05, 1.2, 1.6], [.75, 1.0, 2.3]].forEach(([r, h, y]) => { mesh(t, new THREE.ConeGeometry(r, h, 9), 0x2f7a46, { y: y + h / 2 - .2, ink: 'thin' }); mesh(t, new THREE.ConeGeometry(r * .62, h * .4, 9), snowM, { y: y + h - .38, ink: false }); });
  if (lights) { const r = rng(x * 7 + z); for (let i = 0; i < 18; i++) { const a = r() * 6.28, y = .9 + r() * 2.0, rr = 1.25 * (1 - (y - .6) / 2.8); mesh(t, new THREE.SphereGeometry(.07, 6, 5), [0xff4040, 0xffd23a, 0x40a0ff, 0x60e060][i % 4], { x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, ink: false, basic: true }); } }
  return t; }
function bulbs(parent, pts, n, y0 = 0) { const out = []; for (let i = 0; i < n; i++) { const k = i / (n - 1); const p = [lerp3(pts[0], pts[1], k)]; const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4040, 0xffd23a, 0x40a0ff, 0x60e060][i % 4] })); m.position.set(p[0][0], p[0][1] - Math.sin(k * Math.PI * 6) * .06 + y0, p[0][2]); parent.add(m); out.push(m); } return out; }
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function car(color) { const g = new THREE.Group(); scene.add(g);
  box(g, { w: 4.4, h: .8, d: 1.9, x: 0, y: .35, z: 0, color }); box(g, { w: 2.3, h: .7, d: 1.7, x: -.3, y: 1.15, z: 0, color });
  for (const sz of [1, -1]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(2.0, .48), new THREE.MeshBasicMaterial({ color: 0x2a3a50, side: THREE.DoubleSide })); wn.position.set(-.3, 1.48, sz * .86); g.add(wn); }
  for (const [x, z] of [[1.4, .9], [-1.4, .9], [1.4, -.9], [-1.4, -.9]]) { mesh(g, new THREE.CylinderGeometry(.38, .38, .28, 18).rotateX(Math.PI / 2), 0x0e0e12, { x, y: .38, z, ink: 'thin' }); mesh(g, new THREE.CylinderGeometry(.18, .18, .3, 12).rotateX(Math.PI / 2), 0xc8ccd4, { x, y: .38, z, ink: false }); }
  const hl = []; for (const sz of [1, -1]) hl.push(mesh(g, new THREE.SphereGeometry(.13, 8, 6), 0xfff4c0, { x: 2.2, y: .8, z: sz * .65, ink: false })); g.userData.hl = hl; return g; }
function house(parent, x, z, w, h, d, col, roofCol, lights = true) { const H = new THREE.Group(); H.position.set(x, 0, z); parent.add(H); box(H, { w, h, d, x: 0, y: 0, z: 0, color: col });
  const rs = new THREE.Shape(); rs.moveTo(-w / 2 - .4, 0); rs.lineTo(w / 2 + .4, 0); rs.lineTo(0, h * .55); rs.closePath(); mesh(H, new THREE.ExtrudeGeometry(rs, { depth: d + .6, bevelEnabled: false }).translate(0, 0, -(d + .6) / 2), roofCol, { y: h });
  const ss = new THREE.Shape(); ss.moveTo(-w / 2 - .45, -.02); ss.lineTo(-w / 2 + .1, -.02); ss.lineTo(0, h * .55 - .35); ss.lineTo(w / 2 - .1, -.02); ss.lineTo(w / 2 + .45, -.02); ss.lineTo(0, h * .55 + .12); ss.closePath(); mesh(H, new THREE.ExtrudeGeometry(ss, { depth: d + .7, bevelEnabled: false }).translate(0, 0, -(d + .7) / 2), snowM, { y: h + .06, ink: 'thin' });
  if (lights) bulbs(H, [[-w / 2 - .3, h - .05, d / 2 + .32], [w / 2 + .3, h - .05, d / 2 + .32]], Math.round(w * 4));
  return H; }
const glowWin = (c1 = '#ffd98a') => { const [c, x] = cvs(64, 64); x.fillStyle = c1; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#6a4a2a'; x.lineWidth = 6; x.beginPath(); x.moveTo(32, 0); x.lineTo(32, 64); x.moveTo(0, 32); x.lineTo(64, 32); x.stroke(); return tx(c); };
// ---------- HOME (exterior, snowy) ----------
const HO = SETS.home;
{ floor(HO, 300, 300, snowM); box(scene, { w: 300, h: .04, d: 7, x: HO[0], y: 0, z: HO[2] + 7, color: 0xa8aeb8, ink: false, shadow: false }); for (let i = 0; i < 40; i++) box(scene, { w: 300, h: .03, d: .12, x: HO[0], y: .01, z: HO[2] + 5.2 + (i % 2) * 3.6, color: 0xdfe6ee, ink: false, shadow: false }) ;
  box(scene, { w: 300, h: .1, d: 1.8, x: HO[0], y: 0, z: HO[2] + 2.6, color: 0xd8dde4, ink: false });
  const H = new THREE.Group(); H.position.set(HO[0], 0, HO[2] - 3); scene.add(H); world.home = H;
  box(H, { w: 5, h: 2.8, d: 4, x: 0, y: 0, z: 0, color: 0xd8b888 }); for (let i = 0; i < 9; i++) box(H, { w: 5.02, h: .04, d: 4.02, x: 0, y: .3 + i * .3, z: 0, color: 0xc0a070, ink: false });
  const rs = new THREE.Shape(); rs.moveTo(-2.9, 0); rs.lineTo(2.9, 0); rs.lineTo(0, 1.6); rs.closePath(); mesh(H, new THREE.ExtrudeGeometry(rs, { depth: 4.6, bevelEnabled: false }).translate(0, 0, -2.3), 0x8a4a3a, { y: 2.8 });
  const ss = new THREE.Shape(); ss.moveTo(-2.95, -.02); ss.lineTo(-2.4, -.02); ss.lineTo(0, 1.25); ss.lineTo(2.4, -.02); ss.lineTo(2.95, -.02); ss.lineTo(0, 1.72); ss.closePath(); mesh(H, new THREE.ExtrudeGeometry(ss, { depth: 4.7, bevelEnabled: false }).translate(0, 0, -2.35), snowM, { y: 2.86, ink: 'thin' });
  world.door = new THREE.Group(); world.door.position.set(-1.25, 0, 2.03); H.add(world.door); box(world.door, { w: .9, h: 1.9, d: .08, x: .45, y: 0, z: 0, color: 0x8a3a2a }); mesh(world.door, new THREE.SphereGeometry(.05, 8, 6), 0xe8c040, { x: .78, y: .95, z: .08, ink: false });
  { const [c, x] = cvs(128, 128); x.fillStyle = '#2f7a46'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.fillStyle = '#8a3a2a'; x.beginPath(); x.arc(64, 64, 30, 0, 7); x.fill(); x.fillStyle = '#e0483e'; x.fillRect(52, 100, 24, 20); const wr = new THREE.Mesh(new THREE.CircleGeometry(.22, 20), new THREE.MeshBasicMaterial({ map: tx(c), transparent: true })); wr.position.set(.45, 1.55, .06); world.door.add(wr); }
  { const [c, x] = cvs(256, 330); x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 256, 330); x.fillStyle = '#d42a2a'; x.font = '900 44px "DejaVu Sans"'; x.textAlign = 'center'; x.fillText('EVICTION', 128, 80); x.fillText('NOTICE', 128, 130); x.fillStyle = '#3a3a3a'; x.font = '700 24px "DejaVu Sans"'; x.fillText('Pay $1,200 by', 128, 200); x.fillText('Dec. 24 or vacate', 128, 236); x.fillText('the property.', 128, 272);
    world.notice = new THREE.Mesh(new THREE.PlaneGeometry(.42, .54), new THREE.MeshBasicMaterial({ map: tx(c), side: THREE.DoubleSide })); world.notice.position.set(.45, 1.05, .06); world.door.add(world.notice); inked(world.notice, inkThin); }
  world.winMat = new THREE.MeshBasicMaterial({ map: glowWin() }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), world.winMat); win.position.set(1.1, 1.45, 2.03); H.add(win); inked(win, inkThin);
  box(H, { w: 1.5, h: .12, d: 1, x: -.8, y: 0, z: 2.5, color: 0xa88a6a }); world.homeBulbs = bulbs(H, [[-2.7, 2.75, 2.35], [2.7, 2.75, 2.35]], 22);
  for (let i = 0; i < 16; i++) box(scene, { w: .12, h: .8, d: .12, x: HO[0] - 7 + i * .9, y: 0, z: HO[2] + 1.2, color: 0xf4f0e6, ink: 'thin' }); box(scene, { w: 14, h: .1, d: .08, x: HO[0] - .25, y: .6, z: HO[2] + 1.2, color: 0xf4f0e6, ink: 'thin' });
  for (let i = 0; i < 16; i++) mesh(scene, new THREE.SphereGeometry(.12, 8, 6), snowM, { x: HO[0] - 7 + i * .9, y: .85, z: HO[2] + 1.2, ink: false });
  // snowman
  { const s = new THREE.Group(); s.position.set(HO[0] + 3.4, 0, HO[2] - .2); scene.add(s); mesh(s, new THREE.SphereGeometry(.5, 16, 12), snowM, { y: .45 }); mesh(s, new THREE.SphereGeometry(.36, 16, 12), snowM, { y: 1.15 }); mesh(s, new THREE.SphereGeometry(.26, 16, 12), snowM, { y: 1.67 }); mesh(s, new THREE.ConeGeometry(.05, .3, 8).rotateX(Math.PI / 2), 0xff8a2a, { y: 1.67, z: .36, ink: false }); for (const sx of [-.09, .09]) mesh(s, new THREE.SphereGeometry(.035, 6, 5), 0x1c1c22, { x: sx, y: 1.76, z: .23, ink: false }); box(s, { w: .6, h: .06, d: .6, x: 0, y: 1.86, z: 0, color: 0x1c1c22 }); box(s, { w: .36, h: .34, d: .36, x: 0, y: 1.9, z: 0, color: 0x1c1c22 }); box(s, { w: .62, h: .1, d: .3, x: 0, y: 1.42, z: .1, color: 0xe0483e, ink: 'thin' }); }
  for (const [dx, col, rc] of [[-10, 0xb8c8d8, 0x5a5a6a], [10, 0xd8c0a8, 0x6a4a4a], [-19, 0xc8d8b8, 0x4a5a6a], [19, 0xe0c8c8, 0x5a5a6a], [-28, 0xd8d0b8, 0x6a4a4a], [28, 0xc0c8d8, 0x4a4a5a]]) { const nh = house(scene, HO[0] + dx, HO[2] - 4, 6, 3.4, 5, col, rc); const nw = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshBasicMaterial({ map: glowWin() })); nw.position.set(1.4, 1.6, 2.52); nh.add(nw); }
  const r = rng(4); for (let i = 0; i < 12; i++) { const xx = -34 + i * 6.2; if (Math.abs(xx) < 6) continue; pine(scene, HO[0] + xx, HO[2] - 9 - r() * 4, .9 + r() * .5); }
  pine(scene, HO[0] - 4.2, HO[2] - .6, .75, true);
  for (let i = 0; i < 10; i++) mesh(scene, new THREE.SphereGeometry(1.2, 12, 8), snowM, { x: HO[0] - 30 + i * 6.7, y: -.6, z: HO[2] + 3.8, ink: 'thin' });
  world.bank = mesh(scene, new THREE.SphereGeometry(1.8, 16, 10), snowM, { x: HO[0] + 3.2, y: -.5, z: HO[2] + 4.4, ink: 'thin' }); world.bank.scale.set(1.6, .7, 1);
  world.crash = car(0xc02a2a); world.pikeCar = car(0x3a3a44); world.crash.position.y = world.pikeCar.position.y = -80; world.limo2 = world.limo; }
// ---------- INSIDE ----------
const IN = SETS.inside;
{ floor(IN, 14, 10, 0x9a6a44); for (let i = 0; i < 14; i++) box(scene, { w: .03, h: .005, d: 10, x: IN[0] - 6.5 + i, y: .002, z: IN[2], color: 0x7a5034, ink: false, shadow: false });
  wallT(IN, 12, 3.4, -3, 0xe8c89a); box(scene, { w: .2, h: 3.4, d: 7, x: IN[0] - 4.2, y: 0, z: IN[2] + .5, color: 0xdcb888, shadow: false }); box(scene, { w: 12, h: .5, d: .05, x: IN[0], y: 0, z: IN[2] - 2.88, color: 0xb8885a, ink: false });
  { const [c, x] = cvs(128, 128); x.fillStyle = '#e8f0ff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 2, 0, 7); x.fill(); } x.strokeStyle = '#7a5a3a'; x.lineWidth = 10; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 128); x.moveTo(0, 64); x.lineTo(128, 64); x.stroke(); x.strokeRect(0, 0, 128, 128);
    world.inWinDay = tx(c); const [c2, x2] = cvs(128, 128); x2.fillStyle = '#1a2448'; x2.fillRect(0, 0, 128, 128); x2.fillStyle = '#cfd8ff'; for (let i = 0; i < 40; i++) { x2.beginPath(); x2.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 2, 0, 7); x2.fill(); } x2.strokeStyle = '#4a3a2a'; x2.lineWidth = 10; x2.beginPath(); x2.moveTo(64, 0); x2.lineTo(64, 128); x2.moveTo(0, 64); x2.lineTo(128, 64); x2.stroke(); x2.strokeRect(0, 0, 128, 128); world.inWinNight = tx(c2);
    world.inWinMat = new THREE.MeshBasicMaterial({ map: world.inWinDay }); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), world.inWinMat); w.position.set(IN[0] + 1.6, 1.9, IN[2] - 2.88); scene.add(w); inked(w, inkThin); }
  box(scene, { w: 1, h: 2, d: .8, x: IN[0] - 3.4, y: 0, z: IN[2] - 2.4, color: 0xf2f2ee }); box(scene, { w: 2.2, h: .9, d: .7, x: IN[0] - 1.6, y: 0, z: IN[2] - 2.5, color: 0xa86a3a }); box(scene, { w: 2.2, h: .08, d: .72, x: IN[0] - 1.6, y: .9, z: IN[2] - 2.5, color: 0xf2e6d0 });
  box(scene, { w: 1.8, h: .08, d: 1.1, x: IN[0] + .2, y: .78, z: IN[2] - .2, color: 0xc88a4a }); for (const [dx, dz] of [[-.8, -.45], [.8, -.45], [-.8, .45], [.8, .45]]) box(scene, { w: .08, h: .78, d: .08, x: IN[0] + .2 + dx, y: 0, z: IN[2] - .2 + dz, color: 0x7a5a3a });
  world.candle = new THREE.Group(); world.candle.position.set(IN[0] + .2, .82, IN[2] - .2); scene.add(world.candle); mesh(world.candle, new THREE.CylinderGeometry(.06, .06, .3, 12), 0xf8f2e0, { y: .15, ink: 'thin' }); world.candleLight = new THREE.PointLight(0xffa850, 0, 7, 1.6); world.candleLight.position.set(0, .6, 0); world.candle.add(world.candleLight);
  world.soup = new THREE.Group(); world.soup.position.set(IN[0] + .2, .82, IN[2] - .2); scene.add(world.soup); for (const [dx, dz] of [[-.55, .3], [.55, .3], [-.55, -.3], [.55, -.3]]) { mesh(world.soup, new THREE.CylinderGeometry(.14, .1, .1, 14), 0xf4f4f0, { x: dx, y: .05, z: dz, ink: 'thin' }); mesh(world.soup, new THREE.CylinderGeometry(.12, .12, .01, 14), 0xd8803a, { x: dx, y: .1, z: dz, ink: false }); }
  // bent tree
  world.tree = new THREE.Group(); world.tree.position.set(IN[0] + 3.0, 0, IN[2] - 1.8); scene.add(world.tree); box(world.tree, { w: .5, h: .4, d: .5, x: 0, y: 0, z: 0, color: 0xc84a3a }); const tg = new THREE.Group(); tg.rotation.z = -.18; world.tree.add(tg);
  [[.7, .8, .4], [.55, .7, .9], [.38, .6, 1.35]].forEach(([r, h, y]) => mesh(tg, new THREE.ConeGeometry(r, h, 8), 0x3f8a4a, { y: y + h / 2, ink: 'thin' })); { const r = rng(3); for (let i = 0; i < 10; i++) { const a = r() * 6.28, y = .55 + r() * 1.2, rr = .62 * (1 - (y - .4) / 1.7); mesh(tg, new THREE.SphereGeometry(.06, 8, 6), [0xff4040, 0xffd23a, 0x40a0ff][i % 3], { x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, ink: false }); } }
  world.star = mesh(tg, new THREE.OctahedronGeometry(.16, 0), 0xffd23a, { y: 2.08, ink: 'thin' });
  box(scene, { w: 2.2, h: .5, d: .9, x: IN[0] - 2.4, y: 0, z: IN[2] + 2.0, color: 0x6a7aa8 }); box(scene, { w: 2.2, h: .7, d: .25, x: IN[0] - 2.4, y: .5, z: IN[2] + 2.4, color: 0x5a6a98 });
  world.roomLight = new THREE.PointLight(0xfff0d8, 0, 12, 1.2); world.roomLight.position.set(IN[0], 3, IN[2]); scene.add(world.roomLight); }
// ---------- MALL ----------
const MA2 = SETS.mall;
{ const [c, x] = cvs(256, 256); for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { x.fillStyle = (i + k) % 2 ? '#f2e8d8' : '#e2d2bc'; x.fillRect(i * 32, k * 32, 32, 32); } const t = tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 8); const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), new THREE.MeshLambertMaterial({ map: t })); fl.rotation.x = -Math.PI / 2; fl.position.set(MA2[0], 0, MA2[2]); fl.receiveShadow = true; scene.add(fl);
  wallT(MA2, 40, 6, -6, 0xf4ece0); box(scene, { w: 40, h: .3, d: 2, x: MA2[0], y: 3.4, z: MA2[2] - 5, color: 0xe8dcc8 });
  const shops = [['TOY WORLD', '#e0483e', -10], ['GIFT SHOP', '#2f7a46', -3.5], ['CANDY', '#e86aa0', 3], ['SHOES', '#2f5fb8', 9.5]];
  world.shops = {}; shops.forEach(([n, col, dx]) => { const S = new THREE.Group(); S.position.set(MA2[0] + dx, 0, MA2[2] - 5.85); scene.add(S); world.shops[n] = S; box(S, { w: 5.6, h: 3.2, d: .3, x: 0, y: 0, z: 0, color: 0xd8ccb8 }); plane(S, 4.6, 2.3, winTex, 0, 1.4, .17);
    const sg = sign(n, 4, .7, col, '#ffffff', '900 110px "DejaVu Sans"'); sg.position.set(0, 2.85, .2); S.add(sg); inked(sg, inkThin);
    if (n === 'GIFT SHOP') for (let i = 0; i < 5; i++) { const gx = -1.6 + i * .8; mesh(S, new THREE.CylinderGeometry(.18, .22, .12, 14), 0x8a5a3a, { x: gx, y: .9, z: .5, ink: 'thin' }); const gl = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshLambertMaterial({ color: 0xcfeaff, transparent: true, opacity: .8 })); gl.position.set(gx, 1.15, .5); S.add(gl); }
    if (n === 'GIFT SHOP') box(S, { w: 4.4, h: .85, d: .6, x: 0, y: 0, z: .55, color: 0x7a4a2a });
    if (n === 'TOY WORLD') for (let i = 0; i < 6; i++) box(S, { w: .4, h: .4, d: .4, x: -1.8 + i * .7, y: .6, z: .4, color: [0xe0483e, 0xffd23a, 0x40a0ff, 0x60c060][i % 4] });
    if (n === 'CANDY') for (let i = 0; i < 5; i++) mesh(S, new THREE.CylinderGeometry(.05, .05, 1.2, 8), 0xffffff, { x: -1.6 + i * .8, y: .6, z: .4 }); });
  // giant tree
  { const T = pine(scene, MA2[0] - 6, MA2[2] - 1.6, 2.4, true); world.mallTree = T; const st = mesh(T, new THREE.OctahedronGeometry(.25, 0), 0xffd23a, { y: 3.2, ink: 'thin' }); }
  for (let i = 0; i < 6; i++) box(scene, { w: .5, h: .5, d: .5, x: MA2[0] - 7.4 + (i % 3) * .9, y: 0, z: MA2[2] - .2 + Math.floor(i / 3) * .7, color: [0xe0483e, 0x2f7a46, 0x2f5fb8, 0xffd23a][i % 4] });
  // santa platform
  { const P = new THREE.Group(); P.position.set(MA2[0] + 4.5, 0, MA2[2] - 2.6); scene.add(P); world.santaSpot = P; mesh(P, new THREE.CylinderGeometry(2.6, 2.7, .3, 32), 0xf4f4f0, { y: .15 }); mesh(P, new THREE.CylinderGeometry(2.62, 2.62, .05, 32), 0xe0483e, { y: .3, ink: false });
    box(P, { w: 1.4, h: .7, d: 1.1, x: 0, y: .3, z: -.6, color: 0xc8202a }); box(P, { w: 1.4, h: 1.8, d: .3, x: 0, y: .3, z: -1.15, color: 0xc8202a }); box(P, { w: .2, h: .6, d: 1.1, x: -.75, y: 1.0, z: -.6, color: 0xffd23a }); box(P, { w: .2, h: .6, d: 1.1, x: .75, y: 1.0, z: -.6, color: 0xffd23a });
    for (const sx of [-2.2, 2.2]) { const cc = new THREE.Group(); cc.position.set(sx, .3, .6); P.add(cc); for (let k = 0; k < 8; k++) box(cc, { w: .16, h: .25, d: .16, x: 0, y: k * .25, z: 0, color: k % 2 ? 0xffffff : 0xe0483e, ink: false }); }
    const sg = sign("SANTA'S VILLAGE", 3, .55, '#c8202a', '#ffffff', '900 100px "DejaVu Sans"'); sg.position.set(0, 2.9, -1.2); P.add(sg); inked(sg, inkThin); }
  // fountain
  mesh(scene, new THREE.CylinderGeometry(1.4, 1.5, .5, 32), 0xd8d0c4, { x: MA2[0] - 1, y: .25, z: MA2[2] + 1.6 }); mesh(scene, new THREE.CylinderGeometry(1.25, 1.25, .02, 32), 0x7fc8f0, { x: MA2[0] - 1, y: .5, z: MA2[2] + 1.6, ink: false }); mesh(scene, new THREE.CylinderGeometry(.15, .2, 1.2, 12), 0xd8d0c4, { x: MA2[0] - 1, y: .6, z: MA2[2] + 1.6 });
  world.fountain = [MA2[0] - 1, MA2[2] + 1.6];
  // help wanted sign
  { const [c, x] = cvs(300, 400); x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 300, 400); x.strokeStyle = '#c8202a'; x.lineWidth = 16; x.strokeRect(8, 8, 284, 384); x.fillStyle = '#c8202a'; x.font = '900 46px "DejaVu Sans"'; x.textAlign = 'center'; x.fillText('HELP', 150, 80); x.fillText('WANTED', 150, 132); x.fillStyle = '#2f7a46'; x.font = '900 36px "DejaVu Sans"'; x.fillText("SANTA'S ELF", 150, 210); x.fillStyle = '#2b1536'; x.font = '900 54px "DejaVu Sans"'; x.fillText('$15/hr', 150, 300);
    const hs = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), new THREE.MeshBasicMaterial({ map: tx(c), side: THREE.DoubleSide })); hs.position.set(MA2[0] + 1.5, 1.4, MA2[2] + .3); scene.add(hs); inked(hs, inkThin); world.helpSign = hs; box(scene, { w: .06, h: .8, d: .06, x: MA2[0] + 1.5, y: 0, z: MA2[2] + .3, color: 0x3a3a42 }); }
  for (let i = 0; i < 9; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(.3, .08, 6, 16), new THREE.MeshLambertMaterial({ color: 0x2f7a46 })); g.position.set(MA2[0] - 16 + i * 4, 4.6, MA2[2] - 5.8); scene.add(g); }
  bulbs(scene, [[MA2[0] - 18, 5.4, MA2[2] - 5.7], [MA2[0] + 18, 5.4, MA2[2] - 5.7]], 70); }
// ---------- PARTY (Chad's house) ----------
const PA = SETS.party;
{ floor(PA, 60, 60, snowM); const [c0, x0] = cvs(256, 256); for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { x0.fillStyle = (i + k) % 2 ? '#2a2040' : '#3a2a58'; x0.fillRect(i * 32, k * 32, 32, 32); } const t0 = tx(c0); t0.wrapS = t0.wrapT = THREE.RepeatWrapping; t0.repeat.set(4, 3); const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshLambertMaterial({ map: t0 })); fl.rotation.x = -Math.PI / 2; fl.position.set(PA[0], .01, PA[2] - 2); scene.add(fl);
  wallT(PA, 14, 5, -6, 0x4a3a6a); box(scene, { w: .2, h: 5, d: 8, x: PA[0] - 7, y: 0, z: PA[2] - 2, color: 0x4a3a6a, shadow: false }); box(scene, { w: .2, h: 5, d: 8, x: PA[0] + 7, y: 0, z: PA[2] - 2, color: 0x4a3a6a, shadow: false });
  // front wall with big window hole at z+2
  const FW = 0xe8e2d4; box(scene, { w: 4.2, h: 5, d: .3, x: PA[0] - 4.9, y: 0, z: PA[2] + 2, color: FW }); box(scene, { w: 4.2, h: 5, d: .3, x: PA[0] + 4.9, y: 0, z: PA[2] + 2, color: FW }); box(scene, { w: 5.6, h: 1.0, d: .3, x: PA[0], y: 0, z: PA[2] + 2, color: FW }); box(scene, { w: 5.6, h: 1.4, d: .3, x: PA[0], y: 3.6, z: PA[2] + 2, color: FW });
  box(scene, { w: 5.8, h: .12, d: .6, x: PA[0], y: 1.0, z: PA[2] + 2.1, color: 0xffffff }); mesh(scene, new THREE.BoxGeometry(14.6, .3, 1.0), snowM, { x: PA[0], y: 5.0, z: PA[2] + 2.1 });
  bulbs(scene, [[PA[0] - 7, 4.8, PA[2] + 2.3], [PA[0] + 7, 4.8, PA[2] + 2.3]], 40); bulbs(scene, [[PA[0] - 2.8, 3.55, PA[2] + 2.2], [PA[0] + 2.8, 3.55, PA[2] + 2.2]], 16);
  const ban = sign("CHAD'S XMAS BASH", 5, .8, '#ffd23a', '#2b1536', '900 100px "DejaVu Sans"'); ban.position.set(PA[0], 3.9, PA[2] - 5.85); scene.add(ban); inked(ban, inkThin);
  const T = pine(scene, PA[0] - 4.6, PA[2] - 4, 1.9, true); mesh(T, new THREE.OctahedronGeometry(.25, 0), 0xffd23a, { y: 3.2, ink: 'thin' });
  { const F = new THREE.Group(); F.position.set(PA[0] + 3.6, 0, PA[2] - 3.4); scene.add(F); box(F, { w: 1.6, h: .9, d: 1, x: 0, y: 0, z: 0, color: 0xf4f0e6 }); [[.55, .9], [.4, 1.25], [.25, 1.55]].forEach(([r, y]) => mesh(F, new THREE.CylinderGeometry(r, r, .3, 20), 0x6a3a1a, { y })); mesh(F, new THREE.CylinderGeometry(.06, .06, .5, 8), 0x8a5a2a, { y: 1.9 }); }
  { const DJ = new THREE.Group(); DJ.position.set(PA[0] + .6, 0, PA[2] - 5); scene.add(DJ); box(DJ, { w: 2.4, h: 1.1, d: .8, x: 0, y: 0, z: 0, color: 0x1c1c22 }); for (const sx of [-1.8, 1.8]) box(DJ, { w: .8, h: 1.8, d: .7, x: sx, y: 0, z: 0, color: 0x1c1c22 }); const ds = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .5), new THREE.MeshBasicMaterial({ color: 0xff40c0 })); ds.position.set(0, .6, .41); DJ.add(ds); }
  world.disco = mesh(scene, new THREE.SphereGeometry(.4, 16, 12), 0xd8dce8, { x: PA[0], y: 4.3, z: PA[2] - 2, ink: 'thin' });
  world.partyLights = [0xff40c0, 0x40c0ff, 0xffd23a].map((c, i) => { const l = new THREE.PointLight(c, 6, 10, 1.4); l.position.set(PA[0] - 3 + i * 3, 3.5, PA[2] - 2); scene.add(l); return l; });
  for (let i = 0; i < 10; i++) pine(scene, PA[0] - 20 + i * 4.4 + (i > 4 ? 8 : 0) - 4, PA[2] + 3.5 + (i % 3), .9); }
// ---------- NEWS ----------
const NW = SETS.news;
{ floor(NW, 14, 10, 0x1c2440); wallT(NW, 12, 4, -3, 0x24305a); const [c, x] = cvs(512, 288); const g = x.createLinearGradient(0, 0, 0, 288); g.addColorStop(0, '#3a4a6a'); g.addColorStop(1, '#a8b4c8'); x.fillStyle = g; x.fillRect(0, 0, 512, 288); x.fillStyle = '#fff'; for (let i = 0; i < 120; i++) x.fillRect(Math.random() * 512, Math.random() * 288, 3, 3); x.fillStyle = '#e8eef6'; x.beginPath(); x.moveTo(0, 288); for (let i = 0; i <= 10; i++) x.lineTo(i * 52, 220 + Math.sin(i) * 20); x.lineTo(512, 288); x.fill(); x.fillStyle = '#d42a2a'; x.fillRect(0, 0, 512, 50); x.fillStyle = '#fff'; x.font = '900 34px "DejaVu Sans"'; x.fillText('WINTER STORM WARNING', 30, 37);
  plane(scene, 5.2, 2.9, tx(c), NW[0] + 1.4, 2.2, NW[2] - 2.88); box(scene, { w: 3, h: 1, d: 1, x: NW[0] - .6, y: 0, z: NW[2] - .6, color: 0xd8dce8 }); box(scene, { w: 3, h: .1, d: 1.05, x: NW[0] - .6, y: 1.0, z: NW[2] - .6, color: 0x3a5aa8 }); }
