# The Ascent: design

*Started 20 Dec 2026 (Jarred, Claude, ChatGPT). Lives on the `ascent` branch until it merges. Edit freely; log changes in `docs/LOG.md`.*

## The question

Are we building a game where you collect stronger weapons, or one where you keep finding more ridiculous ways to play artillery? The second one. Grimspire's world is already a simulation (gravity, mass, knockback, destructible stone, water, fire, graves, ropes, crates). Every one of those is a direction a build can go.

**The test:** six months from now someone says "what about: anyone who hits a wall hard enough explodes?" and everyone immediately knows how it fits, what it goes with, and where it breaks. That only happens if the game has a small, shared grammar.

## The run

Four floors, turn-based, your squad of four. HP and inventory carry over; the dead stay dead unless someone kneels at their grave.

- **Before floor 1:** take an Oath (it brings its own start). Floor 1 is always a Purge that pays a Doctrine.
- **Each floor opens with a brief** (fight, template, how to win, what it pays) that fades to the line top left.
- **Clearing a floor:** the squad is lifted out by a dropship and the camera rides up with it. Then you **claim the reward that floor's route promised** (1 of 3).
- **Then choose the way up:** two routes, each a fight type on a template, each showing what it pays (Doctrine, Forge (mods), Arms, Rites). Floor 5 (it was 4 until 27 Dec) is always the Bellwarden.

| Fight | Win by |
|---|---|
| **Purge** | Clearing the floor (a late wave of two) |
| **Hunt** | Killing the Prior; two more phase in every second turn while he lives |
| **Tide** | Surviving six of your turns; the sump rises every round and waves keep coming |
| **Deluge** | Getting one trooper out of the top of a flooding tower, in real time. The rest are lives; the drowned return on 15 HP. Crates on the way up (grapnels, girders, jump packs), fallen slabs grow back, and nobody goes in without a grapnel and a cutter, so there's always a way on |
| **Vigil** (on ice, 22 Dec) | Digging in (place the squad, spend 7 points on works), then holding six turns against five waves |
| **The Bellwarden** | Bringing it down (stomps, rotary gun or rocket volley; its toll falls where it marked; shoot off its pods and gun and it leaps and slams); escorts don't need clearing |

In-fight: crates in risky spots (Arms, Medicae, Wrath; Forge only placed on floors 2–3 and in 5% of drops). **Tools never take your turn** (Grapnel, Seraph Pack, Fabricator, Plasma Cutter, Teleporter), in every mode.

**Cursed crates** (25 Dec, live in GV 210): about one crate in six from floor 2 carries a curse, with no tell. One random curse lands on your squad, then the crate pays out as normal. One a floor at most, never the same one twice in a climb. The list and every number: `src/v2/curse.js`.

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

## Rewards and tuning (every number in one place)

21 Dec 2026. Each row names the constant in `index.html` that holds it, so a tweak is one edit. Change a number here and in the code together. **Status column:** Built, or Planned (agreed with Jarred, not built yet).

### Oaths (the run's one opening choice: 1 of 3; `GT_OATHS`, numbers in `GT_OATHW`)

The Oath replaced the starting mod pick (Jarred, 21 Dec: one choice up front, not two). Each brings its own start (`GT_OATH_GIFT`, all Common): Blade +2 Seraph Packs a floor and ×1.5 fuel; Abyss Undertow on the Mortar; Marksman Third Round on the Lancet; Pyre Pyre on the Frag; the Bore (id `breach`) 2 Breachers; the Gunner nothing but 20% more damage; Judgement a random mod; Rabble Shrapnel on the Frag; Ruin Wide Shells on the Mortar; Sanctity Galvanic Shells on the Mortar. One Oath a run; Oaths never appear in later rewards.

