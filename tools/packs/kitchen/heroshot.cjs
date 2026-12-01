const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('C', m.text().slice(0, 200)); });
  await p.goto('http://localhost:8123/tools/packs/kitchen/hero.html?' + process.argv[2]); await p.waitForFunction(() => window.__done, null, { timeout: 600000 });
  fs.writeFileSync(process.argv[3], Buffer.from((await p.evaluate(() => window.__png)).split(',')[1], 'base64')); await b.close(); })();
