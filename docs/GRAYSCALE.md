# Grey Grimspire

*24 Dec 2026. Branch `claude/grayscale`, off `claude/grimspire-2` at `75adbab`. `main` and `claude/grimspire-2` are untouched.*

## The principle (Jarred)

> The Gothic is the world. The Neon is what disturbs it.

Two aesthetics have been applied to everything: the ancient, oppressive, ecclesiastical world, and the violent, electric technology in it. Separate them. The world is dead, so it's grey. The only colour comes from what is still alive in it, and from things happening: tiny cyan eyes, magenta reactor cores, weapon discharges reflected in black water, a tracer through the rain. Colour becomes an event. About 98% monochrome. Every creative call can be tested against it.

## What's grey and what isn't

| Grey (the world) | Colour (alive, or happening) |
|---|---|
| Stone, ground, the back walls, guts of broken stone | Bright saturated pixels on anything that moves: eyes, reactor cores, the Risen's lamps, shots, tracers, flames |
| Sky, moon, cloud, the city bands, haze, mist, the sump's glow, water | The light those throw: squad lights, shells, blasts, beams, fire, mines, Miracles, ropes |
| The world's own lamps and lit windows (fixtures, sewer falls and pools, room lights, graffiti, Nave glass, the Colossus lantern, candle stands, set pieces, kit window glow): grey and a little dimmer | A blast's light falls on the grey stone, water and glass in its colour, then drains away with the light |
| The interface: iron and bone | A big blast tints the whole frame for a moment |
| The title scene | A trooper who dies leaves a pool of their squad's colour that fades over about 3 s |
| | Lightning shows the city's true colours for an instant (Storm) |
| | Pips: panel rivets, the crest's rose, the menu's amber mark, a ruby pip on main buttons, each weapon's colour on its tile, the squad lancets, the Fire button while it's used, Amen |

## Legibility

Value does the work hue did. In grey the mood's stone edge light is 1.4× brighter, the moonlit rim on troopers 1.6×, and the city's rim 1.25×, so stone stands off the sky, troopers stand off stone, and water stays near black. Troopers read by silhouette plus their pinpricks of colour.

## How it's built

All in `src/v2/mono.js` and `mono.css`. No other module is edited: the block sits just before `litInit()` in `index.html` and wraps a few functions by reassigning their bindings (`v2Shader`, `v2SceneU`, `v2FinalU`, `v2MoodTick`, `gatherLights` and the world light helpers, `naveBake`, `v2Var`, `ftBuild`). See the comment at the top of the module. Drawing only: nothing touches the sim, so grey and colour players can share an online match, and no GV bump.

- **Switch:** Pause → Monochrome. `#colour` (or `#color`) in the address starts in colour, `#mono` in grey. The last choice is kept on the device.
- **Numbers:** `MONO_K` at the top of the module (tint, lamp brightness, how far blast light carries, the death pool, the wash, lightning, the legibility lifts, which skin pixels count as pips).
- **Merging new 2.0 work:** the only shared lines are the two block markers in `index.html`. Merge `claude/grimspire-2` in, then run `python3 tools/v2.py`. If a wrapped function is renamed the wrap is skipped and that part stays in colour; if a shader patch's anchor text changes it warns `mono: patch missed` in the console.

## Checked, and not

- Both patched shaders pass `glslangValidator` (GLSL ES 3.00), and the whole script passes `node --check`. Every mood's colours grey to within the tint.
- **Not seen running.** There's no browser in this session, so no screenshot was taken and no test that needs one (`ascent.py`, `v2det.py`, `netplay.py`) was run. Frame cost should be a handful of shader instructions and a few object copies a frame.
- Known gaps: rain keeps its pale blue-grey; sky-ship engine glow and candle flames stay as small warm points; on the title, switching back to colour may need a reload.
