// The cabin: an isometric cutaway bathysphere in deep teal, rust red and bone white.
// One room, one frame — porthole eye on the left wall, depth chart at the corner,
// chained hatch on the right wall, pressure dial and sonar locker on the floor.
// The camera never moves; inspection happens on a blueprint sheet (panels.js).

import { roundRect } from './diver.js';

export const VIEW = { width: 1280, height: 720 };

export const HOTSPOTS = [
  { id: 'porthole', label: 'PORTHOLE', x: 392, y: 268, r: 98 },
  { id: 'chart', label: 'DEPTH CHART', x: 578, y: 242, r: 78 },
  { id: 'hatch', label: 'ESCAPE HATCH · LOCK 3', x: 888, y: 248, r: 96 },
  { id: 'dial', label: 'PRESSURE DIAL · LOCK 1', x: 408, y: 452, r: 88 },
  { id: 'locker', label: 'SONAR LOCKER · LOCK 2', x: 878, y: 478, r: 94 },
  { id: 'crate', label: 'CRATE', x: 292, y: 566, r: 66 },
  { id: 'pipe', label: 'PIPES', x: 1018, y: 420, r: 54 },
];

export function hotspotCentre(id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  return spot ? { x: spot.x, y: spot.y } : { x: 640, y: 320 };
}

