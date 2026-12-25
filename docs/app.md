# A real screen, as code

The product's screens are the part of the film people judge hardest, because they look at screens all day. Three rows of grey lines in a white box say that nobody made this product. This page is how to build one that is real, fast to look at and quick to move. What a screen may change to fit the film is in [software in motion](software.md#the-screen-gives-way-to-the-film).

## What a real screen holds

We rebuilt the screens of a finished launch film part by part, frame by frame, and counted. This is what was in them, and what is missing when a screen looks made up.

- **40 to 120 separate things in a full screen,** and 12 to 30 in one part of it: icons, names, second lines, numbers, tags, rules, faces. A made-up one has six.
- **Three layers of every fact.** Its name, its value, and where that came from or what it means: "signal / none / try the hill".
- **Numbers that agree.** The count on top is the number of rows. The four parts add up. The date is a real weekday.
- **Different lengths.** One name is long and is cut, one is four letters. One value is missing. One row is odd, and that is the row people read.
- **Something small that is funny or human.** "Neighbours: two owls." "We heard a beetle walk. On the roof." People stop the film for it.
- **Lines, not boxes.** Rules of about 1.4 px, one corner radius, one step of lightness between ground and panel. A card in a card in a card is a template.

## Full, and still clear

A screen can be full and be understood in a second, because of what is loud on it.

- **One very large thing:** the number, the name, the picture, 150 to 230 px high. It is what the shot is about.
- **What is read is 26 px or more** on a 1080 line frame. What is only there to be true may be 16 to 22, and nobody has to read it.
- **One colour, on what acts.** The rest is the ink and its two paler steps.
- **It runs off the frame** at one or two sides, or fills it. A window with a margin all round is a picture of a window.
- **Everything is already there when it matters.** Rows arrive in the first 12 to 20 frames of the shot, then one thing changes.

## How it moves

| | Frames at 30 a second |
| --- | --- |
| A row, card or tile arrives | 8 to 10, eased out, 1.5 to 2 frames after the one before it. Ten rows are there in a second |
| A number runs to its value | 8, and its last digits settle last (`settling`) |
| A press | Down 2, back 6. What it causes begins one frame after it is down |
| Rows change places | 12 to 14, together, the followed one last |
| A page goes to its next section | 16 to 20, and the section fills while it is still arriving |
| The pointer crosses the screen | 9 to 14, on a slight bend, and it is there 2 frames before it presses |
| Whole shot | Two to four seconds, with something new at least every half second |

What makes these feel quick is that they overlap: the next thing starts before the last has settled, and nothing starts at the same moment as something else.

## The parts

All in `src/engine/app/`. They have no colour, no font and no words of their own: they read them from the skin.

```tsx
import {App, Button, Count, Icon, Pointer, Txt} from '../../src/engine/app/core';
import {skinOf} from '../../src/engine/app/skin';
import {LOOK} from './slate';

<App skin={skinOf(LOOK, {corner: 18})}>
  <Count x={48} y={178} s={184} v={Math.round(left)} />
  <Txt x={52} y={232} s={31} c={k.soft}>houses that stand alone</Txt>
</App>
```

| File | What is in it |
| --- | --- |
| `core.tsx` | `App`, `Txt` (on its baseline, with `room` to cut it), `Icon`, `Tick`, `Pointer`, `Face`, `Panel`, `Chip`, `Button`, `Meter`, `Waiting`, `Spinner`, `Count`, `Paint` (a canvas) |
| `parts.tsx` | `Window`, `Side`, `Tabs`, `Field` (typed into), `Command`, `Keys`, `Toggle`, `Slider`, `Radio`, `Bubble`, `Toast`, `Menu` |
| `plan.tsx` | `Month`, `Day`, `People`, `Board` (cards that move), `Code`, `Files`, `Phone`, `Spark`, `Dots`, `Badge` |
| `Rows.tsx` | `Results`: a count and rows that thin out and change places as `Filters` are ticked |
| `Tiles.tsx` | The same with pictures: the fewer are left, the larger they are. Order each step so that a card keeps to its column, or the pictures pass over each other |
| `Sheet.tsx` | A table that fills cell by cell, marks one row and opens a gap under it for what comes next |
| `Page.tsx` | A whole page with a head, tabs and sections that the camera goes down: `Grid`, `Bars`, `Ring`, `Line`, `Columns`, `Quotes`, `Spread`, `Timeline`, `Stats`, `Heading` |
| `Fan.tsx` | One thing in the middle, and facts that find it from both sides |
| `Shelf.tsx` | Results on a very large wheel that turns to the next set |
| `Slots.tsx` | A sentence with words that turn like a departure board |
| `Nights.tsx` | A month whose days are the moon as it was |
| `icons.ts` | The [Lucide](https://lucide.dev) icons the parts use. `npm run icons` brings others |

Times are frames of the shot, places are pixels of a 1920 by 1080 frame, and everything is drawn from the frame alone.

- **Start from the product's own screen.** `npm run capture` and the [brand kit](brand.md) say what is on it. From a screenshot: read off the width of the window, the height of one row, the size of its words and its corner, as a share of the window, and give those to the skin. Rebuild that with these parts: its order, its words, its control. A part that does not fit is changed or written again, never the product.
- **A generic part looks generic.** Before you use `Results` as it is, ask what this product's row has that no other has: a waveform, a swatch, a tiny map, a moon. Draw that with `Art`.
- **Three kinds of screen at least** in one film: a list, a page and a control that is held, or whatever this product has. The same list three times is one shot.
- **The skin comes from the look they approved:** `skinOf(LOOK)`. For the light theme, `skinOf(LOOK, {on: 1, ...})` with the paper colours.

Two films to read: [Churr](../films/churr/README.md), where every screen is drawn from one recording, and the starter `npm run new -- zz-look --shape tour`, where a wall becomes a search and a search becomes a room.

## Prove it

- **Stop it anywhere and read it aloud.** Every word is true for the product, and nothing is said twice.
- **Shrink it to 400 px wide.** The one large thing can still be read, and so can the control that acts.
- **Put it beside the real product.** Somebody who uses it every day knows it.
- **Look at the first six frames of every shot** at full size. That is where a panel without its rows, a number without its label and a screen that flashes for one frame are found.
