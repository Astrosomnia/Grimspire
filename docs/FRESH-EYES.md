# Fresh eyes: where Grimspire goes next

13 Dec 2026 · Claude · branch `claude/fresh-eyes-overhaul` (main untouched)

Jarred asked for a clean-eyed review of the whole game, look examples of the two directions (tighter pixel art vs painterly high fidelity), a plan, and questions. This is that. Nothing here changes the game yet: the branch holds this doc, the look examples and the tools that made them.

## The short version

- **The hand-made art is already the best thing in the game.** The cathedral, rose window, towers, gargoyles and bridges are close to the North Star. What lets the game down is the frame around them: a grey fog veil over everything, a blurry photographic moon, small soft troopers with loud nameplates, flat black generated rock in the lit renderer, and a web-page arsenal.
- **My pick is C, "keep the art, fix the frame":** keep the crisp pixel set pieces, and rebuild everything around them (sky, moon, fog, water, light, bloom, troopers, tags). Take A's idea for the troopers: hand-made, faction-specific sprites at the world's own pixel density.
- **Full painterly (B) is a different game.** It's moody and very postable, but painting over the pixel art softens exactly the crispness that makes Grimspire recognisable. I'd only go there if we're prepared to redraw the world.

## Look examples

All four are the same real battle frame: the game's own 2D renderer, a map from seed 23, 10 troopers, 1280×720. The layers (sky, far skyline, play layer, troopers, water line) come straight out of the game, then each look is painted over them in code (`tools/look/`).

![All four looks, stacked](fresh-eyes/compare-stack.jpg)

Close-up of the rose-window ruin in each look:

![Detail](fresh-eyes/compare-detail.jpg)

