// BATHYSPHERE No. 9 — entry point: canvas, mouse and keyboard input, the frame loop.
// Mouse: click hotspots to inspect, inventory to select/combine, panels to work locks.
// Keyboard: Tab/arrows look around, Enter inspects (or turns the wheel), digits key
// the sonar code, arrows turn the dial, 1-6 pick items, H asks for a hint, Esc closes.

import {
  createGame, shotState, inspect, clickItem, useSelectedOn, turnDial, releaseDial,
  pressKey, turnWheel, requestHint, tick,
} from './state.js';
import {
  VIEW, HOTSPOTS, hotspotCentre, drawSea, drawCabinShell, drawPorthole, drawChart,
  drawDialMachine, drawSonarLocker, drawHatch, drawProps, drawHotspotFocus,
} from './room.js';
import { drawDiver } from './diver.js';
import { drawPanel, panelButtons, PANEL } from './panels.js';
import { drawTopHud, drawBottomBar, drawEscapeBanner, inventorySlots } from './hud.js';
import { sounds, startAmbience } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? shotState(shot) : createGame();
let focusIndex = 1; // the depth chart: the first thing the room wants you to read
let hover = null;
let mouse = { x: 640, y: 320 };
const FROZEN_T = 2.4;

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function hotspotAt(x, y) {
  // Nearest hotspot whose disc contains the point; panel area never falls through.
  if (state.panel && x >= PANEL.x && x <= PANEL.x + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
    return null;
  }
  let best = null;
  let bestDist = Infinity;
  for (const spot of HOTSPOTS) {
    const dist = Math.hypot(x - spot.x, y - spot.y);
    if (dist < spot.r && dist < bestDist) {
      best = spot;
      bestDist = dist;
    }
  }
  return best;
}

function soundFor(before, after) {
  const opened = after.locksOpen.filter(Boolean).length - before.locksOpen.filter(Boolean).length;
  if (after.escaped && !before.escaped) return sounds.escape();
  if (opened > 0) return sounds.clunk();
  if (after.chainsCut && !before.chainsCut) return sounds.snap();
  if (after.crankFitted && !before.crankFitted) return sounds.clunk();
  if (after.cellFitted && !before.cellFitted) return sounds.ping();
  if (after.inventory.length > before.inventory.length) return sounds.pickup();
  if (after.shake > before.shake) return sounds.refuse();
  return sounds.click();
}

function act(fn) {
  const before = JSON.parse(JSON.stringify(state));
  const result = fn();
  soundFor(before, state);
  return result;
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toGameCoords(event);
  hover = hotspotAt(mouse.x, mouse.y);
  canvas.style.cursor = hover || panelButtonAt(mouse.x, mouse.y) || inventoryAt(mouse.x, mouse.y)
    ? 'pointer' : 'default';
});

function panelButtonAt(x, y) {
  if (!state.panel) return null;
  return panelButtons(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function inventoryAt(x, y) {
  return inventorySlots(state).find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

canvas.addEventListener('pointerdown', (event) => {
  startAmbience();
  const { x, y } = toGameCoords(event);
  const button = panelButtonAt(x, y);
  if (button) {
    if (button.id === 'close') state.panel = null;
    else if (button.id === 'dial') { turnDial(state, button.delta); sounds.dialTurn(); }
    else if (button.id === 'release') act(() => releaseDial(state));
    else if (button.id === 'key') {
      if (button.key === 'DEL') state.keypadEntry = state.keypadEntry.slice(0, -1);
      else act(() => pressKey(state, button.key));
      sounds.key();
    } else if (button.id === 'wheel') act(() => turnWheel(state)) && sounds.wheel();
    return;
  }
  const slot = inventoryAt(x, y);
  if (slot) {
    act(() => clickItem(state, slot.id));
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    focusIndex = HOTSPOTS.indexOf(spot);
    act(() => (state.selected ? useSelectedOn(state, spot.id) : inspect(state, spot.id)));
  } else if (state.panel && x < PANEL.x) {
    state.panel = null;
  }
});

addEventListener('keydown', (event) => {
  startAmbience();
  const key = event.key;
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
    // Arrows turn the dial while its panel is open; otherwise they look around.
    if (state.panel === 'dial' && key !== 'Tab') {
      turnDial(state, key === 'ArrowRight' ? 1 : -1);
      sounds.dialTurn();
      event.preventDefault();
      return;
    }
    const step = key === 'ArrowLeft' ? -1 : 1;
    focusIndex = (focusIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
    state.inspected = HOTSPOTS[focusIndex].id;
    event.preventDefault();
    return;
  }
  if (key === 'Enter' || key === ' ') {
    if (state.panel === 'dial') act(() => releaseDial(state));
    else if (state.panel === 'hatch' && state.chainsCut) { act(() => turnWheel(state)); sounds.wheel(); }
    else {
      const spot = HOTSPOTS[focusIndex];
      act(() => (state.selected ? useSelectedOn(state, spot.id) : inspect(state, spot.id)));
    }
    event.preventDefault();
    return;
  }
  if (key === 'Escape') { state.panel = null; state.selected = null; return; }
  if (key === 'h' || key === 'H') { act(() => requestHint(state)); return; }
  if ((key === 'r' || key === 'R') && state.escaped) { state = createGame(); return; }
  if (/^[1-6]$/.test(key)) {
    const id = state.inventory[Number(key) - 1];
    if (id) act(() => clickItem(state, id));
    return;
  }
  if (state.panel === 'keypad' && /^[0-9]$/.test(key)) {
    act(() => pressKey(state, key));
    sounds.key();
  }
  if (state.panel === 'keypad' && key === 'Backspace') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(state, dt);
  const t = shot ? FROZEN_T : now / 1000;
  const shakeX = state.shake > 0 ? Math.sin(now / 28) * 7 * state.shake : 0;

  ctx.save();
  ctx.translate(shakeX, 0);
  drawSea(ctx, t);
  drawCabinShell(ctx, state, t);
  drawChart(ctx);
  const eyeTarget = state.panel ? { x: PANEL.x + PANEL.w / 2, y: PANEL.y + 240 } : hotspotCentre(state.inspected);
  drawPorthole(ctx, state, eyeTarget, t);
  drawHatch(ctx, state, t);
  drawProps(ctx, state, t);
  drawDialMachine(ctx, state, t);
  drawSonarLocker(ctx, state, t);
  drawDiver(ctx, state, eyeTarget, t);
  const focus = hover || (shot ? null : HOTSPOTS[focusIndex]);
  if (!state.panel && !state.escaped) drawHotspotFocus(ctx, focus, t);
  ctx.restore();

  drawPanel(ctx, state, t);
  drawTopHud(ctx, state);
  drawBottomBar(ctx, state);
  drawEscapeBanner(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
