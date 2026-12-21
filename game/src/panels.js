// Blueprint inspection sheets. The isometric camera never zooms: the diver holds up
// a chalk-on-blueprint panel beside the room, and the dial, keypad, chart, note and
// hatch wheel are worked on that sheet while the cabin stays in frame behind it.

import { roundRect } from './diver.js';

export const PANEL = { x: 916, y: 74, w: 340, h: 540 };

const BLUE = '#123a5e';
const CHALK = '#eaf2f8';
const RUST = '#e0684e';
const GREEN = '#7fe8dd';

function sheet(ctx, title) {
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = 'rgba(2,18,28,0.55)';
  roundRect(ctx, x + 10, y + 12, w, h, 14); ctx.fill();
  ctx.fillStyle = BLUE;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = CHALK; ctx.lineWidth = 3; ctx.stroke();
  // Blueprint grid.
  ctx.strokeStyle = 'rgba(234,242,248,0.13)'; ctx.lineWidth = 1;
  for (let gx = x + 28; gx < x + w; gx += 28) {
    ctx.beginPath(); ctx.moveTo(gx, y + 8); ctx.lineTo(gx, y + h - 8); ctx.stroke();
  }
  for (let gy = y + 28; gy < y + h; gy += 28) {
    ctx.beginPath(); ctx.moveTo(x + 8, gy); ctx.lineTo(x + w - 8, gy); ctx.stroke();
  }
  ctx.fillStyle = CHALK;
  // Title must clear the close cross: shrink to fit the space left of it.
  let titleSize = 23;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (ctx.measureText(title).width > w - 104 && titleSize > 15) {
    titleSize -= 1;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 28, y + 44);
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(234,242,248,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 28, y + 60); ctx.lineTo(x + w - 28, y + 60); ctx.stroke();
  // Close cross.
  ctx.strokeStyle = CHALK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w - 40, y + 22); ctx.lineTo(x + w - 22, y + 40);
  ctx.moveTo(x + w - 22, y + 22); ctx.lineTo(x + w - 40, y + 40);
  ctx.stroke();
}

function button(ctx, rect, label, accent) {
  ctx.fillStyle = accent ? RUST : 'rgba(234,242,248,0.14)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
  ctx.strokeStyle = CHALK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${rect.h > 54 ? 24 : 21}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function caption(ctx, lines, y) {
  ctx.fillStyle = 'rgba(234,242,248,0.92)';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, PANEL.x + PANEL.w / 2, y + i * 27));
}

/** Clickable rectangles for the open panel, shared by drawing and input. */
export function panelButtons(state) {
  const { x, y, w } = PANEL;
  const buttons = [{ id: 'close', x: x + w - 52, y: y + 10, w: 44, h: 44, label: '' }];
  if (state.panel === 'dial') {
    const labels = [['-10', -10], ['-1', -1], ['+1', 1], ['+10', 10]];
    labels.forEach(([label, delta], i) => {
      buttons.push({ id: 'dial', delta, label, x: x + 28 + i * 74, y: y + 356, w: 66, h: 54 });
    });
    buttons.push({ id: 'release', label: 'RELEASE', x: x + 58, y: y + 432, w: w - 116, h: 62, accent: true });
  }
  if (state.panel === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];
    keys.forEach((key, i) => {
      buttons.push({
        id: 'key', key, label: key,
        x: x + 52 + (i % 3) * 84, y: y + 252 + Math.floor(i / 3) * 66, w: 72, h: 56,
      });
    });
  }
  if (state.panel === 'hatch' && state.chainsCut && !state.escaped) {
    buttons.push({ id: 'wheel', label: 'TURN THE WHEEL', x: x + 44, y: y + 430, w: w - 88, h: 62, accent: true });
  }
  return buttons;
}

