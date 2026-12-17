# Cairn: treatment

The single source of truth for the example film. Frame numbers live in [timing.ts](timing.ts); this file says what they
are for. Cairn is an invented product: no company, person, meeting or number in this film is real.

**The product.** Cairn keeps a team's decisions. It reads the meetings, documents and chat a team already has, and when
someone asks "why did we do that?" it answers with the decision and the receipts.

**The idea.** A cairn is a stack of stones that marks a path for the next person. So: talk is fog, decisions have weight.
Everything undecided drifts, blurs or blows away. Everything decided lands, and stays where it was put.

## Format

16:9, 1920x1080 at 30 fps, with a native 4K60 master. 100 BPM: beat = 18 frames, bar = 72. 21 bars = 1512 frames = 50.4 s.
The drop is on bar 3 (4.8 s). The film ends on a hold, not a fade.

## Look

- **Grounds.** Lichen `#DFE2DB` (day), slate `#1C2023` (the work nobody sees), blaze `#FF5A1F` (one bar, once).
- **Blaze** is trail-marker paint. It is a mark: the top stone, a painted stroke on the line that matters, a tick. Never text on
  lichen. The one time it fills the frame is the film's only wipe (bar 11).
- **Stone greys.** `#33393D` bottom stone, `#8A908C` middle stone. Contour lines `#1C2023` at 14 to 22%, one pixel wide.
- **Type.** Familjen Grotesk 600 for everything said out loud, 104 px or larger. Inter for product UI. Geist Mono only for a
  timecode or a file name, the things a machine wrote.
- **Type has weight.** Words do not fade or scatter. They drop, land on a frame, and the line takes the knock.
- **Contours.** The line language is a trail map: hairline contour rings, in four shots and no more, where something heavy lands.
- **Corners.** 6 px on cards, 4 px on small things. No pills.
- **3D.** Real stone, real paper, hard northern light from the upper left, shallow focus. Nothing glossy except where the material is.
- **People.** One real photograph, black and white, cut out, in front of one large flat stone shape.

## Moves (only these)

`ref 1` to `ref 4` are the four films studied before this treatment was written. They belong to other companies, so they are
neither named nor shipped here. Yours come out of `npm run study`, and your treatment should name them.

| Move | Where it comes from | Shots |
| --- | --- | --- |
| Hard cut on a beat | every reference film | all |
| Words landing with weight | the product idea | hook, nobody, trail |
| 0.6 s macro flash with a focus rack | ref 1, 0:05 | flash |
| Mark built from parts, then glides aside as the line arrives | ref 1 0:06 to 0:09 | stack |
| Camera push that follows typed text | ref 1 0:13 | ask |
| Overlays pinned to moving 3D objects | ref 2, the 3D cards | table, trail |
| One long camera move that lands on the next shot's drawing | the product idea: the fog of bar 5, with a path in it | trail to settled |
| Full-bleed pages, one a beat | ref 1 0:17 | pages |
| One wipe in the whole film: a paint stroke | ref 2 has exactly one wipe | blaze |
| 3D object to flat UI on a match cut | ref 2, nested scale | receipt to answer |
| 50/50 split | ref 1 | inline |
| A part of the mark becomes a letter of the name | the brand's own device | sign |

No crossfades, no dissolves, no AI video, no AI faces.

## Shots

