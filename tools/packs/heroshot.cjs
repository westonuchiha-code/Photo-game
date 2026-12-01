// node tools/packs/heroshot.cjs <pack> "<query>" <out.png>
const { chromium } = require('playwright'); const { serve, BASE } = require('./serve.cjs'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const p = await b.newPage(); await serve(p);
  p.on('pageerror', (e) => { console.log('ERR', e.message); process.exit(1); }); p.on('console', (m) => { if (m.type() === 'error') console.log('C', m.text().slice(0, 200)); });
  await p.goto(`${BASE}/tools/packs/${process.argv[2]}/hero.html?` + process.argv[3]); await p.waitForFunction(() => window.__done, null, { timeout: 600000 });
  fs.writeFileSync(process.argv[4], Buffer.from((await p.evaluate(() => window.__png)).split(',')[1], 'base64')); await b.close(); })();
