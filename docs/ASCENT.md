# The Ascent: design

*Started 20 Dec 2026 (Jarred, Claude, ChatGPT). Live on `main` since 24 Dec. Edit freely; log changes in [`LOG.md`](LOG.md).*

This file is the design: fights, templates, mods, Oaths, Doctrines and the thinking behind them. What came with 2.0 and after (the Rose, the Risen, Relics, Panes, rooms, omens) is in [`GRIMSPIRE-2.md`](GRIMSPIRE-2.md). Where a number here disagrees with the code, the code is right: fix the number here. "Effigy" is the old name for the enemies, now the Risen; the code still uses both. Playtest notes from 20 to 21 Dec: [`archive/ASCENT-playtest-2026-12-21.md`](archive/ASCENT-playtest-2026-12-21.md).

## The question

Are we building a game where you collect stronger weapons, or one where you keep finding more ridiculous ways to play artillery? The second one. Grimspire's world is already a simulation (gravity, mass, knockback, destructible stone, water, fire, graves, ropes, crates). Every one of those is a direction a build can go.

**The test:** six months from now someone says "what about: anyone who hits a wall hard enough explodes?" and everyone immediately knows how it fits, what it goes with, and where it breaks. That only happens if the game has a small, shared grammar.

## The run

Five floors, turn-based, your squad of four. HP and inventory carry over; the dead stay dead unless someone kneels at their grave.

- **Before floor 1:** take an Oath. It's a rule, not a loadout: only Pyre's comes with a mod. Floor 1 is always a Purge that pays a Doctrine.
- **Each floor opens with a brief** (fight, template, how to win, what it pays) that fades to the line top left.
- **Clearing a floor:** the squad is lifted out by a dropship and the camera rides up with it. Then you **claim the reward that floor's route promised** (1 of 3).
- **Then choose the way up:** two routes, each a fight type on a template, each showing what it pays (Doctrine, Forge (mods), Arms, Rites). Floor 5 is always the Bellwarden.
- **Between floors,** a door: the Glazier or a room (Blood Altar, Clone Vat, Confessional).

| Fight | Win by |
|---|---|
| **Purge** | Clearing the floor (a late wave of two) |
| **Hunt** | Killing the Prior; two more phase in every second turn while he lives |
| **Tide** | Surviving six of your turns; the sump rises every round and waves keep coming |
| **Deluge** | Getting one trooper out of the top of a flooding tower, in real time. The rest are lives; the drowned return on 15 HP. Crates on the way up (grapnels, girders, jump packs), fallen slabs grow back, and nobody goes in without a grapnel and a cutter, so there's always a way on |
| **Rivals** (from floor 2, 27 Dec) | Beating another squad on its way up, played by the Skirmish machine |
| **Vigil** (on ice, 22 Dec) | Digging in (place the squad, spend 7 points on works), then holding six turns against five waves |
| **The Bellwarden** | Bringing it down (stomps, rotary gun or rocket volley; its toll falls where it marked; shoot off its pods and gun and it leaps and slams); escorts don't need clearing |

In-fight: crates in risky spots (Arms, Medicae, Wrath; one Forge crate waiting on each of floors 1 to 4, and 5% of drops on 2 to 4). **Tools never take your turn** (Grapnel, Seraph Pack, Fabricator, Plasma Cutter, Teleporter), in every mode.

**Cursed crates** (25 Dec, live in GV 210): about one crate in six from floor 2 carries a curse, with no tell. One random curse lands on your squad, then the crate pays out as normal. One a floor at most, never the same one twice in a climb. The list and every number: `src/v2/curse.js`.

## Rewards and tuning (every number in one place)

21 Dec 2026. Each row names the constant in `index.html` that holds it, so a tweak is one edit. Change a number here and in the code together. **Status column:** Built, or Planned (agreed with Jarred, not built yet).

### Oaths (the run's one opening choice: 1 of 3; `GT_OATHS`, numbers in `GT_OATHW`)

The Oath replaced the starting mod pick (Jarred, 21 Dec: one choice up front, not two). For a while most also handed you a Common mod. Since 1 Jan (GV 258, Jarred) an Oath is only a rule: a given mod filled one of a gun's two sockets before you'd fired. What still comes with one (`GT_OATH_GIFT`, `gtTakeOath`): **Pyre** keeps Pyre on the Frag (Common), because next to nothing else sets them Burning; **the Bore** (id `breach`) 2 Breachers; **Blade** +2 Seraph Packs a floor and ×1.5 fuel; **the Gunner** 20% more damage and a third socket. Everybody gets a Forge crate waiting on floor one instead (`GT_PLACED`). One Oath a run; Oaths never appear in later rewards.

