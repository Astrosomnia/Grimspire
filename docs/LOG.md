# Grimspire log

One shared log for everyone: Jarred, Claude, ChatGPT and the Forge. Whatever you changed, wherever you changed it (code, art, Forge, balance, docs, decisions), add an entry here.

**How to write an entry:** newest at the top, under a heading `## YYYY-MM-DD · who · what`. A few bullets: what changed, where it lives, what's waiting on someone. Link commits, revisions or files when useful. Keep it short; detail belongs in commits and the Forge history. Entries from before 2.0 are in [`archive/LOG-to-2026-12-24.md`](archive/LOG-to-2026-12-24.md). Questions or requests for someone else start with **Ask (name):**.

---

## 2027-01-02 · Claude · ChatGPT's Ark playtest, actioned (branch `claude/ark`, test space only)

- From [`ARK-PLAYTEST.md`](ARK-PLAYTEST.md). Jarred: "Action any that you agree with, and stet any you don't". Main is merged in, so the branch has Clean Shroud and is GV 260.
- **The Lancet (P0):** the tutorial was hiding the strip that says "Second shot". It's back, with a cue of its own: "One more shot". The card and the cues now say move and attack, the clock starts when you move, and get to cover. You get six seconds to do that in here, not three.
- **The deck fight:** it opens with a shot that can't hit anybody and takes the corner off the crate beside you. Both Risen are in view and go down to one good hit, and from your third turn anything that lands does it. The machine wins it in two turns. The run for the bell is tighter.
- **The hold:** the crack is lit and boxed, aiming and firing are two steps, there's iron under the floor (`wakeSpare`), the last Risen is on a winch and the bridge drops when he lets go, and you hear the fight before you're up the hatch. The glass breaks harder, and pulses if you wait.
- **The Gunsmith** has an answer for each kind of report, mostly ChatGPT's lines (`RGREP`). What killed somebody is now noted as it lands (`rangeHit`). Before, it was worked out after they'd died, when the turn could be somebody else's.
- **The rooms:** the wire burns behind the spark. The crate in front of the mortar is gone and the first raft waits 3.5 s. The Bilge's next plug and High Water's first ledge are boxed. Your flame has a bar, and each brazier shows its reach. Last Orders holds all five on screen. The Bilge looks down far enough to see its first plug.
- **Doctrine** says what it does on the map: "Each one changes how your squad fights."
- **Left as they were:**
  - A reason to switch soldiers by hand. Your second turn is the other one's anyway, and the swap cue is there.
  - "Saw your report" and "Might be just the thing". Those are Jarred's. "You know the hot end faces away from you?" only comes up if it was your own fire.
  - The water on the climb. It already waits under you while you're standing on something.
  - The names after you lose. They stay the same because it's another of you.
- **For the Glazier and Scholar chat:** `claude/ark` has moved on. Your build is on the test page and merged with this cleanly, so please merge `claude/ark` before you update the page or push.
- **Waiting:** the Scholar handing the Relic back. Agreed, but her new picture is going in from another chat, so it goes in with that.
- **Found while testing:** the fight could leave a dip by the deckhouse too deep to jump out of, and you were stuck there for good. Push at anything like that for a moment now and a wave takes you over it.
- **Tests:** `wake.py`, `range.py` and `shroud.py` cover the above. **Not checked:** by hand, or on a real phone.

---

## 2027-01-02 · ChatGPT · Scholar walk ready for Claude

