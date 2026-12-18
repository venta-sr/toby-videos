import * as THREE from 'three';
export { THREE };
const _q = new URLSearchParams(location.search);
export const W = +(_q.get('w') || 1080), H = +(_q.get('h') || 1920); // 1080x1920 = Shorts, 1920x1080 = long video
export const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(40, W / H, 0.3, 1200);
export const out = document.createElement('canvas'); out.width = W; out.height = H;
const octx = out.getContext('2d');

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sstep = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const back = t => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---------- toon material + ink ----------
const gm = (() => { const c = document.createElement('canvas'); c.width = 3; c.height = 1; const x = c.getContext('2d'); ['#8c8c8c', '#d2d2d2', '#ffffff'].forEach((s, i) => { x.fillStyle = s; x.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; })();
export function mat(color, o = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: gm, ...o }); }
const inkVS = `attribute vec3 hn; uniform float px; uniform vec2 res;
void main(){ vec4 pos=vec4(position,1.); vec3 nn=hn;
#ifdef USE_INSTANCING
 pos=instanceMatrix*pos; nn=mat3(instanceMatrix)*hn;
#endif
 vec4 p=projectionMatrix*modelViewMatrix*pos; vec3 n=normalize(normalMatrix*nn); vec4 q=projectionMatrix*vec4(n,0.);
 vec2 d=normalize(q.xy+vec2(1e-5)); p.xy+=d*(px*2./res)*p.w; gl_Position=p; }`;
const inkFS = `uniform vec3 col; void main(){ gl_FragColor=vec4(col,1.); }`;
const mkInk = px => new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, uniforms: { px: { value: px }, res: { value: new THREE.Vector2(W, H) }, col: { value: new THREE.Color(0x1c0f24) } }, vertexShader: inkVS, fragmentShader: inkFS });
export const inkMat = mkInk(3.0), inkThin = mkInk(1.6), inkFat = mkInk(4.2);
export function addHN(g) {
  if (g.attributes.hn) return g;
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), k = i => `${Math.round(p.getX(i) * 400)},${Math.round(p.getY(i) * 400)},${Math.round(p.getZ(i) * 400)}`;
  for (let i = 0; i < p.count; i++) { const key = k(i); let a = m.get(key); if (!a) { a = [0, 0, 0]; m.set(key, a); } a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  const hn = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const a = m.get(k(i)); const l = Math.hypot(a[0], a[1], a[2]) || 1; hn[i * 3] = a[0] / l; hn[i * 3 + 1] = a[1] / l; hn[i * 3 + 2] = a[2] / l; }
  g.setAttribute('hn', new THREE.BufferAttribute(hn, 3)); return g;
}
export function inked(mesh, w = inkMat) {
  addHN(mesh.geometry);
  let h;
  if (mesh.isInstancedMesh) { h = new THREE.InstancedMesh(mesh.geometry, w, mesh.count); h.instanceMatrix = mesh.instanceMatrix; h.frustumCulled = false; }
  else h = new THREE.Mesh(mesh.geometry, w);
  h.castShadow = false; h.receiveShadow = false; mesh.add(h); mesh.userData.hull = h; return mesh;
}
export function tboxGeo(w, h, d, tile = 8) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * s[f][0] / tile, uv.getY(i) * s[f][1] / tile); }
  return g;
}
export function box(parent, { w = 1, h = 1, d = 1, x = 0, y = 0, z = 0, map = null, color = 0xffffff, tile = 8, ink = true, shadow = true, ry = 0, o = {} }) {
  const m = new THREE.Mesh(tboxGeo(w, h, d, tile), mat(color, { map, ...o }));
  m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true;
  if (ink) inked(m, ink === 'thin' ? inkThin : inkMat);
  parent.add(m); return m;
}
export function mesh(parent, geo, color, { x = 0, y = 0, z = 0, ink = true, o = {}, shadow = true, map = null } = {}) {
  const m = new THREE.Mesh(geo, mat(color, { map, ...o })); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true;
  if (ink) inked(m, ink === 'thin' ? inkThin : ink === 'fat' ? inkFat : inkMat);
  parent.add(m); return m;
}

