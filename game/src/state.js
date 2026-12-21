// BATHYSPHERE No. 9 — puzzle state: three locks, one chain of clues, rising pressure.
// Pure logic, no drawing: every rule the room enforces lives here and is unit-tested.
//
// The chain (each answer is written somewhere in the room, in plain sight):
//   1. PRESSURE DIAL — a bent crank arm hides in the crate; combine it with the wrench
//      you start with, fit the repaired crank, then turn the dial to the one depth on
//      the chart that is circled, not crossed out: 38 fathoms.
//   2. SONAR KEYPAD — the dial's compartment holds a sonar cell; power the locker and
//      key in the three ping heights traced on its screen: 5 - 2 - 9.
//   3. CHAINED HATCH — the locker holds chain cutters; cut the hatch chains, then turn
//      the wheel three full turns to equalise pressure and escape.
// Every lock that opens lets the sea press harder: pressure climbs, leaks start, and
// the eye at the porthole watches whatever you inspect.

export const DIAL_TARGET = 38;
export const KEYPAD_CODE = '529';
export const WHEEL_TURNS = 3;

export const ITEMS = {
  wrench: { name: 'WRENCH', blurb: 'Heavy, honest steel. Something bent could be straightened with this.' },
  note: { name: "CAPTAIN'S NOTE", blurb: '"Three locks. Mind the pressure. She watches what you touch. — Capt. V."' },
  crankArm: { name: 'BENT CRANK ARM', blurb: 'The dial crank, snapped and bent. It wants straightening.' },
  crank: { name: 'REPAIRED CRANK', blurb: 'Straight as a plumb line now. It belongs on the pressure dial.' },
  sonarCell: { name: 'SONAR CELL', blurb: 'Still warm. The locker keypad is dead without one of these.' },
  cutters: { name: 'CHAIN CUTTERS', blurb: 'Jaws like a harbour shark. Made for exactly one job.' },
};

export function createGame() {
  return {
    startedAt: 0,
    elapsed: 0,
    frozen: false,
    pressure: 32,
    locksOpen: [false, false, false],
    inventory: ['wrench', 'note'],
    selected: null,
    inspected: 'chart',
    panel: null, // 'dial' | 'keypad' | 'chart' | 'note' | 'hatch' | null
    message: 'Three locks between you and the surface. Start with what the room shows you.',
    objective: 'LOCK 1 · THE PRESSURE DIAL',
    crateOpen: false,
    crankFitted: false,
    dialValue: 12,
    cellFitted: false,
    keypadEntry: '',
    chainsCut: false,
    wheelTurns: 0,
    escaped: false,
    shake: 0,
    lastProgressAt: 0,
    hintsUsed: 0,
    eyeTarget: { x: 640, y: 300 },
    log: [],
  };
}

function say(state, message) {
  state.message = message;
  state.log.push(message);
  return message;
}

