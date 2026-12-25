# The start: ask, gather, explore, pick

A film goes wrong in its first ten minutes, when an agent decides alone what it should feel like. So nothing is designed until a person has answered and has picked a direction **from pictures**. The tools hold you to it:
`npm run new` refuses to make the film, and `demo`, `render`, `master` and `check` stop, until all four steps are there.

| | Do | Done when |
| --- | --- | --- |
| 1. Ask | `npm run ask -- <film> --name "Product"` | Every line under "The answers" in `brief.md` is in their words |
| 2. Gather | [The brand kit](brand.md), in `films/<film>/kit/` | Nothing in `KIT.md` is empty |
| 3. Explore | `films/<film>/explore/EXPLORE.md` and its boards, then `npm run explore -- <film>` | Three directions, three boards each, and you have looked at all nine |
| 4. Pick | Show `out/<film>/explore/page.html`, then `npm run explore -- <film> --pick B --words "what they said"` | They chose |

Then `npm run new -- <film>` starts the film **as the boards they approved**: [the slate](#5-the-slate).

## 1. Ask

- **Look first.** Read their site, their repository and what they gave you. Never ask what you can find out.
- **One message.** Send the questions the command prints, each with your own best guess beside it, so that a busy person can answer "yes, yes, no, louder". If your tools can show choices to click, use them for the direction, the
  voice and the format.
- **Direction comes first.** Surreal, practical, motion or tech: [what each one changes](directions.md). Never assume it from the product. A serious company may want a dream, and a strange one may want to be understood.
- **Their words, not yours.** "Make it feel like 3 am" is worth more than "dark, moody". Quote it in the brief.
- **Then wait.** While you wait you can gather the kit. You cannot start a shot.
- When an answer is missing or two of them disagree, ask once more about that one thing.

## 2. Gather

[The brand kit](brand.md) says how. It is also the part of the exploration that looks outwards: put three rivals side by side and write what they all do. That is the look you may not have. If you cannot open a site, write what you know of three real products of the same kind, and mark it as from memory.

## 3. Explore

**No references? That is normal.** [Taste](taste.md) is how to choose without them: look at the examples, write down the average film and leave it, then take one taste for each direction and go all the way.

**Three directions, as far apart as you can get them.** Two are inside what the person asked for. The third is the one they would not have thought of, and you must be able to say why it could be right. Three
colours of one idea are one direction, and the tool says so when two of them share a taste, an idea, a ground or a way of moving.

In `EXPLORE.md` each says, in a line:

| Line | What goes there |
| --- | --- |
| Leans | surreal, practical, motion or tech, one or two |
| Look | [tech](tech.md), [collage](collage.md) or colour ([worlds](worlds.md)) |
| Taste | One of [the tastes](taste.md#3-take-one-taste-and-go-all-the-way), a different one for each, or your own, on a page beside `EXPLORE.md` (`taste-<its name>.md`) |
| Idea | The film in one sentence, with this product in it |
| In use | [Where and when, what calls for it, what it does, what is different after](placement.md#before-the-first-drawing) |
| Ground | What everything stands on, and where in the product it comes from |
| Type | The face, its weight, its size, and what the words stand on in the picture |
| Colour | Each one with its job, and the one that is held back |
| Balance | In the key picture: [what is heavy and where, what answers it, where it is empty and what for](balance.md#before-you-draw-a-board-say-four-things) |
| Made of | Interface, letters, footage, paintings, light: and [where they come from](assets.md) |
| Moves by | The one way things become other things. Name the film you studied, or the [move](chains.md#ways-one-thing-becomes-another) it is |
| Sound | The instruments, the voice, the loudest moment |
| Only ours | Why a rival could not run it |
| Risk | How it fails. If nothing could go wrong, it is the average film |

**Then write its look as values.** Each board file exports `LOOK` (`src/engine/look.ts`): the grounds, what the product's parts are made of here, two inks, the colour that is held back, the line and its weight, the corner, further inks by their job, the letters
and their size. The three boards take everything from it. If the direction is picked, the whole film does.

**Then draw it.** Words cannot be picked from. Every direction gets three boards in `explore/boards/`, in final type and final materials, never a sketch with labels on it:

- `A-key`: the picture people would send to a friend, with the words standing in it.
- `A-use`: the product doing its job in this world. If it has a screen, that is properly designed, with real content.
- `A-move`: two to four seconds that move, with the hardest change in the direction. The still on the sheet is taken at 60% of it, so something has to be happening there. It is already going on its first frame and still going on its last: the tool measures how long it stands still and says so. A direction whose move does not work is not one.

**Boxes with text in them are not a board.** Each direction has its own file (`boards/A.tsx`, `B.tsx`, `C.tsx`), and starts from something that already looks like something: the code of its [taste](taste.md#3-take-one-taste-and-go-all-the-way), a [part](parts.md), a
drawn path, a photograph, footage. Before you write one, open the source of the two nearest [examples](examples.md) and see how much is in one frame. `npm run explore -- <film> --read` reads your code and names what makes a board look like nobody designed it: a font that was never loaded, a sheet of paper tilted two
degrees, small spaced capitals, a pill, a glow, a word that blinks into another word, a taste that is named and not used. Nothing is drawn until that list is empty.

**Start from a scene, not from an empty page.** `npm run explore -- <film> --start A=in-place,B=nap,C=relief` copies a finished scene of each taste: a key picture, the product at work, and a move, with real light and real parts. Then make it this product's: what stands there, what is on its screen, where the camera is, what causes
the move. Everything that belongs to somebody else is marked `PLACEHOLDER`, and nothing is drawn while a mark is left. If a scene fights your idea, keep its light and its material and throw the rest away. A direction with a taste of its own has no scene: build it from the source of the nearest [example](examples.md).

```tsx
import type {Board} from '../../../../src/engine/sketch';
import * as A from './A';
export default [{id: 'A-key', component: A.Key}, {id: 'A-use', component: A.Use}, {id: 'A-move', component: A.Move, frames: A.frames}] satisfies Board[];
```

Pictures, footage and fonts for the boards come from the same commands as for a film (`npm run photos`, `footage`, `fonts -- use`), and what is picked is already there when the film starts. Finish all three with the same care. A weak
board beside a strong one is a way of choosing for somebody.

**Before the tool draws**, `brief.md` (the answers and "What the film shows"), `KIT.md` and `EXPLORE.md` are complete: `npm run explore -- <film> --read` names what is missing. The idea cards (`npm run cards`) are a help and not a gate.

**Look at all nine before they do.** Would you be glad if they picked the worst one? If not, it is not ready.

**Look again after every fix, at the whole board.** A fix made in the code and never seen breaks what is beside it: a wider button runs off its card, a wider column lands on the next heading. The command names lines that collide, touch a side or are cut off. It does not see an empty half, or a word nobody can make out.

## 4. Pick

Send the page, and one line for each direction: what it is, and what could go wrong. Say which you would take and why. They may take the ground of one and the move of another: `--mix "the ground of A"`. If they like none, that
is an answer: `npm run round -- <film> --words "what they said"` keeps these boards and their words, then change them or draw others, and show the old and the new together. Go round until they say yes to a picture. Three more boards cost an hour. A film in the
wrong direction costs a day.

## 5. The slate

What they approved is not a picture to imitate. It is the first code of the film.

- `npm run new -- <film>` copies the picked boards to `films/<film>/slate/` and plays them in time, with a score: the move, the product at work, the one picture, the name. Watch it. It is plain, and it already looks like what they said yes to.
- **Take it apart, never start beside it.** Find what the three have in common: one ground, one light, one material. That becomes the place, with one camera, and the boards become moments in it. What the film still needs is marked `PLACEHOLDER`: the joins, one whole use of the product, the mark.
- **`LOOK` is the only source** of colours, letters, lines and corners. A shot that needs a value it does not have asks one question first: would this be on the approved board? If so, add it to `LOOK`. If not, leave it out.
- **The film may go further than the boards, and not somewhere else.** After every render `npm run round -- <film>` puts what was approved, the last version and this one on one picture. When a row could belong to another film, that row is wrong.
- If the film shows that the approved look cannot carry it, say so with a picture of both, and ask. Never change it quietly.

## When they told you to run without them

Only when they said so. Write `**Answered by:** assumed`, quote the words where they said it, fill in each answer as your guess, and still draw all three directions. Then `--pick B --alone --words "why"`. The check keeps
saying that nobody but an agent chose, and you send the page with the film, so that they can still change their mind.

## Common mistakes

- Asking twelve small questions one at a time. One message.
- Filling the answers in yourself because they seem obvious.
- Three boards that are the same film in three colours.
- Boards with grey boxes in them, and the promise that the film will look better.
- Starting shots "to save time" while the answer is on its way.
- Rebuilding the approved board from memory in new files, a little worse each time. Start from its code.
