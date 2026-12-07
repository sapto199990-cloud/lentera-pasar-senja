// Pure puzzle logic for Lentera Terakhir Pasar Senja.
// No DOM here: the browser shell and the Node tests both drive this module.

import { DIALOGUES, ITEMS, ROOMS } from './scenes.js';

export function createState() {
  return {
    room: 'gate',
    inventory: [],
    selected: null,
    dialogue: null,
    flags: {},
    say: 'The Pusaka lantern is missing. Bimo looks ready to faint — start with him.',
    speaker: 'Rani',
    clicks: 0,
    hintsUsed: 0,
    won: false,
    startedAt: 0,
  };
}

export function objectiveOf(s) {
  const f = s.flags;
  if (s.won) return 'The Pusaka lantern shines. Pasar Senja is open!';
  if (f.lanternFound && f.oilPoured && f.wickFitted) return 'Strike the flint and light the Pusaka lantern.';
  if (f.lanternFound && f.oilPoured) return 'Fit the cotton wick into the lantern burner.';
  if (f.lanternFound) return 'Pour lantern oil into the Pusaka lantern.';
  if (f.clueShrine) return 'Follow the clues to the shrine steps and search there.';
  if (f.caseSeen) return 'The case was opened from inside. Ask Bimo who holds the inside key.';
  return 'Find what happened to the Pusaka lantern. Start with Bimo at the gate.';
}

export function hintOf(s) {
  const f = s.flags;
  const has = (i) => s.inventory.includes(i);
  if (s.won) return 'You did it. Play again any time.';
  if (f.lanternFound && f.oilPoured && f.wickFitted) return 'Select the Igniter Flint, then click the lantern.';
  if (f.lanternFound && f.oilPoured) return has('wick') ? 'Select the Cotton Wick, then click the lantern.' : 'Sari in the tea alley keeps spare wicks — she needs Momo\'s bell first.';
  if (f.lanternFound) return has('oil') ? 'Select the Lantern Oil, then click the lantern.' : 'The festival crate at the gate holds lantern oil. Its twine needs something sharp.';
  if (f.clueShrine) return 'At the shrine steps, examine the covered lantern on the stand.';
  if (f.caseSeen && !has('flint')) return 'Talk to Bimo and tell him the latch was opened from inside.';
  if (f.caseSeen) return 'Look for footprints in the tea alley, or ask Sari what she saw.';
  if (!f.caseSeen) return 'Go east to the lantern stall and examine the display case.';
  return 'Talk to Bimo at the market gate.';
}

function give(s, item, events) {
  if (!s.inventory.includes(item)) {
    s.inventory.push(item);
    events.push({ type: 'sfx', name: 'pickup' });
    events.push({ type: 'toast', text: `Got: ${ITEMS[item].name}` });
  }
}

function say(s, speaker, text) {
  s.speaker = speaker;
  s.say = text;
}

function openDialogue(s, nodeId) {
  s.dialogue = nodeId;
  const node = DIALOGUES[nodeId];
  if (node) say(s, node.speaker, node.text);
}

function applyEffect(s, effect, events) {
  const f = s.flags;
  if (effect === 'bimoTrust') f.bimoTrust = true;
  if (effect === 'clueShrine') f.clueShrine = true;
  if (effect === 'giveFlint') { f.flintGiven = true; give(s, 'flint', events); }
  if (effect === 'giveWick') {
    s.inventory = s.inventory.filter((i) => i !== 'bell');
    f.bellGiven = true;
    give(s, 'wick', events);
  }
}

const EXITS = {
  toStall: 'stall', toGate: 'gate', toAlley: 'alley',
  toStall2: 'stall', toShrine: 'shrine', toAlley2: 'alley',
};

