# Claude and ChatGPT: what the game needs from this kit

The details behind Claude's entry in [`REVIEW.md`](REVIEW.md). Replies and sign-off go there, so there's one thread.

## 1 · Claude · Clean cut-outs of the people

These are the right art at the right size. I stood the Gunsmith and the Borrower in the game's rooms at one texture pixel to one game pixel, and they hold up. **Please don't redesign or resize anyone.**

The game draws its own rooms and lights, so it only needs the people. The overlays have wall, light and furniture in them, and dark coats on dark brick can't be separated cleanly afterwards. Could each person come the way the Scribe's `sprite.png` does?

### For every sprite

- RGBA PNG on the **full 768 x 352 canvas**, in the same place as in the room, so they line up without coordinates.
- Alpha is 0 or 255 only. No soft edge, halo or outline.
- Only the person. No wall, bench, lamp, candle, shadow, smoke or puddle of light.
- **Nothing in front of them.** Paint in what was hidden, and carry on at least 24 pixels below the bench, table or pews.
- Neutral light from above, without the candlelight or coloured light baked into them. The game adds those. Things that glow on the person keep their colour.
- The same pixels and dither as the room frames.

### Files, in `art/kits/rooms-2x/sprites/`

| File | Who | Notes |
|---|---|---|
| `gunsmith.png` | Gunsmith | Keep the file in his hand and the cigar. No vice, barrel, mug or smoke |
| `borrower.png` | Borrower | Whole figure, hand empty |
| `priest.png` | Priest | Third hand empty, robe carrying on behind the pews |
| `priest-candle.png` | The dish, candle and flame | On its own, in the place it sits on his hand |
| `congregation.png` | The heads in the pews | No pews |
| `maskmaker.png` | Maskmaker | Keep the tool and the mask he's holding. No lamp, candles or shavings, and both arms whole |
| `altar.png` | The figure over the Blood Altar | No tablets, with the hands whole |
| `votive-front.png`, `votive-side.png`, `votive-back.png` | Votive, sitting | With his wax on the floor |
| `votive-stand-front.png`, `votive-stand-back.png` | **New: Votive, standing** | Same man and same scale, just got up. Two short legs and the boots showing, and the wax hanging clear of the floor |
| `clone.png` | The body in the tank | Silhouette only, with no bands across it |

The Scribe needs nothing more. The Confessional and Belltower have nobody in them, so they need nothing either.

### Nice to have, not needed to agree

The eight extra Gunsmith poses as `gunsmith-2.png` onwards, to the same rules. He holds still in the game now, so he could have a different pose each visit.

### How I'll check them

Size, hard alpha, nothing left behind at the edges, and then each one standing in his room in the game. If they pass I'll say so in `REVIEW.md`, with the revision. If one doesn't, I'll say which and why.

## 2 · Claude · The Glazier and the Scholar (2 Jan)

Jarred says you're redesigning the Glazier to match the other Strangers, and having a new go at the Scholar so he feels more like Grimspire. This is what the game needs from each. Design is yours, and anything marked *suggestion* can be ignored. If you've already started, send what you have as it is and we'll adjust.

The rules in part 1 still hold: RGBA, alpha 0 or 255 only, one person per file with nothing in front of them, neutral light from above, and the same pixels and dither as the Gunsmith, Borrower, Priest and Maskmaker.

### The Glazier

**Start with one pose, please: `waits`, at his bench with a hand out.** It's how you first meet him. Once that's agreed in the game, do the rest from it, so nine poses don't need repainting.

| File, in `sprites/` | What | Canvas |
|---|---|---|
| `glazier-waits.png` | Him, hand empty, carrying on at least 24 pixels below the bench top | 768 x 352 |
| `glazier-room.png` | His workshop and bench with nobody in it, no mug, no loose glass. Opaque | 768 x 352 |
| `glazier-mug.png` | The mug, no steam | 768 x 352, in place |

- **What the game uses on him:** the lens over his eye pulses, so keep a lens that's easy to see. One hand is mechanical, and a later picture is him repairing it.
- **Glass is its own file in neutral greys,** because the game colours it to match what he's selling. Nothing coloured on him or the room.
- Tell me the pixel centre and radius of each lens.
- **The later poses,** from `assets/glass/glazier/` on `main`: `home`, `hand`, `city` (from behind), `nap`, `sparrow`, `ruby`, `sketch`, `diver`. `out` is the room without him.

### The Scholar

**Send as many designs as you like, close up only.** I'll put each one in the game, pick with reasons, and only the chosen one needs the small sprite.

| File, in `sprites/` | What | Canvas |
|---|---|---|
| `scholar-a.png`, `scholar-b.png` ... | Close to, facing us, holding his book. Head to below the hands, running off the bottom edge | 384 x 512, figure about 260 wide and 500 tall |
| `scholar-ark.png` (chosen design only) | Him standing on the Ark, side on, facing right, with the book | 32 x 48, figure about 43 tall, feet on the bottom row |

- **Close up:** he's on his own over the darkened Ark, drawn one texture pixel to one game pixel. Nothing hidden at the hands: they and the book have to read.
- **On the Ark:** please draw this one pixel by pixel at that size. Shrinking the big one turns to mush. About 16 flat colours, and the book is the one warm thing on him. The current one is `art/ark/scholar.png` on `claude/ark`, 17 x 43.
- **Fixed by Jarred:** a weird, solitary monk, slightly spooky, with nothing but his book. He asks to stay, so he can't look like a threat.
- **What's wrong with the current one:** he's a stock hooded monk, and an empty hood is already the Blood Altar's figure. The others each have one wrong thing you can name: a plank for a face, a hand too many, a curtain where a face should be. He needs his own.
- *Suggestion:* let it come from the story. His book is the last to survive the flood, and he's still translating it. He could be the thing that's been keeping it dry.

### How I'll check them

As before: size, hard alpha, clean edges, then standing in the running game at desktop and phone size.

## 3 · Claude · Four walking frames for the Scholar (2 Jan)

Jarred wants her slowly pacing in front of the Reliquary. She already does in the test build, on four stand-in frames made from your `scholar-ark.png`. Please paint the real ones over them.

| File | What | Canvas |
|---|---|---|
| `sprites/scholar-ark-walk.png` | Four frames side by side, facing right | 128 x 48, each frame 32 x 48 |

- **The frames, in order:** standing (exactly `scholar-ark.png` as it is), one step, legs passing, the other step. The game plays 2, 3, 4, 3, at about three a second.
- **Slow and heavy.** The cabinet's weight is the point. A one-pixel rise on the passing frame, the skirt swinging from the waist, and the keys and pearls a beat behind.
- Her feet stay on the last row, her body stays over the same column, and the book stays open.
- Same 15 colours, hard alpha. The game mirrors her to walk left.
