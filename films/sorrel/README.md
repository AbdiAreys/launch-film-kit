# Inside Sorrel

[Brief](brief.md) · [Timing](timing.ts) · [Credits](credits.md)

A 20-second film for an invented bakery that bakes for a household's week and brings the bread by bicycle before seven. It is made of photographs: a shop window at ten past three, four loaves, a lantern on a doorstep, a crate with two milk bottles. The product's screen is laid out on the window's own shelves.

## Follow these decisions

| Time | What to follow | Where | How to try it in another film |
| --- | --- | --- | --- |
| 00:00 | Three shelves light up one after another, and the words stand on the edge of the top one | [World](World.tsx), `SHELF_LINE_QUAD` in [product](product.tsx) | Give the line an edge that is already in the photograph |
| 00:01.3 | The window swings square and its three shelves become three ovens | [World](World.tsx), `BAY` in [product](product.tsx) | Look for the interface's layout in the place the product belongs to |
| 00:05.7 | One press: 2 at home becomes 6, the day fills, the oven's bread changes | [World](World.tsx) | Show one action and everything it changes |
| 00:07 | The camera goes into the photograph of the loaf that was just ordered | [World](World.tsx) | Leave the screen through the thing it is about |
| 00:15.5 | The lid of a milk bottle opens onto the loaf | `doorstep` in [World](World.tsx) | End inside something the last picture already held |

## Change it

- Every frame number is in [timing.ts](timing.ts). Names, breads, days and the places words stand on are in [product.tsx](product.tsx).
- With another photograph, read its corners again: `npm run photos -- corners sorrel window`.
- The lid's place in `crate.jpg` is `LID`. The loaf is drawn at the lid's size from the first frame it shows, so keep the two together.

## How it was made

Three directions as boards, the whole film, then mends from looking at the frames. The first whole film was 24 seconds and stood still for ten of them; this one is 20. The last join began as a plain fade and was replaced. The lead agent picked the direction, because the person was asleep. No owner has chosen or approved anything.

## What is assumed

Sorrel, its address, its household and its numbers are invented. The full list is in [example.json](example.json).

## Borrow the method, not the look

The shelves and the crust belong to a bakery. What carries over is the method: photographs of one night in order, words standing on things that are in them, and a screen whose layout comes out of the first picture.