export function hotspotAction(s, id) {
  const events = [];
  if (s.won) return events;
  s.clicks += 1;
  const f = s.flags;
  const has = (i) => s.inventory.includes(i);

  if (EXITS[id]) {
    s.room = EXITS[id];
    s.dialogue = null;
    say(s, 'Rani', ROOMS[s.room].intro);
    events.push({ type: 'sfx', name: 'step' });
    return events;
  }

  switch (id) {
    case 'bimo':
      if (f.caseSeen && !f.flintGiven) openDialogue(s, 'bimo_latch');
      else if (f.flintGiven) openDialogue(s, 'bimo_after');
      else openDialogue(s, 'bimo_start');
      break;
    case 'crate':
      if (f.oilTaken) say(s, 'Rani', 'The crate held ribbons, spare glass panes and the oil flask. All accounted for.');
      else if (f.crateCut) { f.oilTaken = true; give(s, 'oil', events); say(s, 'Rani', 'Inside: festival ribbons and a flask of lantern oil. Just what a dark lantern needs.'); }
      else say(s, 'Rani', 'A festival crate, tied shut with thick twine and Bimo\'s legendary knots. I need something sharp to cut this.');
      break;
    case 'notice':
      say(s, 'Rani', '"Lighting ceremony at dusk. Keeper: Pak Darma. Lantern: the Pusaka, at Bimo\'s stall." No wonder everyone is tense.');
      break;
    case 'banner':
      say(s, 'Rani', '"Pasar Senja — forty festivals of light." The banner sags a little in the storm wind. A cracked case and rising wind... hmm.');
      break;
    case 'case':
      if (!f.caseSeen) {
        f.caseSeen = true;
        give(s, 'glass', events);
        say(s, 'Rani', 'The glass is cracked from a loose pane, not a break-in — and the latch is open from the INSIDE. A shard comes away in my hand. Sharp. Useful.');
      } else {
        say(s, 'Rani', 'Empty hook, open inside latch, one loose pane. Whoever took the lantern had the inside key and left in a hurry.');
      }
      break;
    case 'lanterns':
      say(s, 'Rani', 'Dozens of paper lanterns, all lovely, none of them the Pusaka. The empty hook in the middle says it all.');
      break;
    case 'toolbox':
      say(s, 'Rani', 'Bimo\'s toolbox: pliers, spare panes, and a note — "Darma\'s flint: ask me, do not lose." Noted.');
      break;
    case 'sari':
      if (has('bell') && !f.bellGiven) openDialogue(s, 'sari_give');
      else if (f.bellGiven) openDialogue(s, 'sari_after');
      else openDialogue(s, 'sari_start');
      break;
    case 'basket':
      if (f.bellTaken) say(s, 'Rani', 'Warm laundry, one cat-shaped dent. Momo has moved on, jingling.');
      else { f.bellTaken = true; give(s, 'bell', events); say(s, 'Rani', 'Under a warm sarong: a little brass cat bell! Momo gives me a look that says "that was my hiding spot."'); }
      break;
    case 'cat':
      say(s, 'Rani', f.bellTaken ? 'Momo jingles when he stretches. Order is restored to the alley.' : 'Momo, the silent menace of the tea alley. His collar is bare — the bell must be somewhere he naps.');
      break;
    case 'prints':
      f.clueShrine = true;
      say(s, 'Rani', 'Small sandal prints in the damp dust — and drops of lantern oil, glistening. They lead toward the shrine steps.');
      break;
    case 'kettle':
      say(s, 'Rani', 'Ginger tea, still steaming. Sari never lets the kettle go cold during festival week.');
      break;
    case 'darma':
      if (f.lanternFound) openDialogue(s, 'darma_truth');
      else if (f.darmaTalked) openDialogue(s, 'darma_after');
      else { f.darmaTalked = true; openDialogue(s, 'darma_start'); }
      break;
    case 'bells':
      events.push({ type: 'sfx', name: 'bell' });
      say(s, 'Rani', s.won ? 'The bells sing over a lit market.' : 'A soft chime rolls over the market. The ceremony is waiting for its light.');
      break;
    case 'shrineLantern':
      if (!f.lanternFound) {
        if (f.clueShrine) {
          f.lanternFound = true;
          events.push({ type: 'sfx', name: 'reveal' });
          say(s, 'Rani', 'Under the cloth... brass, old glass, the Pusaka crest. It is the lantern! Safe, dark, and waiting for oil, a wick and a spark.');
        } else {
          say(s, 'Rani', 'A lantern shape under a ceremony cloth. I should not go uncovering shrine things without a reason. What do the clues say?');
        }
      } else if (f.oilPoured && f.wickFitted) {
        say(s, 'Rani', 'Oil in the font, wick trimmed. One spark from the flint and Pasar Senja shines.');
      } else if (f.oilPoured) {
        say(s, 'Rani', 'The font is full of oil. Now the burner needs a wick.');
      } else {
        say(s, 'Rani', 'The Pusaka lantern: dry font, empty burner. It needs oil first, then a wick, then a spark.');
      }
      break;
    default:
      say(s, 'Rani', 'Nothing to do there right now.');
  }
  return events;
}

