# Grimspire roadmap

What's done, what's next. How we work and where things live are in [`HANDOVER.md`](HANDOVER.md); the long-term game in [`VISION.md`](VISION.md); the look in [`ART-DIRECTION.md`](ART-DIRECTION.md).

## Grimspire 2.0: waiting on Jarred (24 Dec 2026)
On `main` and live since 24 Dec, GV 205 (design in [`GRIMSPIRE-2.md`](GRIMSPIRE-2.md)). It already covers items 4 (feats pay Forge) and the kneel half of 7 below.
1. **Look at it on his Pixel:** does the sky show, and is it quick enough?
2. **Playtest:** the Colossus and the new rock maps, the longer rush, the Guillotine mod, squads and traits, the punched icons, the wheel, the Deluge's rooms.
3. **Rock ground:** back to brick for now (24 Dec). Polish the rock's edges and joins, then try it again. **Pick:** which blackletter, which Relics to build next.
4. **Boss:** a bot rarely beats it, in any build. Tune once a person has tried. Kept off the Colossus until then.
5. **Later:** second and third traits and weapon swaps per squad, the sound mix heard as a whole turn.
6. **Harder the more you climb (Jarred, 24 Dec):** lots of enemy types, with new ones joining as someone plays more. The Enemies tab is ready for them. Suggested next step: each win unlocks one new enemy into the floor lists, so the first climb stays gentle. Needs Jarred's call before any numbers change.

## The Ascent: current focus (21 Dec 2026)
The 5-floor roguelike slice (4 until 27 Dec) (design in [`ASCENT.md`](ASCENT.md), factions in [`ASCENT-FACTIONS.md`](ASCENT-FACTIONS.md)). On `main` since 24 Dec with 2.0; keep Ascent code gated to its mode.

**Before it's published**
1. **Playtest (Jarred):** two sockets, Prior 150, escort rule, Frost chill, Seeker, reliquary cards. All checked by tests and screenshots only.
2. **Effigy finish:** role glyphs on tags; check Peon reach and Acolyte barrel at phone zoom.
3. **Art fixes (ChatGPT):** K08-style tracery in the card lancet glass; a Prior glyph that reads as a cracked ring.

**Next builds**
- **Gunsmith** (Jarred, 27 Dec; nothing decided). Notes in the log for GV 220.
- **Other rooms alternating with the Glazier** (Jarred, 27 Dec: the new prices will "change obviously" when that happens). Retune `GLZ` then. First pass live in GV 225 (Glazier or a room, your pick).
- **Meet the Glazier after the first failed climb,** back on the Ark, rather than after floor 1 (Jarred, 26 Dec). Fine as it is for now.
- **Best climb, per faction,** inside the Ascent's own menu, once the Ascent is balanced (Jarred, 25 Dec). Runs are still recorded, but not by faction yet.
4. **Feats pay Forge:** named shots (three down in one action, ricochet kill, double drowning) get a banner and, once a floor, a Forge crate.
5. **Bellwarden rework:** part HP without the 15-a-hit cap, spawn on the template's top role, Shock cancels only its gun.
6. **Build steering:** tag every mod, doctrine and Oath; one guaranteed tag match (and an upgrade slot) on each Forge card.
7. **Pay the hard routes:** the Tide pays more; kneel revives at 35, not 20.
- Implosion keeps its Stagger (decided 21 Dec).

**Factions and unlocks: shelved for now** (Jarred, 21 Dec; write-up in [`ASCENT-FACTIONS.md`](ASCENT-FACTIONS.md))
8. Faction choice at run start: one trait and one weapon each, a second trait unlocked by playing that faction.
9. Mastery unlocks across runs, landing as runs start to feel repetitive.
10. Codex and run history alongside.

**Later**
- Card frames on the Arsenal list; shot tally banner; the audio grammar pass.
- Glass and iron UI drawn in code (`experiments/ui-glass/`): pixel-mode route window, iron-relief weapon icons, glass for rare moments, faction windows.
- Cloth sway and a swinging lantern from the finer 18 Dec trooper parts, on top of the faction kits.
- Template widths and `ascent.py --lint`; the Penitent as the first new Effigy; the Belfry boss arena.
- "The cathedral falls" (spans dropping as slabs) as a multiplayer test toy, not the Ascent.
- Publish: `ascent` onto `main` when Jarred says so.

