# Engraved

One set of lines draws the whole film, the way one plate draws a banknote, and nothing in it is ever cut away: it goes somewhere else.

It is for things that are counted, moved or matched. It is not dark tech: no screen glow, no grid, no black. It is ink on two clean grounds.

## What it loves

- **One material.** The crowd, the table, the picture and the seal at the end are the same 84 lines. The viewer never has to be told that this became that.
- **A line that means something.** Its width is a true number: an amount, a share, a load. Thick is more. If the number is made up, so is the picture.
- **Small print.** Very close, a line turns out to be writing: the record it stands for. Pull back and it is a line again. That is the first second of the film.
- **A gradient that lives in the ink.** Colour changes across the sheet from line to line, as a press does with two inks in one tray. The ground stays one clean colour.
- **One line you can follow.** A single thread has the signal colour from the first frame to the last. It is the person's problem, and it ends as the thing the name stands on.

## What it refuses

- A second way of drawing. No icon, photograph, shadow or grain beside the lines. One foreign thing and the lines are a background.
- Fades. A line leaves by going somewhere.
- Lines as decoration. If you cannot say what one line is, take all of them out.
- Glow, blur behind words, transparent panels, a shape floating on a ground.
- Weight for loudness. The lines are loud already, so the type is not.

## What each part does

| | |
| --- | --- |
| **Picture** | 40 to 120 lines and four states at most: loose, laid in rows, engraved into a picture, wound into a seal. The join from one state to the next is the shot |
| **Screen** | The rules of the table *are* the lines, so the interface is made of the same stuff as the film. Rows are thick or thin by what they carry. Few columns, real amounts, one row still empty |
| **Type** | One normal sans, regular to medium, small. Capitals only as small print. A line of words gets its place because the threads part for it. It stands on the signal thread and to one side; the name does too |
| **Colour** | Two grounds that disagree, one deep and one pale, each a colour and not a grey. One pair of inks for each ground. One signal colour, for one thread and the number that counts it |
| **Motion** | Points travel along a line at slightly different times, so a change runs through the crowd like a pull on a string. Slow in, slow out, no bounce. The second ground arrives because somebody pressed a key, and the key becomes the sheet |
| **Sound** | Strings, because they are strings: plucked, many, a little apart. One low one that nobody answers. They stop when the key goes down and come back as one chord. Effects are paper, felt and a key |

## Where things stand

Threads that part in the middle ask for words in the middle, and then every frame is the same frame. Measured on fourteen launch films, that is what the
weaker ones do: their claims come up on the spot of the last one three times in four, in the best ones less than two in five.

- **Words left, answer right, on one thread.** The sentence starts 0.1 from the left edge and stays. What it leads to, a key, a total, a hand, is on the same
  thread at the right. The eye runs along the thread, so nothing has to appear.
- **The next picture stands where the last one ended.** The sheet runs out from the key, so put the key where the table will be.
- **The crowd is a weight.** Eighty threads coming together are heavy. Lay the table on the other side of them, with the rules running out to the edge of the page.
- **Three pictures, three places.** Sentence left, table right, seal left with the name on its tail. If the middle of all three is the middle of the frame, move one.
- **Letters in the table are 0.03 of the height or more**, about 46 px. If seven rows do not fit, show five.
- **The screen is made here, not pasted.** Its ground is the film's ground, its rules are the threads, its corner is the corner of the key, its letters are the
  film's letters. Order, names, sums and what the button says stay as they are in the product.

## Where it suits, and where it does not

**Suits** payments, accounting, contracts, identity, routing, logistics, data pipelines, networks, music, textiles: many of one thing, and an order to be found in them.

**Does not suit** a product whose screen is the news, anything about people or food, a playful brand, or a film with one object in it. With fewer than about 30 real things there is no crowd, and it is only a pattern.

## How to make it

[`lines.ts`](../../src/engine/lines.ts) is the arithmetic and [`Threads.tsx`](../../src/engine/Threads.tsx) draws it. A *lay* says where thread `i` is at `u`, from 0 at its start to 1 at its end, and how thick it is there.
Everything takes a lay and gives one back, so they stack.

