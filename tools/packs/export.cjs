// node tools/packs/export.cjs <pack> <out dir> [only,names]  (needs the dev server on :8123 at the repo root)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const pack = process.argv[2], out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const p = await b.newPage();
  p.on('pageerror', (e) => { console.log('ERR', e.message); process.exit(1); }); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('C', m.text().slice(0, 300)); });
  await p.goto(`http://localhost:8123/tools/packs/export.html?pack=${pack}` + (process.argv[4] ? '&only=' + process.argv[4] : '')); await p.waitForFunction(() => window.__done, null, { timeout: 600000 });
  const res = await p.evaluate(() => window.__out); const stats = {};
  for (const [n, d, s] of res) { fs.writeFileSync(path.join(out, `${n}.glb`), Buffer.from(d, 'base64')); stats[n] = s; console.log(n, Math.round(s.tris), 'tris', s.size.join('x'), s.mats.length, 'mats'); }
  fs.writeFileSync(path.join(out, '..', 'stats.json'), JSON.stringify(stats, null, 1)); await b.close(); })();
