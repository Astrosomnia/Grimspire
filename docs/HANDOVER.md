# Grimspire handover

Start here. This is for everyone working on Grimspire: Jarred, Claude and ChatGPT. It says who does what, where things live and how we work. Keep it current; when it's wrong, fix it.

**Every session:** read this file, then the top of [`LOG.md`](LOG.md). Every other doc is listed in [`README.md`](README.md). **When you finish:** add an entry to `LOG.md`, and update this file if how we work or where things live has changed.

For new ChatGPT project chats, [`CHAT-CONTEXT.md`](CHAT-CONTEXT.md) provides paste-ready project instructions pointing back to these current docs.

## The game
*A dark fable of war and woe.* An artillery game: squads of cyber troopers fighting over a drowned cathedral city. One page (`index.html`) with its art beside it, played at https://astrosomnia.github.io/Grimspire/. The main mode is the Ascent, a five-floor roguelike climb; Skirmish, pass and play, online and Training Grounds sit beside it. Longer term it moves to a proper engine as a rebuild, not a port. See [`VISION.md`](VISION.md).

## Who does what
- **Jarred:** direction, playtesting, approvals. Nothing reaches the live game without his OK.
- **Claude:** all code: the game, the art renderer inside it, the Forge app, tools and tests. Reviews code changes from anyone else.
- **ChatGPT:** art and art direction. Draws and revises in the Forge, explores concepts, writes briefs. Code changes go to Claude as a request in `LOG.md`, or as a pull request Claude reviews.

