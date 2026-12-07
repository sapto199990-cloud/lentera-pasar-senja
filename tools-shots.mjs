// Takes the 4 entry screenshots with headless Chrome (puppeteer-core):
// real renders of the game's own code at its ?shot= staging states.
// The sandboxed browser has no network, so game files are served to it
// through request interception straight from disk.
// Run: node tools-shots.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
const corePath = process.env.PUPPETEER_CORE_PATH
  ?? `${process.env.HOME}/workspace/makefun-kit/point-click-kit/tools/node_modules/puppeteer-core`;
const puppeteer = require(corePath);

const shots = JSON.parse(readFileSync(`${here}shots.json`, 'utf8'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const browser = await puppeteer.launch({
  pipe: true,
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? '/opt/hatch/bin/hatch-chromium-sandbox',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,720'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = new URL(req.url());
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(here, 'game', path);
    if (existsSync(file)) {
      req.respond({ status: 200, contentType: MIME[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
    } else {
      req.respond({ status: 404, body: 'not found' });
    }
  });
  for (const shot of shots) {
    await page.goto(`http://game.local/${shot.query}`, { waitUntil: 'load', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: `${here}screenshots/${shot.name}`, type: 'jpeg', quality: 82 });
    console.log(`shot ${shot.name}`);
  }
} finally {
  await browser.close();
}
