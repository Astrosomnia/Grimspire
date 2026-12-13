# Last Light · Evidence and reproduction

13 December 2026 · [GV 78 source](https://github.com/Astrosomnia/Grimspire/blob/cc1894759ddb1e86cf49b406197c5af099378f0b/index.html) · [Back to the visual review](../README.md)

I checked the published desktop game, including a local Commanders match, camera controls, pause and Arsenal. I compared that experience with the code on main. The local HTML matched Git blob `c0d7548de63f61e28f177932f2e61ad58cc85caa`. The numbered experiments used the inline game script in a local JavaScript harness with Canvas 2D, a minimal DOM, and access to internal functions. The trial changes existed in memory. There was no instrumented live match, second network client, WebGL comparison, hardware phone test or frame-time benchmark.

## 1 / Two machines could generate different maps

The same seed can select different masonry when the images enter the decoded asset registry in a different order. In the controlled test, changing just the relative registration of K01a and K01d put Vector in the opening turn on seed 7. The original first trooper was Malchus. Both runs reported the same art key.

| Seed | Original order | Reversed registry | Fixed picker with reversed registry |
|---|---:|---:|---:|
| 7 | 1625818899 | 525049420 | 1625818899 |
| 14 | 2111938933 | −1016491062 | 2111938933 |
| 6 | 940998660 | −1716803998 | 940998660 |
| 3 | 1052040319 | 1052040319 | 1052040319 |
| 4 | −960332931 | 64023787 | −960332931 |
| 1234 | −2104617304 | 310848536 | −2104617304 |

These are initial `stateHash()` values. This check samples the collision map and includes troop positions, HP and life state. Equal hashes are useful regression evidence but cannot prove pixel identity. Five changed hashes in six selected cases establish sensitivity. They cannot tell us how often clients encounter it.

**Reproduce**

1. Wait for `labReady` and confirm all 103 registered entries are available. Retain the same decoded objects and seed. Use hotseat with factions 0 and 1. Start fresh for each run.
2. Populate `labArt` in the order defined by `labDocs`, call `newGame`, and record the layout, initial hash, art key, active trooper, spawn and kit sequence. Repeat with the registry reversed, then restore the first order as a control. Separately exchange K01a and K01d only.
3. The loader inserts each entry when its images finish decoding. The weighted picker iterates the resulting Map in insertion order. The art key sorts its input. See `pickK` near line 796, `labDocs` and `labReady` near 5368–5374, and `labSimKey` near 5884. Ordering by the document manifest and checking for available frames made the six reference hashes repeat in both perturbation tests.
4. A separate stress case forced `GRIMSPIRE_ART_READY` false before setup. All six used different starts and placed zero kit pieces. See the gates near 785 and 1019 and the start paths near 4144 and 5240. This tests the consequence of starting too early. The actual frequency on cold devices is unknown.

[Registry runs and readiness control](determinism.json) · [Fixed-order trial](stable-order.json) · [Two-variant test](two-variants.csv)

**Engineering recommendation.** Make the variant order explicit and include any order that affects the simulation in compatibility checks. Gate match creation, replay and reconnect on the required art and provide an error/retry path. Keep the title responsive. Check full terrain masks, actor positions, ordered kit and state hashes on fast and slow clients, including a failed image. Exercise the existing deterministic suites and bump GV for the simulation change. A matching art key alone cannot catch this problem.

## 2 / The Arsenal can spend a swap

During local desktop play on the published build I opened Arsenal with Tab and pressed X. The active unit changed from Ezekar to Vael behind the panel. The trace below uses seed 1234 in canonical order so the names differ from the browser session.

| Action | Existing dispatch | Local trial |
|---|---|---|
| Tab, then X | Vox changes to Axiom. Swaps drop from 2 to 1. | Vox stays selected with 2 available. |
| Pause, X, allow a tick, resume | No additional swap | No swap |
| Pause, X, resume before a tick | A queued selection moves to Glyph. | No swap |
| One normal X followed by three repeated keydowns | Each repeat advances the selection. | The first press works once. Repeats are ignored. |

[Paired input traces](inputs.csv) · Relevant source near 3124, 3264–3271, 4025–4042. Cycling back to the original trooper can refund a swap. This does not cost a new swap on every repeat.

The swap handler runs before the final modal and pause guard. In a local trial it checked local control, both visible panels, pause state and keyboard repeat before queueing. Apply a consistent focus rule to all gameplay shortcuts. Test remapping, chat and report fields, key-up after focus loss, touch cancellation, online pause semantics and keyboard navigation within the panel.

## 3 / Opening camera

I generated seeds 1 through 72 in hotseat, five troops each for Ash and Choir. The sample spans 21 drowned, 18 islands, 12 canyon, 12 spires and 9 ruins. I fixed the decoded registry in manifest order for all layouts after noticing run-to-run variation. These results supersede the preliminary 4 and 19 counts.

Each view resets the camera to the origin, enables snap and advances the actual camera 165 times at 1/60 s with no troop motion. The check counts projected centres at world position (x, y − 12) inside the viewport. It ignores occlusion, labels, controls, line of sight and the readability of the resulting sprite. Height is nominal, using 27 world units times view scale. The sump is the main waterline, excluding local pools.

| CSV key | Viewport | Zoom | Body in CSS px | Mean troops in frame | No opponent in frame |
|---|---|---:|---:|---:|---:|
| desk | 1280 × 720 | 1.00 | 48.6 | 4.60 | 5 |
| detailed | 1280 × 720 | 1.45 | 70.5 | 2.92 | 15 |
| wide | 1280 × 720 | 0.80 | 38.9 | 6.00 | 1 |
| large | 1920 × 1080 | 1.00 | 54.0 | 6.58 | 0 |
| port | 390 × 844 | 1.50 | 22.6 | 3.64 | 5 |
| big | 390 × 844 | 2.10 | 31.6 | 2.61 | 20 |
| tall | 390 × 844 | 1.18 | 17.8 | 4.50 | 2 |
| land | 844 × 390 | 1.50 | 39.5 | 3.29 | 13 |
| small | 320 × 740 | 1.50 | 22.3 | 3.10 | 11 |

[Opening placements and counts](openings.csv) · Sump percentages are rounded. The unrounded main waterline was below the desktop frame 56 times, including 11 of the 21 drowned maps. In the other 10 drowned openings it occupied at least 8% of the frame.

### Proposed Survey view

I projected the same rounded spawn positions using the current camera bounds. First find the active unit and the nearest enemy by straight-line distance. Prefer the largest zoom that fits both, reserving 8% of screen height for water on drowned maps. If that fails, drop the water preference, then fall back to the active unit. Use the point 43% of the way from the actor to the opponent as the preferred centre, constrained by the fit. Search down from the default zoom in 0.01 steps. Floor the nominal body at 27 px on desktop and 15 px on touch. Test margins were 42 px on either side, 90 above and 80 below for desktop, and 36, 80 and 98 respectively for touch.

| Projection | Pair fits | At default zoom | Drowned with pair and 8% water | Smallest nominal body |
|---|---:|---:|---:|---:|
| 1280 × 720 | 72/72 | 66/72 | 21/21 | 36.5 px |
| 390 × 844 | 72/72 | 71/72 | 21/21 | 18.5 px |
| 844 × 390 | 71/72 | 47/72 | 21/21 | 17.6 px |

The landscape fallback on seed 67 has 385 world units of vertical separation. Use an edge marker there. An exact centre fit can still hide labels or place someone under a thumb. The next check is human recognition on device. [Projection records for 216 views](survey.csv) · [Two desktop camera comparisons](../survey.jpg)

## 4 / Loading budget

The [size ledger](footprint.json) measures serialized bytes at the reviewed commit. The raw HTML is 11,119,079 bytes. Its art payload is 10,129,553 bytes. R01–R11 account for 6,910,079 bytes together. R10 and R11 account for 924,674 bytes of asset documents despite exclusion from the current random placement lists near lines 1048 and 1204. Across 846 nonempty frame image strings, 544 are unique. Repeated strings account for 415,600 raw bytes before any indexing overhead.

A local gzip level 6 size exercise without those two documents took 7,648,750 bytes to 6,967,036. That is 681,714 bytes of potential savings under this compressor. It says nothing about actual transfer, parse time, FPS or current cache behaviour. The reduced build was never run. The art key includes document IDs. Removing entries casually would change it. Preserve Forge history, check custom placement and old revisions, measure cold and warm startup, then compare a compatible play bundle. Measure p95 frame time during pan, reflections and destruction separately.

## 5 / Study materials

[Eight Ash poses](ash-study.png) · [Eight Choir poses](choir-study.png) · [Eight glass variations](glass-study.png)

The two 41 × 58 torso strips contain body, cloth and emission rows. The equipment strip uses 42 × 20 cells with body and emission rows. They are pixel studies. The existing arm and leg rig supplies the other parts in the boards. No Forge revision, release or game code is included. A production pass still needs faction selection, pose and socket checks, silhouette testing, jump-pack clearance and approval.
