# Examples

Films for products that do not exist. They stand in for the references most people never bring: open the pictures, say what you would take as a principle, and put your own frames beside them. They differ on purpose. **None of them is a template.** A film that looks like one of these has failed
([taste](taste.md)).

```sh
npm run examples                                  # the list. --direction practical, --kind app, --taste nap
npm run examples -- --beside acme                 # your film above the nearest two, to choose between
npm run stills -- <example> every:4 --sheet 10    # read one closely, and its source beside it
```

| | For | Direction | Taste | Kind |
| --- | --- | --- | --- | --- |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Latchet](#latchet) | a chip in a luggage tag that still knows where the bag is going when the paper label is gone (invented) | tech | nested | thing |
| [Quittance](#quittance) | an accounting app that matches every payment that comes in to the invoice it pays (invented) | motion | engraved | app |

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Latchet

a chip in a luggage tag that still knows where the bag is going when the paper label is gone (invented) **tech**, taste nested, 16 seconds. [Source](../films/latchet).

**Take from it**

- A product with no screen can be shown by the work it causes: the chip is seen for three seconds and its result, a belt that turns, for the rest (timing.ts, frames 120 to 300).
- One plan drawn twice makes a join that needs no trick: `Wiring` and `Hall` in hall.tsx read the same paths, the same bags and the same letters, and a growing circle swaps one for the other on a ground of one colour (frames 180 to 206).
- Places can lie inside each other: plan.ts keeps the hall, the case and the chip as three sizes and one camera, so the film falls from a suitcase into a chip without a cut (frames 54 to 132).
- The thing that does the damage also brings the words: in belt.tsx the words are printed on the rubber and on the case, and the gantry uncovers them as it goes over (frames 6 to 20 and 80 to 88).
- To go along with a moving thing, move its place in the frame evenly and work the camera out from that: `follow` in plan.ts (frames 288 to 364).

**Its own, never yours:** The fall from case to tag to chip to hall, and coming out at the same case.; Belts and bags seen straight from above, with the yellow case among them.; Wiring that becomes a baggage hall.; The three notes for a three-letter place..

## Quittance

an accounting app that matches every payment that comes in to the invoice it pays (invented) **motion**, taste [engraved](tastes/engraved.md), 10 seconds. [Source](../films/quittance).

**Take from it**

- One material can be the whole film: the same 84 threads are the payments, the rules of the table and the seal, and `layAt` in Film.tsx only says where they are (frames 0 to 300).
- One coloured thread is followed from the first frame to the last, and it has a new job each time: a record to read, a line to stand on, the outline of a key, the missing payment, the tail of the letter Q (Film.tsx: `taut`, `looped`, `lost`, `tail`).
- A button need not lie on the picture: `looped` takes the thread once round the words, and when the key is pressed that outline becomes the edge of the next ground (frames 88 to 123).
- The table is not a screen that arrives. The threads lie down as its rules, thick where many payments belong to one invoice, and the words are written on them (frames 109 to 141).
- Room for a sentence comes from `split` in src/engine/lines.ts: the crowd goes to both sides of the frame, so there is no box round the words (frames 33 to 85).

**Its own, never yours:** 84 threads that become a ledger.; The orange thread and all it turns into.; The Q made of one ring of payments and one thread.; The seven invoices and the one that was missing..
