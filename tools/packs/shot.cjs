// node tools/packs/shot.cjs "<query>" <out.png | out dir with &single=1>
const { chromium } = require('playwright'); const { serve, BASE } = require('./serve.cjs'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const p = await b.newPage(); await serve(p);
  p.on('pageerror', (e) => { console.log('ERR', e.message); process.exit(1); }); p.on('console', (m) => { if (m.type() === 'error') console.log('C', m.text().slice(0, 200)); });
  await p.goto(BASE + '/tools/packs/preview.html?' + process.argv[2]); await p.waitForFunction(() => window.__done, null, { timeout: 600000 });
  const one = await p.evaluate(() => window.__png), many = await p.evaluate(() => window.__pngs);
  if (one) fs.writeFileSync(process.argv[3], Buffer.from(one.split(',')[1], 'base64'));
  if (many) { fs.mkdirSync(process.argv[3], { recursive: true }); for (const [n, d] of many) fs.writeFileSync(path.join(process.argv[3], `${(process.argv[2].match(/prefix=([A-Za-z_]+)/) || [0, 'KP_'])[1]}${n}.png`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
