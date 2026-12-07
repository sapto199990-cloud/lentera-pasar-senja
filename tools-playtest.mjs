// Automated playtest: drives the real game with mouse clicks from title
// screen to the win screen, asserting state after each puzzle step.
// Run: node tools-playtest.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
const corePath = process.env.PUPPETEER_CORE_PATH
  ?? `${process.env.HOME}/workspace/makefun-kit/point-click-kit/tools/node_modules/puppeteer-core`;
const puppeteer = require(corePath);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const browser = await puppeteer.launch({
  pipe: true,
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? '/opt/hatch/bin/hatch-chromium-sandbox',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,720'],
});
let failed = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = new URL(req.url());
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(here, 'game', path);
    if (existsSync(file)) req.respond({ status: 200, contentType: MIME[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
    else req.respond({ status: 404, body: 'not found' });
  });
  await page.goto('http://game.local/', { waitUntil: 'load', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 600));

  const click = async (x, y) => { await page.mouse.click(x, y); await new Promise((r) => setTimeout(r, 250)); };
  const waitState = async (expr, label) => {
    try {
      await page.waitForFunction(`window.__lentera && (${expr})`, { timeout: 9000 });
      console.log(`ok - ${label}`);
    } catch {
      failed += 1;
      const s = await page.evaluate(() => JSON.stringify(window.__lentera.state));
      console.log(`FAIL - ${label} :: ${s}`);
    }
  };
  const slot = (i) => [240 + i * 104 + 46, 662];
  const choice = async () => { await click(640, 341); }; // single-choice pill centre (CHOICE_BOX)

  await click(640, 526); // Start
  await waitState(`__lentera.state.room === 'gate'`, 'game starts at gate');

  await click(1155, 430); // to lantern stall
  await waitState(`__lentera.state.room === 'stall'`, 'walked to lantern stall');
  await click(640, 405); // display case
  await waitState(`__lentera.state.inventory.includes('glass')`, 'case gives glass shard');

  await click(85, 430); // back to gate
  await waitState(`__lentera.state.room === 'gate'`, 'back at gate');
  await click(...slot(0)); // select glass
  await click(265, 444); // cut crate twine (crate raised clear of the dialogue panel in rev9)
  await waitState(`__lentera.state.flags.crateCut === true`, 'glass cuts crate twine');
  await click(265, 444); // open crate
  await waitState(`__lentera.state.inventory.includes('oil')`, 'crate gives lantern oil');

  await click(885, 395); // talk to Bimo
  await waitState(`__lentera.state.dialogue === 'bimo_latch'`, 'latch dialogue opens');
  await choice();
  await waitState(`__lentera.state.inventory.includes('flint')`, 'Bimo gives flint');

  await click(1155, 430);
  await waitState(`__lentera.state.room === 'stall'`, 'to stall again');
  await click(1190, 430); // tea alley
  await waitState(`__lentera.state.room === 'alley'`, 'walked to tea alley');
  await click(635, 470); // basket
  await waitState(`__lentera.state.inventory.includes('bell')`, 'basket gives cat bell');
  await click(355, 395); // Sari
  await waitState(`__lentera.state.dialogue === 'sari_give'`, 'Sari bell dialogue opens');
  await choice();
  await waitState(`__lentera.state.inventory.includes('wick')`, 'Sari trades wick for bell');
  await click(975, 468); // footprints (visible band above the dialogue box)
  await waitState(`__lentera.state.flags.clueShrine === true`, 'footprints give shrine clue');

  await click(1205, 410); // shrine steps
  await waitState(`__lentera.state.room === 'shrine'`, 'walked to shrine');
  await click(640, 360); // uncover lantern
  await waitState(`__lentera.state.flags.lanternFound === true`, 'lantern uncovered');
  await click(...slot(1)); // oil (glass, oil, wick, flint)
  await click(640, 360);
  await waitState(`__lentera.state.flags.oilPoured === true`, 'oil poured');
  await click(...slot(3)); // wick (inventory: glass, oil, flint, wick)
  await click(640, 360);
  await waitState(`__lentera.state.flags.wickFitted === true`, 'wick fitted');
  await click(...slot(2)); // flint
  await click(640, 360);
  await waitState(`__lentera.state.won === true`, 'flint lights the lantern: WIN');

  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: '/tmp/playtest-win.jpg', type: 'jpeg', quality: 82 });
  const clicks = await page.evaluate(() => window.__lentera.state.clicks);
  console.log(`playtest clicks recorded: ${clicks}`);
} finally {
  await browser.close();
}
console.log(failed === 0 ? 'PLAYTEST PASSED' : `PLAYTEST FAILED (${failed})`);
process.exitCode = failed === 0 ? 0 : 1;