// ---------- painted textures (flat with dark seams) ----------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, repeat = true) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
export const paint = {
  concrete(seed = 1, base = '#d4cfc0', seam = '#9a9484') {
    const [c, x] = cv(256, 256), r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i++) { x.fillStyle = r() < .5 ? 'rgba(120,112,96,.18)' : 'rgba(255,255,255,.18)'; x.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 3); }
    x.fillStyle = seam; for (let j = 0; j < 4; j++) { x.fillRect(0, j * 64, 256, 4); const off = (j % 2) * 64; for (let i = 0; i < 2; i++) x.fillRect(off + i * 128, j * 64, 4, 64); }
    return tex(c);
  },
  rock(seed = 1, pal = ['#cf7a43', '#bb6636', '#e0a361', '#a9532e']) {
    const [c, x] = cv(256, 256), r = rng(seed); let y = 0, i = 0;
    while (y < 256) { const h = 22 + r() * 40; x.fillStyle = pal[i++ % pal.length]; x.fillRect(0, y, 256, h); x.fillStyle = 'rgba(70,30,15,.55)'; x.fillRect(0, y, 256, 4); for (let k = 0; k < 9; k++) { x.fillStyle = r() < .5 ? 'rgba(255,230,190,.22)' : 'rgba(80,30,10,.22)'; x.fillRect(r() * 256, y + 6 + r() * (h - 10), 8 + r() * 26, 3); } if (r() < .7) { x.fillStyle = 'rgba(70,30,15,.5)'; x.fillRect(r() * 256, y, 4, h * (.4 + r() * .5)); } y += h; }
    return tex(c);
  },
  sand(seed = 1) { const [c, x] = cv(256, 256), r = rng(seed); x.fillStyle = '#efd39b'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { x.fillStyle = r() < .5 ? '#d9b676' : '#fbe6b8'; const s = 2 + r() * 4; x.fillRect(r() * 256, r() * 256, s, s * .6); } for (let i = 0; i < 18; i++) { x.fillStyle = '#c59a58'; x.beginPath(); x.ellipse(r() * 256, r() * 256, 7 + r() * 8, 4 + r() * 3, 0, 0, 7); x.fill(); } return tex(c); },
  water(seed = 1, a = '#3ca5ea', b = '#a9e2ff') { const [c, x] = cv(256, 256), r = rng(seed); x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.strokeStyle = b; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 14; i++) { const px = r() * 256, py = r() * 256; x.beginPath(); x.moveTo(px - 30, py); x.quadraticCurveTo(px - 15, py - 9, px, py); x.quadraticCurveTo(px + 15, py + 9, px + 30, py); x.stroke(); } return tex(c); },
  planks(seed = 1) { const [c, x] = cv(256, 256), r = rng(seed); for (let j = 0; j < 4; j++) { x.fillStyle = ['#c08a52', '#b47c46', '#c99660'][j % 3]; x.fillRect(0, j * 64, 256, 64); x.fillStyle = '#5a3418'; x.fillRect(0, j * 64, 256, 5); for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(70,40,15,.3)'; x.fillRect(r() * 256, j * 64 + 8 + r() * 46, 30 + r() * 50, 2); } } return tex(c); },
  sign(text, bg = '#f6e7a8', fg = '#2b1536', w = 512, h = 256, fs = 110, sub = null) {
    const [c, x] = cv(w, h); x.fillStyle = '#5a3418'; x.fillRect(0, 0, w, h); x.fillStyle = bg; x.fillRect(12, 12, w - 24, h - 24); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `900 ${fs}px "DejaVu Sans", Arial, sans-serif`; x.fillText(text, w / 2, sub ? h * .38 : h / 2 + 4);
    if (sub) { x.font = `800 ${fs * .42}px "DejaVu Sans", Arial, sans-serif`; x.fillText(sub, w / 2, h * .74); }
    return tex(c, false);
  },
  stripes(a = '#ffcf33', b = '#2b1536') { const [c, x] = cv(128, 128); x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b; for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 0); x.lineTo(i * 32 + 16 + 128, 128); x.lineTo(i * 32 + 128, 128); x.fill(); } return tex(c); },
};