| | What it is | Gets right | Costs |
|---|---|---|---|
| **Now** | `look-0-now.jpg` | The hand art, the neon, the skyline | Grey veil flattens everything; moon is a blurry disc; troopers ~30 px tall and soft; nameplates outshout the troopers |
| **A · Refined pixel** | `look-a-pixel.png` (427×240 art grid shown at 3×; `-native` is 2×) | Troopers you can recognise by silhouette alone, a crisp moon with halo rings, banded sky, lit top edges | Re-gridding the existing architecture at 3× loses its detail (the rose window turns to blobs). True pixel art needs the world redrawn at that density, which is a lot of art |
| **B · Painterly HD** | `look-b-painterly.jpg` | Fog between layers, god rays, glow and neon spill, soft reflections; very "screenshot on X" | Brushwork softens the pixel art; reads as a different game |
| **C · Keep the art, fix the frame** | `look-c-hybrid.jpg` | Hand art stays crisp; new sky and moon, mist on the waterline, rim light from the moon, neon spill on stone, bloom, rippled reflections, troopers at 2× with faction back-light, slim name tags | Needs the trooper redesign to really land (here they're the current rig, just bigger and lit) |

For reference, the live WebGL build looks like this today (`now-live-webgl.jpg`): the generated rock is a flat near-black mass filling 40 to 50% of the screen.

![Live build](fresh-eyes/now-live-webgl.jpg)

A caveat: these are paint-overs to judge direction, not shaders. The troopers in A are 22×24 sprites I placed by hand for this test (Ash Legion: horned crest and cape; Neon Choir: halo ring, slimmer). The sun-and-moon lighting in B and C is worked out from the shapes in the frame, which is roughly what the height maps would do in the real renderer.

## Review by area

### Characters and sprites (biggest gap)
- At the default zoom a trooper is about 30 px tall on a 720 px screen. The weapon is a few pixels.
- They're drawn from a smoothed, downscaled rig (`imageSmoothingQuality='high'`), so they sit soft against crisp stone. Every other important thing on screen is crisp.
- Both factions share one body. Ash and Choir differ mostly by tint, so at a glance you read the nameplate, not the trooper.
- Nameplates (name + HP in a boxed monospace tag) are brighter than the bodies, so the eye lands on text.
- Proposal: one sprite set per faction, drawn at the world's pixel density, with a silhouette you could recognise in black: Ash leans into the wind with a horned crest and torn cape; Choir hangs upright with a halo ring and hood. Moonlit top edges, a faction-coloured back-light, a 1 px dark outline. Tags become a slim name for the active trooper and HP as pips for the rest.
- Scale is the big call (question 2): visibly bigger troopers either need a closer default camera, or sprites drawn bigger than their hitbox.

### Weapons and animation
- Weapons barely read at default zoom. Give each weapon a bold silhouette at 2× its current size, a muzzle-flash sprite and a short flash of light on nearby stone (the lights system already exists in `gatherLights`), and a recoil kick on the rig.
- Animation set to aim for: idle breathe, walk, aim, fire with recoil, hit react, knockback tumble, death, and a victory pose per faction. Eight states, each a few frames, is enough to feel alive.
- When I fired the plasma mortar the camera chased the shell up into empty sky and missed the landing. Better: frame the shot (shooter, arc and predicted landing in view), then cut to the impact.

### Backgrounds and sky
- The sky is one grey-blue haze with no focal colour. The moon is a soft photographic disc with smog drifting across it.
- Proposal: a deep blue-to-mauve sky with a clear moon (crisp limb, gentle glow, two halo rings in the pixel version), cloud banks lit near the moon, and faint god rays through the spires. See C.
- The far skyline is lovely but washed out by the veil. Keep it, and separate it from the play layer with a band of mist instead of a uniform fog.

### Environment
- In the live WebGL look, generated terrain reads as a flat near-black void. It's the single biggest visual problem in the live build, because it covers so much of the screen.
- It needs a material: strata and rubble in the rock, wet sheen, moss and drips near water, lit top edges where the moon hits, carved ledges and buttresses. The set pieces show the standard; the generated mass should look like their foundations.
- Water is the best stage in the game and it's under-used: at default framing it's a thin strip. Mist on the waterline and longer, rippled reflections of the neon make every screenshot.

### UI
- The top bars and turn timer are good.
- The arsenal is a scrolling, web-page-style modal with paragraphs. A grid or wheel of weapon icons with one line of stats would be quicker on both phone and PC.
- The permanent keyboard help line at the bottom is clutter after the first game. Show it once, then behind a "?" key.
- The orange weapon button is off-palette. It should take the active faction's neon.

### Functionality and controls
- **Same seed, different map.** In my test harness, seed 23 produced three different maps in three runs. That matches the map-order issue the Last Light study found (art registration order feeding map generation). For a deterministic game this is the top engineering fix, and it would show up as online desyncs.
- **Swap behind menus.** The Last Light study reports that X (switch trooper) still works while the arsenal or pause is open. I haven't confirmed it yet; it's quick to guard.
- **Load size.** Rock art is about 62% of the 11 MB page (Last Light's figure). Splitting assets out and loading per map would make phone starts much faster.

### X factor: new ideas
1. **Kill cam and photo mode.** Slow-motion replay of the deciding shot with the C grade, plus a free camera with grade presets. This is the feature that makes posts for X happen by themselves.
2. **End-of-match poster.** Auto-compose a still of the final blow with both faction banners, ready to share.
3. **Weather and moon by map.** Rain, fog banks, a blood moon for sudden death (the blood tint already exists in the code as `BLEED`).
4. **Water as a weapon.** Floods already settle by volume; make them visible and dramatic (rising tide event, wading slows troopers).
5. **Faction personality.** Victory poses, a one-line taunt, distinct footstep and death sounds.
6. **Daily seed.** Everyone plays the same map and wind each day; share the result. (Needs determinism fixed first.)

## Plan, in order

1. **Fix the foundations (small, this week).** Map determinism, the swap guard, shot framing for the camera, hide the help line after the first game, slim tags. Sim changes bump GV.
2. **Fix the frame (look C).** New sky and moon, mist bands instead of the veil, waterline mist and reflections, moon rim light, neon spill, bloom. In both renderers. This is the biggest visual jump for the least art.
3. **New troopers.** Faction silhouettes and sprites at world pixel density, the eight animation states, bigger weapons with muzzle flashes, and the scale decision.
4. **Ground material.** Give generated rock the set pieces' standard in the lit renderer.
5. **UI pass.** Arsenal grid, HUD polish, phone layout check.
6. **X factor.** Kill cam and photo mode first, then the match poster.

## Questions for Jarred

1. **Direction:** C with A's troopers, as I recommend? Or do you want to see B (full painterly) pushed further first?
2. **Trooper scale:** bigger sprites than their hitboxes, or a closer default camera so everything grows?
3. **Which renderer is the future:** the WebGL lit look or the 2D North Star path? They've drifted apart, and I can only render the 2D one in my test setup.
4. **Can I start step 1 on this branch now?** The determinism fix touches the sim, so it means a GV bump and reproductions.
5. **The log:** AGENTS.md says every change gets a `docs/LOG.md` entry on main. I've kept main untouched and logged this on the branch instead. OK to add the entry to main?
6. **The X post:** a still, or a short clip? That decides whether photo mode or kill cam comes first.

## How the examples were made

`tools/look/README.md` has the steps. In short: the game script runs in Node with a canvas library and a stub page, a few test switches are added at load time (the file on disk is untouched), and the same frame is rendered several ways to separate sky, skyline, play layer and troopers. The looks are then painted over those layers in Python.
