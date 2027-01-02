# The Glazier

[Ten scenes](../review/workshop.jpg) · [First visit](768x352/waits.png) · [Neutral sprites](../sprites) · [Placement](layers.json)

All ten states use one 768 × 352 workshop. The 768x352 folder contains complete lit references. For dynamic light and glass, assemble the neutral grey layers instead. All paths below start in ../sprites unless noted. The pixels line up at (0, 0) before any projection to the game surface.

## First visit

1. Draw glazier-room.png. The back of the counter is at y = 231. The lamp centre is (201, 78). The two candles sit at (567, 216) and (582, 229).
2. Draw glazier-waits.png **above** the bench line, keeping rows 0–230. The extra apron is for overlap behind the bench.
3. Add [waits-front.png](overlays/waits-front.png) at the origin. This restores the fingers and cuffs on the counter. Tint glazier-shards.png to the shop hue and draw at (−9, 4). Add glazier-mug.png at the origin.
4. Pulse the white point at (367, 131), radius 3. The dark metal lens housing has radius 9. Steam starts at (530, 226). These are texture pixels.

## Remaining visits

Use the live room keys in layers.json. The file names use the glazier- prefix. All transforms use integer pixels and nearest sampling. Keep the bench clip above for every figure. Where front is true, restore the contact pixels from overlays/KEY-front.png after the clip. All sprites and front strips have hard alpha.

- **glass** names the neutral glazier-glass-KEY.png insert. Multiply its intensity by the desired colour. Leave the figure and leadwork grey. Home uses the shop colour. Ruby stays red, diver cyan and out cobalt. The complete frames show example colours.
- **shards** and **flower** give [dx, dy] for the loose glass or the rosette. Place both glazier-flower.png and glazier-glass-flower.png at the flower offset. The rosette and scraps take the shop colour.
- **mugOffset** gives the horizontal shift for glazier-mug.png. Use the key even when zero. In city the mug is already in his hand. The mug pair gives the steam origin. Skip steam if absent.
- **lens** gives [x, y, radius] for the pulse. The lens goes dark in the nap reference. Use a faint pulse there if desired. **face** gives a framing point. These replace the old painting coordinates.
- **out** has no Glazier. Use glazier-chair.png and glazier-panel.png instead, then its front strip, glass and mug.

The contact shadows and lamp tint in the finished references are lighting suggestions. The figures, workshop, mug and glass are neutral for the game's own lights. No animation or game code is included.
