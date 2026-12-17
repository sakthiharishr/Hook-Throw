# Hook Throw: Story Edition

A simpler, story-driven remake of Hook Throw. It's a single file: open `index.html` in any browser, with no build step or server.

## Story
The sky-foundry **Aurora** is losing power and sinking toward the clouds. A tiny maintenance robot named **Pip** wakes up in a storage bay. **Mara**, the last engineer aboard, guides Pip over the radio to restart the core. Five chapters plus an epilogue, each with a cutscene (title card, narration, dialogue with animated portraits).

## How to play
- Move with `A` `D` / `←` `→`, jump with `Space` / `W`.
- **Hold the mouse button to grab a glowing ring, and let go to fly.** The game picks the ring nearest your cursor; a dotted line shows which one. `K` or `Shift` also grab (toward the way Pip faces).
- While swinging, `A` / `D` pump the swing higher.
- Reach the green door. Falling isn't game over: Pip restarts at the last flag.
- On touch screens, on-screen buttons appear under the game.

## Chapters
| # | Chapter | New idea | Par |
|---|---|---|---|
| 1 | Wake Up, Pip | One ring, one gap: learn to swing | 15 s |
| 2 | The Broken Bridges | Chain swings ring to ring | 20 s |
| 3 | The Drone Yard | Drones (land on top to switch them off) | 25 s |
| 4 | Shifting Gears | Rings slide on rails | 28 s |
| 5 | Core Collapse | Climb while the void rises | 40 s |

**Stars:** ★ reach the door, ★ collect all 5 sparks, ★ beat par time. Best stars, score, and clear times are saved in the browser, and clearing a chapter unlocks the next.

## Keys
`Enter` continue, `S` skip the cutscene, `R` restart, `Esc` pause, `L` chapters, `M` mute/unmute sound.

## Tuning
Chapters live in the `LEVELS` array (platforms, rings, sparks, drones, flags, door, void speed) and dialogue in `STORY` / `ENDING`, both at the top of the script. Physics constants: `GRAV`, `JUMP`, `REACH`.

All 5 chapters were checked with an automated route-finder that simulates the real game physics; each door can be reached. Run `node tests/verify.mjs` to verify game logic, physics, and level integrity.

Fonts come from Google Fonts (Chakra Petch, Barlow). Offline, it falls back to system fonts.