## Where things live
| What | Where |
|---|---|
| The game (source of truth) | `index.html` on `main`. Edit it directly. `debug/index.html` is generated. The big art blocks are in `assets/game/`. Everything since 2.0 is written in `src/v2/` and packed in by `tools/v2.py`: see [`GRIMSPIRE-2.md`](GRIMSPIRE-2.md#how-the-build-works) |
| Docs | `docs/` on `main` (this folder), listed in [`README.md`](README.md). Finished ones move to `docs/archive/` |
| Shared change log | [`docs/LOG.md`](LOG.md). Before 2.0: [`archive/LOG-to-2026-12-24.md`](archive/LOG-to-2026-12-24.md) |
| Forge app | https://grimspire-forge.jarredpowell88.workers.dev/ (GitHub sign-in). Code in `art/lab/hosted/` and `art/lab/forge.html` on branch `art/weapon-lab`; Cloudflare deploys from there |
| Art library and Forge saves | `art/lab/hosted/` on `art/weapon-lab` (`library/`, `catalog/`, `revisions/`, `state.json`) |
| Art receipts for releases | `art/integrations/` on `main` |
| References | `art/reference/` on `main`. `north-star.jpg` is the anchor for places and shapes; [`GRAYSCALE.md`](GRAYSCALE.md) for colour |
| Old source kits and atlases | `art/kits/`, `art/in-game/` on `main` (provenance; the Forge library is where art is edited now) |
| Tools and tests | `tools/` on `main` |
| Balance sheet, field reports board | Claude artifacts on claude.ai (Claude keeps them in sync and reports changes in `LOG.md`) |
| Online backend | Firebase project `grimspire-9cf6a` (free tier): anonymous auth, Firestore `matches` and `reports` |

Branches that matter: `main` (game, docs, tools), `art/weapon-lab` (Forge app and art data) and `claude/rooms` (the test build: new work waits here until Jarred says it goes live). Parked work is on `horde`, `codex/threejs-rebuild` and `codex/last-light-multiplayer`. Finished and abandoned ones are kept on [`archive`](https://github.com/Astrosomnia/Grimspire/tree/archive), which lists what each was and how to bring it back: never delete that one. Delete short-lived branches once they're merged.

## How work flows
**Code (Claude):** edit `index.html` on `main`, run `python3 tools/build.py debug`, test, bump `const GV` if the sim changed, commit, push. GitHub Pages deploys `main`. Log it.

**Art (Jarred, ChatGPT):**
1. Draw or open an asset in the Forge Library.
2. **Test** to try it in a battle. Nothing is saved, so test as often as you like.
3. **Save** when it's a version worth keeping. Saves add a version to the asset; identical content isn't saved twice.
4. **Save & test** to make a shared test build (a revision) others can open, or to prepare a release.
5. **Review saved release** (Jarred only) makes a pull request, and **Go live** puts that exact tested build on `main`. The Forge adds a line to `LOG.md` when it does.

Assets made outside the Forge (by ChatGPT, say) go into the Library as new files under `art/lab/hosted/library/`, registered in `library.json` with their hash. See [`FORGE.md`](FORGE.md).

**Art reaching the game:** the Forge writes art into the game's `LAB_PAYLOAD` block, which is `assets/game/art.js`. Everything in `index.html`, including the art renderer (`// BEGIN/END GRIMSPIRE_ART_RUNTIME`), is game code that Claude maintains. Weapons W01–W08, equipment W09–W21 and M01, the arm, torso and legs, the parachute, dropship, promethium tank and the four crates go live this way. Ground props, whole-body trooper frames and backgrounds can be tested in the Forge but need code before they can go live.

## Rules
- **The sim is deterministic.** Online play replays inputs, so every device must compute the same result. Map generation and sim steps use the seeded generator; cosmetics use `RR` or their own hash. No `Math.pow` and friends in the sim (use lookup tables). Snapshots are plain JSON. Check with `tools/test/dsim*.py`.
- **Bump `GV` on any sim change.** Mismatched online players are told to refresh. Art points that feed firing (grips, muzzles, arm and torso sockets) are covered by an art fingerprint the game compares online, so Forge releases don't need a GV bump.
- **Grey world, neon events.** The world is black and white; colour comes from what's alive or happening ([`GRAYSCALE.md`](GRAYSCALE.md)). Nothing gets colour just for being an object. Ash Legion is magenta, Neon Choir cyan, The Hollow green, Halo Guard gold.
- **Crisp over soft.** Pixel edges stay sharp; glow comes from separate light layers.
- **Materialise, don't pop.** Things that appear or vanish build from or break into the squad's neon motes.
- **Lo-fi on purpose.** Fun and fast iteration over polish. Don't over-engineer the HTML; the slick version is for the engine rebuild.
- **Original names only**, Warhammer-flavoured. This repo is public, so unreleased story and endings stay out of it.
- **Test on both screens.** Jarred plays on phone (often portrait) and a high-refresh PC monitor. Phone tests wrap the page with `tools/test/wrap.sh`.
- **Show, don't argue, on look calls.** Render a side-by-side and let Jarred pick.
- **Never commit secrets.** Forge credentials live in Cloudflare.
- **Copy:** Australian/Canadian spelling, human tone, no hype.

## Talking with Jarred
Terse, decides fast, often on his phone. When there's a naming or design call, give 3–4 options, pick one and say why. After a change: what changed in plain words, what to try, what's easy to tweak. Honest pushback beats agreeing.

## Current state
What's live, next and waiting is in [`ROADMAP.md`](ROADMAP.md). The latest work is at the top of [`LOG.md`](LOG.md).

## Good to know (Claude)
- **Don't release from the Forge until it's synced.** Its latest save (16 Nov) is missing the relic weapons (W22 to W26, P01 to P05), so a release would take them out of the live game.
- **Releasing art outside the Forge** (with Jarred's go): build the payload with the Forge's `build()` from `art/lab/hosted/model.mjs`, bump GV if collision changed, run `dsim`, `dsim2`, `dsimart` and the art tests, sweep about 60 maps for errors, push `main`, then add the revision (`revisions/<id>/manifest.json`, `payload.json`), point `state.json` `current` at it, and write a receipt in `art/integrations/`. Stage only the files you mean on `art/weapon-lab`.
- **Art tools** on `art/weapon-lab`, `art/lab/tools/`: `deblob.py`, `grit.py`, `height_punch.py` (`--despeckle`, `--deblob`), `simplify.py`, `pixel_snap.py`. The bar they serve is [`ART-READABILITY.md`](ART-READABILITY.md).
- **Building lab** (parked): `experiments/building-lab.html`, played in the game with `#bldtest`. Storey height is 128. Parts come in through `tools/bk_import.py`. Test hooks: `#base=N`, `window.__NOFIX=1`, `window.__LAB`.
- **Testing:** headless Chromium with SwiftShader works, but a drawn frame costs about a second, so step the sim and only draw what you'll look at. The camera drifts between shots, so frame by kit coordinates. `det.py` compares `/home/claude/work/orig.html` with `grimspire.html`, so refresh those first. A `Tainted canvas` error from `file://` is harmless.
