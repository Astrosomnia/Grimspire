# Ascent: factions, traits and unlocks (draft, 21 Dec 2026)

> **Shelved (Jarred, 21 Dec):** further down the track. The Penitent Hook was rejected for the Hollow ("I'd just use a gun or a mortar instead"); faction weapons are still open. Setup screen, hacker grenade and unlock deeds stand.
>
> **Since then (2.0, 24 Dec):** you choose a squad before the climb, each squad has one trait, and three of the four are locked behind a feat (`TRAITS`, `FACLOCK` in `src/v2/flow.js`). So "Nothing here is built" below is out of date for those. Second traits and faction weapons are still only written up here.

Design write-up for review. **Nothing here is built.** Decisions so far are Jarred's from 21 Dec; everything else is a proposal, marked as such.

## What Jarred has decided

- **(21 Dec, later)** The faction goes on the **setup screen** (a few things to pick before a run is fine; eventually it happens on the Ark). Choir's hacker weapon is a **grenade**. The **unlock deeds** below are agreed. Faction weapons need balance thinking: the **Grave Moth is far too strong** as a Hollow starter (homing damage).

- You start as the **Ash Legion**. The other factions are a choice you **unlock**, and the excitement of unlocking matters.
- Unlocks should be **hard**: they land "just as I'm starting to feel like I'm getting repetitive", not in the first few runs.
- Each faction has **a second trait you unlock after playing it a while**.
- **Choir:** Subvert is perfectly on theme, and is wanted along with a hacker grenade or mine that Subverts in an area. Cut the line is liked too, but starting with both is too much, so it becomes Choir's second trait.
- **Hollow:** intrigued; wants to see how it plays.
- From the 20 Dec review: in single player, **factions differ through passives, doctrines and unique weapons**, never by taking away the shared toolkit. Grapnel and Seraph Pack stay for everyone, or players get stuck.
- Guardrail (roadmap): **multiplayer is never gated** behind Ascent unlocks. These unlocks are Ascent-only.

## How a run starts (proposal)

The Oath is the run's one drafted opening choice, and Jarred chose one choice up front over two. So the faction isn't another draft. It's picked on the **run setup screen**, like choosing a character in Hades or Isaac: it remembers your last pick, so a returning player just presses Begin.

1. **Faction** (setup screen): Ash Legion until others are unlocked. Shows the faction's trait, its weapon, and which trait is active if the second is unlocked.
2. **Oath** (in run, as now): 1 of 3.

Each faction brings:
- **One trait** (a passive), and later **a second trait**. You pick one of the two on the setup screen; never both.
- **One faction weapon** that replaces one of the five starters. Mortar, Frag, Lancet, Chainblade and Thunder Fist stay the base set, and the faction swaps one out.

## Balancing the faction weapons (proposal)

A faction weapon is a **sidegrade to the starter it replaces**: same role, same power band, a different verb. Never a straight upgrade, and never a weapon that's a rare find elsewhere (the Moth).

| Starter | Role | Who swaps it | For | The trade |
|---|---|---|---|---|
| Pyre Mortar | Arcing artillery | nobody | | |
| Frag Charge | Thrown area damage | Choir | Hacker grenade | Damage for control; Frag mods still apply |
| Lancet Rifle | Line precision | nobody | | Holds the most build mods, so it stays |
| Chainblade | Close-range damage | Halo Guard | Last Rites | Melee for point-blank buckshot |
| Thunder Fist | Close-range displacement | Hollow | Penitent Hook | Launching up for dragging in (off ledges, into water) |

The two melee swaps touch no mod pools (mods exist only for Mortar, Frag and Lancet), so they're low risk. The grenade swap is the one to tune.

## The four factions

### Ash Legion (start)
The old guard. Fire and impact; the honest all-rounder.
- **Weapon:** keeps the Pyre Mortar (pure Legion). No swap.
- **Trait: Last Stand.** The first hit each floor that would kill a trooper leaves them on 1 HP instead.
- **Second trait (proposal): Forward March.** A kill gives the trooper who made it a short free move.

