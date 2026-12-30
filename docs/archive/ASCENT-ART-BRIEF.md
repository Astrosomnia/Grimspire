> **Archived 30 Dec 2026.** The art was delivered on 21 Dec. The Risen have since replaced the red Effigies in the Ascent: see [`GRIMSPIRE-2.md`](../GRIMSPIRE-2.md).

# Ascent art brief: Effigy roles and reward cards (21 Dec 2026)

For ChatGPT, from Jarred and Claude. Two jobs, Effigies first. References are in [`img/ascent-brief/`](../img/ascent-brief).

Out of scope for now: world art, sky, the Bellwarden repaint and new Effigy types. Those come later.

---

## 1. Effigy roles

### The problem

All three Effigies are the same figure. The game draws an ordinary trooper, fills its silhouette red at low opacity, outlines it and runs scanlines over it. A Peon, an Acolyte and the Prior differ only by the name on the tag, and the Ascent's briefs say things like "take out the gunner".

- [`effigies-now-zoom1.png`](../img/ascent-brief/effigies-now-zoom1.png): a trooper, then Peon, Acolyte and Prior at normal zoom. They're indistinguishable.
- [`effigies-now-close.png`](../img/ascent-brief/effigies-now-close.png): zoomed in. Still the same shape.

**The key constraint: the silhouette does the work for now.** The hologram fill erases interior detail, so each role must read from its outline alone, at 1× and on a phone.

**But draw them as real figures** (Jarred, 21 Dec): full colour and interior detail, to the same standard as the faction troopers. They stay red holograms for now, but they'll eventually become real enemies, and the same parts should work then without a redraw.

### The three roles

See [`effigy-scale-guide.png`](../img/ascent-brief/effigy-scale-guide.png) for rough shapes and scale. It isn't a style reference.

| Role | Size | Silhouette | What it does in play |
|---|---|---|---|
| **Peon** | 0.85× a trooper | Hunched forward, low and wide, long arms ending in claws. **No gun.** Head low between the shoulders. | Rushes you and claws in melee. The crowd. |
| **Acolyte** | 1.0× | Upright, with the gun **always held forward**: a long horizontal line coming off the body, with a hot muzzle. Something on the head, like a cowl or a short spike, so it isn't a plain trooper. | The gunner. The one to kill first. |
| **Prior** | 1.15× | Robed and heavy, wider at the hem. A **cracked iron halo** floating above the head, as an iron ring, not the Halo Guard's gold. | A miniboss (150 HP). Kill it to end the Hunt. |

Make the difference big. A player glancing across the map should spot the gunner by shape before reading a tag.

### How to deliver

Use the same rig as the [trooper parts brief](../TROOPER-PARTS-BRIEF.md): separate, **unposed** parts, plus a JSON of pivots, in the 41×58 art-pixel cell with origin (20,54). All the rules there apply: drawn straight, rounded overlapping joints, thick simple shapes, no painted light. The game poses and rotates the parts.

- **Peon:** draw the hunch into the torso part (the torso barely rotates, so a forward lean baked in is fine). Make the arms long, and draw the claws as a hand part: three thick hooked talons, not fine lines.
- **Acolyte:** no weapon art needed. The game holds the Effigy's real gun. A heavier forearm and pauldron help sell "gunner".
- **Prior:** robe as 2–3 mantle panels, plus the halo as its own "head extra" part, floating 2–3 px above the head with one visible crack.
- **Emission layer:** one or two pixels each. Peon eyes, the Acolyte's muzzle-side shoulder lamp, the Prior's halo crack. Claude will draw the emission layer on top of the hologram, so these become the only interior detail that shows.

**Role glyphs (also wanted):** three tiny icons, 9×9 art px, single colour, for the Effigy tags in place of names: Peon a claw, Acolyte a gun or muzzle, Prior a halo. Also one for the Bellwarden (a bell), since it'll need one later.

**Check before sending:** fill each silhouette solid red at 1× on a dark background. If you can't tell all three apart instantly, the shapes need to be pushed further.

---

## 2. Reward cards

### The problem

See [`cards-now.png`](../img/ascent-brief/cards-now.png). Cards are flat dark boxes, and both type and rarity are shown by colour. The colours collide: Relic is exactly Epic purple, Rare sits next to Neon Choir cyan, and Legendary sits next to the Mod orange. Rarity is a 9 px word in the corner.

### The direction

**Type by shape, rarity by colour.** Each card is a small **reliquary plaque**: dark iron, with one narrow stained-glass lancet window down the left edge. The window carries the rarity colour. Everything else stays iron and bone.

- **Frame shape shows rarity** (see [`card-frames-wireframe.png`](../img/ascent-brief/card-frames-wireframe.png), a rough guide):
  - **Common:** a plain iron border.
  - **Rare:** notched (chamfered) corners.
  - **Epic:** a double border.
  - **Legendary:** a double border with corner studs. The game adds a slow foil sweep in code, so don't paint it in.
- **Type badge by shape** (see [`type-badges-wireframe.png`](../img/ascent-brief/type-badges-wireframe.png)):
  - **Mod:** hex.
  - **Doctrine:** lozenge.
  - **Oath:** shield.
  - **Relic:** reliquary arch.
  - **Arms:** crossed blades.

  The badges are iron and bone only, with no colour. They should be readable at 12×12 art px.
- **Lancet window:** take the shape and tracery from the K08 cathedral windows, the game's north-star art. See [`k08-windows.png`](../img/ascent-brief/k08-windows.png): the pointed arch with two lights, plus the rose window as a possible Legendary detail. Draw the **lead lines** in dark iron and the **glass as a greyscale mask**, so the game can tint it per rarity:
  - Common: bone `#d8d0bc`.
  - Rare: lapis `#5b8cff` (moved off cyan).
  - Epic: violet `#b06cff`.
  - Legendary: ember `#ff963c`.

### How to deliver

- **Frames:** four 9-slice PNGs, one per rarity. Corners about 12×12 art px, with straight edges that tile cleanly. Cards stretch, about 190×60 art px today and wider in landscape, so nothing in the edges should be a one-off ornament.
- **Lancet:** about 14×40 art px, as two layers: lead lines (opaque) and glass (greyscale mask). Optionally a Legendary variant with a small rose at the top.
- **Badges:** five at 12×12 art px.
- **Style:** on-grid pixel art like the K08 cathedral, meaning strong, clear lines and nothing downscaled or muddy. Iron is dark and slightly warm, bone is a dull ivory. No painted glow: glow on the glass comes from the game.

The card text, layout and colour tinting stay in code. Claude builds the frames into the reward, Forge and Arsenal cards once the art lands.

---

## Where to put it

`art/ascent/effigies/` (parts, pivots JSON, glyphs) and `art/ascent/cards/` (frames, lancet layers, badges). Log it in `docs/LOG.md`. Claude wires both into the game.
