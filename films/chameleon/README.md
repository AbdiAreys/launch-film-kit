# Chameleon

[Watch it](../../docs/media/chameleon-720p.mp4) (it has no sound) · [twelve frames](../../docs/media/chameleon.jpg)

An example of [an act film](../../docs/act-film.md). 10 seconds, 120 beats a minute, for a product that does not exist: Tongues translates a video call while people talk, in their own voice. [brief.md](brief.md) has the decisions.

A chameleon takes a word with its tongue, swallows it, changes its skin, and gives the word back in another language. The person it was made for called the first cut "fire". This is a later cut of the same film, and **they have not judged it.** It was made without music, so it is silent.

## How it is built

Learn this from it: there are **four photographs of one animal**, bent on every frame, and each says something about the product before a word does. Same animal is same voice. Another skin is another language. The tongue is what goes from one person to the next.

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number. It is one shot, and nothing is cut |
| [One.tsx](One.tsx) | The first three seconds: the tongue, the word, the skin and the ground, three languages |
| [Call.tsx](Call.tsx) | The product: three tiles, the bar with the one switch, and the tongue on its way through all of them |
| [Branch.tsx](Branch.tsx) | The word that is never translated, and the branch that splits into the name |
| [Joined.tsx](Joined.tsx) | The three who come in at the end and look at the name |
| [bends.ts](bends.ts) | How each photograph bends: jaw, eye, throat, neck, chest, tail, and the tongue as a strip along a line |
| [voice.ts](voice.ts) | One print of a voice, 24 bars. The word changes, the print never does |
| [word.ts](word.ts), [Say.tsx](Say.tsx) | The letters as shapes, and the small line that says who |

`Puppets` and the simple bends come from [src/engine/puppet.tsx](../../src/engine/puppet.tsx), and `word`, `pairs` and `turned` from [src/engine/letters.ts](../../src/engine/letters.ts).

## Its photographs

They were made with an image model, a minute each. The agent took a dog, a chameleon and a clam, looked at all three at full size, and chose. This is the hero, word for word:

> Studio photograph, extreme close side profile of a panther chameleon facing right, jaws open and its long thick wet pink tongue shooting out across the whole picture to the right edge, every scale and bead of the green and turquoise skin visible, turret eye. Its head and body enter from the left edge, cut off by it, and fill 85 percent of the height. Background: a perfectly flat, seamless, saturated hot orange studio wall, one single flat colour. One hard studio light from the upper left, a crisp dark shadow on the wall to the lower right. High-end advertising photograph, razor sharp. No text, no branch, no people, nothing else.

And this is how the same animal got its other skins, with the hero as `--like`. The outline stays, so one skin can turn into the next scale by scale:

> Edit the reference picture. Keep exactly the same animal, the same pose, the same position and size in the frame, the same outline, the same camera, light and shadow. Change only this: its skin has turned vivid cobalt blue with crimson red bands and pale blue spots, like a blue panther chameleon, and the studio wall is a flat, seamless, saturated lemon yellow. The mouth and the long wet pink tongue stay exactly as they are. No text.

## Frame by frame

Frames at 30 a second. A beat is 15.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 17 | The tongue is on its way on frame 0 and reaches はい on frame 3. The word dents where it is touched, is pulled in point by point, and the mouth closes on it | There is no beginning to wait through. The word is a thing, because something happens to it |
| 18 to 37 | A lump goes down the throat. Green turns blue and red, scale by scale, from the throat on, and the ground turns from orange to yellow the same way. The mouth opens, and out comes Oui | The change begins where the word went, so it is clear what caused it |
| 38 to 72 | It holds the word and its eye wanders. Then the skin turns from behind, through the tongue, into the word, and Oui is Sim | The same thing again, by another way. The viewer knows the rule by now, so the second change can be quicker |
| 80 to 109 | Sim is pulled back in. The whole frame shrinks into the left tile of a call, and two others look round its edge | From the animal to the product without a cut. Everything learned so far still holds |
| 110 to 137 | A hand switches Tongues on. The green one says はい, its tongue goes through all three tiles, and on its way it leaves Oui and Sim | One control, one press, and the act does it. This is the whole product in one second |
| 160 to 190 | The first tile grows back into the frame, and the animal walks in on a branch, in two steps. A pen writes "branch" on a card: never translated | The second thing the product does, on the same stage |
| 191 to 233 | The skin and the word beside it turn twice, この, cette, essa. "branch" does not change | What stays is only seen when all the rest moves |
| 234 to 265 | The branch splits into six letters, and the rolled tail is the O. Tongues, on pink. "same voice" with the print | The name is made of what is already there |
| 266 to 300 | The name shrinks to a tile, three heads come in behind its edge, look about, and then at the name. "joins your call" | The last fact, shown while it is said. It ends on faces |

## In numbers

Movement 16.6, half of the picture moves at once, four rests in ten seconds, no cut. Strong colour fills three quarters of it.
