// Browser shell: input, walking, typewriter dialogue, screenshot staging.

import { chooseDialogue, createState, deserializeState, examineItem, hintOf, hotspotAction, objectiveOf, serializeState, useItemOn } from './logic.js';
import { DIALOGUES } from './scenes.js';
import { choicePill, draw, hotspotRects, H, W } from './render.js';
import { setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const staged = shot ? stageShot(shot) : null;

let state = staged ? staged.state : createState();
const ui = {
  time: 0,
  raniX: staged ? staged.raniX : 640,
  targetX: null,
  pending: null,
  walking: false,
  flip: false,
  hoverId: null,
  kbId: null,
  hoverChoice: -1,
  showLabels: staged ? staged.showLabels : false,
  title: staged ? staged.title : true,
  typeText: '',
  typeShown: 0,
  toast: '',
  toastUntil: 0,
  muted: false,
  objective: '',
  dialogueNode: null,
  elapsed: '0:00',
  buttons: [],
  startBtn: null,
  continueBtn: null,
  journal: staged ? !!staged.journal : false,
  hasSave: false,
};

const SAVE_KEY = 'lentera-pasar-senja-save';
function readSave() {
  if (shot) return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserializeState(raw) : null;
  } catch {
    return null;
  }
}
function writeSave() {
  if (shot) return;
  try {
    if (state.won) localStorage.removeItem(SAVE_KEY);
    else localStorage.setItem(SAVE_KEY, serializeState(state, (performance.now() - state.startedAt) / 1000));
  } catch { /* storage unavailable: play on without saving */ }
  ui.hasSave = !!readSave();
}
function clearSave() {
  if (shot) return;
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  ui.hasSave = false;
}
ui.hasSave = !!readSave();
state.startedAt = performance.now();
let winAt = 0;
if (staged && state.won) {
  winAt = performance.now();
  state.startedAt = winAt - 402000;
}

function fmtElapsed() {
  const end = winAt || performance.now();
  const sec = Math.max(0, Math.round((end - state.startedAt) / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'sfx') sfx(e.name);
    if (e.type === 'toast') {
      ui.toast = e.text;
      ui.toastUntil = ui.time + 2.2;
    }
    if (e.type === 'win') winAt = performance.now();
  }
  ui.typeShown = 0;
  writeSave();
}

function runHotspot(id) {
  const h = hotspotRects(state).find((x) => x.id === id);
  if (!h) return;
  ui.targetX = h.walkX;
  ui.flip = h.walkX < ui.raniX;
  ui.pending = () => {
    if (state.selected) handleEvents(useItemOn(state, state.selected, id));
    else handleEvents(hotspotAction(state, id));
  };
}

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}

