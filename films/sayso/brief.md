# Sayso

The method is [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md). This page is what was decided on the way.

## What they said

Nobody ordered this film: the product is invented. The owner of the kit sent three lines about what they want to see:

> Editorial serifs doing the heavy lifting on pacing
> Cursors moving with actual personality
> Simplified UI that sells the feeling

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
| This one. No. This one. | Each of them drags a favourite over the last one, and at the end all four pull at the same picture | 0 to 7 |
| Everybody has a favourite. Nobody decides. | Six small pictures and one button. Three hands come near the button, and none presses it | 7 to 10 |
| ____ decides. | The hand that fought hardest takes "Nobody" out of the sentence and puts "Ines" there. The frame takes her colour | 10 to 12 |
| Still mine. | She goes near. Each picture is as large as a window, with its owner on it and what they think. She pulls the row along, two beats for each, looks back once, and presses | 12 to 17 |
| Go somewhere. | The picture is the site, and all of them jump | 17 to 19 |
| One question. One name. | The picture closes into the last letter of the name | 19 to 22 |

## How one picture becomes the next

`flow` moves the things, and `pose` in [hands.tsx](../../src/engine/hands.tsx) the four hands.

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `town` | The sea, as large as the frame | The sea, under it | The town is dragged over it |
| `tug` | The sea again, on top | The sea | It is pulled by four hands at once |
| `let` | One picture over five others | All six | Six cards in a row |
| `nobody` | "Everybody has a favourite." | The six cards | "Nobody decides." |
| `out` | That sentence | "decides." | A sentence with a gap in it |
| `flood` | The name on a tag | The name and its colour | The name in the sentence, and the colour of the whole frame |
| `near` | Six small cards | The same row | Large pictures that she pulls past her |
| `open` | The card of the sea | The sea | The site |
| `close` | The site | The sea | What is inside the o of the name |

## The world of the customer

A company that sells journeys. Its site opens with one picture and "Go somewhere." The six pictures have six strong colours, so that nobody has to be told which one is meant.

## The look

**The picture everything is made of:** a hand with a name on it. The product gives one of them the say, and its colour fills the frame.

The ground is the blue of a sky while nobody decides, and tomato from the moment Ines does. Newsreader at 500 for what people say, and it is never hurried: one line at a time, and the line stands while the hands move. Instrument Sans only on tags and buttons.

What would make somebody think that another film came from this kit: cream paper under a serif, or hands with name tags. Neither belongs in the next one.

## Cuts

- 1: 19 seconds. Three drafts came before it: cursors lay on words, two of them vanished in the middle of the frame, all of them floated while they waited, and tags opened empty.
  Still short: `bar` finds it nervous, because in the first six seconds a picture comes every half second and there is hardly a rest.
