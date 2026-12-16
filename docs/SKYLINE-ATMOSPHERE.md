# Drowned city atmosphere

Jarred approved this direction on 17 December 2026. These are staged 1280 × 600 studies. The skyline revisions are in the Forge. The lighting still needs an in-game test.

## Cold moon · ordinary play

![Cool mist around the orrery and broken aqueduct](../art/reference/Grimspire-Cold-Moon.png)

Keep the sky almost black overhead. Let the horizon glow behind the architecture. The broken orrery should read through the gap between the cathedral and aqueduct. Keep its edges softer and lighter than the aqueduct. The two troopers and the edges they stand on should be the easiest things to find.

## Blood moon · sudden death

![Crimson light behind the fractured dome](../art/reference/Grimspire-Blood-Moon.png)

Use the existing sudden-death transition. Take the horizon through rose and crimson while the nearest masonry stays blue-black. Preserve the cyan and magenta on the play layer through the transition. The broken dome ribs should stay visible against the sky.

## Renderer notes for Claude

Start with one fixed seed and camera. Compare the old and new plates at the same lighting, then introduce the new atmosphere. The two pictures above use different compositions. Test both lighting states on the same map too.

1. **Separate the three distances.** Put most of the mist low against each waterline. Keep the roof edges clear. Vary the mist gently in broad horizontal patches. Avoid a uniform wash across the play layer.
2. **Let cloud cross the moon.** The study uses an 88 px radius at 600 px viewport height, roughly 15% of the short edge. Keep the halo broad, soften the disc with a couple of drifting cloud bands, and retain the existing parallax.
3. **Restrain distant lights.** The first pass made background windows compete with squad colours. Keep window emission sparse. Check the silhouettes at phone scale and while panning across randomly flipped plates. Any local lift behind a trooper in the study is compositional. Avoid a tracking halo.
4. **Leave black between reflections.** Use broken horizontal streaks, dimmer than their sources. Keep the water at the foot of the play layer distinct from the more distant waterlines.

### Starting values from the mockup

These are sRGB inputs to a separate preview renderer. Tune by eye against the references in the game.

| Plane | Cold stone tint | Cold mist | Blood stone tint | Blood mist | Stone tint mix | Peak mist | Window opacity |
|---|---|---|---|---|---:|---:|---:|
| Far | `#526C8E` | `#81ADC7` | `#9D2D46` | `#EE4557` | 82% | 46% | 35% |
| Middle | `#2F4260` | `#4D7999` | `#561A38` | `#BB234D` | 72% | 48% | 46% |
| Near | `#161C32` | `#31486D` | `#1C122C` | `#621E45` | 62% | 59% | 63% |

The mist falls off over roughly 102 screen pixels above each waterline at the reference size. Keep all sky, fog, water and moon effects out of the source plates.

## Approved artwork

[Eight new revisions on art/weapon-lab](https://github.com/Astrosomnia/Grimspire/commit/cd35445881c6c2c59e058b8b0461df1667834e10). Original asset identities, 768 × 384 canvases, baseline 383, 16-row submerged apron and 704 px stride. The far skyline versions are unchanged by this pass.

| Plate | Landmark | Version |
|---|---|---|
| SKY01 | Cathedral rose | `asset-3e80a3d63618cf43bab6a9f5` |
| SKY02 | Cargo gantry | `asset-07835a2b55d288df325c7332` |
| SKY03 | Broken aqueduct | `asset-7841b4db30147f2f693fb3e8` |
| SKY04 | Exposed dome ribs | `asset-2d269a28d2ec371da511d72f` |
| SKY05 | Broken orrery | `asset-ce88e953d437e1d0d01d2986` |
| SKY06 | Shrine terraces | `asset-fbb784debde934eabfa3caf3` |
| SKY07 | Cracked bell | `asset-474353b62658fc4b652aed9b` |
| SKY08 | Fallen viaduct | `asset-10f550d8015b9d7f786edff3` |

Before preparing a shared test build, start from the current live payload and preserve the existing integrations, including the GV 88 relic art. The Forge build mentioned in the GV 88 log predates those changes. Check the skyline against play terrain at normal and wide zoom before release review.
