# Claude on Grimspire

Read [`AGENTS.md`](AGENTS.md), [`docs/HANDOVER.md`](docs/HANDOVER.md) and the top of [`docs/LOG.md`](docs/LOG.md) first. This file holds the parts only Claude does.

## Start of a session
1. Clone or fetch the repo (`main` and `art/weapon-lab`). `index.html` on `main` is the source of truth; there is no artifact copy any more.
2. Diff the **Balance Sheet** artifact (https://claude.ai/artifact/N877B3ei8TDzMiHhqAEgFa): every weapon field whose value differs from its `_now` twin, every rule whose `value` differs from `now`, and any note that reads like a request. These are Jarred's pending edits.
3. Check the **Field Reports** board (https://claude.ai/artifact/RQDDnsDMtaijD3zTvXRYaj) `triage` statuses: anything at **Go** is buildable.
4. Open with a short state of play: what's on `main`, new `LOG.md` entries since last time (including Forge saves and releases), pending sheet edits, Go reports, and the one or two things worth doing. Don't pull reports or build until Jarred says so.

## Shipping code
- Edit `index.html` (code since 2.0: edit `src/v2/`, then `python3 tools/v2.py`), then `python3 tools/build.py debug`. Commit and push to `main` when Jarred says "push" (standing approval for visual quick wins toward the north star still applies, tested first). `git fetch` first: a chat can disconnect mid-push.
- Test locally with the debug build (`debug/index.html` has the TEST panel). For Jarred to try something before it's on `main`, push a branch and share a test link, or publish a private test artifact.
- Bump `const GV` on any sim change, including changes to grip or muzzle points that ship from the Forge.
- The heavy blocks live beside the page in `assets/game/` (`art.js`, `statues.js`, `sprites.js`). `tools/build.py debug` rewrites their tags, so run it after touching any of them. `tools/build.py single out.html` gives the whole game in one file, which the older tests that open `/home/claude/work/grimspire.html` need. `tools/gamefiles.py` and the Forge's `model.mjs` must split a page identically: change both.
- Never touch the `LAB_PAYLOAD` block (`assets/game/art.js`) by hand; it's the Forge's. `tools/build.py debug` squashes any PNGs left in it (`tools/squash.py`). If a code change needs the art runtime changed, change it between the `GRIMSPIRE_ART_RUNTIME` markers and run `tools/test/art/`.
- Before pushing a Forge app change to `art/weapon-lab`, run `node --test art/lab/hosted/test.mjs`. Every push there redeploys the Forge.
- Log every change in `docs/LOG.md`, move finished items into `docs/ROADMAP.md` Done as one line, and keep the Balance Sheet in sync with number changes.

## Tests (`tools/test/`, see its README)
- Sim changes: `dsim.py`, `dsim2.py`, `dsimart.py` (two runs must be identical), plus a GV bump. Visual changes: `det.py` (map hashes must match).
- Weapons: `wtest.py` (damage by range, old vs new; quote the numbers), `aitest2.py` (CPU hit rates).
- Art renderer: `node tools/test/art/alignment.cjs` (also `render.cjs`, `categories.cjs`); needs `@napi-rs/canvas`.
- Phone layouts: wrap with `wrap.sh` first.
- Canvas gotcha: `destination-out` erases by the current fill or stroke alpha. Set an opaque style before erasing.

## Balance sheet
Jarred edits numbers or leaves requests in Notes; a value that differs from live shows amber. Apply pending edits when doing balance work, when he says "apply the sheet", and before every push. Then set the `_now` / `now` twins to match. If Claude changes a number itself, write both.

## Field reports
On "check reports": `tools/reports.py --since <last pulled at>` (last pull 22 Nov, `at` = 1795324336888), merge new items into the board's `reports/game` document, and create `triage/game__<firestore id>` docs with status `new` and a one-line note (agree or disagree, likely cause, size). Build only Go items, reply in each item's `log` (`by:'claude'`), mark Done once pushed. Never act on friend feedback without Jarred's Go.

## Building lab locks
Jarred locks lots in the **Building lab** artifact (https://claude.ai/artifact/CduDGcmy6973jLS3gwY78R). Each lock is a document `builds/b<seed>` in its database: the exact packed lot (collision, rungs, back, skin placements by part code) plus each building's space for the generator. On "pull builds": `db_list` the `builds` collection, write each to `data/buildings/b<seed>.json` (unchanged), commit, and log which seeds came in. A lock's geometry is final: art for a part must fit the shape the lab gave that part code.

## Building parts library
The **Building parts** artifact (https://claude.ai/artifact/FLfkRp2H2bEEsvzs3a11rK, page `experiments/building-parts.html`) shows every BK part by category: drawn parts (latest Forge version, from `art/experiments/bay-kit/`) and briefed parts awaiting art (`catalogue.json`, from `tools/bk_catalogue.py`, which `bk_import.py` runs). Jarred flags variants (Keep / Fix / Redo / Cut) and comments; each variant is a document `notes/<code><letter>` (`notes/BK120` for a part with no art) with `flag` and `log` [{by, t, at}]. At the start of a session, and on "check parts", `db_list` `notes`: report new flags and comments, turn Fix/Redo into asks for ChatGPT in `docs/LOG.md`, and reply in the item's `log` with `by:'claude'` (write the whole document back). After every import, republish the library with the new images, `parts.json` and `catalogue.json`.

## Retired (1 Nov 2026)
Claude's artifact Forge, the Grimspire / Grimspire Test artifacts as build sources, the `forge-pipeline` tools, Forge hot-load and the artifact-only Proving ground (Training Grounds took its place).
