# The Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Yalo-z/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Yalo-z/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures. Twelve differences. One sharp pair of eyes.

A complete spot-the-difference game in three hand-drawn scenes —
**Lantern Market** at dusk, **Harbor at Dusk**, and the **Crystal
Garden** at dawn. Each scene is drawn twice from the same canvas code;
the twin quietly changes twelve things: a colour swapped, an object
missing, a window lit, a count changed, a shape altered. Found
differences ring gold on both pictures while the counter tracks how
many still hide.

## How to play

- **Click** a difference in either picture to mark it on both.
- A find scores 100 plus a growing **streak bonus**; a wrong click
  costs 5 seconds and the streak.
- **Three hints** per scene (H or the Hint button) pulse a pink ring
  around one still-hidden difference.
- Three minutes per scene; clearing one banks a time bonus, clearing
  all three earns a grade from S to C.
- Keyboard play: arrow keys move the magnifier, Tab switches picture,
  Enter marks, R restarts, 1/2/3 jumps between scenes, M mutes.
- Synthesized WebAudio cues, screen-reader status line, zero assets,
  zero network: open `game/index.html` in a desktop browser and play.
  `?shot=market|harbor|garden|hint` shows deterministic showcase
  states; `?scene=0|1|2` starts at a scene.

## Layout

`game/src/scenes.js` defines the scenes and their twelve differences,
`game/src/render.js` draws everything with flat canvas shapes (banded
skies, seeded stars, no gradients, no images), `game/src/main.js` is
the game state and input, `game/src/audio.js` the synth cues.
`main.ts` hands the game in with the vendored make.fun library.

## Design notes

The three scenes are drawn from one code path each, with the twin
applying a single named variant per difference, so the two pictures
can never drift apart by accident. Differences mix kinds on purpose:
a colour swap, a missing lantern, a window going dark, a count
changing, a shape altered. Scanning for only one kind of change
never clears a scene, which keeps the last few differences honest.
Markers ring gold on both panels, the counter always shows how many
still hide, and the hint ring pulses pink so it reads at a glance.
Screenshots are deterministic showcase states rendered by the game's
own drawing code, mid-hunt, with several differences still unfound.

MIT licensed; see `LICENSE`.