| # | Bars (frames) | Picture | Words | Built in | Sound |
| --- | --- | --- | --- | --- | --- |
| hook | 1 (0-72) | Lichen. Four words drop and land, one every half beat. The line knocks down 6 px on each. Contour rings spread from the last. | You decided this already. | Remotion | Four dry stone taps, rising in weight. Nothing else. |
| nobody | 2 to 2.3 (72-126) | Same line position. "Nobody", "wrote it" land a beat apart. "down." arrives, loses its grip and falls to the floor of the frame, where it lies tilted. | Nobody wrote it down. | Remotion | Two taps, a scrape, one low thud. |
| flash | 2.4 (126-144) | Macro: two river stones meet, dust lifts, focus racks onto the contact. | | Blender | The stone clack, close. |
| stack | 3 to 4 (144-288) | Three stones drop onto lichen, one a beat: dark, grey, blaze. "cairn" rises beside them. It holds for a second, then the mark glides to the left margin, contour rings open around it, and the line arrives at the right. | cairn / Decisions that stay put. | Blender (alpha) + Remotion | The drop. A heavy hit per stone under the groove. |
| fog | 5 (288-360) | A real mountain in fog. Four chat bubbles, one a beat, each nearer the camera, each swallowed by the fog behind the next. | Wait, didn't we kill annual? / Wasn't that Q3? / It's in the doc. / Which doc? | Photo + Remotion | Soft felt pops, further away each time. |
| ask | 6 to 7 (360-504) | Slate. One search field, large. The question types, the camera rides the caret. A return key at the field's end goes down. Three counts land. | Ask Cairn / Why did we drop the annual plan? / 3 meetings, 41 messages, 2 documents | Remotion | One key sound per letter, one heavier return. |
| table | 8 to 9 (504-648) | Overhead, a slate table. Nine paper pages slide in and scatter. Three stones come down on three of them. Wind takes the other six. | labels on the three | Blender + pinned overlays | Half-time. Paper, three stone hits, one gust. |
| pages | 10 (648-720) | Four full-bleed pages, one a beat: a call transcript, a review comment, a spreadsheet, a chat thread. A stroke of blaze paint crosses the line that matters. | the pages' own text | Remotion | Groove back. A brush stroke on each. |
| blaze | 11 (720-792) | Slate, silent for a beat. Three roller strokes of blaze paint cover the frame. One word lands on it. | Found. | Remotion | Music out for two beats. Three paint rolls, one tap, riser. |
| receipt | 12 (792-864) | A heavy card on a limestone desk in hard window light, held down by the cairn. The camera settles over it until it is square to the frame. | the decision card | Blender + UI texture | The second drop. Card slap, then room. |
| answer | 13 to 14 (864-1008) | Punch-in to the same card as flat UI. Three reasons, each with its receipt; a blaze tick lands on each beat. Scroll to the last line. | the decision card | Remotion | Wood click per tick. |
| inline | 15 (1008-1080) | Split: a document comment on the left, a chat on the right. Someone asks again. Cairn answers in both. | Should we bring back annual? / Answers where you're arguing. | Remotion | Two pops. |
| person | 16 (1080-1152) | One person, new to the team, in front of a blaze stone as big as a wall. | Day one. / Already knows why. | Photo + Remotion | The lift in the music, a tap per line. |
| trail | 17 to 18 (1152-1296) | The fog again, but now there is a trail through it: a cairn on every beat, each with a decision pinned to it. The camera comes to rest in front of the last one, exactly where the flat mark stands in the next shot. | four decisions and their dates / Nobody gets lost twice. | Blender + pinned overlays | A stone passing close on each beat, then the music drops away. |
| settled | 19 (1296-1368) | The flat mark. A small fourth stone hops on top, the stack wobbles, thinks about it, holds. | Room for one more. | Remotion | Wobble clicks, then one clean lock. |
| sign | 20 to 21 (1368-1512) | The lower stones drop out of frame. "carn" rises with a gap where the i is, then its stem; the blaze stone glides over and lands as its dot. Contour rings open once. Hold. | cairn / Decided once. Kept for good. / cairn.example | Remotion | Music stops on the dot. One piano chord, one stone. |

## Sound

100 BPM, D minor leaning to F major: felted upright piano, warm electric piano, round bass, a dry kick, rim and shaker, all
from CC0 recordings. Foley is stone, paper, paint and wood, dry and close. One sound per visual moment.

- B1 to B2: no music, only stones. A low pad swells under B2.
- B3 to B5: the drop. Kick, bass, rim on 2 and 4, shaker, piano ostinato.
- B6 to B7: the same groove with the bass thinned, so the typing reads.
- B8 to B9: half time. Electric piano chords, no shaker.
- B10: full groove.
- B11: silence for two beats, then a riser into the next bar.
- B12 to B15: full groove plus the melody.
- B16 to B17: a lift: open chords, the marimba doubles the melody, air moving past on every beat of B17.
- B18: the camera stops and so does the music. One low held chord, far away, and four stones for the line. This is the film's long breath.
- B19: bass and one piano line, playful.
- B20 to B21: stops dead on the dot (frame 1412). One chord rings to the end.

-14 LUFS, true peak at or under -1 dBTP.
