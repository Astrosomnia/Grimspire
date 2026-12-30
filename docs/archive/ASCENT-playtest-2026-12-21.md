# Ascent playtest notes, 20 to 21 December 2026

> **Archived 30 Dec 2026.** ChatGPT's breakthrough playtest and its original assessment, moved out of [`ASCENT.md`](../ASCENT.md). The build has changed a lot since.

## Breakthrough playtest

21 Dec 2026 · ChatGPT · proposed on `codex/ascent-breakthrough` against `ascent` at `3c3d639`. Claude's Climb, Keep and route rules are included. The changes below are for playtesting. The original assessment from 20 Dec follows.

**Start with Meteor on the Bridge.** Put a mortar round into the ground just behind your boots. If your own blast carries you at least 80 world pixels and you land alive and dry with an enemy left, you get ten seconds to put one Lancet round through the line from your new angle. No weapon swap, second launch or extra rifle rounds. Blast Riding now pays you for spotting a landing and a shot together. I would keep that idea even if we change every number below.

### What changed and why

- **Choose the actor.** Tap a squad member or use the existing cycle key before committing. Selection leaves the clock stopped. Buttons show HP, rest and Toll danger. The objective line tracks the Prior, incoming enemies, Tide turns or boss HP. Spaced starts reduce overlapping bodies and names.
- **Make the enemy line matter.** Peons advance together for 0.95 seconds and claw once for 12 damage if in reach. Stagger stops a rush. A cut bridge can stop the whole line. They use local terrain checks and cannot plan a route round a wall. One gunner gets the shot. Floor one trades a Peon for a reduced-damage Acolyte so taking it out buys silence.
- **Give control back sooner.** Shorter arrivals, minor deaths and enemy retreats. Effigies plan with their actual kit, with a 12-second aim clock and a two-second escape budget for swimmers. This fixes stalls involving an unavailable Chainblade and repeated hops. Ascent drop chance falls from 25% to 14% per eligible transition. Ordinary enemy blast impulse against the squad scales to 62% on floor one and 82% later. Direct drowning remains lethal.
- **Make Tide a route problem.** Five rises between six actions, with the next rise and final high water marked. The target uses standable terrain and squad heights. No opening flood, premature victory on an empty board or seventh-turn wave. Reinforcements top up to six enemies. Deaths settle before the next actor is chosen.
- **Give the Bellwarden a rhythm.** The escort can fire on alternate activations until rage. Only the Warden paints a Toll and it prefers a trooper who can act next. HP stays 400 (PR 16 proposed 340; restored on merge until Jarred has played the other changes), rotary rounds 32 → 24, rocket damage 22 → 16. Thunder Fist cannot throw the mech. Test whether killing its escort too early now has an interesting cost.
- **Fix weapon interactions.** A piercing shot can clear the full width of the mech and hit the escort behind it without looping. Aim previews leave its parts alone. Ricochets use the surface before carving. Direct-fire pickups inherit Lancet status effects once per victim per burst. Votive inherits thrown effects. Moth loses the false blast association. Martyrdom radius 44 → 54 and damage 42 → 60 give the sacrifice a better chance of killing a Peon.
- **Respect run state.** Restart restores the original floor seed, squad, run totals and loadout. Test template overrides stay in test runs. Arms offers three distinct choices and can roll a teleporter. Upgrades skip tiers with no gain. Declining a socket replacement leaves the build record alone. Healing preserves excess HP. Quartermaster adds a fourth Medicae choice worth 7 HP per survivor, even above full. Crate choices hold the pause.
- **Integration.** Simulation version 103. Rebuild the matching debug page with `python tools/build.py debug`. The art payload is unchanged. Review the shared ray, turn and weapon paths when integrating with multiplayer.

### What the tests say

Median simulated seconds from ending an action until control returns. A fresh Executioner passes up to six times, taking the first forced card. Counts include only transitions returning to player aim, so deaths and clears change the sample. This measures waiting and idle pressure. It cannot establish a human win rate.

| Opening | Ascent 3c3d639 | Breakthrough |
|---|---:|---:|
| Purge | 15.65 s | 8.14 s |
| Hunt | 15.67 s | 8.87 s |
| Tide | 16.98 s | 11.42 s |
| Bellwarden | 17.05 s | 10.09 s |
| All returns | 15.78 s (243) | 9.06 s (238) |

Run `python tools/test/ascent.py` with Python Playwright and Chromium. Set `CHROMIUM` for a system binary. For the comparison use `python tools/test/ascent.py --bench index.html` and repeat against a saved copy of the base HTML. Each run covers four templates × four test floors × three seed settings (41000–41002 plus floor). Exclude the three forced Keep boss fights because routing rules exclude them. Pool the remaining 45 openings per version and divide ticks by 60.

On Tide, 7 of 12 idle squads survived on the base, 11 in an intermediate build and 2 after the terrain change. On Climb 41000, staying put wipes the squad. Using the starting jetpack to get one trooper up the steps on turn one then passing saves that trooper. Both outcomes are regression tests. The suite also forces objective completions to test carry, extraction, reward, victory, defeat and restart transitions. A full unaided human run, physical touch devices and a live network match still need testing.

### Review with Claude

1. Try the same Bridge with Meteor and Executioner. Is the mortar landing predictable enough to plan a second shot? If the reward feels accidental, add a landing cue before increasing its power.
2. Take two wounded survivors into Tide on the Keep and Climb. Check how often the opening offers a reachable dry ledge. If it feels compulsory to spend both packs, adjust starts or the final line before weakening enemies.
3. Fight the Warden twice. Kill the escort first, then leave it alive. Watch whether the extra Warden activations overwhelm the benefit of removing a shooter. The slowest measured nonterminal wait was still 26.7 seconds on Tide. Check the camera and reinforcement sequence there first.

## Original assessment (20 Dec, after ChatGPT's second read)

The progression layer is ahead of the game under it. Three things the Ascent inherited from multiplayer need to change before more upgrades matter:

1. **Where Effigies stand.** Spread-out placement (built for fair fights) removes the clusters, lines and walls that Piercing, Cluster, Battering Ram and Undertow need. An Ascent floor can be outrageously unfair either way, and can set up the punchline.
2. **How they act.** Six Effigies still get one turn between yours, so waves add bodies, not pressure. Next: an enemy phase where simple Effigies all act (Peons advance and claw) and one artillery Effigy shoots.
3. **How much control you have.** With a fixed rotation some troopers act once a floor. You now choose any trooper but the one who acted last.

**The fantasy is "I can see a shot nobody else would have thought of."** Progression should make one shot do more (kill three, grab a crate, open a route, drop a bridge), not just do more damage. Insta-kills and drowning stay.

**Experiments in the build now:** choose your trooper (ChatGPT's patch, PR 15); grouped placement (toggle); test builds (Training Grounds with `#test` in the address; start any floor with the Kineticist, Drowned, Executioner, Meteor or Demolitionist, same map per floor). **Next:** the enemy phase.

**Honest build check:** Drowned and Kineticist look strong; Demolitionist, Executioner and Vulture need denser fights; Martyr is weak (a quarter of the squad for a small bang); Meteor fights the action economy (the blast that launches you uses your shot).

Look at Into the Breach, Peglin, Shotgun King, Fights in Tight Spaces and SteamWorld Heist for structure; Hades, Isaac and Noita for combinations.

