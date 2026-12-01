// Serves the repo to a Playwright page from disk (no web server needed): every request to http://pack.local/ is answered
// with the file at that path under the repo root.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), BASE = 'http://pack.local';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
async function serve(page) {
  await page.route(BASE + '/**', (route) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } });
  });
}
module.exports = { serve, BASE };