export function drawPanel(ctx, state, t) {
  if (!state.panel) return;
  const { x, y, w } = PANEL;
  const cx = x + w / 2;

  if (state.panel === 'dial') {
    sheet(ctx, 'LOCK 1 · PRESSURE DIAL');
    const gy = y + 208;
    ctx.fillStyle = '#efe6d0';
    ctx.beginPath(); ctx.arc(cx, gy, 112, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = CHALK; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = 'bold 21px Georgia, serif';
    for (const value of [0, 10, 20, 30, 38, 45, 60]) {
      const a = Math.PI * 0.75 + (value / 60) * Math.PI * 1.5;
      ctx.fillStyle = value === 38 ? '#c1442e' : '#31474e';
      ctx.textAlign = 'center';
      ctx.fillText(String(value), cx + Math.cos(a) * 84, gy + Math.sin(a) * 84 + 7);
      ctx.strokeStyle = value === 38 ? '#c1442e' : '#31474e';
      ctx.lineWidth = value === 38 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 96, gy + Math.sin(a) * 96);
      ctx.lineTo(cx + Math.cos(a) * 108, gy + Math.sin(a) * 108);
      ctx.stroke();
    }
    const needleA = Math.PI * 0.75 + (state.dialValue / 60) * Math.PI * 1.5;
    ctx.strokeStyle = '#c1442e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, gy);
    ctx.lineTo(cx + Math.cos(needleA) * 92, gy + Math.sin(needleA) * 92); ctx.stroke();
    ctx.fillStyle = '#31474e';
    ctx.beginPath(); ctx.arc(cx, gy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CHALK;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.dialValue} fathoms`, cx, y + 346);
    caption(ctx, ['The chart circled one depth.'], y + 526);
  }

  if (state.panel === 'keypad') {
    sheet(ctx, 'LOCK 2 · SONAR KEYPAD');
    // Ping trace, large: tall, low, tallest.
    ctx.fillStyle = 'rgba(4,34,43,0.85)';
    roundRect(ctx, x + 44, y + 84, w - 88, 104, 10); ctx.fill();
    ctx.strokeStyle = GREEN; ctx.lineWidth = 2.5; ctx.stroke();
    const peaks = [5, 2, 9];
    ctx.strokeStyle = GREEN; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 168);
    peaks.forEach((peak, i) => {
      const px = cx - 76 + i * 76;
      ctx.lineTo(px - 24, y + 168);
      ctx.lineTo(px, y + 168 - peak * 7.2);
      ctx.lineTo(px + 24, y + 168);
    });
    ctx.lineTo(x + w - 60, y + 168);
    ctx.stroke();
    ctx.fillStyle = GREEN;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    peaks.forEach((peak, i) => ctx.fillText(String(peak), cx - 76 + i * 76, y + 158 - peak * 7.2));
    // Entry display.
    ctx.fillStyle = 'rgba(234,242,248,0.14)';
    roundRect(ctx, x + 92, y + 202, w - 184, 40, 8); ctx.fill();
    ctx.strokeStyle = CHALK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px monospace';
    const shown = state.keypadEntry.padEnd(3, '·').split('').join(' ');
    ctx.fillText(shown, cx, y + 232);
  }

  if (state.panel === 'chart') {
    sheet(ctx, 'DEPTH CHART');
    ctx.fillStyle = '#efe6d0';
    roundRect(ctx, x + 58, y + 92, w - 116, 330, 8); ctx.fill();
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillStyle = '#31474e';
    ctx.textAlign = 'center';
    ctx.fillText('SOUNDINGS', cx, y + 140);
    ctx.font = 'bold 52px Georgia, serif';
    const rows = [['12', true], ['24', true], ['38', false], ['51', true]];
    rows.forEach(([label, crossed], i) => {
      const ry = y + 212 + i * 62;
      ctx.fillStyle = crossed ? '#8a7f63' : '#c1442e';
      ctx.fillText(label, cx, ry);
      if (crossed) {
        ctx.strokeStyle = '#c1442e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(cx - 48, ry - 16); ctx.lineTo(cx + 48, ry - 16); ctx.stroke();
      } else {
        ctx.strokeStyle = '#c1442e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(cx, ry - 17, 58, 34, 0, 0, Math.PI * 2); ctx.stroke();
      }
    });
    caption(ctx, ['Every sounding crossed out —', 'except one, circled in rust.'], y + 472);
  }

  if (state.panel === 'note') {
    sheet(ctx, "CAPTAIN'S NOTE");
    ctx.fillStyle = '#efe6d0';
    roundRect(ctx, x + 44, y + 100, w - 88, 300, 8); ctx.fill();
    ctx.fillStyle = '#31474e';
    ctx.font = 'italic 25px Georgia, serif';
    ctx.textAlign = 'center';
    const lines = ['"Three locks.', 'Mind the pressure —', 'it climbs as they open.', 'She watches', 'what you touch.', '— Capt. V."'];
    lines.forEach((line, i) => ctx.fillText(line, cx, y + 168 + i * 42));
    caption(ctx, ['The handwriting shakes', 'toward the end.'], y + 462);
  }

  if (state.panel === 'hatch') {
    sheet(ctx, 'LOCK 3 · HATCH');
    const hy = y + 232;
    ctx.fillStyle = '#5d7076';
    ctx.beginPath(); ctx.arc(cx, hy, 128, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = CHALK; ctx.lineWidth = 4; ctx.stroke();
    const wheelA = state.wheelTurns * 2.1 + (state.escaped ? t * 0.4 : 0);
    ctx.strokeStyle = RUST; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(cx, hy, 66, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 11;
    for (let i = 0; i < 4; i += 1) {
      const a = wheelA + (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(cx, hy);
      ctx.lineTo(cx + Math.cos(a) * 66, hy + Math.sin(a) * 66); ctx.stroke();
    }
    ctx.fillStyle = '#31474e';
    ctx.beginPath(); ctx.arc(cx, hy, 19, 0, Math.PI * 2); ctx.fill();
    if (!state.chainsCut) {
      ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 112, hy - 78); ctx.lineTo(cx + 112, hy + 78); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 112, hy - 78); ctx.lineTo(cx - 112, hy + 78); ctx.stroke();
      ctx.fillStyle = '#c1442e';
      roundRect(ctx, cx - 32, hy + 46, 64, 56, 10); ctx.fill();
      ctx.strokeStyle = '#8fa3a8'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, hy + 48, 23, Math.PI, Math.PI * 2); ctx.stroke();
      caption(ctx, ['Chained twice over.', 'The wheel will not move', 'until the chains go.'], y + 428);
    } else if (!state.escaped) {
      caption(ctx, [`Pressure ${state.pressure} — equalising.`, `${3 - state.wheelTurns} turn(s) to daylight.`], y + 402);
    }
  }

  for (const rect of panelButtons(state)) {
    if (rect.label) button(ctx, rect, rect.label, rect.accent);
  }
}
