# Grimspire · Three.js rebuild

**Resume here · 15 December 2026 · checkpoint 3 · Duel**

**Done** — One trooper per side. Play against the CPU or pass one screen back and forth. Free timing, a movement bar per turn and one pulse. Hits cut the geometry, displace both sides and can knock a trooper into the flood. Results track hits and damage. Rematching alternates the opener. The original walking, jumping and midair boost speeds remain. The moving aura is absent from Duel. Worn edges have softer highlights and fresh cuts catch light in broken flecks on their upward faces. No live or Forge changes.

**Run** — Check out `codex/threejs-rebuild` and work in `experiments/threejs/`. Run `npm ci`, `npm test`, then `npm run build`. Open `dist/Grimspire-Duel.html` offline. The separate `dist/Grimspire-Traverse.html` still has the free-roam Breach tool. Neither build needs a server.

**First check** — Fire without moving on Mercy Crossing, seed 7. The first pulse cuts the opposite gallery and displaces the Choir. The CPU then moves, drops through the hole, returns fire and sends Ash down a storey. See if you can boost back up. Try seed 6 (ridge), 2 (islands) and 78 or 109 (cover). For shared play choose **vs CPU → 2 players → Start new duel** or open with `#seed=7&mode=local`.

- A/D walk, Space or W jump, tap again to boost. Drag across the scene in the direction of the pulse. Longer drags add power. Fine-tune on the sliders or use ↑/↓ for angle, ←/→ for power. Shift increases the step. F reverses aim, Enter fires, T shows solids, M toggles audio, Esc opens settings.
- Touch has the same controls and a portrait overview you can drag to inspect the other side. Each match starts with a fresh ward. The seed and mode are in the URL. The match itself does not persist.

**Evidence** — 15 Node tests. The two optional browser checks use Playwright Python with Chromium installed. Run `python3 test/duel_smoke.py` and `python3 test/smoke.py`. Set `CHROMIUM` to a local executable if needed. Duel checks cover a five-turn local win, alternating rematch, keyboard, touch including simultaneous movement and jumping, CPU response, changing seed, the offline 2D fallback and layout.

**Balance experiment** — Run `node test/duel_sweep.mjs 120 0` then `node test/duel_sweep.mjs 120 10`. Same bot on both sides, seeds 0–119 in both starting orders. The opener won 162/240 with even armour and 129/240 with 10 extra armour for the second player. Both sets finished within 16 turns. Keep the bonus provisional pending human games. The computer tests alternative routes when its immediate shot looks poor. Its path search has limited depth.

**Known gaps** — One pulse type. No squads, rope, rising water, Journey or networking yet. Large unsupported pieces can hang. Rear piers and windows remain scenery. Browser results are from Chromium with software WebGL and emulated touch. Real phone performance and human balance remain open. Jarred likes the fluid movement. Preserve it. A separate fidelity pass should break up repeated bays, polish poses and make the stonework feel crafted.

**Next** — 4a. Keep Duel. Try two troopers per side with squad rotation, spectators and clear outcomes after falls. Prove a complete local round and rematch on the three saved seeds before introducing more actions. Keep the simulation in `motion.mjs` and `duel.mjs` separate from input and effects. Check with Jarred and Claude before any integration.

## Intent

Rebuild the multiplayer game from scratch in the browser. Use the existing [match](https://github.com/Astrosomnia/Grimspire/blob/56109140fd8a09b87b87e8f89cbf6d67a91950e2/index.html) as the reference for feel. Keep side-on precision, free movement, destructible ground, squad turns, knockback, rising water and the delight of an unexpected reversal. Keep the fixed-step 2D simulation independent of rendering so two clients can replay identical inputs. The current game already uses WebGL2. Judge the rebuild by how it looks and plays.

Jarred wants levels that work without a signature prop. Generate terrain, openings, cover and paths before dressing them. Vary height, shelter and exposure enough to change a player's first decision. Leave room overhead. Test movement from real starts, with no exit quota. Floodgate is an untested example. Leave the saint and halo out. Avoid floating exterior stairs.

Explore painterly 2.5D with sculpted black stone, luminous sky, drowned industrial Gothic ruins, magenta Ash Legion and cyan Neon Choir. Keep sharp playable edges at phone scale. Pixel art is optional. The Weeping Saint study suggests light and material only. [Original mood reference](../../art/reference/north-star.jpg) · [World art](../../docs/WORLD-ART.md).

## Small playable steps

1. **Generate** — reproducible, visibly different terrain layouts with standable starts. Complete.
2. **Move** — walk, jump and traverse those seeds on keyboard and touch. Complete as a traversal sandbox with manual breaching.
3. **Play a duel** — two local players can take turns, reshape terrain, displace each other, win and rematch on the same or a new seed. Complete with an optional computer opponent.
4. **Play a squad match** — restore the multiplayer rhythm in small passes. Compare movement, rope, turn pacing, supplies and rising water to the reference.
5. **Art and variety** — build modular architecture, lighting, water, animated factions and destruction in separate passes. Compare the same seeds before and after. Try unfamiliar seeds too.
6. **Online** — prove replay agreement on two clients, then test joining, reconnecting and finishing a match. Measure phone and desktop performance.

## How to continue

Read the current project startup docs on main, then this file and the latest branch commits. Work one small, testable step per session unless Jarred asks for more. Split a step if needed. Push working increments early. If interrupted, check for commits newer than this note before repeating work.

At each stop, replace the top block with **Done / How to run and evidence / Known gaps / Next**. Record the exact seed, check or unfinished action that makes resuming cheap. Commit alongside the work, verify the remote copy and leave a short pointer in the shared log. Keep game changes on this branch for Claude's review and Jarred's approval. Leave the live game, Forge and current building lab alone.
