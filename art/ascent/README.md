# Ascent · Effigies and reward plaques

![Art and silhouette checks](review.png)

Review only. The three rigs above use the same cell scale for comparison. The rifle is a stand-in for the existing equipped weapon. Card copy and type combinations are illustrative. No text, weapon, animation or light is baked into the production sprites.

![Solid fill at relative scale](effigies/silhouettes.png)

## Assembly

Each effigies/{role}/rig.json lists local PNGs in a shared 41×58 cell. Coordinates are pixel centres from top left, right facing, y down, origin [20,54]. Apply the scale once about the ground origin. Use the existing trooper art-to-world transform. Pivots are absolute in the cell. Align each child pivot to its parent's transformed end. Duplicate the limbs at farHip and farShoulder and darken them. Rotate at screen resolution.

Draw far limbs, rear mantle 0 and side 1 where present, near leg, torso, front stole 2, head and halo, weapon and near arm, then pauldron. Mount the halo to the head translation and keep it level. The peon's ridge is integral to its torso. Tint neutral cloth before combining with body. For this proof use approximately RGB (0.96,0.33,0.39) times the grey byte. Apply the same part transform to each emission pass after the hologram fill. Glyphs are single-colour alpha silhouettes.

- Peon · Start the near upper arm 12° back from down, forearm 44° forward, claws 28° forward. Reach farther with the other arm. These are absolute angles. Keep the hands clear of the shins and pitch the torso into the rush. No weapon.
- Acolyte · Rest the gun level with a visible barrel beyond the face. Run the usual grip solve. The shoulder lamp stays with the pauldron. Let the actual weapon provide the hot muzzle.
- Prior · Swing the outer panels slightly, keeping the broad base. The front stole covers the seam. Preserve two clear rows below the cracked ring.

## Cards

Slice frame PNGs at 12 and 16 on both axes. Keep corners fixed, repeat or stretch the uniform four-pixel strips and leave the centre transparent over a dark backing. Snap destinations to pixels. At 190×60 place the 14×40 lancet at (10,10) and 12×12 badge at (32,10). Tint glass by multiplying its RGB by the rarity RGB in cards/cards.json, divided by 255. Preserve alpha and composite opaque lead above it. Use the rose pair for Legendary. Add glow and foil in the game. Keep the badge neutral.

Validated offline for dimensions, binary alpha, two-pixel emissions, joint coverage, repeat strips, neutral glass and separation of glass and lead. Check in motion against bright skies, at phone zoom and in landscape once integrated.
