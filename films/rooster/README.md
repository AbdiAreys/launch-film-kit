# Rooster

[Watch it](../../docs/media/rooster-720p.mp4) · [twelve frames](../../docs/media/rooster.jpg)

The second example of [an act film](../../docs/act-film.md), for the same invented product as [Chameleon](../chameleon/README.md), made by another agent that had not seen it. 10 seconds, 120 beats a minute. [brief.md](brief.md) has the decisions.

Every language writes a rooster's cry in another way, and it is the same bird. The person it was made for said of the first cut: "this one is also fire". This is a later cut, and **they have not judged it.** Its music was made later.

## How it is built

Learn this from it: **a free photograph from the internet is enough.** There are three of them, all found on Unsplash and cut out, and the acting is in the code. Then compare it with Chameleon. One verb, one product, and no frame of the two could be exchanged.

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number. It is one shot, and nothing is cut |
| [Bird.tsx](Bird.tsx) | One photograph with a neck, a jaw, eight spikes of a comb, wattles, feathers and an eyelid, bent on the graphics card. A `Rig` says where those are in a photograph, a `Pose` how far each has gone |
| [acting.ts](acting.ts) | How a rooster moves: it gathers itself, throws its head up, holds the cry while the comb trembles with it, and lets go |
| [type.tsx](type.tsx) | The letters as shapes, and `Swap`: one line pushes another out from below |
| [Film.tsx](Film.tsx) | The cry in three languages, the comb that carries the words, the call, the name |
| [theme.ts](theme.ts) | The grounds, and the rig of each bird |

`shout`, a word that leaves a mouth small and is as tall as the frame where it has got to, is in [src/engine/letters.ts](../../src/engine/letters.ts). For a simpler thing than a rooster use the bends of [src/engine/puppet.tsx](../../src/engine/puppet.tsx).

## Frame by frame

Frames at 30 a second. A beat is 15.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 31 | The head flies up, and コケコッコー comes out of the beak in a cone, letter by letter. The last one is held as long as the breath is. At the foot is one button: I hear 日本語 | The cry can be heard without sound, because it grows the way a cry does |
| 32 to 65 | The button is pressed and says Français. The new ground opens out of the beak until it is all round the bird. COCORICO | First the cause, then the change. Size, place and bird stay |
| 66 to 102 | English. COCK-A-DOODLE-DOO, longer and louder than the two before | The third time is the largest, so it is a rise and no list |
| 103 to 143 | It swallows the word, grows, and its comb pushes up SAME VOICE. Each spike is a bar of the voice, and the letters above it give way | The claim is carried by the part of the bird that looks like a voice. In the first cut it was another bird's comb, and then the words were not true |
| 144 to 159 | The comb floods the frame, and then it is small: the mark on the button of a call | The mark is explained before anybody asks what it is |
| 160 to 230 | Three birds in three tiles. Each calls out in its language, and half a second later the line is pushed out by the English one: More red! Louder! Bigger! Whoever speaks has the room | The product at work, with a joke in it: what people in a design review always ask for |
| 231 to 246 | The last one asked for bigger, and gets the whole frame | The joke is the way into the last picture |
| 247 to 300 | It calls out TONGUES. "Live translation for your calls." | It ends on the act it began with, and now it is the name |

## In numbers

Movement 19.8, more than half of the picture moves at once, and it never rests. Chameleon rests four times. Their owner liked the idea of both and then said: "just without the constant motion". So this film is short of what [an act film](../../docs/act-film.md#6-alive) is held to now, and it is here for its idea and its photographs.