```tsx
const thick = (i: number) => 1 + 4 * Math.sqrt(PAYMENTS[i].amount / LARGEST);                      // a true number
const crowd = loose({box: FRAME, n: 84, t: f, thick});
const parted = split(crowd, {box: FRAME, n: 84, gap: [440, 665], open: ramp(f, S.open, S.open + 20, ease.inOut)});  // room for a line of type
const table = rows({box: PAGE, n: 84, row: (i) => ({y: ROW_Y[PAYMENTS[i].row], place: PAYMENTS[i].place}), thick: () => 2});
const lay = between(parted, table, along(ramp(f, M.run, M.laid, ease.inOut)));

<Threads n={84} lay={lay} ink={['#FFC2CF', '#A99BFF']} own={{47: '#FF5714'}}
  eye={{x: 900, y: 520, k: lerp(14, 1, ramp(f, 0, 40, ease.inOut))}}
  print={{of: (i) => PAYMENTS[i].record, family: F.text, weight: 500}} />
```

| | |
| --- | --- |
| `loose` | A crowd that keeps drifting. The same on every computer |
| `rows` | Threads that come together and run side by side as the rules of a table |
| `split` | The same threads, on both sides of a gap as wide as the frame. The way to make room for words |
| `giveWay` | The same threads, going round a box. For one small thing, never for a line of words. `side` is negative for those above it, and its size is the place in the queue |
| `woven` | A seal out of rings. The rings must share out all the threads |
| `reeled` | Threads being wound onto a shape |
| `engraved`, `darkOf` | A picture made by thickness only, from a small grid of light and dark |
| `between`, `along` | One lay becoming another, all at once or running through from one end |
| `except` | One thread that does something else |
| `shutter` | Motion blur for a fast stretch: `lay={shutter(f, (t) => ({lay: at(t), eye: eyeAt(t)}))}`. Do not put `Shutter.tsx` round `Threads`: it stacks whole canvases |

Things that go wrong:

- **The clearing becomes a pill.** Threads that go round a box draw its outline, whatever numbers you give `giveWay`. For words use `split`, which has no ends, and let the words stand on the signal thread.
- **The button lies on top.** Draw it with the signal thread: it goes once round the words and runs on. The key is then part of the picture, and its edge becomes the edge of the sheet.
- **The pull-back has no subject.** A fast camera blurs every thread it does not hold. Keep the signal thread in the middle and the others away from it until the camera stops.
- **The seal is a doily.** Several rings of petals are nobody's mark. Use one fine ring with an open middle, and let the signal thread turn it into the first letter of the name.
- **The small print shows too early.** It appears when a line is about 5 to 11 pixels thick on screen. Choose the closest camera so that one record is readable, and only one.
- **Two lines of print cross on the word that matters.** Look at frame 0 at full size and move the seed.
- **The engraved picture has steps in its edge.** The grid given to `darkOf` is too small: 100 columns or more, and `points` at 400.
- **It is a screensaver.** That happens in any second when nobody has asked the lines for anything. Two seconds of crowd is enough.

## Where it argues with the rest of the kit

- The kit says a line [fails when it is all there is](../parts.md#what-can-act). Here lines are nearly all there is. It holds because they are the product's own records, they carry its numbers and they turn into its screen. Without those three the rule is right.
- The look guides ask for photographs and [things with a surface](../craft-look.md). This has none, on purpose. Do not mix it with a collage.
- One half is bright. The change from the deep ground to the pale one is the turn of the story, not a second style.

## Where each point comes from

From frame-by-frame notes on launch films.

| Point | Seen in |
| --- | --- |
| Width as a true amount | A film for a tool that tests and routes software: a band's width was its share of the traffic, and it needed no label |
| The seal, and not wasting it | A film for a finance product: woven rings like a banknote's, on screen for about a second and then gone. They were the best thing in it |
| Start on the smallest true part, then pull back | A film for a developer tool |
| One line with several jobs | A film for a voice product: the same line was a sound, an edge and a route |
| The ground changes because something happened | A film for a tool that watches for errors: the light reversed at the turn |
| What is put down stays | A film for an office tool with a character in it |
| Words to one side, and the answer on the far one | The best of them: the empty part has a side for 0.39 of the time, against 0.13 in the weakest |
| Keep a colour to one meaning | The gap: hardly any of the films kept their own colour rule to the end |
| The ground comes from the subject | Another gap: more than a third of the seconds stood on a ground that any product could have used |

The small print, the parting threads and the ink that changes across the sheet are from printed money and certificates, not from a film.

## The scene to start from

`npm run explore -- <film> --start A=engraved` copies [a finished one](../../templates/boards/engraved.tsx): the rooms of an inn, the last one given away, and the same threads as a night sea. **Keep** the one signal thread, the bars made of threads, a column of
the deep ground standing in the pale one, and that this column opens because the last row is full. **Change** what a row is, the case, both grounds with their inks, and the moon: put the thing your customers look forward to there, and give it the light.
