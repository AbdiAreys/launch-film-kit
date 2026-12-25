# In place

**The taste:** one real place, photographed, and the product is a part of it. A house stands alone at night. Its windows come on. The lit wall turns to face us, and it is the search that finds such houses.

This is the look for software that is about somewhere or something real. You see the world first, large and beautiful, and the screen is never put on top of it: something flat that was in the photograph all along turns out to be the screen.

## Before you choose it

Finish this sentence: **"In this film the screen was the ___."** The wall of the house. The page of the book. The window of the shop, the lid of the piano, the field seen from above. If the answer is "a laptop on a desk", choose another taste.

| It suits | It does not suit |
| --- | --- |
| Travel, homes, food, music, maps, energy, sport, making things: whatever happens somewhere | A tool whose subject is text or code and nothing else |
| A product people choose with pictures | One with nothing to show but its own settings |
| A mood that can be photographed: silence, hunger, arrival | A place you can only find as a stock picture of an office |

## What it loves

- **One place for the whole film,** seen from outside, from inside, at another hour, the next morning. A photograph [that goes all the way round](#find-the-place) gives all of them from one spot, in one light.
- **The product's subject as the light.** Here the lamp in the windows is the accent of the interface, the letters on the roof and the lit pane of the mark. One warm colour, and it always means "somebody is home".
- **Doors.** Every change goes through something that is on screen: a wall that faces us, the picture on a card that is pressed, a tab, a row of days. We never leave a place, we go into it.
- **The whole screen, working.** This taste shows the product large and full, because the place has earned it. A slider thins 214 houses out to 6, and those that stay grow larger ([what a real screen holds](../app.md#what-a-real-screen-holds)).
- **An hour that answers the first one.** It starts at night and ends in the morning. The product did its job in between.

## What it refuses

- A device photographed in the place, a floating panel over a landscape, a screen with a soft shadow on a view. If the interface can be lifted off, it was stuck on.
- A tour of nice places. One place. The others are only pictures in the product.
- One filter over everything. The photograph keeps its own colours and gets an hour: a real night sky, lamps, dew light ([colour](../native.md#colour)).
- A slow glide over the view while words fade in. The place is there for two seconds and already doing something.
- A sentence about the product. The words are the situation: "Nobody for 14 km".

## What each part does

| | |
| --- | --- |
| **Picture** | The photograph fills the frame, and its flat thing is a third to half of the width, seen at an angle. Not from the front, or there is nothing to turn |
| **Type** | One normal sans at medium weight. The first line stands on an edge of the place and has its perspective. In the product the letters have the product's sizes, with one very large number |
| **Colour** | The place's own darks, one light. The product's dark theme for the night and its light theme for the morning |
| **Motion** | Things come on in an uneven order, not in a row. The turn takes 20 to 24 frames. The search is at work before the wall has stopped |
| **Sound** | The place is heard: lamps, wood, air. The product's touches are small and close. The music is one tune that opens when the wall turns |

## Find the place

```sh
npm run photos -- place house glass house sunset        # places photographed all the way round, all CC0
npm run photos -- sheet house                           # a picture of each
npm run photos -- look glasshouse_interior              # twelve views round one, with their yaw
npm run photos -- view acme glasshouse_interior room --yaw -60 --wide 75
npm run photos -- corners acme room                     # a ruler over it
npm run photos -- corners acme room 969,611 1493,507 1550,860 969,848 15 5    # a grid on the wall: does it lie on the real lines?
npm run photos -- credits acme
```

- **Look for the flat thing first,** then for beauty. A wall of windows, a row of shutters, a poster column, a table seen from its corner, a stage. It has lines of its own, so that you can prove its corners.
- **Never guess corners.** Read them off the ruler, lay the grid, look at it large, move a corner by three pixels, look again. When the grid runs along the window bars at the far end too, the screen will lie on it like paint.
- **Take five views and choose two.** The one from inside is often the picture people remember.
- **Your own photograph is better** when the product has a real place: the owner's shop, their field, their bench. It needs one flat thing and 2,500 px of width.
- **Another hour.** Night is the photograph multiplied with blue-black, a true picture of stars behind the roof line, and lamps drawn on the panes with `lighter`. Cut the sky out by its brightness, once, and keep that as a `.webp`. Morning is one warm gradient in `soft-light`. Both are in `product.tsx` of the starter, as `paintPlace` and `paintMorning`.

## The code

`src/engine/doors-math.ts` is the arithmetic and `src/engine/Doors.tsx` draws it.

| Part | What it does |
| --- | --- |
| `<Facing quad={WALL} p={p} picture={<Place />}>` | Lays its children exactly on a wall of the picture, and at `p` 1 the wall fills the frame. The picture goes with it, so it is a camera and not a card |
| `into(box, p)` | The camera going into a small box of the frame, at an even speed for the eye |
| `<Opening box={tab} p={p}>` | The next place, seen through something on screen that opens: a tab, a day, a ring |
| `<Standing img text x y>` | Words that stand far back in a photograph: whatever is darker and nearer covers them |
| `moon(year, month, day)` | The true phase, for a night that has a date |

Two things are easy to get wrong. When the wall turns, bring the screen in **window by window**, through a clip path of the panes, and draw nothing at all while no pane is open: an empty clip path hides nothing, and the whole screen flashes for one frame. And when the camera goes into a picture on a card, let the card give the picture up, or its edge shows twice.

## The whole film

`npm run new -- <film> --shape tour` starts a film that already does all of it in 28 seconds: seven places, each opening into the next. Give it the look they approved with `skinOf(LOOK)`.

| | What happens | How it leaves |
| --- | --- | --- |
| **place** | The windows come on, a line stands on the roof | The lit wall turns to face us and is the search |
| **find** | The search thins out, one result is pressed | We go in through its picture |
| **inside** | We are in the room, and the product notices what is in it | The room steps back |
| **page** | It is the picture on its own page, which has everything | A tab opens |
| **nights** | Behind it is the night itself, and the product's real choice | What was chosen opens |
| **morning** | The day after, on a phone in the grass | Four windows turn to face us |
| **close** | They are the mark | |

**Make it yours in this order.** The place and its corners. What the first line says. The results, with true pictures. What people choose by (a distance, a price, a size): it runs the slider and is the number on every card. The page. Then `nights`, the one shot that only this product has: a month of moons is for houses in the dark, so what is yours? Drop `inside` or `morning` when you have nothing true to put in them, and give their bars to the shot that is only yours.

**It is a floor.** If a stranger could tell that your film and this one began the same way, find another flat thing, another door and another order.

## The scene to start from

[`templates/boards/in-place.tsx`](../../templates/boards/in-place.tsx), copied with `npm run explore -- <film> --start A=in-place`. **Keep** the photographed place, the words on an edge that was already there, and the lit thing that turns to face us and is the screen. **Change** the place and its corners (`npm run photos -- place`, then `corners`),
what the screen counts and chooses by, every result and its picture, and the light. If yours still has a lit house alone at night, it is this one again.

## Where it disagrees

- **With [native](../native.md#the-products-screen),** which says never to stick a screen on footage. This is a still photograph whose wall was measured, and the wall turns into the screen. On moving footage the rule stands.
- **With [software in motion](../software.md),** which leaves two thirds of a frame quiet. The screens here are full, and one thing on them moves.
