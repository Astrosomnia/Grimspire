# Grey Grimspire

*24 Dec 2026. On `main` since GV 205, and on by default.*

## The principle (Jarred)

> The Gothic is the world. The Neon is what disturbs it.

Two aesthetics have been applied to everything: the ancient, oppressive, ecclesiastical world, and the violent, electric technology in it. Separate them. The world is dead, so it's grey. The only colour comes from what is still alive in it, and from things happening: tiny cyan eyes, magenta reactor cores, weapon discharges reflected in black water, a tracer through the rain. Colour becomes an event. About 98% monochrome. Every creative call can be tested against it.

> Stark, clearly black and white, but with a wash of digital colour. It has a Gotham quality. *(25 Dec, on the neon at level 3)*

That's the target for anything new: the picture reads as black and white first, and one neon hue washes over the stone near its source. Don't cut the spread of that light to make it greyer.

## What's grey and what isn't

| Grey (the world) | Colour (alive, or happening) |
|---|---|
| Stone, ground, the back walls, guts of broken stone | Bright saturated pixels on anything that moves: eyes, reactor cores, the Risen's lamps, shots, tracers, flames |
| Sky, moon, cloud (one thing in each sky may keep colour, below), the city bands, haze, mist, the sump's glow, water | The light those throw: squad lights, shells, blasts, beams, fire, mines, Miracles, ropes |
| The world's own lamps and lit windows (all but the neon, rule 6: fixtures, sewer falls and pools, room lights, graffiti, Nave glass, the Colossus lantern, set pieces, kit window glow): white-hot or grey | A blast's light falls on the grey stone, water and glass in its colour, then drains away with the light |
| The interface: iron and bone | A big blast tints the whole frame for a moment |
| The title scene | A trooper who dies leaves a pool of their squad's colour that fades over about 3 s |
| | Lightning shows the city's true colours for an instant (Storm) |
| | Pips: panel rivets, the crest's rose, the menu's amber mark, a ruby pip on main buttons, each weapon's colour on its tile, the squad lancets, the Fire button while it's used, Amen |

## Levels (second pass, GV 205)

Taking the hue out of a colour picture leaves everything the same grey. So the grey version has its own levels, set by hand.

1. **Only the battlefield has true black and true white.** Its darks are pushed down and its lights up (`MONO_K.stone`). Stone nothing reaches keeps a trace of light so big rocks keep their strata (`deep`).
2. **What's behind it is a narrow run of mid greys, paler with distance.** Haze gathers just behind the battlefield's edges (`halo`), so a dark wall always has something paler to stand against.
3. **Each sky has its own key** (`MONO_SKIES`), because hue can't tell them apart any more:

| Sky | Key | What keeps colour |
|---|---|---|
| Vesper | Mid grey, pale horizon | Neon only |
| Storm | Charcoal, light low band | Neon only; lightning shows true colour |
| Ashfall | Pale and smoky, warm paper | The fires and embers |
| Choirlight | Black sky, stars | The aurora |
| Blood moon | Near black | The moon and its road on the water |
| Above cloud | High and white | Neon only |
| Sudden death | Whatever the sky was | The moon turns red |

4. **Squads own the colour.** A trooper's eyes, pack and gun lights all burn in the squad's own hue, taken to full strength (`monoGlow`), and the light they throw is a tight pool, not a wash (`squad`). Fires keep their flames but only half their warmth on the stone (`fire`).
5. **The world's lamps burn white**, so none of them can be taken for a squad. Candles are amber, deeper than the Halo Guard's gold (rule 7).
6. **Neon is one hue per sky, never a squad's.** Crosses, tubes and strips on the battlefield, the searchlights and a few far windows share it (`MONO_NEON`): violet in Vesper, Ashfall and Choirlight, blue in Storm and Above cloud, red under the Blood moon. `#neon=0` to `#neon=3` in the address steps from none to all of it: 1 is the far-off volleys, 2 adds the signs, 3 adds searchlights and windows. **3 is the line** (Jarred, 25 Dec, on the violet washing the stone round a sewer's neon).
7. **Warm things keep a trace of themselves** (25 Dec). Jarred liked the Deluge better in colour: "The subtle browns and reds help." It was the oxblood cloth and the candles. So reds to golds (cloth, flame, timber, gilt) keep about 70% of their colour if they're strong enough to have any, and blues, greens and violets still go fully grey, so nothing competes with squads or neon. `MONO_WARM`; `#warm=0` to `#warm=2`.
8. **A few windows in the far city are lit**, and only the small slits the plates were drawn with: subtle, one colour (the sky's neon), a handful on screen, the rest dark (Jarred, 25 Dec: "Keep them subtle, small, and single colour in the background, like it used to be, but sparsely"). Leaded glass in the big openings was tried and cut the same day. `CITY_LIT` in `light.js`; `gap` is the spacing.

Check it with `python3 tools/test/readability.py out.png mono`: how much of the battlefield's outline melts into what's behind, over six skies and five maps. First pass 29%, now about 16%.

## How it's built

All in `src/v2/mono.js` and `mono.css`. No other module is edited: the block sits just before `litInit()` in `index.html` and wraps a few functions by reassigning their bindings (`v2Shader`, `v2SceneU`, `v2FinalU`, `v2MoodTick`, `gatherLights` and the world light helpers, `naveBake`, `v2Var`, `ftBuild`). See the comment at the top of the module. Drawing only: nothing touches the sim, so grey and colour players can share an online match, and no GV bump.

- **Switch:** Pause → Monochrome. `#colour` (or `#color`) in the address starts in colour, `#mono` in grey. The last choice is kept on the device.
- **Numbers:** `MONO_K` at the top of the module (tint, lamp brightness, how far blast light carries, the death pool, the wash, lightning, the legibility lifts, which skin pixels count as pips).
- **If it breaks:** a renamed function skips its wrap and that part stays in colour; a shader patch whose anchor text has changed warns `mono: patch missed` in the console.
- **No lit renderer:** the world is greyed in one pass before the troopers are drawn, so squads keep their colour there too.

## Known gaps

- Not played by hand yet, and not timed on a real phone.
- On the title, switching back to colour may need a reload.
