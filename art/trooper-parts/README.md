# GRIMSPIRE · Neutral trooper parts · 18 December 2026

Four right-facing art sets for the code posing adapter. No frame rotations or game changes. The four figures in standing.png are Ash Legion, Neon Choir, The Hollow and Halo Guard in that order. Each faction directory has its own 41 × 58 standing check and pivots.json.

## Loading the layers

Every part directory contains three co-registered 41 × 58 RGBA PNGs. Draw body first, then cloth, then emis. Empty layers are transparent. Cloth is greyscale. Multiply the chosen faction cloth RGB by grey / 128 and clamp. previewCloth is the tint used for the reference render. Emis holds the isolated luminous pixels in faction colour, with no bloom. Composite the light source itself as well as feeding the glow pass. The Guard halo is entirely emissive. Keep layer operations local to each part so nearer pieces occlude the lights behind them.

## Coordinates

All coordinates are zero-based pixel centres from the upper left, positive Y down. Ground is row 54 and the origin is [20,54]. Keep the full cell or subtract any crop offset from every coordinate. For a canvas using pixel edges add half a pixel to both axes. The stack in pivots.json gives the standing reference back to front. Each offset is a translation of the full cell, never a second pivot. Value is the preview multiplier on non-emissive RGB only. The single arm and leg sets are instanced twice. Use nearHip and farHip for the standing stance, hip for the centred rig. The shoulder and farShoulder sockets work the same way. Paint the pauldron over the near arm.

For limbs, map the child pivot to the parent's transformed socket. Shoulder → elbow → wrist → grip and hip → knee → ankle → sole. Rotate at screen resolution. The art includes overlapping caps. The neck attaches the head. The jetpack attaches at pack. The three cloth pieces attach at mantleA, mantleB and mantleC. A and B sit behind the body, C sits in front of the legs. Use each panel's top pivot for secondary motion.

For extras with no named parent socket, keep the pivot's original cell offset relative to its parent. Ash fins are integral to the helmet. Choir cables start on the head and end at the pack cable socket. Hollow rack mounts on the pack, with the lantern pivot at hook. Guard wing mounts at wing and the detached ring follows the head, with two empty rows over the crown at rest. The floating ring supersedes the earlier eye band for this brief.

## Checks

57 unposed parts, 171 layer files. All layer alpha values are binary. Feet reach row 54 in each standing check. The centred neck, shoulder, elbow, wrist, hip, knee and ankle each retained an opaque two-pixel-radius core on both adjoining pieces across 360 one-degree samples per faction. This checks the joint masks only. In-game reactions, layer ordering during motion and weapon alignment still need the adapter and playtesting.
