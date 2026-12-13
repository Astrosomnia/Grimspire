# Look tests

Renders a real battle frame from `index.html` in Node (the 2D renderer; there's no WebGL here), splits it into layers, and paints alternative looks over the same scene. Used for `docs/FRESH-EYES.md`.

```
cd tools/look
node passes.cjs 23 .62 a          # boots the game, plays 120 frames of seed 23, writes a_*.png layers + a_meta.json
python3 look_pixel.py             # A: refined pixel   -> out/look-a-pixel.png
python3 look_paint.py             # B: painterly HD    -> out/look-b-painterly.png
MODE=hybrid python3 look_paint.py # C: keep the art, fix the frame -> out/look-c-hybrid.png
```

Needs `npm install` at the repo root (@napi-rs/canvas) and Python with numpy, scipy and Pillow. Make `out/` first.

How the layers work: `patches.cjs` adds a few test switches to the game script at load time (the file on disk is untouched). Rendering the same frame with the sky forced black and then white gives a clean matte of everything in front of the sky; doing it again without the parallax layers separates the far skyline from the play layer; hiding troopers gives their mask. `passes.cjs` also takes a 2x close-up of each trooper from the game's own rig.

Note: the same seed doesn't always give the same map yet (see FRESH-EYES.md), so a rerun may produce a different scene.
