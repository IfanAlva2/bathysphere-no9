# BATHYSPHERE No. 9

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/IfanAlva2/bathysphere-no9/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/IfanAlva2/bathysphere-no9/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A 3D deep-sea escape room. You are Diver No. 9, sealed inside a one-room
bathysphere on the ocean floor. Three locks stand between you and the
surface — and every lock you open lets the sea press harder. Something
with one enormous eye is watching from the porthole. It follows whatever
you inspect.

## The three locks

1. **The pressure dial** — set it to the one depth on the chart that is
   circled, not crossed out. A wrong depth is refused.
2. **The sonar keypad** — key in the three ping heights traced on the
   sonar screen. A wrong code resets.
3. **The chained hatch** — combine the wrench with the bent crank arm to
   repair it, fit the crank to the hatch, then turn it to escape.

## How to play

- **Mouse** — click the dial, keypad, hatch and other objects to inspect
  and use them; click inventory items to select and combine them.
- **Keyboard** — arrow keys nudge the dial, digits key the sonar code,
  H asks for a hint, Esc closes a panel.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
node main.ts    # hand the game in: copies game/ + screenshots/ to /output
```

Static files only, no network, no build step. The 3D scene is rendered
with Three.js, vendored locally in `game/vendor/`; all models, textures
and animation are built in code.
