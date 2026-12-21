// The diver: a big weathered-steel helmet on a canvas suit, standing fixed at the
// hatch-side of the cabin. He never walks to an object — he turns his helmet and
// points at whatever you inspect, and lifts the blueprint sheet for a closer look.

export const DIVER = { x: 640, feetY: 592, helmetY: 368, helmetR: 60 };

const STEEL = '#8fa3a8';
const STEEL_DARK = '#5d7076';
const CANVAS = '#9a8a68';
const CANVAS_DARK = '#77694c';
const RUST = '#c1442e';
const BONE = '#efe6d0';

function limb(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Draw the diver. `pointAt` is the inspected object's centre; `t` animates breath. */
export function drawDiver(ctx, state, pointAt, t) {
  const { x, feetY, helmetY, helmetR } = DIVER;
  const bob = Math.sin(t * 1.4) * 2.5;
  const hy = helmetY + bob;

  // Shadow pool on the floor plates.
  ctx.fillStyle = 'rgba(2,24,30,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 8, 92, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Air tanks behind the shoulders.
  for (const dx of [-58, 58]) {
    ctx.fillStyle = STEEL_DARK;
    roundRect(ctx, x + dx - 17, hy + 52, 34, 118, 16);
    ctx.fill();
    ctx.fillStyle = RUST;
    ctx.fillRect(x + dx - 17, hy + 88, 34, 10);
  }

  // Legs and lead boots.
  limb(ctx, x - 26, feetY - 96, x - 34, feetY - 16, 34, CANVAS_DARK);
  limb(ctx, x + 26, feetY - 96, x + 36, feetY - 16, 34, CANVAS);
  ctx.fillStyle = '#3d3a33';
  roundRect(ctx, x - 62, feetY - 20, 56, 20, 6); ctx.fill();
  roundRect(ctx, x + 10, feetY - 20, 56, 20, 6); ctx.fill();

  // Canvas torso with a rust-red chest plate and straps.
  ctx.fillStyle = CANVAS;
  roundRect(ctx, x - 56, hy + 48, 112, 118, 30); ctx.fill();
  ctx.fillStyle = CANVAS_DARK;
  roundRect(ctx, x - 56, hy + 128, 112, 38, 18); ctx.fill();
  ctx.strokeStyle = '#4c4230';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 52, hy + 56); ctx.lineTo(x + 40, hy + 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 52, hy + 56); ctx.lineTo(x - 40, hy + 150); ctx.stroke();
  ctx.fillStyle = RUST;
  roundRect(ctx, x - 36, hy + 64, 72, 54, 10); ctx.fill();
  ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = BONE;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('No. 9', x, hy + 101);

  // The arm on the target's side points at the inspected object (or rises in
  // triumph once escaped); the other arm hangs, holding the lamp.
  const side = state.escaped || pointAt.x >= x ? 1 : -1;
  const shoulder = { x: x + 52 * side, y: hy + 66 };
  let hand;
  if (state.escaped) {
    hand = { x: x + 112, y: hy - 74 + Math.sin(t * 5) * 6 };
  } else {
    const angle = Math.atan2(pointAt.y - shoulder.y, pointAt.x - shoulder.x);
    const reach = 138;
    hand = { x: shoulder.x + Math.cos(angle) * reach, y: shoulder.y + Math.sin(angle) * reach };
  }
  const elbow = {
    x: (shoulder.x + hand.x) / 2 + 16 * side,
    y: (shoulder.y + hand.y) / 2 + 34,
  };
  limb(ctx, shoulder.x, shoulder.y, elbow.x, elbow.y, 31, CANVAS_DARK);
  limb(ctx, elbow.x, elbow.y, hand.x, hand.y, 27, CANVAS);
  // Gloved hand, not a loose ball: steel cuff at the wrist, canvas mitten
  // with a thumb, so the arm visibly ends in a hand.
  const wristA = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
  const cuffX = hand.x - Math.cos(wristA) * 16;
  const cuffY = hand.y - Math.sin(wristA) * 16;
  ctx.strokeStyle = STEEL_DARK; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cuffX, cuffY);
  ctx.lineTo(hand.x - Math.cos(wristA) * 4, hand.y - Math.sin(wristA) * 4); ctx.stroke();
  ctx.fillStyle = CANVAS_DARK;
  ctx.beginPath(); ctx.ellipse(hand.x, hand.y, 17, 15, wristA, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4c4230'; ctx.lineWidth = 2.5; ctx.stroke();
  const thumbX = hand.x + Math.cos(wristA + 1.9) * 14;
  const thumbY = hand.y + Math.sin(wristA + 1.9) * 14;
  ctx.fillStyle = CANVAS_DARK;
  ctx.beginPath(); ctx.ellipse(thumbX, thumbY, 8, 6.5, wristA + 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();

  // Lamp arm, opposite the pointing arm, throwing a warm pool of light.
  const lampX = x - 94 * side;
  limb(ctx, x - 52 * side, hy + 66, x - 88 * side, hy + 142, 30, CANVAS_DARK);
  const lampGlow = ctx.createRadialGradient(lampX, hy + 162, 4, lampX, hy + 162, 120);
  lampGlow.addColorStop(0, 'rgba(255,214,140,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(lampX, hy + 162, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = STEEL_DARK;
  roundRect(ctx, lampX - 18, hy + 142, 36, 42, 7); ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(lampX, hy + 163, 11, 0, Math.PI * 2); ctx.fill();

  // Weathered steel helmet: dome, riveted collar, three viewports.
  const dome = ctx.createRadialGradient(x - 22, hy - 26, 10, x, hy, helmetR + 14);
  dome.addColorStop(0, '#c3d2d4');
  dome.addColorStop(0.55, STEEL);
  dome.addColorStop(1, STEEL_DARK);
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.arc(x, hy, helmetR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#42565c';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Rust weeps and scratches on the steel.
  ctx.strokeStyle = 'rgba(160,74,44,0.65)';
  ctx.lineWidth = 5;
  for (const [sx, len] of [[-44, 34], [38, 26], [52, 18]]) {
    ctx.beginPath(); ctx.moveTo(x + sx, hy - 30); ctx.lineTo(x + sx + 3, hy - 30 + len); ctx.stroke();
  }
  // Face viewport: dark glass, a face in shadow, eyes turned toward the object.
  const lookX = Math.max(-7, Math.min(7, (pointAt.x - x) / 42));
  const lookY = Math.max(-5, Math.min(5, (pointAt.y - hy) / 52));
  ctx.fillStyle = '#0a2e38';
  ctx.beginPath(); ctx.arc(x, hy + 4, 37, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#42565c'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath(); ctx.ellipse(x, hy + 10, 24, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(x - 10 + lookX, hy + 2 + lookY, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10 + lookX, hy + 2 + lookY, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5a3c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, hy + 20, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Side viewports.
  for (const dx of [-52, 52]) {
    ctx.fillStyle = '#0a2e38';
    ctx.beginPath(); ctx.arc(x + dx, hy + 8, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#42565c'; ctx.lineWidth = 5; ctx.stroke();
  }
  // Collar ring with bolts.
  ctx.fillStyle = STEEL_DARK;
  roundRect(ctx, x - 48, hy + 48, 96, 20, 9); ctx.fill();
  ctx.fillStyle = BONE;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.arc(x - 36 + i * 18, hy + 58, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // Air hose curling up out of frame.
  ctx.strokeStyle = '#31474e';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 44, hy - 40);
  ctx.bezierCurveTo(x + 130, hy - 130, x + 60, hy - 220, x + 118, hy - 300);
  ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
