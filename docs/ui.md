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

Then choose **the one part that does the job**: a row, a field, a switch, a dial. The whole program is on screen once at most.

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
- **Full, with one thing loud.** 12 to 30 true things in one part, and one of them very large. What is read is 26 px or more at 1080 lines, and what is only there to be true
  may be smaller.
- **One colour, on what acts.** The rest is ink and two paler steps. One hairline or none, one corner radius in the whole film. No glow, no glass, no card in a card.
- **The product's own face** at its own weight, 400 to 500, loaded with `filmFonts`. Widths come from `useWidths`.
- **The same text in two places is one constant,** in the shot that shows it first.

## 4. How it behaves

| | Frames at 30 a second |
| --- | --- |
| Rows arrive | 8 to 10 each, one 1.5 to 2 after the other |
| A press | Down 2, back 6. What it causes begins one frame after it is down |
| A number runs to its value | About 8, its last digit last |
| Rows change places | 12 to 14, together |
| The pointer, when there is one | 9 to 14, on a slight bend, there 2 frames before it presses |

Something acts at least every half second, and each thing begins before the last has settled. **A press changes the film, not only the button.** In
[Nod.tsx](../films/dot/shots/Nod.tsx) one approval pours its colour over the row, the last one floods the frame, and the frame is nine hundred switches that write the product's name.

## 5. It is a link in the chain

A screen comes out of the thing before it and turns into the thing after it, like everything else ([chains](chains.md)). Look at what the control already is: a slider is a line
with a ball on it, a deploy is a route, a switch is a dot in a letter, a table is a keyboard. That is where the next picture comes from. Three kinds of screen at most in one film, and
never the same list twice.

## Prove it

- Stop it anywhere and read it aloud. Every word is true for the product, and nothing is said twice.
- Shrink it to 400 px wide. The loud thing can still be read, and so can the control that acts.
- Lay `page.png` beside it. The same product, and not the same picture.
- Look at the first six frames of the shot at full size. That is where a panel without its rows and a number without its label are found.
