// Lentera Terakhir Pasar Senja — rooms, hotspots, items and dialogue data.
// Original night-market mystery: the heirloom festival lantern has vanished
// an hour before the lighting ceremony, and inspector Rani must find it.

export const ITEMS = {
  glass: { name: 'Glass Shard', hint: 'A sharp shard from the display case. It could cut twine.' },
  oil: { name: 'Lantern Oil', hint: 'A flask of clear lantern oil from the festival crate.' },
  bell: { name: 'Cat Bell', hint: "Momo the cat's little brass bell. Sari misses its jingle." },
  wick: { name: 'Cotton Wick', hint: 'A fresh braided wick. Sari keeps spares for her stove lamp.' },
  flint: { name: 'Igniter Flint', hint: "Pak Darma's flint striker, left with Bimo for safekeeping." },
};

export const ROOMS = {
  gate: {
    name: 'Market Gate',
    intro: 'Pasar Senja hums before the festival. Somewhere, a lantern is missing.',
    hotspots: [
      { id: 'bimo', label: 'Bimo, lantern keeper', verb: 'Talk to', x: 830, y: 300, w: 110, h: 190, walkX: 800 },
      { id: 'crate', label: 'Festival crate', verb: 'Examine', x: 180, y: 430, w: 170, h: 90, walkX: 300 },
      { id: 'notice', label: 'Notice board', verb: 'Read', x: 470, y: 320, w: 130, h: 120, walkX: 520 },
      { id: 'banner', label: 'Festival banner', verb: 'Examine', x: 90, y: 120, w: 320, h: 70, walkX: 260 },
      { id: 'toStall', label: 'Lantern stall', verb: 'Go to', x: 1080, y: 330, w: 150, h: 200, walkX: 1040 },
    ],
  },
  stall: {
    name: 'Lantern Stall',
    intro: 'Rows of paper lanterns sway. One hook hangs empty.',
    hotspots: [
      { id: 'case', label: 'Display case', verb: 'Examine', x: 520, y: 330, w: 240, h: 150, walkX: 600 },
      { id: 'lanterns', label: 'Hanging lanterns', verb: 'Examine', x: 120, y: 140, w: 380, h: 160, walkX: 320 },
      { id: 'toolbox', label: 'Toolbox', verb: 'Examine', x: 880, y: 460, w: 130, h: 70, walkX: 900 },
      { id: 'toGate', label: 'Market gate', verb: 'Go to', x: 30, y: 330, w: 110, h: 200, walkX: 120 },
      { id: 'toAlley', label: 'Tea alley', verb: 'Go to', x: 1130, y: 330, w: 120, h: 200, walkX: 1090 },
    ],
  },
  alley: {
    name: 'Tea Alley',
    intro: 'Steam, ginger and a very quiet cat.',
    hotspots: [
      { id: 'sari', label: 'Sari, tea seller', verb: 'Talk to', x: 300, y: 300, w: 110, h: 190, walkX: 360 },
      { id: 'basket', label: 'Laundry basket', verb: 'Search', x: 560, y: 460, w: 150, h: 70, walkX: 620 },
      { id: 'cat', label: 'Momo the cat', verb: 'Examine', x: 720, y: 470, w: 110, h: 60, walkX: 760 },
      { id: 'prints', label: 'Footprints', verb: 'Examine', x: 880, y: 500, w: 190, h: 50, walkX: 930 },
      { id: 'kettle', label: 'Tea kettle', verb: 'Examine', x: 120, y: 430, w: 120, h: 80, walkX: 200 },
      { id: 'toStall2', label: 'Lantern stall', verb: 'Go to', x: 30, y: 330, w: 110, h: 200, walkX: 120 },
      { id: 'toShrine', label: 'Shrine steps', verb: 'Go to', x: 1150, y: 300, w: 110, h: 220, walkX: 1110 },
    ],
  },
  shrine: {
    name: 'Shrine Steps',
    intro: 'The ceremony ground. The great lantern stand waits, dark.',
    hotspots: [
      { id: 'shrineLantern', label: 'Covered lantern', verb: 'Examine', x: 540, y: 240, w: 200, h: 240, walkX: 560 },
      { id: 'darma', label: 'Pak Darma', verb: 'Talk to', x: 900, y: 300, w: 110, h: 190, walkX: 870 },
      { id: 'bells', label: 'Shrine bells', verb: 'Ring', x: 180, y: 220, w: 150, h: 180, walkX: 300 },
      { id: 'toAlley2', label: 'Tea alley', verb: 'Go to', x: 30, y: 330, w: 110, h: 200, walkX: 120 },
    ],
  },
};

