# The product's screens, rebuilt in code

A picture of a screen looks pasted on, however well it is framed. It has its own light, its own type and its own corners, and nothing in it can move. So no
screen in a film is a screenshot, a recording or a mockup on a laptop. **You draw it again as a component,** and then it can do what the film needs: stretch
to the width of the frame, lose its window, change its colour, come apart, and turn into the next thing.

`npm run check` warns when a film shows a capture. It is allowed when the film is about the picture itself, with the reason in `brief.md`: `**Capture on screen:** why`.

## 1. Read the real one

- **There is a site or a running app:** `npm run capture -- look <url> --film <film>` writes `out/<film>/capture/page.png`, and `brand.json` with its colours, fonts and corners.
  `piece` takes one element at four times its size. These are for your eyes, not for the film.
- **There is code:** open the component. Its padding, names, order and states are there, and they are right.
- **There is only a description:** write down one person's real afternoon with it first: who, what they clicked, which numbers they saw. Then draw that. The owner signs it
  off, or it goes into `brief.md` as an assumption.

Then choose **the one part that does the job**: a row, a field, a switch, a dial. **Then make it less, until only the feeling is left:** a question, six small pictures and one button that nobody dares to press say more about a team than its whole window ([Sayso](../films/sayso/Film.tsx), where the product is one sentence with room for one name). The whole program is on screen once at most. It stands on its own page, on the shot's one colour or on a real thing, on a picture only when that is [out of focus](parts.md#depth-and-the-way-into-the-next-world), and never as one coloured band above the next: rows of bars are [the layout nobody designed](pictures/taste.md#first-leave-the-average), also when the product really is a list. Then the things in the list are the picture, and its rows are only where they stand.

## 2. Two lists, before any code

| Stays as it is | Belongs to the film |
| --- | --- |
| Its words, and their order | Its size: 0.45 to 0.9 of the frame for the part that acts |
| What a control does, and what happens after it | Its ground: it stands on the shot's own colour, or it is the ground |
| Its sums, dates and states | Its window, menus and side panels: gone unless they act |
| Its mark, and the shape of its main control | Its spacing, its colours outside the brand, and what it is made of |

Somebody who uses the product every day has to recognise it. Nobody has to be able to click it.

## 3. Draw it so that it can move

- **Everything is a number.** Position, width, radius and colour come out of one object of values, and `lerp` takes each from the product's layout to the film's.
  In [Grey.tsx](../films/dot/shots/Grey.tsx) four sliders sit in a dull window, 504 pixels wide. The same four, with the same values, then fill the frame, and one of them bends into a robot's arm.
- **Real content.** A real name, a long one that is cut, one value that is missing, sums that agree. Grey bars where words should be say that nobody made this product.
- **Full, with one thing loud.** 12 to 30 true things in one part, and one of them very large. In a list one row is lit and the others are pale. What is read has [capitals of 32 px or more](pictures/balance.md#the-rules) at 1080 lines, a type size near 45. What is only there to be true
  may be smaller, and is paler: nothing in the story hangs on it.
- **One colour, on what acts.** The rest is ink and two paler steps. One hairline or none, one corner radius in the whole film. No glow, no glass, no card in a card.
- **The product's own face** at its own weight, 400 to 500, loaded with `filmFonts`. Widths come from `useWidths`.
- **The same text in two places is one constant,** in the shot that shows it first.

### Five ways it becomes the film's own

From the screens that looked native in 68 launch films. Take one or two, and say in `brief.md` which.

| | What the film changes | What it leaves alone |
| --- | --- | --- |
| **One part, two to five times its size** | No window, no menu. Its neighbours are cut by the frame or lie behind it, soft | Which parts stand beside each other, and their order |
| **Its page is the ground** | The product's white or black is the film's, so the screen has no edge. The words of the film stand on it too | The distances inside the part |
| **The colour leaves the panel** | Everything is drained to ink and grey. On the press, the one colour goes from the control to what the control changed, and on to the next thing | The meaning: wrong stays red if the product says so |
| **The scene's line and light are on it** | It is drawn with the film's own line, corner and stroke. Its edge is bright where the lamp is | The letters: straight, and in full contrast while they are read |
| **The product says the line** | The film's words are typed in its field, are its empty message, or are the question at the top of the page | What a person would really type |

What no good film changed: names, sums, order, and the state something is in.

## 4. How it behaves

| | Frames at 30 a second |
| --- | --- |
| Rows arrive | 8 to 10 each, and the gaps between them shrink: 4, 3, 2, 1, 1. Equal gaps are a metronome |
| A screen builds itself | In 3 to 5 steps where it stands, 18 to 33 altogether: its outline, its large parts, its words, the one thing that is alive |
| A value changes | Only the figures that change roll or scramble, 4 to 8. The rest of the line does not stir |
| A press | Down 2, back 6. What it causes begins one frame after it is down |
| A number runs to its value | About 8, its last digit last |
| Rows change places | 12 to 14, together |
| The pointer, when there is one | 9 to 14, on a slight bend, there 2 frames before it presses |

Something acts at least every half second, and each thing begins before the last has settled. **A press changes the film, not only the button.** In
[Nod.tsx](../films/dot/shots/Nod.tsx) one approval pours its colour over the row, the last one floods the frame, and the frame is nine hundred switches that write the product's name.

## 5. It is a link in the chain

A screen comes out of the thing before it and turns into the thing after it, like everything else ([chains](pictures/chains.md)). Look at what the control already is: a slider is a line
with a ball on it, a deploy is a route, a switch is a dot in a letter, a table is a keyboard. That is where the next picture comes from. Three kinds of screen at most in one film, and
never the same list twice.

## Prove it

- Stop it anywhere and read it aloud. Every word is true for the product, and nothing is said twice.
- Shrink it to 400 px wide. The loud thing can still be read, and so can the control that acts.
- Lay `page.png` beside it. The same product, and not the same picture.
- Look at the first six frames of the shot at full size. That is where a panel without its rows and a number without its label are found.
