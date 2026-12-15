# Grimspire · Three.js rebuild

**Resume here · 15 December 2026**  
**Done** — 0. Isolated branch `codex/threejs-rebuild` from [main at 5610914](https://github.com/Astrosomnia/Grimspire/commit/56109140fd8a09b87b87e8f89cbf6d67a91950e2). Brief only. No new build, dependencies or playtests yet.  
**Next** — 1. Build a seeded arena viewer under `experiments/threejs/`. Start by rendering one generated cross-section with a Three.js orthographic camera. Add a seed field, reroll and a way to reopen a seed. Check that changing the seed changes the playable shape and returning to it reproduces the ground and starts. Save three contrasting seeds and the run command here. Stop there.

## Intent

Rebuild the multiplayer game from scratch in the browser. Use the existing [match](https://github.com/Astrosomnia/Grimspire/blob/56109140fd8a09b87b87e8f89cbf6d67a91950e2/index.html) as the reference for feel. Keep side-on precision, free movement, destructible ground, squad turns, knockback, rising water and the delight of an unexpected reversal. Keep the fixed-step 2D simulation independent of rendering so two clients can replay identical inputs. The current game already uses WebGL2. Judge the rebuild by how it looks and plays.

Jarred wants levels that work without a signature prop. Generate terrain, openings, cover and paths before dressing them. Vary height, shelter and exposure enough to change a player's first decision. Leave room overhead. Test movement from real starts, with no exit quota. Floodgate is an untested example. Leave the saint and halo out. Avoid floating exterior stairs.

Explore painterly 2.5D with sculpted black stone, luminous sky, drowned industrial Gothic ruins, magenta Ash Legion and cyan Neon Choir. Keep sharp playable edges at phone scale. Pixel art is optional. The Weeping Saint study suggests light and material only. [Original mood reference](../../art/reference/north-star.jpg) · [World art](../../docs/WORLD-ART.md).

## Small playable steps

1. **Generate** — reproducible, visibly different terrain layouts with standable starts. See Next above.
2. **Move** — walk, jump and traverse those seeds on keyboard and touch. Check reachability, camera and legibility.
3. **Play a duel** — two local players can take turns, reshape terrain, displace each other, win and rematch on the same or a new seed.
4. **Play a squad match** — restore the multiplayer rhythm in small passes. Compare movement, rope, turn pacing, supplies and rising water to the reference.
5. **Art and variety** — build modular architecture, lighting, water, animated factions and destruction in separate passes. Compare the same seeds before and after. Try unfamiliar seeds too.
6. **Online** — prove replay agreement on two clients, then test joining, reconnecting and finishing a match. Measure phone and desktop performance.

## How to continue

Read the current project startup docs on main, then this file and the latest branch commits. Work one small, testable step per session unless Jarred asks for more. Split a step if needed. Push working increments early. If interrupted, check for commits newer than this note before repeating work.

At each stop, replace the top block with **Done / How to run and evidence / Known gaps / Next**. Record the exact seed, check or unfinished action that makes resuming cheap. Commit alongside the work, verify the remote copy and leave a short pointer in the shared log. Keep game changes on this branch for Claude's review and Jarred's approval. Leave the live game, Forge and current building lab alone.
