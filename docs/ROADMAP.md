# Grimspire roadmap

What's live, what's next, what's waiting. Rewritten 30 Dec 2026. How we work is in [`HANDOVER.md`](HANDOVER.md), the long view in [`VISION.md`](VISION.md), and the detail of every change in [`LOG.md`](LOG.md).

**Keeping it honest:** when something ships, move it to Done in one line. When Jarred drops something, delete it. The old roadmap, with its full Done list, is in [`archive/ROADMAP-to-2026-12-30.md`](archive/ROADMAP-to-2026-12-30.md).

## Where we are
- **Live:** 2.0 and most of what was planned as 2.1 to 2.5 (GV 254). A five-floor climb with the Rose, the Risen, Panes and the Glazier, rooms (the Gunsmith and the Bell Rope newest), the Collection, three strangers, omens, Rivals, the Mosaic, and the 30 Dec balance pass.
- **On the test branch** (`claude/minefield`): the Minefield, an experiment.
- **Next for the rooms:** the other nine from ChatGPT's redraws, put through `glzPic` like the Glazier.

## Now
1. **The strangers' lines are Claude's,** and Jarred's happy to keep them for now (30 Dec). ChatGPT had a go; he wasn't sure about where they ended up.
2. **Play it by hand.** GV 240 to 254 has mostly been played by machines, and not on a real phone.