const TEAL_DEEP = '#04222b';
const WALL_L = '#14535e';
const WALL_R = '#0d3f4a';
const FLOOR = '#1b6a6e';
const RUST = '#c1442e';
const BONE = '#efe6d0';
const STEEL = '#8fa3a8';

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function rivets(ctx, x1, y1, x2, y2, count) {
  ctx.fillStyle = 'rgba(239,230,208,0.55)';
  for (let i = 0; i <= count; i += 1) {
    const x = x1 + ((x2 - x1) * i) / count;
    const y = y1 + ((y2 - y1) * i) / count;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function lockBadge(ctx, x, y, number, open) {
  ctx.fillStyle = open ? '#2e9e7b' : RUST;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BONE; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(open ? '✓' : String(number), x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

/** The sea outside the cutaway: gradient, god rays, kelp, bubbles, a passing fish. */
export function drawSea(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#0a4250');
  grad.addColorStop(0.55, '#062f3c');
  grad.addColorStop(1, TEAL_DEEP);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // God rays slanting from the surface far above.
  ctx.fillStyle = 'rgba(150,220,215,0.07)';
  for (const [x, w] of [[120, 90], [430, 130], [820, 100], [1120, 80]]) {
    poly(ctx, [[x, 0], [x + w, 0], [x + w - 190, 720], [x - 190, 720]], 'rgba(150,220,215,0.06)');
  }
  // Kelp silhouettes framing the cabin.
  ctx.strokeStyle = 'rgba(10,70,66,0.9)';
  ctx.lineCap = 'round';
  for (const [baseX, height, phase] of [[36, 430, 0], [78, 330, 2], [1218, 460, 1], [1172, 320, 3.4]]) {
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(baseX, 720);
    for (let i = 1; i <= 5; i += 1) {
      ctx.lineTo(baseX + Math.sin(t * 0.7 + phase + i) * 22, 720 - (height * i) / 5);
    }
    ctx.stroke();
  }
  // Bubbles rising past the hull.
  ctx.strokeStyle = 'rgba(190,235,230,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i += 1) {
    const seed = i * 137.5;
    const x = (seed % 1280) + Math.sin(t + i) * 9;
    const y = 720 - ((seed * 3 + t * (26 + (i % 5) * 9)) % 760);
    const r = 3 + (i % 4) * 2.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  }
  // A small fish crossing behind the cabin.
  const fishX = ((t * 46) % 1500) - 110;
  ctx.fillStyle = 'rgba(20,90,100,0.85)';
  ctx.beginPath(); ctx.ellipse(fishX, 128 + Math.sin(t * 2) * 8, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[fishX - 28, 128], [fishX - 48, 114], [fishX - 48, 142]], 'rgba(20,90,100,0.85)');
}

/** Walls, floor plates, corner pipes and the hanging lamp. */
export function drawCabinShell(ctx, state, t) {
  // Cutaway walls and floor.
  poly(ctx, [[640, 92], [196, 228], [196, 458], [640, 322]], WALL_L);
  poly(ctx, [[640, 92], [1084, 228], [1084, 458], [640, 322]], WALL_R);
  poly(ctx, [[640, 322], [1084, 458], [640, 622], [196, 458]], FLOOR);
  // Wall panel seams following the isometric grid.
  ctx.strokeStyle = 'rgba(4,34,43,0.4)';
  ctx.lineWidth = 3;
  for (const f of [0.25, 0.5, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(640 + (196 - 640) * f, 92 + (228 - 92) * f);
    ctx.lineTo(640 + (196 - 640) * f, 322 + (458 - 322) * f);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640 + (1084 - 640) * f, 92 + (228 - 92) * f);
    ctx.lineTo(640 + (1084 - 640) * f, 322 + (458 - 322) * f);
    ctx.stroke();
  }
  // Floor plate seams and a rust-red keel stripe.
  for (const f of [0.25, 0.5, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(640 + (196 - 640) * f, 322 + (458 - 322) * f);
    ctx.lineTo(1084 + (640 - 1084) * f, 458 + (622 - 458) * f);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640 + (1084 - 640) * f, 322 + (458 - 322) * f);
    ctx.lineTo(196 + (640 - 196) * f, 458 + (622 - 458) * f);
    ctx.stroke();
  }
  poly(ctx, [[612, 340], [668, 340], [660, 600], [620, 600]], 'rgba(193,68,46,0.5)');
  // Riveted cut edges — the dollhouse rim of the cutaway.
  rivets(ctx, 640, 92, 196, 228, 11);
  rivets(ctx, 640, 92, 1084, 228, 11);
  rivets(ctx, 196, 458, 640, 622, 11);
  rivets(ctx, 1084, 458, 640, 622, 11);
  ctx.strokeStyle = '#2b7d84'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(196, 228); ctx.lineTo(640, 92); ctx.lineTo(1084, 228); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(196, 458); ctx.lineTo(640, 622); ctx.lineTo(1084, 458); ctx.stroke();

  // Corner pipes with valve wheels, ticking as they cool.
  for (const dx of [-16, 16]) {
    ctx.strokeStyle = dx < 0 ? '#5d7076' : '#42565c';
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(640 + dx, 100); ctx.lineTo(640 + dx, 330); ctx.stroke();
  }
  ctx.strokeStyle = RUST; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(664, 196, 17, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 + t * 0.15;
    ctx.beginPath(); ctx.moveTo(664, 196); ctx.lineTo(664 + Math.cos(a) * 17, 196 + Math.sin(a) * 17); ctx.stroke();
  }

  // Hanging lamp: the warm heart of the room.
  const sway = Math.sin(t * 0.9) * 7;
  ctx.strokeStyle = '#31474e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 92); ctx.lineTo(640 + sway, 158); ctx.stroke();
  const glow = ctx.createRadialGradient(640 + sway, 176, 6, 640 + sway, 176, 210);
  glow.addColorStop(0, 'rgba(255,214,140,0.42)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(640 + sway, 176, 210, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[612 + sway, 172], [668 + sway, 172], [652 + sway, 146], [628 + sway, 146]], '#42565c');
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(640 + sway, 178, 14, 0, Math.PI * 2); ctx.fill();

  // Rope coil and hook on the left wall; a stencilled warning on the right.
  ctx.strokeStyle = '#9a8a68'; ctx.lineWidth = 9;
  for (const r of [34, 24, 14]) {
    ctx.beginPath(); ctx.ellipse(248, 308, r, r * 0.82, 0.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#31474e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(248, 260, 13, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  // Floor grate under the diver, bolts and a keel plate.
  ctx.strokeStyle = 'rgba(4,34,43,0.6)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(640, 598, 150, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 598, 104, 23, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 38, 574 + Math.abs(i) * 3);
    ctx.lineTo(640 + i * 38, 622 - Math.abs(i) * 3);
    ctx.stroke();
  }
}

/** The porthole, and the eye that follows whatever you inspect. */
export function drawPorthole(ctx, state, eyeTarget, t) {
  const { x, y } = hotspotCentre('porthole');
  ctx.fillStyle = '#42565c';
  ctx.beginPath(); ctx.arc(x, y, 100, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = STEEL;
  ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
  const glass = ctx.createRadialGradient(x - 30, y - 34, 10, x, y, 82);
  glass.addColorStop(0, '#155e6b');
  glass.addColorStop(1, '#04222b');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.arc(x, y, 80, 0, Math.PI * 2); ctx.fill();
  // The eye: bone-white, cyan iris, pupil tracking the inspected object.
  const dx = Math.max(-26, Math.min(26, (eyeTarget.x - x) / 14));
  const dy = Math.max(-18, Math.min(18, (eyeTarget.y - y) / 16));
  const blink = (t % 4.6) > 4.42 ? 0.12 : 1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 79, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#e8e2cc';
  ctx.beginPath(); ctx.ellipse(x, y, 74, 52 * blink, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#37b8b2';
  ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 30, 30 * blink, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#03161c';
  ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 14, 17 * blink, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(x + dx - 7, y + dy - 9, 5, 0, Math.PI * 2); ctx.fill();
  // A tentacle curls past the glass.
  ctx.strokeStyle = '#7a4a5e';
  ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 86, y + 46);
  ctx.bezierCurveTo(x - 34, y + 16 + Math.sin(t * 1.3) * 6, x + 30, y + 58, x + 86, y + 22);
  ctx.stroke();
  ctx.fillStyle = 'rgba(239,230,208,0.8)';
  for (const [sx, sy] of [[-58, 38], [-28, 30], [4, 38], [36, 44], [64, 34]]) {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Bolts around the ring.
  ctx.fillStyle = '#31474e';
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 94, y + Math.sin(a) * 94, 6, 0, Math.PI * 2); ctx.fill();
  }
}

/** The depth chart at the corner: every depth crossed out but one, circled in rust. */
export function drawChart(ctx) {
  poly(ctx, [[498, 138], [606, 190], [606, 310], [498, 258]], BONE);
  poly(ctx, [[498, 138], [606, 190], [606, 208], [498, 156]], '#d8cbae');
  ctx.save();
  ctx.translate(552, 224);
  ctx.transform(1, 0.49, 0, 1, 0, 0);
  ctx.fillStyle = '#31474e';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEPTHS', 0, -48);
  ctx.font = 'bold 28px Georgia, serif';
  const rows = [['12', -22, true], ['24', 4, true], ['38', 30, false], ['51', 54, true]];
  for (const [label, y, crossed] of rows) {
    ctx.fillStyle = crossed ? '#8a7f63' : RUST;
    ctx.fillText(label, 0, y);
    if (crossed) {
      ctx.strokeStyle = RUST; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-26, y - 9); ctx.lineTo(26, y - 9); ctx.stroke();
    } else {
      ctx.strokeStyle = RUST; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(0, y - 10, 34, 22, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Lock 1: the pressure dial machine, gauge face and crank socket. */
export function drawDialMachine(ctx, state, t) {
  const x = 408;
  // Isometric pedestal.
  poly(ctx, [[x - 86, 540], [x, 584], [x, 512], [x - 86, 468]], '#0d3f4a');
  poly(ctx, [[x + 86, 540], [x, 584], [x, 512], [x + 86, 468]], '#093039');
  poly(ctx, [[x - 86, 468], [x, 512], [x + 86, 468], [x, 424]], '#14535e');
  // Compartment door below the gauge — open once lock 1 falls.
  ctx.fillStyle = state.locksOpen[0] ? '#03161c' : '#1b6a6e';
  roundRect(ctx, x - 44, 520, 88, 52, 8); ctx.fill();
  ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.stroke();
  if (!state.locksOpen[0]) {
    ctx.fillStyle = BONE;
    ctx.beginPath(); ctx.arc(x + 30, 546, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Gauge.
  const gy = 438;
  ctx.fillStyle = '#42565c';
  ctx.beginPath(); ctx.arc(x, gy, 80, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BONE;
  ctx.beginPath(); ctx.arc(x, gy, 69, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#31474e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px Georgia, serif';
  for (const value of [0, 15, 30, 38, 45, 60]) {
    const a = Math.PI * 0.75 + (value / 60) * Math.PI * 1.5;
    const tx = x + Math.cos(a) * 52;
    const ty = gy + Math.sin(a) * 52;
    ctx.fillStyle = value === 38 ? RUST : '#31474e';
    ctx.fillText(String(value), tx, ty + 6);
    ctx.strokeStyle = value === 38 ? RUST : '#31474e';
    ctx.lineWidth = value === 38 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 60, gy + Math.sin(a) * 60);
    ctx.lineTo(x + Math.cos(a) * 67, gy + Math.sin(a) * 67);
    ctx.stroke();
  }
  // Needle, trembling harder as pressure climbs.
  const tremble = Math.sin(t * 23) * (state.pressure / 900);
  const needleA = Math.PI * 0.75 + (state.dialValue / 60) * Math.PI * 1.5 + tremble;
  ctx.strokeStyle = RUST; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, gy);
  ctx.lineTo(x + Math.cos(needleA) * 56, gy + Math.sin(needleA) * 56); ctx.stroke();
  ctx.fillStyle = '#31474e';
  ctx.beginPath(); ctx.arc(x, gy, 10, 0, Math.PI * 2); ctx.fill();
  // Crank, once fitted; an empty square socket before that.
  if (state.crankFitted) {
    const a = state.dialValue * 0.42;
    ctx.strokeStyle = STEEL; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x + 74, gy + 44);
    ctx.lineTo(x + 74 + Math.cos(a) * 34, gy + 44 + Math.sin(a) * 34); ctx.stroke();
    ctx.fillStyle = '#77694c';
    ctx.beginPath(); ctx.arc(x + 74 + Math.cos(a) * 40, gy + 44 + Math.sin(a) * 40, 11, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#03161c';
    ctx.fillRect(x + 62, gy + 32, 24, 24);
    ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.strokeRect(x + 62, gy + 32, 24, 24);
  }
  lockBadge(ctx, x - 80, gy - 52, 1, state.locksOpen[0]);
}

/** Lock 2: the sonar locker — ping trace, glowing keypad, door that falls open. */
export function drawSonarLocker(ctx, state, t) {
  const x = 878;
  // Isometric body, kept low so the chained hatch above it stays fully in frame.
  poly(ctx, [[x - 90, 570], [x, 612], [x, 402], [x - 90, 360]], '#0d3f4a');
  poly(ctx, [[x + 90, 570], [x, 612], [x, 402], [x + 90, 360]], '#093039');
  poly(ctx, [[x - 90, 360], [x, 402], [x + 90, 360], [x, 318]], '#17616d');
  // Front face (the right isometric plane carries screen and keypad).
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, 402); ctx.lineTo(x + 90, 360); ctx.lineTo(x + 90, 570); ctx.lineTo(x, 612);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = state.locksOpen[1] ? '#06222b' : '#14606c';
  ctx.fillRect(x, 352, 96, 268);
  // Sonar screen with three ping peaks: tall, low, tallest — 5, 2, 9.
  ctx.fillStyle = '#04222b';
  roundRect(ctx, x + 13, 398, 66, 74, 6); ctx.fill();
  ctx.strokeStyle = '#37b8b2'; ctx.lineWidth = 2.5; ctx.stroke();
  const peaks = [5, 2, 9];
  ctx.strokeStyle = '#7fe8dd'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 17, 452);
  peaks.forEach((peak, i) => {
    const px = x + 29 + i * 19;
    ctx.lineTo(px - 6, 452);
    ctx.lineTo(px, 452 - peak * 4.8);
    ctx.lineTo(px + 6, 452);
  });
  ctx.lineTo(x + 75, 452);
  ctx.stroke();
  ctx.fillStyle = '#7fe8dd';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  peaks.forEach((peak, i) => ctx.fillText(String(peak), x + 29 + i * 19, 467));
  // Keypad grid: dark until the cell is fitted, then harbour-green.
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const kx = x + 16 + col * 21;
      const ky = 482 + row * 27;
      const lit = state.cellFitted || state.locksOpen[1];
      ctx.fillStyle = lit ? '#1d7a6e' : '#31474e';
      roundRect(ctx, kx, ky, 17, 21, 3); ctx.fill();
      ctx.fillStyle = lit ? '#d8fff4' : '#9db4ba';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(String(row * 3 + col + 1), kx + 8.5, ky + 15);
    }
  }
  if (state.locksOpen[1]) {
    ctx.fillStyle = 'rgba(127,232,221,0.16)';
    ctx.fillRect(x, 352, 96, 268);
  }
  ctx.restore();
  // Side face detail: vents and a stencilled label.
  ctx.fillStyle = 'rgba(239,230,208,0.75)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(x - 46, 452);
  ctx.transform(1, -0.47, 0, 1, 0, 0);
  ctx.fillText('SONAR', 0, 0);
  ctx.restore();
  ctx.strokeStyle = 'rgba(4,34,43,0.55)'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 72, 492 + i * 18);
    ctx.lineTo(x - 22, 468 + i * 18);
    ctx.stroke();
  }
  // Ping rings escaping the locker once it is powered.
  if (state.cellFitted && !state.locksOpen[1]) {
    ctx.strokeStyle = 'rgba(127,232,221,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const r = 26 + ((t * 42 + i * 30) % 90);
      ctx.globalAlpha = Math.max(0, 0.7 - r / 130);
      ctx.beginPath(); ctx.arc(x + 46, 432, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  lockBadge(ctx, x - 58, 398, 2, state.locksOpen[1]);
}

/** Lock 3: the chained escape hatch on the right wall. */
export function drawHatch(ctx, state, t) {
  const { x, y } = hotspotCentre('hatch');
  ctx.fillStyle = '#42565c';
  ctx.beginPath(); ctx.arc(x, y, 96, 0, Math.PI * 2); ctx.fill();
  if (state.escaped) {
    // Daylight and open sea beyond, light spilling into the cabin.
    const sea = ctx.createRadialGradient(x, y - 20, 8, x, y, 92);
    sea.addColorStop(0, '#cdeffd');
    sea.addColorStop(0.6, '#5fb8c9');
    sea.addColorStop(1, '#1d7a8c');
    ctx.fillStyle = sea;
    ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,200,0.35)';
    poly(ctx, [[x - 70, y + 60], [x + 70, y + 60], [x - 190, 620], [x - 330, 620]], 'rgba(255,244,200,0.20)');
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(x + 34, y - 48, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 44 + i * 44, y - 38 + Math.sin(t * 2 + i) * 4, 20, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    // The door itself, swung wide on its hinges: hinge straps bolt it to the
    // frame, and its wheel and rivets say hatch door, not a loose oval.
    ctx.fillStyle = '#31474e';
    for (const hy of [y - 52, y + 52]) {
      ctx.beginPath();
      ctx.moveTo(x + 74, hy - 11); ctx.lineTo(x + 104, hy - 16);
      ctx.lineTo(x + 104, hy + 16); ctx.lineTo(x + 74, hy + 11);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = BONE;
      ctx.beginPath(); ctx.arc(x + 82, hy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#31474e';
    }
    const doorGrad = ctx.createLinearGradient(x + 78, y, x + 140, y);
    doorGrad.addColorStop(0, '#42565c');
    doorGrad.addColorStop(0.45, '#7d9299');
    doorGrad.addColorStop(1, '#5d7076');
    ctx.fillStyle = doorGrad;
    ctx.beginPath(); ctx.ellipse(x + 108, y + 6, 30, 88, 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#31474e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 108, y + 6, 20, 74, 0.16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(49,71,78,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    // Wheel seen edge-on on the swung door, plus its hub.
    ctx.strokeStyle = RUST; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(x + 106, y + 6, 9, 34, 0.16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 106, y - 28); ctx.lineTo(x + 106, y + 40); ctx.stroke();
    ctx.fillStyle = '#31474e';
    ctx.beginPath(); ctx.arc(x + 106, y + 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BONE;
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI * 2) / 8;
      ctx.beginPath();
      ctx.arc(x + 108 + Math.cos(a) * 24, y + 6 + Math.sin(a) * 80, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const door = ctx.createRadialGradient(x - 28, y - 30, 12, x, y, 96);
    door.addColorStop(0, '#7d9299');
    door.addColorStop(1, '#42565c');
    ctx.fillStyle = door;
    ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
    // Wheel.
    const wheelA = state.wheelTurns * 2.1;
    ctx.strokeStyle = RUST; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 8;
    for (let i = 0; i < 4; i += 1) {
      const a = wheelA + (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44); ctx.stroke();
    }
    ctx.fillStyle = '#31474e';
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    // Chains crossed over the door, padlock at the crossing — until cut.
    if (!state.chainsCut) {
      ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 84, y - 58); ctx.lineTo(x + 84, y + 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 84, y - 58); ctx.lineTo(x - 84, y + 58); ctx.stroke();
      ctx.strokeStyle = STEEL; ctx.lineWidth = 4;
      ctx.setLineDash([9, 8]);
      ctx.beginPath(); ctx.moveTo(x - 84, y - 58); ctx.lineTo(x + 84, y + 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 84, y - 58); ctx.lineTo(x - 84, y + 58); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = RUST;
      roundRect(ctx, x - 24, y + 34, 48, 42, 8); ctx.fill();
      ctx.strokeStyle = STEEL; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(x, y + 36, 17, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = BONE;
      ctx.beginPath(); ctx.arc(x, y + 54, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 3, y + 54, 6, 12);
    } else {
      // Cut chain ends dangling.
      ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 84, y - 58); ctx.quadraticCurveTo(x - 60, y + 6, x - 76, y + 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 84, y - 58); ctx.quadraticCurveTo(x + 60, y + 6, x + 76, y + 52); ctx.stroke();
    }
  }
  ctx.fillStyle = '#31474e';
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI * 2) / 12;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 90, y + Math.sin(a) * 90, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  lockBadge(ctx, x + 74, y - 76, 3, state.locksOpen[2]);
}

/** Crate, pipes and the leak that starts once lock 2 opens. */
export function drawProps(ctx, state, t) {
  // Crate, front-left; lid thrown back once searched.
  const cx = 292; const cy = 566;
  poly(ctx, [[cx - 70, cy + 26], [cx, cy + 58], [cx, cy - 6], [cx - 70, cy - 38]], '#77694c');
  poly(ctx, [[cx + 70, cy + 26], [cx, cy + 58], [cx, cy - 6], [cx + 70, cy - 38]], '#5f5138');
  poly(ctx, [[cx - 70, cy - 38], [cx, cy - 6], [cx + 70, cy - 38], [cx, cy - 70]], state.crateOpen ? '#2c2118' : '#9a8a68');
  ctx.strokeStyle = 'rgba(44,33,24,0.65)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 70, cy - 6); ctx.lineTo(cx, cy + 26); ctx.lineTo(cx + 70, cy - 6); ctx.stroke();
  if (state.crateOpen) {
    poly(ctx, [[cx - 70, cy - 38], [cx, cy - 70], [cx - 34, cy - 112], [cx - 96, cy - 78]], '#9a8a68');
    ctx.fillStyle = '#cbbd97';
    ctx.beginPath(); ctx.ellipse(cx, cy - 40, 40, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = BONE;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('No. 9', cx + 34, cy + 22);

  // Pipe run down the right wall; after lock 2 it weeps a bright arc of seawater.
  ctx.strokeStyle = '#42565c'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1018, 250); ctx.lineTo(1018, 560); ctx.stroke();
  ctx.strokeStyle = '#5d7076'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1012, 250); ctx.lineTo(1012, 560); ctx.stroke();
  for (const y of [320, 440, 540]) {
    ctx.fillStyle = RUST;
    ctx.fillRect(1002, y, 32, 13);
  }
  if (state.locksOpen[1] && !state.escaped) {
    ctx.strokeStyle = 'rgba(170,230,240,0.9)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 26; i += 1) {
      const phase = ((t * 1.7 + i / 26) % 1);
      const px = 1018 - phase * 150;
      const py = 392 + phase * phase * 190 - phase * 34;
      ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(170,230,240,0.9)';
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(120,205,220,0.35)';
    ctx.beginPath(); ctx.ellipse(890, 596, 86, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
}

/** Pulsing outline and name tag on the hovered / keyboard-focused hotspot. */
export function drawHotspotFocus(ctx, spot, t) {
  if (!spot) return;
  ctx.strokeStyle = `rgba(239,230,208,${0.65 + Math.sin(t * 5) * 0.3})`;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([12, 9]);
  ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r * 0.72, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(spot.label).width + 26;
  const lx = Math.max(14, Math.min(VIEW.width - w - 14, spot.x - w / 2));
  const ly = Math.max(66, spot.y - spot.r * 0.72 - 40);
  ctx.fillStyle = 'rgba(4,34,43,0.92)';
  roundRect(ctx, lx, ly, w, 30, 8); ctx.fill();
  ctx.strokeStyle = BONE; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = BONE;
  ctx.textAlign = 'center';
  ctx.fillText(spot.label, lx + w / 2, ly + 20);
}
