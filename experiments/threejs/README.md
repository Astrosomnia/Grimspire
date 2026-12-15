# Grimspire · Three.js rebuild

**Resume here · 15 December 2026 · checkpoint 2**

**Done** — Four selectable, animated troopers can walk, climb steps, jump and boost once in the air. Movement uses a 120 Hz simulation in `motion.mjs`. Breach cuts the actual polygons. Both the Three.js meshes and the one-unit collision columns use the surviving shapes. The terrain overlay and overview update after a cut. This sandbox lives in `experiments/threejs/` on `codex/threejs-rebuild`. The live game is unchanged.

**Run** — From this folder run `npm ci`, `npm test`, then `npm run build`. Open `dist/Grimspire-Traverse.html` locally. Use `#seed=7` for Mercy Crossing, `#seed=6` for Harrow Bastion or `#seed=2` for Martyr’s Isles. The last seed can persist locally. Damage resets on reload, seed change or R.

**First check** — On seed 7, select Breach (lightning bolt or B) and tap just below the marked trooper. The upper floor breaks at x 472 and the trooper drops from y 428 to y 268. Tap Breach again to leave the tool. Walk through the gallery below, then use T to compare your read of the scene with the solid outlines.

- A/D or left/right to walk. Space, W or up to jump. Tap again for the air boost. X or tap a trooper to switch. On a phone use the bottom controls and drag the overview to explore.
- R restores the ward. N rerolls. [ and ] browse seeds. H hides controls. 0 resets the camera. Scroll or pinch to zoom.
- Look for warm lit edges at foot level. Rear piers and windows fade near the selected trooper under cover in WebGL. Glowing conduits, damaged strip lights, ash and chipped faces are visual cues. Keep checking legibility without the overlay.

**Evidence** — Nine Node checks include 1,000 distinct layouts, movement from all twelve saved starts, stair travel, water recovery, repeated cuts and replay. Offline Chromium checks cover keyboard, emulated multitouch, desktop and phone layouts, seed history, zoom, terrain and a 2D fallback. Run `python3 test/smoke.py` with Python Playwright and Chromium installed. Optionally set `CHROMIUM` to the browser executable.

**Known gaps** — No combat, turns or networking. The tool can remove stone anywhere. Large unsupported pieces can hang in place. No solid doors or structural collapse. The rear artwork has no collision. Water returns troopers to safe ground for testing. The 2D fallback omits the moving cutaway and animated reflections. Route balance, performance on real phones and agreement across clients remain unproven.

**Next** — 3a. Keep this sandbox available. Build a shared-screen duel with one active trooper per side, one terrain-changing action, displacement, turn handoff, a win condition and rematch. Compare what players try first on the same three maps. Watch for shots and routes that look open but are blocked. Review with Jarred and Claude before integrating.

## Intent

Rebuild the multiplayer game from scratch in the browser. Use the existing [match](https://github.com/Astrosomnia/Grimspire/blob/56109140fd8a09b87b87e8f89cbf6d67a91950e2/index.html) as the reference for feel. Keep side-on precision, free movement, destructible ground, squad turns, knockback, rising water and the delight of an unexpected reversal. Keep the fixed-step 2D simulation independent of rendering so two clients can replay identical inputs. The current game already uses WebGL2. Judge the rebuild by how it looks and plays.

Jarred wants levels that work without a signature prop. Generate terrain, openings, cover and paths before dressing them. Vary height, shelter and exposure enough to change a player's first decision. Leave room overhead. Test movement from real starts, with no exit quota. Floodgate is an untested example. Leave the saint and halo out. Avoid floating exterior stairs.

Explore painterly 2.5D with sculpted black stone, luminous sky, drowned industrial Gothic ruins, magenta Ash Legion and cyan Neon Choir. Keep sharp playable edges at phone scale. Pixel art is optional. The Weeping Saint study suggests light and material only. [Original mood reference](../../art/reference/north-star.jpg) · [World art](../../docs/WORLD-ART.md).

## Small playable steps

1. **Generate** — reproducible, visibly different terrain layouts with standable starts. Complete.
2. **Move** — walk, jump and traverse those seeds on keyboard and touch. Complete as a traversal sandbox with manual breaching.
3. **Play a duel** — two local players can take turns, reshape terrain, displace each other, win and rematch on the same or a new seed.
4. **Play a squad match** — restore the multiplayer rhythm in small passes. Compare movement, rope, turn pacing, supplies and rising water to the reference.
5. **Art and variety** — build modular architecture, lighting, water, animated factions and destruction in separate passes. Compare the same seeds before and after. Try unfamiliar seeds too.
6. **Online** — prove replay agreement on two clients, then test joining, reconnecting and finishing a match. Measure phone and desktop performance.

## How to continue

Read the current project startup docs on main, then this file and the latest branch commits. Work one small, testable step per session unless Jarred asks for more. Split a step if needed. Push working increments early. If interrupted, check for commits newer than this note before repeating work.

At each stop, replace the top block with **Done / How to run and evidence / Known gaps / Next**. Record the exact seed, check or unfinished action that makes resuming cheap. Commit alongside the work, verify the remote copy and leave a short pointer in the shared log. Keep game changes on this branch for Claude's review and Jarred's approval. Leave the live game, Forge and current building lab alone.
