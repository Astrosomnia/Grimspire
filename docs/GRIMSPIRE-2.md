# Grimspire 2.0: the Glass

*22 Dec 2026. Jarred's brief to Claude ("The Visionary"): tear it down and build it back better; nothing is off the table; it should look and feel different, for all the best reasons. Branch `claude/grimspire-2`. `main` is untouched.*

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
| A great shot | Damage number | A named **Feat**, a shard of glass flies from the body to your window, a bell note, the choir gains a voice |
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
| `light` | Sky moods, moon, shafts, weather, the grade |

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
| Two at once / Three at once / Clear the pews | Second, third, fourth kill of the turn | 2 / 2 / 3 | 1 each |
| Off the wall | A grenade that bounced off a wall first | 2 | 1 |
| Paid back | Kill someone who has killed one of yours | 2 | 2 |
| Long shot | A hit from 620 px or more | 1 | 1 |
| Slammed | Thrown into stone at 360 px/s or more | 1 | 2 |
| Sent flying | Thrown 300 px or more | 1 | 1 |
| Up close | A melee kill | 1 | 2 |
| Overkill | 35 more damage than they had left | 1 | 1 |
| Last one standing | A kill with your last trooper | 1 | 3 |
| Amen | A consecrated shell that hits | 1 | 1 |
| Bring it down, Shieldbreaker, Chain reaction | Chandelier, Pavise's shield, a censer that takes a friend | 2, 1, 1 | 1, 2, 3 |
| Fratricide | Kill one of your own | -2 | 1 |

**Amen (`RW.amen`).** Press fire within 0.09 s of the top of the arc. +15% damage, +12% radius, and a pane if it hits. One try a shell; missing costs nothing. It rewards high arcs, which is the point. The machine never does it. On touch the FIRE button reads AMEN while the shell climbs; on a keyboard the key shows by the ring until you've landed three.

**Miracles.** Twelve panes. Press R, tap the window, or pick it from the arsenal. It takes your turn. Damage and drownings from a Miracle light nothing.

| Faction | Miracle | What it does | Constants |
|---|---|---|---|
| Ash Legion | **Pillar of Fire** | A beam from the sky you walk left and right for 3.4 s. About 70 damage a second, digs as it goes | `PILLAR` |
| Neon Choir | **Chorus** | Every trooper left fires on one spot through anything: 15 along each line, then a blast that grows with the squad | `CHORUS` |
| The Hollow | **The Maw** | Drags in everyone within 240 px, yours too, then opens a shaft to the sump | `MAW` |
| Halo Guard | **Resurrection** | Your last fallen rises on 60, the squad heals 30, anyone close is thrown back | `RISE` |

Machine against machine, 5 a side, 10 battles: about one Miracle a side per battle, usually after turn 7.

**The camera** now pulls back to hold a shell and its landing in one frame, then closes in as it falls (`shotFit`).

## The run (`src/v2/run.js`)

- **Relics:** a fifth reward, three a run at most. Three are known from the start; ten in all. **Deeds** put the rest in the pool for good, and the Reliquary on the title shows what each one takes. Numbers in `RELW`.
- **A brilliant turn pays:** the first turn on each floor that lights five panes drops a Forge crate beside you (this is Feats paying Forge).
- **Kneeling** brings a trooper back on 35, not 20 (roadmap item 7).

| Relic | Does | Deed |
|---|---|---|
| First Blood | First hit each floor doubles | Known |
| Tithe Box | A crate lights two panes and heals 15 | Known |
| Grave Lantern | Kneel brings them back on 60 | Known |
| Drowned Bell | A drowning staggers every Risen within 300 px | Drown five in one run |
| Iron Psalter | Amen's window 1.75 times wider, one more pane | Four Amens in one run |
| Broken Halo | Floors start with four panes lit | Break the window twice in one run |
| Sump Charter | Your first drowning each floor crawls out on 15 | Lose a trooper to the water |
| Martyr's Nail | +25% damage for each of yours who has fallen (up to three) | Clear a floor with one standing |
| Censer Chain | Your shells and charges leave fire | Three kills in one turn |
| Shard of the Rose | Breaking the window doesn't end your turn | Bring down the Bellwarden |

## Voices (`src/v2/voice.js`)

The squad talks, rarely: a fall, a miss, a near thing. Draw-only, at least 9 seconds apart, most chances passed up. All the lines are in `LINES`; `VOICE.odds` sets how often.

## Effects (`src/v2/fx.js`)

Fire, smoke, blasts, shock rings and muzzle flashes are flat-toned pixel sprites baked while the title is up. The sim's particles are the same ones; only how they're drawn changed.
