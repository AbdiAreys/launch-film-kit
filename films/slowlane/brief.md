# Slowlane

The method is [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md). This page is what was decided on the way.

## What they said

Nobody ordered this film: the product is invented, to have an example of a film about a product. The owner of the kit asked for "a kinetic motion design one, that at its core is just motion design and text", with the product's interface and no 3D. Later: "Letters can sit still". Of the sixth cut they chose the answer "Right, but too plain".

**Look:** product

**Music:** dark techno

**Code on screen:** yes

## Claims allowed on screen

The product does not exist, so these are its rules, and every number in the film follows from them.

- 4,000,000 people use the app. One percent of them is 40,000, five is 200,000, twenty-five is 1,000,000.
- It rolls back by itself when more than 0.5% of payments fail, one second after it began.
- 400 people saw the error.

## What it does, in six lines

**The one case:** checkout v48, "Pay in one tap", whose one line of code fails for people without a saved card. 400 of them saw it.

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| 4,000,000 people use your app | Eight places to stay fill the frame one after the other, and then the last one is one phone of thousands on a road | 0 to 2 |
| One bug. Everyone has it. | A hand presses "Ship to everyone", every phone on the road turns red from the middle outwards, and the traffic stands | 2 to 6 |
| Slowlane | One lane is taken out of the jam and opens until it is the whole frame | 6 to 8 |
| Start with 1%. It rolls back by itself. | The product drives in on that lane. A hand presses 1%, then starts, then switches the rule on | 8 to 13 |
| 40,000 people get it first | One apricot lane goes slowly between fast ones. Then one phone on it fails, the graph beside it jumps, and one second later both are as before | 13 to 18.5 |
| 400 people saw it. Not 4,000,000. | 400 phones shrink until they are one dot of ten thousand. The fixed version goes out, and apricot spreads from that dot over all the others | 18.5 to 23.5 |
| One percent first. | The apricot is the lane again, with traffic on both sides and the mark in the middle | 23.5 to 26.5 |

## How one picture becomes the next

`flow` in the film moves what stays. The frames are in [timing.ts](timing.ts).

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `road` | The last of eight photographs, as large as the frame | That photograph | The screen of one phone among thousands |
| `jam` | The change that was shipped, and a road that turns red | Nothing: a cut, because everything stops | "One bug." with the traffic standing on both sides |
| `wide` | Two lanes on each side of the words | Nothing: a cut, because now the whole crowd is seen | The road, twenty lanes wide |
| `lane` | The jam | One lane, pulled out in apricot | The ground on which the name is painted |
| `window` | The name on the lane | The lane, which drives on | The road that brings the window |
| `near` | The whole window | The window, larger and to the right | The place of the words, on its left |
| `slow` | The ground under the words | That ground | One slow lane between fast ones |
| `watch` | The slow lane | One of its phones | The phone beside its numbers |
| `few` | That phone | The phone | One of 400 |
| `far` | A wall of phones | The wall | One dot in a picture made of ten thousand |
| `end` | The field of dots, all apricot, with the mark in it | The apricot and the mark | The lane again, with traffic on both sides |

## The world of the customer

An app to rent a place to stay: eighteen houses with a name, a town, a price and a photograph. The people who pay look for a weekend away, so what breaks is something they were looking forward to.

## The look

**The picture everything is made of:** a road seen from above. People are phones in its lanes. A bug is a jam. The product is a lane of its own. The mark is a piece of that lane, and the last frame is the lane again.

All colours were taken from one photograph, a desert house in the hour after sunset: plum for the road, and an apricot that always means "has the new version". Raspberry is only for a payment that failed. All other colour comes from the photographs. Host Grotesk at 500, and DM Mono for code.

What would make somebody think that another film came from this kit: phones in columns, or apricot on plum. Neither belongs in the next one.

## Cuts

- 1 to 6: a button that becomes a phone, a hundred phones, a window. Calm, and empty round the words. "Right, but too plain".
- 7 and 8: made again round the road, in yellow on white. Three times as much of the frame is in use. "good conceptually, I would like better color design".
- 9: the colours of the hour after sunset, the one its maker chose out of four.
- 10 and 11: scenes that cut became moves, and no word or window is half there on the way. The owner has not said anything about the last three yet.
- 13, new sound: "the sound effects have to chill out", said of the films as a whole. The mouse, the falls, the claps and the plucked notes on the pictures are out, and the kick is soft.
