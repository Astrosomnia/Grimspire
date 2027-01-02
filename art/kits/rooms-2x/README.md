# Grimspire • Rooms at 2×

Ten rooms and 24 frames. Open review.html locally to switch between them.

## Import

Use **768x352** as your native texture. It covers the same 384 × 176 game units as the previous room art. Each game unit spans two texture pixels on each axis. Keep the same camera, player and floor coordinates. The room begins at the top left.

- **1536x704** is the full artwork at exactly two screen pixels per art pixel on both axes. This is ready to draw at 1:1 on a 1536-wide surface.
- **1536x1024** is the same artwork at (0, 160) on black, with 160 pixels free above and below.
- **overlays** contains 768 × 352 patches. Draw each over its named base at (0, 0). They include local light and background texture. Keep them fixed in place. The Scribe also has a movable 82 × 240 sprite with a separate shadow.
- **manifest.json** lists paths relative to each room folder. The first field in each room selects the default state. Use the path field for a complete frame, or use base and overlay to assemble it. Coordinates in the room records are native texture pixels.

Draw straight to the final surface with nearest-neighbour sampling. For HTML Canvas, set ctx.imageSmoothingEnabled = false after any canvas resize. Keep the destination at integer coordinates and avoid a 384 × 176 intermediate canvas, which loses fine detail. Keep the player, rain, dripping wax, UI and edge mask in the renderer.

## State changes

The Borrower's hand is bare. For the Priest use priest-no-candle or congregation-no-candle and draw overlays/candle.png to add the dish, flame and light. The priest and congregation frames include the candle already.

The Votive's front, side and back share one lit base. Use unlit under unlit-front. The clone stays behind both bands. The Armoury has one Gunsmith pose. The clear board starts at (124, 68) and measures 134 × 142 texture pixels. Keep the cage on the right visible.

The Scribe's standard front patch includes the shadow. For a separate figure, use the empty archive, shadow.png at (0, 0) and sprite.png at (348, 76), in that order.

The frames and layer combinations have been checked offline. Placement in the running game still needs a visual pass.