| Oath | Does | Numbers (`GT_OATHW`) | Status |
|---|---|---|---|
| Blade | Melee kills (Chainblade, Thunder Fist) drop a Medicae crate and add retreat time. Extra Seraph Packs, more fuel | `blade.jet` +2 packs a floor, `blade.fuel` ×1.5, `blade.retreat` +5 s | Built |
| Abyss | Less damage, throws Effigies harder; each drowned Effigy is an extra Forge pick at floor end | `abyss.dmg` ×0.75, `abyss.knock` ×1.4, `abyss.picks` max 2 | Built |
| Marksman | Lancet on the Prior and the Bellwarden up, blasts on them down | `marksman.rail` ×1.6, `marksman.blast` ×0.8 | Built |
| Pyre | Burning Effigies take more from everything; start with Pyre on the Frag | `pyre.burnK` ×1.4 | Built |
| Bore (was Breach, 30 Dec; the id is still `breach`) | A Mortar shell or Frag that would have caught nobody punches through the stone if one of the Risen is behind it, on its way. Anyone in the blast where it hits and it goes off as normal; start with Breachers | `breach.depth` 96 px, `breach.hole` 9, `breach.keep` .92, `breach.start` 2 (`gtBore`) | Built |
| Judgement | One Effigy a floor is judged with one of your five starters; kill it with that weapon and a Forge crate falls. One judged Effigy a floor (GV 106) | none | Built |
| Rabble | Peons die to any hit; tougher Effigies take less | `rabble.tough` ×0.85 | Built |
| Ruin | Your blasts dig deeper (1 Jan; damage and throw are unchanged). Destroy a share of the floor's stone for an extra choice, then a second reward. Live % on the objective line and in the Arsenal | `ruin.carve` ×1.25 radius, `ruin.t1` 8% → +1 choice, `ruin.t2` 12% → second reward | Built |
| Sanctity | Your blasts carve less; Lancet and melee up; leave the floor nearly whole for +1 choice | `sanctity.carve` ×0.5 radius, `sanctity.direct` ×1.3, `sanctity.max` 2.5% | Built |

Ruin and Sanctity measure solid pixels against the count when the floor starts (after caves are opened). Machine runs destroyed 2–12% of a floor, most 4–7%; thresholds set from that. With ×1.25 (1 Jan, 28 first floors each): half of won floors lose 7.2% or more, the same as Wide Shells used to give; ×1.5 passed 8% two times in three without trying.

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

**How a template is chosen (21 Dec):** random with rules. Never the same template twice in a row; a named template at most twice a run (Open has no cap); the two roads offered always differ; some fights lean to the ground that suits them (`GT_TPL_LEAN`: Tide to the Climb ×2.5 and away from the Keep ×0.5, Hunt to the Bridge and the Keep ×1.5, the Bellwarden to the Bridge or Climb ×1.3 and never the Keep, whose ceiling is too low for it). The Bellwarden's floor rolls its template too. The Nave and the Colossus (24 Dec) are in the pool as well; see [`GRIMSPIRE-2.md`](GRIMSPIRE-2.md).

## Four systems

| System | Changes | Lasts | The player wants |
|---|---|---|---|
| **Arsenal** | What you can do | Until it's used up | "Get me out of this" |
| **Mods** | How a weapon behaves | The run | "Make this weapon ridiculous" |
| **Doctrines** | How the squad plays | The run | "Play this run differently" |
| **Relics** | The rules of the world | The run | "I didn't know the game could do that" |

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
| Long Way Down (was Hang Time) | shells hit harder the longer they're in the air | the beautiful arc |

What we're looking for: which ones make stories, which make you laugh, which change your plan mid-turn, which you immediately want to combine.

## Builds we want to be possible

| Build | Pieces | Plays like |
|---|---|---|
| **The Demolitionist** | Cluster, Concussion, (Deep Impact), (Structural Failure) | Bring the map down |
| **The Executioner** | Piercing, Ricochet, Death From Above, Long Way Down | Sniper's nest, absurd multi-kills |
| **The Drowned** | Undertow, Undertaker, (Ballast), (Waterline) | Hold the low ground, drown everyone |
| **The Kineticist** | Concussion, Battering Ram, Blast Riding, (Pinball) | A pool table made of cathedral |
| **The Martyr** | Martyrdom, kneeling, (Vengeance), (Last Stand) | Lives as a resource |
| **The Vulture** | Quartermaster, Forge crates, (Spoils of War) | An absurd scavenged inventory |
| **The Meteor** | Drop Troopers, Death From Above, Blast Riding | The troopers are the ammunition |

(Brackets: not built yet.)

## Later

- **More Relics** (seventeen are live): ideas from here not built are the Ninth Nail, the Drowned Saint, the Red Ledger, the Last Word and the Choir Invisible.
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