export const DIALOGUES = {
  bimo_start: {
    speaker: 'Bimo',
    text: 'Rani! Thank the dusk you are here. The Pusaka lantern — gone from its case, an hour before the lighting!',
    choices: [
      { text: 'What happened, exactly?', next: 'bimo_case' },
      { text: 'Calm down. Show me the case.', next: 'bimo_calm', effect: 'bimoTrust' },
      { text: 'Did you take it, Bimo?', next: 'bimo_offended' },
    ],
  },
  bimo_case: {
    speaker: 'Bimo',
    text: 'I locked it at sunset. When I came back with the festival ribbons, the glass was cracked and the hook was empty.',
    choices: [
      { text: 'Who else has a key?', next: 'bimo_key' },
      { text: 'I will look at the case myself.', next: null },
    ],
  },
  bimo_key: {
    speaker: 'Bimo',
    text: 'Only Pak Darma, the ceremony keeper. But he would never... would he? He left his flint striker with me this morning, for safekeeping.',
    choices: [{ text: 'Let me examine the case first.', next: null }],
  },
  bimo_calm: {
    speaker: 'Bimo',
    text: 'You are right, you are right. Deep breaths. The case is at my stall, east side. Please — the whole market is counting on that light.',
    choices: [{ text: 'I will find it, Bimo.', next: null }],
  },
  bimo_offended: {
    speaker: 'Bimo',
    text: 'Me?! I have polished that lantern every festival since I was nine! ...Sorry. Sorry. I am just frightened. Ask me properly and I will help.',
    choices: [
      { text: 'You are right. Sorry, Bimo.', next: 'bimo_calm', effect: 'bimoTrust' },
      { text: 'Then help me: who has a key?', next: 'bimo_key' },
    ],
  },
  bimo_latch: {
    speaker: 'Bimo',
    text: 'Opened from the inside? Then it was the inside key... Pak Darma. Oh, Rani, he must have had a reason. Here — take his flint striker. If you find the lantern, you will need a light.',
    choices: [{ text: 'Thank you. I will ask him gently.', next: null, effect: 'giveFlint' }],
  },
  bimo_after: {
    speaker: 'Bimo',
    text: 'The stall is yours to search, Rani. The festival crate by the gate is tied with that awful festival twine — sorry, my knot-tying is famous for the wrong reasons.',
    choices: [{ text: 'Back to work, then.', next: null }],
  },
  sari_start: {
    speaker: 'Sari',
    text: 'Evening, Inspector. If you hear a bell jingle anywhere, that is my Momo. He lost his collar bell and now he sneaks everywhere in silence. My nerves!',
    choices: [
      { text: "I'll keep an eye out for the bell.", next: 'sari_bell' },
      { text: 'Did you see anything odd tonight?', next: 'sari_seen', effect: 'clueShrine' },
    ],
  },
  sari_bell: {
    speaker: 'Sari',
    text: 'He naps in the laundry basket when the alley is quiet. The bell is probably under him, the rascal. Find it and I will owe you a proper favour.',
    choices: [{ text: 'Leave it to me.', next: null }],
  },
  sari_seen: {
    speaker: 'Sari',
    text: 'Odd? Pak Darma hurried past my stall carrying something big under a cloth, toward the shrine steps. He looked... guilty, Inspector. And in a hurry.',
    choices: [{ text: 'The shrine steps. Thank you, Sari.', next: null }],
  },
  sari_give: {
    speaker: 'Sari',
    text: 'Momo\'s bell! Oh, listen to that jingle. Inspector, take this fresh wick — I keep spares for my stove lamp. And Rani... those footprints by my stall? Sandals, and drops of lantern oil. Leading to the shrine.',
    choices: [{ text: 'Sari, you are a treasure.', next: null, effect: 'giveWick' }],
  },
  sari_after: {
    speaker: 'Sari',
    text: 'Momo jingles again, the tea is hot, and the shrine steps are that way. Go light our lantern, Inspector.',
    choices: [{ text: 'On my way.', next: null }],
  },
  darma_start: {
    speaker: 'Pak Darma',
    text: 'Inspector Rani. The ceremony ground is... nearly ready. Nearly. Is there something you need?',
    choices: [
      { text: 'Where is the Pusaka lantern, Pak?', next: 'darma_evasive' },
      { text: 'Tell me about the ceremony.', next: 'darma_ceremony' },
    ],
  },
  darma_evasive: {
    speaker: 'Pak Darma',
    text: 'The lantern is... safe. That is all I can say. A keeper has his reasons, child. Look around if you must — a good inspector always does.',
    choices: [{ text: 'I intend to.', next: null }],
  },
  darma_ceremony: {
    speaker: 'Pak Darma',
    text: 'Forty years I have lit the Pusaka at dusk. Its light tells every stall: the night market is open, come and be fed. Without it... well. We must not be without it.',
    choices: [{ text: 'Then help me find it.', next: 'darma_evasive' }],
  },
  darma_truth: {
    speaker: 'Pak Darma',
    text: 'You found it. Yes — I moved it. The storm wind was rising and the stall glass was already cracked; I hid it here under cloth and meant to tell Bimo... then I lost my flint and panicked. Light it for me, Rani. Oil, wick, then a spark. Please.',
    choices: [{ text: 'Oil, wick, spark. Understood.', next: null }],
  },
  darma_after: {
    speaker: 'Pak Darma',
    text: 'Oil in the font, wick trimmed in the burner, then the flint. In that order, child. The lantern remembers kind hands.',
    choices: [{ text: 'Kind hands, coming up.', next: null }],
  },
};
