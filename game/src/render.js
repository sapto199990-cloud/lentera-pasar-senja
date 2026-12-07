// Canvas painting for Lentera Terakhir Pasar Senja.
// Every pixel is drawn from code: dusk sky, string lights, stalls, people.

import { ITEMS, ROOMS } from './scenes.js';
import { checklistOf, cluesOf } from './logic.js';

export const W = 1280;
export const H = 720;
const SCENE_H = 560;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function glowDot(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function stringLights(ctx, t, lit) {
  ctx.strokeStyle = 'rgba(20,16,40,0.85)';
  ctx.lineWidth = 2;
  const rows = [
    { y: 70, sag: 46, n: 15 },
    { y: 120, sag: 54, n: 13 },
  ];
  for (const row of rows) {
    ctx.beginPath();
    ctx.moveTo(-10, row.y);
    ctx.quadraticCurveTo(W / 2, row.y + row.sag * 2, W + 10, row.y);
    ctx.stroke();
    for (let i = 0; i <= row.n; i++) {
      const u = i / row.n;
      const x = -10 + u * (W + 20);
      const y = row.y + Math.sin(u * Math.PI) * row.sag * 1.55;
      const tw = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
      // a short stem joins each bulb to the wire, so the bulbs read as
      // strung lights at play size, not loose dots
      ctx.strokeStyle = 'rgba(20,16,40,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
      glowDot(ctx, x, y + 11, (lit ? 5.6 : 4.4) * tw, lit ? 'rgba(255,190,80,0.55)' : 'rgba(255,170,90,0.38)');
    }
  }
}

function sky(ctx, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.45, '#35215e');
  g.addColorStop(0.78, '#7a3b5e');
  g.addColorStop(1, '#c96f3f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W;
    const y = (i * 67) % 190;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 16;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f7e8b0';
  ctx.beginPath();
  ctx.arc(1140, 78, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c52';
  ctx.beginPath();
  ctx.arc(1154, 70, 26, 0, Math.PI * 2);
  ctx.fill();
  // distant roofs
  ctx.fillStyle = 'rgba(24,16,48,0.92)';
  const roofs = [[0, 300, 220], [180, 330, 260], [420, 310, 240], [640, 340, 260], [880, 315, 230], [1090, 335, 220]];
  for (const [x, y, w] of roofs) {
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + 14, y + 58, w - 28, 70);
  }
  if (lit) glowDot(ctx, 640, 330, 90, 'rgba(255,180,70,0.30)');
}

function ground(ctx) {
  const g = ctx.createLinearGradient(0, 470, 0, SCENE_H);
  g.addColorStop(0, '#4a2c3a');
  g.addColorStop(1, '#2b1a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(255,190,120,0.13)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 160, 472);
    ctx.lineTo(i * 160 - 60, SCENE_H);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,180,100,0.10)';
  ctx.beginPath();
  ctx.ellipse(640, 535, 560, 26, 0, 0, Math.PI * 2);
  ctx.fill();
}

function awning(ctx, x, y, w, c1, c2) {
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x + (w / 8) * i, y);
    ctx.lineTo(x + (w / 8) * (i + 1), y);
    ctx.lineTo(x + (w / 8) * (i + 1) - 8, y + 34);
    ctx.lineTo(x + (w / 8) * i + 8, y + 34);
    ctx.closePath();
    ctx.fill();
  }
}

function lanternShape(ctx, x, y, s, color, lit, t) {
  // gentle dusk breeze: the body sways a touch on its string
  const sway = Math.sin(t * 1.4 + x * 0.04) * 2.2 * s;
  ctx.strokeStyle = 'rgba(15,10,30,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 26 * s);
  ctx.lineTo(x + sway, y - 8 * s);
  ctx.stroke();
  if (lit) glowDot(ctx, x + sway, y + 10 * s, 16 * s, 'rgba(255,185,75,0.5)');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + sway, y + 10 * s, 15 * s, 19 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,20,20,0.55)';
  ctx.lineWidth = 1.4;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.ellipse(x + sway + dx * s, y + 10 * s, 4.5 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a2d1e';
  ctx.fillRect(x + sway - 7 * s, y - 10 * s, 14 * s, 4 * s);
  ctx.fillRect(x + sway - 6 * s, y + 28 * s, 12 * s, 4 * s);
  ctx.strokeStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x + sway, y + 32 * s);
  ctx.lineTo(x + sway + Math.sin(t * 2 + x) * 3, y + 46 * s);
  ctx.stroke();
}

