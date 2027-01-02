# Grimspire 2.0: the Glass

*22 Dec 2026. Jarred's brief to Claude ("The Visionary"): tear it down and build it back better; nothing is off the table; it should look and feel different, for all the best reasons. On `main` since 24 Dec (GV 205). The rules and numbers below are kept up to date; the read at the top is how things stood on 22 Dec.*

## The read

I played every mode before touching anything.

- **The world is already the best thing here.** Drowned stone, neon in black water, the skyline. Don't rebuild it. Light it better and get out of its way.
- **Nothing in a fight builds.** Every turn is its own little event. A brilliant shot and a dull one leave you in the same place. That's the missing spark: there's no crescendo.
- **The dead air is the shot itself.** You aim, let go, and watch. The most exciting two seconds in artillery have nothing in them for your hands.
- **The enemy is a red smudge.** In an artillery game the target is half the picture.
- **The one interface idea that belongs to Grimspire is the stained-glass window.** Everything else is a web page: grey boxes, thin borders, small caps.
- **The best mode is behind the third button of a sub-menu**, and the title screen is a paragraph and a form.
- **The most different place we have is indoors** (the Deluge's tower). Every fight still happens outside.

## The idea

**Your squad carries a rose window. Every great shot lights a pane. Fill it, then break it.**

One image does four jobs: it's the meter, the look, the sound and the story. Glass is what survived the flood. Your best moments put it back together, and you get to choose when to smash it.

| | In 1.0 | In 2.0 |
|---|---|---|
| A great shot | Damage number | A named **Feat** that runs into its own glass, which flies to the panes it lights, with a bell note for each; the choir gains a voice. A plain white pane flies straight from whoever you hit |
| Watching the shell | Watching | **Amen:** a ring closes on the shell; press fire on the beat and it's consecrated |
| Momentum | None | The **Rose**: twelve panes. Full means a **Miracle**, one per faction, big enough to turn a fight |
| Enemies | Red holograms | **The Risen:** drowned, armoured, lit, readable by outline. Two new kinds that need artillery to beat |
| Where you fight | Rooftops | Rooftops and **the Nave**: a whole battle inside a cathedral, lit by windows you can blow out |
| Menus | Panels | Iron and glass, in a pixel blackletter |
| The front door | A form | The spire, the water, the graves of the troopers you've lost, and one obvious way in |
| A dead run | Nothing left | **Deeds** put **Relics** into the next run |

## Hard rules (from a year of Jarred's calls; don't relitigate)

1. **Walking, jumping, aiming, charging and the buttons are identical everywhere.** Never change speed, jump, gravity, the Mortar's handling, or how a blast throws people.
2. No crits, no telegraphed enemy shots, no coaching pop-ups, no new defaults for difficulty or turn order. Tools never take your turn.
3. **Copy:** plain and short. No lore paragraphs on menus, no flavour eyebrows, nothing try-hard. In-battle labels ("falls", "lost to the abyss", "The sump rises") stay. Names are one evocative word plus, where needed, one plain word. Australian/Canadian spelling. No Gears or Warhammer names.
4. **Art:** pixel art on the world's own grid (1 art pixel = the game's kit density; see `docs/ART-READABILITY.md`). Strong heavy lines, 5 to 7 flat tones, no dapple, no noise, no dithering used as light. Benchmarks: the original K08 cathedral and the S01 fallen head. Colour comes from light. Not too pink: deep magenta, plenty of cyan, more gloom. Tight bloom. Lamps don't strobe.
5. **It must always be clear what's wall, what's background and what you can stand on.**
6. **The sim is deterministic.** Inside the sim `Math.random` is already the seeded generator; draw code uses `RR()` or its own hash and never writes sim state. No `Math.sin/cos/pow` in new sim code where it steers an outcome if a table or plain arithmetic will do. New sim state must be plain JSON and listed in `SKEYS` (or live on objects already in the snapshot).
7. **Phones matter.** Jarred plays portrait on a phone and on a big PC monitor. No per-frame gradients, `shadowBlur`, `filter` or full-size canvas allocation in new draw code: bake to a canvas once, then `drawImage`. Anything new must cost well under 1 ms a frame on a desktop.
8. ES as the file already uses. No libraries, no network, no new files at runtime: everything ships inside `index.html`.

