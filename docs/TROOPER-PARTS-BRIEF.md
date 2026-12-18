# Trooper parts brief (18 Dec 2026)

For ChatGPT, from Jarred and Claude. Goal: one set of robust, separate trooper parts per faction that the game rotates and poses in code, so troopers can flinch, flail, tumble, push up off the floor and aim, all from the same art.

## Style target

The four concept figures in [`img/trooper-parts/concepts-target.png`](img/trooper-parts/concepts-target.png) are the target: Ash Legion (spiked helm, red cape), Neon Choir (cables, visor slit), The Hollow (hood, lantern rack), Halo Guard (white robe, halo). Each reads from its silhouette alone. Keep that. The Hollow and the Choir are the strongest.

## What broke in the 18 Dec pack

The 18 Dec pose sheet ([`img/trooper-parts/sheet-18dec-breaks-down.png`](img/trooper-parts/sheet-18dec-breaks-down.png)) keeps the right structure (split limbs, near/far, emission pass, rig JSON) but the art breaks down at size:

1. **Heads lose their identity.** The Ash helm is a grey smudge, the Guard halo reads as a sun-hat brim, the Hollow rack is a brown scribble. The head and whatever sits on it carry most of the faction.
2. **Cloth turns into stripes.** Mantles drawn as thin vertical strands read as flames or spikes, not cloth.
3. **Rotation shredded the poses.** Limbs were rotated inside the 41×58 cell with nearest-neighbour, so sprint, jump and land are ragged at every joint. Don't bake rotations: the game rotates parts itself at screen resolution (it already does for legs, the arm and every weapon).
4. **Proportions drifted.** The concepts are chunky (big helm, heavy shoulders, shorter legs). The sheet went long-legged and narrow, so all four share one generic grey frame.

## What to deliver

Per faction, one set of parts, **unposed**, plus a JSON of pivots. Same 41×58 art-pixel cell, origin (20,54), ground row 54, as the 18 Dec pack (it matches the Forge's ARM frame).

| Part | Notes |
|---|---|
| head | The faction feature first. Bigger than the 18 Dec head. |
| head extra | Ash spikes if separate, Choir cables, Hollow rack + lantern, Guard halo. The halo is a thin ring floating 1–2 px above the helm, not a brim. |
| torso | Includes the jump pack unless it needs to move separately. |
| pauldron | Over the near shoulder. |
| upper arm, forearm, hand | One set; the game darkens a copy for the far arm. |
| thigh, shin, boot | One set; same. |
| mantle panels | 2–3 separate panels per cape/robe, each with its own top pivot, so code can swing and trail them. |
| emission | Glow pixels per part, as a separate layer. |

## Rules for every part

- **Drawn straight**: limbs hanging straight down, neutral, no pose.
- **Pivot marked** at each joint (shoulder, elbow, wrist, hip, knee, ankle, neck, each panel's top).
- **Rounded joint ends that overlap** the neighbouring part by 2–3 px (a ball at the elbow and knee). This matters most: when the game bends a joint there must be no gap or notch.
- **Thick, simple shapes with a dark outline.** Single-pixel details shimmer when rotated; keep fine detail on the head and torso, which barely rotate.
- **Cloth in solid panels**: two or three big folds with a clean edge, never strands.
- **No light or shadow painted in.** The game's lighting and rims do that. Glow only on the emission layer.
- **Proportions from the concepts**, drawn at the size they appear in game (check them at 1× before upscaling; if it doesn't read at 1×, simplify).
- Cloth stays in the cloth layer (greys, coloured per faction in game) where it is cloth, as with the current Forge parts.

## Not needed

No pose sheets, no baked rotations, no walk/sprint frames. A single assembled standing preview per faction is welcome as a check. Claude does the posing, the reactions and the adapter into the Forge slots.
