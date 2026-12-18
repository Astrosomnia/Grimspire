# Consultant review — 18 Dec 2026 (branch `consultant/overhaul`)

A cold play of the game only: no LOG, handover or bible read first. Played on desktop (1440×900), phone portrait (390×844) and phone landscape (844×390), plus headless machine-vs-machine matches to check pacing, errors and AI behaviour.

## Verdict
The core is solid. Machine-vs-machine matches ran with no errors; the machine fires in 3–5 s and a turn takes 8–15 s; 5v5 matches run 4–6 minutes. Firing, touch levers and the end screen all work. The problems are all in the **first five minutes** and in **reading the screen**, which is where new players quit.

## What I changed
| # | Problem found | Fix | Kind |
|---|---|---|---|
| 1 | A new player's first battle was against the harder machine (Inquisitor was the default) | Acolyte is the default; a saved choice still wins | setup |
| 2 | Against the machine the first turn was random, so you could watch up to 50 s of machine play before touching anything | You fire first against the machine. The random draw still happens, so the seeded stream doesn't change. Online and pass-the-device modes are untouched | sim (cpu mode only), GV 89→90 |
| 3 | Touch players got no instructions at all; on desktop there's a key strip, but you look at the clock, not the bottom of the screen | For your first 4 shots, the cue line under the clock teaches the shot: "Drag AIM to angle · hold FIRE to charge", then "Let go of FIRE to shoot" while charging | HUD |
| 4 | Name tags of troopers standing together printed over each other ("CASTOR 10" under "NHYRR 100") | Tags stack upward with a thin leader line. The active trooper's tag and turn arrow stay put | render |
| 5 | The HUD said "5 standing" in 7–8 px type, with no squad health; the wind was a thin bar with a 6 px label | Minimum type is now 10 px on desktop and 9 px on phone. The line reads "5 standing · 412 hp"; wind reads "WIND ▸▸▸" (1–5 chevrons) or "WIND · CALM" | HUD |
| 6 | Portrait phones framed 700 px of world width, so the top 40% of the screen was empty sky and troopers were tiny | Portrait frames 560 px wide, so troopers are about 25% bigger. Pinch still zooms out | camera |
| 7 | On landscape phones the camera's dead zone let the trooper ride up until its tag sat under the clock | The dead zone keeps at least 90 screen px clear under the HUD | camera |
| 8 | During a supply drop, nothing told you that you can cut the chutes | Cue: "Tap FIRE to cut the chutes" (not shown online) | HUD |
| 9 | End screen read "1 turns" | "1 turn" | copy |

## Tests
- `det.py`: all four map hashes MATCH (no change to generation).
- `dsim.py`, `dsim2.py`: IDENTICAL across fresh runs (determinism holds).
- 2- and 4-squad machine-vs-machine matches on both difficulties: no page errors, every match ends.
- Screenshots on desktop, portrait and landscape: the cue, the stacked tags, the HUD and the framing all checked.

## Recommended next (not done)
1. **Arsenal density.** It holds 20+ weapons in long cards and scrolls even on a 900 px desktop. A 4-column icon grid, with the description shown only for the selected weapon, would fit one screen.
2. **Self-hit risk.** My first mortar shot under an overhang blew my own trooper off the cliff. Consider a faint red reticle when the first 40 px of the aim line is inside stone.
3. **Supply drops take 7–9 s.** The ship crosses the whole map and the crate floats down at 80 px/s, every ~4 turns. A faster ship (or starting it nearer the drop point) would cut dead time. That's a sim change, so it needs a GV bump.
4. **Machine retreat.** The machine always uses its full 3 s retreat even when it doesn't move. Ending the turn when it's settled saves ~3 s per machine turn. Also a sim change.
5. **Title, desktop:** the floating island sits behind the tagline and lede at 1440 px; nudge it up or fade it behind the text.