## How the build works

`index.html` is still the source of truth for the old code. New code lives in `src/v2/` and `python3 tools/v2.py` packs it into marked blocks in `index.html` (`// BEGIN V2:<name>`), all inside the game's closure, so modules can call any engine function directly.

- **Own your module.** Put your code in `src/v2/<name>.js` (`.css`, `.html`). Touch the engine only with small, one-line hooks, each guarded so the engine still runs if your module is empty.
- Function declarations are hoisted across the whole closure; `const`/`let` are not, so hooks that can run during page load must only call functions.
- Never commit `debug/index.html` from a module branch. The integrator rebuilds it.

**Harness:** `tools/test/gs.py`.

```python
import sys; sys.path.insert(0,'tools/test')
from gs import G
with G(game='index.html') as g:            # G(390,844,phone=True) for a phone
    g.frames(3)                            # run rAF frames by hand (this also steps the sim)
    g.ev("Object.assign(GT_DEV,{tpl:'bridge',seed:41000});gtStartTest('exec',1)")   # any code, inside the closure
    g.ev("(()=>{let i=0;while(S.phase!=='aim'&&i++<900)simStep([0,0,0,0,[]])})()")
    g.frames(30); g.shot('/tmp/x.png')
    print(g.err)                           # page errors
```

A rendered frame costs about a second here (software GL), and several people share two cores, so step the sim with `simStep` and only render the frames you'll look at. **Look at your own screenshots** (Read the PNG) at play zoom and at `S.zoom=.6`, desktop and phone, before you call anything done.

**Tests:** `python3 tools/test/ascent.py` (desktop and portrait regression), `python3 tools/test/dsim.py`, `dsimart.py` (determinism).

## The modules