| Oath | Does | Numbers (`GT_OATHW`) | Status |
|---|---|---|---|
| Blade | Melee kills (Chainblade, Thunder Fist) drop a Medicae crate and add retreat time. Extra Seraph Packs, more fuel | `blade.jet` +2 packs a floor, `blade.fuel` ×1.5, `blade.retreat` +5 s | Built |
| Abyss | Less damage, throws Effigies harder; each drowned Effigy is an extra Forge pick at floor end | `abyss.dmg` ×0.75, `abyss.knock` ×1.4, `abyss.picks` max 2 | Built |
| Marksman | Lancet on the Prior and the Bellwarden up, blasts on them down | `marksman.rail` ×1.6, `marksman.blast` ×0.8 | Built |
| Pyre | Burning Effigies take more from everything; start with Pyre on the Frag | `pyre.burnK` ×1.4 | Built |
| Bore (was Breach, 30 Dec; the id is still `breach`) | A Mortar shell or Frag that would have caught nobody punches through the stone if one of the Risen is behind it, on its way. Anyone in the blast where it hits and it goes off as normal; start with Breachers | `breach.depth` 96 px, `breach.hole` 9, `breach.keep` .92, `breach.start` 2 (`gtBore`) | Built |
| Judgement | One Effigy a floor is judged with one of your five starters; kill it with that weapon and a Forge crate falls. One judged Effigy a floor (GV 106) | none | Built |
| Rabble | Peons die to any hit; tougher Effigies take less | `rabble.tough` ×0.85 | Built |
| Ruin | Destroy a share of the floor's stone for extra reward choices. Live % on the objective line and in the Arsenal | `ruin.t1` 6% → +1, `ruin.t2` 12% → +2 | Built |
| Sanctity | Your blasts carve less; Lancet and melee up; leave the floor nearly whole for +1 choice | `sanctity.carve` ×0.5 radius, `sanctity.direct` ×1.3, `sanctity.max` 2.5% | Built |

Ruin and Sanctity measure solid pixels against the count when the floor starts (after caves are opened). Machine runs destroyed 2–12% of a floor, most 4–7%; thresholds set from that.

### Statuses (`GT_STATUS`)

