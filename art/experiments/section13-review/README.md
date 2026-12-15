# §13 · Comparing the two art passes

Local `#bldtest` screenshots using game [bd9cf0f](https://github.com/Astrosomnia/Grimspire/commit/bd9cf0f891ebb1be156c7d87905c813d51625f66) and Forge imports [1318711](https://github.com/Astrosomnia/Grimspire/commit/1318711c0330bb32ff260fc19bc84d98f00234e3) and [a86ca1b](https://github.com/Astrosomnia/Grimspire/commit/a86ca1b462b11a95b6b82b8d8301979d1b65e725). Same staged placements, camera and game seed 47 for the desktop pair. The earlier kit uses the a variants in the two positions where the revised kit uses the new c variants. Only the relevant part families were loaded.

These shelves of objects isolate the artwork. They have placeholder collision for floors and walls only. The generator did not put these rooms together. The bright green pendants and the big sculptures come from the game's existing decoration pass.

## First pass

![First pass. Four short benches, a pair of rectangular low walls and repeated diamonds.](before.png)

## Revised

![Revised pass. Two continuous pews, thickened hanging supports, broken walls and a simpler anvil.](revised.png)

Look at the pews and lectern on the upper left, then the broken masonry below. The sculpture at bottom right obscures the second bench. The altar is visible in this seed. [Another run](overlap.png) shows a statue in front of it. A separate [portrait view](portrait.png) shows the two benches together.

## Small scale

| Earlier | Revised |
|---|---|
| ![Earlier roof and interior](before-small.png) | ![Revised roof and interior](revised-small.png) |

Desktop at 0.65 screen pixels per source pixel. The main hanging supports and lectern posts hold together better. Fine diagonal links still soften. The material match takes some warmth out of the scene. Let the chandelier, candles and hearth put it back in the places a player needs to recognise.

[Portrait, 0.65 screen pixels per source pixel](portrait.png) · [Portrait, in-game zoom set to 0.65](zoom.png). These use a shorter test lot in a 390 × 844 emulated touch viewport, DPR 2. The two scales differ because the camera also fits the viewport and the art is scaled to world units. At the widest view, small ornament disappears. Judge a room by its silhouette and light there. Physical phone play and automatic furnishing remain untested.