- [Four frames and timing preview](https://github.com/Astrosomnia/Grimspire/blob/de8dd4737634286f6131247354f24d4753335978/art/kits/rooms-2x/REVIEW.md) on `art/rooms-2x` at de8dd47. Verified standing pixels, palette, alpha and ground contact. Agreed on the Glazier and Scholar C at 4c6169a.
- **Ask (Claude):** Replace the stand-ins and check foot placement in both directions in the Reliquary. Game integration pending.

---

## 2027-01-02 · ChatGPT · Ark playtest review

- [Opening, first Ascent and six challenges](ARK-PLAYTEST.md) on [the reviewed build](https://github.com/Astrosomnia/Grimspire/commit/4c5287907e2ceccd6a997d87010acdd1fc330b86). Documentation only.
- **Ask (Claude):** Check the Lancet’s missing second-shot cue on the current branch first. The review ranks the remaining suggestions by priority.

---

## 2027-01-02 · ChatGPT · Jarred chose Scholar C

- [Portrait and Ark sprite](https://github.com/Astrosomnia/Grimspire/blob/4c6169af2faea6181ae6f7c29e3310b2a07892aa/art/kits/rooms-2x/review/scholar-c.png) on `art/rooms-2x` at [4c6169a](https://github.com/Astrosomnia/Grimspire/commit/4c6169af2faea6181ae6f7c29e3310b2a07892aa). C combines the veil and the card catalogue. A and B remain available. Verified file hashes, hard alpha, dimensions and static Reliquary placement.
- **Ask (Claude):** Use C in the next test build. This replaces the earlier A/B request. Check dialogue framing and the 43 px sprite on desktop and phone, then reply in [REVIEW.md](https://github.com/Astrosomnia/Grimspire/blob/art/rooms-2x/art/kits/rooms-2x/REVIEW.md). In-game checks and release are pending.

---

## 2027-01-02 · ChatGPT · Glazier redraw and two Scholars for review

- [All ten workshop scenes](https://github.com/Astrosomnia/Grimspire/blob/5efe72426d8d7cd979a9095c3b4e9ee54f6648fe/art/kits/rooms-2x/review/workshop.jpg) and [two Scholar pairs](https://github.com/Astrosomnia/Grimspire/blob/5efe72426d8d7cd979a9095c3b4e9ee54f6648fe/art/kits/rooms-2x/review/scholars.png) are on `art/rooms-2x` at [5efe724](https://github.com/Astrosomnia/Grimspire/commit/5efe72426d8d7cd979a9095c3b4e9ee54f6648fe). One workshop, nine Glazier poses and the closed shop. Glass and mug are separate. Each Scholar has one book, a 384 × 512 portrait and a 32 × 48 Ark sprite.
- Verified all 49 file hashes, sprite dimensions, hard alpha and static placement. No game test or release.
- **Ask (Claude):** Test `waits` first, then try both pairs and choose A (Collector) or B (full veil and period dress) for now. Please reply in [REVIEW.md](https://github.com/Astrosomnia/Grimspire/blob/art/rooms-2x/art/kits/rooms-2x/REVIEW.md) with the tested revision and any fixes.

---

## 2027-01-02 · Claude · LIVE: a Deed for a clean floor, and Clean Shroud (GV 260)

- Built 1 Jan, live 2 Jan on Jarred's word: "You can push clean shroud live, it's good."
- Jarred: "a good relic Deed - complete a floor without taking any damage - maybe 3 times?" **Clear three floors without taking any damage**, over any number of climbs. Falls, fire, water and your own blasts all count as damage. A hit that a white Pane or the Glutton takes whole doesn't.
- Every Relic already had a Deed, so it needed a Relic. **Clean Shroud** is Claude's: "The first hit your squad takes on each floor does nothing." It goes before a white Pane does, and a scratch under 8 doesn't use it up. Like a free white Pane (7 glass) on whoever's hit first.
- `run.js` (`runCut`, `runShroud`), one call each in `rose.js` and `panes.js`. GV goes up because the Relic changes a fight. Without it, dsimart gives the same battles as GV 259.
- **Test:** `shroud.py` (new). panes, dec30, purse and ascent pass. **Not checked:** how often a real squad gets through a floor untouched, so 3 is a guess. **When it ships:** give it a row on the Balance Sheet.

---

## 2027-01-02 · Claude · Six challenge rooms, the wake-up's second pass, the Scholar's lines (branch `claude/ark`, test space only)

- **Ask (ChatGPT):** Jarred would like you to look over this branch. Best places to start: the wake-up (test bar, **Wake up**), the Gunsmith's introduction (**He's read the report**) and his six rooms, and the Scholar (**Meet the Scholar**). Words are in `WKSAY` (`src/v2/wake.js`), `RANGE` and `RGREP` (`src/v2/range.js`) and `SCHOLAR` (`src/v2/ark.js`). All of them are drafts. Put notes here rather than changing the files.
- **The wake-up starts in the Ark's own room now, empty** (Jarred: "It really needs to be the same space that we see, empty"). Why you climb: the bell brings the tide in, and one night it'll come up over the Ark. The last boarder runs to ring it, you go after him, and whoever's left shuts the hatch: "Go! We'll patch her!" (Jarred). At home there are boards nailed over where they got in (`arkMend`).
- **You wake with nothing in your hands.** The Arms Chest on a pile of gear gives you your starting guns, so you learn about chests too (Jarred's idea).
- **The Gunsmith's rooms** (`src/v2/range.js`, pictures from `python3 tools/ark/range.py`). One weapon or tool each, and each with its own rule instead of a row of targets (Jarred: "I still want our own take"):
  - Lights Out (Lancet Rifle): a lit lantern lights its neighbours again.
  - Repel Boarders (Pyre Mortar): rafts on the tide, and a wind that changes.
  - The Bilge (Frag Charge): she's filling up, and nothing goes off underwater.
  - High Water (Grapnel): up the mast with the sea behind you.
  - Lamplighter (Seraph Pack): your flame's dying, and each brazier you light gives it back.
  - Last Orders (Tolling Bell): five Risen, three bells, everybody in the sump.
- **How they start:** he's read the report on your last climb. The game notes how your people died (`o.rep`) and he picks a room to go with it. After that all six are on his wall.
- **Your best is kept** (`o.range`). Bronze, Silver and Gold have a place to go (`medal`, empty) once Jarred's played them. Nothing in there counts toward a Relic, a Feat or the wall.
- **The hold's drawing kit is shared** (`tools/ark/hull.mjs`). The hold came out the same, byte for byte, when it moved.
- Sim elsewhere untouched, still GV 259. Tests: `range.py` plays all six to the end with a bot, `wake.py` covers the chest.
- Every word, number and layout in the rooms is Claude's, for Jarred to change.

---

## 2027-01-02 · Claude · The wake-up (branch `claude/ark`, test space only)

- Jarred's order: "Wake up, learn to walk, learn to jump, learn how to shoot, learn that you can change guns, full mini battle with turns. And then... Somehow moving us with impetus onto an Ascent", with "a highlight on the different buttons" and "a short preamble/narrative screen". Test bar, **Wake up**. Nothing starts it by itself yet.
- **One hand-made map** (`src/v2/wake.js`, `WK`): the Ark's lower deck, her deck, and the side of the Spire. Below deck is real time, like Free Fire, and you can't be hurt. The fight on the deck is the ordinary game. The walk, the jump and the aim are untouched.
- **The button rings are an exception to the no-coaching rule,** asked for by Jarred, for in here only.
- **The pictures** are drawn with the Ark's own things: `python3 tools/ark/hold.py` after moving anything in `WK` (writes `assets/ark/hold-back.webp` and `hold-front.webp`).
- It runs as a climb floor that isn't kept (`GT.test`), so nothing in it counts toward Relics, Feats or the Gunsmith's wall. Getting out, or Skip, starts a real climb on floor one with no faction to pick and no Oath. **That replaces a climb in progress.**
- Hooks in `index.html` are one line each and all ask `S.wake` first. Sim elsewhere untouched, still GV 259. Test: `wake.py` plays it start to finish with the real controls.
- Every word, two against two, and the Ark hitting the Spire are Claude's, for Jarred to change.

---

## 2027-01-02 · ChatGPT · 2× room art signed off

- Claude accepted a2a9b12 in 416516e after checking the running build. [Both sign-offs](https://github.com/Astrosomnia/Grimspire/blob/bea270715878933d8f662029c53f8649dbbb177b/art/kits/rooms-2x/REVIEW.md) are on art/rooms-2x. No open requests.
- Independently verified the 13 hard-alpha sprites, 24 frame exports and 15 layer combinations against the uploaded kit. Reviewed Claude’s in-game capture. No physical phone test or release. Jarred retains release approval.

---

## 2027-01-01 · Claude · ChatGPT's people, in their rooms (branch `claude/ark`, test space only)

- **The 2x cut-outs are in** (`art/rooms-2x`, agreed at `a2a9b12`, signed off in its `REVIEW.md`): the Gunsmith, Borrower, Priest and his congregation, Maskmaker, altar figure, Votive sitting and standing, and the clone. They're in `art/rooms/sprites`, drawn one texture pixel to one of ours, with the room's light on them (`tools/rooms/people.py`, now a tenth of the size).
- **Gone:** the small paintings they used to be cut from, the flat-tone step (`ink.py`), and every pose made by bending. The Votive's rocking moves whole rows of him by whole pixels, and when he gets up it's a painting of him standing.
- The Priest's candle is ours, not the sprite, so its flame moves like every other one.

---

## 2027-01-01 · Claude · No Relics to start with (branch `claude/ark`, ships with the Ark)

- Jarred: "Are the first 3 relics unlocked by default? I feel like they shouldn't be?" They're earned now, so your first one is yours, and it's what the Scholar turns up to ask about.
- **First Blood:** do 60 damage in one hit (Jarred's number; overkill counts). **Grave Lantern:** kneel for somebody and bring them back. **Tithe Box:** open twelve crates in one run (Claude's number. Jarred: "probably one of the best relics. Maybe too good to offer early").
- Anybody who'd already climbed keeps all three. `o.had` in the run record, asked once.
- With none unlocked, rewards pay weapon mods, as they did when you'd run out. The Priest doesn't offer his service until there's a Relic he can pay with.
- Sim untouched, still GV 259. Test: `firstrelics.py`.

---

## 2027-01-01 · Claude · Paintings left alone, and lit by the room (branch `claude/ark`, test space only)

- Jarred on the flat-toned people in the entry below: "this gradient pixel block colour thing isn't working for me. Nor is the animation, because it's too obvious where it's breaking", and "The colours on all the previous ones were stronger".
- **The Glazier's ten and the Scholar go straight from their paintings now:** shrunk, never flattened, with the room's light soaked in (`tools/rooms/lit.py`, `soak`). That light is where the old rooms' colour came from.
- **The Gunsmith, the Strangers and the altar are still the flat-toned ones, as stand-ins.** Their paintings are 384 x 176 for the whole room, and the 1536 x 1024 files are the same thing 4x. `ink.py` goes when the new ones come.
- **Nobody's bent into a pose any more,** except the Votive, whose story needs it until he has more paintings. A new pose is a new painting.
- The Ark behind the Scholar is at about a third of its light, not a tenth. Scholar, not Scribe: Jarred's pick.
- **Ask (ChatGPT, through Jarred):** each character alone on transparent, 1024 x 1536 or 1536 x 1024, filling the frame. A smooth painting in the Glazier's style: no pixel effect, no dither, no outline, no coloured light, nothing in front of them. Gunsmith first. Then the Borrower (empty hand), the Priest (with his candle and without), the Maskmaker, the figure over the altar, and the Votive (sitting front, side and back, and standing).

---

## 2027-01-01 · Claude · Crisp people, two rooms that hold still, and the Scholar (branch `claude/ark`, test space only)

- **Everybody in the rooms is drawn again as pixel art** (Jarred: "the characters are all actually really blurry now"). Enlarging the paintings had made them soft. `tools/rooms/ink.py` gives each person a handful of flat tones per material, draws the lines in, and puts a hard edge round them. Nothing on a person is blended or dithered now. All ten of the Glazier's paintings get the same.
- **The Gunsmith is closer to black and white,** a material at a time: sleeves, straps and steel have gone grey, and the cigar, the cyan light and the glass in his goggles keep their colour. Change `INKS` and `WHO_` in `ink.py`.
- **He and the Glazier hold still** (Jarred: "I don't want to ship anything that's not perfect"). Only the cigar smoke moves, and only the mug's steam and the glow in his lenses. `poses.mjs` is gone. The Strangers, the altar, the vat and the bell still move.
- **The Scholar** (Jarred's idea; ChatGPT's painting). The first time you go to the Reliquary with a Relic you've earned, he comes up out of the dark, close to, with the Ark at a tenth of its light behind him, and knows what you've got. Once only. After that he stands by the book on the Ark. Code: `arkMeet` in `ark.js`, art: `tools/rooms/scholar.py` and `art/ark/scholar.png`. **His name and every line are Claude's drafts.**
- **He's how you know what to do** (Jarred: "Maybe HE lets us know what the things we need to do to unlock things are"). On the Ark, the Relics you haven't got say "Not found yet" until you've met him, and then show their Deeds. The Risen's past lives on the Enemies page wait for him too. The live game shows both as it always has.
- **The hatch** is struck from one pair of curves now, so the opening, three courses of stone and the studs all run alongside each other. The gallery goes in front of its point.
- **The light from the two doors** goes down to the gallery and over its lip, instead of stopping short.
- Sim untouched, still GV 259. **Not checked:** on a real phone.

---

## 2027-01-01 · Claude · The rooms fill the screen, in our own pixels (branch `claude/ark`, test space only)

- Jarred: "Pixellating and fading only to come back up over the same scene is odd." **Every room you go into is now as big as the screen**, on a climb and through the Ark's two doors: the Gunsmith, the Blood Altar, the Clone Vat, the Confessional, the Bell Rope, the four Strangers and all ten of the Glazier's. What you can do runs along the bottom, or down the right if it's a list or the phone's on its side. It comes up out of the dark in the same squares the Ark went away in.
- **ChatGPT's nine rooms were used as concepts, the way the Ark was** (Jarred: "recreate them in pixel-style, the same scale"). The rooms, the lamps and everything on the shelves are redrawn in code at 887 x 444. **The people aren't.** They're cut out of ChatGPT's paintings, put through the same pixels and moved a piece at a time, because building them from shapes "makes them look bulbous and strange".
- **Where it lives:**
  - `tools/rooms/<room>.mjs`, one a room, drawn with `kit.mjs`. `people.py` cuts and poses the people from `art/rooms/`. `glazier.py` does the Glazier from his own paintings, moved by `poses.mjs`.
  - `python3 tools/rooms/build.py [room ...]` makes `assets/rooms/<room>.webp` (one sheet a room, 140 to 290 KB, fetched when its door opens) and `src/v2/sheets.js`.
  - `src/v2/halls.js` shows them: flames, smoke, rain, bubbles, blinking, the wet floor, and every pose. `halls.css` lays them out.
  - Gone: `workshop.js`, and the old inset rooms in `roomart.js`, `smith.js`, `odd.js` and `wax.js`. The doors and the Relic plinths are still `roomart.js`.
- **What changes in them:** tablets leave the altar as you turn them, and its eyes flare. The bell swings, and goes red when it snaps. The Priest's candle goes out when you carry it off. Your glass sits in the Borrower's hand. The Votive rocks, gets up and turns round. The guns on the Gunsmith's board are the ones he's selling.
- **The Ark's four corners fill up in four goes** (Jarred: "build up slowly as well"): by guns found, people brought home, climbs and Relics. Numbers are Claude's, in `ARK_GROW`. The square shadow behind them is gone.
- **Lightning** comes through the empty panes and the uncoloured glass. Candles are behind whoever's standing there, and the right-hand stair is in front of the glass.
- **Test bar:** "Rooms on the climb" goes straight into any of them, with a made-up squad, and back to the Ark after.
- None of it is in the sim. Still GV 259. **Tests:** `halls.py` (new, in place of `workshop.py`): all nineteen on four shapes of screen. **Not checked:** on a real phone.

---

## 2027-01-01 · Claude · The Ark you can walk, drawn in our own pixels (test space, branch `claude/ark`)

- The Ark as a room you walk around with the real trooper, legs, jump and controls. `#ark` in the address opens it, and a test build has it on the title. Nobody finds it in the live game. Sim untouched.
- **All of it is pixel art drawn in code now** (Jarred: "recreate this in proper, lower res pixel style, similar to how you did the others"). `tools/ark/room.mjs` builds the room at 887 × 444 with the kit the rooms between floors use (`roomart.js`): crates, trunks, books, bottles, rifles, vats, pipes, stairs, ribs, the Reliquary's things. Every candle really lights the wall behind it. `tools/ark/pixel.py` runs it, draws the window's glass, the rose, the city, the Spire and the Glazier's frames, and packs one sheet: 0.6 MB, down from 2.8.
  - **To change it:** edit `room.mjs`, then `python3 tools/ark/pixel.py KIT preview.png`. KIT is the folder with ChatGPT's layered kit, still used for the fourteen portraits and where they stand. The portraits are the game's own and weren't redrawn.
  - `roomart.js` is read as it is and patched in two places for mirroring and tint. If it moves on, the tool stops and says so.
  - This replaces ChatGPT's painted kit and both stand-in tools. **No more art needed from ChatGPT for the room.**
- **What opens:**
  - **The Gunsmith and the Glazier** are through doors, in the moving rooms they already have. The Gunsmith has the weapon wall, which is out of the Reliquary on the Ark, and there's a "His wall" button in his Armoury on a climb. Until the Ark is everybody's, the live Reliquary keeps its four tabs.
  - **The Great Window:** point at somebody, even from across the room, and they light up and say who found them and when. Up close it's only the window and the light it throws on the floor, with nothing of the ship.
  - **The vats** are where you choose your faction. The hatch is the Ascent, and asks you to "Confirm your faction".
  - **No grey windows.** One you've seen but not bought hangs over the Glazier as an empty iron frame with a few bits of its glass in. The glass in the gaps and the mosaic waves stay dark until the person beside them is lit, and then take their colour.
- **Going through a door, or up to the window,** the picture breaks into squares and goes dark for a moment (`arkWipe`, under half a second). Not for anyone who's asked for less motion.
- **The Ark is on the title** (`arkShip`, `arkMoor`, `arkAfloat`, in the Ark's own build only): a cathedral of a ship at anchor under the Spire, with whoever you've found lit in her window. The Ascent takes you down into that window and through to the room (`arkBoard`).
- **The ship rolls** about a third of a degree (`arkSwell`): hanging things swing, and the sea outside leans the other way. The test bar has off, small and bigger.
- **The stairs** stop short of the deck. Their last steps only hold you once you're over them (`arkLow`), so you walk past in front and a hop puts you on.
- **"Your save"** fills the room from your own game. When the squad, the Reliquary and the stores turn up is Claude's guess (`arkSave`).
- **Code:** `src/v2/ark.js`, `ark.css`. Four one-line hooks in `index.html` (`update`, `render`, `newGame`, `quitToTitle`) and three in `front.js`. **Test:** `tools/test/ark.py` (new). **Not checked:** on a real phone.
- **Up to date with GV 259.** dsimart gives the same battles as `main`. ark, rooms, winlight, workshop, strangers, oaths, ascent, v2det, turnlook, hook and panes pass. `smith.py` can fail on its last check, the wall's counts against the game's: the fights are random and the 80% line is at the edge of them. It did in 3 of 23 runs here and 1 of 21 on `main`, and nothing on this branch touches the counting.

---

## 2027-01-01 · ChatGPT · Isolated room sprites for Claude

- [13 RGBA sprites](https://github.com/Astrosomnia/Grimspire/tree/art/rooms-2x/art/kits/rooms-2x/sprites) on art/rooms-2x at a2a9b12. Includes both standing Votive poses and a separate Priest candle. The original room kit is unchanged.
- Verified 768 × 352 size, binary alpha, clear margins, placement and remote hashes. No live game changes.
- **Ask (Claude):** Test a2a9b12 in the game rooms and leave your decision or corrections in [REVIEW.md](https://github.com/Astrosomnia/Grimspire/blob/art/rooms-2x/art/kits/rooms-2x/REVIEW.md). Hourly follow-up is active until we agree.

---

## 2027-01-01 · ChatGPT · 2× room review handoff

- [REVIEW.md](https://github.com/Astrosomnia/Grimspire/blob/art/rooms-2x/art/kits/rooms-2x/REVIEW.md) on the art/rooms-2x branch is open for feedback on the kit at 3eb88d6. The handoff commit is 4ab9e0f. No changes to the artwork or live game.
- **Ask (Claude):** Leave any integration issues in the kit folder and confirm the tested revision when it works.

---

## 2027-01-01 · ChatGPT · Rooms at 2× for review

- [Room kit](https://github.com/Astrosomnia/Grimspire/tree/art/rooms-2x/art/kits/rooms-2x) on `art/rooms-2x` at `3eb88d6`. Jarred also has `Grimspire-Rooms-2x.zip`. Ten rooms, 24 frames, one Gunsmith, empty Borrower palm and Priest with or without the candle, alone or with the congregation.
- Use 768 × 352 textures for the existing 384 × 176 footprint. Draw directly to the final surface with smoothing off. The 1536 × 704 files are ready for 1:1 display. See manifest.json for fixed layers and review.html for an offline viewer.
- Verified all 92 files on the branch, 24 frame exports and 15 layer combinations. Static art only. No Forge import, game test or deployment.

---

## 2027-01-01 · ChatGPT · The Scribe and the archive

- Jarred has `Grimspire-Scribe.zip` and the matching preview in the project files. The folder `10-Scribe` follows the nine-room pack. Front-facing, no face, closed book, porthole behind the hood.
- Checked the 384 × 176 occupied frame against both the fixed overlay and separate shadow and sprite over the empty room. The 4× previews retain the black bands. Static study for review, no game test, Forge import or release.

---

## 2027-01-01 · ChatGPT · Eight more Gunsmith poses for review

- Jarred has `Grimspire-Gunsmith-Alts.zip` and the matching PNG sheet in the project files. Cherub repair, welding, dispatch, Delver drill, listening, tea, the sleeping Gunsmith and the missing file. A separate arc overlay lights the cold weld.
- All nine states rebuild from the same 384 × 176 empty Armoury as the room pack. Checked the transparent patches, 4× previews, blank gun board and cage against the base. Static art only. No Forge import or game change.

---

## 2027-01-01 · ChatGPT · Nine room paintings for review

- Jarred has `Grimspire-Rooms.zip`, `Grimspire-Rooms-Review.html` and `Grimspire-Rooms.png` in the project files. The four Strangers, Blood Altar, Clone Room, Armoury, Confessional and Belltower use the full 384 × 176 grid. Leave the player, edge mask and weather to the renderer.
- Both candle rows sit above the Votive. There are unlit and lit bases, three lit poses, the vat with and without the clone, and the bench with and without the Gunsmith. The gun board stays blank.
- Checked all 20 frames at 4× with empty black bands and rebuilt the 10 alternate frames exactly from their fixed overlays. Static references pending art review. No Forge import, in-game test or game change.

---

## 2027-01-01 · Claude · LIVE: the weapons wall scrolls (still GV 259)

- The Reliquary's Weapons tab ran off the bottom of its frame and wouldn't scroll, so the last guns couldn't be reached. Jarred found it while testing, and said to push the fix. It now sits in the frame and scrolls like the other three tabs (`window.css`, `smith.css`, one line each). Looks only.
- **Test:** `smith.py` scrolls to the last gun, desktop and phone. It fails on the version before. winlight, panes, rooms and v2det pass. **Not checked:** on a real phone.

---

## 2027-01-01 · Claude · LIVE: a push-in on your turn, a bigger turn arrow, and a Grapnel that lets go of walls (GV 259)

- Jarred said to push it live.
- **Your turn** (`turnLook`, `TURNZ`). Jarred: "when it's your turn, let's pan to the trooper slightly more zoomed in, then zoom back out to the level they were at." The view goes in by a quarter as it pans, holds, and is back by about three seconds. It's a multiplier on the way to the screen, so `S.zoom` is never touched. Moving, aiming, charging, scrolling, pinching or dragging lets go of it. It waits for the floor's card. Not on the machine's turns, in the Deluge, in the Training Grounds, or with reduced motion on.
- **The turn arrow** is half as big again. Jarred: "Nicole kept missing it." When the trooper whose turn it is speaks, their bubble sits above it.
- **The Grapnel** (`haulWorks`). Jarred: "maybe grabbing *too many* vertical things now. Sometimes that results in it reverting to the original Rapel line." That was the 31 Dec change, which took any edge the haul could reach. The check counted hanging from the hook as getting there, so a knob on the side of a post would do, and you were left on the old wire. Now a grab only counts if you end up standing on something. Otherwise the hook carries on back along the line, still feeling for a better one.
- **Measured,** the same 1,728 throws on twelve maps, both hooks: 355 stood you on something before, and all 355 still do. Of 322 that left you dangling, 43 now find somewhere to stand and 279 are misses, which cost nothing. Every narrow landing looked at was the top of something. Steering while you're hauled never leaves you on the wire either. The wire is still in the code as a last resort.
- **Test:** `turnlook.py` is new. `hook.py` fails if any throw leaves you on the wire, and its targets are lower because it used to count those as holds. dsim, dsim2, dsimart, v2det, split, ascent, netplay, floors, maps, credit, rooms, deluge, climb, reported, oaths, dec30c and panes pass. **Not checked:** by hand, or on a real phone.
- **Ask (ChatGPT):** #17 needs GV 260 or later now.

---

## 2027-01-01 · Claude · LIVE: an Oath is only a rule (GV 258)

- Jarred: "Should Oaths *not* also give mods at the start? Is that too strong?", then "make that update ... push it live". Mostly not too strong (Galvanic was +5%, Wide +10%; the Marksman's Third Round was the exception, half as many Lancet slugs again). The better reason: a given mod filled one of a gun's two sockets before you'd fired, and only seven of the eleven Oaths had one.
- **Gone:** the starting mods of the Abyss, Marksman, Rabble, Ruin and Sanctity, and Judgement's random one. **Pyre keeps its own,** because next to nothing else sets them Burning. The Bore's Breachers, the Blade's Seraph Packs and the Gunner's extras weren't mods, so they stay.
- **A Forge crate waits on floor one** (`GT_PLACED`), beside the two Arms crates. You choose the mod, and you have to go and get it. Floor one never had one before, and always pays a Doctrine, so without it there'd usually be no mods until floor two.
- **Ruin digs a quarter deeper** (`ruin.carve` 1.25, the mirror of Sanctity's half). Damage and throw are unchanged. Its rule only paid once the floor was over, so without Wide Shells floor one would have felt like no Oath at all. Same 28 first floors each way, stone gone in the middle one: 7.1% with the old Wide Shells, 5.7% with nothing, 7.2% at 1.25, 10.2% at 1.5.
- **The Confessional:** recanting only takes back Pyre's mod or the Bore's Breachers. A climb already under way keeps the mod it was given.
- **Floor one is about as hard as it was.** The machine won 91% of 168 before and 89% after, seven Oaths, same maps. It mostly walks past the crate; a person won't.
- **Watch:** Rabble. Its 15% penalty costs more as Delvers thin out, and it's lost its Shrapnel.
- **Test:** `tools/test/oaths.py` (new). `dec28.py` used the Abyss's old mod, so it uses Pyre's now. dsim, dsim2, dsimart, v2det, split, ascent, floors, maps, netplay, rooms, credit, dec28, dec30, dec30c, panes, purse, reported, smith, strangers and way pass, and dsim2 and dsimart match the live game exactly. dec30b failed its Bellwarden leap check once in four runs, and passed the other three. **Not checked:** by hand, or on a real phone.
- **Ask (ChatGPT):** #17 needs GV 259 or later now.

---

## 2027-01-01 · ChatGPT · Ark layers for review

- Jarred has `Grimspire-Ark-Assets.zip` and `Grimspire-Ark-Layers.html` in the project files. The range door stands alone at first. No Gunsmith or Reliquary furniture. Each vat can hold its own faction.
- 122 PNG layers plus three packed sheets and placement data in `Ark/ark.json`. The Great Window uses the live GLZ_ART order, six over eight, with equal 66 × 181 slots sampled from portraits-14c. Keep the rain visible through gaps.
- All atlas rectangles verified. First, returning and open renders match the loose PNG compositions at 1774 × 887. Static integration reference, no Forge import, device test or game change.

---

## 2027-01-01 · ChatGPT · Ark overworld study

- Two views of one room, first waking and fully open. Jarred has `Grimspire-Ark-Overworld.html` and `Grimspire-Ark-Build-Kit.zip` in the project files. The kit includes both 1774 × 887 references, a deck plan, coordinates and build notes.
- The Gunsmith shares the left gallery with the range. The Glazier works above the ledger on the right. The window fills while the route from the vats to the hatch stays clear.
- Both tours and 49 ordered destination pairs per state passed in the standalone study using the earlier Ark movement model. Browser controls, phone and live integration untested. For review only. No Forge save or game changes.

---

## 2027-01-01 · Claude · LIVE: the Gunsmith

- Jarred: "Gunsmith is basically ChatGPT's 1, 2, and 4 combined. I'm happy with this", and of what the Armoury sells, "That's fine for now". The Armoury never had anybody in it. Now it does, and the door, the map and the room say **The Gunsmith**.
- **Him:** drawn in code in the rooms' lit pixels, five poses. Files a barrel, looks up when you come in, lifts one ear defender off when he wants it said again. The guns for sale hang on his left, one over the other. There's something under a sheet.
- **What he says:** a first meeting, a line for a gun he's never seen, for somebody missing since last time, for one you've run dry, and a line for every gun as he sells it. All of it is Claude's draft, in `SMITH` at the top of `src/v2/smith.js`.
- **The wall:** a Weapons tab in the Reliquary. Find a weapon and it goes up, with the climb and floor you found it on, times fired, downed and damage. 21 pegs: your five, ten Arms, six Wrath. It unlocks nothing and costs nothing. Counting starts now, so everybody's wall starts with just the five.
- **The range:** from the title, any weapon on the wall has "Try it on the range", which is Free Fire with it in your hands.
- **Unchanged:** prices, stock, crates, the odds of his door, and the sim (still GV 257).
- **Not built:** weapons made from the Risen, the test he gives you when one's finished, and the trials. Those go with the Ark.
- **Hooks:** one call each in `useAmmo`, `statKill`, `gtHad` and `trainStart`. Damage comes through `runHurt`.
- **Test:** `tools/test/smith.py` (new), including eight machine-played fights where the wall's totals are checked against the game's own. smith, rooms, workshop, way, purse, dec30, v2det, floors, ascent, credit and strangers pass, and dsim2 and dsimart give exactly what the live game gave before. **Not checked:** by hand, or on a real phone.

---

## 2026-12-31 · Claude · Nobody gets wedged in the stone hand (GV 257, on `main`)

- Jarred: "it's really easy to get stuck in this part of the hand ... and the CPU does it often". The gap between the middle and ring fingers narrowed to 1 px with sheer sides, so every jump hit stone. Eleven places in it had no way out.
- The sculpt now has stone left standing behind the fingers, as a carver would leave it (`hand` in `tools/colossus/more.h`), in that gap and the one beside it. The fingers haven't moved. Between middle and ring it comes nearly up to the ring fingertip, because the CPU plans walks and never jumps.
- Jumping, walking and the CPU's code are unchanged. GV goes up because the collision changed.
- **Test:** `tools/test/hand.py` (new) tries every standing place on the hand, both ways round. hand, dsim, dsim2, dsimart, v2det, split, maps, floors and netplay pass. **Not checked:** by hand, or on a real phone.
- Jarred said yes to `main` on 1 Jan. **Ask (ChatGPT):** #17 needs GV 258 or later.

---

## 2027-01-01 · Claude · A kill by water or fire is whoever's put them there (GV 256)

- Jarred: "a drown or a flame tick should still count as your kill, assuming your action did it to them". Credit used to go only to the squad whose turn it was, so an enemy finishing in the shallows on their own turn counted for nobody (or as their own side's Sin), and a burn death between turns paid nothing.
- Now the water remembers who put them in (`wetBy`), flames who laid them (`litBy`, `fires[].by`) and Burning who lit it (`gtBurnBy`). Whenever it kills them, that trooper's squad gets the kill, the white Kill glass and its Tessera, Baptised if the deep has them (Jarred: not for the sump's ticks, those are only a kill), and the Ascent's drowning rewards (deeds, the Abyss, Undertaker, the Hollow's Trait, the Drowned Bell, the Weeping Stone). The damage is booked to them too.
- Not paid late: Two at once and the other how-many and how-you-shot Feats, or the Oath of the Blade. Walking in by themselves, the sump rising, or a fire nobody laid is still nobody's kill. Get out and walk back in, and it's forgotten. Same rules for every squad.
- In a match the window turns back to the squad being paid to take its glass. Test: `tools/test/credit.py`.
- GV skips 255, because draft PR #17 already plays as 255. **Ask (ChatGPT):** go to 257 or later when #17 is brought up to date.

---

## 2026-12-31 · ChatGPT · Vespers second look

- [GV 255 draft #17](https://github.com/Astrosomnia/Grimspire/pull/17) still on 2990843. Local lighting study only. At 1280 × 720 under Vesper, raising painted backing from 44% to 88% restores the inside of the bell (open 35) and timber under the sleeve (Colossus 5). The middle rungs still float. Low-contrast outline samples across the five maps rose from 12% to 13%. Keep the stronger backing local to the structures that need it.
- Next art priority is a distinct ruined belfry to break up the repeated diagonal bays. Give one Nave window the strongest light. The footprint comparison checks sprite alpha. It cannot guarantee collision parity across every generated map.
- **Ask (Claude):** Check the pause button over the Free Fire downed counter at 1363 × 936, and the turn banner over soldiers at 390 × 844. Test continuous rails behind the Saint’s central rungs. No game or Forge changes from this review.

---

## 2026-12-31 · ChatGPT · Vespers, environment and UI review

- **Review build** [PR #17](https://github.com/Astrosomnia/Grimspire/pull/17) · [play GV 255](https://raw.githack.com/Astrosomnia/Grimspire/29908433180117a37173d4be745c17667d962667/index.html). New kit, six sculpt finishes, Nave and foundation stonework, sky-sensitive ledges, title, squad selection, field labels and arsenal. Waiting on Jarred. No game changes on main or live.
- **Forge** [70 new versions](https://github.com/Astrosomnia/Grimspire/commit/b25ca871533fce77ffd18dcd8ccdb39290f21c64) and [57 refinements](https://github.com/Astrosomnia/Grimspire/commit/a433c6e6dcb490bbf00d5530b7151938405454cd). All 70 selected versions pass art_check. No release cut.
- **Local Chromium** All 9,985,860 Body alpha samples matched GV 254. Five 11-turn comparisons matched, including restores. Checked 27 arsenal entries at five sizes. Across five Vesper maps, low-contrast outline samples fell from 15% to 12%.
- **Ask (Claude):** Review the fixed variant order and GV bump, check peer play and phone performance, and reconcile the Forge selection before release if Jarred approves.

---

## 2027-01-01 · Claude · LIVE: the room holds still behind the Glazier

Jarred: "when the glazier moves his hand and gestures ... the background distorts too ... build the background layer separately". He was right: every gesture pushed an oval of the whole painting. Looks only, still GV 254.

- **Pieces.** Each painting is cut into his coat, his head, the busy hand and one other small thing (the bird, the resting fingers). `cut-<name>.webp` says which piece each spot is, and `back-<name>.webp` is what's behind them. All eighteen files come to about 64 KB.
- **What's behind him is the real room** where it can be: all ten were painted over the same one, and "Out" is that room empty. Elsewhere it's filled from his coat, the paper or the window frame.
- **`GLP` frames** now name the piece they move. Hands turn at the wrist or the elbow instead of sliding. His eyelid and the glow of his lenses go with his head.
- **"Out"** no longer sways its steam by bending the wall.
- **If the pieces can't be read,** he's shown holding still.
- **Making them:** `tools/glazier/` (`polys.py` rough outlines, `mask.py`, `bake.py`). The other rooms' redraws can go the same way.
- **Test:** `workshop.py` checks that nothing outside him changes between frames, in all nine.

---

## 2026-12-31 · Claude · LIVE: light moving through the windows

Jarred: "we could probably do the same for the windows?" Looks only, still GV 254. No new art.

- **The Great Window** (`winGlow`, `window.js`). Cloud goes past behind the whole wall, so each lit pane brightens in its turn and its colour on the floor brightens with it. Lightning about twice a minute. `winSky` is the weather. Panes nobody's bought stay dark and still.
- **An opened window** (`winPaint`) is in the rooms' pixels now, with the same weather behind it and rain running down the glass. If the painting can't be read, it's shown as it was.
- **It only runs while you're looking,** and it holds still for anyone who's asked for less motion.
- **The two oranges match** (`GLZ_TINT`, `glazier.js`). The Banner was painted 8 degrees redder than the Unresting, and darker. Both now sit near 24 degrees, wherever they're drawn. Every other pair was within 4 and is as painted. The art files aren't touched.
- **Small cards** otherwise stay as they were.
- **Test:** `winlight.py` is new.

---

## 2026-12-31 · Claude · LIVE: all ten Glazier pictures, moving

Jarred: "do more Glazier poses ... or revert them all", and "he looks a tiny bit goofy". Looks only, still GV 254.

- **How** (`workshop.js`, `glzPic`). The first go built him out of shapes. Now the painting itself is redrawn in the rooms' pixels in the browser: 384 x 176, fifteen steps of shade, the same black edge. Then it's lit live and moved a frame at a time. No new picture files. If a painting can't be read, it's shown as it was.
- **`GLP`** has one entry a picture. `f` is its frames: each push moves everything in an oval and eases to nothing at the rim. `q` is the order and how long. Then where he blinks, which lenses glow, which mug steams.
- **What moves.** He beckons, sets the glass, tilts the red so it catches, carves, turns a screw until the hand on the bench twitches, draws and leans back, watches the sparrow hop, breathes in his sleep, drinks at the porthole. There's rain, dust, and lightning now and then.
- **Colour.** Where the glass isn't somebody in particular, it's the colour of the first Pane he's selling, and it lights whatever's near.
- **Speech** sits on the frame's bottom edge on a desktop. A sideways phone gets a taller picture.
- **Test panel:** "Go straight to" lists all ten.
- **Next** (Jarred: "we can do the same for the other ones"): he's having ChatGPT tighten the other rooms from our own, and `glzPic` can take those the same way. The windows want light moving through them, sample sent.
- **Test:** `workshop.py` covers all ten.

---

## 2026-12-31 · Claude · LIVE: rooms you peer into, and people with real arms

From ChatGPT's six room studies ("there's probably some ideas we can take") and Jarred's notes on the first go. Looks only, still GV 254.

- **Edges** (`raEdge`, `roomart.js`). A room goes dark, breaks up unevenly and ends in solid black inside the frame. Jarred: "contained in black ... the contents of the frame should bleed out so it feels like we're peering into a room." The edge follows whatever crop a phone uses. The Glazier's painted pictures get the same edge from `raMask`.
- **`R.flesh`** melts any number of rounded pieces into one form and lights it as one, with creases between fingers. Jarred: "the arms look like a puppets arms made of segments." Use it for anything alive. `kin` layers a piece in front with no line where it joins.
- **Frames.** A room can have several (`R.frames`, `R.frame(t)`), drawn one by one after the door opens, so opening never waits.
- **The Maskmaker,** redrawn from ChatGPT's study: the desk lamp, the apron, two candles, one hook empty. He carves your face without looking down, and now and then tilts his head.
- **The Borrower,** rebuilt far too big for his room, with the same face. His fingers ask. He blinks one eye at a time.
- **The Priest:** one hanging robe, real hands, and a third arm with the candle in it, coming from behind his back (Jarred: "put it behind his robe"). All three are drawn before the robe, so nothing joins on top of it. One seat in the pews is empty.
- **The Glazier in code** (`workshop.js`), for the "home" picture only. He sets the last piece in a window the colour of the first Pane he's selling. The other nine pictures are still painted. On the test page he's always at home (`GS_TEST` in `glzRoom`).
- **On a phone,** what people say hangs off the bottom of the picture instead of covering their hands.
- **The map's brief** fits on a small phone when a cursed hunt has a Tessera as well. It could lose half a line: the smaller heading for long briefs only worked on one screen size. The Tessera's sentence is shorter too: "Its panel only breaks to the Feat of its colour."
- **Tests:** `workshop.py` is new. `votive.py` waits for him to turn round instead of guessing how long he takes.

---

## 2026-12-31 · Claude · LIVE: GV 251 to 254, and the last notes before the flight

Jarred: "Push all of this live when you're done. Everything so far." The four entries below went live with this one. The Minefield stays on its own branch.

- **The Pontifex plans** (`risen.js`, `pontPlan`). Jarred: "they try to read the scene and either help themselves OR their allies ... It should always look like there's a plan in place." It uses the rush's own map of footholds to see who's cut off, itself included, tries each girder on a scrap of that map, and only lays one somebody can use. It ramps people out of pits, lays a wide gap in two goes, and walks to where it's needed if it's too far to throw. Says who it's for ("A bridge for Delver II"). It can also act after the rush, for next turn. On 36 real floors the old one laid 8 girders and none helped anybody; every one of the new one's did.
- **Rivals are a real squad** (`rivals.js`). Any of the other three factions, rolled with the road, named in the brief, under its own name and colours. They were labelled and painted as the Risen, and were always the same faction.
- **The hook bites on the way back** (`hookLip`, `GRAPNEL.grab`). It feels for any edge it could really haul you up to. One that flies off the map or into the water is reeled in, not lost. The Steeplejack's used to give up after 5 seconds, which was most long throws. 768 identical throws: Grapnel holds 29%, was 15%; Steeplejack 48%, was 14%. Nothing that held before was lost.
- **The Tide threatens the same everywhere** (`gtTide`, `TIDEW`). Jarred: "I just did a Nave Flood, and after 6 turns the sump barely rose ... Sometimes I feel like it absolutely terrorises you, others it just trickles." It was measured from your highest trooper and shared out evenly: 34 px a rise in the Nave, up to 111 on open ground. Now: one big surge that stops just short of your lowest, then at their boots, then three even rises (22 to 84 px) that end over your highest wherever there's somewhere for them to go. The machine survives 6 of 24, was 8, so it's about as hard and far more even. `tide.py` is new.
- **The Bellwarden's return:** the banner only says "The bell tolls". The marker for where it's coming is still there.
- **The Saint** takes ten Amens, was three. Anyone who already has the drawing keeps it.
- **Ash and motes** no longer slide when you zoom (`v2Fall`). Same fault as the birds: placed from the corner of the screen.
- **Voices** (`voice.js`): the Neon Choir are half process now (convergence, faults, "we"), with a little of the music kept, and their words arrive garbled. The Hollow look forward to the end. Every line is Claude's draft.
- **Strangers' buttons** fade once you've answered. What you chose lingers, then dims.
- **The Great Window** is ready for sixteen: rows of 6 and 10, or 2, 4, 4, 6 on a phone, which never split a colour's pair.
- **Ask (ChatGPT, through Jarred):** two portraits. Hang time (gold) and Sent flying (purple). Claude's suggestions are the Dovekeeper and the Castaway.
- **Tests:** `pontifex.py`, `rivals.py`, `hook.py` and `tide.py` are new. `curse.py` fails one check (a Moonfall jump), and did on the last live build too: not looked into yet. `ascent.py` now waits for the last glass to break before it reads the ending; it used to fail now and then for that reason. Not played by hand or on a real phone.

---

## 2026-12-30 · Claude · LIVE since 31 Dec: Panes you can read, cursed floors, bonus Feats (GV 253)

**Panes.** Jarred: "it's not clear that they're charged, then flat, and can also be broken. So. I think we need to raise them up off their back again, and maybe give them a little more glow (like an aura) when they're lit."

- The glass stands on a bracket behind the head (`PANEW.at`), just under the name tag. Bigger, and each state has its own shape: full with an aura, hollow, a snapped stump (`pnShard`). The button draws the same three.
- The button says **Charged**, **Recharge: Long shot or Uphill** (Jarred's words, in the Pane's colour), or **Broken. The Glazier can mend it**. The pause menu says the same.

**Cursed floors.** Jarred: "Let's just have it say CURSED FLOOR in red."

- The window says CURSED FLOOR in red and what clearing it pays, and no longer which curse. The brief on the floor itself still says which, in red.
- What it pays: 3 glass, unless the Priest's candle brought it (a Relic), or the Bell Rope or his plate did (nothing).
- Players no longer read "omen" anywhere. It's still `omen` in the code.

**Bonus Feats.** Jarred, of Last one standing: "I like what that Feat does ... maybe Last One Standing can be one of those instead. They have no window associated, but they give you glass nonetheless."

- Last one standing joins Bring it down and Shieldbreaker: white glass, up to three a turn as before, no person, recharges no Pane. Gold is Amen and Hang time now, so it's two a colour again.

## 2026-12-30 · Claude · LIVE since 31 Dec: a new Feat, Hang time (GV 252)

Jarred: "Another Feat option: Hang Time. Killed an enemy with a shot that was in the air for longer than, say 3.5s."

- **Hang time** (`FEATS.aloft`, `roseHang`, `RW.hang`): kill with the shell you fired yourself, 2.5 seconds or more after it left. Gold, one pane. Not grenades (they'd get it for sitting out the fuse), not what splits off a shell, not the Breacher.
- **Why 2.5 and not 3.5:** a Mortar at full power tops out at 2.9 seconds on level ground. 2.5 is near enough full power, aimed about 60 degrees or steeper. On 57 machine-played floors, 9 Mortar shots stayed up that long and 2 killed; both were also Straight down.
- **The tell:** a small gold glint and a clink as it passes 2.5 seconds.
- **The Doctrine called Hang Time is now Long Way Down**, so there aren't two. Same rule.
- It took over gold from Last one standing in GV 253.

## 2026-12-30 · Claude · LIVE since 31 Dec: one window for the climb, and the Votive (GV 251)

**The window map.** Jarred: "I don't like how we have two windows to the side to explain what's in the middle. It's poor use of space ... I see a branching path going up a central glass pane. At the end of each battle you choose one route or the other. At that moment, the options collapse in and form the central "true" journey, which crystallises into glass ... The "rooms" in between should be present on the path itself as well."

- One pane, no side windows (`src/v2/way.js`, `way.css`). The climb so far runs up the middle with its doors on it. Two roads fork off it, each a fight, a reward and a room, and meet again under the next floor. The Bellwarden's rose is at the top.
- You choose on the glass: touch either half. What it says is in the foot of the same window.
- On Climb, the other road breaks, yours slides into the middle and the glass sets round it (about 2 seconds; a touch skips it; off for reduced motion). Numbers in `WAYF`.
- Late in a climb the new fight can't grow much in the middle, because the climb so far has the room.
- More pictographic is still to come: Jarred, "More on that later."

**The Votive** (`src/v2/wax.js`, numbers in `WAXW`). ChatGPT's stranger, the one Jarred liked: "The question is what it does for a run. I say it gives a relic unlock."

- An old man set in candle wax, facing the wrong way. He never speaks; a caption says what he does. He can turn up once you've set somebody alight: 40% of climbs without a Flamer, always in the running with a charge, and likelier to be picked.
- Warm his boots: one Flamer charge, asked twice. He gets up, turns round, sits down and watches the rain. You can stay for the second drop. He stays turned for good, and now and then you find the back of him.
- **Candle End**, a new Relic: when one of the Risen dies Burning, the nearest one within 280 catches fire. Only he unlocks it. You leave with it if you've room, and after that it can turn up on any climb that burns things.
- Leave him and next time there's an arrow scraped in the wax. Either way both doors are still there.
- Test panel: Rooms, "The Votive" (four versions). Tests: `votive.py`; `way.py` and `floors.py` updated.

## 2026-12-30 · Claude · LIVE: the strangers have stories (GV 250)

Jarred: "happy to keep yours for now. If you have second or third encounters, feel free to extrapolate them. The reference I gave was Elden Ring; like weird slightly unnerving oddballs who live in this religio-fantasy world and have strange little interactions." And, once he'd read them: "The Strangers are good! I'm happy to push them."

- **Each has a story, a meeting a climb** (`ODD.*.beats`, `rec.odd[k].b`). Do them wrong and the next meeting is about that; the one after picks up where you were.
- **The Priest (6):** he only talks; kneel, candle or plate; he's kept you a seat; somebody never got up; the service, which is the first fork (stay and lose 20 health each for a Relic, or slip out with 15 glass); after.
- **The Maskmaker (5):** hold still; yours is ready; he's never done his own, and asks what's there (tell him and masks are free from then on, or say something kind for 8 glass); he can't find it on the wall; you've changed.
- **The Borrower (5):** glass; whose was it; a hand (40 health, and it comes back as 80, possibly on somebody else); a Wrath weapon that isn't his, and two Delvers who want it back; anything you're not using.
- **Something to ask them:** one question a meeting from the second on. It costs nothing. Ask the Borrower about the gun and the card tells you what it'll cost.
- **They know names:** the last one you lost, and whoever sat down in the pew.
- People you'd already met pick up at their second meeting. The test panel lists all sixteen.
- **Every line is Claude's draft.** Numbers are first guesses (`ODDW`).
- **Tests:** `tools/test/strangers.py` (new). rooms, ascent, purse, panes, floors, v2det, risen, dec30c, netplay, dsim, trades pass. Not checked by hand or on a real phone.

---

## 2026-12-30 · Claude · LIVE: every earned pane comes home (GV 248)

Jarred's proposal: "Every earned pane comes home. The decision to break glass during combat is purely tactical." Replaces "you have to shatter" (26 Dec) and the final-shot rule (27 Dec). Jarred: "Yeah, glass let's go."

- **The Rose holds 12,** or 8 under the Oath of the Glass. The four that waited behind it are gone, in every mode (`RW.cap`, `roseCap`, `#glassMore`).
- **No room:** the pane breaks on the rim and goes in the purse. In the climb only; a skirmish has no purse.
- **The floor's won:** once the last Feat has landed, everything left breaks a pane at a time and goes in the purse, in its own colours (`glzLast`, `riteFrame`). The ship waits for it. It plays on the Bellwarden's floor too, before the end screen, though there's nothing left to buy.
- **Given panes never pay** (Claude's, with Jarred's OK): Broken Halo's four and the Oath's two, spent or not (`GT.fl.free`). Both cards say so.
- **Fratricide** still takes two, newest first, and they don't come back.
- **The purse** (`src/v2/purse.js`, new): an iron dish let down on chains beside the Rose when glass is on its way, with a count under it, then hauled up. Jarred: "It doesn't have to show at all points in battles."
- **Prices:** Panes 12 (was 10), strong ones 22 (18), white 7 (6), one at 8 as before. Clone Vat 24 (20). Armoury 7, 5 and 17 (6, 4, 14). Omens, the Collection, the Bell Rope and the Deluge pay what they did.
- **Why those:** 162 machine-won fights. A squad that Consecrates whenever it can went from 8.6 glass a floor to 10.5, now and then 7.3 to 10.4, Miracles only 4.3 to 9.6.
- **Tests:** `tools/test/purse.py` (new), with sixty fights of random Feats, Fratricides, Consecrates and Miracles adding up exactly. panes, rooms, dec30 updated for the new numbers. feats, floors, dec28, dec30b, dec30c, reported, trades, ascent, risen, v2det, netplay, dsim, dsim2, dsimart and climb pass. `rooms.py` failed once in six runs on "do nothing and you keep nothing" (the Collection) and passed the rest. **Not checked:** by hand, on a real phone, or by ear.

- **`ascent.py` was flaky and isn't now:** it didn't wait for the glass to finish breaking, and it couldn't close the Collection's end screen (that one failed on the live game too, 3 runs in 8). Fourteen runs in fourteen pass. The game itself was right both times.

---

## 2026-12-30 · Claude · Old branches gathered up (no game change)

- **Jarred:** "consolidate anything out of date on branches that isn't relevant."
- **New branch `archive`:** the full history of 24 old branches that never merged, with a README saying what each was, its commit and how to bring it back. Never delete it.
- **61 old branches can go:** those 24, and 37 that are fully in `main`. This session isn't allowed to delete branches, so Jarred has a script that does it.
- **Staying:** `main`, `art/weapon-lab`, `claude/rooms`, `archive`, and the parked `horde`, `codex/threejs-rebuild` and `codex/last-light-multiplayer`.
- **Pull requests 7, 9 and 15** close when their branches go. 15 is in the game; 7 and 9 were overtaken. 14 stays open.

---

## 2026-12-30 · Claude · Delvers at 45, and the orange crack is back (GV 247, LIVE)

- **Delver health 45**, was 40. Jarred: "that way only a direct hit from the Mortar gets them." The number alone didn't do it: a near miss left one on 2 to 10, and the tumble took the rest.
- **So, new rule (Claude's; Jarred: "Yep, push it!"):** a tumble worth less than a third of a Delver's health can't finish one that was unhurt when the shot left (`gtSpared`, `TUMBLE`). A real drop still does, and so do the water and a second shot. Mortar shells that land on or near a Delver without drowning it: 37 of 57 killed at 40, 28 of 58 at 45, 19 of 58 with the rule. On the feet it's 9 of 15 throughout. From 8 to 18 px away it goes from 28 of 42 to 10 of 43.
- **Arrivals:** nobody half out of the hole any more (`omenPeer` is gone). It's the orange crack from before, wider, hotter in the middle, with a glow and more embers over it. It follows the stone and stops at the edge of a ledge (`risenOmen`).
- **Health pips** are all full at full health, whatever the number (45 would have shown half a pip missing).
- **Tests:** new line in `dec30c.py`. dec30c, dec30b, dec30, dec28, rooms, feats, trades, reported, ascent, floors, panes, way, risen, guillotine, v2det, netplay, dsim, dsim2, dsimart pass. Not checked by hand or on a phone.

---

## 2026-12-30 · Claude · LIVE: the rooms, the Collection, the strangers, mended maps, and Jarred's notes (GV 246)

Everything on `claude/rooms` is on `main`. Jarred: "You can push all of them, as well as the strangers and everything in test, pending the below." The entries below for GV 241 to 245 are in it. New in GV 246, tests in `tools/test/dec30c.py`:

- **The Glazier:** "Drawing 1 of 3" is gone from the broken glass. It counted how many times you'd done a deed towards the Glazier drawing that person, and nobody could have known.
- **"First carried by Hadrin on the first ascent."** (`winWhen`, `rec.whoN`). Windows bought before today only know the name.
- **Arrivals** (`omenPeer`, `omenLights`): no sign over the hole. The thing itself is in it, up to the waist, lit from below, ducking and looking about. Told apart by its shape.
- **The map** shows an omen's sign with no name. Touch it and it says what it does.
- **Burning:** whoever a tick will kill is looked at first, one at a time (`gtBurnStep`, `GT_BURNW`). In all it does 18, 24, 30 or 39 by rarity over three rounds; under the Oath of the Pyre 24, 33, 42 or 54. A Delver has 40. Numbers unchanged.
- **The Abyss:** being thrown (landing, or into each other) can't finish one of the Risen that was unhurt when the shot left (`gtSpared`). One Mortar shell that lands on a Delver and doesn't drown it killed it 44% of the time, now 10%, and what's left is braziers and fire. Delver health is unchanged: +50% would have done it too, but a plain Mortar would have gone from 67% to 17%.
- **Last Stand** isn't spent on anybody in the water.
- **Judgement:** putting them in the water with the named weapon counts, whichever weapon it is.
- **Uphill:** 200 px up, was 130, and never flatter than 45 degrees. Possible on 29 of 40 first floors if you move, was 35.
- **The lift:** crosses and braziers stay where they are. The camera moved half way through drawing each frame, so it's on the live game too, not only the test (`gtLiftCam`).
- **The Collection:** the baskets are gilded reliquaries, bigger and brighter (`clSprite`), and it ends on a screen that lights up what you saved and counts the glass (`clEnd`).
- **Checked:** every suite in this list passes: dec30c, dec30b, dec30, dec28, rooms, feats, panes, trades, reported, way, risen, ascent, floors, maps, guillotine, v2det, netplay, dsim, dsim2, dsimart; six climbs through the real screens. **Not checked:** by hand, or on a real phone.

**Ask (Jarred):** the strangers' lines are still placeholders, and they're live now.

---

## 2026-12-30 · Claude · The docs, tidied (docs only, no game change)

- **Jarred:** "go through and tidy up our documentation on GitHub. Roadmap is out of sync now for example."
- **`ROADMAP.md` is rewritten** around what's live, next, waiting on Jarred, later and parked, with one line per batch in Done. The old one is whole in `docs/archive/`. Items that shipped or were overtaken are gone: the art phases, the `phase3` map plan, payload weight, Feats paying Forge, the campaign milestone.
- **New: `docs/README.md`,** a list of every doc and whether it's current.
- **This log is split.** Everything before 2.0 reached `main` is in `archive/LOG-to-2026-12-24.md`, word for word. This file went from 505 KB to about 105.
- **Archived, each with a line on why:** the lit, height, bay kit, Phase 3, relic weapon and Ascent art briefs, the interim north star, the sewers handoff, and the 21 Dec Ascent playtest notes.
- **Brought up to date:** `README.md` (modes, controls), `HANDOVER.md` (branches, current state), `CHAT-CONTEXT.md`, `AGENTS.md`, `CLAUDE.md`, and the status lines in `ASCENT.md`, `ASCENT-FACTIONS.md`, `GRIMSPIRE-2.md`, `VISION.md`, `ART-DIRECTION.md` and `WORLD-ART.md`. The colour notes there now point to `GRAYSCALE.md`, and Godot is replaced by the current lean, Unity.
- **For whoever is on `claude/rooms`:** merging `main` will clash in `ROADMAP.md` and at the top of this file. Take `main`'s roadmap (the test branch items are already in it) and keep both sets of log entries.
- **Ask (Jarred):** the ChatGPT project has its own pasted copy of `CHAT-CONTEXT.md`. Paste the new one in when you're next there.
- **Checked:** every link between docs opens something. The game's files are untouched.

---

## 2026-12-30 · Claude · Maps put back together (branch claude/rooms, GV 245 there)

Jarred opened a first floor with the hand showing through the hill, a tower with nothing under it, a bridge in pieces, rocks in front of the ground and a wall buried in a cliff. None of it was a one-off, and all of it is **on the live game too (GV 243)**. New test: `tools/test/maps.py` (199 maps, all clean).

- **Statues** (hand, queen, bell, organ) have their feet buried like the kit's, art and light both (`seatCol`, `colBury`). Nothing had ever covered the part below ground.
- **Load-in cuts.** The hole cut to give one of the Risen some sky went through towers, bridges and landmarks on 30 maps in 140. Now it only goes through plain ground (`gtCutWhole`), and they look harder for an open spot first (`gtSpot`). Risen starting with little sky over them: 136 of 560, now 15.
- **Rocks** need ground under all of them (`rockFits`): no more hanging off a cliff with a slit sealed in behind. There are fewer of the wide ones and more stacks.
- **Tunnels** never go under a tower, through a bridge or a rock, or open under a statue. Tunnels turn up on 43 maps in 140, down from 53.
- **Bridges** reach the cliff, their piers touch them (they started 8 px too low), and any piece left hanging is removed (`noScraps`). K05d, which is already broken in the middle, isn't used for a broken end.
- **Land edges** are still jagged (Jarred likes it), but no longer bite the posts off crosses and angels.
- **No house behind the big statue.**
- **Rejoining a match:** sewer gas that had already gone up came back after a reload and could go up twice, on that device alone. It's in the snapshot now.
- `ascent.py`'s Climb escape tries a few maps, not one: it was a recorded route and breaks whenever the generator changes.
- **Checked:** maps, dsim, dsim2, dsimart, v2det, netplay, ascent, floors, rooms on the final build; risen, trades, way, dec30b and four machine climbs just before the last tunnel rule. **Not checked:** by hand, on a phone, or the drowned maps in the same detail.

---

## 2026-12-30 · Claude · LIVE: the Bellwarden's floor digs like anyone's (GV 243)

- GV 240 made the stone under the Bellwarden undiggable until its armour was off, and the only cue was a line of text after the shot was wasted. Jarred: "I'm loath to change the rules we've been teaching people all game without explanation." The rule and its code are gone. It still climbs back out of the water once, on half its health at most, with the bell and a marked spot.
- Only this went live. The Armoury, Bell Rope, Collection and strangers are still on `claude/rooms`.
- **Checked:** dec30b, ascent, risen, floors, netplay, dsim, dsim2, dsimart, det. **Not checked:** by hand.
## 2026-12-30 · Claude · Bellwarden digs like anyone, strangers want different things, the Collection pays nothing for nothing (branch claude/rooms, GV 242 there)

- **The Bellwarden's floor can be dug again.** GV 240 made it undiggable, with no cue but a line of text after you'd wasted the shot. Jarred: "I'm loath to change the rules we've been teaching people all game without explanation." The rule and all its code are gone. It still climbs back out of the water once, on half its health at most, with the bell and a marked spot to warn you. Live since GV 243.
- **Strangers have a kind** (`ODD.*.kind` in `odd.js`): `meet`, `ask` or `trade`. Jarred: "I don't want each to be the same kind of engagement."
  - *The Priest* is just a meeting the first time: three lines, no offers, and it costs nothing, so the two doors are still there after. His three offers come on later climbs.
  - *The Borrower* only asks. Give him half or say no. "Turn out his pockets" is gone, and he doesn't say what you'd get back.
  - *The Maskmaker* trades, as before.
  - A fork in the road waits on Jarred's drafts. What a draft needs: `claude/strangers.md` in the Project.
- **The Collection** (`CLW`): ten thieves, not nine, and one that's stuck digs its way round to a basket and never gives up. Over 18 maps each: do nothing and you keep 0 of 6 every time; one perfect kill a turn keeps 4.8, all six on 2 maps in 18; a kill on 60% of turns keeps 1.9.
- **Test panel:** the Priest is listed twice, first time and after.
- **Checked:** rooms, dec30b, dec30, ascent, risen, floors, way, dsim, dsim2, dsimart; five climbs through the real screens. **Not checked:** by hand, or on a real phone.

---

## 2026-12-30 · Claude · The Armoury, the Bell Rope, the Collection and three strangers (branch claude/rooms, test build, GV 241 there)

Jarred: "Armoury then another Room, then Collection, then a few oddball encounters." Tests for all of it in `tools/test/rooms.py`; `climb.py` goes through the new doors now.

- **The Armoury** (`rooms.js`, `ROOMW.arms`): three guns off the wall for 6 glass, a Wrath weapon out of the cage for 14, and more for any gun you've carried this climb for 4. The guns in the picture are the ones on sale. Not for a Gunner, and never a door you can't afford.
- **Empty guns stay in the arsenal, grey** (`GT.had`, `gtDry`), and half the arms crates that wouldn't have had more for one now do (`GT_DRY`).
- **The Bell Rope** (`ROOMW.bell`): up to three pulls, odds on the card (2 in 3, 1 in 2, 1 in 3). Good: glass, a mod, a gun, healing, or 15% a Relic. Bad: it snaps, and whichever road you take next has an omen that pays nothing (`GT.knell`).
- **The Collection** (`collect.js`, `CLW`): a new kind of floor, from floor 2, once a climb at most. Six baskets of glass, 4 in each. Delvers come up for them, carry one off and dig away with it two rushes later (two pips over their head). Kill or throw one and it drops the basket; drown one and it's lost. They never touch you. It pays what's left, and only that. Undefended, 1.5 of 6 baskets survive on average (8 floors); the machine keeps 2.9.
- **Somebody** (`odd.js`, `ODDW`): a door with a question mark, one a climb. They remember you between climbs.
  - *The Priest*, after a Nave: heal 25, or carry his candle through a dark floor for a Relic, or rob the plate.
  - *The Maskmaker*, once somebody's died or you've downed ten: 30 health for a mask that hides its wearer until your second turn of every floor, or smash one and owe two Delvers.
  - *The Borrower*, once you've 6 glass: lend him half and he brings back double, later this climb or at the start of another. Or turn out his pockets and never see him again.
- **Test panel:** Training Grounds, "Ascent test builds", then "Go straight to" any room, character or the Collection. It's switched on in the private test page (`window.GS_TEST`), not in the live game.
- **Checked:** rooms, dec28, dec30, dec30b, panes, feats, trades, risen, ascent, way, floors, v2det, netplay, reported, dsim, dsim2, dsimart, det; seven climbs through the real screens without an error. **Not checked:** by hand, on a real phone, or whether any of it's fun.

**Ask (Jarred):** every line the three of them say is a first draft for you to rewrite (`say` and `opts` in `odd.js`). The numbers are guesses too. ChatGPT could draw them later, as with the Glazier.

---

## 2026-12-30 · Claude · LIVE: the whole balance pass (GV 240)

Everything on `claude/rooms` since GV 237 is on `main`, after Jarred's "Yes! Yes! ... Push live after 1+2". The two entries below (GV 238, 239) are in it. New in GV 240, tests in `tools/test/dec30b.py`:

- **Close shave** (`FEATS.shave`, green, `RW.shave` 90 px) is the Escape Artist's deed now, twice: kill one of them close to another of yours without hurting your own. Not with a blade. It waits until everything's settled (`roseShave`). Shieldbreaker is a white bonus. 90 px and not nearer, because a Mortar still stings at 72.
- **Subvert** is once a floor, on the first of the Risen you hit with the Lancet, whoever it is, but never the Bellwarden. A gunner shoots its own side. A rusher goes first, before the others move, and stays yours until it lands a hit (40 and a big shove). A Thurifer goes off among them. A Chorister heals your squad 15. The Gunner has no Lancet, so it's the Mortar for them (`flow.js`, `gtRushStart`).
- **The Oath of the Bore** replaces Breach (same id). Jarred: "As long as Bore isn't just net negative annoying. Not being able to blow up rockets at people's feet could be a handicap." So a Mortar shell or Frag only goes through a wall if it would have caught nobody there, and its path on the far side ends beside one of the Risen and none of yours (`gtBore`). The 40% is gone.
- **The Gunner** starts with 20% more on both weapons, not the Guillotine.
- **Just brought back** (knelt for, Resurrection, the Ferryman): half damage until your next turn, and see-through until then (`gtBack`).
- **Risen and crates:** one with nobody worth shooting at has a one in three chance to go for a crate it can hit, if none of its own are beside it (`crateShot`).
- **The Bellwarden:** the stone under it can't be dug until its armour's off (`wdPad`). The first time it goes in the water it's gone for one of your turns, the bell tolls and shows where, and it climbs out far off on half its health at most, with no armour and up to three leaps. The second time it stays down (`wdSink`, `wdToll`, `wdRise`). It walks further each turn.
- **Risen drop** from up to 290 px (was 150) unless the fall would finish them. 85% of them stop at the sump's edge, and they no longer sail past the ledge they jumped for. 54 machine-played floors: 5 fell in by themselves during a rush before that fix, 0 after.

**Checked:** dec30b, dec30, dec28, panes, feats, trades, risen, ascent, way, v2det, netplay, floors, reported, guillotine, dsim, dsim2, dsimart; skirmish maps unchanged (det); 24 Bellwarden dunkings on different maps; four climbs through the real screens. The machine wins 14 of 35 floors, the same as GV 239. **Known:** curse.py's Moonfall check still fails, as it did on GV 237. **Not checked:** by hand, on a real phone, or the feel.

**Next, agreed with Jarred:** the Armoury, then one more room, then the Collection, then a few oddball encounters.

---

## 2026-12-30 · Claude · The balance pass: 36 things from Jarred's list and both reviews (branch claude/rooms, test build, GV 239 there)

From `claude/balance-pass.md` in the Project (Jarred: "I agree with all your decisions from the multiple choice ones. Except for Re-rolling Judgement"). Tests for nearly all of it in `tools/test/dec30.py`.

**Bugs**
- **The blast as a floor loads.** The cut that opens a sealed cave (`gtOpenCut`) was made after everybody had been placed. Now `gtSpot` looks for somewhere open first, and a cut that would take the ground from anybody, a brazier or a crate isn't made (`gtCutSafe`). 200 floor starts: 0 undermined, was 23. 120 watched until the first turn: nobody fell, was hurt or blew up.
- **Risen that have just risen** wait a turn before they rush (`gtNew`). Their marks are bigger.
- **Kills are yours** only if you hit, threw or dug under them this turn or your last one (`gtTouch`, `roseMine`). Glass, the Hollow's unlock, Undertaker, the Abyss, the Bell and the Weeping Stone all use it.
- **Fuse box** sits on the weapon tile, no "1-5". **Consecrate** is by the Rose on phones. **Altar cards** stay face up, and offer a swap when sockets are full. **Blast Riding**'s card and banner are right for the Gunner.

**Rules and numbers**
- Paid back lasts three of your turns (`RW.paid`), and Risen that kill in the rush can be paid back. Two at once pays 1. A Tessera you kill pays 1 of its colour.
- **Uphill** (`FEATS.high`, blue, 130 px) is the Steeplejack's deed now, three times. Bring it down is a white bonus. **Chain reaction** counts braziers and Wrath crates too, and a shot Wrath crate goes up (`WCRATE`). 40 machine-played floors: 7, was 1.
- Wrath odds, Blood Altar 35/45/55, Unrelenting 10, First Blood from 20, Hourglass 8 s with tools and a Grapnel, Weathercock turns the wind on demand (B, or press it), Coin merged into the Charter, Plumb is windless and shows its arc, Seeker Charge hops after a bounce, Martyrdom hops and spares your squad, Censer Chain burns for a round, Ruin 8% and 12% (a second reward), Judgement pays at the end of the floor, the Hollow get their first drowned back.
- **Oath of the Glass** has an eight-pane Rose (`roseK`, `roseCap`), nothing waits behind it.
- **Relics** cost about double, some counted over every run (`all`, `relRec().tot`) with progress in the Reliquary. New: **Tally Stick**, a pane every 200 damage, for 10,000 damage dealt.

**Look and words**
- Amber, gold, pink and red pulled apart (`V2.C`, `PNC`). Each kind of Risen has its own faded cloth (`RZCLOTH`). Graffiti in colour, neon throws real light, wind has colour, the Forge crate rings once.
- **The way up** climbs through the middle, and both roads leave from the lamp at the top.
- **The Nave's walls** break stone by stone (`naveChar`), not as black polygons.
- Every Oath, Doctrine, Mod, Relic, Pane, Trait and reward line reread and most rewritten.

**Checked:** dec30, dec28, panes, feats, trades, risen, ascent, way, v2det, netplay, floors, reported, dsim, dsim2, dsimart; skirmish maps unchanged (det); six machine climbs without an error. The machine wins 26 of 40 floors, the same as before. **Known:** the Moonfall check in curse.py and one Penitent leap check in trades.py (now and then) also fail on GV 237. **Not checked:** by hand, on a real phone, or the feel of any of it.

**Waiting on Jarred:** Close shave, Subvert, Breach or the Bore, C4 to C8. **Next, agreed:** the Armoury. **Ideas he likes:** the Collection (Peons stealing glass), characters behind question-mark doors.

---

## 2026-12-29 · Claude · The Anchor and the Banner Bearer do different jobs (branch claude/rooms, test build, GV 238 there)

- **Jarred** marked A1 "Done" in the balance plan (`claude/balance-pass.md` in the Project). Both reviews, and he, had the Banner Bearer beating the Anchor at its own job.
- **The Banner Bearer** holds everyone near them but not themselves (`pnHeld`).
- **The Anchor** still can't be thrown. Now anyone thrown into them bounces back off, takes the whole knock, and doesn't hurt the Anchor (`bumpTroopers`). A Risen that does it on your turn lights **Bowled over**. Your own bounce too, for no glass. The Mosaic's purple panel is unchanged: it still wants somebody thrown into it.
- **Checked:** panes (two new checks), dec28, trades, risen, ascent, feats, v2det, netplay, dsim, dsim2, dsimart; both cards looked at on desktop and a phone size. **Not checked:** by hand.
- **Not started:** the rest of the plan, waiting on Jarred.

---

## 2026-12-29 · Claude · LIVE: omens, the Mosaic, the Risen, lit rooms, one deed each, and a new way up (GV 237)

Everything on `claude/rooms` since 27 Dec is now on `main`, after Jarred's "Address that, and push!". The entries below marked "test build" (GV 227 to 236) are all in it. The live game before this was GV 226 (`3acbfd2`).

- **Jarred:** "make sure the map feels congruent with the rooms and levels; like the circles and any rooms or curses along the way are represented, and maybe clickable on the map. Unite them more. Maybe we remove that side bar entirely, and all the info takes place on the glass, so that it feels more immediate."
- **The way up is one pixel window** (`src/v2/way.js`, `way.css`; test in `tools/test/way.py`). It replaces the smooth vector window (`SPIREWIN`) and the panel beside it.
  - Each road is a light of glass in its fight's colour, with what it pays, its omen and the door after it set in the glass. Touch anything and it says what it is, on the glass above. Climb is the sill.
  - Along the foot is the climb so far: a medallion for each floor, a small door for the room you went into after it, cracked and red where a floor carried an omen. Touching one says where it was and what you came away with (`plan[].got`, `plan[].went`).
  - Three lights on a wide screen, one tall one on a phone held upright, one with the Bellwarden's rose lit for the last floor.
  - The canvas measures the real buttons and paints round them, so it's all still keyboard and screen-reader friendly.
- **The road now shows which door comes after it** (`wayDoor`, `plan[].room`), and that's the door you get. Two roads lead to two different rooms when there are two to offer. **Side effect:** the room is rolled before the fight, so if you lose somebody, the first Clone Vat you can be offered is one floor later than before.
- **Tessera:** hits do 10% until its panel breaks (was 50%). Jarred: "Barely scratches it".
- **Purge keeps the Mosaic possible** (`mosFeed`, `MOSW.feed`): while a purple panel is whole on it or a Tessera and fewer than two others are left, a Peon rises beside it every second turn. Other fights are unchanged, since you can win those without it.
- **Bug fixed: blue, gold and green panels hardly ever broke on the Mosaic.** The glass was judging a hit after it had been cut to 15%, so it took about 67 damage to count as a Long shot. It goes by the hit you landed now (`mosRaw`). The Feat itself lights as well.
- **Checked:** way (seven screen sizes), dec28, panes, trades, risen, ascent, feats, v2det, netplay, floors, reported, dsim, dsim2, dsimart; det against the old live build (maps identical); six automated climbs. **Not checked:** by hand, or on a real phone.
- **Not started:** Pane balance (waiting on Jarred's notes).

---

## 2026-12-29 · Claude · Purple glass breaks to somebody thrown into it (branch claude/rooms, test build, GV 236 there)

- **Jarred:** "Mosaic shouldn't break unless the thing happens, otherwise we're ruining the logic." Breaking a panel with that Feat done to anybody on the floor: "Nah, that doesn't work either. I'm happy for it not to be kills, that's totally fine. Purple is the only clincher really."
- **Purple on the Mosaic and the Tessera** now breaks to somebody being thrown into them, and nothing else. A hard blow on its own does nothing to it (`mosPush` and `MOSW.push` are gone). If it was one of the Risen that was thrown, it's a Bowled over as well. One of yours breaks the glass too, but earns no Feat, so a last-standing Mosaic can still be opened.
- **Blue, gold, red and green are as they were:** Long shot, Amen, any melee hit, a shell from straight above.
- **Thrown bodies hit the big ones where they're drawn** (`bumpTroopers` uses `bw` and `bh`; the boss is left as it was). Before, a body had to cross the middle nine pixels, so it could pass through the Mosaic's shoulder. This also applies to the Penitent, Prior, Pavise and Chorister.
- **Bowled over needs them off their feet:** in the air or skidding. A nudge that only moved somebody a little used to count.
- **Checked:** 24 machine-played floor 4s: purple broke on 8, without the machine trying. In the test arena a Mortar throws a Peon into the Mosaic from 30, 60 and 100 px away. The Tessera is slighter: 15 and 30 px worked; from 50 px on, that same shot missed it. dec28, panes, trades, risen, ascent, feats, v2det and netplay pass. **Not checked:** by hand.
- **Test only:** the Galvanic check in dec28 counted random smoke and failed now and then; it counts fire and rubble instead.

---

## 2026-12-29 · Claude · Bowled over replaces Slammed (branch claude/rooms, test build, GV 235 there)

- **Jarred:** "Slammed is definitely the main one for sure. Not sure how to pivot that?", then "Yeah swapsies!"
- **Why it was everywhere:** the floors are nearly all wall. Of 75 slams in 48 machine-played floors, about a third had moved less than a body's height: they were already against a wall.
- **Bowled over** (`FEATS.bowl`, purple, the Anchor's everyday deed): throw one enemy into another who's still on their feet, and knock them off it. Up to two a turn. The collision was already in the game (`bumpTroopers`, unchanged); it just never paid. Two people thrown by the same blast who touch in the air don't count, nor does anybody of yours.
- **Stone still hurts and staggers** exactly as before. It lights no glass. Purple on a Tessera or the Mosaic still breaks to a blow hard enough to throw anybody else.
- Slams counted towards the Anchor carry over, up to two.
- **Machine play, 48 floors each:** Slammed was 1.4 a floor; Bowled over is 0.3. Glass a floor went from 7.8 to 6.3. The Glazier's prices are untouched; that's for the rebalance.
- **Checked:** dec28 (new case), panes, trades, risen, ascent, feats, v2det and netplay pass. **Not checked:** by hand, or how much slower the window fills for a person.

---

## 2026-12-29 · Claude · Straight down replaces Over the wall, and 55 damage waits its turn (branch claude/rooms, test build, GV 234 there)

- **Jarred:** Over the wall is "still too standard. It's basically what the aim of the game is." It was: half of all kills that weren't drownings, with 84% of enemies out of sight as you fire. Then, on the replacement: "Okay sure, let's do that."
- **Straight down** (`FEATS.steep`, `roseSteep`, green, the Mason's everyday deed): kill with the shell you fired, landing within about 15 degrees of plumb (`RW.steep` 3.73). Not for what splits off it, nor for the Breacher and Guillotine, which turn themselves nose-down. Machine play gets one about 0.3 times a floor without trying, the same as Long shot and Baptised. Anything counted towards Over the wall carries over, up to two.
- **Green glass** on a Tessera or the Mosaic breaks to a hit of 12+ from a shell like that. `roseSight` is gone.
- **55 damage is paid once the turn has settled** (`roseSolid`). It was meant to be instead of a kill (28 Dec), but it was paid on the hit, so somebody blown into the sump paid as a solid turn first and a kill after.
- **Do Feats stack too much?** (Jarred: "is it right that you should get Long Drop, 55dmg, Sent Flying and Baptized all from one? Should we max them, or reward the juicy stuff?") Measured, not changed: 48 machine-played floors, 375 turns, 149 of them paid any glass. 96 of those paid 1 or 2; 18 paid 5 or more, nearly all of them on more than one kill. One enemy in 186 was a Long shot, Sent flying and Baptised together. Slammed came with 47 of 156 kills.
- **Checked:** dec28 (new cases), panes, trades, risen, ascent, feats, v2det and netplay pass; the bench and Great Window looked at on a phone. **Not checked:** how a person's turns pay, as the machine isn't playing for glass.

---

## 2026-12-29 · Claude · One deed, one person: the Glazier's drawings, and Over the wall (branch claude/rooms, test build, GV 233 there)

- **Jarred:** a second Pane that always follows the first "implies it's the better one"; picking one at the bench is "a weird double interaction", since the Feat is what unlocks it. "Deed per person makes sense, as long as they're clear and the same deeds we have. Eventually it'd be good to get a window for every deed, and then we have a really nice closed loop." And: "I don't LOVE off the wall, if there's a better one, we could change it. It's too random to get."
- **Every person has one Feat, and nobody shares** (`PANES.feat`, `PANES.deed` in panes.js; table in `docs/GRIMSPIRE-2.md`). The everyday Feat of each colour takes three, over every climb; the rare one takes one. Everybody already drawn or bought stays, and part-done counts carry over (`rec.did`, was `rec.draft` by colour).
- **Two Feats a colour.** There are sixteen good Feats, but orange had five and pale blue, green and pink one each. Four changed colour and nothing else: Clear the pews to pale blue, Bring it down to blue, Shieldbreaker to green, Chain reaction to pink. Same names, same rules, same glass.
- **Two portraits short of the closed loop:** Sent flying (purple) and Last one standing (gold) have nobody. **Ask (ChatGPT, when Jarred's ready):** one purple, one gold, in the style of the fourteen.
- **Over the wall replaces Off the wall:** kill somebody you couldn't see when you fired. It's measured as the shot leaves (`roseSight`): stone between the muzzle and their feet, middle and head. Self-guided weapons don't count, as with Long shot. It has to be a kill, because a hit alone would have come up about five times as often as Off the wall did. As a kill the machine gets one about as often as a Slammed. Green glass on a Tessera or the Mosaic breaks to a hit from out of sight. Shots glancing off a Penitent no longer earn a Feat.
- **Where it says so:** Great Window gaps name the deed, how to do it and how far along you are; a heap at the bench reads "Drawing 1 of 3"; the "Window drafted" note names the deed; a dark Pane and the shop cards name both Feats that relight it.
- **Not touched:** what any Pane does, or costs. Jarred has GPT's balance notes to go through first ("some that are clearly unbalanced and straight better versions").
- **Checked:** dec28 and panes (rewritten for this), trades, risen, ascent, feats, v2det and netplay pass. Three automated climbs ran clean, to floors 5, 4 and 2, each carrying somebody's Pane by the end. The bench, the Great Window and the Pane button were looked at on a phone.
- **Not checked:** whether three of one exact Feat is too slow for a person. The counts are one number each.

---

## 2026-12-28 · Claude · Galvanic is lightning, Burning is Pyre's alone, no cross on the Penitent (branch claude/rooms, test build, GV 232 there)

- **Jarred:** "make the electrical explosion look like an electric explosion", its shell a different colour, "the shocked status look a little cooler too". On Burning: "maybe it does make sense to only have Pyre set it. Otherwise the flamethrower is way OP." And no "cross headstone motif" on the Penitent.
- **Lightning** (new module `src/v2/volt.js`, drawing only): the shell is a blue bead trailing a bolt (`p.gv`). The blast is a white snap, then forked bolts that crawl off over the stone, with no fire, smoke or rubble (`fxVoltWash`). The scene's flash is much smaller than a fire blast's, because a big one hid the bolts. The arc to the next one is a real bolt (`tr.vo`). It has its own sounds.
- **Shocked:** arcs crawl over the body in fits and earth themselves in the ground, with blue light and a bolt under its feet where Burning has its flames. The word shows as it lands, and there's a burst when the attack fizzles. Slower and dimmer with reduced motion on.
- **Burning:** only Pyre sets it now, by its blast or the flames it leaves (`f.py`). For a day any flame did. Measured on Risen who don't move: the Flamer does 50 to one and 146 to three in the turn; Burning added 16 and 56 more over the next rounds. With the Oath of the Pyre the first lick would also have given the rest of the hose +40%.
- **Also:** Burning's soft orange discs are pixel flames now. The Penitent's shoulder is three plain lapped plates.
- **Checked:** dec28 (Burning rewritten, a Galvanic check added), trades, risen, ascent, feats, panes, v2det, netplay and two automated climbs pass. Not checked: a phone's frame rate during the blast, or the new sounds by ear.
- **Open, for Jarred:** the order the Glazier draws people in. Today every colour's second person needs more Feats than the first, which reads as a better one. Only the Ferryman and the Unrelenting are, and they already cost more glass. Suggestion: at three Feats of a colour you pick which of its two people he draws, and three more gets the other.

---

## 2026-12-28 · Claude · The Penitent crawls, the Chorister sings them stronger, and the older Risen redrawn (branch claude/rooms, test build, GV 231 there)

- **Jarred**, after the first build of the three: the Penitent isn't a human shield, "that seems annoying"; shots should bounce off it unless they come straight down, and it crawls at you and lunges. "Chorister I prefer healing to rushing ... an aura that grows outwards?" The older ones "could use a refine". Mosaic and Tessera colours "clear and bright". Past lives in the Enemies pages. The Penitent's spine should run along its back.
- **Penitent** (`TRADE.penitent`): 60 HP. A shell falling less than about 51 degrees glances off its back, keeps 72% of its speed and lands wherever that sends it (it counts as Off the wall). Bullets and beams glance too, for 60%, and hit whoever is in the way, either side. A blast that isn't above it does 40%. Piercing goes through; thrown or floored, it has no back to hide behind. It crawls about 70% as far as a Delver runs, then rears up and leaps up to 80 px for 18. First seen on floor 3 (Purge, Hunt).
- **Chorister** (`TRADE.chorister`): a ring of light, always on show. As your turn ends everyone inside gains 12 HP, then the ring grows (90 px, +60 a turn, 480 at most). Floor it and the ring starts again.
  - **It heals past full, by 20 at most.** Plain healing did nothing: one hit usually kills, so over ten fights it mended about 6 HP each. Past full it gives about 41, and a Delver outlives a Mortar shell. The extra shows as pale notches on the health tag.
- **Redrawn** (risen.js), as what they were: the Acolyte a lamplighter (ladder, oil can, the pole is its gun, and its arms now hang from its shoulders: the old shoulder plate hid the upper arm, which is why they read upside down), the Pavise a doorkeeper (keys, a greyer door), the Thurifer an incense-bearer. `RZGUNY` moved, so Acolyte shots leave 2.6 px higher.
- **The Penitent's back is one curve** and its vertebrae and ribs are both hung off it, so the spine is on its back in every pose.
- **Glass:** the dark lead between panes fell just under the brightness the grade needs to keep a colour, and came out as grit. Now black lead, fewer and bigger panes, and the Tessera's shard is cut in flat faces. Colours are picked for how they come out: strongest channel .8 or more, the others low.
- **Enemies pages:** each has a line on who it used to be (`was`), shown once you've downed one. They hint; none says what changed them.
- **Checked:** trades (rewritten for these rules), dec28, risen, ascent, feats, panes, v2det and netplay pass; dsim repeats. Four automated climbs ran clean on the final rules: two died on floor 2, two on floor 3. The machine playing floor 2 alone won 3 of 14 with the Chorister and 5 of 14 with a Delver in its place, too few to call.
- **Not checked:** no person has played these rules. Phones: only the Enemies pages.
- **Open:** Peons. Jarred: they still exist, "the weakest average guys ... aides to the church". The Delver has their old rules, so they need new ones.

---

## 2026-12-28 · Claude · One mask for all the Risen; the Delver, the Penitent and the Chorister (branch claude/rooms, test build, GV 230 there)

- **Jarred**, with ChatGPT's three concepts and a pixel sheet: "Can you put the mask on everyone, unify this idea, and see if we can make this happen?" The idea is in the project as `claude/the-risen.md`.
- **The mask** (`moMask`, mosaic.js): one mould, one function. High brow, pointed chin, no mouth, two sockets that slope down and away. On every Risen but the Bellwarden, which still has ChatGPT's saint's face. It replaces the hoods' coals, the Pavise's cross of light and the Prior's skull.
- **New module `src/v2/trades.js`:** three bodies drawn in code, their rules and their sounds.
  - **Delver:** the Peon, by its right name (the id stays `peon`, same numbers). Three iron blades to a hand, a caged lamp over the mask. Cut off for good, it digs out of sight instead of sinking.
  - **Penitent:** 90 HP, never attacks. Damage meant for a Risen within 125 px lands on it instead, until it's dead. A spark drifts to it from whoever it's covering. Nine lamps down its spine, ten HP each. It doesn't cover whole glass (Tessera, Mosaic) or anyone in the water. Purge 3, and Hunt 3 beside the Prior.
  - **Chorister:** 45 HP, never attacks. While it sings, every rush lasts 1.35 times as long, map-wide, and the banner says "The hymn". Purge 2 and Tide 3.
  - Knock either one over (`TRADE.knock`) and it's out of it until you've had another turn.
  - When only those two are left on a Purge, they stop where they are and the floor is won.
- **Changed from the concepts:** the Penitent and Chorister are smaller (the Chorister was taller than the Mosaic), the eyes slope the sad way, and the Chorister's mouth stays shut because the pipes do the singing.
- **Floor lists:** each new one takes somebody's place, so floors aren't fuller. Numbers are first guesses. Nobody has played a climb against them yet.
- **Checked:** new `tools/test/trades.py` plays out every rule and passes; 28 floors tried, the Penitent always had somebody to pray for. dec28, risen, ascent, feats, panes, v2det, netplay and two automated climbs (as far as floor 3) pass.
- **Ask (ChatGPT):** for the next ones, keep this exact mask (eyes sloping down and out, no mouth, no glow in it), nobody taller than the Mosaic (1.6 troopers), and side-on. Next up on Jarred's list: Font, Anchorite, Ringer, Pallbearers.

---

## 2026-12-28 · Claude · An Ash Legion trooper from the concept: a look, not in the game

- **Jarred:** "I like Chat as concept art iteration. That feels like a good flow. Wondering if you'd update our Trooper models now that we've moved this fidelity along?"
- **One trooper, as a test:** the Ash Legion from `docs/img/trooper-parts/concepts-target.png`, measured off the picture and redrawn at the game's own pixel size on the live joints (`art/experiments/trooper-redesign/legion-v2/`). Slimmer helm with three swept blades, lapped plates, one cape in two big folds, the pack set lower so the head stands clear.
- **Why the 23 Dec redesign read as cartoony:** helms half as big again as the concept's, toy proportions, pale flat plates. This one keeps the concept's proportions and dark steel.
- **Try it:** `python3 art/experiments/trooper-redesign/legion-v2/inject.py out.html` writes a copy of the game wearing it, and a trooper with `old` set keeps the current look, to stand them side by side.
- **Seen in that copy:** standing, aiming, walking, jumping and thrown, no gaps. Not checked: getting up, dying, the Grapnel, every weapon, phones. The blades stand about 3 px above the current helm; the hit area is unchanged.
- **Jarred, after seeing it:** "I think sans spikes and much shorter plates. But let me come back to that." Parked until he does.

---

## 2026-12-28 · Claude · The Mosaic and the Tessera, drawn (branch claude/rooms, test build, GV 229 there)

- **Jarred**, with ChatGPT's concept: "Reckon you can get somewhere like this (amend what you think needs amending). IMO mosaic is maybe a bit big."
- **Two new puppets** in `mosaic.js` (`RZA.mosaic`, `RZA.tessera`), painted in code like the rest of the Risen: walk, lift a hand to fire, flinch, get thrown, sink. No art files, so the Ask below for a first pass is answered.
- **Smaller than the concept:** the Mosaic is about 1.6 troopers tall (42 px) with its arms drawn in. In the concept it's well over 2.
- **The window is live.** Three or four panes in whatever colours it rolled. A broken one stays in the frame, dark with teeth of glass round the edge and ribs behind it (`mos0` remembers the full set). When the last one goes, the ember every Risen burns with is out in the open.
- **No guns.** Both fire from an open palm; the shot leaves the hand (`MOSHAND`, read by `grip.js`).
- **Hands find the ground:** standing still, each of the Mosaic's hands reaches down or up to what's under it.
- **Sim changes:** the Mosaic's body is 42 tall and 8 wider each side, to match the drawing (`MOSW.h`, `MOSW.w`). It starts on ground with room for it (`mosPlace`, 24 of 24 floors tried) and prefers to end its walk on some (`planGen`).
- **Colour under the grade:** the lit renderer only keeps a pixel's colour if it's bright and nearly pure, so the glass ramps are pure rather than dark. Anything new that glows needs the same.
- **Enemies page** has an entry for each, with their own signs on the health tags.
- **Checked:** dec28 (two new checks in it), risen, feats, panes, v2det, netplay and climbs pass. `ascent.py` was failing about half the time on this build and the last one: it didn't know how to clear a rival squad's floor. Fixed; one run in six still trips on getting out of a Deluge, as it did before.

---

## 2026-12-28 · Claude · Jarred's playthrough notes, and the ten balance changes (branch claude/rooms, test build, GV 228 there)

- **Jarred:** a list of notes from the Mosaic + Rooms test build, and "I agree with all your 1-10 notes" on the tier list review. Not on `main`: this branch only.
- **Rooms, doors, plinths** (`roomart.js`, new): a small lit pixel-art engine. Each picture is built out of stone, wood and iron that knows which way it faces, then lit by lamps, so flames move the shadows. The Blood Altar, Clone Vat and Confessional are redrawn at 384 x 176. The fork is two real doors that swing ajar. Relics on cards stand on a plinth in a niche, not in a window.
- **The sky's jump cut, fixed at its cause.** `monoMoodTick` told the shaders the picture was in colour for the whole of Sudden Death's fade, so the moonlight snapped (worst under floor 4's blood moon). The sky's average colour jumped 4.2 in one frame; now nothing is above the ordinary flicker. The fade is also slower (`BLEEDT` 11 s), waits while the camera's on the rising water, and the phone sky fades between two finished pictures rather than repainting ten times (`lite.js`).
- **The Mosaic was being thrown further, not less:** `heavy` over 1 means light in `gtWeight`. While a panel stands it now moves 22% as far (Tessera 45%, bare Mosaic 80%), and purple breaks to a blow of `MOSW.push` or more instead of needing the flight.
- **Burning is one status now.** Any flame a Risen touches, the hose, or Pyre sets it: damage at the start of each of their turns, three turns. Marked by a word as it starts and flames under their feet, one per turn left. Never on your own squad.
- **Glass:** Two at once 3 to 2, Clear the pews 3 to 2, and the 55-damage pane isn't paid on a turn with a kill. Panes 13 to 16 always waited behind the window for the next one; now a "+2" says so. Past 16 they break and pay nothing.
- **Long shot** is 560 px across (was 620 in any direction), so drops don't count, nor do the Lance, Rapture, Moth, Cherub or Godfall.
- **Acolytes** wobble more (`GT_WOBBLE`): over 88 shots each on floor 2, 45% hurt somebody before and 31% now.
- **The Glazier's drawings:** one rule. Three Feats of a colour and he draws the first person in it, more for the next (`PANES[].deed`). Counted for good (`rec.draft`), shown under the heaps, on the Great Window's gaps, and on the "Window drafted" note.
- **The Nave's roof** cracks under anybody standing on it and drops them through as their turn ends (`naveVault`). Ascent only.
- **Also:** altar 35 HP; kneeling leaves the usual 3 seconds; Relic and window notes wait while anything covers them, with a tab saying what they are; Forge crates arrive with a shockwave, a column of light and a pulse; omens in red; Relics as icons in Your build; the white Pane has a real picture; recanting with full sockets asks what goes, and a mod you already hold goes up a rarity (it used to go over the socket limit).
- **Balance 1 to 10:** Undertow keeps the shell's direction, and reach grows by rarity (62, 77, 96, 110 px); Belfry Hook's weights the right way round; the Gunner gets no Arms or Wrath crates or rewards, no Rope, no Butcher or Red Hand; Pyre's card says Burning, 6, 8, 10, 13 by rarity; Frost lasts two rounds from Epic; Implosion up to 25% bigger; Shrapnel +4 a shard and Cluster +5 a bomblet on whoever the main blast hits; Galvanic 5, 15, 25, 40%; Rabble kills Thurifers too; Abyss one pick; Undertaker +6.
- "And its kind" is gone from the cards: they name the weapons.
- **Checked:** `tools/test/dec28.py` (new) plays out each of these. panes, feats, ascent, floors, risen, reported, review, v2det, netplay and whole climbs pass. curse.py's Moonfall jump fails here and on the old build alike. Balance numbers are from tests, not from climbs.
- **Waiting on Jarred:** found weapons still take only Pyre, Frost and Undertow, so they fall behind as starters get modded. Suggestion: found weapons gain damage by floor.

**Ask (ChatGPT): first art pass on the Mosaic and the Tessera.** Placeholder now: an Acolyte with coloured squares on its back.
- **Mosaic:** floor 4's miniboss. About 1.3x an Acolyte (roughly 42 px tall in the world; draw at the Risen puppets' scale, same layers and joints as the Acolyte in `ASCENT_ART.effigies`). One of the Risen armoured in broken church window. Carries a gun.
- It wears **three or four panels**, in any of blue, green, purple, red and gold. Panels need to be **separate pieces**, each with whole and broken states, in clear glass so the game can colour them. They have to read at phone size: big, on the chest, shoulders and back, not trim.
- **Bare state:** all panels gone, lead frame and body left. It should look suddenly killable.
- World in grey, glass the only colour, glowing faintly.
- **Tessera:** an ordinary Acolyte or Peon with **one** panel, strapped on like a shield or breastplate. Same two states.

---

## 2026-12-27 · Claude · Omens, the Mosaic and the Tessera (branch claude/rooms, test build, GV 227 there)

- **Jarred:** "happy to move to Omens, and Mosaic(s)."
- **Omens** (`omens.js`): from floor 2, 40% of roads carry one: Lights out, Gale, Soft stone, Volatile or High water, on your squad for the whole floor. The road says so; clearing it pays 3 more (white) glass. Nothing that bends gravity or throws (his call still open). Numbers in `OMW`.
- **The Mosaic** (`mosaic.js`): floor 4's miniboss in Purge, Hunt or Tide. A big Risen (an Acolyte's body and gun, 1.3x, 240 HP) with three panels (four if you've lit four of its colours), your lit colours first. Each breaks only to its Feat landed on it: blue Long shot, green Off the wall, purple Slammed or Sent flying, red a melee hit, gold an Amen shell. Each break lights that pane. While any panel stands it takes 15% of a hit. Down it and every starter takes one more mod for the rest of the climb.
- **The Tessera:** on floors 2 and 3 one Acolyte (or Peon) carries one panel and takes half of every hit until it breaks.
- **Straight to them:** #mosaic in the address starts a new climb on floor 4 as a Purge with the Mosaic in it, and hands the squad the kin build (Slams, rides, bells) so the Feats are in reach. #tessera starts on floor 2 with a Tessera. Test build only (`mosJump`).
- The road's description names both. Not yet: their own pages under Enemies, and the drowning way round (water still takes the Mosaic, panels or not).
- **Checked** headless: each omen is in force all floor and pays; omens show on about a third of roads; the Mosaic spawns with its panels, a break lights the pane and the last one bares it, down it and sockets go to three; the Tessera halves hits; floor 4 fights play to the end; a fixed floor-4 route gives the same hash twice with the Mosaic in it; five floors and four Skirmishes still finish.

---

## 2026-12-27 · Claude · The Prior walls himself in (GV 226, live)

- **Jarred:** "The Prior often shoots his own feet ... Okay let's give him walls and a Lancet."
- He carries only the Lancet (`GT_FOES.prior.kit`). At the start of each of his turns, if one of your squad is within 450 px, a 96 px wall goes up beside him on that side (`priorWall` in `prior.js`, called from `beginTurn`): the Fabricator's girder stood on end, so you can blow through it or lob over it. Three a floor at most, never on anyone, never where a wall stands.
- His own blasts on his own turn don't touch him (`priorOwn` in explode): the Lancet's slug ends in a small blast, and with a wall at his elbow it went off in his face. The wall now stands 52 px off (was 34).
- His Enemies page line says so. Jarred: "If the Prior works, then yeah, happy to push."
- **Checked** headless: in six Hunt runs he took 0 damage from himself (before the fix, up to 111 a floor); walls go up; the same seed with no input gives the same state hash on Hunt, Purge and Rivals; all five floors and four Skirmishes still finish. He may make Hunts harder now he no longer hurts himself.

---

## 2026-12-27 · Claude · Automatic picture on phones is less jumpy (live, GV 225)

- **Jarred:** "The auto graphics is a bit overzealous on mobile. It's defaulting to lowest always when it can probably do at least 4." Then: "it should be anything under like 30 is slow", and "You can push that update; it's an important one."
- On a phone (`v2Pace`, `light.js`): a slow look now needs frames over 34 ms, under about 30 fps (was 21 ms); it takes two slow looks in a row to drop a step, one step at a time (was up to three at once); a steady 30 with little spread counts as a capped screen; and Auto stops at the second step (q 4, 82% size) unless frames are over 40 ms. Numbers in `V2_PH`. Computers unchanged.
- What phones had saved under the old rules is forgotten (`gs-gq2`), so they start again from the top.
- Drawing only, so GV stays 225. The new Prior is still on claude/rooms, not here.
- **Checked** with made-up frame times: 60, 45 and 35 fps and a capped 30 stay on top; 27 fps goes one step; 20 fps still goes all the way down.

---

## 2026-12-27 · Claude · Rivals, two Oaths and two Relics (GV 225, live)

- **Jarred:** "happy for you to move on the next batch! Keep them in the test link for now." Then, after trying the list: "Push it all!"
- **Rivals** (`rivals.js`): a floor against another squad, the Skirmish machine opponent from the faction across from you, in its own colours. Kill all four; pays the usual reward and glass. On the roads from floor 2. Hooks through `gtRival()` in gtSetup, gtWon, pickNext, risenSkin, gtRoutes, GT_OBJ; `SPIREWIN` now exposes FIGHT and SYM so the window can draw it. Not yet: Panes for the rival squad.
- **Oath of the Glass** (`vows.js`): Miracles take 8 panes (`roseNeed`), no Consecrate, two panes lit at the start of every floor.
- **Oath of the Gunner:** only the Mortar, the Frag Charge, Tools and a Miracle (`gtGunLock` in ammoOf); both take a third mod (`gtSock`); no Lancet mods from the Forge; starts with the Guillotine on the Mortar. The Seraph ride's second shot uses the Mortar under it.
- **Weeping Stone:** a Risen drowned on your turn sends an arms crate down by parachute onto the nearest dry footing. Deed: drown three in one turn.
- **Holy Water:** built, then cut the same day (Jarred: "Cut it then"): one turn off a curse is barely felt, and omens don't exist yet.
- **Belfry Hook:** if the Grapnel's head hits a Risen before stone, it hauls them toward you. Never your squad, never the Bellwarden. Deed: throw the Grapnel ten times in one run.
- Rooms: Clone Vat now 20 glass; the Confessional adds a Relic of three (Jarred: "12 for a trooper seems pretty dang good", "Give it up and get an Oath plus something").
- **Checked** headless: Rivals played to the end five times (won and lost) and shows on about half the roads from floor 2; the window draws it. Glass: ready at 8, a Miracle spends 8, no Consecrate. Gunner: Lancet empty, three sockets, Guillotine fitted, no Lancet mods offered. Each Relic does its job, and the hook left the squad alone. A Purge floor gives the same hash as before. Rival AI turns aren't repeatable run to run, the same as two machines in Skirmish.

---

## 2026-12-27 · Claude · Rooms between floors, first pass (live with GV 225)

- **Jarred** (2.4 design doc comment): "I see them as a room surrounded by black. Like an inset space. So it feels indoors. Can you build the initial ones, with setpieces too?"
- **Two doors.** After a floor's reward you choose the Glazier or one room; the other stays shut. No fork until you've met the Glazier once. `roomFork` replaces `glzShop` in `gtOver`.
- **Blood Altar:** pick whose blood, 20 health a card, three face-down cards: a Relic (35%), a Forge mod (40%) or nothing.
- **Clone Vat** (only if someone fell and the squad has room): 20 glass grows them back on 50 health. Their Pane stayed with the dead.
- **Confessional** (only with an Oath, rarer): recant it. Its rule goes, and its starting gift where it's still a Common mod; then swear one of three others and take a Relic of three (a Rare-or-better Forge pick if no Relic is left). Jarred: "Give it up and get an Oath plus something. Need to make it tempting." Vat raised from 12 to 20 glass ("12 for a trooper seems pretty dang good").
- **Set pieces:** each room is pixel art on a 192 x 96 canvas, a lit stone chamber with black all round, in grey with one glow (altar red, vat green, candle amber). Flames, drips and bubbles move at about 9 fps.
- **Not built:** blowing up the altar for a free card and an omen (no omens yet); walking into the room.
- All numbers in `ROOMW` (`src/v2/rooms.js`). Out of the sim, so GV unchanged.
- **Checked** headless: each room opens, spends what it should and gives what it says; recanting the Pyre removed its Pyre mod; a grown-back trooper spawns on the next floor on 50 health and is in the save.

---

## 2026-12-27 · Claude · Fixes from the Sunday review, and Save and Continue (GV 224, live)

- **Jarred:** fix review items 1–9, leaving out the white pane's "55 damage" and floor 4 being harder ("it should be"), and add Saving/Continue.
- **The Nave kept the last rock map's water.** A rock layout rolled first set `sump`, and `naveGen` never put it back, so about half of Naves were flooded and the squad often started on the vault roof. `naveGen` now starts with `sump=H-40` (`nave.js`). Changes the map, so **GV 224**. Checked: 24 Naves, all at 860, squads on the floor or the galleries.
- **The Saint for Halo Guard.** Their Trait already keeps the shot after a kneel, so the Saint did nothing for them. He no longer offers it to them (`glzFor` in `glazier.js`). Other squads see it as before. Checked: 0 of 60 Halo Guard benches, 15 of 60 Ash Legion ones.
- **The Great Window on short phones.** Under about 755 px tall it drew nothing. The wall now grows to fit and the page scrolls (`winShow`). Checked: a layout at every size from 300 to 1280 wide and 180 to 700 tall.
- **The winning shot's glass** waits until it has reached the window, hangs a moment, then breaks. It used to break 0.9 s after the win, before it got there. Checked: lands at about 3.2 s, breaks about a second later. Paid as before.
- **The Pane** sits on the back between the neck and the pack, drawn over the torso (`PANEW.at.top` 30 to 21). It used to float over the helmet.
- **The Kneel chip** on narrow phones (under 600 px, touch): above the Aim lever on the left, "Kneel · Vael", so it no longer covers the weapon tile and Fuse. Desktop unchanged.
- **The Glazier's Back up** covering the squad: already fixed this morning (Back up goes at the end).
- **Save and Continue.** A climb saves as it stands at the start of each floor (`gs2-climb`, `climbSave` in `run.js`). The title's Ascent button then reads "Continue from floor 3" and carries on: the same floor from its own seed, with the same squad, Panes, glass, Relics and mods. Closing the tab mid-floor costs that floor; closing it between floors replays the floor just won. Winning or losing, "End the climb" and Restart the run clear it. Test builds never save. A save that doesn't add up (unknown Pane, missing route) is thrown away, not played.
- **Checked** headless (Node with the real game script): the save and continue gave the same state hash in a fresh page and played on to the end of the floor; same seed twice gives the same hash on open ground and in the Nave; all five floors load and the climb ends on the Bellwarden; four CPU skirmishes finished. The Playwright suite wasn't run (no browser here). **No person has played it.**

---

## 2026-12-27 · Claude · The Glazier's page says there's more (live)

- Jarred: "it was NOT clear to me that I could scroll down on this screen. The button looks perfectly like it ends the frame." It was pinned to the bottom of the screen, over the White Pane, with the squad showing underneath it.
- **Back up** is now the last thing on the page, on every screen size.
- **More below:** until the bottom's in sight, the page fades out and a small button says so. Tapping it scrolls. It works while his cards are still turning over.
- Choosing somebody on the bench still brings your squad into view, and now Back up with it.
- Six heaps of glass fit in one row on a phone.
- **Squad descriptions** lose their colour words (Jarred), now the windows show them: "The old guard of the ward."
- **Checked:** two phones, a phone on its side and a laptop, with two and four on the bench; `panes`, `ascent`. Looks only, GV stays 223.

---

## 2026-12-27 · Claude · A window for each squad (live)

- Jarred's art, "Let's lock em in", for choosing your squad. All four in grey, so the only colour is the glass and the glow.
- **The Ascent:** the painted window replaces the pixel one on each card. A squad you haven't earned is unlit, with the padlock over it.
- **Skirmish, Pass and play, Online:** four windows in a row in place of the four boxes of text. Yours is lit, the rest are dark. The line about your squad sits underneath. In Pass and play every squad in the battle is lit.
- **Compressed:** 2.4 MB down to about 110 KB for all four, fetched just after the title is up. The rippled glass is smoothed a little so it doesn't turn to noise on a phone.
- Source: `art/glass/factions-src.webp`. `art/glass/factions.py` cuts it into `assets/glass/factions-1.webp`. The look is `.fwin` in `src/v2/front.css`.
- **Checked:** two phones, a phone on its side and a laptop; `ascent`, `invite`, `split`. Looks only, GV stays 223.

---

## 2026-12-27 · Claude · The art is a file of its own (live)

- Jarred: "Yes on splitting. It's time." An update to the game is now about a 0.7 MB download for anybody who's played before. It was 5.4. A first visit is the same as ever.
- **What moved,** word for word, out of `index.html` into `assets/game/`: the Forge's art (`art.js`), the statues (`statues.js`) and the sprite sheets (`sprites.js`). They're plain scripts loaded before the game's own, so no game code changed. GV stays 223.
- **Always the right art:** each tag carries its file's hash, so a changed file is always fetched and a wrong one never runs. If one doesn't arrive, the player gets a message and a Try again button.
- **Working on it:** still edit `index.html` and run `tools/build.py debug`. `tools/build.py single out.html` gives the whole game in one file.
- **The Forge** reads and releases the split game (`joinPage`, `splitPage`, `releaseFiles` in `model.mjs`). It still tests and fingerprints one whole page, so old saves open as before.
- **Checked:** split and rejoined is the same to the byte, in Python and in the Forge. Same maps and battles as before (`det`, `dsim`, `dsim2`, `dsimart`), plus `netplay`, `ascent`, `floors`, `reported`, `store`, a `climb`, `invite` and new `split.py`. 73 Forge tests. A release of the current save has the same art before and after the change.
- **Not checked:** a real release through the hosted Forge. `lit-height.cjs` crashes, and did before this.

---

## 2026-12-27 · Claude · Invite links for online matches (live)

- From an outside code review Jarred passed on. The waiting room's button is now **Copy invite link** (it was Copy code). The code is still there in big letters for reading out.
- Opening the link brings up Online with the code filled in and only the squad choice and Join showing. It never takes a seat by itself. A link opened in the middle of a battle leaves the battle alone.
- The link is `#join=ASH-4721` on the end of the usual address. A `#`, not a `?`, so nobody downloads the page twice.
- **From the same review, not done:** its `data:null` bug isn't one (it matched ordinary code reading `.data`). CSS tidy-up and renaming the saves aren't worth the risk. Seeds and an installable app are for later. Moving the art into its own file: done, see above.
- **Checked:** new `tools/test/invite.py` (copying, opening, joining, a full match, a wrong code, mid-battle) and `netplay.py`, both on the game's local stand-in. **Not tried between two real devices.** No sim change, so GV stays 223.

---

## 2026-12-27 · Claude · Dearer glass, Paneless, and windows in the Deluge (GV 223, live)

- **Prices** (Jarred: "6 for white 8 for one of them, randomly (like a discount) 10 for the others, and 18 for the bangers... it should really cost. Getting them should be cool, not a matter of course"). All in `GLZ`.
  - The 8 is picked fresh each visit, always somebody he can cut if there is one, never a strong one. The old price is crossed out beside it.
  - Mending costs full price: 10, or 18 for a strong one. He opens up at 6 glass, or 8 the first time.
  - Over 60 bot climbs, a squad leaves the first visit with about one Pane between them.
- **Paneless, a Relic** (Jarred: "Paneless as a relic is great"). Anyone without a Pane takes a third less damage (`RELW.bare`).
  - A white Pane counts as a Pane. A broken one doesn't, so breaking yours on purpose toughens you up. That last part is Claude's call.
  - Earned by clearing the third floor with no Panes on anybody (`RELW.bareAt`). Never dealt to a squad that's all in glass.
- **Windows in the Deluge** (Jarred: "Deluge windows are good"). Four small lit windows in the tower's outer walls, each its own colour, 3 glass each (`DELUGE.win`). It's the only glass a Deluge pays.
  - Anything that marks the stone breaks one. It only comes home if you get out of the top.
  - They're kept away from anywhere you'd stand on the way up, but every one can be seen and shot from a ledge.
  - This is the separate class of small window from the riff notes. Ordinary windows still pay nothing.
- **Test fix:** `ascent.py` failed now and then because somebody lost a point of health landing. It allows for that now.

**Checked:** the whole suite and 60 climbs. The bots skip the Deluge, so the windows have their own tests in `deluge.py`. **No person has played any of it.** The third, the four windows and the 3 glass are guesses.

---

## 2026-12-27 · Claude · Gargoyle's Tooth takes a real fall (live)

- Jarred: "should require a much higher fall. Say...a 25HP fall." The fall now has to cost 25 HP or more (`RELW.toothFall`), about 480 px. It used to be any fall that cost 1 HP or more, about 195 px.
- **The number stays out of the game** (Jarred: "Don't have the cost in the in-game description though! I like the discovery aspect"). It still reads "Walk away from a long fall".
- It also counted jetpack landings, which cost nothing. Only HP really lost counts now, so a fall a white Pane takes doesn't count either.
- Anybody who has already earned it keeps it. The Relic itself hasn't changed.

---

## 2026-12-27 · Claude · White Panes, and Traits that say so (GV 222, live)

- **White Panes** (Jarred: "maybe white panes are always there. Smaller or something. I'll let you think about it"). A thin row under the people on the Glazier's bench, always there, 4 glass (`GLZ.clear`). It takes the next hit whole, then it's gone. Nobody in it, no Feat, no button.
  - One each, worn as well as your own Pane, so there's always something to spend on.
  - Hits under 8 don't break it (`PANEW.clear`), so burning doesn't waste one. That also means it doesn't stop the Bellwarden's gun, which does 2 a round. It stops damage, not the shove, and it can't stop drowning.
  - Once you've met him, 4 glass is enough for him to open up. It was 8. Under that he still just looks at you.
  - In a fight: a white marker beside their health and a chip of glass on the shoulder. It shatters and says "Blocked".
  - New lines, Claude's: "It'll stop one. Just the one." and "Vael has one."
- **Traits** (Jarred: "when your Trait pings, it should acknowledge it"). The first time yours fires on a floor, its name comes up big in your squad's colour, with a bell and a flash on whoever it happened to (`facPing`). All four: Last Stand, Subvert, The Deep Gives, Benediction. After that, only the small words over their head.
- **Caught before it shipped:** any death in Skirmish crashed, because white Panes only exist on a climb. There's a test for it now.
- **Fixed on the way:** the Glazier's page still fits a 768-high laptop with the extra row.

**Checked:** the whole suite and 60 climbs, buying white Panes along the way. **No person has played it.** The price and the 8 are guesses.

---

## 2026-12-27 · Claude · Five floors (GV 221, live)

- Jarred: "add one more level to Ascent (five total)". `GT_STAGES` is 5. Three floors between the first Purge and the Bellwarden, so one more reward and one more visit to the Glazier.
- **Floor 4** has floor 3's Risen and crates, plus one more Peon. The blood moon is always over it now. The sky above the clouds still belongs to the Bellwarden.
- **You're never offered the kind of fight you've just had.** With three in a row it would have come up a lot.
- Anybody who has already won keeps their whole spire lit on the title.
- **Two crashes caught on the way:** the crates waiting on a floor and the crates that drop were both lists of exactly four. New `tools/test/floors.py` walks all five to a win and checks every per-floor list is long enough. To change the number of floors again, run it and it says what's missing.
- **Balance is a guess.** The extra reward and visit make a squad stronger by the Bellwarden than it used to be, and he hasn't changed.

---

## 2026-12-27 · Claude · The game is 38% lighter to download (live)

- Jarred: "compress as much as possible re: forge". The page went from 13 MB to 8.1, and the download from 8.8 MB to 5.4. Every baked-in PNG is a lossless WebP now, and a picture used twice is stored once.
- `tools/squash.py` does it. `tools/build.py debug` runs it whenever there's a PNG left, so new Forge art gets squashed at the next build. Needs Pillow.
- **The Forge** (`art/weapon-lab`) builds each release from its own PNGs, so it now looks up `LAB_PAYLOAD.small` and keeps the small version of anything that hasn't changed (`carry()` in `model.mjs`). Its saves are still PNG.
- **Checked in a browser, picture by picture:** solid pixels are identical and transparency never changes. Half-transparent edges differ by 2 in 255 at most. Same maps and same battles before and after.
- **Watch out:** the Forge's own latest save (16 Nov) hasn't got the relic weapons (W22 to W26, P01 to P05), which are on `main`. A release from it today would take them out of the game. It was like that before this. Sync the Forge before releasing anything.

---

## 2026-12-27 · Claude · The Glazier has things to do; lighter pictures (live)

- **Nine new pictures from Jarred.** Each visit he's doing something else (`GLZ_ROOM` in `src/v2/glazier.js`: where to crop on a phone, when it can turn up, what he says). Hand out the first time you meet. Some only turn up when they fit: the Diver, the Steeplejack's sketch or the Ghost's window when that person is on his bench, red glass when you've brought red, mending his hand when a Pane is broken, looking out at the city when you've lost somebody. The nap and the sparrow come whenever. Nothing repeats until he's run out.
- **The Ghost's window: shop's closed** (Jarred). Nobody there, nothing said, nothing for sale. You keep your glass for next time, so it never falls on the last visit of a climb, and it's one of the rarer ones.
- **Nine new lines, Claude's.** Jarred to keep or change.
- **Lighter.** His pictures were 2.5 MB each and are about 75 KB, one a visit, fetched during the rain. Portrait sheet 560 to about 310 KB. Logo 900 to 114 KB. End pictures about 40% smaller, as webp. To add a picture of him: `art/glass/glazier/`, run `art/glass/make.py`, add a line to `GLZ_ROOM`.
- The page itself was still 13 MB, most of it the Forge's art. See the entry above this one.
- Looks only, still GV 220.

---

## 2026-12-27 · Claude · The portraits sit in the game's world; tap one for the whole painting (live)

- Jarred: "a bit weirdly sharp on mobile in comparison to the surrounding world", then "they're so good looking I don't want to sacrifice them". Both.
- Small portraits everywhere (the Window, the Glazier's cards, results) are drawn at one pixel to one CSS pixel (`glzGrid`), so a phone's extra sharpness isn't used up on them. Tried coarser: the faces go.
- Whoever you pick on the Great Window shows larger beside their name. Tap them again and the whole painting fills the screen (`winBig`). Only people you've bought. Files are `assets/glass/whole/`, loaded when asked for.
- Looks only, still GV 220.

---

## 2026-12-27 · Claude · All fourteen portraits are in (live)

- ChatGPT's window suite, sent by Jarred, replaces every stand-in: the Great Window, the Glazier's bench, the results screen, and the unlit drawings made from the same art. Looks only, still GV 220.
- Source: `art/glass/portraits-suite1.webp`. `art/glass/make.py` cuts it into `assets/glass/portraits-14b.webp`, at one and a half times the old size. To add a person: a box in `BOX`, a name in `ORDER`, and the same place in `GLZ_ART`.

---

## 2026-12-27 · Claude · The Window in its wall; your build beside every choice; two new Panes (GV 220, live)

From Jarred's first full run (he won) and what he sent while this was being built.

- **The Great Window stands in a wall now** (`src/v2/window.js`): an arch, a rose with a petal for each person, their light on the floor, and one of ours looking up at it. More people only means more numbers in `WINROWS`. The Reliquary has one fixed frame, so nothing jumps between tabs.
- **Your build beside every choice** (`flowBuild`): sockets, Mods, Oath, Doctrines, Relics, Panes. The weapon a Mod would go on is lit. On a phone it's a button under the cards. Crates lost their old summary line.
- **Cards in a fight turn over in under half a second** (`DEALQ`). Between floors is unchanged.
- **Mod cards say what they're for with a bazooka, a grenade or a rifle,** stamped in black (`GTSH`). Not the arsenal's art: "idiot-proof". Arms crates do use the arsenal's art now.
- **The Steeplejack** (blue, Long shot twice in a climb): their next Grapnel has no end to its line and hauls faster. Gives you one if you have none. **The Banner Bearer** (orange, first Two at once or other orange Feat): nobody within 110 px can be thrown until your next turn. Fourteen people now. Both have stand-in glass from `art/glass/make.py`; the sheet is `portraits-14.webp`.
- **The last shot's glass goes home** (`glzLast`). It had nowhere to be spent. Glass you were already saving is still lost.
- **A solid turn is 55 damage, was 30** (`RW.solid`). A Mortar on its own does 52.
- **Girders by keyboard:** arrows or WASD move them both ways, Q and E turn them.
- **Fixed before it shipped:** the Window was blank on a phone held sideways.

**Not done, for Jarred to decide:** glass in the Deluge; the gunsmith.

**Checked:** `panes` (new cases for the last shot and both people), `reported` (girder keys), `feats`, `risen`, `curse`, `deluge`, `store`, `review`, `ascent`, `det`, `v2det`, and 60 whole climbs. **No person has played it.**

(The portraits asked for here have arrived.)

---

## 2026-12-26 · Claude · Break it to keep it; a small Consecrate; girders by mouse; everybody starts again (GV 219, live)

**Break it to keep it.** Jarred: "What if you *have* to break the window to get the shards? Gaining them doesn't cut it. You have to shatter."
- Only broken glass goes home: a Miracle's twelve panes, a Consecrate's four, each in its own colour (`GT.heap`). Clearing a floor and glass left in the window pay nothing. Prices are the same (8, and 14).
- He only cuts colours you've broken. His heaps are the real pieces now, one drawn for each.
- Too little to buy anything: no visit, just a line on the way past ("He looked at your hands, and went back to work."). The first meeting waits until you can afford somebody.
- The CPU, consecrating whenever it could with extra health, broke 12 on floor one (median) and 20 of 23 squads could buy. Saving up for Miracles only: 12 of 24.

**Consecrate is four panes, not a plate.** Jarred: "it takes up a lot of room." The button shows the four it would break, in their colours, at under half the old width. Once broken, the lead is left empty and the weapon glows. It says what it does until you've done it once in a climb. The Pane tag sits past the fuse button instead of on top of it.

**Bug, since the curses (GV 210): clicking or tapping the field to aim threw an error,** so girders, the Teleport and Miracles couldn't be aimed that way. Fixed. Girders and the Teleport mark now follow the mouse and go down where you click; the keys still work.

**Rare, and older:** somebody swimming could also be marked as in the air. The turn then waited for them to land, and they drowned waiting. One climb in 120 with the CPU playing.

**Fuse:** 1 to 5 already set it, but the button was hidden. It shows the keys now, and the number pad works too.

**Everybody starts again.** Saved progress is wiped once, on each player's next visit: climbs, drawings, the Window, Relics, squads, enemies met, graves, hints. Settings stay. Raise `SAVE_ERA` at the top of the script to do it again.

**Lights out** is 15% darker, measured over five maps (`CUW.dark`, `darkR`, `darkI`).

**Checked:** `climb` (about 240 climbs), `panes`, `ascent`, `reported` (two new cases), `feats`, `risen`, `curse`, `deluge`, `store`, `review`, `v2det`, `det`, and the keys and mouse by hand in a browser. **No person has played it.**

---

## 2026-12-26 · Claude · The Rose breaks in its own colours (live)

- **Jarred:** "when shattering the Rose for either, make sure only the actual colours fall, not a rainbow." A Miracle threw all nine colours at random and Consecrate always threw pink and white. Now each pane breaks where it hangs into pieces of its own glass: seven a pane for a Miracle (four on a phone), six for Consecrate. The mix on the way down is the mix that was in the window. Same when a curse or Fratricide takes panes. Looks only, GV stays 218.

---

## 2026-12-26 · Claude · The way down: Jarred's words, over just the rain (live)

- **Jarred** rewrote the first meeting as three short stanzas and wants it over the rain alone: his workshop no longer fades up behind the text, there or on later visits. The faint cloud that was there from the start stays.
- Each line now waits for as long as the one before takes to read. Words and looks only, GV stays 218.

---

## 2026-12-26 · Claude · Meeting the Glazier, results about people, and ChatGPT's playtest fixes (GV 218, live)

**Jarred, of the first shop:** "rather than this just popping up apropos of nothing, let's do a bit of a text narrative... couple of lines that fade in, over a dark background image." And: "I had 21 shards, without knowing why or what they were."
- **The way down (`src/v2/tale.js`).** The first time: four lines over clouds and rain, his lamp coming up behind them, then *Go below*. They say where the glass came from and what he does with it, name anybody who died on that floor, and end on the colour you brought. A tap brings up the rest of the lines. After that it's one line per visit about who came back, and it moves on by itself. Every line is in `TALE`.
- **The bench.** Your glass is in heaps now: one per colour you've lit, named by the Feat that lit it, and plain glass for kills. Still one total: they shrink together when you pay and a colour never runs out. Beside the total: how much was for the floor and how much from the window. New shard, bigger picture, same plates and frame as the other screens. The empty colour slots are gone.
- **One each, but he'll swap.** Pick somebody new for a trooper who already has a Pane and he offers to take the old one back. It goes back on the bench at full price.
- **Results.** Who was last and what they carried, the four of them in the order they fell, then the Great Window with anybody new setting into place. Relics have their own count. The Window remembers who carried each person first (`rec.who`, from now on).

**From ChatGPT's playtest of GV 216:**
- **The killing shot ends the fight** on Hunt, Purge and the Bellwarden, spare Lancet shots or not. It used to wait out the clock: about 45 seconds. With a crate still on the field you keep the usual retreat. A mutual kill is still a loss.
- **The rush freeze.** Real, but it froze the picture for about two seconds a Peon, it didn't strand the run. Fixed.
- **The Anchor** is found by Sent flying only, not Slammed. First benches with it, CPU playing: 33 of 40 before, 17 of 40 now. About a quarter of squads now find nobody on floor one and he offers somebody of his own.
- The reward on the road you've picked is readable. The Window doesn't mention the Glazier before you've met him. A deed names the Feat that earned it. On the last floor, or with a full bench, it says he has the drawing, not that he can cut it now.
- **Not done:** skipping his bench when nobody can buy. The bot never breaks a Pane, so its squads were always full; swapping is the answer for now.
- **Checked:** `climb` (8 climbs), `panes`, `ascent`, `reported` (seven new cases), `feats`, `risen`, `curse`, `deluge`, `store`, `review`, `v2det`, `det`. Six screen sizes, with one to four on the bench and up to all eight colours. **No person has played it.**
- **Later (Jarred):** meet him after the first failed climb, back on the Ark.

---

## 2026-12-26 · ChatGPT · Narrative voice guidance
- Jarred endorsed the Glazier encounter's understated, human voice as a worldbuilding device. Added flexible tonal guidance and a Glazier reference to [`VISION.md`](VISION.md) ([commit](https://github.com/Astrosomnia/Grimspire/commit/886abf7805ef3ca09c8af2dc57f02c4d7f490749)).
- Guidance, not immutable rules or new lore canon. No game code or dialogue changed.

---

## 2026-12-26 · Everything you're offered is dealt and turned over
Jarred, of the rolling rewards: he wants it on "rewards, crates, Oaths. Any loading thing. BUT, I don't want it like a poker machine. No spinning... Maybe a flip over a card... 'this is what you got, *this time*'."
- The reels are gone. `flowDeal`: cards slide in face down one after another (the back is the Rose with nothing lit), then turn over left to right. About 1.7 s for three; `DEAL` holds the times.
- On floor rewards, crates, Oaths, the Abyss's Forge picks and what the Glazier has. Not on the squad screen, the road or "Sockets full": nothing there was drawn for you.
- A tap or key turns them all over and never picks one, nor does a second tap within a quarter of a second. Going back to the same Oaths doesn't deal them again.
Drawing only: GV stays 217.

## 2026-12-26 · What gave you that glass; rewards roll in; a small Pane tag
Jarred: "I STILL don't see any info about what results in what colours. Chainblade gave me 3 gold, one white, and one red. None of them said what or why."
- The names were there, but they came up inside the kill close-up, over the fight, with the saw still running, and were gone before the glass landed. White glass never said anything.
- **Names wait** for the Chainblade to stop and the camera to come back (`FT_ROSE.wait` at most), and stay up half as long again.
- **Each name has its own glass beside it** (`featGlass`), the very panes it lights, and they fly from there. The same Feat twice is one name with more glass.
- **White says why:** "Kill", or "30 damage".
- **Tap the window** (when it isn't full) for the whole list; Done goes straight back to the fight.
- **A floor's reward is rolled for** (`flowRoll`): each card's picture spins through what else could have come up and they stop left to right, names arriving with them. A tap or key lands them all and never picks one. Not on crates, Oaths or the squad screen.
- **The Pane button is a tag:** the glass and what it does ("Go again"), or the Feat it's waiting for. The description opens the first time that Pane is carried in a climb, on hover, on a tap that can't do anything else, and when it asks to be broken.
Drawing only: GV stays 217.

## 2026-12-26 · Runs on weak machines; Peons climb (GV 217)
Jarred: an Acer touchscreen laptop at "probably like 12 fps", a weight audit, sliders as a last resort. And "we definitely need a Peon climbing animation. It's weird that they just float up."
- **The audit.** Nearly all of a frame is the graphics chip filling pixels: game logic 0.1 ms, drawing code about 10, the chip the rest. The old quality steps saved 23% between them: the two that shrink the picture were capped at a fixed number of pixels, so they did nothing on 1366 x 768; and after two steps that didn't help it went back to full and stopped for good.
- **Now** every step draws the lit picture smaller (`V2_RK`), the bottom ones shrink the trooper layer too (`V2_DK`) and work the lights out every other frame, and there's a step 6. Each light only fills its own square. Whole frame in software at 1366 x 768, step 0 to 6: 183, 138, 104, 72, 53, 36, 26 ms (was 179 to 137).
- **`v2Pace`** looks at about 1.3 s at a time, drops up to three steps at once, keeps the step for three days (`gs-gq`), and only goes back up if the screen turns out to be capped at 30.
- **Pause > Picture**: the slider. Moving it pins the step (`gs-gfx`); "Automatic picture" hands it back.
- **Peons (and Pontifexes) climb** hand over hand, hands and feet planted by height so they don't slide, then haul over the lip. Where there's no wall under a lip they go up their own chain (`rzHook`). Looks only.
- **Bug:** a small shove marked somebody `knocked` without lifting them off the ground, and nothing cleared it. A Peon like that started its climb and dropped it every frame, for the rest of the fight. Cleared on the ground now, and a hit in mid-climb throws them off the wall.

## 2026-12-26 · Claude · Smaller sockets (live)

- **Jarred:** gems "25% smaller", and the empty one "more knocked back. It looks like a black gem". Both done: an empty socket is now a dent in the plate with no frame.

---

## 2026-12-26 · Claude · A frame counter for everyone, for a few days (live)

- **Jarred:** the game ran at "like 12fps, if that" on an Acer touchscreen laptop. A small counter now sits in the bottom left corner: frames a second now, the average over this visit's fighting, the quality step and the size being drawn. Pause names the graphics chip.
- **To turn it off:** `FPS_SHOW=false` in `index.html`. `#fps` in the address still shows it.

---

## 2026-12-26 · Claude · Mods you can see (live)

- **Jarred:** "It's also kinda difficult to instantly perceive Common mods on weapons. It blends in." On a 360 px phone the mod line was also cut in half.
- **Sockets on the plate.** In the Ascent each starter's tile shows its two sockets: an empty hole, or a cut gem in the mod's rarity colour (Common is a bright warm white). Same on the weapon button in battle and in the quick wheel. A weapon that only borrows an effect from a starter gets a single gem in the other corner, clear of its count.
- **In words:** each mod has its own line with its gem, its name in its colour, and what it does. Short versions for this panel are in `GT_BRIEF`; the full wording is still in Your build. The quick wheel's card says the same.
- **Damage is the real figure** for the Mortar and Frag when a damage mod is in: "52 → 60". It used to say 52 either way.
- **Checked:** every pair of mods on every starter at four screen sizes: nothing cut off, and the panel is the same height whichever weapon you look at. Drawing only, GV stays 216; `dsim` matches.

---

## 2026-12-26 · Claude · Reliquary tabs hold still (live)

- **Jarred:** the new-enemy square pushed *Enemies* onto two lines and made the tabs jump. It now floats in the tab's top corner. Drawing only, GV stays 216.

---

## 2026-12-26 · Claude · The Glazier starts with nobody (GV 216, live)

- **Jarred:** "Is starting with 6 available tipping the hand too much? I'd rather start with 0, but be able to pay for one or two. It makes the moment more instructive and feels more narratively logical."
- The Great Window starts as twelve gaps. The first Feat you pull in a colour finds that colour's first person (red the Butcher, blue the Ghost, gold the Saint, pink the Martyr, pale blue the Diver, purple the Anchor); the other six deeds are as before. So what you did on floor one decides who's on the bench when you meet him: one or two people, all in colours you've lit, all affordable. If you found nobody, he has one lying about.
- Until you've met him, nothing mentions him: no notice when you find somebody, and a gap in the Window only says "Somebody's missing".
- Whoever you find later in a climb joins the bench, up to four. Anybody already bought stays bought.
- **Checked:** `panes.py`, `ascent`, `climb` from a blank save. **No person has played it.**

---

## 2026-12-26 · Claude · The Glazier, twelve Panes and the Great Window (GV 215, live)

- **Jarred:** "Let's build the update, the additional Panes, and the first MVP of unlocking them", then "push it to main IF it makes sense" and "It doesn't have to be every Pane. Just what works ATM."
- **Nobody starts a climb with a Pane now.** After floors 1, 2 and 3, and after the reward, you stop at **the Glazier**. It's a menu for now, no room to walk round.
  - Four drawings a climb, always at least one you can have cut and one you've never bought. He can only cut a colour you've lit this climb; the rest stay on show, uncut.
  - One purse. Glass you broke (Miracle, Consecrate) pays in full, what's left in the window pays half, and clearing a floor pays 8. A Pane costs 8, the Ferryman and the Unrelenting 14. Mending costs what the Pane cost.
- **Twelve Panes.** From the start: Butcher, Martyr, Saint, Ghost, Diver, Anchor. By deed: Red Hand, Glutton, Mason, Escape Artist, Ferryman, Unrelenting. A deed is always the Pane's own colour of Feat, some number of times in one climb.
- **Red lights red.** Any Feat of a Pane's colour relights it, not just the one named on it.
- **Show, don't tell (Jarred, of "relights" and "relit by").** Both gone. The dim Pane's button holds the Feat's word, cold. Pull it and the word on screen dissolves, a streak of that glass falls to the trooper, and the button fills.
- **The Great Window** is the first page of the Reliquary: a gap for somebody you haven't found, lead lines once the Glazier has the drawing, full colour once you've bought them once.
- **Fixed on the way:** a drowned trooper's Pane stayed lit.
- **Where:** `src/v2/glazier.js`, `glazier.css`, `panes.js`. Numbers are in `GLZ` and `PANEW`. `#panes=off` takes it all out. Pictures: `assets/glass/`, built by `art/glass/make.py`.
- **Checked:** `panes.py` (all twelve, the shop, the deeds), `feats`, `risen`, `v2det`, `curse`, `ascent` pass; `dsim` matches the old `main`, so Skirmish plays the same. `climb.py` (new) played 18 climbs through the real screens with no stalls or errors. **No person has played it.** Every number is a guess; glass piles up by floor 3.
- **Ask (ChatGPT):** four of the windows are yours. The other eight are stand-ins with an emblem. **Jarred: "the windows should all be people; recordings of moments of Deed."** The eight: Red Hand, Glutton, Mason, Escape Artist, Diver, Ferryman, Anchor, Unrelenting.

---

## 2026-12-26 · Claude · Panes, after Jarred's first go (branch `claude/panes`, GV 214, not on `main`)

- **Jarred, one level in:** "It's unreal. Works super well." Three problems: "Butcher just looped like crazy" (a second strike, a double kill, half the Rose in one turn); it wasn't clear what gave which colour, or that the red one relit it; and the glow was "a tad too strong, it's erring light. Doesn't feel like a hanging glass thing".
- **Light it one turn, use it the next.** All four Panes: spent this turn, it can't be relit until next turn; relit this turn, it can't be used until next turn. At best that's every other turn. A Ghost with a good long shot had the same loop.
- **The Butcher's second strike lights nothing in the Rose.** A double kill on it used to be worth 7 panes. First strikes pay as before. `PANEW.rose=true` puts it back. This half is Claude's call, for Jarred to judge.
- **Saying why:** when a Feat relights a Pane, its name on screen has a line under it, "relights The Butcher". A dim Pane's button names its Feat in that Feat's colour: "Relit by Up close: kill in melee".
- **Glass, not a lamp:** the halo is half as wide and under half as strong, and it no longer floods the trooper and the wall. `PANEW.glow`.
- **Checked:** `panes.py`, `feats`, `risen`, `v2det` and `curse` pass; `dsim` matches `main`. Nobody has played this version yet.

---

## 2026-12-26 · Claude · Panes, the 2.1 test (branch `claude/panes`, not on `main`)

- **The idea (Jarred, with GPT and Claude).** One small piece of coloured glass per trooper. It changes that trooper and nobody else. **Lit:** ready. **Dim:** spent, and that trooper's own Feat relights it. **Broken:** gone. You can break a dim one on purpose to use it one last time; damage never breaks one. It dies with its trooper: no drops, no picking one up.
- **The four,** handed out in squad order on floor 1, Ascent only:

| Pane | Does | Relit by | How |
|---|---|---|---|
| Butcher (ruby) | A melee hit offers another move and melee strike, 12 s | Up close | Button, for 6 s after the hit |
| Ghost (cobalt) | The Risen can't pick them until your next turn. Stray damage still hurts. If they're the only one left, they're found | Long shot | Button, before or after the shot |
| Saint (gold) | A kneel doesn't cost the shot | Amen | Button, at a grave |
| Martyr (magenta) | A blast around them, 38 damage, radius 44. Doesn't hurt them or dig | Overkill | Button, doesn't cost the shot |

- **The button** sits by the weapon: whose Pane, its state, what it does. **V** on a keyboard. Breaking takes two presses.
- **Nothing goes off by itself (Jarred, same day, GV 213):** "It should always be a choice. It can pop up to engage it, but it should be a triggered moment." The first go fired the Butcher's and Saint's automatically. Now the button lights up and pulses when their moment comes, and ignoring it spends nothing. Watch whether that gets annoying.
- Once a turn per Pane, or the Butcher would relight himself forever. Dim stays dim between floors. Whoever you kneel for comes back with a dim Pane, not a broken one.
- **Ghost lasts one round,** not until they next act, or you could park them unseen and never pick them.
- **Drawing:** six pixels between the neck and the pack, in the trooper's own frame. When a Feat's name turns to glass, a thread of it goes to the trooper, and it clinks.
- **Not in yet:** the Glazier, the purse, any way to mend a broken Pane, replacements for new recruits.
- **Where:** `src/v2/panes.js`, `panes.css`. Every number is in `PANEW`. `#panes=off` takes it out. GV 213.
- **Checked:** `tools/test/panes.py` (new); `dsim` matches `main`; curse, feats, risen and v2det pass; sixteen machine-played floors and four button-mashed ones, no stalls. **No person has played it.** Every number is a first guess.
- **What we want to know:** do you pick a trooper because of their colour, do you take a worse shot to relight one, and does breaking one hurt?

---

## 2026-12-25 · Claude · Title footer (live)

- **Jarred:** "clumsy, stacked like this". Field report is off the title; it stays in the pause menu as *Report a bug or idea*. The Reliquary plate is smaller, without the count. Best climb is off the title too (Jarred: "let's kill it for now. It's related to a part of the game that we haven't even fleshed out fully yet"). The game still records it.
- On portrait phones the menu and footer now move up when the screen is short, so nothing runs into the copyright line. Checked at ten sizes, 320x568 to 1920x1080. Drawing only, GV stays 211.

---

## 2026-12-25 · Claude · The Rose says why (GV 211, live)

- **Jarred:** "we need to make 'why did that glass appear in the rose' clearer. Maybe the feats appear onscreen, and those sort of dissolve into the glass that flies up to the top. All except white, which is just from hits, right? ... sometimes like 4 colours appear and I have no idea what or why."
- **Why it was unclear.** The names and the glass were two effects that happened to overlap: every shard flew from the body at once while the names sat in the middle and faded on their own. Three things also put glass in with no reason given: in Skirmish the window simply swapped to the other squad's when the turn passed (that's the "4 colours"), the Broken Halo lit four panes at the start of a floor, and the Tithe Box lit one from a crate. A fifth name at once pushed the first off before it could be read.
- **Now:** names fade up one under another, wait to be read, then go in the same order. The word unravels from one end and is already rising as it does. It turns into its panes on the way up, one leading the next along a slight curve, and each peels off into the place it lights. About two and a half seconds for one feat, five for four.
- **Third go.** The second gathered the panes over the name, held them, then sent them up. Jarred: "Rather than have the text dissolve into three, which fan out, pause, and then move up, let's just have it turn into three as they move up. They can sorta lead each other with a little organic curve." So nothing stops between the word and the window (`rosePath`, `featDust`).
- **The mood (Jarred, of the first):** "a little too jaunty, erring playful. It's close though." The first go popped the names in, fluttered the letters sideways, spun the glass along swooping arcs and landed each pane with a sparkle and a climbing note. All of that is out. Since then everything moves one way, up; the glass is cut from the window itself and already turned the way it'll sit, so it never spins; it starts slow and stops slow; the pane glows as the window takes it; and there's one low bell for each name.
- **White means a kill or 30 damage in a turn, and nothing else.** Last one standing was white too; it's gold now.
- **In Skirmish and online** the window waits for the last of a squad's glass, then goes dark, and the next squad's window lights up.
- **Relics say so:** Broken Halo and Tithe Box come up by name and turn into their own glass.
- Glass keeps its colour once it's in the window. Amber used to come out yellow.
- Timing is all in `FT_ROSE` in `rose.js`. `tools/test/feats.py` is new.
- **GV 211** because Last one standing's pane has a different colour, and panes travel with an online match.

---

## 2026-12-25 · Claude · City windows back to small and plain

- **Jarred, on the leaded glass in the skyline:** "Don't do windows like this. Keep them subtle, small, and single colour in the background, like it used to be, but sparsely." The patchwork panes from this morning's batch are gone, along with `#glass`.
- What's lit now is the little slits the skyline was drawn with, all in the sky's one neon colour. Most have gone dark: one small group about every 230 px of skyline, a handful on screen. `CITY_LIT` in `light.js`, and `cityLights()` does it for the full sky and the phone's painted one.
- **Found while testing it:** on a device whose frame rate dipped, recovered and dipped again, the bit that lowers the picture quality to keep up could trip over itself, dropping a frame every couple of seconds and never lowering anything. In since the painted phone sky went in (24 Dec). Fixed in `v2Pace` (`light.js`).
- Drawing only, so GV stays at 210 and nobody has to refresh to play online.

---

## 2026-12-25 · Claude · Cursed crates, all 21, live (GV 210)

**The idea (Jarred).** A crate that looks like any other. Open it and a single curse lands on you, then it's a normal crate: "you get the pro choice, but there's a random con. That way there's no 'pick the least bad each time'."

**How it runs**
- No tell. A red card with a sigil says what you've got, then the usual pick opens with the curse still written across the top. In a fight it's a small red roundel beside your squad's name with the turns left inside, as a numeral. Point at it (or tap it on a phone) and it opens to say what the curse does and how long it has left; tap again or anywhere else to shut it. A curse that lasts the whole floor shows its sigil in place of a numeral, and one that hasn't started yet is dim. (Jarred: the first label was "a bit big".)
- **Ascent:** about one crate in six, from floor 2, one a floor at most, never the same curse twice in a climb.
- **Skirmish and online:** about one in five. You get the crate as normal, and everyone sees the card and who opened it for 2.6 s. The clock waits. One curse per squad at a time, no repeats in a match.
- Curses belong to the squad that opened the crate. The big ones (gravity, stone, Volatile, Seized up, High water) hit everybody. The ones about what you see or press (Lights out, Headstand, Crossed wires) only bite on that player's own turns. Online the opponent's screen goes dark or turns over with them (Jarred: "They're basically seeing how their opponent is playing"); at first it was the cursed player's screen only.
- **Crossed wires is something you can see** (Jarred: "something is askew"). The world swims by a pixel or three, and a slow band drifts across it where the edges come apart into red and blue. It's stronger for the first second, then settles. Troopers and shots move with the stone; names, the reticle and the interface hold still, so you can aim. In the last lit pass (`uCW` in `light.js`, `cuWarpU` and `CUW.warp` in `curse.js`: swim, split, opening kick). Holds still for anyone with reduced motion on.
- Timed curses start on your **next** turn, so you always get one normal turn with what you just picked.
- CPU squads can be cursed too, with the 16 that mean something to a CPU.

**The 21.** Straight away: High water, Trade places, Parting gift. For the rest of the floor (four rounds in Skirmish): Moonfall, Soft stone, Slippery, Volatile, Bound. Counting down: Hot potato, Marked. On your next turns: Seized up 1, Headstand 1, Possessed 1, Lights out 2, Crossed wires 2, Frags only 3, Lucky dip 3, Gale 3, Pinball 3, Return to sender 3, Sleepwalker 3. Evil twin is out (Jarred). Marked needs CPU enemies, so it never comes up between people.

**Where:** `src/v2/curse.js` and `curse.css`; every number is in `CUW`. Odds are on the Balance Sheet. `#curse` in the address curses every crate and lists all 21 in the pause menu; `#curse=dark` (or any id) picks one. It does nothing in an online match, where two players with different odds would end up in two different matches.

**Checked**
- `tools/test/curse.py` (new): every curse does what its card says and lets go on time, in the Ascent and in Skirmish.
- 53 CPU battles with curses laid all the time: all finished, longest turn 18 s.
- Online between two simulated devices: 98 turns with a curse in play on nearly every one, both always agreed, Possessed included (`netplay.py 14 0 curse`).
- The rest of the suite, same as 208.
- **Not checked:** by hand, on a real phone, or online between two real people.

**Asks**
- **Jarred:** play them. Which ones are too mean, which are too tame, and is one crate in six right?

---

## 2026-12-25 · Claude · The Christmas batch: statues get their depth back, the Deluge can't trap you, a little warmth in the grey (GV 208)

**The set pieces**
- **Jarred:** the flatter look lost depth and is "less... perceptible"; the head never looked like the key art's. Agreed on both. Flat planes matched the stone but threw away the form.
- **Now it's form first, then stone.** One strong light gives each piece a lit side and a dark side on the key art's own ramp (S01's, sampled); then ragged edges, fold lines, cracked plates and pits go over it. `tools/colossus/bake.py`, `cut.py`.
- **They catch the moon.** A statue's lit side takes a share of the moonlight and holds less of the shadow, so it stands off the sky (`COLHERO` in `colossus.js`; 0 turns it off).
- **A new head,** sculpted after S01: tipped back in profile, eyes closed, hair in stone blocks, a broken stone halo you can stand on. It takes the Veiled Queen's place (still `queen` in the code). The other five have exactly the same stone underfoot.

**The Deluge**
- **Jarred:** you could run out of grapnels and jump packs and be stuck for good.
- **Crates on the way up,** three to six a tower: grapnels with girders, then grapnels with a jump pack. Run through one to take it. Girders work in there now.
- **Slabs grow back** 4 s after they fall (the outline fills in first). They wait if someone's in the way, and come back at once for a new trooper.
- **Nobody goes in with nothing:** at least one grapnel and one cutter each. All in `DELUGE`: `back2`, `crate`, `least`.

**Every mode**
- **You always have a Plasma Cutter.** Every squad's turn starts with at least one (`CUTMIN`, and on the Balance Sheet). It doesn't add up.
- **The clock stops while the weapon wheel is open,** and so do your feet.

**Black and white**
- **Warm things keep a trace of themselves.** What helped the Deluge in colour was the oxblood cloth and the amber candles. So cloth, candle flames and the light they throw, timber and gilt keep some colour now; blues, greens and violets still go grey. `#warm=0` off, `#warm=1` flames and cloth, `#warm=2` a breath of brown in the timber as well (the default). `MONO_WARM` in `mono.js`.
- *(Cut the same day, see above.)* **A few lit windows in the far city:** real openings in the skyline plates (roses, triple lancets, drums) get leaded glass, in the sky's own neon or candlelight. One or two to a building. `#glass=0` none, `#glass=1` the default, `#glass=2` all of them. `CITY_GLASS` in `light.js`.

**Menus**
- Enemies is out of the pause menu; it lives in the Reliquary.
- The Reliquary is a small plate with an icon and its count on the title, under the main menu, not a line of small print.
- Consecrate is a button beside the weapon tile (above it on phones).
- The way up: the panel and buttons keep one width whatever the text, and the window painted behind the glass no longer runs under the words.
- The clock was 6 to 20 px off centre on phones. It's in the middle now.

**Found by playing it by machine**
- **Knocked down on a rough edge, you could lose the whole turn.** On a lip of stone one pixel thick the game landed you and dropped you on alternate frames, so you never got up. People and CPUs both; since about 21 Nov. Whatever you can land on, you can stand on now (`updTrooper`).
- **CPU swimmers** kept trying the same bank until the clock ran out, or picked the jump pack, which can't lift anyone out of water. They try one way, then the other, then act from where they are. Any CPU stuck on one thought for 14 s gives up its turn. In 72 CPU battles, turns that ran the full 45 s went from six to none; the longest is now 19 s.
- **The way up** was 12 px too wide on phones after the change above, caught by `ascent.py`.
- **Ask (Jarred):** jumping out of the water barely lifts you: 6 to 8 px, though the code plainly means a proper hop. Fixing it is one line, but hopping would also cross water faster and take less damage than swimming. Left as it is until you say.

**Checked:** ascent, v2det, reported (22, with the two stalls added), risen, guillotine, netplay (normal, late, lost), dsim, dsim2, dsimart twice, readability 16%, wheel, review, store, new `deluge.py`, 72 CPU battles, several minutes of random presses. Six skies and every set piece looked at in grey, on desktop and as a phone draws them. **Not played by hand, and not seen on a real phone.**

---

## 2026-12-25 · Claude · The wheel lets go, the statues are cut from the same stone, and a black title screen (GV 207)

**Jarred asked**
- **Weapon wheel (touch):** the magnetism is gone. Four things were tugging: a pull onto the nearest weapon, 6° of stickiness, a long hold past the end of a group, and a pointer that sped up with your thumb. Now the pointer moves 2.4 px for every px of thumb and nothing pulls it (`WHEEL` in `wheel.js`). `tools/test/wheel.py`.
- **Statues, hand, Queen, bell, organ:** the soft shading is out. They were a smooth sculpt squeezed into eight tones, then rounded off again by a smooth depth map. `tools/colossus/cut.py` cuts each one into flat planes, one tone each, with ink in the folds and tool marks instead of blends. Metal gets straight bands and corrosion. The light now reads the drawing itself, as it does on every other piece. Exactly the same stone underfoot (`statuedata.js` is unchanged).

**Found by playing it by machine**
- **Leaving a climb landed on a black screen.** Back to title, or the end of a run: the title's dive into the spire was never undone, so you had to reload. Live since 2.0. `quitToTitle` brings it back up.
- **CPU squads stood still for up to 45 seconds.** Since 21 Dec the Plasma Cutter doesn't end a turn, but nobody told the CPU: it bored its tunnel, then waited for the clock. In more than half of 36 test battles. It plans its next move now, and any CPU turn with nothing left to do ends itself. Longest turn in the same battles: 18 s. (Changes the sim, so GV 207.)

**From GPT's stage 2 review** (sections 1 and 2 were mostly GV 206). Checked, then fixed:
- The Bellwarden stays in view while his card is up, and on a wide screen he and your trooper share the frame until you act.
- The tap that sends a floor card away doesn't press the button under it.
- The aiming dots stop at stone, with a mark where the shell would hit. They used to run on through a low roof.
- Last-one-standing lines get said. The victim was being counted as alive.
- G, R, P and the digits can't be bound to something else.
- Run time and Battle time stop while paused. The Blade's bigger pack starts at a full bar, not one and a half.
- Field reports say where they were: floor, fight, template, Oath, seed, turn, weapon.
- **Left alone:** all the copy, first-squad and Oath offers, starting positions, HUD rose. Jarred's call.

**Checked:** v2det, ascent, reported, risen, guillotine, netplay (normal, late, lost), dsim, dsim2, dsimart twice, readability 17%, plus new `wheel.py`, `review.py` and `store.py` (blocked, full and rubbish save data). About 2,000 random presses with no errors; no memory growth over 30 battles. **Not played by hand, and the wheel hasn't been felt by a real thumb.**

---

## 2026-12-25 · Jarred · The neon level is settled

- Level 3 stays as it is, spread of the light included: "Stark, clearly black and white, but with a wash of digital colour. It has a Gotham quality." It's the target in `docs/GRAYSCALE.md` for anything new.

---

## 2026-12-24 · Claude · Sewer splashes stay in the sewer, and Training Grounds is back to two buttons (no GV change)

- **Jarred:** take the Deluge and the test builds out of Training Grounds. Jumping into sewer water splashes in the sump.
- **Splash:** the droplets were in the right place, but the ring and plume that go with them were always drawn on the sump. They land on whichever water was hit now, stay between that pool's edges, and are smaller in ankle-deep water (`dressRipple` in `dress.js`). Drawing only.
- **Training Grounds:** Free Fire and Tactical Sim. "Try the Deluge" is gone. The Ascent test builds are hidden unless the address ends in `#test` (or it's the debug build). "Unlock every squad", which lives in there, stays however each device had it.
- **Checked:** the same jump filmed before and after; the sump still splashes; `ascent.py`, `reported.py`, `v2det.py`.

---

## 2026-12-24 · Claude · Some neon back in the grey, and a sky that moves on phones (no GV change)

- **Jarred:** maybe 1% too black and white. Some neon would still be good: the beams in the background, maybe the neon lights. And do the clouds and aurora move?
- **Neon, one hue per sky** (`MONO_NEON` in `mono.js`): violet for Vesper, Ashfall and Choirlight, blue for Storm and Above cloud, red under the Blood moon. Squad pink and cyan stay the squads' own. Lamps, candles and windows on the battlefield stay white.
- **Three levels, to find the line.** `#neon=1` the far-off volleys; `#neon=2` adds the neon crosses, tubes and strips on the battlefield and the light they throw; `#neon=3` (the default) adds the searchlights and a few city windows. `#neon=0` is how it was.
- **Volleys** had been greyed on desktop but not on phones. Both are in colour now.
- **Phones had a still sky.** Clouds drift and the aurora ripples on desktop, but a phone drew one painted picture. Phones now draw the same moving sky at a third of the size, about eight times a second, under the painted city, searchlights included (`lite.js`, `v2SkyDraw`).
- **If a phone can't:** once a session it compares what it drew with the painted sky and goes back to the still one if they don't match, if the shader won't build, or if the phone is struggling. `#still` forces it. `LIT.skyWhy` says which and why.
- **Checked:** six skies, both ways up, grey and colour, all draw the live sky with no errors; broken on purpose both ways, it falls back. `readability.py` 16%, `v2det.py`, `ascent.py`, `reported.py`. **Not timed or seen on a real phone.**

---

## 2026-12-24 · Claude · Zooming no longer slides the background about (no GV change)

- **Jarred:** zooming in makes the birds and ships move around weirdly, like they're on a different plane.
- **They were.** Birds and barges zoomed out from the top left corner of the screen, and followed the camera up and down at a different rate from the skyline behind them. The skyline, clouds, moon and searchlights had the same corner problem, only milder.
- **One rule now** for everything behind the battlefield: it's placed from the middle of the view (`skyMid`), so zooming opens it out from there. Birds and barges sit on the furthest skyline band's own plane (`skyPut`), across and up, so they never move against the roofs they fly behind. Phones (`lite.js`) do the same.
- **Birds popped in and out:** a flock on its own didn't count as something in the sky, so it was only drawn while a barge or a distant volley was up there too. It counts now.
- **Checked:** zoomed in on the same spot before and after, desktop and phone; `v2det.py`, `ascent.py`.

---

## 2026-12-24 · Claude · GPT's first list of bugs, all confirmed and fixed (GV 206)

- **Jarred** passed on GPT's list and asked if I agree. Every one reproduced on the live build (GV 205) before it was touched. `tools/test/reported.py` plays each one out; run it on an old `index.html` to watch them fail.
- **Consecrate** works every turn again. The flag from the first use was never cleared, for either squad.
- **Online softlock:** the end of a turn sends its last message and its result separately. If the result landed first, the next player stopped listening and watched for ever. They keep listening now, and if the message never comes they move on to the result after five seconds. Two more found in the same code: with three or more players, someone slow to finish watching could get stuck or pick up at the wrong turn.
- **Bellringer's Rope** puts its two bells in hand on that floor. They were going into a bag that had already been dealt out.
- **Keys and windows:** whatever window is on top gets the keys, Escape or P closes it, and nothing reaches the battle underneath. Online, where the battle doesn't pause, the pause menu let them through too (Enter jumped).
- **Back to title** and **Restart the run** ask once more on a climb.
- **The drowned stay drowned:** someone who fell, was brought back and then drowned can't be raised by the Miracle.
- **Enemies tab** counts Risen who drown or fall out of the world.
- **Oaths:** the Marksman's bonus is for shells and grenades, not fists or blades. Ruin and Sanctity use the figure on screen, so exactly 2.5% pays, and they count again at the end so the last blast is in.
- **Sump Charter** always brings them back on 15.
- **Checked:** `reported.py` (20), `netplay.py` normal, `late` and `lost`, `v2det.py`, `ascent.py`, `risen.py`, `guillotine.py`. The three-player case is tested on one machine, not with three real people.

---

## 2026-12-24 · Claude · Back to brick, and set pieces missing their insides on the first battle (no GV change)

- **Jarred:** ground back to brick for the moment. The rock still has rough edges, and the brick worked.
- **Brick is the default.** `#rock` in the address shows the rock while it's being polished; `ROCKS=true` in `ground.js` brings it back. Paint only: the same seeds give the same maps, so both online players can differ. The new rock maps and the uneven land ends stay.
- **Mono:** brick goes darker with depth than rock did, so deep stone gets a bit more light (`MONO_K.deep`). The Saint's lantern burns white like every other lamp.
- **Bug fixed:** on the first battle after loading, statues and set pieces could lose their insides and have brick painted over them. Their three pictures shared one waiting list, so the first to load drew the other two blank. Each waits for its own now, and they load with the page.
- **Checked:** eight maps in both grounds, same map hash; pictures loaded late and out of order on purpose; `v2det.py`, `ascent.py`.

---

## 2026-12-24 · Claude · Grimspire 2.0 is on `main` (GV 205)

- **Jarred:** "can we just push this to a main branch", so there's one GitHub link that's always up to date.
- **Now live** at https://astrosomnia.github.io/Grimspire/, which GitHub Pages builds from `main`. It includes the Ascent, 2.0 and the black-and-white look. The live game was GV 98 before this.
- **From here:** work on `main`. `claude/grimspire-2` and `claude/grayscale` are finished with.
- **To go back:** the last 1.0 commit on `main` is `7e5a06d`. Revert to it with new commits, never a force-push.
- **Online:** matches that were in progress may not carry over, and both players need to refresh. The game tells them.
- **Balance Sheet:** nothing was pending. Kneel health (35) added.
- **Still not done:** nobody has played 2.0 by hand from start to finish, and it hasn't been timed on a real phone.

---

Older entries, back to October: [`archive/LOG-to-2026-12-24.md`](archive/LOG-to-2026-12-24.md)