| Status | Effect | Applied by | Numbers | Status |
|---|---|---|---|---|
| Frozen | Can't move next turn (shared stagger) | Frost | Frost tiers in `GT_FX.frost` | Built |
| Burning | Damage at the start of each enemy phase | Pyre (Effigies in the flames' radius) | `burn.turns` 3, `burn.dmg` 6 (×1.4 under Pyre Oath) | Built |
| Shocked | Its next activation does nothing; a shocked Peon skips the rush | Galvanic Shells | `shock.arc` 150 px, `shock.arcDmg` 15 × shell damage bonus | Built |

### Mortar mods (`GT_MODS.mortar`)

| Mod | Tiers (Common → Legendary) | Status |
|---|---|---|
| Heavy Shells, Wide Shells, Concussion, Cluster | unchanged (Jarred: the Mortar keeps its handling) | Built |
| **Guillotine** (24 Dec) | Fire again while the shell flies and it drops as a blade: up to +25 / 40 / 60 / 90% damage for a long fall | Built |
| Plumb Shells | wind ×0.5 / 0.3 / 0.12 / 0 | Built |
| Galvanic Shells | no crater; +20 / 35 / 50 / 70% damage; Shocks what it catches and arcs to one more | Built |

### Undertow and Implosion Charge

| Mod | How it works | Numbers | Status |
|---|---|---|---|
| Undertow (effect, any starter, spreads to its kind) | Shells: on landing a vortex opens for `GT_PULL.vortex` 0.45 s and draws Effigies in (not the Bellwarden), then the normal blast throws them out as usual. Bomblets and shards don't vortex. Direct hits (Lancet and its kind): a short haul toward the hit | pull speed 150 / 210 / 280 / 370 px/s by tier; reach `GT_MODW.pullR` × blast radius (min 60) | Built |
| Implosion Charge (Frag) | The Frag's blast throws Effigies inward instead of out, capped so they land by the crater: huddled for the next shot. Costs the Frag its knock-offs, by choice | 55 / 70 / 85 / 100% of the blast's throw | Built |

### Agreed, not built yet

- **Drills** (squad upgrades, a reward type): Seraph fuel or +1 charge, higher jumps and no fall damage, longer clock and retreat, Second Wind (move after firing), Grapnel reach and +2, faster swimming, cheaper kneel-to-revive.
- **Relics** (fifth reward type, max 3 a run): Saint's Knucklebone, Tithe Box, Drowned Bell (a drowning tolls and Shocks every other Effigy), First Blood Reliquary (first hit each floor double), Censer Chain, Grave Lantern, Iron Psalter, Sump Charter.
- **Frag and Lancet mods:** Magnetic, Chain (Frag); Overcharge (one slug, about 2.5×, through everything, mortar-level throw) and Arc (Lancet). Packed Charge and Hot Slugs fold into tiers.
- **Later:** trooper traits, Pacts, a found weapon as a permanent fourth starter.

### Caves (`gtOpenUp`)

Effigies kept spawning in holes. When fewer than 3 of 16 lines from an Effigy's head (−75° to +75°, 380 px) reach open air, a funnel is cut up through the roof along the clearest line within 35° of straight up, 24 px wide at the head and widening to 56 px; the roof's edges stay as overhangs. Not in the Keep. The Tide line is measured before any cut.

## Templates (fixed DNA, random dressing)

Every Ascent floor is a **template** crossed with a **fight type** (Purge, Hunt, Tide, Warden). You walk in and know "it's a bridge"; you've never seen this bridge before.

- **Fixed DNA:** the bones (shape rules), where your squad starts, Effigy **roles** (who stands where), the exploit the floor is set up for, and which fights suit it.
- **Random:** kit pieces and dressing, sizes and heights, the enemy mix inside the roles, crates, the sky.
- **Open, not solved.** A template sets up a likely punchline, never the only one. Roles are dealt with some randomness, stone still breaks, crates still pull you sideways, and every template should leave at least two other ways in. If the way to win is obvious, it's no longer an artillery game.
- Templates are Ascent-only. Multiplayer keeps its balanced layouts.

| Template | DNA | Roles | Set up for | Other ways in | Status |
|---|---|---|---|---|---|
| **The Bridge** | Start tower, one long span of 2–4 arches on piers over the sump, far tower | Peons crowd the span (some below on the stone block, a few on the far tower); shooters take the far tower, the strongest the top | Piercing down the deck, Undertow and Concussion off the side, blowing the piers | Grapnel under the arches, the low road, go up and over, take out the gunner first | **Built** |
| **The Climb** | You start low by the water; a staircase of 3–5 towers rises away from you (top 110–150 px from the sky line, bottom 330–370), joined by a diagonal (fallen span, buttress, stair ramp), a raised nave or a bare gap | Peons on the middle steps or near the top; shooters on the top two, the strongest (Prior, Bellwarden) on the top | Tide; Grapnel, pack and Fabricator; Death From Above in reverse | Undermine the towers, drop the joins, shoot up from the low ground | Built |
| **The Island** | Small, tight, water all round | Everyone close | Ring-outs, Undertaker | Fight at the waterline or hold the middle | Idea |
| **The Pillars** | Ossuary of columns, low arches, barrels | Scattered among the pillars | Ricochet, chain reactions | Bring the roof down | Idea |
| **The Keep** (was "the Room") | One great keep across ~3/4 of the map: three storeys of rooms (partitions with doorways), a stairwell at alternate ends, sometimes a broken floor, slit windows, doors at both ends, one or two breaches in the roof | You start in a ground-floor room at one end; Peons in rooms on your half or the far half; shooters on the far half, the strongest on the top floor | Direct fire, banks, breaching; lobs hit the ceiling | Blow through walls and floors, lob through a roof breach, go out the door and round | Built (V1, procedural; the Building lab's parts later) |
| **Open** | The normal generator | Grouped near something to exploit | Anything | Everything | Built |

How it works: the Ascent sets `GEN_TPL` before generating; the generator builds the bones and records them in `NS.tpl`; `tplSpot(role)` finds a standing spot for a role; `tplRole(effigy)` deals roles. Templates are weighted per floor (`GT_TPLS`) and can be forced per floor (`GT_TPL_FLOOR`) or from the test panel.

**How a template is chosen (21 Dec):** random with rules. Never the same template twice in a row; a named template at most twice a run (Open has no cap); the two roads offered always differ; some fights lean to the ground that suits them (`GT_TPL_LEAN`: Tide to the Climb ×2.5 and away from the Keep ×0.5, Hunt to the Bridge and the Keep ×1.5, the Bellwarden to the Bridge or Climb ×1.3 and never the Keep, whose ceiling is too low for it). Floor 4 rolls its template too.

## Four systems

| System | Changes | Lasts | The player wants |
|---|---|---|---|
| **Arsenal** | What you can do | Until it's used up | "Get me out of this" |
| **Mods** | How a weapon behaves | The run | "Make this weapon ridiculous" |
| **Doctrines** | How the squad plays | The run | "Play this run differently" |
| **Relics** | The rules of the world | The run | "I didn't know the game could do that" (later) |

Crates are one way to get any of these. A crate is a **geographical decision**: leave a good spot, expose a trooper, burn a Grapnel, risk the waterline. Big decisions shouldn't all happen in menus.

## The grammar

Everything new is written as **trigger → condition → effect**, using a shared vocabulary.

**Properties** (what something is): explosive, thrown, projectile, ballistic, direct, timed, incendiary, deployed, melee, heavy, orbital. Status on troopers: frozen, burning, airborne, submerged.

**Events** (what just happened): fired, impact, explosion, damage dealt, direct hit, terrain destroyed, wall slam, landing, death, drowning, revive, crate opened, turn start, turn end.

**Effects** (what we can make happen): damage, force, explosion, projectile, status, heal, ammo, spawn, terrain, movement, gravity.

| Example | Trigger | Condition | Effect |
|---|---|---|---|
| Martyrdom | death | one of yours, not drowned | explosion where they fell |
| Battering Ram | wall slam | an Effigy, hard enough | damage by speed |
| Drop Troopers | landing | one of yours, a long fall | shockwave |
| Undertaker | drowning | an Effigy | heal the squad |

**Safeguards:** effects that fire events can chain, so every chain has a depth cap. Everything stays deterministic (the sim tests must stay identical). Kills, damage and drownings are credited to whoever caused them.

## Mods

- Each starter (Pyre Mortar, Frag Charge, Lancet Rifle) has **two open sockets** (three until GV 107). Any mod in any socket; compatible ones stack (a Lancet slug can pierce *and* ricochet; a Frag can split into twins that each throw shrapnel). The same mod again upgrades it; when the sockets are full you choose which one goes (or keep what you have).
- **Rarity** (Common, Rare, Epic, Legendary; placeholder names) scales the count or strength of a behaviour. It shouldn't do all the work: a Common that changes what a weapon does beats a Legendary percentage.
- **Effects spread by property.** Pyre, Frost and Undertow on the mortar apply to every *explosive projectile* you fire; on the Frag, every *thrown* charge; on the Lancet, every *direct* hit.
- **Named combos celebrate**, they don't gate. Cluster + Frost (Hailstorm) still gets a name, but anything the sim allows is allowed.
- Keep a few weapon-specific mods for things that are bespoke.

## Doctrines (first eight)

Squad-wide, picked between floors, chosen to pull in opposite directions.

| Doctrine | Trigger → effect | Tests |
|---|---|---|
| Battering Ram | Effigies slammed into stone take damage by speed | physics builds |
| Blast Riding | your own blasts throw you further and barely hurt you | rocket-jumping |
| Drop Troopers | landing from a height sends out a shockwave | movement as attack |
| Death From Above | more damage the higher you are than your target | holding high ground |
| Martyrdom | your fallen detonate (not if drowned) | sacrifice |
| Undertaker | drowning an Effigy heals the squad | the sump as a weapon |
| Quartermaster | every crate offers one more choice | scavenging |
| Hang Time | shells hit harder the longer they're in the air | the beautiful arc |

What we're looking for: which ones make stories, which make you laugh, which change your plan mid-turn, which you immediately want to combine.

## Builds we want to be possible

| Build | Pieces | Plays like |
|---|---|---|
| **The Demolitionist** | Cluster, Concussion, (Deep Impact), (Structural Failure) | Bring the map down |
| **The Executioner** | Piercing, Ricochet, Death From Above, Hang Time | Sniper's nest, absurd multi-kills |
| **The Drowned** | Undertow, Undertaker, (Ballast), (Waterline) | Hold the low ground, drown everyone |
| **The Kineticist** | Concussion, Battering Ram, Blast Riding, (Pinball) | A pool table made of cathedral |
| **The Martyr** | Martyrdom, kneeling, (Vengeance), (Last Stand) | Lives as a resource |
| **The Vulture** | Quartermaster, Forge crates, (Spoils of War) | An absurd scavenged inventory |
| **The Meteor** | Drop Troopers, Death From Above, Blast Riding | The troopers are the ammunition |

(Brackets: not built yet.)

## Later

- **Relics** (rare, illustrated, lore-carrying): the Ninth Nail, the Drowned Saint, the Red Ledger, the Last Word first; the Hourglass and the Choir Invisible need real engine work.
- **More doctrines:** Pinball, Deep Impact, Waterline, Refusal, Vengeance, Last Stand, Second Wind, Spoils of War.
- **Crates in the simulation:** blast them toward you, lose them to the sump, show a legendary mod hanging somewhere awful.
- **Linked reliquaries:** three rewards on the field; taking one destroys the others.

## Avoid

- Too many currencies. (No Fervour for now.)
- Five kinds of percentage. You should recognise a build by watching it for ten seconds.
- Rarity doing all the work.
- Interruptions: no three menus in one turn.
- Over-prescribed synergies. Leave room for discoveries we didn't plan.
- Permanent stat creep between runs. Unlock possibilities, don't trivialise floor 1.
- A visual mess. Effects need an art-direction hierarchy so the atmosphere survives.