| Module | What |
|---|---|
| `core` | Shared palette, pixel helpers, the V2 state object, hook points |
| `rose` | Feats, the Rose, Amen, Miracles, their sound |
| `nave` | The Nave interior level, breakable stained glass, chandeliers |
| `risen` | Full-colour enemies, the Pavise and the Thurifer, arrivals |
| `front` | Title scene, interface skin, HUD frames, cards, arsenal, end screens |
| `run` | Relics, Deeds, the Reliquary, run flow and summary |
| `foes` | The Reliquary's Enemies tab |
| `punch` | The arsenal's punched-metal pictures |
| `light` | Sky moods, moon, shafts, weather, the grade |
| `mono` | The black-and-white look, on by default ([`GRAYSCALE.md`](GRAYSCALE.md)) |
| `colossus` | The statue battlefields and the big stone pieces |
| `land` | The plans for the three rock maps |
| `curse` | Cursed crates: the catalogue (`CU`), every number (`CUW`), the sigil and its cards. `#curse` curses every crate and lists them all in the pause menu; `#curse=<id>` picks one (never online) |
| `citadel` | The Spire on the title |
| `flow` | The walk into a climb: squads, traits, unlocks, the screens between floors |
| `vows` | The Oaths of the Glass and the Gunner (the other nine are in `GT_OATHS`) |
| `glazier`, `window`, `tale` | The Glazier's bench, the Great Window, and the lines when you first meet him |
| `panes` | The fourteen Panes and White Panes |
| `rooms`, `roomart` | Blood Altar, Clone Vat, Confessional, and the lit pixel art for rooms and doors |
| `halls`, `sheets` | The rooms, full screen: what moves in them and how they're laid out. `sheets` is written by `tools/rooms/build.py` |
| `smith` | The Gunsmith: what he says, and the wall of weapons (the Reliquary's Weapons tab). What he sells is in `rooms` |
| `way` | The way up: one window you touch |
| `omens` | Curses a road can carry for a whole floor |
| `rivals` | Floors against another squad |
| `mosaic`, `prior`, `trades` | The Mosaic and Tessera; the Prior's walls; the Delver, Penitent and Chorister |
| `arms`, `grip`, `wheel` | Weapons in hand, where shots leave the barrel, the touch weapon wheel |
| `fx`, `volt` | Pixel effects; lightning |
| `ground`, `dress` | The stone, set dressing, the wind dial and the pointer |
| `lite` | The painted sky for phones and weak machines |
| `voice` | What the squad says |

### Shared palette (`V2.C`)
Ink `#07090f`, iron `#1b202b`, iron light `#3a4252`, bone `#e6e4de`, ash `#9aa0ab`, gold leaf `#e2b04a`; glass: ruby `#e0274f`, magenta `#ff2e88`, cobalt `#2f5bff`, cyan `#3ff3ff`, amber `#ffb21e`, viridian `#21c78a`, violet `#8b5cff`, opal `#e8f4ff`.

### Type
Display: **Jacquard 24** (OFL, bundled), a blackletter drawn on a pixel grid. Titles, names, feats, big numerals, never under 22 px, ideally at 24, 48, 72, 96. Everything you read: **Chakra Petch**, already in the game. Nothing else.

## The Rose: rules and numbers (`src/v2/rose.js`)

Works in every mode with turns: Skirmish, Pass and play, Online, the Ascent. Each squad has its own window. In the Ascent only your squad has one, and it carries from floor to floor. Off in the Deluge and Training Grounds.

**What lights a pane.** Any kill, 1. Thirty damage in one turn, 1. Then the named Feats:

| Feat | How | Panes | A turn |
|---|---|---|---|
| Baptised | They drown | 1 | 3 |
| Two at once / Three at once / Clear the pews | Second, third, fourth kill of the turn | 3 / 2 / 3 | 1 each |
| Straight down | Kill with a shell you fired, landing within about 15 degrees of plumb (29 Dec, replaced Over the wall) | 1 | 1 |
| Paid back | Kill someone who has killed one of yours | 2 | 2 |
| Long shot | A hit from 620 px or more | 1 | 1 |
| Bowled over | Throw one enemy into another who's still on their feet, and knock them off it (29 Dec, replaced Slammed) | 1 | 2 |
| Sent flying | Thrown 300 px or more | 1 | 1 |
| Up close | A melee kill | 1 | 2 |
| Overkill | 35 more damage than they had left | 1 | 1 |
| Hang time | A kill with a shell you fired that's been up 2.5 seconds | 1 | 1 |
| Last one standing (bonus, white) | A kill with your last trooper | 1 | 3 |
| Amen | A consecrated shell that hits | 1 | 1 |
| Bring it down, Shieldbreaker, Chain reaction | Chandelier, Pavise's shield, a censer that takes a friend | 2, 1, 1 | 1, 2, 3 |
| Fratricide | Kill one of your own | -2 | 3 |

**Two Feats a colour, one person a Feat** (28 Dec, Jarred: "a window for every deed, and then we have a really nice closed loop"). Do the deed and the Glazier can draw them; either Feat of the colour relights their Pane.

| Colour | Three times | Once |
|---|---|---|
| Red | Up close: the Butcher | Paid back: the Red Hand |
| Orange | Two at once: the Banner Bearer | Three at once: the Unrelenting |
| Blue | Long shot: the Ghost; Uphill: the Steeplejack | |
| Green | Straight down: the Mason | Shieldbreaker: the Escape Artist |
| Pale blue | Baptised: the Diver | Clear the pews: the Ferryman |
| Pink | Overkill: the Glutton | Chain reaction: the Martyr |
| Purple | Bowled over: the Anchor | Sent flying: **nobody yet** |
| Gold | Amen: the Saint | Hang time: **nobody yet** |

Three bonus Feats belong to nobody and pay white, because not every floor gives you the chance: Bring it down (a chandelier), Shieldbreaker (a Pavise's door) and Last one standing. White fills the Rose but recharges no Pane. Chain reaction counts braziers, Thurifers and Wrath crates (30 Dec).

**Anchor and Banner Bearer** (29 Dec). The banner holds everyone near its bearer, never the bearer. The Anchor holds only themselves, and any Risen thrown into them is Bowled over.

**Amen (`RW.amen`).** Press fire from 0.06 s before to 0.12 s after the top of the arc. It lights a pane if the shell hits, and does nothing else. One try a shell; missing costs nothing.

**Consecrate (`RW.cons`).** Break four panes before you fire and the turn hits 25% harder.

**Past twelve.** Nothing waits behind the window. In the Ascent a pane with no room breaks on the rim and goes in the purse, and so does everything still hanging when a floor's won (`src/v2/purse.js`).

**In the game:** Pause, then *What lights the Glass*. It's written from `FEATS` and `RW`, so it always matches (`glassList`).

**Miracles.** Twelve panes. Press R, tap the window, or pick it from the arsenal. It takes your turn. Damage and drownings from a Miracle light nothing.

| Faction | Miracle | What it does | Constants |
|---|---|---|---|
| Ash Legion | **Pillar of Fire** | A beam from the sky you walk left and right for 3.4 s. About 70 damage a second, digs as it goes | `PILLAR` |
| Neon Choir | **Chorus** | Every trooper left fires on one spot through anything: 15 along each line, then a blast that grows with the squad | `CHORUS` |
| The Hollow | **The Maw** | Drags in everyone within 170 px, yours too, then opens a shaft to the sump. The ground won't open under the Prior or the Bellwarden | `MAW` |
| Halo Guard | **Resurrection** | Your last fallen rises on 80 (never the drowned), the squad heals 40, anyone close is thrown back | `RISE` |

A Miracle takes at most 75 off the Prior and 90 off the Bellwarden (`RW.named`).

Machine against machine, 5 a side, 10 battles: about one Miracle a side per battle, usually after turn 7.

**The camera** now pulls back to hold a shell and its landing in one frame, then closes in as it falls (`shotFit`).

## The Risen: rules and numbers (`src/v2/risen.js`)

The Ascent's enemies, drawn solid and lit like the squad. Training Grounds keeps the red hologram (there they're simulated). Everything is in `RISEN`; HP and weights go to `GT_FOES`, who turns up to `GT_FIGHTS`.

| | HP | In the rush | How to beat it |
|---|---|---|---|
| **Peon** | 40 | Runs, claws for 12 | Anything |
| **Acolyte** | 70 | The gunner | First |
| **Pavise** | 60 | Slow, with up to two Peons kept behind the door until they're 62 px from you. Shoves for 10 and throws you hard sideways | The door stops every shot from the front and 60% of a blast (`front`, `brace`). Over the top, from behind, thrown, floored, Staggered or climbing, it covers nothing. Three hits of 22 or more break it, so a Lancet slug counts (`hard`, `hits`); one volley cracks it once at most. Piercing goes through |
| **Thurifer** | 30 | Fastest | The censer bursts when they die or reach you: 28 damage, 34 px, half the usual shove, four fires. One burst a body, six a turn at most (`cap`). Water puts it out |
| **Pontifex** | 45 | Runs, and throws a girder across a gap or up a face once a rush | It's an ordinary girder: walk it, or shoot it out from under them |
| **Prior** | 150 | Gunner | Kill to end the Hunt. Body widened to match the drawing |

- **Reaching you.** The rush runs longer (`GT_RUSH.seconds` 1.75), they climb and leap, Peons fight anyone in the way, and one with no route for three rushes sinks and comes up somewhere that has one (`RZSINK`).
- **Facing.** A Pavise turns to your nearest trooper as the enemy phase starts and never in your turn, so getting behind one is a plan.
- **Who turns up.** Floor 1: three Peons and an Acolyte, then a Thurifer and a Peon. Floor 2 brings the Pavise. HP a floor is within about 10% of 1.0 (sums beside the tables in the module).
- **The Rose.** `shieldbreak` when a door goes; `censer` when a burst catches at least one of its own.
- **Arrivals** keep `GT_IN`'s timing. The hauling-up runs on for about half a second after they're solid (`RZRISE`). Looks only: nothing is carved.
- **Tags.** Rank and file show a sign and HP in tens. The Prior, the Bellwarden and your squad keep their names.

**How they're drawn.** Each pose is painted in code on the art grid (`RZA`), once, and kept: 5 to 7 flat tones, an ink outline, inner seams. The outline's left and right edges are kept as masks, so whatever light is near catches the edge pixels themselves. `RZDIM` sets how dark they start. Bright, saturated pixels (`emb`) burn in the lit renderer.

Test: `python3 tools/test/risen.py`.

## The run (`src/v2/run.js`)

- **Before the climb (`src/v2/flow.js`):** choose a squad, take an Oath, go. Escape or Back steps out. Each squad has one trait in the Ascent only (`TRAITS`); three are locked behind a feat (`FACLOCK`).
- **Relics:** a fifth reward, three a run at most. Three are known from the start; seventeen in all. **Deeds** put the rest in the pool for good, and the Reliquary on the title shows what each one takes. Numbers in `RELW`.
- **A brilliant turn pays:** the first turn on each floor that lights five panes drops a Forge crate beside you (this is Feats paying Forge).
- **Kneeling** brings a trooper back on 35, not 20 (roadmap item 7).

The words and numbers are in `RELICS` and `RELW`; the Reliquary shows them all.

**Enemies tab.** To add an enemy, add a line to `FOES` in `foes.js` once it exists in `GT_FOES`: half a sentence on what it is, what it does, how to beat it. Health, damage and floors are read from the game. What's been met and how many have been downed live in the browser with the run record.

**Floor cards** say what to do on the floor and nothing else (Jarred, 24 Dec). One line, in `how` on each fight in `GT_FIGHTS`.

Options for more are in the Reliquary sheet linked from `LOG.md`.

## Voices (`src/v2/voice.js`)

The squad talks, rarely: a fall, a miss, a near thing. Draw-only, at least 9 seconds apart, most chances passed up. `LINES` holds 49 anyone can say and `FLINES` 35 for each squad (189 in all). Three times in four a trooper picks one of their squad's own. `VOICE.odds` sets how often. The bubble sits over the speaker's head and moves with them.

## Effects (`src/v2/fx.js`)

Fire, smoke, blasts, shock rings and muzzle flashes are flat-toned pixel sprites baked while the title is up. The sim's particles are the same ones; only how they're drawn changed.

## The Nave (`src/v2/nave.js`)
A whole battle inside a drowned cathedral. One generator lays out the bones (altar at one end, mirrored half the time), the glass and the stone are drawn in code.
- **When:** about 15% of ordinary battles by their own seed (`NVC.chance`), and wherever the Ascent asks for it. `#nave` in the address forces it on this device only, so never use it online.
- **Holes:** two whole bays are already broken through, plus thin gaps in the roof, never over a starting spot.
- **Glass:** every window is made of real panes, drawn on the pixel grid. A blast knocks out the ones it reaches and moonlight comes in through the gap. Drawing only; it doesn't change the battle.
- **Chandeliers:** cut the chain and it lands for 42 damage in a 32 px reach, and spills three fires (`NVC.drop`).
- **State:** `S.nave` travels in the snapshot; the rest is rebuilt from the seed.
- **Camera:** sits high to keep the windows in view, except on an upright phone, where that put the squad under the thumb controls.

## The Colossus (`src/v2/colossus.js`, `statuedata.js`)
A drowned statue as the whole battlefield. Two so far: the Lantern Saint (1500 × 1260) and the Sleeper (1700 × 1080). Mirrored half the time.
- **When:** about 10% of skirmishes on Any (`COLK.chance`), the map picker, and Hunt or Tide floors in the Ascent. Odds on Any, measured over 20,000 seeds: open ground 57%, Nave 15%, Colossus 10%, Bridge 9%, Climb 9%.
- **`COLS`** lists each statue's staples, decks, posts, candles and lights, in world px from its middle and up from the water. A staple with `'L'`, `'R'` or `'C'` finds the nearest edge by itself and is dropped if there isn't one.
- **The lantern** is a Nave chandelier with `lamp:1`, so its fall, damage and snapshot are the same code.
- **Set pieces (`COLP`):** hand, queen, bell and organ on ordinary maps. `#noset` hides them on this device.
- **Look at one:** `#colossus` forces it on this device, so never use it online.
- **To change a statue:** edit the shape in `tools/colossus/sculpt.c` or the rooms and cracks in `statues.py`, then `python3 tools/colossus/bake.py saint` and `python3 tools/v2.py`. How it's drawn is `cut.py`: form first (one strong light, on the key art's ramp), then stone (ragged tone edges, folds, cracked plates, pits); never a smooth blend (needs `numba`). In the game a statue's lit side also takes a share of the moonlight (`COLHERO`). Per statue in `statues.py`: `face`, `cell`, `block` set how big the planes are, `turn` and `drape` how closely they follow the form, `metal` the bands on iron. With no names it bakes all six; do that first on a new machine.