// ---------- FX sprite textures ----------
function fxTex(draw) { const [c, x] = cv(128, 128); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const OL = '#2b1536';
function blob(x, fill, out = true, pts = 7, r0 = 44, seed = 3) { const r = rng(seed); x.beginPath(); for (let i = 0; i < pts; i++) { const a = i / pts * Math.PI * 2, rr = r0 * (.75 + r() * .3); const cx = 64 + Math.cos(a) * rr * .7, cy = 64 + Math.sin(a) * rr * .7; x.arc(cx, cy, r0 * .38, 0, 7); } x.fillStyle = fill; if (out) { x.lineWidth = 9; x.strokeStyle = OL; x.stroke(); } x.fill(); }
export const FX = {
  puff: fxTex(x => { x.fillStyle = '#fff'; x.strokeStyle = OL; x.lineWidth = 7; const cs = [[64, 70, 34], [38, 76, 24], [90, 76, 24], [52, 48, 22], [80, 50, 22]]; cs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); }); cs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); }),
  dust: fxTex(x => { x.fillStyle = '#e2c590'; x.strokeStyle = OL; x.lineWidth = 7; const cs = [[64, 70, 34], [38, 76, 24], [90, 76, 24], [52, 48, 22], [80, 50, 22]]; cs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); }); cs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); }),
  steam: fxTex(x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  heat: fxTex(x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, 'rgba(255,230,120,1)'); g.addColorStop(.5, 'rgba(255,110,40,.8)'); g.addColorStop(1, 'rgba(255,60,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  snow: fxTex(x => { x.strokeStyle = '#eaf8ff'; x.lineWidth = 8; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.beginPath(); x.moveTo(64 - Math.cos(a) * 46, 64 - Math.sin(a) * 46); x.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); x.stroke(); } x.strokeStyle = '#6ac3ff'; x.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.beginPath(); x.moveTo(64 - Math.cos(a) * 40, 64 - Math.sin(a) * 40); x.lineTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); x.stroke(); } }),
  spark: fxTex(x => { x.fillStyle = '#ffe36a'; x.strokeStyle = OL; x.lineWidth = 6; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 18 : 52; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.stroke(); x.fill(); }),
  chip: fxTex(x => { x.fillStyle = '#c9c3b3'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.moveTo(30, 90); x.lineTo(60, 28); x.lineTo(100, 78); x.lineTo(64, 100); x.closePath(); x.stroke(); x.fill(); }),
  drop: fxTex(x => { x.fillStyle = '#7fd2ff'; x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.moveTo(64, 14); x.quadraticCurveTo(100, 66, 82, 92); x.quadraticCurveTo(64, 112, 46, 92); x.quadraticCurveTo(28, 66, 64, 14); x.closePath(); x.stroke(); x.fill(); }),
  blue: fxTex(x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, 'rgba(210,250,255,1)'); g.addColorStop(.5, 'rgba(60,170,255,.85)'); g.addColorStop(1, 'rgba(20,100,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  zzz: fxTex(x => { x.font = '900 90px "DejaVu Sans", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = OL; x.strokeText('Z', 64, 66); x.fillStyle = '#fff'; x.fillText('Z', 64, 66); }),
  q: fxTex(x => { x.font = '900 100px "DejaVu Sans", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = OL; x.strokeText('?', 64, 66); x.fillStyle = '#ffe36a'; x.fillText('?', 64, 66); }),
  bulb: fxTex(x => { x.fillStyle = '#ffe36a'; x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.arc(64, 52, 32, 0, 7); x.stroke(); x.fill(); x.fillStyle = '#9aa3ad'; x.fillRect(48, 82, 32, 22); x.strokeRect(48, 82, 32, 22); x.strokeStyle = '#ffb200'; x.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .7; x.beginPath(); x.moveTo(64 + Math.cos(a) * 42, 52 + Math.sin(a) * 42); x.lineTo(64 + Math.cos(a) * 58, 52 + Math.sin(a) * 58); x.stroke(); } }),
};
const sprites = [];
for (let i = 0; i < 420; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.puff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); sprites.push(s); }
export function drawFx(list) { // list of {tex,x,y,z,s,a,rot,col}
  let n = 0; for (const p of list) { if (n >= sprites.length) break; const s = sprites[n++]; s.visible = true; s.material.map = FX[p.tex]; s.material.opacity = p.a ?? 1; s.material.rotation = p.rot || 0; s.material.color.set(p.col ?? 0xffffff); s.position.set(p.x, p.y, p.z); s.scale.set(p.s, p.s * (p.sy || 1), 1); s.material.needsUpdate = false; }
  for (; n < sprites.length; n++) sprites[n].visible = false;
}