function progress(state) {
  state.lastProgressAt = state.elapsed;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function give(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function take(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/** Clicking an inventory slot: select it, or combine it with the selected item. */
export function clickItem(state, id) {
  if (!hasItem(state, id)) return say(state, 'You do not have that.');
  if (id === 'note') {
    state.selected = null;
    state.panel = 'note';
    state.inspected = 'note';
    return say(state, `${ITEMS.note.name} — ${ITEMS.note.blurb}`);
  }
  if (state.selected && state.selected !== id) return combineItems(state, state.selected, id);
  state.selected = state.selected === id ? null : id;
  if (id === 'note') {
    state.panel = 'note';
    state.inspected = 'note';
  }
  return say(state, state.selected ? `${ITEMS[id].name} — ${ITEMS[id].blurb}` : 'Put away.');
}

/** The one combine in the room: wrench + bent crank arm = repaired crank. */
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'crankArm+wrench') {
    take(state, 'crankArm');
    give(state, 'crank');
    state.selected = 'crank';
    progress(state);
    return say(state, 'You brace the crank arm and lean on the wrench. Straight. REPAIRED CRANK ready.');
  }
  state.selected = b;
  return say(state, 'Those two refuse each other. Think about what is bent, and what straightens.');
}

/** Inspect a hotspot. The diver points at it; the eye follows. Panels are blueprint
 *  sheets held up beside the room — the isometric camera never moves. */
export function inspect(state, spot) {
  state.inspected = spot;
  if (spot === 'crate') {
    if (!state.crateOpen) {
      state.crateOpen = true;
      give(state, 'crankArm');
      progress(state);
      return say(state, 'Inside the crate, under canvas: a BENT CRANK ARM. The dial is missing exactly this.');
    }
    return say(state, 'Canvas, rope, and the smell of tar. Nothing else in the crate.');
  }
  if (spot === 'chart') {
    state.panel = 'chart';
    return say(state, 'The depth chart. Every depth crossed out in rust-red — except one, circled: 38.');
  }
  if (spot === 'porthole') {
    return say(state, 'An eye the size of a dinner plate. It is watching what you inspect. It always is.');
  }
  if (spot === 'dial') {
    if (state.locksOpen[0]) return say(state, 'The dial rests at 38. Behind it, the compartment stands open and empty.');
    if (state.selected === 'crank') return useSelectedOn(state, 'dial');
    if (!state.crankFitted) {
      return say(state, hasItem(state, 'crank')
        ? 'Select the REPAIRED CRANK, then use it on the dial.'
        : 'The pressure dial has no crank — just a square socket and a needle asleep at 12.');
    }
    state.panel = 'dial';
    return say(state, 'The crank turns sweetly now. The chart said one depth mattered. Which one?');
  }
  if (spot === 'locker') {
    if (state.locksOpen[1]) return say(state, 'The sonar locker hangs open, dripping. The cutters were the last of it.');
    if (state.selected === 'sonarCell') return useSelectedOn(state, 'locker');
    if (!state.cellFitted) {
      return say(state, hasItem(state, 'sonarCell')
        ? 'Select the SONAR CELL, then use it on the locker.'
        : 'A sonar locker with a dead keypad. Its screen still traces three pings: tall, low, tallest.');
    }
    state.panel = 'keypad';
    return say(state, 'The keypad wakes, green as harbour water. Three pings, three digits.');
  }
  if (spot === 'hatch') {
    if (state.escaped) return say(state, 'Open sea and daylight. You are already out.');
    if (state.selected === 'cutters' && !state.chainsCut) return useSelectedOn(state, 'hatch');
    state.panel = 'hatch';
    if (!state.chainsCut) return say(state, 'The escape hatch, chained twice over. The wheel will not move until the chains go.');
    return say(state, `Chains cut. Turn the wheel to equalise pressure — ${WHEEL_TURNS - state.wheelTurns} turn(s) to go.`);
  }
  if (spot === 'pipe') {
    return say(state, state.locksOpen[1]
      ? 'The pipe weeps seawater in a bright arc. The sea is patient, and getting in.'
      : 'Pipes tick as they cool. Somewhere above, a ship that does not know your name.');
  }
  return say(state, 'Nothing answers.');
}

/** Use the selected inventory item on a hotspot. */
export function useSelectedOn(state, spot) {
  const id = state.selected;
  if (!id) return inspect(state, spot);
  if (id === 'crank' && spot === 'dial' && !state.crankFitted) {
    take(state, 'crank');
    state.crankFitted = true;
    state.panel = 'dial';
    state.inspected = 'dial';
    progress(state);
    return say(state, 'The repaired crank seats with a clunk. Now: the one depth the chart did not cross out.');
  }
  if (id === 'sonarCell' && spot === 'locker' && !state.cellFitted) {
    take(state, 'sonarCell');
    state.cellFitted = true;
    state.panel = 'keypad';
    state.inspected = 'locker';
    progress(state);
    return say(state, 'The cell clicks home. The keypad lights: three pings on the trace, three digits to key.');
  }
  if (id === 'cutters' && spot === 'hatch' && !state.chainsCut) {
    if (!state.locksOpen[1]) return say(state, 'Not yet — the hatch is the last lock, and the room knows the order.');
    take(state, 'cutters');
    state.chainsCut = true;
    state.panel = 'hatch';
    state.inspected = 'hatch';
    progress(state);
    return say(state, 'SNAP. SNAP. Both chains fall. Now the wheel — three turns against the whole sea.');
  }
  state.selected = null;
  return say(state, `The ${ITEMS[id].name.toLowerCase()} does nothing here. The room keeps its counsel.`);
}

/** Turn the pressure dial by delta fathoms (clamped 0..60). */
export function turnDial(state, delta) {
  if (!state.crankFitted || state.locksOpen[0]) return state.dialValue;
  state.dialValue = Math.max(0, Math.min(60, state.dialValue + delta));
  return state.dialValue;
}

/** Pull the dial release. Only 38 — the circled depth — opens lock 1. */
export function releaseDial(state) {
  if (!state.crankFitted || state.locksOpen[0]) return say(state, 'Nothing to release.');
  if (state.dialValue !== DIAL_TARGET) {
    state.shake = 1;
    return say(state, `The mechanism groans at ${state.dialValue} and refuses. The chart circled one depth only.`);
  }
  state.locksOpen[0] = true;
  state.pressure = 58;
  state.panel = null;
  state.objective = 'LOCK 2 · THE SONAR KEYPAD';
  give(state, 'sonarCell');
  progress(state);
  return say(state, 'LOCK 1 OPEN. Pressure jumps — the hull sings. In the compartment: a SONAR CELL.');
}

/** Press one keypad digit. Three digits judge themselves. */
export function pressKey(state, digit) {
  if (!state.cellFitted || state.locksOpen[1]) return say(state, 'The keypad is dark.');
  if (digit === 'C') {
    state.keypadEntry = '';
    return say(state, 'Cleared. The pings still trace tall, low, tallest.');
  }
  if (!/^[0-9]$/.test(digit)) return say(state, 'That is not a digit.');
  state.keypadEntry = (state.keypadEntry + digit).slice(-3);
  if (state.keypadEntry.length < 3) return say(state, `Keyed ${state.keypadEntry}…`);
  const entered = state.keypadEntry;
  state.keypadEntry = '';
  if (entered !== KEYPAD_CODE) {
    state.shake = 1;
    return say(state, `${entered} — a flat buzz. Read the ping heights again: tall, low, tallest.`);
  }
  state.locksOpen[1] = true;
  state.pressure = 81;
  state.panel = null;
  state.objective = 'LOCK 3 · THE CHAINED HATCH';
  give(state, 'cutters');
  progress(state);
  return say(state, 'LOCK 2 OPEN. A pipe bursts somewhere — and in the locker: CHAIN CUTTERS.');
}

/** One full turn of the hatch wheel, once the chains are cut. */
export function turnWheel(state) {
  if (!state.chainsCut) return say(state, 'The wheel strains against the chains and will not move.');
  if (state.escaped) return say(state, 'Already out.');
  state.wheelTurns += 1;
  progress(state);
  if (state.wheelTurns < WHEEL_TURNS) {
    state.pressure = Math.max(20, state.pressure - 22);
    return say(state, `Turn ${state.wheelTurns}. Air hisses past the seal; pressure falls to ${state.pressure}.`);
  }
  state.locksOpen[2] = true;
  state.escaped = true;
  state.pressure = 12;
  state.panel = null;
  state.objective = 'ESCAPED';
  return say(state, 'The hatch swings wide on daylight and open sea. BATHYSPHERE No. 9 lets you go.');
}

/** A hint, but only once the room has truly stalled (15 s without progress). */
export function requestHint(state) {
  if (state.escaped) return say(state, 'You are out. Breathe.');
  if (state.elapsed - state.lastProgressAt < 15) {
    return say(state, 'The room has not stalled yet. Look again — the clue is in plain sight.');
  }
  state.hintsUsed += 1;
  state.lastProgressAt = state.elapsed;
  if (!state.crateOpen) return say(state, 'HINT: search the crate, front-left. Something in there is bent.');
  if (!hasItem(state, 'crank') && !state.crankFitted) return say(state, 'HINT: select the WRENCH, then click the BENT CRANK ARM to combine them.');
  if (!state.crankFitted) return say(state, 'HINT: select the REPAIRED CRANK and use it on the pressure dial.');
  if (!state.locksOpen[0]) return say(state, 'HINT: the chart crossed out every depth but one. Turn the dial to 38 and release.');
  if (!state.cellFitted) return say(state, 'HINT: select the SONAR CELL and use it on the locker, right side.');
  if (!state.locksOpen[1]) return say(state, 'HINT: the ping trace reads tall, low, tallest — key 5, 2, 9.');
  if (!state.chainsCut) return say(state, 'HINT: select the CHAIN CUTTERS and use them on the hatch.');
  return say(state, 'HINT: turn the hatch wheel three times. Click it, or press Enter.');
}

export function tick(state, dt) {
  if (state.frozen || state.escaped) return;
  state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);
}

