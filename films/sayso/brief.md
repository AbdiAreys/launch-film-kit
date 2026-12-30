# Sayso

The method is [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md). This page is what was decided on the way.

## What they said

Nobody ordered this film: the product is invented. The owner of the kit sent three lines about what they want to see:

> Editorial serifs doing the heavy lifting on pacing
> Cursors moving with actual personality
> Simplified UI that sells the feeling

About the second cut and two other films: "I like slowlane, the other two are too jagged, the cursor movements are not smooth either, also I dont like times new roman in launch films, use whatever font is in slowlane". So the serif is out, and the lines, the characters and the simple interface stay.

Taken for granted: 22 seconds, wide, for a tool that teams use.

**Look:** product

**Music:** dark techno

**Code on screen:** no

## Claims allowed on screen

The product does not exist, so these are its rules.

- A question has one sentence, and the sentence has room for one name.
- Whoever has the name decides. The others can say what they think.

## What it does, in six lines

**The one case:** which of six pictures opens the site of a travel company. Four people want four different ones. Ines decides, and it is the sea.

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| This one. No. This one. | Each of them presses another picture, and it is there, as large as the frame. No press stands for long | 0 to 7 |
| Everybody has a favourite. Nobody decides. | Six small pictures and one button. Three hands come near the button, and none presses it | 7 to 10 |
| ____ decides. | The hand that fought hardest takes "Nobody" out of the sentence and puts "Ines" there. The frame takes her colour | 10 to 12 |
| Or mine? That green! Still mine. | She goes near. Each picture is as large as a window, with its owner on it and what they think. The row goes past her in one long glide, comes to rest at the sea, and she presses | 12 to 17 |
| Go somewhere. | The picture is the site, and all of them jump | 17 to 19 |
| One question. One name. | The picture closes into the last letter of the name | 19 to 22 |

## How one picture becomes the next

`flow` moves the things, and `pose` in [hands.tsx](../../src/engine/hands.tsx) the four hands.

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `town` | The sea, as large as the frame, with six small ones under it | The small picture that is pressed | It grows out of its place until it is the frame |
| `rush` | The sea again | The six small ones, with a white ring round the one that is chosen | Each press puts another picture in the same frame |
| `let` | One picture over five others | All six | Six cards in a row |
| `nobody` | "Everybody has a favourite." | The six cards | "Nobody decides." |
| `out` | That sentence | "decides." | A sentence with a gap in it |
| `flood` | The name on a tag | The name and its colour | The name in the sentence, and the colour of the whole frame |
| `near` | Six small cards | The same row | Large pictures that glide past her |
| `open` | The card of the sea | The sea | The site |
| `close` | The site | The sea | What is inside the o of the name |

## The world of the customer

A company that sells journeys. Its site opens with one picture and "Go somewhere." The six pictures have six strong colours, so that nobody has to be told which one is meant.

## The look

**The picture everything is made of:** a hand with a name on it. The product gives one of them the say, and its colour fills the frame.

The ground is the blue of a sky while nobody decides, and tomato from the moment Ines does. Host Grotesk for all of it: large, at 600, for what people say, and small, at 500, on tags and buttons. A line is never hurried. There is one at a time, and it stands while the hands move.

What would make somebody think that another film came from this kit: a row of pictures under a large line, or hands with name tags. Neither belongs in the next one.

## Cuts

- 1: 19 seconds. Three drafts came before it: cursors lay on words, two of them vanished in the middle of the frame, all of them floated while they waited, and tags opened empty.
  Still short: `bar` finds it nervous, because in the first six seconds a picture comes every half second and there is hardly a rest.
- 2: nearer pictures, a beat for every line, and hands that wait. "too jagged", and "the cursor movements are not smooth either".
- 3: Host Grotesk. Nobody drags anything: they press, and the picture is there. Every hand goes in one soft curve and lies still when it waits, and none crosses another one. The large pictures go past in one glide, where they used to stop and start. It was sent to the owner, who has not said anything about it.
- 4: in cut 3 hands still ran into each other, three times, because each waited on the wrong side of its own picture. Kit has the dunes now and Olu the terraces, so all four stand in the order of their pictures. Kit looks in from below, and makes room when Bo comes for the name. The owner has not seen it yet.
- 4, new sound: "the sound effects have to chill out", said of the films as a whole. All seven effects, the falls, the claps and the note on every picture are out.