// ---------- sky, lights ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() } };
export const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 top,hor,sunCol,sunDir;varying vec3 d;void main(){float h=clamp(d.y*1.5+0.04,0.,1.);vec3 c=mix(hor,top,pow(h,0.7));float s=max(dot(d,sunDir),0.);c+=sunCol*(smoothstep(.9985,.9992,s)*1.4+pow(s,24.)*0.22);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
export const hemi = new THREE.HemisphereLight(0xffffff, 0xaaaaaa, 1.4); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(sun, sun.target);
scene.fog = new THREE.Fog(0xcfeaff, 120, 420);
const cloudTex = fxTex(x => { x.clearRect(0, 0, 128, 128); });
export const LIGHTS = {
  day: { top: '#4aa8f5', hor: '#cdeeff', fog: '#cdeeff', hs: '#cfeaff', hg: '#d9ae78', hi: 1.5, sun: '#fff0d2', si: 2.3, az: 35, el: 52, fn: 140, ff: 480 },
  golden: { top: '#4a64c8', hor: '#ffb26a', fog: '#f9bb83', hs: '#ffd9b0', hg: '#b9784a', hi: 1.35, sun: '#ffb774', si: 2.5, az: 62, el: 17, fn: 120, ff: 430 },
  hot: { top: '#ee6a52', hor: '#ffd18a', fog: '#ffc58a', hs: '#ffd7b0', hg: '#d98a58', hi: 1.45, sun: '#ffd6a0', si: 2.4, az: 30, el: 55, fn: 110, ff: 380 },
  cool: { top: '#1e3f86', hor: '#79b0ee', fog: '#7fb1ea', hs: '#a8cdff', hg: '#4b6190', hi: 1.55, sun: '#d4e6ff', si: 1.9, az: 50, el: 45, fn: 100, ff: 360 },
};
const colL = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
export function applyLight(la, lb, t, center = [0, 0, 0], R = 70) {
  const A = LIGHTS[la], B = LIGHTS[lb || la], m = lb ? t : 0;
  skyU.top.value.copy(colL(A.top, B.top, m)); skyU.hor.value.copy(colL(A.hor, B.hor, m));
  const fc = colL(A.fog, B.fog, m); scene.fog.color.copy(fc); scene.fog.near = lerp(A.fn, B.fn, m); scene.fog.far = lerp(A.ff, B.ff, m);
  hemi.color.copy(colL(A.hs, B.hs, m)); hemi.groundColor.copy(colL(A.hg, B.hg, m)); hemi.intensity = lerp(A.hi, B.hi, m);
  sun.color.copy(colL(A.sun, B.sun, m)); sun.intensity = lerp(A.si, B.si, m);
  const az = lerp(A.az, B.az, m) * Math.PI / 180, el = lerp(A.el, B.el, m) * Math.PI / 180;
  const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  sun.position.set(center[0] + d.x * 160, center[1] + d.y * 160, center[2] + d.z * 160); sun.target.position.set(...center);
  const sc = sun.shadow.camera; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 20; sc.far = 400; sc.updateProjectionMatrix();
  skyU.sunDir.value.copy(d); skyU.sunCol.value.copy(colL(A.sun, B.sun, m));
}

// ---------- character cards ----------
export class Card {
  constructor(h = 2.25) {
    this.h = h; this.c = document.createElement('canvas'); this.c.width = 600; this.c.height = 1000; this.ctx = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8; this.t.minFilter = THREE.LinearMipmapLinearFilter;
    const g = new THREE.PlaneGeometry(h * .6, h); g.translate(0, h / 2, 0);
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: .4, side: THREE.DoubleSide }));
    this.m.renderOrder = 2; scene.add(this.m); this.key = ''; this.m.visible = false;
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(h * .32, 24), new THREE.MeshBasicMaterial({ color: 0x1c0f24, transparent: true, opacity: .3, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.visible = false; scene.add(this.blob);
  }
  hide() { this.m.visible = false; this.blob.visible = false; }
}

// ---------- compose + output ----------
export function present(flash = 0, vig = .32, ov = null) {
  octx.save(); octx.filter = 'saturate(1.14) contrast(1.05)'; octx.drawImage(glc, 0, 0); octx.restore();
  const g = octx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(20,6,28,0)'); g.addColorStop(1, `rgba(20,6,28,${vig})`); octx.fillStyle = g; octx.fillRect(0, 0, W, H);
  if (ov) ov(octx);
  if (flash > 0) { octx.fillStyle = `rgba(255,255,255,${flash})`; octx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', 0.93);
}
