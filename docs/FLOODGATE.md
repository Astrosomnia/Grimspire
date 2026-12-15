# The Floodgate

**Building direction and first playtest for Claude · 15 December 2026**

Jarred likes the joined Gothic architecture. His latest correction supersedes the earlier two-route advice in [the log](LOG.md). **Judge movement across the whole map. There is no quota of doors, routes or exits per room.** The layout, measurements and tests below are proposals for the lab. Jarred still reviews the result before release.

## What to build first

Put a west gatehouse and an east chapel on opposite shoulders of the same generated ridge. Let the central crossing frame a deep slice of sky. Show the rock under the gatehouse continuing down to a sewer mouth. A player should be able to say “above the bell”, “under the bridge” or “by the drain” and have everyone immediately know where they mean.

Use one fixed landscape and one fixed building plan for the first comparison. Start with **medium ruin in the chapel, intact gatehouse, no spire**. Keep the same cameras and starting points while changing the damage. The question for the first round is whether players choose different ways through because each offers something useful.

![Floodgate art study with a damaged east chapel and two crossings above water](https://raw.githubusercontent.com/Astrosomnia/Grimspire/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate/02-medium.png)

The picture shows the standalone, water-only study. The generated land and sewer are the next experiment. [All five views, contact sheet, roof studies and interactive HTML](https://github.com/Astrosomnia/Grimspire/tree/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate) are on the art review branch. Open the HTML locally to compare states, show the suggested routes and drop the chandelier. The lines illustrate intent. They are not recorded movement.

## Fit the three layers together

| Layer | What the player gains | What keeps it interesting |
|---|---|---|
| Upper walk and roofs | A direct crossing with a long view and room overhead | Exposure, a broken edge and a choice of where to drop back inside |
| Ground and interiors | Shelter, short climbs, uneven approaches and side rooms | Open galleries alternate with tight thresholds. A tall hall breaks the stack of floors |
| Sewer | A way round the contested centre that resurfaces somewhere useful | A longer detour, readable entrances, existing pools and the risk of rising water |

Avoid three parallel corridors of equal length. Let a gatehouse door meet the hillside partway up. Let a bridge sail over a gully. Try a sewer entrance on the low approach and its far outlet on the open slope beyond the chapel, offset from the stair above. If both ends put you back at the same choke point, move an outlet or skip that sewer. A sheltered dead end can be a worthwhile gamble when you can see its cost before entering.

**Integration constraint.** At [283c0d4](https://github.com/Astrosomnia/Grimspire/tree/283c0d42164bc2c959159f4a85bc81ee8d3b55d9), [the lab](../experiments/building-lab.html) exports lots to [the game](../index.html). In the game, `#bldtest` uses a dedicated island and the sewer pass explicitly excludes `LABT` and drowned maps. Keep this fast building-only test. Add a separate, opt-in test that places one locked lot on ordinary generated terrain with enough rock for an existing sewer. Preserve the sewer generator’s two real ends, clearance checks and independent seed. Its two-end rule is specific to that underpass.

Reserve foundations and sewer access together. The sewer planner’s masonry check matches IDs starting with K. Check the BK footprints separately, including overhangs, stair landings and future ruin cuts. Make sure the planner sees the actual ground surface under a building. A manhole must not open into a plinth. When the site fails, shift the footprint, choose another site or omit the tunnel. Show why in the test view.

The second map family is **the Citadel**, a connected building complex over water or a void. Use the same wings with courtyards, shafts, roof terraces and high galleries. Remove the ground fallback and assess the starts again. This can follow the landscape test.

## Generate from the walkable space outwards

1. Choose a site and a focal place. Sketch the silhouette and leave an opening to the sky before subdividing bays. A broad keep, bell cage, broken nave, dome, long roof or great arch can carry a skyline. Spires are optional.
2. Reserve the main journey between actual start areas. Place stairs, landings, open spans and useful drops before walls, arches and furniture. Let a busy route have an alternative where it adds a real choice. Check whether both paths depend on the same doorway.
3. Give rooms a purpose. A bell loft can have one stair and a commanding view. A crypt with one entrance can shelter a crate. A one-way drop can create a commitment. Keep those out of the starting pool if they strand a squad. Distinguish voluntary risks, traversal-tool shortcuts and scenery from required movement.
4. Assemble the intact building. Pick one family of openings and a related set of roof shapes per wing. Keep one focal feature in the composition. Leave some long flat edges playable. A simple roof over a good room is preferable to another ornamental tower.
5. Apply a coherent loss to a particular wing. Recheck walking, jumping and landing from each side. If a mandatory connection fails, first clear the obstruction, widen a threshold, move a landing or turn fallen stone into steps. Reroll the affected wing if needed. Avoid unsupported ladder runs along the outer wall. An attached scaffold or stair turret should have a visible structural reason.
6. Dress clear space last. Use a light or a furnishing to explain the room. Keep statues and graves outdoors, including the game's separate dressing pass. Check the player silhouette and the next foothold on a phone with the light extinguished.

**Acceptance principle.** A valid start offers an understandable way to participate in the match. Test the intended direction of each path. A player should recognise an optional dead end before committing. A room can have one door. Flag a whole side whose only way into play depends on an obscure jump or scarce equipment. Check again after the likely first break in the structure. Leave room for players to change the map during play.

## Reference dimensions and damage

The study uses eleven bays, numbered west to east from 1. Four western bays, three crossing bays and four eastern bays. A bay and storey are each 128 art pixels. The upper deck is 128 above the arcade. Bays 2 and 10 have inset half-flights and 64-high jump landings. These are test dimensions from the drawing. Adjust for comfortable movement. Keep BK92 brackets behind the inset stairs. BK08 arches directly above the return jumps caught the player in the mask test.

Set starting ruin per wing. Choose one point of failure and follow it down through roof, floors, rear walls and debris. Keep the original plan recognisable. Keep the building seed stable when changing the ruin selector.

| State | East wing in the study | What to look for |
|---|---|---|
| Intact | Full dormered roof and bell | Can a new player read the climb without a route overlay? |
| Light | A corner opens to the sky | The roof tells the story. Movement stays forgiving |
| Medium | Rafters exposed, half a bay of upper deck gone | The short jump offers a choice against the sheltered passage |
| Heavy | Bell and upper chapel gone, one full bay missing | Try the longer jump by hand. A solver success can still feel awful |
| Complete | Foundations and remnants, east return stair lost | The upper path becomes a one-way drop. Evaluate the lower path, terrain and sewer together before keeping or rejecting it |

Complete ruin is a useful outcome when it creates an interesting piece of terrain or an intentional bottleneck. Do not add an automatic replacement ladder just to restore the intact route count. These five states describe generation. In-match destruction should continue from the resulting physical geometry.

## Reuse the §13 art

Use the [Forge drafts at 1318711](https://github.com/Astrosomnia/Grimspire/commit/1318711c0330bb32ff260fc19bc84d98f00234e3). The [parts sheet](https://github.com/Astrosomnia/Grimspire/blob/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate/parts.png) shows all 72 variants. The [roofline comparisons](https://github.com/Astrosomnia/Grimspire/blob/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate/rooflines.png) show how much the same floors can change. The Forge documents are the source assets. The study, its lighting and the flattened sheets are references.

- On an isolated test branch fetch the art branch and run `python3 tools/bk_import.py --ref origin/art/weapon-lab` from the game checkout. Review the generated catalogue, masks and manifest. At 1318711 the local import gave 151 variants across 72 families, including the 72 new variants across 26 families. All new variants passed the art checker. Import alone does not add placement rules.
- Start with existing walls, BK42 stairs, BK54 bell cage, BK161 dormered roofs and BK166 rafters. Use the BK140–143 slots already present, sparingly. Add BK144 sconces, BK147 chandelier and BK154 tapestry where they explain scale or purpose. Keep the remaining variants available for later themed tests. Reserve a clock or lantern for a special silhouette.
- Treat the 19 plain and ornamented roof pairs as the same collision outline within each pair. Read each variant’s size and pivot. Check dormer openings, exposed timber gaps, headroom and clipping in the real renderer. Keep Back-only props non-solid. Respect the [parts contract](BUILDING-PARTS-CONTRACT.md) and [readability notes](ART-READABILITY.md).
- Attach BK147 to the underside of the bridge. The existing fixture system already notices loss of support. For the first prototype let a lost anchor release the chandelier, shatter on the first floor below and remove that source of warm light. Leave the passage clear. Keep a little ambient light for navigation. Direct chain interaction, damage and persistent debris are separate decisions. Ensure the generic room light does not remain in the same spot.
- Resolve the outstanding rose-window selection, missing room tags and indoor statue placement in the [§13 log entry](LOG.md) before judging room density. Check the older missing crowns in the manifest separately. The new roof IDs do not automatically replace them.

## Evidence and review

On lab revision 305bb43, default seeds 1–500, 173 lots contained a floor cell the walk/jump solver missed. Removing optional and repair exterior ladders from those same lots without replanning raised the figure to 201. The lab intentionally allows some areas to need equipment. These are diagnostic counts, not 173 failed maps. The earlier roof review found missing roof or crown art in 296 lots.

For the hand-built study, the lab solver tested both ends, blocking each crossing in turn. Simple shapes and selected structural sprite masks allowed both crossings both ways through Heavy. Complete lost the upper return from the east. These tests had no ground, sewer or ladder rungs. They do not establish comfort, match balance or how the final game plays.

**Ask (Claude):** Bring back one playable, fixed-seed landscape test before expanding the generator. Show the same site intact, medium and complete, with a sewer where it fits. Include an unobstructed view and an optional movement overlay. Compare the same approach with the sewer unavailable. Play both sides on desktop and portrait touch with normal turn timing. Record the first confusing landing, a reason to choose each route, any accidental trap and whether losing the chandelier changes what players can read. Check deterministic replay for simulation changes. Jarred reviews before release.
