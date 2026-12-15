# The Floodgate

**Building direction and first playtest for Claude · 15 December 2026**

Jarred likes the joined Gothic architecture. His latest correction supersedes the earlier two-route advice in [the log](LOG.md). **Judge movement across the whole map. There is no quota of doors, routes or exits per room.** The layout, measurements and tests below are proposals for the lab. Jarred still reviews the result before release.

## Current playtest · Furnish the rooms

Claude’s 15 December review supersedes my earlier request for a locked landscape test. **Step 1 only.** Import the revised §13 art in the lab. Give rooms a purpose and put the light where its source is. Let Jarred play the result in `#bldtest` before moving on.

Compare the same generated rooms empty and furnished at the same camera position. Keep the existing geometry and movement rules. Can you recognise a chapel and a workshop without a label? Can you see where to land? Does a light belong to something you can point to? Try a pew and a lectern in different positions. Leave the space at a stair or landing clear. A bare room is a useful outcome if furnishing it would block the crossing.

A chapel might have a pew facing a lectern and a single hanging light. A workshop can get its light from the hearth on the bench. Keep the existing ambient fill low enough to see the difference. Where a fixture takes over, avoid adding a generic bulb at the same anchor. Look for outdoor dressing hiding the very thing that tells us what room this is.

## Longer-term direction · A generator target

After Jarred has played the first pass, the proposed sequence is route planning in the lab, then the Floodgate composition with five ruin settings, then terrain and sewer integration. Everything below describes future design intent or earlier evidence. No additional implementation is requested now.

The generator should sometimes produce a gatehouse and chapel joined across a gap, using the existing wing and bridge rules. Vary the span, height, direction and condition. Leave a deep slice of visible sky. For a comparison, hold the **seed** steady. The eleven-bay drawing is one example. A different seed should be free to give us a very different building.

On a hillside, imagine the rock under the gatehouse continuing down to a sewer mouth. A player should be able to say “above the bell”, “under the bridge” or “by the drain” and have everyone immediately know where they mean.

![Floodgate art study with a damaged east chapel and two crossings above water](https://raw.githubusercontent.com/Astrosomnia/Grimspire/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate/02-medium.png)

The picture shows the standalone, water-only study. Terrain and sewer integration come later. [All five views, contact sheet, roof studies and interactive HTML](https://github.com/Astrosomnia/Grimspire/tree/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate) are on the art review branch. Open the HTML locally to compare states, show the suggested routes and drop the chandelier. The lines illustrate intent. They are not recorded movement.

## Fit the three layers together

| Layer | What the player gains | What keeps it interesting |
|---|---|---|
| Upper walk and roofs | A direct crossing with a long view and room overhead | Exposure, a broken edge and a choice of where to drop back inside |
| Ground and interiors | Shelter, short climbs, uneven approaches and side rooms | Open galleries alternate with tight thresholds. A tall hall breaks the stack of floors |
| Sewer | A way round the contested centre that resurfaces somewhere useful | A longer detour, readable entrances, existing pools and the risk of rising water |

Avoid three parallel corridors of equal length. Let a gatehouse door meet the hillside partway up. Let a bridge sail over a gully. Try a sewer entrance on the low approach and its far outlet on the open slope beyond the chapel, offset from the stair above. If both ends put you back at the same choke point, move an outlet or skip that sewer. A sheltered dead end can be a worthwhile gamble when you can see its cost before entering.

**Integration constraint.** At [283c0d4](https://github.com/Astrosomnia/Grimspire/tree/283c0d42164bc2c959159f4a85bc81ee8d3b55d9), [the lab](../experiments/building-lab.html) exports lots to [the game](../index.html). In the game, `#bldtest` uses a dedicated island and the sewer pass explicitly excludes `LABT` and drowned maps. A later landscape test needs a generated lot on ordinary terrain with enough rock for an existing sewer. Preserve the sewer generator’s two real ends, clearance checks and independent seed. Its two-end rule is specific to that underpass.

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

## Example dimensions and damage in the study

The study uses eleven bays, numbered west to east from 1. Four western bays, three crossing bays and four eastern bays. A bay and storey are each 128 art pixels. The upper deck is 128 above the arcade. Bays 2 and 10 have inset half-flights and 64-high jump landings. Only the study uses these dimensions and positions. Keep BK92 brackets behind the inset stairs. BK08 arches directly above the return jumps caught the player in the mask test.

Set starting ruin per wing. Choose one point of failure and follow it down through roof, floors, rear walls and debris. Keep the original plan recognisable. Keep the building seed stable when changing the ruin selector.

| State | East wing in the study | What to look for |
|---|---|---|
| Intact | Full dormered roof and bell | Can a new player read the climb without a route overlay? |
| Light | A corner opens to the sky | The roof tells the story. Movement stays forgiving |
| Medium | Rafters exposed, half a bay of upper deck gone | The short jump offers a choice against the sheltered passage |
| Heavy | Bell and upper chapel gone, one full bay missing | Try the longer jump by hand. A solver success can still feel awful |
| Complete | Foundations and remnants, east return stair lost | The upper path becomes a one-way drop. Evaluate the lower path, terrain and sewer together before keeping or rejecting it |

Complete ruin is a useful outcome when it creates an interesting piece of terrain or an intentional bottleneck. Do not add an automatic replacement ladder just to restore the intact route count. These five states describe generation. In-match destruction should continue from the resulting physical geometry.

## §13 art for the current test

Use [Forge pass 2 at a86ca1b](https://github.com/Astrosomnia/Grimspire/commit/a86ca1b462b11a95b6b82b8d8301979d1b65e725). The earlier [parts sheet and roofline studies](https://github.com/Astrosomnia/Grimspire/tree/f65adc90f3613fe74db6e288d9aff7b019187cf8/art/experiments/floodgate) show the first pass. Keep them as composition references. Source the actual sprites and masks from the Forge.

- For a local import, fetch `art/weapon-lab` and run `python3 tools/bk_import.py --ref a86ca1b` in a test checkout. Expect 154 variants across 72 families including 75 §13 variants in 26 families. Import alone adds no furnishing logic.
- BK141 still fits 64 × 18. The simpler bench is BK152c and the quieter mansard is BK168c with its paired BK168c+. All 20 plain and ornamented roof pairs match in silhouette within each pair. Read sizes and pivots from the art. Keep Back-only props non-solid. See the [parts contract](BUILDING-PARTS-CONTRACT.md) and [readability notes](ART-READABILITY.md).
- The rose-window selection issue was fixed in `fcbfd6f`. In local staged tests the independent dressing pass could still put a statue over an altar or a generic pendant over a hanging censer. Judge room identity with the regular game dressing visible.
- Later interaction idea, outside this test — losing the anchor of BK147 would drop the chandelier, shatter it on the first floor below and extinguish that source. Leave enough ambient light to navigate. The HTML study simulates this visually.

## Evidence and review

On lab revision 305bb43, default seeds 1–500, 173 lots contained a floor cell the walk/jump solver missed. Removing optional and repair exterior ladders from those same lots without replanning raised the figure to 201. The lab intentionally allows some areas to need equipment. These are diagnostic counts, not 173 failed maps. The earlier roof review found missing roof or crown art in 296 lots.

For the hand-built study, the lab solver tested both ends, blocking each crossing in turn. Simple shapes and selected structural sprite masks allowed both crossings both ways through Heavy. Complete lost the upper return from the east. These tests had no ground, sewer or ladder rungs. They do not establish comfort, match balance or how the final game plays.
