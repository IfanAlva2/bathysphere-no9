# bathysphere-no9

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/IfanAlva2/bathysphere-no9/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/IfanAlva2/bathysphere-no9/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

## BATHYSPHERE No. 9

An isometric deep-sea escape room. You are the diver in the weathered steel
helmet, sealed inside a one-room bathysphere on the ocean floor. Three locks
stand between you and the surface — and every lock you open lets the sea press
harder. Something with one enormous eye is watching from the porthole. It
follows whatever you inspect.

## The three locks

1. **The pressure dial** — its crank is bent and hidden in the crate. Combine
   it with your wrench, fit it, and turn the dial to the one depth on the
   chart that is circled, not crossed out.
2. **The sonar keypad** — the dial's compartment holds a sonar cell. Power
   the locker and key in the three ping heights traced on its screen.
3. **The chained hatch** — the locker holds chain cutters. Cut the chains,
   then turn the wheel three times to equalise pressure and escape.

## How to play

- **Mouse** — click objects to inspect them, click inventory items to select
  them, click a second item to combine, click a lock to use the selected item.
  Inspection happens on a blueprint sheet beside the room; the isometric
  camera never moves.
- **Keyboard** — Tab or arrow keys look around, Enter inspects, arrow keys
  turn the dial, digits key the sonar code, 1–6 pick inventory items,
  H asks for a hint (only once the room has truly stalled), Esc closes a sheet.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
node main.ts    # hand the game in: copies game/ + screenshots/ to /output
```

Static files only, no network, no build step. All art and sound are drawn and
synthesised in code.


---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