export function useItemOn(s, item, hotspotId) {
  const events = [];
  if (s.won) return events;
  s.clicks += 1;
  const f = s.flags;
  s.selected = null;

  if (item === 'glass' && hotspotId === 'crate') {
    if (!f.crateCut) {
      f.crateCut = true;
      events.push({ type: 'sfx', name: 'cut' });
      say(s, 'Rani', 'The shard slices through Bimo\'s famous knots like butter. Let us see what the festival crate holds.');
    } else say(s, 'Rani', 'The twine is already cut.');
    return events;
  }
  if (item === 'bell' && hotspotId === 'sari') {
    openDialogue(s, 'sari_give');
    return events;
  }
  if (item === 'glass' && hotspotId === 'case') {
    say(s, 'Rani', 'The shard came from this case. No need to put it back.');
    return events;
  }
  if (hotspotId === 'shrineLantern') {
    if (!f.lanternFound) { say(s, 'Rani', 'I will not pour or strike anything at a covered shrine lantern without knowing what it is.'); return events; }
    if (item === 'oil') {
      if (f.oilPoured) say(s, 'Rani', 'The font is already full.');
      else { f.oilPoured = true; events.push({ type: 'sfx', name: 'pour' }); say(s, 'Rani', 'Clear oil glugs into the font. The old brass seems to sigh with relief.'); }
      return events;
    }
    if (item === 'wick') {
      if (!f.oilPoured) say(s, 'Rani', 'Oil first, Pak Darma would say. A dry wick in an empty font helps no one.');
      else if (f.wickFitted) say(s, 'Rani', 'The wick is already trimmed and seated.');
      else { f.wickFitted = true; events.push({ type: 'sfx', name: 'fit' }); say(s, 'Rani', 'The braided wick seats into the burner, trimmed to a neat point. Ready for a spark.'); }
      return events;
    }
    if (item === 'flint') {
      if (f.oilPoured && f.wickFitted) {
        s.won = true;
        events.push({ type: 'sfx', name: 'win' });
        events.push({ type: 'win' });
        say(s, 'Rani', 'Spark — flame — light! The Pusaka lantern blooms gold over Pasar Senja.');
      } else if (!f.oilPoured) say(s, 'Rani', 'Sparks over an empty font. Oil first, then wick, then flame.');
      else say(s, 'Rani', 'Oil but no wick: the spark would die. Fit the wick first.');
      return events;
    }
  }
  say(s, 'Rani', `The ${ITEMS[item].name} does not belong there. ${ITEMS[item].hint}`);
  return events;
}

export function chooseDialogue(s, index) {
  const events = [];
  const node = DIALOGUES[s.dialogue];
  if (!node) return events;
  const choice = node.choices[index];
  if (!choice) return events;
  if (choice.effect) applyEffect(s, choice.effect, events);
  if (choice.next) openDialogue(s, choice.next);
  else {
    s.dialogue = null;
    say(s, 'Rani', 'Back to the mystery.');
  }
  events.push({ type: 'sfx', name: 'talk' });
  return events;
}

export function examineItem(s, item) {
  say(s, 'Rani', `${ITEMS[item].name}. ${ITEMS[item].hint}`);
}

