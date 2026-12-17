# Analysis of the original Hook Throw

## What was already good
- **Real pendulum physics:** the rope removes only outward speed and keeps tangential momentum, so swings feel natural.
- **Clear neon look,** with responsive layout and touch controls.
- **Compact code:** one script of about 450 lines that's easy to read.

## Why it felt hard and confusing
1. **Too many controls:** move, jump, click to fire, click again to release, W/S to reel in and out, plus X. That's six actions to learn at once.
2. **The hook is a slow projectile** that must pass within 17 px of a ring. Misses are common, and the same click both fires and releases, so it's easy to let go by mistake.
3. **Harsh failure:** 3 lives for the *whole* run ("no second chances"). Losing them sends you back to Sector 1. In testing, walking right at the start of Sector 1 hits the spikes twice within about 3 seconds.
4. **The exit stays locked until every shard is taken,** including hard-to-reach ones, so you can't simply finish a level.
5. **Timers and enemies** are added in Sectors 2 and 3 on top of everything else, so the difficulty jumps quickly.
6. **Small bug:** the "TIME LEFT 0s" box still shows in Sector 1, which has no timer (the `hidden` attribute is overridden by CSS).
7. **There's no story,** and the character is a simple rounded rectangle.

## What the remake changes
| Problem | Fix |
|---|---|
| 6 controls | **Move, jump, and hold-to-grab.** No reeling. |
| Fiddly projectile hook | **Instant grab with aim assist:** the ring nearest your cursor is highlighted with a dotted line. |
| 3 lives per run | **No lives.** A fall just returns you to the last flag. |
| Exit locked behind shards | **The door is always open.** Sparks are optional and earn a star. |
| Steep difficulty | 5 chapters, **one new idea each:** swing, chain swings, drones, moving rings, rising void. |
| No story | **Pip and Mara** save the sinking sky-foundry Aurora, with cutscenes, talking portraits and an ending. |
| Replay value | Three stars per chapter (door, all sparks, par time), best score, chapter unlocking. |
| Level checking | Every chapter was verified reachable by a route-finder running the real physics. |
