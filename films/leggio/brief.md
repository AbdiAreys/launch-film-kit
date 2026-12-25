# Leggio: the brief

An example for the shelf, made for an invented product. Nobody was asked how it should feel and nobody picked it from pictures, so the questions of [the start](../../docs/start.md) are left out here and not filled in. A film for a real product begins there.

**Energy:** lively
**Look:** tech
**Voice-over:** no
**Music:** acoustic
**Brand colours:** paper white #FFFFFF and its ink #141B2D; one red pencil #E2231A, only ever the cut; the maple of a stage floor #EDB25E
**Brand typeface:** none yet
**Type range:** one face at one weight, 530. Size and ink say the rest: what the film says, what a part is called, which bar this is. The conductor writes one word by hand
**Brand kit:** a strip of paper with a stave on it, the red pencil, the fold, the open sheet on its stand
**Key picture:** an empty stage from straight above, an open sheet on every stand, and the red pencil put down. The orchestra runs out of the frame on the right; the floor on the left has the words
**Only ours:** a cut that is folded out of the paper, in every part at once
**Code on screen:** no

## The product

Leggio (Italian for a music stand) keeps the parts of an orchestra the same. Whoever looks after them changes one, and every stand has the change.

Who needs it, and when: an orchestra librarian, at 18:52, with a concert at 19:30 and a conductor who has just cut eight bars. The fear in that trade is one player who goes on into bar 48 while everybody else is in bar 56.

## Before and after

Before: a red line through eight bars of one part, and 35 players who have not seen it. After: 29 sheets on 29 stands, and the red pencil lying still.

## The numbers

They are counted from `music/parts.ts`, and they are right. 13 wind, brass and timpani players with a stand each. Violins 10 and 8, violas 6, cellos 6, basses 2: 32 players, two to a stand, 16 stands. That is 45 players, 29 stands and 18 parts. The ten first violins have the change first, so 35 do not know yet. Bars 48 to 55 are eight bars, and 47 then runs into 56.

The music is real too: every part is written out for its instrument. Clarinets read a tone up and horns a fifth up, violas have their own clef, and the cut goes from D7 to G, which is why somebody would make it. `sound/score.json` plays the first violins' notes.

## What the film shows

1. A red pencil going through eight bars, and "sorry!" over them
2. The paper that folds like a fan until 47 meets 56
3. The parts pushed down to make room for a sentence
4. The same pencil line and the same fold in part after part, nearest first
5. The parts sliding from the order they were opened in to the order of a score, tied together by their bar lines
6. Each strip leaving for the stands of the people who play it
7. An empty stage from above
8. 29 pages, turned at once
9. The last two bars, inked as they are heard

## The interface is the paper

There is no window, no bar at the top and no panel. A part in the app is a strip of the sheet it stands for, so its colour is paper, its corners are cut square, its lines are staves and its light is the stage's. That is why it can be written on, folded, pushed aside, tied to its neighbours and carried off. `ui/Row.tsx` draws the strip once, and it is the same drawing in the list, in the air and on the stand.

## The chain

A pencil line becomes a fold, the fold becomes everybody's fold, the parts become a score, the score becomes the sheets on a stage, and one of those sheets is the last card: the name stands on the stave, as tall as the stave, and the dot of its i is the last note.

## The joins

One place and one camera. Nothing is cut.

| Into | Stays | Its job, before and after | Why only this product | Card |
| --- | --- | --- | --- | --- |
| one | the struck bars | they were crossed out, and now they are folded away | the cut is made in the part itself, not written beside it | |
| all | the pencil line | it was the conductor's in one part, and now it runs through the other seventeen | one change goes to every part | |
| score | the first violins' strip | it was the one that was changed, and now it leads the others to their places | the parts belong to one score, and the app knows its order | |
| stage | the strips | they were the rows of a score, and now they are the sheets that people read from | what is in the app is what is on the stand | |
| turn | the sheets | they lay still, and now they are turned together | everybody has the same bars, so everybody turns on the same beat | |
| name | the first violins' first sheet | it was one of 29, and now it is the frame | the last page of the piece is the last thing we see | |

## Never

A music app's clichés (a waveform, a play button, notes floating about), a window on a coloured ground, ticks, people drawn, instruments drawn. Red for anything but the cut.