## Campaign foundation — next design milestone (15 Nov 2026)
See [VISION.md](VISION.md#campaign-direction-and-what-if-bank-15-nov-2026) for the full capability roadmap and What If bank. These are **proposals**, not completed or approved mechanics.

**Priority:** prove a short, replayable solo run before producing a large catalogue of environments or weapons.
1. Prototype a three-encounter, 10–15-minute run using existing assets: skirmish → objective/vertical gauntlet → guardian, with persistent squad state and two meaningful reward choices.
2. Measure encounter duration, AI wait, tactical variety, upgrade impact, and whether a second run is tempting. The existing 20–40-minute run target is a longer-term hypothesis.
3. Compare three campaign combat structures in small controlled tests: traditional turn-based vs asymmetric hordes; one-trooper real-time-lite/cooldowns; switchable squad/shared-turn command.
4. Test environmental interactions in one small arena (e.g. breachable reservoir and rising water), with physical destruction and modular functional geometry as expandable foundations.
5. Only then expand classes, faction-specific arsenals, enemies, bosses, zones and modular world art around what proves fun.

**Guardrail:** PvP remains the proven standalone artillery experience, enriched by campaign content but never gated behind campaign unlocks. Ash Legion is the campaign starting faction; other factions are discovered/unlocked later (design direction).

## Tech plan
Prototype in HTML/canvas to nail the loop, weapons and feel, then rebuild in **Godot** once the design settles. Treat the move as a rebuild, not a port: the rules, numbers and feel carry over, not the code.

## Art sequence (Jarred, 31 Oct)
1. ~~Tidy the Forge Library~~ (done: one card per asset, versions inside)
2. ~~Sort out the arm~~ (done: one foreground arm with Reach, rotating at the shoulder)
3. Tweak existing assets: manual Forge edits alongside assistant-made changes, every version reviewable
4. Explore new weapon sheets, then bring chosen directions into the Forge
5. Roll assets out through focused releases against current `main`
6. Expand the asset set and world art direction, agreeing the reference and brief with Jarred first

## Art phases
- **Phase 1 (done):** weapons, the arm, the Forge pipeline
- **Phase 2 (now):** troopers as rig parts (torso, legs, arm, cloth layer), equipment and tool slots, first set pieces
- **Phase 3 (started 2 Nov):** the generated world made cohesive with hand art. In: sockets and decorative set-piece placement. Next: the redrawn set pieces (ChatGPT), pixel-art effects, art-grid craters and debris from terrain; later one grade over everything, material tiles, a modular architecture kit and a composition director. See `WORLD-ART.md`

## Next up
- **On the test branch, waiting for Jarred to play (GV 242):** Armoury, Bell Rope, the Collection, and the Priest, Maskmaker and Borrower behind question-mark doors. The Bellwarden's floor can be dug again there, not yet live. More strangers to come from Jarred's drafts.
- **Building lab: tune, then port** (Jarred, then Claude): playground built (`experiments/building-lab.html`). Jarred tunes by keep/cut and calls the storey height; Claude ports the rules into the game behind a flag. ChatGPT draws the bay-kit parts in parallel.
- **North Star look, all maps (Jarred, 2 Nov):** one look everywhere (sky, horizon, water, lighting, decor), variety from the layouts. Order: (1) ~~kit stamped, drowned district in rotation, look on, set pieces live~~ (done 2 Nov, GV 19); (2) convert spires (towers in water, bridges), then canyon (drowned gorge between cliffs), islands (over open water, piers), ruins (shores and drowned streets), one per push with a playtest each: own starting water level, rock base cut into shores and outcrops, same kit; (3) retire the classic look. Work happens on `phase3`.
- **Art direction:** continue the Ash Legion trooper (magenta, cloth as drawn) by hand at game scale (idle, aim, both facings, walk, jump-pack ignition, flight, landing)
- **Throwing arm:** separate arm and throw motion for grenades and other thrown items
- **Trooper art in game:** the renderer can show test trooper frames; real integration needs code (rig, animation, jump pack)
- **Payload weight:** the art payload is embedded PNG data (about 685 KB, doubling the game). Pack it into sprite sheets once the art settles
- Playtest GV 17: CPU feel, Godfall, wind, drop rate, enlarged weapons
- Sentry redesign (switched off for now)
- Painted terrain fill experiment on one fixed map; half-sunk statues in the sump once more of it shows
- Playtest four-squad matches; tune squad size, map size and turn length for 3–4 players
- CPU: teleporter, smarter heavy timing, maybe a difficulty setting
- Port the Proving ground (dummy range, wind control) from Claude's retired artifact as a Forge test option
- The roguelike prototype: now the Ascent, see its section above

## Done
- **30 Dec (GV 240):** the balance pass from `claude/balance-pass.md`: load-in blast, kill credit, harder Relics and the Tally Stick, colours, the upright map, the Nave's walls, Close shave, Subvert once a floor, the Oath of the Bore, the Gunner's start, half damage for whoever's just back, Risen and crates, the Bellwarden's second half, higher drops.
- **29 Dec (GV 237):** omens, the rooms and doors redrawn as lit pixel art, the Mosaic and Tessera, the masked Risen (Delver, Penitent, Chorister), one deed per person at the Glazier's, and the way up as one window you touch.
- **The Prior walls himself in (27 Dec, GV 226):** only the Lancet, a wall beside him when you get close; phones keep a better picture on Auto. See LOG.
- **Rooms, Rivals, two Oaths and two Relics (27 Dec, GV 225):** two doors after each floor, the Glazier or a room (Blood Altar, Clone Vat, Confessional); Rivals on the roads from floor 2; the Oaths of the Glass and the Gunner; the Weeping Stone and the Belfry Hook. From the 2.4 design doc. See LOG.
- **Sunday review fixes and Save and Continue (27 Dec, GV 224):** the Nave keeps its own water, no Saint for Halo Guard, the Great Window on short phones, the winning glass lands first, the Pane on the back, the phone Kneel chip moved; a climb saves at each floor and the Ascent button continues it. See LOG.
- **Dearer glass, Paneless and windows in the Deluge (27 Dec, GV 223).** See LOG.
- **The Rose says why (25 Dec, GV 211):** each feat's name turns into the glass it lights. See LOG.
- **Cursed crates (25 Dec, GV 210):** 21 curses in the Ascent, Skirmish and online. See LOG.
- 18 Dec: trooper reactions (flinch, flail with the arm bent at the elbow, tumble, get-up push, landing knees, teeter, stagger sway, squash-turn); stagger lasts the whole turn; machine grenades plan with the real bounce rules; chainblade no longer slides victims up walls.
- **Drowned-city atmosphere (17 Dec):** approved skyline plates SKY01–08, cold sky and screen-sized clouded moon, low waterline mist, restrained windows, blood bake for sudden death. See LOG and docs/SKYLINE-ATMOSPHERE.md.
- **Training Grounds (17 Dec, GV 87):** Free Fire (god mode) and Tactical Sim (realtime, cooldowns, Risen shoot back); Doomsday flood plays out; Grapnel mid-jump. See LOG.
- **The relic armoury (17 Dec, GV 86):** Grapnel v3 (wrapping line, body-safe haul, free misses) replaces the Rappel Wire; Votive Charge, Grave Moth, Tolling Bell, Cherub; Relics and Wrath tabs; height-based fall damage; jump pack landing fix. See LOG.
- **The machine with foresight (25 Nov, GV 78):** CPU swaps to well-placed troopers (2 a game, stepping through turn order), gets above the next sump rise, advances on purpose when there's no shot; human-scale pauses. See LOG.
- **Select the Worms way + fuse per squad (22 Nov, GV 77).** See LOG.
- **Field reports 21 Nov (GV 75):** no scaling rough walls or running up lip cliffs, fair turn rotation with swaps, grenades bounce off troopers, point-blank shots hit, stagger survives a swap, per-trooper weapon, held keys don't carry across turns, Q/E weapon cycle and WASD arsenal, desktop key remap, Hollow green yellower, crates 25% rarer and doubled, off-turn troopers hop out of fire, walk out of fallout and swim for the bank. See LOG 21 Nov.
- **Back to the 11 Nov kit (18 Nov, GV 73):** 15–16 Nov refreshes rolled back except K13 dome, gritted rocks, S03; K10 cleaned 1× refresh, K05d weathered arch; facade-break circle off; drawn art keeps its darks (no dark-stone lift); statues no brick when zoomed; no kit glow inside hills; rocks seated on their whole base; R10/R11 out until redrawn. See LOG 18 Nov.
- **Building lab playground (16 Nov):** `experiments/building-lab.html`, generator passes 1–8 from one weight table, game-physics reach and artillery checks with auto-fixes, keep/cut learning, lock-as-template, sketch dressing, export. Private artifact for Jarred. No game code changed
- **De-dappled kit refresh (16 Nov, GV 72):** ChatGPT's depth refreshes of K01–K16, K12, K13, S01/S03/S07/S09 with dapple removed (`deblob.py`), K10 rose glass fixed, rocks R01–R11 with baked grit; K17 kept original. Forge revision `20261116T223943Z-ef850d01`
- **Layered kit refresh (15 Nov, GV 69):** K05a/b bridges and K01/a/b shafts at 2× with Back, K12/K13 with Back and restored windows, new rocks R10 (terraced crag) and R11 (natural arch) in the rock pools; Forge revision `20261116T055346Z-a8e03c00`
- **Shores (13 Nov, GV 67):** every non-drowned map ends in ground running down into the water, not a cliff cut off by the boundary
- **Sewers and water (13 Nov, GV 66):** volume water (pools spread, merge, drain with a wipe; wade, chest-deep 5 HP/s, 1 s breath under), reservoir module, manhole shaft ends (also inside a pipe that keeps its outlet), deep lower galleries with sump holes, pipes on slopes; cracked roofs removed; 5 a side (4 with 3–4 squads), 45 s turns
- **Lit look (11 Nov):** WebGL lighting layer (moon, neon, fire, blasts, cyan water uplight), grime, water reflections, bloom; troopers and effects lit; live skyline plus a painted far background. On by default, `#classic` for the old look
- **Gameplay (11 Nov, GV 42):** jagged blast holes, stronger shockwaves, rappel wire grapples when aimed up, Antimatter Grenade (was Sun), Doomsday Shell starts sudden death with continuous fallout
- **Height maps (11 Nov):** Forge Height layer; authored heights and 2× kit art supported in map generation and the lit renderer
**Phases 1–5:** feel and controls, the original 17-weapon arsenal, rising sump, supply drops, promethium tanks, fire, knockback and knockdowns, rappel wire, procedural maps (Spires, Islands, Canyon, Ruins) with gothic architecture, a planning CPU, death camera and animations, group slow-mo.

**Phase 6, online (28 Oct):** match codes like ASH-4721, no accounts. Async turns that feel live: the active device streams inputs, the others replay about a second behind. Deterministic sim with a full snapshot at every handover. Version check (`GV`).

**Wave 1 polish (28 Oct):** dissolving bodies, grenade-martyr death, starting kit and limited-use weapons with an arms crate, wider flamer and barrel fire, cuttable parachutes, Doomsday fallout, smog and sky traffic.

**Sprites (28 Oct):** pixel weapons, crates with glowing symbols, parachute, dropship, rigged troopers (one torso plus two-piece legs from the hip).

**Wave 2A weapons (28 Oct):** Chainblade with stagger; heavy crate weapons Minigun, Sentry, Tracked Drone, Godfall; Teleporter.

**Wave 2B factions (28 Oct):** The Hollow and Halo Guard; fight the machine against 1–3 CPU squads; 2–4 squad pass-and-play and online; free-for-all or 2v2.

**Playtest pass (28 Oct):** online chat, gentler blast falloff and a concussion ring, sump timing, one swap per turn, phone levers, ledge scramble, test build, in-game field reports.

**North star visuals (29 Oct):** backlit near-black troopers with mixed side rims, faction graffiti baked into stone, gothic skyline with saints and angels, crater ghost fix.

**Phone layout (29 Oct):** top bar fits portrait, small round levers, icon swap and weapon chip.

**Weapon feel (29 Oct, GV 12–13):** wind curve (lookup table), minigun climb and recoil, overwatch sentry, supply drop rates.

**Field report fixes (29 Oct, GV 14):** melee needs a clear line, jump pack parking, uppercut fist, drone hop, human-feeling CPU, Godfall reborn as a materialising drop pod, no tap-to-swap.

**Weapons pass (29 Oct, GV 15):** sentry off for now, flamer hose, minigun 75 rounds, bolter down a notch, 10-turn fallout, crate mix.

**GV 16 (30 Oct):** balance sheet edits (Godfall 55, heavy crate odds, drop rates, barrel fire scatter, burning damage, sump after round 8); crimson sky bleeds in at sudden death.

**Art pipeline and GV 17 (31 Oct–1 Nov):** hosted Forge with shared Library and releases; eight animated weapon glows; weapons at 1.2× with corrected grips and real muzzle firing origins; straight foreground arm rotating at the shoulder; per-asset scale. Art renderer moved into the game; Forge test without saving.

**Drowned district plays, kit on every map (2–3 Nov, GV 19–26):** north look everywhere, drowned district from ChatGPT's kit, skyline plates, world depth, landmarks K10–K13 on rock, up-and-over decks and stubs, diagonals K14–K17 and big rock R05–R09, kit towers and landmarks on the generated maps, spawns through the levels.

**Field reports 4 Nov (GV 34):** lighter phone HUD (smaller weapon tile, Flamer short name, compact fuse, chat square, health lines off the clock), no name line, full screen toggle, longer death camera, idle music score detached.

**Field reports 4 Nov, round 2 (GV 35):** crates land at a random spot 80 px+ clear, jump pack only cushions steered falls, flamer panic before fleeing.

**Rappel on fire (GV 36):** no accidental ropes from walking off a ledge; fire hops off the lip and the wire catches.

**Flamer reborn (GV 37):** pressure hose that drives troopers back, fire melts stone; sheet edits (fist 30, scatter 5, sun and mine 88, Godfall 70, supply run 20%).

## Backlog
- **"DLC" faction: the Last Dynasty (idea, 24 Nov).** Egyptian-flavoured counterpart to the Halo Guard: they carry their God-Emperor up the spire so he can die at the top (the spire is the new pyramid). Names short, godlike, unknowable: Nun, Nut, Eset, Deneb, Aten, Ptah, Shu, Geb, Maat, Bennu, Neith, Heka, Sia, Akh, Duat, Sopdet. Colour ember orange or lapis violet; mark a stepped or capped pyramid with an eye. Look: nemes headdress silhouette and a beard-plate rebreather on the base trooper, broad banded collar as gorget, ankh as a back mast for a leader or banner variant, crook-and-flail motifs. Name candidates: the Last Dynasty, House of Ra, the Sunborn (Sons of Ra reads as 40k next to a God-Emperor). Steer clear of 40k's Thousand Sons (blue-and-gold sorcerer legion with pharaoh helms): lean funerary, not sorcerous (embalmers, wrappings, canopic tech, a funeral procession up the spire), ember orange not blue-and-gold, nemes and beard-plate rather than tall crested helms, and a title other than God-Emperor. Not building yet.
**Content:** terrain materials (rubble, armour plate), objectives beyond last-man-standing, hand-designed set pieces mixed into generated maps, per-faction sprites or trims, faction-specific weapons (long term).
**Feel:** hit-stop on big impacts, barks on hits and kills, instant replay of big hits (parked).
**Bigger swings (likely Godot):** a pixel-material destruction simulation (stone breaking into rigid chunks, rubble, water and fire by material), real 2D lighting with normal maps, AI-painted map library, the roguelike run structure, per-zone map personalities (Sump, Manufactorum, Cathedral, Spire).

## Open questions
- Crimson sky: done as the sudden-death bleed; also a per-map mood?
- Promethium tanks: code version until redrawn
- Sounds: still procedural
