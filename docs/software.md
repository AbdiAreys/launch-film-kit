# Software in motion

A screen that zooms and pans is a recording. This page is for the film whose product is software: how its data acts, how a flat frame gets depth, and how it can move somebody with nobody in the picture.

## The data is the actor

**Pick one thing and follow it from start to end:** one invoice, one message, one name in a list. The camera follows it, the rest of the screen is the place it passes through. A film about "invoices" is a list. A film about invoice 0417, 32 days late, is a story.

| What the software does | What we see | Never |
| --- | --- | --- |
| **Sorts** | Rows slide past each other to their new places. The one we follow travels furthest, and arrives last | The list fades out and in again in another order |
| **Matches** | Two rows lean towards each other, meet, and are one row of the same height. What finds no partner stays, and that is the answer | Ticks running down a column |
| **Cleans up** | Every scrap keeps its own ink and flies to the field it belongs in. The field opens to take it and closes round it | A messy page dissolves into a tidy one |
| **Answers** | The sentence is set word by word from the places it was found in, and each place stays lit until its word has landed | Dots that blink, then a block of text |
| **Counts** | Only the digits that change turn, the last one fastest | A number running up from zero |
| **Changes one thing** | It changes where it was touched, then its neighbours answer, nearest first, 2 to 4 frames apart | Everything updates at once |
| **Sends** | The thing itself leaves the frame, and we go with it and see it arrive | An arrow, or a paper plane |
| **Watches, waits, runs at night** | The world round the screen changes, the light, the hour, the weather, and the screen does not need us | A progress bar |

**How it feels under the hand.** A press goes down in 2 frames and comes back in 6. A row that is picked up lifts, the others close the gap, and the gap opens again where it will land. What was let go keeps a little of its speed and settles without a bounce.

## A flat frame with depth

- **One surface is lit.** The part that matters is the lightest (on dark) or the most solid (on light). Its neighbours step back by about 5% of lightness each, and the edge of the frame is nearly gone. No glow is needed.
- **It runs out of the frame.** A screen cut by two edges is a place. A screen with a margin all round is a picture of a screen.
- **Three sizes and no more:** what it is about, what surrounds it, what only a machine reads. Each at least one and a half times the next.
- **Quiet is a loudness, not a hole.** When one part stands alone, two thirds of the frame may be bare, with an edge, a line or a slope of light in it. When the screen fills the frame it is full, like [a real one](app.md#what-a-real-screen-holds), and quiet because one thing on it is large and has the colour.
- **Lines are thin and real.** The dividers, the columns and the caret are the architecture: things stand on them, and words do too.
- **The colour is a verdict.** One hue says one thing (late, paid, wrong) and appears nowhere else.
- **Real content, all of it.** Names, dates, amounts that add up, one typing mistake. We stop the film and read it, and it is right.

## The screen gives way to the film

The real interface was drawn for somebody with a mouse and an hour. The film has two seconds. So **the product keeps what is true, and the film decides what it is made of and how it is laid out.**

| Never changed | The film's to change |
| --- | --- |
| What the product does, and in how many steps | Which three parts of forty are here at all |
| Its words, names and numbers, and the order they are read in | Their size, and the room round them |
| The mark, and the shape of the control people know it by | The surface: paper, cloth, cut card, the lit plane, the ground itself |
| Which colour means what | The shade, so that it sits in this light. A dark film gets the dark version |
| What a press leads to | How it gets there: the row can travel across the whole place |

- **Start from the parts, not from the window.** The frame, the sidebar, the toolbar and the three dots go. What is left is a list of parts, each with one job.
- **Each part is laid out again for the room it gets,** never enlarged. Its letters are the film's size, its line has the film's weight, its corner is the film's corner. A scaled screenshot has blurred letters and hairlines a finger thick.
- **It is made of what is there.** On a page in low sun a row is a sheet that casts a shadow. In a field of threads it is a gap in the weave. On land it is a terrace. If you can lift the part off the picture and the picture is whole without it, it was pasted on.
- **The change from one to the other is a move worth having.** The screen as it is, one press, and its parts walk out to where the film needs them, the touched one first. `<Pieces>` in `src/engine/Pieces.tsx` does it:

```tsx
const PARTS: Piece[] = [{id: 'row', home: {x: 1210, y: 400, w: 520, h: 64}, Draw: Row}, {id: 'send', home: {x: 1600, y: 700, w: 130, h: 48}, Draw: Send}];
<Pieces pieces={PARTS} at={E.press} first="send" app={APP} look={LOOK} to={{row: {x: 240, y: 420, w: 1180, h: 190}}} Skin={Sheet} />
```

  Where the scene is drawn on a canvas or in one SVG, `arrange` in `src/engine/look.ts` gives the same places as plain numbers, and the scene draws the parts itself.

**Five ways the good ones do it** (what stays true is the table above):

| | What the film changes |
| --- | --- |
| **One part, taken out** | The one row, card or button at work, laid out 0.45 to 0.9 of the frame wide, its neighbours cut by the frame. The whole program is on screen once at most |
| **One ground** | The page of the product is the ground of the film. No panel, no outline: its rows lie straight on the place, and only the edge towards the light is drawn |
| **The colour leaves the panel** | Everything goes to ink and its second tone, one colour stays for what acts. On the press it moves from the switch to what the switch changed |
| **The control is a thing of the film** | The thread is the button, the horizon is the slider, the ring of light is the dial. What comes out of it is the next picture |
| **The product says the line** | The claim is typed in its field, is its empty message, is the question at the top. In words a person would type |

A whole window 0.6 to 0.95 wide, floating in the middle with a margin all round, takes a third of the time in the weakest films and almost none in the best. The best fill the frame with it instead, or show one part.

The parts themselves, forty of them, are ready: [a real screen, as code](app.md).

- **Somebody who uses it every day still knows it.** Show the frame to them, or hold it beside the real screen: the same words in the same order, the same control, the same result. If it promises something the product does not do, it is wrong, however good it looks.

## Feeling, with nobody there

People are seen by what they leave: 23:47 in the corner of the screen, the third version of the same sentence, eleven tabs, a cursor that starts a word and takes it back, a reminder put off twice. Then the product does its job and **the trace changes**: the tabs close, the clock is allowed to be 18:02, the light goes out. Show that second
thing. It is the only shot people remember.

## The shape of thirty seconds

Quiet and close, faster, faster, a hole in the sound, **one picture**, rest. The picture comes about two thirds of the way in. Everything before it is there so that it lands, and it is the calmest frame of the film, not the fullest: the one thing that is now different, alone, for a second and a half.
