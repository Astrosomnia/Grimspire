# The Ascent: design

*Started 20 Dec 2026 (Jarred, Claude, ChatGPT). Lives on the `ascent` branch until it merges. Edit freely; log changes in `docs/LOG.md`.*

## The question

Are we building a game where you collect stronger weapons, or one where you keep finding more ridiculous ways to play artillery? The second one. Grimspire's world is already a simulation (gravity, mass, knockback, destructible stone, water, fire, graves, ropes, crates). Every one of those is a direction a build can go.

**The test:** six months from now someone says "what about: anyone who hits a wall hard enough explodes?" and everyone immediately knows how it fits, what it goes with, and where it breaks. That only happens if the game has a small, shared grammar.

## The run

Four floors, turn-based, your squad of four. HP and inventory carry over; the dead stay dead unless someone kneels at their grave.

- **Before floor 1:** pick a starting mod. Floor 1 is always a Purge that pays a Doctrine.
- **Each floor opens with a brief** (fight, template, how to win, what it pays) that fades to the line top left.
- **Clearing a floor:** the squad is lifted out by a dropship and the camera rides up with it. Then you **claim the reward that floor's route promised** (1 of 3).
- **Then choose the way up:** two routes, each a fight type on a template, each showing what it pays (Doctrine, Forge (mods), Arms, Rites). Floor 4 is always the Bellwarden.

| Fight | Win by |
|---|---|
| **Purge** | Clearing the floor (a late wave of two) |
| **Hunt** | Killing the Prior; two more phase in every second turn while he lives |
| **Tide** | Surviving six of your turns; the sump rises every round and waves keep coming |
| **The Bellwarden** | Bringing it down (stomps, rotary gun or rocket volley; its toll falls where it marked; shoot off its pods and gun and it leaps and slams); escorts don't need clearing |

In-fight: crates in risky spots (Arms, Medicae, Wrath; Forge only placed on floors 2–3 and in 5% of drops). **Tools never take your turn** (Grapnel, Seraph Pack, Fabricator, Plasma Cutter, Teleporter), in every mode.

## Where we are (20 Dec, after ChatGPT's second read)

The progression layer is ahead of the game under it. Three things the Ascent inherited from multiplayer need to change before more upgrades matter:

1. **Where Effigies stand.** Spread-out placement (built for fair fights) removes the clusters, lines and walls that Piercing, Cluster, Battering Ram and Undertow need. An Ascent floor can be outrageously unfair either way, and can set up the punchline.
2. **How they act.** Six Effigies still get one turn between yours, so waves add bodies, not pressure. Next: an enemy phase where simple Effigies all act (Peons advance and claw) and one artillery Effigy shoots.
3. **How much control you have.** With a fixed rotation some troopers act once a floor. You now choose any trooper but the one who acted last.

**The fantasy is "I can see a shot nobody else would have thought of."** Progression should make one shot do more (kill three, grab a crate, open a route, drop a bridge), not just do more damage. Insta-kills and drowning stay.

**Experiments in the build now:** choose your trooper (ChatGPT's patch, PR 15); grouped placement (toggle); test builds (start any floor with the Kineticist, Drowned, Executioner, Meteor or Demolitionist, same map per floor). **Next:** the enemy phase.

**Honest build check:** Drowned and Kineticist look strong; Demolitionist, Executioner and Vulture need denser fights; Martyr is weak (a quarter of the squad for a small bang); Meteor fights the action economy (the blast that launches you uses your shot).

Look at Into the Breach, Peglin, Shotgun King, Fights in Tight Spaces and SteamWorld Heist for structure; Hades, Isaac and Noita for combinations.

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

- Each starter (Pyre Mortar, Frag Charge, Lancet Rifle) has **three open sockets**. Any mod in any socket; compatible ones stack (a Lancet slug can pierce *and* ricochet; a Frag can split into twins that each throw shrapnel). The same mod again upgrades it; when the sockets are full you choose which one goes (or keep what you have).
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
