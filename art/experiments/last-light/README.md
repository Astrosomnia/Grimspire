# GRIMSPIRE / Last Light

**What if the way out of the flood was a dead saint’s halo?**

[![A drowned saint under a suspended iron arch](halo.png)](last-light.mp4)

[Watch the 8.8-second motion study with sound](last-light.mp4) · [See a proposed turn at normal zoom](turn.png) · [Open the test notes and data](proof/README.md)

13 December 2026 · Direction study for Jarred · Based on [GV 78](https://github.com/Astrosomnia/Grimspire/tree/cc1894759ddb1e86cf49b406197c5af099378f0b). The film is staged animation. The branch contains concepts, native pixel experiments and review evidence. None of these changes is playable, approved or released.

## The call

**Build one exceptional Drowned District encounter.** Give Ash and Choir different bodies, make the city legible from a distance, then let a player do something consequential to its most recognisable landmark. Put that decision in the second encounter of the short solo prototype. Hold the rest of the catalogue until we know players want another go.

The game already has the parts that make a good frame. A fallen saint, the original cathedral façade, reflected neon and a precarious crossing. In a typical turn the camera selects a small part of the architecture. The brightest thing in it can be a nameplate or an aiming ring. At that point, another pass over the stone buys very little.

In the live desktop match I could find Ezekar’s label under a fallen arch before I could find his head. At close range the armour came through, but the other side of the fight vanished. This is the tension I’d solve first.

## Two ways to paint the same moment

![The same composition in graphic pixels above and painted light below](worlds.png)

**Take the top frame into battle.** The broken arch, each fighter’s footing, and the light falling from the eye all read quickly. Take the lower frame’s depth, wet highlights and soft distant silhouettes into the sky and water. Save its full sculptural treatment for the title, squad portraits and aftermath. Both images cheat the scale of the actors and put them on similar shelves. Neither is a level design.

Keep the restricted palette. Let the moon carry a concentrated raspberry red against an indigo sky. Reserve the full red wash and a conspicuous change in the water for sudden death. Test the moon against the existing cold version before making it permanent. The original K08 remains the masonry reference. The November rollback taught us what high-frequency detail does to moving stone on a phone.

## The fairer test

**Seed 23, same terrain, same camera, same five visible fighters.** These are local Canvas 2D renders. The first shows the existing world and its in-world labels. The browser HUD sits outside that canvas. The second uses an experimental sky, two new torso drawings, wider stances and an illustrated HUD proposal. The V command and the new HUD are mockups. The published WebGL lighting still needs its own comparison.

![Current local canvas, before the external HUD](baseline.png)

![The same round with a proposed sky, silhouettes and interface](turn.png)

The moon gives the left stair a silhouette. The empty area above Thrask makes his turn obvious. The right tower still swallows dark armour and the triangular light can be mistaken for a player marker. I’d reduce the fixture contrast there and put a thin cool edge on the two bodies before adding detail anywhere else.

- **HUD.** One full active name and HP. Small faction-shaped health marks for the rest. Show exact information on hover, touch, damage and Survey. Offer always-on labels. Keep seconds, wind, resources and the current action explicit. Preserve the original charge feedback and a high-contrast reticle option. Try the four-squad case before committing to the spacing.
- **Arsenal.** On desktop even the bottom of Tools was cut off at 1363 × 936. Replace repeated paragraphs with a stable category and icon grid, quantity on each item and a single explanation for the highlighted choice. Keep unavailable items in predictable positions. Preserve keyboard selection, previous choice and focus on close.
- **Controls.** Keep the existing mapping, recenter, edge pan, zoom and adjustable touch levers. Offer hold-to-survey and an accessible toggle. Restore the exact previous view on release. Never move the camera under a held action or spend turn time on a reveal. On touch, separate inspection from confirmation and test a cancelled thumb drag. Explain adjustable controls on first use.
- **First impression.** Give the title one composed view of the half-drowned face. Keep the logo. Align the mode choices in one column with a clear return to the last mode. Carry one battered portrait and the decisive moment into the existing results screen. Defer that polish until the play view wins.

## Make the troops identifiable in silhouette

![Ash Legion and Neon Choir character direction](troopers.png)

**Ash leans into the wind. Choir hangs from it.** Give Ash a forward brow, horizontal slit, bent stance and a single ragged plane of oxblood. Give Choir an upright mask, vertical light, split habit and a loop of cable. Its iron arc is attached and visibly incomplete. Reserve the immaculate floating crown for Halo Guard.

![Current and proposed torso studies, enlarged and at representative view scales](rig.png)

I drew both torso sets in 41 × 58 cells and ran them through the local character renderer with the current arm, legs and gear. The mantle reads. Choir’s cable disappears first at phone size. Enlarge the negative space, thicken the boots and separate the forearm from the ribs. The next sheet should show idle, stride, crouch, jump, impact and recovery from both sides. Include the pack and a bulky item. Fail the design if it relies on colour alone.

### Make the equipment belong to the city

![Existing idle animation compared with a new stained-glass equipment and pose study](relic.gif)

The current equipment already has light loops. Here the Plasma Mortar borrows the cathedral’s three lancet windows. The pulse travels through the glass, the stance compresses and the cloth follows. The left shows the current idle treatment. The right is an authored 2.5-second pose and light study. In play the visual phases would follow the existing action state so a quick press stays quick. Next, try the opposite gesture with a thrown item. Keep the timing, rig geometry and game rules fixed for this comparison.

## The camera has to show the game

![Default and proposed temporary framing on two real generated layouts](survey.jpg)

In 72 controlled openings, permanent desktop zoom at 1.45× left all opponents off screen 15 times, up from 5 at 1×. The main sump was below the default frame in 56 openings, including 11 of 21 in the Drowned District.

**Survey** temporarily frames the actor and nearest opponent. In drowned layouts it also tries to show a strip of the water. A geometric trial fit both centres in 72/72 desktop views, kept default magnification in 66 and included the water in all 21 drowned cases. One landscape phone projection failed. Show an edge cue there. These numbers measure framing. Actual recognition, occlusion and comfort need player tests.

## The moment worth recording

The stone head is already in the world. Give its broken halo a job.

1. **Read the bargain.** The high belfry has an objective. A fast climb reaches it from one side. A sheltered path under the face is going under. The suspended halo leaves a gap in the high road. A visible chain holds it up.
2. **Decide.** Ring the bell to drop the arch. Anyone can use it, including the opponent who gets the next turn. Leave it hanging to protect a lead, or sacrifice that advantage to get a stranded squadmate home.
3. **Hear the consequence.** The chain parts. Stone seats with a single low note. Each window catches light in sequence. The first boot lands on the new crossing. Give the player control of that walk. A silent viewer should recognise the cause and effect.
4. **Make it safe to prototype.** Use a fixed, one-way transition between two authored collision states. Keep the moving portion off the traversal plane until seated. Test occupied landing cells, broken supports, reconnect, repeated triggers and simultaneous flooding. Skip the visual flourish under reduced motion. Start offline. Avoid a general moving-terrain system until the choice proves interesting.

The film compresses a turn into a single shot and omits the alternate routes, action prompt and tactical HUD. For the first public gameplay clip, capture an actual decision, crossing and enemy response in one take. Keep the interface visible long enough to establish player agency. If sharing this study earlier, label it as a concept.

## Build order

| Pass | Deliverable | How we decide |
|---|---|---|
| 0 · Trust the match | Fix map ordering, art readiness and modal input. Record cold start, frame time and memory on desktop and phone. | Same seed and inputs agree across two clients with different cache speeds. A focused panel never consumes a swap. |
| 1 · Win one turn | Test two bodies, two equipment gestures, a quieter HUD and Survey on seeds 23, 67 and 72. Run the opening sweep again. | In a brief blind test, at least four of five people identify the active unit, both sides and a viable route within two seconds. Check grayscale, four squads and a slow pan on an actual phone. |
| 2 · Give the city a rule | Build the halo encounter offline with a high climb, a low passage and a bridge that stays down once released. Compare the same objective with a static bridge. | Watch five unfamiliar players. Do they infer the chain’s purpose? Do we see both a deliberate release and a deliberate refusal? If everyone drops it immediately, change who benefits. |
| 3 · Test the run | Skirmish, belfry objective, guardian. Carry squad state through two reward decisions. Keep standalone PvP available. | Target 10–15 minutes. Track AI wait, route, surviving squad, upgrade effects and unprompted replay. Record a real clip when the moment survives ordinary play. |

These are proposed acceptance tests. None of the user tests above has been run. Continue in the HTML prototype. Carry the decisions, control feel and visual rules into a later rebuild.

### Two engineering issues to address first

- Switching the registration order of just K01a and K01d changed five of six tested starts with the same art key. A local trial picking variants in manifest order made all six agree. This is a reproducible risk to deterministic play. I haven’t witnessed a live multiplayer desync.
- X can change the active trooper behind Arsenal. A fast pause/resume can also carry a queued swap through. Local input guards stopped the reproductions.

**Loading.** Eleven rock documents occupy 62.1% of the raw HTML. Two currently excluded rocks add about 682 KB in a local gzip test. Preserve the art originals and profile a smaller play bundle on real devices.

[Full methods, reproduction steps, footprint and test data](proof/README.md)

### Decisions for Jarred

1. Should the big red moon belong to ordinary play, or should it first appear with the rising flood? I’d use the moon from turn one and reserve the red sky for sudden death.
2. Does the bridge feel stronger as a deliberate, shared risk or a timed consequence of the flood? I’d let either squad ring the bell and live with the result.
