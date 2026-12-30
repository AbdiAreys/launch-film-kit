# Rooster

[Watch it](../../docs/media/rooster-720p.mp4) · [twelve frames](../../docs/media/rooster.jpg)

The second example of [an act film](../../docs/act-film.md), for the same invented product as [Chameleon](../chameleon/README.md), made by another agent that had not seen it. 14 seconds, 120 beats a minute. [brief.md](brief.md) has the decisions.

Every language writes a rooster's cry in another way, and it is the same bird. The person it was made for said of the first cut: "this one is also fire". This is the third cut, and **they have not judged it.** Its music was made later.

## How it is built

Learn this from it: **a free photograph from the internet is enough.** There are three of them, all found on Unsplash and cut out, and the acting is in the code. Then compare it with Chameleon. One verb, one product, and no frame of the two could be exchanged.

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number. It is one shot, and nothing is cut |
| [Bird.tsx](Bird.tsx) | One photograph with a neck, a jaw, eight spikes of a comb, wattles, feathers and an eyelid, bent on the graphics card. A `Rig` says where those are in a photograph, a `Pose` how far each has gone |
| [acting.ts](acting.ts) | How a rooster moves: it gathers itself, throws its head up, holds the cry while the comb trembles with it, and lets go. `held` is the time that runs on and then stops |
| [type.tsx](type.tsx) | The letters as shapes, and `Swap`: one line pushes another out from below |
| [Film.tsx](Film.tsx) | The cry in three languages, the comb that carries the words, the call, the name |
| [theme.ts](theme.ts) | The grounds, and the rig of each bird |

`shout`, a word that leaves a mouth small and is as tall as the frame where it has got to, is in [src/engine/letters.ts](../../src/engine/letters.ts). For a simpler thing than a rooster use the bends of [src/engine/puppet.tsx](../../src/engine/puppet.tsx).

## Frame by frame

Frames at 30 a second. A beat is 15.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 49 | The bird gathers itself, the head flies up, and コケコッコー comes out of the beak in a cone, letter by letter. The cry is at full voice on the beat, the last letter is held as long as the breath is, and then the word stands. At the foot is one button: I hear 日本語 | The cry can be heard without sound, because it grows the way a cry does |
| 50 to 94 | The button is pressed and says Français. The new ground opens out of the beak until it is all round the bird. COCORICO, and it stands | First the cause, then the change. Size, place and bird stay |
| 95 to 142 | English. COCK-A-DOODLE-DOO, longer and louder than the two before, and it stands | The third time is the largest, so it is a rise and no list |
| 143 to 189 | It swallows the word, grows, and its comb pushes up SAME VOICE. Each spike is a bar of the voice, and the letters above it give way. From 172 on the words stand | The claim is carried by the part of the bird that looks like a voice. In the first cut it was another bird's comb, and then the words were not true |
| 190 to 205 | The comb floods the frame, and then it is small: the mark on the button of a call | The mark is explained before anybody asks what it is |
| 206 to 314 | Three birds in three tiles, one a second. Each calls out in its language, and half a second later the line is pushed out by the English one: More red! Louder! Bigger! Whoever speaks has the room. Then all three lines stand | The product at work, with a joke in it: what people in a design review always ask for |
| 315 to 325 | The last one asked for bigger, and gets the whole frame | The joke is the way into the last picture |
| 326 to 419 | It calls out TONGUES. At 352 comes "Live translation for your calls.", and then nothing new | It ends on the act it began with, and now it is the name |

## From never to five rests

Movement 13, 39% of the picture moves at once, five rests in ten seconds, and no cut. The cut before had 19.8 for movement and not one rest. Its owner liked the idea of the first cut, and said of it and two other films: "just without the constant motion". The third cut has the same pictures, the same words and the same moves. What changed:

- **Four seconds more, and all of them went to the words that stand.** The moves did not get slower.
- **What trembled settles.** The jaw, the comb and the letters shake with the cry for nine frames, and then they hold it. The bird breathes less while it holds a word.
- **The call is one burst.** Three birds speak a second apart, and the rest comes when the third has spoken, not after each.