## The arsenal's pictures (`src/v2/punch.js`)
Every weapon is a 32 × 22 picture in rows of text: `#` stamped metal, `o` punched and lit, `-` a groove, `.` plate. The rule: the weapon is stamped, what it does is punched. Edit the rows to change one; add a key with the weapon's id for a new one. `--pua`, `--pub` and `--puc` are the size of one art pixel in the three places it's shown, always a whole number of screen pixels. `PUNCH.on=false` or `#guns` goes back.

## Rock maps (`src/v2/land.js`)
Three plans replace the old spires, islands and canyon: the Crag, the Stacks and the Gorge. `landPlan` places the landmark first, then ground, towers, spans and water round it; spans always get piers. `LAND.on=false` goes back, `#oldland` does it on this device.

## Light, sky and weather (`src/v2/light.js`)
Every battle rolls one of six moods from its seed: Vesper, Storm, Ashfall, Choirlight, Bloodmoon, Above the cloud. A mood sets the sky, moon, haze, weather, the direction and colour of the moonlight, the water and the final grade. Drawing only.
- `#mood=storm` or `V2.mood='storm'` forces one. All the colours are in `V2_MOODS`.
- Steps itself down on a machine that can't keep up (first the shafts, then half-rate sky and thinner weather). `V2.quality` pins it.

