# The Scholar

[Compare the two portraits and their Ark sprites](../review/scholars.png)

| Design | Dialogue, 384 × 512 | Ark, 32 × 48 | Placement study |
| --- | --- | --- | --- |
| A · Collector | [scholar-a.png](../sprites/scholar-a.png) | [scholar-a-ark.png](../sprites/scholar-a-ark.png) | [A](a-reliquary.png) |
| B · Veiled Scholar | [scholar-b.png](../sprites/scholar-b.png) | [scholar-b-ark.png](../sprites/scholar-b-ark.png) | [B](b-reliquary.png) |

Each carries one book. A has a cabinet of catalogue drawers and keys on his back. B wears a full opaque veil with drops on the hem and a dark period dress. These are alternatives for the same encounter. Jarred has asked Claude to choose one for the first integration. Keep each portrait with its own sprite.

The dialogue images are already cropped. Use the whole canvas. Keep the hands and book visible when fading the bottom of the skirt or robe. The previous 800-to-500 crop would lose the book. On a narrow screen fit the visible portrait width of 297 px for A or 247 px for B. Neutral top light is baked in. The Ark can add its light to either.

Both small sprites face right, have five clear rows above the head or cabinet, and stand 43 px tall with feet in the last row. Use (654, 346) on the Ark's half-size grid, or (1308, 692) at 2×. This keeps the existing centre and foot line at y = 394. The extra transparent width is part of the canvas. Alias the chosen file to scholar.png in the Ark source when integrating.

The placement studies use the static Reliquary layers from claude/ark at 4c52879. The game still needs a desktop and phone check.