function person(ctx, x, y, opt) {
  const { skin = '#c98a5e', top = '#2e7f86', bottom = '#3a2b4d', hat = null, hair = null, scarf = null, apron = false, cane = false, elder = false, badge = false, magnifier = false, satchel = false, bob = 0, flip = false, walk = 0 } = opt;
  const yy = y + bob;
  const ex = flip ? -3 : 3; // slight three-quarter turn toward facing
  const swing = walk ? Math.sin(walk) * 5 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 90, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs and shoes, stepping while walking
  ctx.fillStyle = bottom;
  ctx.fillRect(x - 13 + swing * 0.6, yy + 46, 10, 38);
  ctx.fillRect(x + 3 - swing * 0.6, yy + 46, 10, 38);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.ellipse(x - 8 + swing * 0.6, yy + 87, 8, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 8 - swing * 0.6, yy + 87, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // body with a soft side light
  ctx.fillStyle = top;
  rr(ctx, x - 21, yy - 4, 42, 58, 11);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  rr(ctx, x - 21, yy - 4, 11, 58, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  rr(ctx, x - 21, yy - 4, 42, 9, 5);
  ctx.fill();
  if (satchel) {
    ctx.strokeStyle = '#5a3a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 14, yy + 2);
    ctx.lineTo(x - 16, yy + 40);
    ctx.stroke();
    ctx.fillStyle = '#7a4a2e';
    rr(ctx, x - 29, yy + 36, 20, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#5f3a22';
    ctx.fillRect(x - 29, yy + 36, 20, 6);
  }
  if (apron) {
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 12, yy - 2);
    ctx.lineTo(x - 12, yy + 8);
    ctx.moveTo(x + 12, yy - 2);
    ctx.lineTo(x + 12, yy + 8);
    ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, x - 14, yy + 6, 28, 40, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,130,80,0.55)';
    ctx.fillRect(x - 14, yy + 20, 28, 3);
    ctx.strokeStyle = '#c9b98f';
    ctx.lineWidth = 2;
    rr(ctx, x - 8, yy + 30, 16, 12, 3);
    ctx.stroke();
  }
  if (badge) {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(x + 11, yy + 13, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a1e';
    ctx.beginPath();
    ctx.arc(x + 11, yy + 13, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // arms with hands; the front hand carries the magnifier
  ctx.strokeStyle = top;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const handL = { x: x - 28 + swing, y: yy + 34 };
  const handR = { x: x + 28 - swing, y: yy + 34 };
  ctx.beginPath();
  ctx.moveTo(x - 18, yy + 4);
  ctx.lineTo(handL.x, handL.y);
  ctx.moveTo(x + 18, yy + 4);
  ctx.lineTo(handR.x, handR.y);
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(handL.x, handL.y, 5, 0, Math.PI * 2);
  ctx.arc(handR.x, handR.y, 5, 0, Math.PI * 2);
  ctx.fill();
  if (magnifier) {
    const side = flip ? -1 : 1;
    const hand = flip ? handL : handR;
    const mx = hand.x + side * 7;
    const my = hand.y - 6;
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(hand.x, hand.y);
    ctx.lineTo(mx, my + 4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(190,225,245,0.35)';
    ctx.beginPath();
    ctx.arc(mx, my - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(mx, my - 4, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mx - 2, my - 6, 5, Math.PI * 1.1, Math.PI * 1.5);
    ctx.stroke();
  }
  // hair behind the face (bob), then the head: side panels frame the
  // face and stop at the chin, so the bob never reads as a beard
  if (hair === 'bob') {
    ctx.fillStyle = '#2a1c33';
    rr(ctx, x - 20, yy - 42, 40, 35, 15);
    ctx.fill();
  }
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, yy - 24, 17, 0, Math.PI * 2);
  ctx.fill();
  // face: brows, two eyes, cheeks, smile — readable at screenshot size
  ctx.strokeStyle = elder ? '#d8d2c4' : '#4a2c22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + ex - 9, yy - 28);
  ctx.lineTo(x + ex - 3, yy - 29);
  ctx.moveTo(x + ex + 3, yy - 29);
  ctx.lineTo(x + ex + 9, yy - 28);
  ctx.stroke();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(x + ex - 6, yy - 23, 2.4, 0, Math.PI * 2);
  ctx.arc(x + ex + 6, yy - 23, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,130,110,0.45)';
  ctx.beginPath();
  ctx.arc(x - 11, yy - 16, 3.6, 0, Math.PI * 2);
  ctx.arc(x + 11, yy - 16, 3.6, 0, Math.PI * 2);
  ctx.fill();
  if (elder) {
    // round spectacles with dark rims so they read on skin, plus beard
    ctx.strokeStyle = '#3a2b1e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + ex - 6, yy - 23, 6.5, 0, Math.PI * 2);
    ctx.arc(x + ex + 6, yy - 23, 6.5, 0, Math.PI * 2);
    ctx.moveTo(x + ex - 0.5, yy - 24);
    ctx.lineTo(x + ex + 0.5, yy - 24);
    ctx.stroke();
    ctx.fillStyle = '#d8d2c4';
    ctx.beginPath();
    ctx.ellipse(x + ex * 0.5, yy - 9, 10.5, 11, 0, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, yy - 35, 16, 8, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a4632';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + ex, yy - 15, 5.5, 0.25, Math.PI - 0.65);
  ctx.stroke();
  if (hair === 'bob') {
    ctx.fillStyle = '#2a1c33';
    ctx.beginPath();
    ctx.ellipse(x, yy - 37, 17, 9, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(x + 13, yy - 38, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hat === 'cap') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x, yy - 33, 18, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 18, yy - 35, 36, 5);
    ctx.fillRect(x + (flip ? -31 : 12), yy - 33, 19, 4);
  }
  if (scarf) {
    ctx.fillStyle = scarf;
    ctx.beginPath();
    ctx.ellipse(x, yy - 29, 18, 12, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 19, yy - 30, 8, 37);
    ctx.fillRect(x + 11, yy - 30, 8, 26);
    // a knot at the side so the scarf reads as cloth, not hair
    ctx.beginPath();
    ctx.arc(x + 16, yy - 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(x - 8, yy - 36, 2, 0, Math.PI * 2);
    ctx.arc(x, yy - 38, 2, 0, Math.PI * 2);
    ctx.arc(x + 8, yy - 36, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (cane) {
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 30, yy + 30);
    ctx.lineTo(x + 36, yy + 86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 29, yy + 28, 5, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }
}

function doorway(ctx, x, y, label) {
  ctx.fillStyle = '#241638';
  rr(ctx, x, y, 96, 168, 44);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + 168);
  g.addColorStop(0, 'rgba(255,190,90,0.5)');
  g.addColorStop(1, 'rgba(255,140,70,0.12)');
  ctx.fillStyle = g;
  rr(ctx, x + 8, y + 8, 80, 160, 38);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, x, y, 96, 168, 44);
  ctx.stroke();
  ctx.fillStyle = '#ffeec2';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 48, y + 92);
}

function drawGate(ctx, s, t) {
  // gate arch
  ctx.fillStyle = '#5a2d3a';
  ctx.fillRect(60, 210, 26, 270);
  ctx.fillRect(560, 210, 26, 270);
  ctx.fillStyle = '#7a3b4a';
  rr(ctx, 40, 180, 570, 42, 8);
  ctx.fill();
  // banner, hung clear of the case-notes panel in the top-left corner,
  // tall enough that the subtitle sits inside the cloth
  ctx.fillStyle = '#e8b84b';
  rr(ctx, 340, 118, 300, 58, 6);
  ctx.fill();
  ctx.fillStyle = '#5a2418';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASAR SENJA', 490, 150);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('forty festivals of light', 490, 168);
  // notice board on two legs, the notice pinned over most of the board
  ctx.fillStyle = '#5a3a2a';
  ctx.fillRect(486, 436, 10, 54);
  ctx.fillRect(574, 436, 10, 54);
  ctx.fillStyle = '#6b4632';
  rr(ctx, 470, 320, 130, 120, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e4c4';
  ctx.fillRect(484, 334, 102, 92);
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.arc(535, 342, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a2a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('CEREMONY', 535, 364);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('at dusk · Keeper', 535, 382);
  ctx.fillText('Pak Darma', 535, 398);
  ctx.fillStyle = 'rgba(90,58,42,0.5)';
  ctx.fillRect(496, 408, 78, 3);
  ctx.fillRect(504, 416, 62, 3);
  // crate, raised so the whole box, its FESTIVAL stamp and its hover
  // outline sit clear of the dialogue panel (panel top is y=492)
  ctx.fillStyle = '#8a5f3a';
  rr(ctx, 180, 408, 170, 68, 5);
  ctx.fill();
  ctx.strokeStyle = '#5f3f26';
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 408, 170, 68);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 425);
  ctx.lineTo(350, 425);
  ctx.stroke();
  ctx.fillStyle = 'rgba(60,36,20,0.65)';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('F E S T I V A L', 265, 468);
  if (!s.flags.crateCut) {
    ctx.strokeStyle = '#d9c9a0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(265, 406);
    ctx.lineTo(265, 474);
    ctx.moveTo(178, 442);
    ctx.lineTo(352, 442);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#a8763e';
    rr(ctx, 196, 394, 138, 20, 4);
    ctx.fill();
  }
  // Bimo stall hint east
  awning(ctx, 1060, 300, 190, '#b8452e', '#e8dcc0');
  ctx.fillStyle = '#4a2c3a';
  ctx.fillRect(1076, 336, 158, 150);
  lanternShape(ctx, 1110, 380, 0.9, '#e8b84b', true, t);
  lanternShape(ctx, 1180, 380, 0.9, '#c95f7a', true, t);
  doorway(ctx, 1122, 320, 'STALL →');
  person(ctx, 885, 404, { top: '#b8452e', apron: true, hat: 'cap', flip: true });
}

function drawStall(ctx, s, t) {
  awning(ctx, 90, 110, 560, '#2e7f86', '#e8dcc0');
  awning(ctx, 760, 110, 420, '#b8452e', '#e8dcc0');
  ctx.fillStyle = '#3d2438';
  ctx.fillRect(110, 150, 520, 330);
  ctx.fillRect(780, 150, 380, 330);
  // warm stall interior: shelf, jars, counter
  ctx.fillStyle = 'rgba(255,170,80,0.16)';
  ctx.fillRect(122, 158, 496, 314);
  ctx.fillRect(792, 158, 356, 314);
  ctx.fillStyle = '#5a3a2a';
  ctx.fillRect(130, 300, 480, 10);
  ctx.fillRect(800, 300, 340, 10);
  // shelf bottles and jars with necks and lids, on both stalls
  const jarCols = ['#c95f7a', '#7ac9a8', '#e8b84b', '#9a7ac9'];
  const shelfJar = (x, col, tall) => {
    ctx.fillStyle = col;
    rr(ctx, x, 300 - tall, 26, tall, 5);
    ctx.fill();
    ctx.fillRect(x + 8, 300 - tall - 8, 10, 8);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x + 6, 300 - tall - 12, 14, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 5, 300 - tall + 5, 5, tall - 12);
  };
  for (let i = 0; i < 7; i++) shelfJar(150 + i * 66, jarCols[i % 4], 24 + (i % 3) * 6);
  for (let i = 0; i < 5; i++) shelfJar(820 + i * 64, jarCols[(i + 1) % 4], 22 + (i % 3) * 7);
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(110, 452, 520, 28);
  ctx.fillRect(780, 452, 380, 28);
  doorway(ctx, 36, 320, '← GATE');
  doorway(ctx, 1148, 320, 'ALLEY →');
  const cols = ['#e8b84b', '#c95f7a', '#7ac9a8', '#e8875a', '#9a7ac9'];
  for (let i = 0; i < 6; i++) {
    if (i === 3) {
      // empty hook
      ctx.strokeStyle = '#d9c9a0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(150 + i * 78, 160);
      ctx.lineTo(150 + i * 78, 196);
      ctx.arc(150 + i * 78, 202, 7, 0, Math.PI * 1.4);
      ctx.stroke();
      continue;
    }
    lanternShape(ctx, 150 + i * 78, 196, 1.05, cols[i % cols.length], true, t);
  }
  for (let i = 0; i < 4; i++) lanternShape(ctx, 840 + i * 86, 196, 1.0, cols[(i + 2) % cols.length], true, t);
  // display case: an empty cushion and hook where the Pusaka hung,
  // cracked glass with a warm interior so the absence reads at a glance
  ctx.fillStyle = '#6b4632';
  rr(ctx, 520, 440, 240, 44, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,62,66,0.85)';
  rr(ctx, 538, 342, 204, 96, 4);
  ctx.fill();
  // back panel planks and a warm pool of light where the lantern hung,
  // so the empty space itself is the subject
  ctx.strokeStyle = 'rgba(60,24,30,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(538 + i * 51, 346);
    ctx.lineTo(538 + i * 51, 434);
    ctx.stroke();
  }
  // soft warm wash behind the cushion (gradient only, no bright core —
  // a core would read as a ball hanging in the case)
  const caseGlow = ctx.createRadialGradient(640, 384, 6, 640, 384, 86);
  caseGlow.addColorStop(0, 'rgba(255,196,100,0.28)');
  caseGlow.addColorStop(1, 'rgba(255,196,100,0)');
  ctx.fillStyle = caseGlow;
  ctx.beginPath();
  ctx.ellipse(640, 384, 86, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  // wide velvet cushion with a pressed hollow and gold tassels
  ctx.fillStyle = '#8a2f3a';
  rr(ctx, 556, 400, 168, 30, 9);
  ctx.fill();
  // a lighter top edge so the cushion reads as padded velvet, not a bar
  ctx.fillStyle = 'rgba(255,170,150,0.20)';
  rr(ctx, 560, 402, 160, 8, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(40,8,14,0.45)';
  ctx.beginPath();
  ctx.ellipse(640, 412, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(562, 408);
  ctx.lineTo(718, 408);
  ctx.stroke();
  for (const tx of [560, 716]) {
    ctx.beginPath();
    ctx.moveTo(tx, 424);
    ctx.lineTo(tx - 3, 434);
    ctx.moveTo(tx + 4, 424);
    ctx.lineTo(tx + 5, 434);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 346);
  ctx.lineTo(640, 362);
  ctx.arc(640, 368, 6, Math.PI * 1.1, Math.PI * 2.1);
  ctx.stroke();
  // the inside latch lever, lifted open on the inner frame
  ctx.fillStyle = '#d9a441';
  rr(ctx, 716, 376, 12, 5, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(722, 378, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,225,235,0.22)';
  rr(ctx, 532, 336, 216, 108, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(560, 444);
  ctx.lineTo(620, 336);
  ctx.lineTo(648, 336);
  ctx.lineTo(588, 444);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 4;
  ctx.strokeRect(532, 336, 216, 108);
  // one loose pane sits slightly ajar in its frame, and the crack is a
  // spiderweb from the impact point near the pane's top corner: short
  // radiating lines joined by two broken arcs, so it reads as cracked
  // glass at cover size, not a stick figure
  ctx.strokeStyle = 'rgba(240,250,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(545, 343, 96, 94);
  ctx.strokeStyle = 'rgba(240,250,255,0.9)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  const cx = 566;
  const cy = 360;
  const spokes = [[-16, -12], [4, -17], [20, -8], [24, 8], [12, 20], [-6, 22], [-18, 10], [-20, -4]];
  for (const [dx, dy] of spokes) {
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx, cy + dy);
  }
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0.4, 2.4);
  ctx.moveTo(cx + 15, cy - 4);
  ctx.arc(cx, cy, 16, -0.5, 1.8);
  ctx.moveTo(cx - 6, cy + 21);
  ctx.arc(cx, cy, 22, 1.2, 3.4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,250,255,0.95)';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(640, 366, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 372);
  ctx.lineTo(640, 392);
  ctx.stroke();
  if (!s.flags.caseSeen) {
    // a loose shard of case glass resting on the cushion: pale and
    // translucent with a bright edge, kept inside the frame so it
    // reads as glass on velvet, never as a white paper wedge
    ctx.fillStyle = 'rgba(196,228,238,0.82)';
    ctx.beginPath();
    ctx.moveTo(684, 424);
    ctx.lineTo(706, 430);
    ctx.lineTo(688, 433);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,250,255,0.95)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(690, 426);
    ctx.lineTo(699, 430);
    ctx.stroke();
  }
  // toolbox, sitting clear of the dialogue box so the whole box reads,
  // in a brighter red with a dark rim against the counter
  ctx.fillStyle = '#b8452e';
  rr(ctx, 880, 458, 130, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#5f281e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(884, 468);
  ctx.lineTo(1006, 468);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(917, 458);
  ctx.arc(945, 458, 28, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(936, 469, 18, 13);
}

function drawAlley(ctx, s, t) {
  awning(ctx, 60, 250, 380, '#7ac9a8', '#e8dcc0');
  ctx.fillStyle = '#3d2438';
  ctx.fillRect(80, 286, 340, 200);
  // stall sign on the stall front, below the awning — clear of the
  // case-notes panel in the top-left corner
  ctx.fillStyle = '#e8b84b';
  rr(ctx, 150, 300, 180, 36, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a5a1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a2418';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEH SARI', 240, 325);
  lanternShape(ctx, 540, 210, 1.0, '#e8b84b', true, t);
  lanternShape(ctx, 640, 196, 1.1, '#c95f7a', true, t);
  lanternShape(ctx, 740, 210, 1.0, '#7ac9a8', true, t);
  lanternShape(ctx, 1020, 200, 1.0, '#e8875a', true, t);
  // kettle on a small stove: squat body, short spout, handle, lid knob,
  // and a coal glow under it so it reads as a working tea kettle
  ctx.fillStyle = '#4a3548';
  rr(ctx, 140, 470, 82, 20, 4);
  ctx.fill();
  glowDot(ctx, 181, 478, 9, 'rgba(255,140,60,0.55)');
  ctx.fillStyle = '#9ab3bd';
  ctx.beginPath();
  ctx.ellipse(181, 450, 38, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(168, 442, 12, 7, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9ab3bd';
  ctx.beginPath();
  ctx.moveTo(213, 444);
  ctx.lineTo(236, 428);
  ctx.lineTo(240, 438);
  ctx.lineTo(218, 456);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e8894';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(181, 434, 24, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.fillStyle = '#5f7a86';
  rr(ctx, 169, 420, 24, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(181, 417, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // steam curls from the spout tip and the lid, kept soft and thin
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(237 + i * 3, 430);
    ctx.quadraticCurveTo(232 + i * 5 + Math.sin(t * 2 + i * 2) * 4, 408, 240 + i * 7, 390);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(181, 412);
  ctx.quadraticCurveTo(176 + Math.sin(t * 2 + 1) * 4, 394, 185, 378);
  ctx.stroke();
  person(ctx, 355, 404, { top: '#7ac9a8', scarf: '#c95f7a', apron: true });
  doorway(ctx, 36, 320, '← STALL');
  doorway(ctx, 1156, 310, 'SHRINE →');
  // laundry basket, raised clear of the dialogue box, with a cloth
  // draped over the rim (folds, not a plate)
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(562, 442);
  ctx.lineTo(708, 442);
  ctx.lineTo(696, 492);
  ctx.lineTo(574, 492);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5228';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(566, 456 + i * 12);
    ctx.lineTo(704, 456 + i * 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(578, 446);
  ctx.quadraticCurveTo(635, 424, 692, 446);
  ctx.lineTo(686, 458);
  ctx.quadraticCurveTo(662, 448, 648, 458);
  ctx.quadraticCurveTo(632, 447, 618, 458);
  ctx.quadraticCurveTo(600, 449, 586, 458);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,80,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(612, 438);
  ctx.lineTo(616, 452);
  ctx.moveTo(650, 436);
  ctx.lineTo(650, 450);
  ctx.stroke();
  // Momo sits upright beside the basket, fully above the dialogue box:
  // warm tabby fur, white chest, empty collar where the bell hung
  ctx.strokeStyle = '#6b4a3a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(748, 488);
  ctx.quadraticCurveTo(724, 470 + Math.sin(t * 1.6) * 4, 732, 452);
  ctx.stroke();
  ctx.fillStyle = '#8a5f43';
  ctx.beginPath();
  ctx.ellipse(780, 470, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e4c4';
  ctx.beginPath();
  ctx.ellipse(786, 474, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,24,0.55)';
  ctx.lineWidth = 2.5;
  for (const sx of [764, 772]) {
    ctx.beginPath();
    ctx.moveTo(sx, 456);
    ctx.quadraticCurveTo(sx - 3, 468, sx, 480);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5f43';
  ctx.beginPath();
  ctx.arc(788, 446, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(777, 436);
  ctx.lineTo(774, 421);
  ctx.lineTo(785, 431);
  ctx.moveTo(797, 434);
  ctx.lineTo(801, 420);
  ctx.lineTo(806, 433);
  ctx.fill();
  ctx.fillStyle = '#e8a0a8';
  ctx.beginPath();
  ctx.moveTo(779, 433);
  ctx.lineTo(777, 425);
  ctx.lineTo(783, 431);
  ctx.moveTo(799, 431);
  ctx.lineTo(801, 424);
  ctx.lineTo(804, 432);
  ctx.fill();
  // moonlit rim, both eyes, whiskers
  ctx.strokeStyle = 'rgba(255,224,160,0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(788, 446, 16, Math.PI * 1.05, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(782, 446, 2.8, 0, Math.PI * 2);
  ctx.arc(794, 446, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(796, 452);
  ctx.lineTo(808, 450);
  ctx.moveTo(796, 455);
  ctx.lineTo(807, 457);
  ctx.moveTo(780, 452);
  ctx.lineTo(768, 450);
  ctx.stroke();
  // the empty collar — the bell is the whole point of Sari's worry
  ctx.strokeStyle = '#b8452e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(788, 458, 11, 0.3, Math.PI - 0.3);
  ctx.stroke();
  if (!s.flags.bellTaken) glowDot(ctx, 640, 434, 5, 'rgba(255,200,90,0.7)');
  // sandal prints and oil drops: a readable trail in the visible ground
  // band above the dialogue box, leading toward the shrine doorway.
  // Each print is a sandal sole — a long pale sole, a separate heel pad
  // behind it and three toe marks ahead — alternating left and right,
  // so the clue reads as footprints, not stones. Oil drops are small
  // amber teardrops beside the prints, never glowing eggs on top.
  for (let i = 0; i < 5; i++) {
    const px = 898 + i * 40;
    const py = 464 + (i % 2) * 12;
    const tilt = i % 2 ? -0.18 : 0.18;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(tilt);
    ctx.fillStyle = 'rgba(236,220,186,0.92)';
    ctx.strokeStyle = 'rgba(96,72,44,0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(2, 0, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-14, 1, 5.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let toe = -1; toe <= 1; toe++) {
      ctx.beginPath();
      ctx.arc(18, toe * 4.5, 3 - Math.abs(toe) * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,92,64,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 4; i++) {
    const ox = 922 + i * 40;
    const oy = 452 + (i % 2) * 12;
    ctx.fillStyle = 'rgba(255,186,84,0.95)';
    ctx.beginPath();
    ctx.moveTo(ox, oy - 7);
    ctx.quadraticCurveTo(ox + 4.5, oy + 1, ox + 3.4, oy + 4);
    ctx.quadraticCurveTo(ox, oy + 7, ox - 3.4, oy + 4);
    ctx.quadraticCurveTo(ox - 4.5, oy + 1, ox, oy - 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath();
    ctx.arc(ox - 1.2, oy + 2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // a lit lantern hangs in the shrine doorway, marking the path onward
  lanternShape(ctx, 1204, 330, 0.85, '#e8b84b', true, t);
}

function drawShrine(ctx, s, t) {
  // steps
  ctx.fillStyle = '#7a5a72';
  ctx.fillRect(420, 452, 440, 22);
  ctx.fillRect(460, 424, 360, 22);
  ctx.fillRect(500, 396, 280, 22);
  ctx.fillStyle = 'rgba(255,215,106,0.35)';
  ctx.fillRect(420, 452, 440, 4);
  ctx.fillRect(460, 424, 360, 4);
  ctx.fillRect(500, 396, 280, 4);
  // stand + lantern: a wooden tripod stand whose legs and crossbar stay
  // visible below the lantern, so it never floats
  ctx.strokeStyle = '#6b4632';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 386);
  ctx.lineTo(606, 448);
  ctx.moveTo(640, 386);
  ctx.lineTo(674, 448);
  ctx.moveTo(640, 386);
  ctx.lineTo(640, 448);
  ctx.stroke();
  ctx.strokeStyle = '#8a5f3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(618, 424);
  ctx.lineTo(662, 424);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(640, 384, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!s.flags.lanternFound) {
    ctx.fillStyle = '#8a6a4a';
    ctx.beginPath();
    ctx.moveTo(560, 430);
    ctx.quadraticCurveTo(640, 220, 720, 430);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#75563c';
    ctx.beginPath();
    ctx.moveTo(600, 430);
    ctx.quadraticCurveTo(640, 260, 686, 430);
    ctx.closePath();
    ctx.fill();
    // ceremony cloth tied over the lantern: fold lines running down the
    // drape and a gold tie band across the cloth itself, so the mound
    // reads as a covered lantern, not a bare hill
    ctx.strokeStyle = 'rgba(70,48,30,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 336);
    ctx.quadraticCurveTo(628, 384, 620, 428);
    ctx.moveTo(640, 336);
    ctx.quadraticCurveTo(654, 384, 664, 428);
    ctx.moveTo(640, 336);
    ctx.lineTo(640, 428);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(584, 396);
    ctx.quadraticCurveTo(640, 408, 698, 396);
    ctx.lineTo(702, 410);
    ctx.quadraticCurveTo(640, 422, 580, 410);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(640, 402, 7, 0, Math.PI * 2);
    ctx.fill();
    // a tied knot at the crown with two ribbon tails, and a scalloped
    // hem along the drape's lower edge, so the mound reads as cloth
    // tied over the lantern rather than a smooth tent
    ctx.fillStyle = '#a8845a';
    ctx.beginPath();
    ctx.arc(640, 324, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8845a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(634, 330);
    ctx.quadraticCurveTo(624, 342, 620, 356);
    ctx.moveTo(646, 330);
    ctx.quadraticCurveTo(656, 342, 660, 356);
    ctx.stroke();
    ctx.fillStyle = '#75563c';
    for (let hx = 578; hx <= 702; hx += 18) {
      ctx.beginPath();
      ctx.arc(hx, 430, 9, 0, Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,48,30,0.55)';
    ctx.lineWidth = 2;
    for (let hx = 578; hx <= 702; hx += 18) {
      ctx.beginPath();
      ctx.arc(hx, 430, 9, 0, Math.PI);
      ctx.stroke();
    }
  } else {
    const lit = s.won;
    if (lit) glowDot(ctx, 640, 320, 120, 'rgba(255,185,75,0.55)');
    // once oil is poured the paper warms faintly — one step from light
    else if (s.flags.oilPoured) glowDot(ctx, 640, 324, 52, 'rgba(255,190,90,0.20)');
    lanternShape(ctx, 640, 300, 3.1, lit ? '#f2c14e' : '#c9b18a', lit, t);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(90,36,24,0.35)';
    ctx.fillText('PUSAKA', 641, 327);
    ctx.fillStyle = '#5a2418';
    ctx.fillText('PUSAKA', 640, 326);
    if (s.flags.oilPoured) {
      ctx.fillStyle = '#e8b84b';
      ctx.fillRect(612, 386, 56, 8);
    }
    if (s.flags.wickFitted) {
      ctx.strokeStyle = '#3a2b1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(640, 356);
      ctx.lineTo(640, 340);
      ctx.stroke();
    }
    if (lit) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.ellipse(640, 330, 9, 16 + Math.sin(t * 9) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // bells frame
  ctx.fillStyle = '#5a2d3a';
  ctx.fillRect(196, 230, 16, 250);
  ctx.fillRect(300, 230, 16, 250);
  ctx.fillRect(180, 214, 152, 20);
  for (let i = 0; i < 3; i++) {
    const bx = 226 + i * 34;
    // rope from the beam down to each bell
    ctx.strokeStyle = '#c9b98f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, 232);
    ctx.lineTo(bx, 244);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(bx - 10, 268);
    ctx.quadraticCurveTo(bx, 238, bx + 10, 268);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - 12, 268, 24, 5);
  }
  // Pak Darma stands beside the lantern stand, clear of the journal panel
  person(ctx, 770, 404, { top: '#6b5a8a', cane: true, elder: true, flip: true, skin: '#b57a52' });
  doorway(ctx, 36, 320, '← ALLEY');
  if (s.won) {
    for (let i = 0; i < 8; i++) lanternShape(ctx, 120 + i * 150, 170, 1.1, ['#e8b84b', '#c95f7a', '#7ac9a8'][i % 3], true, t);
  }
}

const ROOM_DRAW = { gate: drawGate, stall: drawStall, alley: drawAlley, shrine: drawShrine };

function drawItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (item === 'glass') {
    ctx.fillStyle = 'rgba(200,235,245,0.95)';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(4, -16);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7ab3c9';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (item === 'oil') {
    ctx.fillStyle = '#c97a3f';
    rr(ctx, -9, -4, 18, 20, 4);
    ctx.fill();
    ctx.fillRect(-4, -14, 8, 10);
    ctx.fillStyle = '#e8b84b';
    ctx.fillRect(-9, 4, 18, 6);
  } else if (item === 'bell') {
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a1e';
    ctx.fillRect(-8, 8, 16, 4);
    ctx.beginPath();
    ctx.arc(0, 14, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === 'wick') {
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 16);
    ctx.quadraticCurveTo(8, 2, -2, -14);
    ctx.stroke();
    ctx.strokeStyle = '#b8a67e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 16);
    ctx.quadraticCurveTo(8, 2, -2, -14);
    ctx.stroke();
  } else if (item === 'flint') {
    ctx.fillStyle = '#5a5a6e';
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.lineTo(-4, -12);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(10, -12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lh, maxLines = 3) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return Math.min(lines.length, maxLines);
}

export function hotspotRects(s) {
  return ROOMS[s.room].hotspots;
}

// Dialogue choices float above the characters' heads, never across
// their bodies: the stack's bottom edge sits just over head height.
// Each pill is sized to its own text and centred on the stack, so a
// short choice never stretches a wide bar across signs and scenery;
// render and input share this one geometry.
export const CHOICE_BOX = { x: 400, w: 640, bottom: 356 };
const measureCtx = typeof document !== 'undefined'
  ? document.createElement('canvas').getContext('2d')
  : null;
export function choicePill(text, i, n) {
  let tw = 300;
  if (measureCtx) {
    measureCtx.font = 'bold 15px Verdana, sans-serif';
    tw = measureCtx.measureText(`${i + 1}. ${text}`).width;
  }
  const w = Math.max(230, Math.min(CHOICE_BOX.w, Math.ceil(tw) + 48));
  return { x: CHOICE_BOX.x + (CHOICE_BOX.w - w) / 2, y: CHOICE_BOX.bottom - n * 36 + i * 36, w, h: 30 };
}

export function draw(ctx, s, ui) {
  const t = ui.time;
  ctx.clearRect(0, 0, W, H);
  sky(ctx, s.won);
  // ground first, then the room over it: ground props (footprints,
  // basket, toolbox, crate) must not be painted over by the floor.
  // String lights hang behind the room structures: their wires and
  // bulbs must never cross sign text (a bulb over the banner's P made
  // PASAR read as FASAR).
  ground(ctx);
  stringLights(ctx, t, s.won);
  ROOM_DRAW[s.room](ctx, s, t);
  // fireflies drifting over the market
  for (let i = 0; i < 14; i++) {
    const fx = (i * 197 + Math.sin(t * 0.7 + i * 2.3) * 26 + W) % W;
    const fy = 300 + ((i * 53) % 160) + Math.cos(t * 0.9 + i) * 10;
    glowDot(ctx, fx, fy, 2.2, 'rgba(255,220,130,0.5)');
  }

  // Rani, the inspector: bob hair with a gold pin, badge, satchel, magnifier
  const bob = ui.walking ? Math.abs(Math.sin(t * 10)) * -4 : Math.sin(t * 2) * 1.5;
  person(ctx, ui.raniX, 402, { top: '#2e7f86', hair: 'bob', badge: true, magnifier: true, satchel: true, bob, flip: ui.flip, walk: ui.walking ? t * 10 : 0 });

  // case checklist: the investigation at a glance, always on screen
  const panel = (!ui.title && !s.won)
    ? { x: 14, y: 58, w: 308, h: 34 + checklistOf(s).length * 19 }
    : null;
  // hotspot hover / labels — hidden while a modal layer (dialogue choices
  // or the evidence journal) owns the screen, so labels never collide
  // with choice pills or sit ghosted behind the journal panel
  const modal = (s.dialogue && ui.dialogueNode) || ui.journal;
  for (const h of modal ? [] : hotspotRects(s)) {
    const hover = ui.hoverId === h.id;
    const kb = ui.kbId === h.id;
    if (hover || kb || ui.showLabels) {
      ctx.strokeStyle = hover || kb ? '#ffd76a' : 'rgba(255,215,106,0.55)';
      ctx.lineWidth = hover || kb ? 3 : 2;
      ctx.setLineDash(hover || kb ? [] : [6, 5]);
      rr(ctx, h.x, h.y, h.w, h.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      const label = `${h.verb} ${h.label}`;
      ctx.font = 'bold 15px Verdana, sans-serif';
      const tw = ctx.measureText(label).width + 18;
      let lx = Math.max(8, Math.min(W - tw - 8, h.x + h.w / 2 - tw / 2));
      let ly = Math.max(56, h.y - 34);
      // keep the label pill clear of the case-notes panel
      if (panel && lx < panel.x + panel.w && lx + tw > panel.x && ly < panel.y + panel.h && ly + 26 > panel.y) {
        if (panel.x + panel.w + 8 + tw <= W - 8) lx = panel.x + panel.w + 8;
        else ly = panel.y + panel.h + 6;
      }
      ctx.fillStyle = 'rgba(20,14,36,0.92)';
      rr(ctx, lx, ly, tw, 26, 13);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#ffeec2';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + tw / 2, ly + 18);
    }
  }

  // case-notes panel drawn last among scene layers so its text stays
  // readable over hotspot outlines that pass behind it
  if (panel) {
    const steps = checklistOf(s);
    ctx.fillStyle = 'rgba(16,11,32,0.9)';
    rr(ctx, panel.x, panel.y, panel.w, panel.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CASE NOTES — J for journal', 26, 79);
    ctx.font = '12.5px Verdana, sans-serif';
    steps.forEach((st, i) => {
      const y = 100 + i * 19;
      ctx.fillStyle = st.done ? '#7ac9a8' : '#8f83b8';
      ctx.fillText(st.done ? '✓' : '·', 26, y);
      ctx.fillStyle = st.done ? '#cfe8d8' : '#e8dff5';
      ctx.fillText(st.label, 44, y);
    });
  }

  // top bar: title + objective
  ctx.fillStyle = 'rgba(16,11,32,0.88)';
  ctx.fillRect(0, 0, W, 48);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lentera Terakhir Pasar Senja', 16, 30);
  ctx.fillStyle = '#f2e4c4';
  ctx.font = '15px Verdana, sans-serif';
  const goalText = `Goal: ${ui.objective}`;
  const goalW = ctx.measureText(goalText).width;
  if (goalW > 800) ctx.font = `${Math.max(11, Math.floor(15 * 800 / goalW))}px Verdana, sans-serif`;
  ctx.fillText(goalText, 360, 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cdbfe8';
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText(ROOMS[s.room].name, W - 16, 30);

  // dialogue / narration box (hidden under the win screen, and hidden
  // on the title screen so the Start button never covers narration text)
  const boxY = 492;
  if (!s.won && !ui.title) {
  ctx.fillStyle = 'rgba(18,13,38,0.94)';
  rr(ctx, 16, boxY, W - 32, 102, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.speaker, 36, boxY + 28);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '17px Verdana, sans-serif';
  const shown = ui.typeText;
  wrapText(ctx, shown, 36, boxY + 54, W - 110, 22, 2);
  }

  if (s.dialogue) {
    const node = ui.dialogueNode;
    if (node) {
      const n = node.choices.length;
      node.choices.forEach((c, i) => {
        const pill = choicePill(c.text, i, n);
        const hov = ui.hoverChoice === i;
        ctx.fillStyle = hov ? '#ffd76a' : 'rgba(46,36,84,0.95)';
        rr(ctx, pill.x, pill.y, pill.w, pill.h, 15);
        ctx.fill();
        ctx.strokeStyle = '#ffd76a';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = hov ? '#241a2e' : '#ffeec2';
        ctx.font = 'bold 15px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${i + 1}. ${c.text}`, pill.x + pill.w / 2, pill.y + 20);
      });
    }
  }

  // evidence journal overlay (J / Journal button)
  if (ui.journal && !ui.title && !s.won) {
    const jx = 806;
    const jy = 58;
    const jw = 460;
    const jh = 420;
    ctx.fillStyle = 'rgba(18,13,38,0.97)';
    rr(ctx, jx, jy, jw, jh, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Evidence Journal', jx + 22, jy + 34);
    ctx.fillStyle = '#8f83b8';
    ctx.font = '12px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('J or Esc to close', jx + jw - 22, jy + 34);
    let cy = jy + 64;
    for (const clue of cluesOf(s)) {
      ctx.fillStyle = clue.found ? '#7ac9a8' : '#5a4f7a';
      ctx.font = 'bold 14px Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(clue.found ? '◆' : '◇', jx + 22, cy + 4);
      ctx.fillStyle = clue.found ? '#fdf6e0' : '#8f83b8';
      ctx.font = '13.5px Verdana, sans-serif';
      const used = wrapText(ctx, clue.found ? clue.text : 'Not discovered yet — keep investigating.', jx + 46, cy + 4, jw - 68, 17, 3);
      cy += used * 17 + 12;
    }
  }

  // inventory strip
  const invY = 604;
  ctx.fillStyle = 'rgba(14,10,30,0.96)';
  ctx.fillRect(0, invY, W, H - invY);
  ctx.strokeStyle = 'rgba(255,215,106,0.4)';
  ctx.beginPath();
  ctx.moveTo(0, invY);
  ctx.lineTo(W, invY);
  ctx.stroke();
  ctx.fillStyle = '#cdbfe8';
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, invY + 26);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText(s.selected ? `Using: ${ITEMS[s.selected].name}` : 'Click item, then hotspot', 16, invY + 48);
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillStyle = '#8f83b8';
  ctx.fillText(s.selected ? 'Esc cancels' : 'click again to examine', 16, invY + 66);
  const slot = 92;
  s.inventory.forEach((item, i) => {
    const x = 240 + i * (slot + 12);
    const sel = s.selected === item;
    ctx.fillStyle = sel ? '#ffd76a' : '#2e2454';
    rr(ctx, x, invY + 16, slot, 84, 10);
    ctx.fill();
    ctx.strokeStyle = sel ? '#fff3b0' : 'rgba(255,215,106,0.55)';
    ctx.lineWidth = sel ? 3 : 1.6;
    ctx.stroke();
    drawItemIcon(ctx, item, x + slot / 2, invY + 52, 1.25);
    ctx.fillStyle = sel ? '#241a2e' : '#ffeec2';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[item].name, x + slot / 2, invY + 92);
  });
  if (s.inventory.length === 0) {
    ctx.fillStyle = '#8f83b8';
    ctx.font = '14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('(empty — explore the market)', 240, invY + 62);
  }
  // buttons
  const btns = [['Journal', 830], ['Hint', 922], [ui.muted ? 'Unmute' : 'Mute', 1014], ['Restart', 1106]];
  ui.buttons = [];
  for (const [label, x] of btns) {
    ctx.fillStyle = '#2e2454';
    rr(ctx, x, invY + 22, 84, 36, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffeec2';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 42, invY + 45);
    ui.buttons.push({ label, x, y: invY + 22, w: 84, h: 36 });
  }
  ctx.fillStyle = '#8f83b8';
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: cycle hotspots · Enter: use · 1-3: dialogue · H: hint · J: journal', W - 16, H - 10);

  if (ui.toast) {
    ctx.font = 'bold 18px Verdana, sans-serif';
    const tw = ctx.measureText(ui.toast).width + 36;
    ctx.fillStyle = 'rgba(255,215,106,0.96)';
    rr(ctx, W / 2 - tw / 2, 58, tw, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#241a2e';
    ctx.textAlign = 'center';
    ctx.fillText(ui.toast, W / 2, 83);
  }

  if (ui.title) {
    ctx.fillStyle = 'rgba(10,7,24,0.88)';
    ctx.fillRect(0, 0, W, H);
    // soft backing panel behind the title block, so bright scene text
    // (the CEREMONY notice) never bleeds through the title letters
    ctx.fillStyle = 'rgba(12,8,28,0.55)';
    rr(ctx, 290, 236, 700, 244, 18);
    ctx.fill();
    ctx.textAlign = 'center';
    lanternShape(ctx, 640, 150, 2.4, '#f2c14e', true, t);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('Lentera Terakhir', 640, 300);
    ctx.fillText('Pasar Senja', 640, 356);
    ctx.fillStyle = '#f2e4c4';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('A point-and-click night-market mystery', 640, 396);
    ctx.font = '16px Verdana, sans-serif';
    ctx.fillText('The heirloom lantern has vanished an hour before the festival lighting.', 640, 438);
    ctx.fillText('Click hotspots to explore · talk, search, combine items · light the Pusaka.', 640, 464);
    ctx.fillStyle = '#ffd76a';
    rr(ctx, 540, 500, 200, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#241a2e';
    ctx.font = 'bold 21px Verdana, sans-serif';
    ctx.fillText(ui.hasSave ? 'New Case' : 'Start', 640, 534);
    ui.startBtn = { x: 540, y: 500, w: 200, h: 52 };
    if (ui.hasSave) {
      ctx.fillStyle = '#2e7f86';
      rr(ctx, 540, 564, 200, 44, 22);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fdf6e0';
      ctx.font = 'bold 18px Verdana, sans-serif';
      ctx.fillText('Continue', 640, 592);
      ui.continueBtn = { x: 540, y: 564, w: 200, h: 44 };
    } else ui.continueBtn = null;
  }

  if (s.won) {
    ctx.fillStyle = 'rgba(10,7,24,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(18,13,38,0.96)';
    rr(ctx, 300, 150, 680, 400, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // festival sparkles drifting inside the panel, kept clear of the
    // text band; side lanterns lit
    for (let i = 0; i < 26; i++) {
      const sx = 340 + ((i * 173) % 600);
      const sy = i % 2 ? 175 + ((i * 97) % 115) : 472 + ((i * 97) % 58);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.3));
      glowDot(ctx, sx, sy, 2.1 * tw, 'rgba(255,215,106,0.45)');
    }
    ctx.textAlign = 'center';
    lanternShape(ctx, 432, 204, 0.95, '#c95f7a', true, t);
    lanternShape(ctx, 848, 204, 0.95, '#7ac9a8', true, t);
    lanternShape(ctx, 640, 196, 1.7, '#f2c14e', true, t);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText('The Market Shines Again', 640, 310);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '17px Verdana, sans-serif';
    wrapText(ctx, 'Pak Darma rings the bells, Bimo weeps into his apron, and Momo jingles past the tea stall. The Pusaka lantern burns gold over Pasar Senja — case closed, Inspector Rani.', 640, 346, 560, 24, 4);
    ctx.fillStyle = '#cdbfe8';
    ctx.font = '15px Verdana, sans-serif';
    ctx.fillText(`Time ${ui.elapsed} · Clicks ${s.clicks} · Hints ${s.hintsUsed}`, 640, 452);
    ctx.fillStyle = '#ffd76a';
    rr(ctx, 540, 476, 200, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#241a2e';
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText('Play Again', 640, 506);
    ui.startBtn = { x: 540, y: 476, w: 200, h: 48 };
  }
}
