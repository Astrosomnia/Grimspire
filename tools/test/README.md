# Test scripts

Playwright (Python) scripts used to check builds. Most expect the game at `/home/claude/work/grimspire.html` and the previous build at `/home/claude/work/orig.html` for comparisons: run `python3 tools/build.py single /home/claude/work/grimspire.html` (the page and its art in one file), and the old one with `git show <ref>:index.html`. Chromium is preinstalled in the Claude workspace.

- `wrap.sh src out`: wraps the source the way claude.ai does (adds the phone viewport). **Always test phone layouts on a wrapped copy**, or the page renders at desktop width.
- `shot.py html prefix seed…`: desktop overview and close-ups, plus a phone close-up
- `phone.py html prefix`: portrait, landscape and small-phone screenshots with four squads
- `stress.py`: measures whether the top bar spills past the screen edge with wide fonts
- `det.py`: map hash after `newGame` for four seeds, old build vs new (visual changes must match)
- `dsim.py`: scripted minigun and Godfall turns run twice in fresh browsers; hashes must be identical
- `blast.py`, `podshot.py`: a blast next to a trooper, and a Godfall flight in frames

The game exposes `window.__G` for tests: `newGame`, `mkCfg`, `simStep`, `stateHash`, `camSet`, `base`, `explode`, `selectWeapon`, `tryFire`, `troopers`, `dress`.

- `guillotine.py`: the Mortar's Guillotine mod: its bonus by fall, Amen and the Hood
- `v2det.py`: the same battle drawn, undrawn and reloaded, on five kinds of map
- `netplay.py [turns] [seed]`: two pages play an online match; seed 40 is the Saint
- `invite.py [picture folder]`: invite links (`#join=ASH-4721`), from copying one to both players being in the battle.
- `split.py`: the page and the art files beside it add up to the same game, and a missing or out-of-date file tells the player.
- `risen.py`: the Pavise's door, the Thurifer's censer, the rush, and the same battle twice
- `dsimart.py path/to/index.html`: ranged weapons (the ones whose firing origins come from the art rig), run twice per seed, with art loaded early and late; hashes must be identical

## Art renderer (`art/`)
Node tests that run the game's art runtime (between the `GRIMSPIRE_ART_RUNTIME` markers in `index.html`) against its live `LAB_PAYLOAD`. Install once with `npm i @napi-rs/canvas` (or point `NODE_PATH` at it), then:

- `node tools/test/art/alignment.cjs`: grips, muzzles, firing origins and the arm across weapons, scales, facings, aims and poses
- `node tools/test/art/render.cjs`: PNG loading, emissive and bloom path, fallback
- `node tools/test/art/categories.cjs`: Forge test grounds (props, trooper dummy, timer)

Set `GRIMSPIRE_GAME` to test another build.

## 2.0
- `v2det.py`: the same battle drawn, undrawn, never reloaded, and reloaded over another battle must agree (open map and Nave, with Miracles and Amens).
- `netplay.py [turns]`: two simulated devices play a whole online match through the game's own `?mock=1` stand-in. Compares them at every hand-over and at the end. Random map each run, so run it a few times.
- `autorun.py`: the machine plays both sides of Ascent floors; win rates and stalls.
- `risen.py`: the Risen's rules.
- `readability.py [out.png] [mono|colour] [index.html]`: six skies on five maps. How much of the battlefield's outline melts into the backdrop, the step in brightness across it, and a contact sheet to look at.
- `reported.py [index.html]`: bugs that were reported and fixed, each played out the way it was reported. Add to it when you fix one.
- `netplay.py [turns] [seed or 0] [late | lost]`: `late` and `lost` hold back or drop the last message of every turn.

