// Deterministic screenshot staging (?shot=cover|dialogue|puzzle|end).
// Each shot is a real game state rendered by the game's own code.

import { createState } from './logic.js';

export function stageShot(name) {
  const s = createState();
  if (name === 'cover') {
    s.room = 'stall';
    s.flags.caseSeen = true;
    s.flags.crateCut = true;
    s.flags.oilTaken = true;
    s.inventory = ['glass', 'oil'];
    s.speaker = 'Rani';
    s.say = 'The latch was opened from the INSIDE, and a shard of case glass is still warm from the loose pane. Whoever took the Pusaka had the inside key.';
    return { state: s, raniX: 462, showLabels: true, title: false };
  }
  if (name === 'dialogue') {
    s.room = 'alley';
    s.flags.caseSeen = true;
    s.flags.bellTaken = true;
    s.inventory = ['glass', 'bell'];
    s.dialogue = 'sari_start';
    s.speaker = 'Sari';
    s.say = 'Evening, Inspector. If you hear a bell jingle anywhere, that is my Momo. He lost his collar bell and now he sneaks everywhere in silence. My nerves!';
    return { state: s, raniX: 470, showLabels: true, title: false };
  }
  if (name === 'puzzle') {
    s.room = 'shrine';
    s.flags.caseSeen = true;
    s.flags.crateCut = true;
    s.flags.oilTaken = true;
    s.flags.flintGiven = true;
    s.flags.bellTaken = true;
    s.flags.bellGiven = true;
    s.flags.clueShrine = true;
    s.flags.lanternFound = true;
    s.flags.oilPoured = true;
    s.inventory = ['glass', 'oil', 'wick', 'flint'];
    s.selected = 'wick';
    s.speaker = 'Pak Darma';
    s.say = 'Oil in the font, wick trimmed in the burner, then the flint. In that order, child. The lantern remembers kind hands.';
    return { state: s, raniX: 540, showLabels: true, title: false, journal: true };
  }
  if (name === 'end') {
    s.room = 'shrine';
    s.flags.caseSeen = true;
    s.flags.clueShrine = true;
    s.flags.lanternFound = true;
    s.flags.oilPoured = true;
    s.flags.wickFitted = true;
    s.inventory = ['glass', 'oil', 'wick', 'flint'];
    s.won = true;
    s.clicks = 24;
    s.speaker = 'Rani';
    s.say = 'Spark — flame — light! The Pusaka lantern blooms gold over Pasar Senja.';
    return { state: s, raniX: 540, showLabels: false, title: false };
  }
  return { state: s, raniX: 640, showLabels: false, title: true };
}
