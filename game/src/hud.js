// Heads-up display: title, the pressure gauge that climbs with every lock opened,
// lock pips, the timer, the message line, and the inventory bar with combine slots.

import { roundRect } from './diver.js';
import { ITEMS } from './state.js';

export const HUD_H = 58;
export const BAR_Y = 624;
const BONE = '#efe6d0';
const RUST = '#c1442e';

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Inventory slot rectangles, shared by drawing and input. */
export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({
    id, x: 18 + i * 168, y: BAR_Y + 34, w: 158, h: 56,
  }));
}

export function drawTopHud(ctx, state) {
  ctx.fillStyle = 'rgba(3,26,34,0.94)';
  ctx.fillRect(0, 0, 1280, HUD_H);
  ctx.fillStyle = RUST;
  ctx.fillRect(0, HUD_H - 4, 1280, 4);
  ctx.textAlign = 'left';
  ctx.fillStyle = BONE;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('BATHYSPHERE No. 9', 20, 38);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#9fd8d2';
  ctx.fillText(state.objective, 344, 37);

  // Pressure gauge: the twist made visible — it climbs as locks open.
  const gx = 700; const gw = 270;
  ctx.fillStyle = BONE;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('PRESSURE', gx, 22);
  ctx.fillStyle = 'rgba(239,230,208,0.2)';
  roundRect(ctx, gx, 28, gw, 17, 8); ctx.fill();
  const frac = Math.min(1, state.pressure / 100);
  const colour = state.escaped ? '#2e9e7b' : state.pressure > 70 ? RUST : state.pressure > 45 ? '#e08a3c' : '#37b8b2';
  ctx.fillStyle = colour;
  if (frac > 0.02) {
    roundRect(ctx, gx, 28, Math.max(17, gw * frac), 17, 8); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(String(state.pressure), gx + gw + 12, 42);

  // Lock pips and timer.
  state.locksOpen.forEach((open, i) => {
    const px = 1052 + i * 44;
    ctx.fillStyle = open ? '#2e9e7b' : RUST;
    ctx.beginPath(); ctx.arc(px, 29, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? '✓' : String(i + 1), px, 35);
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = BONE;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(formatTime(state.elapsed), 1262, 38);
  ctx.textAlign = 'left';
}

/** One inventory icon, drawn from shapes: wrench, note, crank, cell, cutters. */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  if (id === 'wrench') {
    ctx.rotate(-0.7);
    ctx.strokeStyle = '#c3d2d4'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-14, 16); ctx.lineTo(8, -6); ctx.stroke();
    ctx.strokeStyle = '#c3d2d4'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(13, -11, 10, 0.6, Math.PI * 1.75); ctx.stroke();
  } else if (id === 'note') {
    ctx.fillStyle = BONE;
    roundRect(ctx, -15, -19, 30, 38, 3); ctx.fill();
    ctx.strokeStyle = '#8a7f63'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.moveTo(-9, -9 + i * 8); ctx.lineTo(9, -9 + i * 8); ctx.stroke();
    }
    ctx.strokeStyle = RUST; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 12, 6, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'crankArm' || id === 'crank') {
    ctx.strokeStyle = id === 'crank' ? '#c3d2d4' : '#8fa3a8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    if (id === 'crankArm') ctx.lineTo(-2, -4);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.fillStyle = '#77694c';
    ctx.beginPath(); ctx.arc(13, -16, 8, 0, Math.PI * 2); ctx.fill();
    if (id === 'crankArm') {
      ctx.strokeStyle = RUST; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(4, 12); ctx.stroke();
    }
  } else if (id === 'sonarCell') {
    ctx.fillStyle = '#1d7a6e';
    roundRect(ctx, -12, -18, 24, 36, 5); ctx.fill();
    ctx.fillStyle = '#7fe8dd';
    ctx.fillRect(-5, -23, 10, 6);
    ctx.strokeStyle = '#d8fff4'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, 8); ctx.lineTo(-3, -6); ctx.lineTo(2, 4); ctx.lineTo(7, -10);
    ctx.stroke();
  } else if (id === 'cutters') {
    ctx.strokeStyle = '#c3d2d4'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-4, -18); ctx.lineTo(10, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(-8, 16); ctx.stroke();
    ctx.fillStyle = RUST;
    ctx.beginPath(); ctx.arc(2, -2, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(3,26,34,0.96)';
  ctx.fillRect(0, BAR_Y, 1280, 720 - BAR_Y);
  ctx.fillStyle = RUST;
  ctx.fillRect(0, BAR_Y, 1280, 4);
  // Message line: what the room just told you.
  ctx.fillStyle = BONE;
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 20, BAR_Y + 25, 1010);
  ctx.fillStyle = '#9fd8d2';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('H hint · Tab look · Esc close', 1262, BAR_Y + 25);
  ctx.textAlign = 'left';
  // Inventory slots: click to select, click a second item to combine, click a
  // hotspot to use the selected item on it.
  for (const slot of inventorySlots(state)) {
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#7a2d1e' : 'rgba(239,230,208,0.1)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98c' : 'rgba(239,230,208,0.55)';
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.stroke();
    drawItemIcon(ctx, slot.id, slot.x + 30, slot.y + slot.h / 2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14.5px Georgia, serif';
    const words = ITEMS[slot.id].name.split(' ');
    if (words.length > 1 && ITEMS[slot.id].name.length > 13) {
      ctx.fillText(words.slice(0, -1).join(' '), slot.x + 56, slot.y + 25);
      ctx.fillText(words[words.length - 1], slot.x + 56, slot.y + 44);
    } else {
      ctx.fillText(ITEMS[slot.id].name, slot.x + 56, slot.y + 35);
    }
  }
  // Lock checklist filling the bar's right side: the whole escape at a glance.
  const lockNames = ['1 PRESSURE DIAL', '2 SONAR KEYPAD', '3 CHAINED HATCH'];
  lockNames.forEach((name, i) => {
    const lx = 556 + i * 238;
    const open = state.locksOpen[i];
    ctx.fillStyle = open ? 'rgba(46,158,123,0.28)' : 'rgba(239,230,208,0.08)';
    roundRect(ctx, lx, BAR_Y + 34, 226, 56, 10); ctx.fill();
    ctx.strokeStyle = open ? '#2e9e7b' : 'rgba(239,230,208,0.4)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = open ? '#2e9e7b' : RUST;
    ctx.beginPath(); ctx.arc(lx + 28, BAR_Y + 62, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? '✓' : String(i + 1), lx + 28, BAR_Y + 68);
    ctx.textAlign = 'left';
    ctx.fillStyle = BONE;
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillText(name, lx + 54, BAR_Y + 58);
    ctx.fillStyle = open ? '#7fe8c9' : '#e8a08c';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(open ? 'OPEN' : 'LOCKED', lx + 54, BAR_Y + 79);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(239,230,208,0.6)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Pockets empty. The sea provides.', 20, BAR_Y + 68);
  }
}

/** The escape banner, once the hatch stands open. */
export function drawEscapeBanner(ctx, state) {
  if (!state.escaped) return;
  ctx.fillStyle = 'rgba(3,26,34,0.82)';
  roundRect(ctx, 330, 68, 620, 106, 18); ctx.fill();
  ctx.strokeStyle = '#ffd98c'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('YOU ESCAPED', 640, 122);
  ctx.fillStyle = BONE;
  ctx.font = '21px Georgia, serif';
  ctx.fillText(
    `Pressure equalised · ${formatTime(state.elapsed)} below · ${state.hintsUsed} hint(s) · press R to dive again`,
    640, 156,
  );
  ctx.textAlign = 'left';
}
