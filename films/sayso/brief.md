# Sayso

The method is [a screen film](../../docs/screen-film.md). This page is what was decided on the way.

## What they said

Nobody ordered this film: the product is invented. The owner of the kit sent three lines about what they want to see:

> Editorial serifs doing the heavy lifting on pacing
> Cursors moving with actual personality
> Simplified UI that sells the feeling

About the second cut and two other films: "I like slowlane, the other two are too jagged, the cursor movements are not smooth either, also I dont like times new roman in launch films, use whatever font is in slowlane". So the serif is out, and the lines, the characters and the simple interface stay.

About our films as a whole, before this cut: "i feel our launch films are slow and unstructured, they dont have good balance either".

Taken for granted: 22.5 seconds, wide, for a tool that teams use.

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
| This one. No. This one. | Ines has the sea, as large as the frame. Bo presses the town, and it bursts out of its small one over all of it. Then all four press, each their own, again and again: one picture in the first beat, two in the second, three, four | 0 to 4 |
| Everybody has a favourite. Nobody decides. | It stops. Six small pictures and one button. Three hands come near, one after another, and go back | 4 to 7 |
| ____ decides. | The hand that fought hardest takes "Nobody" out of the sentence and puts "Ines" there. The frame takes her colour | 7 to 10 |
| That green! Still mine. Or mine? | She goes near. Each picture is as large as a window, with its owner on it and what they think. Two of them stand and are read. She pulls once, and the sea stands | 10 to 13 |
| Go somewhere. | She presses, and the picture is the site. All of them jump. Then it stands | 13 to 16 |
| Which headline? Bo decides. | The same sentence with other questions. Each time another name stands in it, another colour has the frame, and what was asked about is there: the headline, the dark page, the price, round pictures, the day, the button. Last her own again, with all of it in her site | 16 to 19.5 |
| One question. One name. | The site closes into the last letter of the name | 19.5 to 22.5 |

## The rhythm

