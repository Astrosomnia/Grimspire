# Grimspire · Three.js rebuild

**Resume here · 15 December 2026 · checkpoint 1**  
**Done** — Offline Three.js arena viewer in `experiments/threejs/` on `codex/threejs-rebuild`. Five terrain families, four starting poses, seed history, pan, zoom and a solid terrain overlay. Static ground and stairs are extruded from the same polygons used by the simulation. The original sky assets and logo are embedded at build time. Keep the live game separate.  
**Run** — From this folder run `npm ci`, `npm test`, then `npm run build`. Open `dist/Grimspire-Wards.html` locally. Add `#seed=7` for Mercy Crossing (long galleries), `#seed=6` for Harrow Bastion (central ridge), `#seed=2` for Martyr’s Isles (water gaps). R rerolls, arrows browse history, T shows solids, H hides controls, 0 resets zoom. On a phone drag the overview map.  
**Evidence** — 1,000 distinct terrain layouts for seeds 0–999. Four supported starts each. Chromium offline checks in `test/smoke.py` cover WebGL, seed return, reload, terrain, zoom, desktop, emulated touch and the still fallback. Optional with Python Playwright and Chromium installed. Run `python3 test/smoke.py` and optionally set `CHROMIUM` to a browser executable.  
**Known gaps** — The four troopers are static. No movement, destruction, turns or networking yet. Piers, glass, hanging objects and roof remnants are rear artwork. Arches can look like cover even where only the deck is solid. No claims about route quality, balance or physical phones.  
**Next** — 2a. Move one trooper on the three saved seeds. In a new fixed-step module, use `arena.mjs` geometry, walk, jump, step up short stairs and reset on water. Separate the actor from the static geometry cache in `view.mjs`. Check actual journeys from each start before adjusting generation. Keep touch controls and camera follow for 2b if needed.

## Intent

Rebuild the multiplayer game from scratch in the browser. Use the existing [match](https://github.com/Astrosomnia/Grimspire/blob/56109140fd8a09b87b87e8f89cbf6d67a91950e2/index.html) as the reference for feel. Keep side-on precision, free movement, destructible ground, squad turns, knockback, rising water and the delight of an unexpected reversal. Keep the fixed-step 2D simulation independent of rendering so two clients can replay identical inputs. The current game already uses WebGL2. Judge the rebuild by how it looks and plays.

Jarred wants levels that work without a signature prop. Generate terrain, openings, cover and paths before dressing them. Vary height, shelter and exposure enough to change a player's first decision. Leave room overhead. Test movement from real starts, with no exit quota. Floodgate is an untested example. Leave the saint and halo out. Avoid floating exterior stairs.

Explore painterly 2.5D with sculpted black stone, luminous sky, drowned industrial Gothic ruins, magenta Ash Legion and cyan Neon Choir. Keep sharp playable edges at phone scale. Pixel art is optional. The Weeping Saint study suggests light and material only. [Original mood reference](../../art/reference/north-star.jpg) · [World art](../../docs/WORLD-ART.md).

## Small playable steps

1. **Generate** — reproducible, visibly different terrain layouts with standable starts. Complete.
2. **Move** — walk, jump and traverse those seeds on keyboard and touch. Check reachability, camera and legibility.
3. **Play a duel** — two local players can take turns, reshape terrain, displace each other, win and rematch on the same or a new seed.
4. **Play a squad match** — restore the multiplayer rhythm in small passes. Compare movement, rope, turn pacing, supplies and rising water to the reference.
5. **Art and variety** — build modular architecture, lighting, water, animated factions and destruction in separate passes. Compare the same seeds before and after. Try unfamiliar seeds too.
6. **Online** — prove replay agreement on two clients, then test joining, reconnecting and finishing a match. Measure phone and desktop performance.

## How to continue

Read the current project startup docs on main, then this file and the latest branch commits. Work one small, testable step per session unless Jarred asks for more. Split a step if needed. Push working increments early. If interrupted, check for commits newer than this note before repeating work.

At each stop, replace the top block with **Done / How to run and evidence / Known gaps / Next**. Record the exact seed, check or unfinished action that makes resuming cheap. Commit alongside the work, verify the remote copy and leave a short pointer in the shared log. Keep game changes on this branch for Claude's review and Jarred's approval. Leave the live game, Forge and current building lab alone.