## Next
- **More strangers,** from Jarred's drafts. Not all the same kind: some meet, some ask, some trade, and one is a fork in the road.
- **Peons need new rules.** The Delver took their old ones. Jarred: still "the weakest average guys ... aides to the church". The Collection gives them a job.
- **The rest of the Gunsmith** (Jarred, 1 Jan): weapons he makes out of the Risen, a test out the back when one's finished, and named trials on the range.
- **More Risen:** the Font, Anchorite, Ringer and Pallbearers are next on Jarred's list.
- **Two more fights:** the Procession (stop the Risen carrying something across the map), and another go at Vigil once it's clear how it works.
- **Minefield (Jarred's idea, 30 Dec, still a seed):** dread, not a brawl. "Just a mass minefield and you have to figure out how to get across. ... Maybe you just need one guy to get to the other side." Not sold on following in footsteps, so that's dropped. His open question: how do you stop people shooting everything at the start? Claude's suggestions, not agreed: the field is a thin crust over the sump, so every blast takes away ground you need; and Risen asleep in it, woken by noise, which he's interested in.
- **Two portraits short:** Sent flying (purple) and Hang time (gold) have nobody yet. The brief's written and the Great Window has room.

## Version plan
A general order Jarred is happy with (26 Dec), not a promise. Each step still needs its own go.

| Version | What | Where it stands |
|---|---|---|
| 2.0 | The Glass: the Rose, the Risen, new interface, grey world | Live |
| 2.1 | Panes | Live |
| 2.2 | New enemies and a miniboss | Live: Mosaic, Tessera, Delver, Penitent, Chorister |
| 2.3 | The Glazier, the window map | Live, as a menu |
| 2.4 | Other rooms between floors | Live: Blood Altar, Clone Vat, Confessional, the Gunsmith (was the Armoury), Bell Rope |
| 2.5 | The Ark as a level you walk around | Not started |
| 2.6 | A longer climb, six to eight floors | Not started |
| 3.0 | The top of the spire | Not started |

## Needs a call from Jarred
- **Found weapons fall behind** as your starters pick up mods. Suggested: they gain damage by floor. (28 Dec)
- **One shot, several Feats:** let them stack or cap them? Claude's view: let them stack. (29 Dec)
- **Harder the more you climb:** each win adds one new enemy to the floors, so the first climb stays gentle. Suggested, not agreed. (24 Dec)
- **Jumping out of the water** barely lifts you, though the code means a proper hop. One line to fix, but it makes crossing water faster and safer. (25 Dec)
- **Omens that bend gravity or throws:** left out until he says. (27 Dec)
- **Rock ground** is off and the brick is back. Polish its edges and try again, or drop it? (24 Dec)

## Known problems
- **Don't release from the Forge until it's synced.** Its latest save (16 Nov) is missing the relic weapons (W22 to W26, P01 to P05), so a release would take them out of the live game.
- `curse.py`'s Moonfall check fails, and one Penitent leap check in `trades.py` fails now and then. Both did on GV 237. `lit-height.cjs` has failed since before 2.0.
- The Guillotine and Kneel aren't on the Balance Sheet.
- The machine never uses the Guillotine, and can't play the Deluge.

## Later
**The climb**
- Meet the Glazier after your first failed climb, back on the Ark, not after floor 1. Fine as it is for now.
- Rooms you act in, not cards over a picture. The Blood Altar first.
- A map as alive as Monster Train's. Concept art first.
- The Ossuary (one Relic for one of three others), and fogged glass that hides which fight you're walking into.
- Second traits and faction weapons ([`ASCENT-FACTIONS.md`](ASCENT-FACTIONS.md)). Best climb per squad, in the Ascent's own menu.
- Drills, more Frag and Lancet mods, more Doctrines, more templates ([`ASCENT.md`](ASCENT.md)).

**Everywhere else**
- Troopers redrawn to match the newer art. An Ash Legion test was made on 28 Dec and parked: no helmet spikes, much shorter armour plates.
- Sound: hear the mix across a whole turn, and duck the music under big effects.
- The Sentinel (sentry gun) is switched off until it's redesigned.
- The machine: use the Teleporter, and pick better moments for heavy weapons.
- Skirmish with three and four squads: squad size, map size and turn length.
- **A map Jarred loves (30 Dec):** "a wonderful example of a fun Wormslike map. It's tight, interesting and layered. As a multiplayer map that's great." By its shape it's the Stacks (`islands` in `src/v2/land.js`) at the narrowest width (1000 px): three rocks close together, a big one in the middle with a hall through it and a fort on top, a tower on each side, one gap bridged and one open. By the odds in the code Skirmish gets that about 1 time in 30 (layout 1 in 5.75, width 1 in 5). Claude's idea, not agreed: make it turn up more for two squads.
- An intro cinematic in layered stills. Jarred is writing the treatment first.

## Parked
| What | Where | Why |
|---|---|---|
| **Building lab:** generated buildings from drawn parts | `experiments/building-lab.html`, [`BUILDING-SYSTEM.md`](BUILDING-SYSTEM.md), [`FLOODGATE.md`](FLOODGATE.md) | Last touched mid December. Furnished rooms were the next test |
| **Horde mode** | branch `horde` | Playable, needs tuning. The climb took over |
| **Three.js rebuild** (ChatGPT) | branch `codex/threejs-rebuild` | A working duel, 15 Dec |
| **Last Light** multiplayer (ChatGPT) | branch `codex/last-light-multiplayer`, PR 14 | Playtest build, 14 Dec |
| **Set piece batches** K18 to K27 and landmark levels | [`SET-PIECES.md`](SET-PIECES.md) | Proposals. The Colossus covers some of the second batch |
| **Glass and iron interface** | `experiments/ui-glass/` | Jarred likes it, revisit later |
| **The collapse sandbox** | `experiments/collapse.html` | Its own game one day |
| **The Last Dynasty** | [Backlog, old roadmap](archive/ROADMAP-to-2026-12-30.md#backlog) | Egyptian-flavoured faction, "DLC" |

## The move to an engine
Find the fun here first, then rebuild: the rules, numbers and feel carry over, the code doesn't. Unity is the current lean (18 Nov), over Unreal and Godot. The first step is one room with destructible 2.5D terrain, one lit squad and one weapon. Not started.

## Guardrails
- Multiplayer stands on its own and is never locked behind the climb.
- Walking, jumping, aiming and charging are the same in every mode.
- Don't change a rule the game has been teaching without telling the player.
- The rest are in [`GRIMSPIRE-2.md`](GRIMSPIRE-2.md#hard-rules-from-a-year-of-jarreds-calls-dont-relitigate).

## Done
One line each, newest first. Detail is in the log.

- 1 Jan: the Reliquary's Weapons tab scrolls to the last gun.
- 1 Jan, GV 259: the view pushes in on your trooper at the start of your turn, the turn arrow is half as big again, and the Grapnel only grabs where you'd end up standing.
- 1 Jan, GV 258: Oaths are only a rule. No starting mods but Pyre's, Ruin digs deeper, and a Forge crate waits on floor one.
- 1 Jan: the Gunsmith, in what was the Armoury, and a wall of the weapons you've found.
- 1 Jan: nobody, CPU included, gets wedged between the fingers of the stone hand.
- 1 Jan: a kill by water or fire goes to whoever caused it, on any turn; Baptised is for deep water only.
- 1 Jan: the Glazier cut out from his room, so only he moves.
- 31 Dec: light moving through the Great Window and an opened window, and the two orange windows matched.
- 31 Dec: the Glazier's ten paintings in the rooms' pixels, lit and moving.
- 31 Dec: rooms that end in black, the Maskmaker, Borrower and Priest redrawn and moving, and the Glazier's "home" picture in code.
- **30 Dec, GV 250:** the strangers have stories, sixteen meetings, a fork, and things to ask them.
- **30 Dec, GV 248:** every earned pane comes home: a 12-pane Rose, overflow and the last of the glass pay, the purse on chains, new prices.
- **31 Dec, GV 251 to 254:** one window for the climb map, the Votive and Candle End, Hang time, Panes you can read, CURSED FLOOR, a Pontifex with a plan, real Rivals, an even Tide, a hook that bites on the way back, new voices for the Choir and the Hollow.
- **30 Dec, GV 247:** Delvers at 45, a tumble can't finish an unhurt one, the orange crack back for arrivals.
- **30 Dec, GV 246:** the Armoury, the Bell Rope, the Collection, three strangers, maps mended.
- **30 Dec, GV 240 to 243:** the balance pass. Kill credit, harder Relics, the Oath of the Bore, Close shave, Subvert once a floor, the Bellwarden's second half.
- **29 Dec, GV 237:** omens, the Mosaic and Tessera, the masked Risen, lit rooms and doors, one deed per person, the way up as one window.
- **27 Dec, GV 220 to 226:** five floors, all fourteen portraits, White Panes, Rivals, the first rooms, two Oaths, Save and Continue, invite links, a much smaller download.
- **26 Dec, GV 215 to 219:** Panes, the Glazier, the Great Window, "break it to keep it".
- **25 Dec, GV 207 to 211:** cursed crates, the Rose says why, a little neon and warmth back in the grey.
- **24 Dec, GV 205:** Grimspire 2.0 and the Ascent on `main`. The Rose, the Risen, Relics, the Nave, the Colossus, new rock maps, the grey look.
- **17 to 22 Dec:** the relic armoury, Training Grounds, trooper reactions, Rapture, the arsenal grid and weapon wheel, the drowned-city skyline.
- **November:** the lit look, height maps, sewers and moving water, shores, the hosted Forge, the drowned-district kit, a machine that plans ahead, 14 field reports.
- **28 to 31 October:** the first build, four factions, online play, the original arsenal.