/** Screenshot scenes: the real rules played forward to a telling moment. */
export function shotState(name) {
  const state = createGame();
  state.frozen = true;
  if (name === 'cover') {
    inspect(state, 'crate');
    state.elapsed = 47;
    state.inspected = 'dial';
    state.message = 'Three locks between you and the surface. The chart circles one depth: 38.';
    return state;
  }
  if (name === 'dial') {
    inspect(state, 'crate');
    clickItem(state, 'wrench');
    clickItem(state, 'crankArm');
    inspect(state, 'dial');
    turnDial(state, 22); // needle at 34, closing on the circled 38
    state.elapsed = 96;
    state.message = 'The crank turns sweetly. The chart circled 38 — bring the needle home.';
    return state;
  }
  if (name === 'keypad') {
    inspect(state, 'crate');
    clickItem(state, 'wrench');
    clickItem(state, 'crankArm');
    inspect(state, 'dial');
    turnDial(state, 26);
    releaseDial(state);
    clickItem(state, 'sonarCell');
    inspect(state, 'locker');
    pressKey(state, '5');
    pressKey(state, '2');
    state.elapsed = 154;
    state.message = 'Lock 1 open, pressure climbing. Key the ping heights: tall, low, tallest.';
    return state;
  }
  if (name === 'escape') {
    inspect(state, 'crate');
    clickItem(state, 'wrench');
    clickItem(state, 'crankArm');
    inspect(state, 'dial');
    turnDial(state, 26);
    releaseDial(state);
    clickItem(state, 'sonarCell');
    inspect(state, 'locker');
    pressKey(state, '5');
    pressKey(state, '2');
    pressKey(state, '9');
    clickItem(state, 'cutters');
    inspect(state, 'hatch');
    turnWheel(state);
    turnWheel(state);
    turnWheel(state);
    state.elapsed = 213;
    return state;
  }
  return state;
}