### Neon Choir
Hymns and plasma; hackers. Precision and control.
- **Weapon: a hacker grenade** (decided; working name "Hymnal Charge"). No crater: a burst that Subverts every Acolyte or Prior in its radius. It replaces the Frag Charge, and Frag mods apply to it (it's a grenade).
- **Trait: Subvert.** (30 Dec, GV 240: now once a floor, on any of the Risen but the Bellwarden. Rushers go for their own side, a Chorister sings for you. `flow.js`.) A direct Lancet hit hacks an Acolyte or Prior. On its next turn it shoots the nearest Effigy instead of you. Peons are unaffected (they have no gun), and so is the Bellwarden.
- **Second trait: Cut the line.** You see which Effigy acts next (who, never where, so it isn't a telegraph). Kill it before it acts and that enemy turn is lost. Peons still rush.
- **Watch:** Subvert plus the hacker grenade is a lot of control. Probably one Subvert a floor from the trait, with the grenade on limited charges like Breachers.

### The Hollow
They chant backwards. Water, and the dead.
- **Weapon (proposal): the Penitent Hook**, replacing the Thunder Fist. It drags the first trooper it hits to you, off whatever they were standing on, which suits a faction that feeds Effigies to the water. The Grave Moth stays a rare find for everyone.
- **Trait: The Deep Gives.** Every Effigy you drown on your own turn heals each trooper 5 HP, capped at 30 a floor.
- **Plus: Thrall.** A Hollow trooper who dies rises at the start of the next floor as a thrall: 40 HP, claws only, can't be revived, and crumbles when that floor clears. You lose the trooper but get one more floor out of them.
- **Second trait (proposal): Undertow Born.** Each Hollow trooper survives one fall into the sump a floor, climbing out on the nearest ledge.

### Halo Guard
Gabriel's host. Faith: reviving, healing, protecting.
- **Weapon (proposal): Last Rites** (two blasts of buckshot), replacing the Chainblade. Close range for close range; the name fits.
- **Trait: Benediction.** Kneeling at a grave doesn't end your turn, and the trooper returns on 50 HP (not 20, or 35 if that change lands).
- **Second trait (proposal): Martyr's Light.** When a trooper falls, the rest of the squad heals 15.

## Unlocks (proposal)

**Rule:** unlocks come from mastery deeds counted across runs, not from run count alone. Each deed asks you to get good at the thing that faction then rewards. Numbers are first guesses, aiming at roughly runs 6 to 10 for a player who's engaging.

| Unlock | Deed | Why this deed |
|---|---|---|
| The Hollow | Drown 100 Effigies (across runs) | Water play, which the Hollow rewards |
| Neon Choir | Kill the Bellwarden | Reaching and finishing the run; precision |
| Halo Guard | Finish the Ascent without losing a trooper | Protecting the squad, which the Guard rewards |
| A faction's second trait | Reach the Bellwarden three times with that faction | "Playing them a while" |

- Progress shows in a **Codex**, with a bar per deed, so you can see an unlock coming.
- An unlock gets its own moment at the end of the run that earned it: the faction's banner and a line of lore. It doesn't pop mid-fight.
- Unlocks are saved per device (localStorage) for now. Accounts come later if ever.

## Open questions for Jarred

1. The weapon swaps in the balance table: Hook for the Hollow, Last Rites for the Halo Guard?
2. Do the four second traits feel right? Only Cut the line is decided.

## Build order (once agreed)

1. Save data (unlocks, deed counters) and the Codex screen.
2. Faction setup screen, with Ash Legion only, plus locked cards showing their deeds.
3. Traits as hooks on the event bus (`gtEmit`): Last Stand, then The Deep Gives and Thrall, then Subvert, then Benediction.
4. Faction weapons: the hacker grenade is the only new weapon; the Moth and Vesper Beam exist already.
5. Second traits.
