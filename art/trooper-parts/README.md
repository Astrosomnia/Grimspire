# GRIMSPIRE · Four faction build pack · 20 December 2026

## Build with the current renderer

Choose ash, choir, hollow or guard. The Forge build can equip one body kit at a time. The shared body still receives the individual squads’ cloth and light colours. Each faction's slots.json contains four complete Forge documents keyed by TORSO, ARM, THIGH and SHIN. Use those four entries together in the test payload, retaining every other slot and the existing renderer settings. For the editor or add_asset.mjs the same documents are provided individually under each faction's forge directory. Each JSON already contains all layer PNGs as data URLs. There is no dependency on the raw art files at runtime.

From an art/weapon-lab checkout, with this directory unpacked at the checkout root, this imports the Legion for testing. Substitute the other faction folder as needed. Import each new asset once, then use its saved ID for revisions.

    for file in Trooper-Parts/ash/forge/*.forge.json
    do
      node art/lab/tools/add_asset.mjs "$file"
    done

Use the matching slot for each document. Equip the pair of leg assets together. The in-game scale is 1.2 throughout. The torso shoulder relative to hip, arm shoulder-to-elbow and shoulder-to-grip vectors, leg segment lengths and knee offsets match the current clarity tidy kit. The marker coordinates can differ because of cropping. Use the embedded markers. Only the thrust marker follows the new pack. The current rig binds the head, accessories, pauldron and mantle to the torso. It uses one articulated foreground arm. Keep this compatibility set together and do not mix in the neutral pivots.

## Build with independent pieces

Each faction also has pivots.json and individual part directories for the future adapter. Each piece has body.png, cloth.png and emis.png on the same 41 × 58 canvas, including blank transparent layers. Composite in that order for each part before moving to the next part. Apply the cloth tint times greyscale / 128. Use teamCloth for current colour matching or previewCloth for the art reference. The visible emission sources have no baked bloom.

Coordinates are zero-based pixel centres, Y down. Origin [20,54], ground row 54. Add 0.5 per axis for pixel-edge coordinates. For the straight alignment reference in standing.png draw the stack in order. Apply offset once to each whole cell. Value multiplies non-emissive colour on far limbs. Use the local pivot on each part and the socket on its parent to pose at screen resolution. Use nearHip and farHip on the torso for the two thigh copies, shoulder and farShoulder for the arms. The elbow, wrist, grip, knee, ankle and sole are named sockets. The pauldron rides the near shoulder. For the relaxed preview restAnglesDeg uses absolute clockwise angles from vertical, with wrists and ankles placed at the rotated parent endpoints and boot pivots grounded on row 50.

The Legion helmet is flat on top. The Choir cables run between the head and pack. The Hollow lantern hangs from the rack. The Guard halo follows the eye line. For accessories without a matching socket retain their original offset from the parent pivot. The three panels each pivot independently. The previous 18 December art is superseded.

## Validation

All 16 Forge documents passed the slot validator and the local add_asset.mjs import. All 57 individual parts have binary alpha, neutral cloth, and connected silhouettes. The straight stack reproduces the four standing files exactly. The seven main joints in each kit retain an opaque two-pixel core across 360 rotation samples. The checks directory includes a four-slot reconstruction, the articulated preview with team colours, and nominal 27 px and 1.2× scale checks. These are offline renders. Check live lighting, aimed weapons, thrust and reactions in a shared test before release. No game code or release is included.