## The front door and interface (`src/v2/front.js`, `front.css`)
- **Title:** the cathedral, with a grave for squads you've lost. Arrow keys or W/S, Enter, Escape closes a panel.
- **Skin:** iron frames, gold for the one main action on a screen, blackletter only for names and titles (43 or 86 px, where its pixels are square). The blackletter Q reads as a V, so no label starts with one.
- **HUD:** squads are lancets that empty from the top. On short screens the end screen keeps its buttons on show.

## Phones and weak machines (`src/v2/lite.js`)
A phone gets a painted sky, water and mist drawn on the 2D canvas instead of the lit renderer's layers. If WebGL2 or the shader fails, the whole game drops to it and the pause menu says why. `#lite` and `#full` force one or the other on this device.

The sky itself is live: the same sky shader as desktop at a third of the size, redrawn about eight times a second and laid under the painted city (`litePassLive`). `liteCheck` compares it with the painted sky once a session, and the phone keeps the still picture if they don't match, the shader won't build or quality has dropped to 4. `LIT.skyWhy` says `live` or why not; `#still` forces the picture.

## Weapons in hand (`src/v2/arms.js`, `grip.js`, `wheel.js`)
Everything held has a hand on it, and shots leave the barrel you can see. `arms.js` also holds the Guillotine (a Mortar mod: `GUIL`, and `guillo` in `GT_MODS`), the aiming line, the turning frame and the deaths. `WHEEL` tunes the weapon wheel; the clock and your feet stop while it's open. Every squad's turn starts with at least one Plasma Cutter (`CUTMIN`), so a start in a hole is never a trap.

## Ground, set dressing and the pointer (`ground.js`, `dress.js`)
- **Ground is brick for now** (Jarred, 24 Dec), with uneven map ends. The kit's own rock is there but still rough: `#rock` in the address shows it, `ROCKS=true` in `ground.js` brings it back. It's only paint. The uneven ends (`groundEdge`) do change collision.
- **Placing anything in the sky:** call `skyPut` first, so it sits on the skyline's plane and zooms from the middle of the view.
- `dress.js` draws birds, barges, candles, ripples, the wind dial, the cursor and the Deluge's furniture.

## Lettering
`grimspire-gothic` is the blackletter, set in one place. `#type-b` tries the second cut, `#type-old` the previous Jacquard. All are open licence (`src/v2/fonts/OFL.txt`).

## What has and hasn't been checked (24 Dec)
- Machine-played only: `ascent.py`, `risen.py`, `v2det.py`, `netplay.py` and the art tests pass; `autorun.py` compares bot win rates. **Nobody has played this round by hand**, and frame rate hasn't been measured on a real phone.
- `lit-height.cjs` fails, and did before 2.0.