function inRect(p, r) {
  return r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function choiceRect(i) {
  const node = state.dialogue ? DIALOGUES[state.dialogue] : null;
  if (!node || !node.choices[i]) return { x: 0, y: 0, w: 0, h: 0 };
  return choicePill(node.choices[i].text, i, node.choices.length);
}

function itemAt(p) {
  const slot = 92;
  for (let i = 0; i < state.inventory.length; i++) {
    const x = 240 + i * (slot + 12);
    if (p.x >= x && p.x <= x + slot && p.y >= 620 && p.y <= 704) return state.inventory[i];
  }
  return null;
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toCanvas(ev);
  ui.hoverId = null;
  ui.hoverChoice = -1;
  if (state.dialogue && DIALOGUES[state.dialogue]) {
    DIALOGUES[state.dialogue].choices.forEach((c, i) => {
      if (inRect(p, choiceRect(i))) ui.hoverChoice = i;
    });
  }
  for (const h of hotspotRects(state)) {
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) ui.hoverId = h.id;
  }
  canvas.style.cursor = ui.hoverId || ui.hoverChoice >= 0 || itemAt(p) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (ev) => {
  const p = toCanvas(ev);
  sfx('click');
  if (ui.title || state.won) {
    if (inRect(p, ui.continueBtn)) {
      const saved = readSave();
      if (saved) {
        state = saved;
        state.startedAt = performance.now() - (saved.elapsedSec || 0) * 1000;
        winAt = 0;
        ui.title = false;
        ui.journal = false;
        ui.raniX = 640;
        ui.typeShown = 0;
      }
      return;
    }
    if (inRect(p, ui.startBtn)) {
      state = createState();
      state.startedAt = performance.now();
      winAt = 0;
      ui.title = false;
      ui.journal = false;
      ui.raniX = 640;
      ui.typeShown = 0;
      clearSave();
    }
    return;
  }
  for (const b of ui.buttons) {
    if (inRect(p, b)) {
      if (b.label === 'Journal') {
        ui.journal = !ui.journal;
      } else if (b.label === 'Hint') {
        state.hintsUsed += 1;
        state.speaker = 'Rani (hint)';
        state.say = hintOf(state);
        ui.typeShown = 0;
      } else if (b.label === 'Mute' || b.label === 'Unmute') {
        ui.muted = !ui.muted;
        setMuted(ui.muted);
      } else if (b.label === 'Restart') {
        state = createState();
        state.startedAt = performance.now();
        winAt = 0;
        ui.journal = false;
        ui.raniX = 640;
        ui.typeShown = 0;
        clearSave();
      }
      return;
    }
  }
  if (state.dialogue && DIALOGUES[state.dialogue]) {
    for (let i = 0; i < DIALOGUES[state.dialogue].choices.length; i++) {
      if (inRect(p, choiceRect(i))) {
        handleEvents(chooseDialogue(state, i));
        return;
      }
    }
    return;
  }
  const item = itemAt(p);
  if (item) {
    if (state.selected === item) {
      examineItem(state, item);
      state.selected = null;
      ui.typeShown = 0;
    } else {
      state.selected = item;
      state.speaker = 'Rani';
      state.say = `Use the ${item === 'glass' ? 'Glass Shard' : ''}${item === 'oil' ? 'Lantern Oil' : ''}${item === 'bell' ? 'Cat Bell' : ''}${item === 'wick' ? 'Cotton Wick' : ''}${item === 'flint' ? 'Igniter Flint' : ''} on... (click a hotspot)`;
      ui.typeShown = 0;
    }
    return;
  }
  if (ui.hoverId) runHotspot(ui.hoverId);
});

window.addEventListener('keydown', (ev) => {
  if (ui.title || state.won) {
    if (ev.key === 'Enter' || ev.key === ' ') canvas.dispatchEvent(new MouseEvent('click', { clientX: 0, clientY: 0 }));
    return;
  }
  if (state.dialogue) {
    const n = Number(ev.key) - 1;
    if (n >= 0 && DIALOGUES[state.dialogue] && DIALOGUES[state.dialogue].choices[n]) {
      handleEvents(chooseDialogue(state, n));
    }
    return;
  }
  if (ev.key === 'Escape') {
    if (ui.journal) ui.journal = false;
    else state.selected = null;
  }
  if (ev.key.toLowerCase() === 'j') ui.journal = !ui.journal;
  if (ev.key.toLowerCase() === 'h') {
    state.hintsUsed += 1;
    state.speaker = 'Rani (hint)';
    state.say = hintOf(state);
    ui.typeShown = 0;
  }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    const hs = hotspotRects(state);
    const idx = hs.findIndex((h) => h.id === ui.kbId);
    ui.kbId = hs[(idx + 1) % hs.length].id;
  }
  if (ev.key === 'Enter' && ui.kbId) runHotspot(ui.kbId);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ui.time += dt;
  if (ui.targetX !== null) {
    const dx = ui.targetX - ui.raniX;
    if (Math.abs(dx) < 6) {
      ui.raniX = ui.targetX;
      ui.targetX = null;
      ui.walking = false;
      if (ui.pending) {
        const fn = ui.pending;
        ui.pending = null;
        fn();
      }
    } else {
      ui.walking = true;
      ui.raniX += Math.sign(dx) * 260 * dt;
    }
  }
  ui.typeShown = Math.min(state.say.length, ui.typeShown + dt * 90);
  ui.typeText = shot ? state.say : state.say.slice(0, Math.floor(ui.typeShown));
  if (ui.time > ui.toastUntil) ui.toast = '';
  ui.objective = objectiveOf(state);
  ui.dialogueNode = state.dialogue ? DIALOGUES[state.dialogue] : null;
  ui.elapsed = fmtElapsed();
  draw(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__lentera = { get state() { return state; }, runHotspot, chooseDialogue, useItemOn, hotspotAction };