[The plan](../../docs/rhythm.md#the-plan) for this cut. Read aloud: `4 5 1 2 4 3 4 1 5 2`. It was planned with 3 for the sentence that is mended and 2 for the glide. The film does it the other way round: one hand and one word are small, and a row of large pictures is not.

| Seconds | Part | What is seen | Mostly | Pace |
| --- | --- | --- | --- | --- |
| 0 to 2 | hook | The first frame is whole: the sea, "This one.", Ines on her picture. "No. This one.": Bo presses the town | picture | 4 |
| 2 to 4 | problem | All four press their own picture: one in the first beat, then two, three, four. Hands, ring and small pictures keep their places | picture | 5 |
| 4 to 7 | problem | It stops. Six small pictures, one button. "Everybody has a favourite." "Nobody decides." Three hands come near, and go back | words | 1 |
| 7 to 9 | reveal | Bo takes the word "Nobody" out of the sentence, and puts "Ines" there | interface | 2 |
| 9 to 10 | reveal | Her colour floods the frame out of her name | picture | 4 |
| 10 to 13 | show | She goes near, and two pictures with their owners on them stand. She pulls once, and the sea stands | picture | 3 |
| 13 to 14.5 | widen | She presses, and the sea is the site, "Go somewhere." All of them jump | picture | 4 |
| 14.5 to 16 | rest | It stands. Nothing new | picture | 1 |
| 16 to 19.5 | peak | The same sentence, other questions, other people: a beat each, then halves, then thirds. The last is hers, and stands | picture | 5 |
| 19.5 to 22.5 | sign | Everything closes into the last letter of the name. Sayso. One question. One name | mark | 2 |

## How one picture becomes the next

`struck` moves what a press sets off, `flow` what goes by itself, and `pose` in [hands.tsx](../../src/engine/hands.tsx) the four hands.

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `town` | The sea, as large as the frame, with six small ones under it | The small picture that is pressed | It bursts out of its place until it is the frame |
| `storm` | One picture over the whole frame | The six small ones, the ring and the four hands, on their pixels | The next picture out of the next small one, ten times |
| `let` | The dunes, as large as the frame | All six, and the four hands | Six cards in a row, with the button that lay under them |
| `nobody` | "Everybody has a favourite." | The six cards | "Nobody decides." |
| `out` | That sentence | "decides." | A sentence with a gap in it |
| `flood` | The name on a tag | The name and its colour | The name in the sentence, and the colour of the whole frame |
| `near` | Six small cards | The same row | Large pictures: two of them stand, and one pull brings hers |
| `pick` | The card of the sea | The sea | The site |
| `ask` | The site, with four hands on it | Bo's hand, and "decides." on the pixels where it stood before | His colour out of his name, and his question |
| `answer` | The question, as large as it can be | The sentence, the colour and the hand | The thing that was asked about |
| `quick` | One decided thing | "decides." and the hand | The next name, its colour, its thing |
| `close` | The site with all that was decided | The sea | What is inside the o of the name |

## The world of the customer

A company that sells journeys. Its site opens with one picture and "Go somewhere." The six pictures have six strong colours, so that nobody has to be told which one is meant.

## The look

**The picture everything is made of:** a hand with a name on it. The product gives one of them the say, and its colour fills the frame.

The ground is the blue of a sky while nobody decides, and tomato from the moment Ines does. In the peak every one who decides has a colour of their own, and it is the whole ground: blue, yellow, green, pink, oxblood, turquoise, and hers again. Host Grotesk for all of it: large, at 600, for what people say, and small, at 500, on tags and buttons. A line is never hurried. There is one at a time, and it stands while the hands move.

What would make somebody think that another film came from this kit: a row of pictures under a large line, or hands with name tags. Neither belongs in the next one.

## Cuts

- 1: 19 seconds. Three drafts came before it: cursors lay on words, two of them vanished in the middle of the frame, all of them floated while they waited, and tags opened empty.
  Still short: `bar` finds it nervous, because in the first six seconds a picture comes every half second and there is hardly a rest.
- 2: nearer pictures, a beat for every line, and hands that wait. "too jagged", and "the cursor movements are not smooth either".
- 3: Host Grotesk. Nobody drags anything: they press, and the picture is there. Every hand goes in one soft curve and lies still when it waits, and none crosses another one. The large pictures go past in one glide, where they used to stop and start. It was sent to the owner, who has not said anything about it.
- 4: in cut 3 hands still ran into each other, three times, because each waited on the wrong side of its own picture. Kit has the dunes now and Olu the terraces, so all four stand in the order of their pictures. Kit looks in from below, and makes room when Bo comes for the name. The owner has not seen it yet.
- 4, new sound: "the sound effects have to chill out", said of the films as a whole. All seven effects, the falls, the claps and the note on every picture are out.
- 5: cut again by a plan of fast and slow parts. New: the storm, in which all four press in 1, 2, 3 and 4 presses a beat; her colour out of her name; and the peak, in which the same sentence decides six other things. 22.5 seconds, as long as the music, and 1.5 more than planned: half a second more for the three notes, half a second more rest, so that the peak begins on a bar, one second more at the end of the peak, so that her site stands, and half a second less for the name.
  Mended from the stills: what is decided came up from below and was cut off on the way, and now it comes out of the point of the hand, whole. The small words on the site were still there while it closed. A month lay over two colours for a frame. The name on its tag stood too high.
- 6: the glide went on for two seconds, and now two pictures stand and are read before one pull. Notes came word by word, and tags were cut off by the edge of the frame: now a tag is there when all of it is. The pavilion touched the headline on the last site. Two of four round pictures were cut off, and now there are three, whole.
- 7: the first frame was half a change, and now the film begins with the sea whole and its line standing. "Ooh, this one." stood on the lightest part of the terraces: it stands where the other lines stand, and the whole photograph is darker while it has the frame.
  Still there: the ring is between two small pictures for one frame at each press, "Nobody" is cut by the upper edge for four frames while it is carried out (224 to 227), and the sea comes up on a turquoise that is nearly its own (frame 555). 
- 8: the ring goes from one small picture to the next without a frame in between, and Mia's dark red comes before Tom's turquoise, so the sea has an edge when it comes up. New music, ["Straight To The Light"](credits.md), confident techno with a voice in it. The owner has not seen cuts 5 to 8.
