# The Ark · Playtest review

2 January 2027 · [claude/ark at 4c52879](https://github.com/Astrosomnia/Grimspire/commit/4c5287907e2ceccd6a997d87010acdd1fc330b86) · Edited from the original playtest notes

The hold is the best part of the tutorial. A low ceiling gives me a reason to change weapons. On deck, the game tells me I get one shot, lets me fire twice and leaves me to work out why the clock is still running. That’s the first thing I’d fix.

## Priorities for Claude

| Priority | Changes |
|---|---|
| P0 | Correct the one-shot instruction and restore contextual weapon feedback. |
| P1 | Shape the deck fight around two or three player turns. Clarify the first destructible target and keep the teaching route walkable. Make the first Grapnel anchor and the lowest Bilge plug easy to find. |
| P2 | Let us see the Relic come back. Give the Gunsmith individual report responses. Build anticipation at the hatch and show what releases the bridge. |

## What I tested

The public game was on main at the time of the review. I ran the Ark branch locally in isolated desktop Chromium sessions with fresh profiles. I tried the opening, the hold, deck combat, the first Ascent decisions and weapon switching, both visitors, all six challenge rooms, restarting and leaving.

I didn’t beat the deck encounter in normal play. I reviewed the escape in source and tested the destination using Skip during both the opening and combat. Both led to a real Floor 1 Purge. Continue worked from Floor 1. Reloading `#ark`, including during the preamble, brought me back to the test room.

Rendering was inconsistent in the test environment. I can’t judge real-world frame rate or precise animation timing from it. Physical mobile controls and audio quality remain unverified.

## 1. The opening

> Every time the bell rings, the water comes up.  
> One of these nights it’ll come up over the Ark.  
> So somebody goes up the Spire to stop it. Somebody always has.  
> Wake up. It’s your turn.

That’s enough. “Somebody always has” gives you a whole history of failed expeditions in three words. The advance timing felt sensible.

The empty window, the rain, the enormous room and one figure in a lit vat. That’s Grimspire.

On desktop, “Wake up” read like a chapter heading. It was the glass cracking that told me I was doing something. Make the first fracture stronger. If I sit there, let the vat pulse gently. Keep the repeated presses and leave the room empty.

There’s something particularly good about your first act in a game about the preservation of glass being to break it.

## 2. The hold

The occupied vats establish that there are others like you. Equipment gets in the way, so you jump. You find the Arms Chest, which is much more satisfying than waking up armed. The partition introduces destructible terrain. Then the ceiling gets too low for the shot you’ve just learned, so you change weapons.

**Keep that low ceiling.** It’s the principle I’d use for the rest of the tutorial. Give me a reason to want the next control just before you tell me what it is.

- **Bulkhead.** Make the crack the obvious target. Separate aiming from firing. First show “**W S** Aim at the crack.” Then “**Space** Hold to charge. Release to fire.”
- **Walking surface.** Put a shallow indestructible foundation beneath the teaching route. A novice who aims low should still be able to reach the next lesson.
- **Bridge.** I understood that killing the Risen allowed me to cross. I didn’t immediately understand why. Show a winch or chain under his control. The shot kills him, the mechanism releases, the bridge crashes down. No additional writing needed.
- **Hatch.** The rungs are intuitive. Give us a moment to hear the fight overhead before we emerge onto the deck.

## 3. The deck battle

### The Lancet contradicts the tutorial

“Move, then take one shot.” I fired the Lancet. The prompt disappeared, but my turn continued and the clock kept running. The rifle had another round. In the Ascent I got “Second shot.” Here, where I most needed it, that feedback was missing.

| Moment | Suggested cue |
|---|---|
| Turn begins | Move and attack before time runs out. |
| Before moving | The clock starts when you move. |
| Lancet has another round | **Space** One more shot. |
| Retreat begins | **A D** Get to cover. |

Give me time to respond to that last one. I’m still watching where my shot landed when you want me to move again.

### Give the fight a shape

I’ve only just learned to shoot. Now I’m managing a timer, a second soldier, enemy turns, weapon behaviour and retreat all at once. Aim for two or three player turns.

1. Let an enemy demonstrate the danger with a harmless shot.
2. Give me an obvious kill.
3. Give me a reason to switch soldiers.
4. Let the other soldier finish the job.
5. Send the survivor running for the bell.

Keep “There’s another of you in the glass.” Check the soldier names across the retry so the identity of the replacement makes sense.

## 4. The escape and the first Ascent

*The escape sequence was reviewed in source. The Floor 1 observations came from play via Skip.*

> It’s going for the bell!  
> Go! We’ll patch her!

Keep that second line. Someone has to stay behind and fix the ship, and they’ve just decided who. It’s practical, human and completely unceremonious.

I’d watch the length of the climb after the fight. The boarder escapes, your companion makes the call, the hatch shuts, the bell rings, the water comes and you climb. Keep those events close enough together that you can feel one causing the next. The water can chase a player who’s moving while giving someone who’s stopped safely a moment to think.

“Doctrine” appeared as a Floor 1 reward before I knew what it meant. Explain what it changes when I earn it. The opening already has enough to do.

## 5. The Scholar

The strongest part of this relationship is that each of you has something the other needs. She has the book. You’ve held the things it describes. Your discoveries help her translate passages she couldn’t make sense of alone.

When you give her a Relic to inspect, show it passing back to you. Otherwise the interaction can look like a permanent trade.

## 6. The Gunsmith

> You again. Good.

Perfect. There’s a whole relationship in those three words.

On a fresh profile I got “I saw the report. Not your best.” followed by “I’ve been building something out the back. Might be just the thing you need.”

I’d let him be more specific.

> Read your report.  
> Drowned.  
> Built you something out the back.

**Show me**

A handful of responses tied to the report would go a long way.

| What happened | His response |
|---|---|
| Drowned | Can’t teach you to swim. Come on. |
| Long-range kill | Did you even see him? |
| Close-range kill | Let them get a bit close, didn’t you? |
| Friendly fire | Read this one twice. |
| Burnt | You know the hot end faces away from you? |

The first challenge was labelled “He built this one for you.” That’s a lovely bit of reinforcement. Keep it.

## 7. The six challenges

I entered and tried all six with their normal controls. These are first impressions. Completion difficulty and medal balance still need testing.

| Challenge | First impression | What I’d improve |
|---|---|---|
| **Lights Out** | Strong | Show the relighting travelling visibly along the wire. Explain that the bulbs need to be extinguished in quick succession. |
| **Repel Boarders** | Strong | Give the first raft a little grace. My initial mortar exploded against the nearby obstruction. |
| **The Bilge** | Best premise | Make the lowest plug and the path down to it immediately legible. |
| **High Water** | Most frustrating start | My first Grapnel attempt gave me “Nothing to bite.” Give the first valid anchor an unmistakable visual cue. |
| **Lamplighter** | Best thematic potential | Show how much life the flame has left and exactly how close I need to get to transfer it. |
| **Last Orders** | Most immediately enticing | Open wide enough to see all five enemies and the opportunities for multi-kills. |

The Bilge deserves particular attention. “Nothing goes off underwater. Start low.” is wonderfully economical instruction. I understood the puzzle immediately. Actually identifying and reaching that first target was considerably harder.

## The bigger takeaway

The Ark is beginning to feel like a place where people have been carrying on in your absence.

The Gunsmith has read about your death. The Scholar needs something you’ve found. Someone stays behind to patch the ship. There’s another body waiting in the glass.

Those small interactions are doing more for the world than another page of lore would. I’d protect that quality quite fiercely. Let these people have their own work, their own interests and their own peculiar ways of being useful to you.