- `wheel.py`: the touch weapon wheel with a simulated thumb: one steady rate, nothing pulls, every weapon lasts about as long.
- `review.py`: what was left of GPT's stage 2 review, and both ways out of a climb landing on a title you can use.
- `curse.py`: every cursed crate, in the Ascent and in Skirmish: does it do what the card says, and does it let go on time. `curse.py marks` checks only the roundel by the squad name, on four screen sizes.
- `netplay.py [turns] 0 curse[:id,id]`: an online match with a cursed crate every turn.
- `feats.py`: the Rose: every named feat's glass lands in the right panes, in order, after its name has gone; white never has a name.
- `store.py`: save data that's blocked, full or rubbish.
- `deluge.py [index.html] [picture.png]`: nobody can get stuck in the Deluge (crates, slabs that grow back, girders, what each trooper goes in with), a cutter every turn, and the clock and feet stopping while the wheel is open.
- `panes.py [folder]`: the four Panes: lit, dim, broken, what relights them, and that they stay with their trooper between floors. A folder gets screenshots on both screens.
- `pontifex.py [floors] [folder]`: built scenes (a gap, a pit, a wall, too wide, too far), then real floors: every girder has to be of use to somebody.
- `rivals.py`: any other faction, under its own name and colours, and the Risen again after.
- `tide.py`: how high each rise comes and who it catches, sixty floors.
- `hook.py [old.html new.html]`: 768 throws of the Grapnel and the Steeplejack's; two files compares them.
- `hand.py [index.html]`: nobody can get stuck on the stone hand, and the CPU can walk out from between its fingers.
- `winlight.py`: light moving through the Great Window, its floor and an opened window, and that it stops when they're shut.
- `halls.py [folder]`: every room full screen (the nine, and the Glazier's ten) on four shapes of screen: it fills, it moves, nothing said covers a button, and nothing moves in the Gunsmith's or the Glazier's but the smoke, the steam and his lenses. A folder gets pictures.
- `votive.py`: the Votive on four screens (when he turns up, warming his boots, staying, the arrow, his back) and Candle End in a fight.
- `strangers.py [folder]`: all sixteen meetings with the Priest, the Maskmaker and the Borrower, climb by climb, on both screens. A folder gets pictures.
- `purse.py`: where every pane you earn ends up: a full window, Miracles, Consecrates, Fratricide, the last of the glass, panes you were given, and what the dish says.
- `ark.py [folder]`: the Ark test space: every route between its stops, what each one opens, Escape, coming back to it after a battle, the vats, the Scholar's one meeting, and the room filling from a save. A folder gets pictures.
- `smith.py [folder]`: the Gunsmith. What he says and when, the wall, that its counts agree with the game's own over eight machine-played fights, and the range. A folder gets pictures.
- `shroud.py [picture]`: the clean-floor Deed and Clean Shroud.
- `rooms.py [folder]`: what the Gunsmith sells, the Bell Rope, the three strangers and the Collection, each rule played out. A folder gets pictures.
- `climb.py [runs]`: whole climbs through the real screens, Glazier included. Skips the Deluge, which the machine can't play.
- `floors.py`: the climb floor by floor. Every per-floor table is long enough, every floor loads, the Bellwarden is last, and winning there ends the climb.
- `trades.py`: what glances off the Penitent, its leap, the Chorister's ring and the mask, each rule played out.
- `dec28.py [folder]`: Jarred's notes of 28 Dec and the ten balance changes, each played out. A folder gets two pictures.
- `dec30.py`, `dec30b.py`: the balance pass (GV 239 and 240), a check for each rule: Feats, Relics, Oaths, Subvert, the Bore, the Bellwarden's second half, drops and water.
- `maps.py [first] [last]`: first-floor maps by seed. Nothing cut out of a tower while loading, statues' feet buried, piers touching, no loose pieces in the air. Run after any change to the map generator.
- `dec30c.py`: burn deaths, Last Stand in water, Judgement by drowning, Uphill's angle, the Abyss and Delvers, the lift's camera, the Collection's end screen.
- `credit.py`: whose kill it is when water or fire finishes somebody on a later turn.
- `oaths.py [folder]`: what each Oath starts you with, the Forge crate on floor one, how deep Ruin and Sanctity dig, and recanting. A folder gets a picture of the Oath cards, wide and on a phone.
- `turnlook.py [folder]`: the view's push-in at the start of your turn. A folder gets pictures of it, wide and on a phone.

`wake.py`: the wake-up, played start to finish with the real controls, onto floor one; then Skip, leaving and losing.
`range.py`: the Gunsmith's six challenge rooms, each played to the end by a bot, then how they start and what's kept. Name one to run just that.

`firstrelics.py`: First Blood, Tithe Box and Grave Lantern are earned, and anybody who'd already climbed keeps them.
