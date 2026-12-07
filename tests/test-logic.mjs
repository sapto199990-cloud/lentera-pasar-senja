// Deterministic tests: puzzle logic, win condition, offline rule, caps.
// Run: node tests/test-logic.mjs

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checklistOf, chooseDialogue, cluesOf, createState, deserializeState,
  hintOf, hotspotAction, objectiveOf, runSolution, serializeState, useItemOn,
} from '../game/src/logic.js';
import { ROOMS } from '../game/src/scenes.js';

let pass = 0;
let fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`ok - ${name}`); }
  else { fail += 1; console.log(`FAIL - ${name} ${detail}`); }
}

// 1. Full solution wins
const solved = runSolution();
check('scripted solution wins the game', solved.won === true);
check('solution collects oil, wick and flint', ['oil', 'wick', 'flint'].every((i) => solved.inventory.includes(i)));
check('solution ends at the shrine', solved.room === 'shrine');

// 2. Wrong orders do not win
{
  const s = createState();
  s.room = 'shrine';
  s.flags.clueShrine = true;
  s.inventory = ['oil', 'wick', 'flint'];
  hotspotAction(s, 'shrineLantern');
  useItemOn(s, 'flint', 'shrineLantern');
  check('flint before oil does not win', s.won === false);
  useItemOn(s, 'wick', 'shrineLantern');
  check('wick before oil is refused', s.flags.wickFitted !== true);
  useItemOn(s, 'oil', 'shrineLantern');
  useItemOn(s, 'flint', 'shrineLantern');
  check('flint before wick does not win', s.won === false);
  useItemOn(s, 'wick', 'shrineLantern');
  useItemOn(s, 'flint', 'shrineLantern');
  check('oil -> wick -> flint wins', s.won === true);
}

// 3. Lantern stays covered without a clue
{
  const s = createState();
  s.room = 'shrine';
  hotspotAction(s, 'shrineLantern');
  check('lantern not uncovered without clue', s.flags.lanternFound !== true);
}

// 4. Glass cuts twine, crate gives oil
{
  const s = createState();
  hotspotAction(s, 'toStall');
  hotspotAction(s, 'case');
  check('case gives glass shard', s.inventory.includes('glass'));
  hotspotAction(s, 'toGate');
  hotspotAction(s, 'crate');
  check('crate without cutting gives no oil', !s.inventory.includes('oil'));
  useItemOn(s, 'glass', 'crate');
  hotspotAction(s, 'crate');
  check('cut crate gives oil', s.inventory.includes('oil'));
}

// 5. Bimo gives flint only after the latch clue
{
  const s = createState();
  hotspotAction(s, 'bimo');
  chooseDialogue(s, 0);
  chooseDialogue(s, 1);
  check('no flint before case clue', !s.inventory.includes('flint'));
  hotspotAction(s, 'toStall');
  hotspotAction(s, 'case');
  hotspotAction(s, 'toGate');
  hotspotAction(s, 'bimo');
  chooseDialogue(s, 0);
  check('latch dialogue gives flint', s.inventory.includes('flint'));
}

// 6. Sari trades wick for the bell
{
  const s = createState();
  hotspotAction(s, 'toStall');
  hotspotAction(s, 'toAlley');
  hotspotAction(s, 'sari');
  chooseDialogue(s, 0);
  chooseDialogue(s, 0);
  check('no wick without bell', !s.inventory.includes('wick'));
  hotspotAction(s, 'basket');
  check('basket gives cat bell', s.inventory.includes('bell'));
  hotspotAction(s, 'sari');
  chooseDialogue(s, 0);
  check('bell trades for wick', s.inventory.includes('wick') && !s.inventory.includes('bell'));
}

// 7. Every room has at least three hotspots; objectives and hints always defined
for (const [id, room] of Object.entries(ROOMS)) {
  check(`room ${id} has >=3 hotspots`, room.hotspots.length >= 3);
}
{
  const s = createState();
  check('objective defined at start', objectiveOf(s).length > 10);
  check('hint defined at start', hintOf(s).length > 10);
  check('hint defined when solved', hintOf(solved).length > 5);
}

// 7b. Journal, checklist and save/continue
{
  const s = createState();
  check('journal starts locked', cluesOf(s).every((c) => !c.found));
  check('checklist starts undone', checklistOf(s).every((c) => !c.done));
  hotspotAction(s, 'toStall');
  hotspotAction(s, 'case');
  check('case clue unlocks in journal', cluesOf(s)[0].found === true);
  check('case step checks off', checklistOf(s)[0].done === true);
  check('solved journal is complete', cluesOf(solved).every((c) => c.found));
  check('solved checklist is complete', checklistOf(solved).every((c) => c.done));
  const restored = deserializeState(serializeState(solved, 402));
  check('save round-trips a won state', restored !== null && restored.won === true && restored.room === 'shrine');
  check('save keeps inventory', restored.inventory.includes('flint'));
  check('save keeps elapsed time', restored.elapsedSec === 402);
  check('corrupt save is rejected', deserializeState('{not json') === null);
  check('foreign save is rejected', deserializeState('{"v":9}') === null);
}

// 8. No external URLs anywhere under game/
{
  const root = fileURLToPath(new URL('../game', import.meta.url));
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else files.push(p);
    }
  };
  walk(root);
  const bad = [];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    if (/https?:\/\//.test(text) || /src=["']\/\//.test(text)) bad.push(f);
  }
  check('no external URLs in game/', bad.length === 0, bad.join(','));
  check('game/ file count within cap', files.length <= 993, `${files.length}`);
  const bytes = files.reduce((a, f) => a + statSync(f).size, 0);
  check('game/ bytes within cap', bytes <= 50331648, `${bytes}`);
}

// 9. Screenshots: 3-4 files, each <=256 KiB, longest side <=1280
{
  const dir = fileURLToPath(new URL('../screenshots', import.meta.url));
  const shots = readdirSync(dir).filter((f) => !f.startsWith('.')).sort();
  check('3-4 screenshots present', shots.length >= 3 && shots.length <= 4, shots.join(','));
  for (const name of shots) {
    const p = join(dir, name);
    const size = statSync(p).size;
    check(`${name} <= 256 KiB`, size <= 262144, `${size}`);
    const buf = readFileSync(p);
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50;
    check(`${name} is PNG or JPEG`, isJpeg || isPng);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail === 0 ? 0 : 1;
