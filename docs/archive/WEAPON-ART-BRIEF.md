> **Archived 30 Dec 2026.** The sprites it asks for (W22 to W26, P01 to P05) and the icons went live on 17 Dec.

# Weapon art brief: the new armoury (16 Dec 2026)

**Asked by Jarred, written by Claude. For ChatGPT / the Forge.**

The armoury branch adds five weapons that are uniquely ours: the **Tolling Bell**, **Grave Moth**, **Cherub**, **Votive Charge** and **Grapnel**. Today they borrow other weapons' held sprites and arsenal icons, and the code draws their projectiles. This brief covers all three: arsenal icons, held weapons, and projectiles.

Technical rules are in [`FORGE.md`](../FORGE.md): 12 source px per art px, transparent background, no baked glow, glow on the emissive layer, anything team-coloured in neutral grey on the trim mask, muzzle facing right. The look is in [`ART-DIRECTION.md`](../ART-DIRECTION.md), and readability rules are in [`ART-READABILITY.md`](../ART-READABILITY.md). Judge everything at game scale.

## The family

The existing guns are war machines: dark metal with small oxblood accents. **These five are relics.** They're devotional objects turned into weapons: wax, tarnished brass, bone, ash, iron. They're the most "Grimspire" things in the game, so they should read as sacred and wrong, not as tech.

- **Shared materials:** blackened iron, tarnished brass (dull, never shiny gold), yellowed wax, bone, frayed red cord, paper prayer strips.
- **Light:** each relic has one small emissive point: a candle flame, an ember or a faction glow. That point is the only bright thing on it.
- **Faction colour:** the Votive's seal and glow, and the Cherub's halo, go on the trim mask so the game tints them per faction. Nothing else is faction-coloured.
- **Not:** sci-fi panels, screens, LEDs, or clean gold. No cartoon faces: the Cherub is uncanny, not cute.

## 1. Arsenal icons (UI)

These sit in the weapon grid and the selected-weapon slot next to the existing set (`assets/ui/icons/*.png`).

- **Format:** 160×160 PNG, transparent, flat single colour `#BEC4CF`, about 3% transparency at the edges like the others. Negative-space cut-outs for detail. Chunky stepped edges.
- **Size and weight:** match `mortar.png`, `frag.png` and `mine.png`. The object fills about 70% of the box, centred, and reads at 40 px.
- **Files:** `bell.png`, `moth.png`, `cherub.png`, `votive.png`, `votive-primed.png`, `grapnel.png`.

| Icon | Silhouette |
|---|---|
| `bell` | A heavy church bell, slightly tilted as if mid-swing, with a short yoke on top and the clapper showing below the lip. Two or three small arcs off one side for the toll. |
| `moth` | A moth seen from above, wings spread, with a skull pattern cut into the thorax (death's-head). Ragged wing edges. It must not read as a butterfly: thick body, short feathered antennae. |
| `cherub` | A cherub's head with small wings, a halo ring above, and a round fused charge under the chin where the body would be. Blank, uncanny eyes cut out. |
| `votive` | A small boxy reliquary with a pitched lid, a round wax seal on the front, and a short wick or cord on top. |
| `votive-primed` | The same reliquary with three short radiating strokes around the seal, so the slot reads as a different state. It's shown when the charge is primed and the slot becomes "Detonate". |
| `grapnel` | A three-pronged grappling hook with a short length of rope curling off its shank. Prongs clearly hooked. Replaces the old `rope.png` coil, which now belongs to nothing. |

## 2. Held weapons (W codes)

These are held like the frag (W12) or carried like the mortar (W01), with **grip** and **muzzle** points set. The muzzle is where the projectile leaves. Same rig and scale as the current set (1.2×). Frame sizes are guides.

| Code | Weapon | Held as | About (art px) | Notes |
|---|---|---|---|---|
| **W22** | Grapnel | A short iron launcher: a stubby crossbow-like stock with the three-pronged hook seated in its mouth and a coil of rope slung under the barrel. | 34×18 | The hook should be visible in the mouth before firing. Rope in dull hemp, not neon. |
| **W23** | Tolling Bell | A squat bronze mortar tube with a small bell seated in its mouth like a shell. A bell-rope tassel hangs from the breech. | 42×20 | The same weight class as the Plasma Mortar, so it reads as artillery. |
| **W24** | Votive Charge | The reliquary held in the hand, like the frag. Lit wick on top. | 14×16 | Emissive: the wick ember. Trim: the seal. |
| **W25** | Grave Moth | **A small iron lantern held out in front** (Jarred, 17 Dec). Open sides so the light shows, a ring on top, hangs from the hand. **No moth inside**: the game draws the moth looping round it, and on fire it peels off and hunts. Smaller than the frag in the hand; it must read as a lantern, not a gun. | 10×14 | Emissive: the light inside, violet-white (game moth colour `#cbbcff`), on its own layer so it can dim after the moth leaves. 2 frames: lit, and dim. |
| **W26** | Cherub | A held reliquary box with its lid ajar and a wing tip poking out. | 18×18 | Released from the box, so it can share materials with W24. |

## 3. Projectiles (P codes)

The game currently draws these in code. Once the sprites land I'll wire P art into the art runtime. Sizes are at 1 art px. "World" is the size the game draws them, about 1.85 art px per world px.

| Code | Projectile | Frames | About (art px) | Notes |
|---|---|---|---|---|
| **P01** | Tolling Bell, in flight | 4 (tumbling) | 22×22 | Bronze bell turning end over end. The clapper is visible on two frames. No glow. |
| **P02** | Votive Charge | 3 states | 14×12 | **Flight** (1 frame), **stuck** (1 frame, base flat against the surface; the game rotates it to the wall or ceiling), **primed pulse** (2 frames of emissive only: the seal glow brighter and dimmer). Seal and glow on trim. Must read at 9 world px. |
| **P03** | Grave Moth | 4 (wing beat) | 26×20 | Ash-grey wings with a death's-head on the thorax. Wings in four positions from up to down. Emissive: the eyes and a faint edge on the wings. It flies in any direction, so draw it facing right, seen from above; the game rotates it. |
| **P04** | Cherub | 4 (wing beat) + 1 (about to blow) | 38×34 | A pale stone or porcelain cherub's head and wings, cracked, with a fused charge cradled underneath. Halo on trim (faction coloured). On the last frame the cracks glow (emissive) just before it blows. |
| **P05** | Grapnel hook | 2 (flying, bitten) | 16×16 | Three iron prongs. Flying: prongs forward. Bitten: prongs down, as if hooked over a lip. The rope itself stays code-drawn, so leave a clear eye at the end of the shank where the rope attaches (mark it as a **muzzle** point). |

## 4. Trooper pose (later)

**Hauled:** a trooper pulled along the Grapnel line, body along the rope, both arms raised, holding the rope overhead, legs trailing. The code can rotate the existing body for now, so this one waits until the pose rig needs it.

## Priorities

1. Icons (6). They're the cheapest and fix the most visible gap.
2. **P03 Moth first** (Jarred, 17 Dec: the code-drawn one is a placeholder and a poor in-game asset; it's now on screen whenever the Moth is held, circling the lantern, so it also needs a small 0.75× read), then P02 Votive and P04 Cherub.
3. W22–W26 held weapons.
4. P01 Bell and P05 hook.

Deliver as Forge sprite documents, added with `add_asset.mjs` and pushed to `art/weapon-lab`, and icons as PNGs under `assets/ui/icons/`. Log each pass in `docs/LOG.md` as usual.
