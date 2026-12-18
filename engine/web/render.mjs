import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, a, b, outDir, port = '8765'] = process.argv; const root = process.cwd();
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }).listen(+port);
const frames = (process.argv[7] || '').split(',').filter(Boolean).map(Number);
fs.mkdirSync(outDir, { recursive: true });
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const pg = await br.newPage({ viewport: { width: +(process.env.W || 1080), height: +(process.env.H || 1920) } });
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
await pg.goto(`http://localhost:${port}/index.html?w=${process.env.W || 1080}&h=${process.env.H || 1920}`);
try { await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 120000 }); } catch (e) { }
const err = await pg.evaluate(() => window.err); if (err) { console.log('ERR', err); process.exit(1); }
const list = frames.length ? frames : Array.from({ length: +b - +a }, (_, i) => +a + i);
const t0 = Date.now();
for (const f of list) { const fn = path.join(outDir, String(f).padStart(5, '0') + '.jpg'); if (process.env.RESUME && fs.existsSync(fn)) continue; let d; try { d = await pg.evaluate(f => window.renderFrame(f), f); } catch (e) { console.log('FAIL', f, String(e).slice(0, 400)); process.exit(2); } fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64')); if (f % 25 === 0) console.log(f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
await br.close(); srv.close();