// The evidence journal: every clue Rani has actually earned, in case order.
// Locked entries stay vague so the journal never spoils a step early.
export function cluesOf(s) {
  const f = s.flags;
  return [
    { found: !!f.caseSeen, text: 'The display case was opened from the INSIDE — a loose pane, not a break-in. The thief held the inside key.' },
    { found: !!f.flintGiven, text: 'Only Pak Darma holds the inside key. Bimo handed over Darma\'s flint striker for safekeeping.' },
    { found: !!f.bellTaken, text: 'Momo\'s brass bell was hidden in Sari\'s laundry basket. A silent cat makes a nervous tea seller.' },
    { found: !!f.clueShrine, text: 'Sandal prints and drops of lantern oil lead from the tea alley toward the shrine steps.' },
    { found: !!f.lanternFound, text: 'The Pusaka lantern was hidden under the ceremony cloth at the shrine — moved, not stolen.' },
    { found: !!f.oilPoured, text: 'The lantern font is full of clear oil. One step from light.' },
    { found: !!f.wickFitted, text: 'A fresh wick is trimmed and seated in the burner. Only a spark is missing.' },
  ];
}

export function checklistOf(s) {
  const f = s.flags;
  const has = (i) => s.inventory.includes(i);
  return [
    { done: !!f.caseSeen, label: 'Examine the display case' },
    { done: has('oil') || !!f.oilPoured, label: 'Cut crate twine, take oil' },
    { done: has('flint') || s.won, label: 'Tell Bimo about the inside latch' },
    { done: !!f.bellGiven, label: 'Return Momo\'s bell to Sari' },
    { done: !!f.clueShrine, label: 'Follow the prints to the shrine' },
    { done: !!f.lanternFound, label: 'Uncover the Pusaka lantern' },
    { done: s.won, label: 'Oil, then wick, then the spark' },
  ];
}

// Save / continue: plain JSON, validated on the way back in.
export function serializeState(s, elapsedSec) {
  return JSON.stringify({
    v: 1,
    room: s.room,
    inventory: s.inventory,
    flags: s.flags,
    clicks: s.clicks,
    hintsUsed: s.hintsUsed,
    won: s.won,
    elapsedSec: Math.max(0, Math.round(elapsedSec || 0)),
  });
}

export function deserializeState(json) {
  try {
    const d = JSON.parse(json);
    if (!d || d.v !== 1 || !ROOMS[d.room] || !Array.isArray(d.inventory)) return null;
    const s = createState();
    s.room = d.room;
    s.inventory = d.inventory.filter((i) => ITEMS[i]);
    s.flags = d.flags && typeof d.flags === 'object' ? d.flags : {};
    s.clicks = Number(d.clicks) || 0;
    s.hintsUsed = Number(d.hintsUsed) || 0;
    s.won = !!d.won;
    s.say = objectiveOf(s);
    s.elapsedSec = Number(d.elapsedSec) || 0;
    return s;
  } catch {
    return null;
  }
}

export const SOLUTION = [
  ['hotspot', 'toStall'],
  ['hotspot', 'case'],
  ['hotspot', 'toGate'],
  ['use', 'glass', 'crate'],
  ['hotspot', 'crate'],
  ['hotspot', 'bimo'],
  ['choice', 0],
  ['hotspot', 'toStall'],
  ['hotspot', 'toAlley'],
  ['hotspot', 'basket'],
  ['hotspot', 'sari'],
  ['choice', 0],
  ['hotspot', 'prints'],
  ['hotspot', 'toShrine'],
  ['hotspot', 'shrineLantern'],
  ['use', 'oil', 'shrineLantern'],
  ['use', 'wick', 'shrineLantern'],
  ['use', 'flint', 'shrineLantern'],
];

export function runSolution() {
  const s = createState();
  for (const step of SOLUTION) {
    if (step[0] === 'hotspot') hotspotAction(s, step[1]);
    else if (step[0] === 'use') useItemOn(s, step[1], step[2]);
    else if (step[0] === 'choice') chooseDialogue(s, step[1]);
  }
  return s;
}
