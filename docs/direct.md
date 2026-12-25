# Direct: from what the user gave to one picked idea

> For looking things up. Much of it records what 39 films by other people did. Films here are held to [the level](level.md), which is faster and fuller than
> most of those. Where they disagree, the level, [chains](chains.md) and [worlds](worlds.md) win.

A model asked for a launch film writes the average launch film, and writes it well. Adding rules makes the average
tighter, not better: the kit's own rules once produced three full-screen number cards in a row. So the idea is not
asked for. It is dug out of the product, sketched as many pictures, and picked by a person, while the obvious film is
written down on purpose and struck.

**It feeds the exploration and does not replace it.** The ideas that survive here become the three directions in [`EXPLORE.md`](start.md#3-explore), and the person picks there.

`npm run direct -- <film>` shows where a film stands and the next step. Everything lives in `films/<film>/direction/`.

| Stage | File | Done when | Checked by |
| --- | --- | --- | --- |
| 1. Read | `read.md` | What the user gave is quoted and the dial is set | `npm run direct` |
| 2. Dig | `material.md` | 20 or more facts, each with a source, no hype words | `npm run direct`, `npm run sketch` |
| 3. The obvious film | `average.md` | A different model listed the film nine of ten studios would make | `npm run direct -- <film> --average` |
| 4. Devices | `devices.md` | 24 or more "X is also Y" ideas, each citing a fact a named rival cannot claim | `npm run sketch` |
| 5. Sketch | `sketch/*.tsx` | One still per living device, on one contact sheet | `npm run sketch` |
| 6. Pick | `prefs.jsonl` | A person picked one to three stills | `npm run pick` |
| 7. Score | `score.md` | The fixed region, the thread, the second reading and the pace are written | `npm run audit` |

Then the plan ([03-treatment.md](03-treatment.md)) and the build, as before. After the first full cut, watch the
whole film once and make one revision before any polish: films get better after they are seen whole.

## 1. Read: abstract or direct is a dial, not a fork

Quote what the user gave, in their words. Then set the dial: the share of the film where the product does a real task
on screen.

- A capture, a URL, a demo, a feature list: the dial is high (0.6 to 1). The fixed thing is the product's real output.
- A name, a mark, a mood, a teaser: the dial is low (0 to 0.3). The fixed thing is the mark.
- Neither: ask one question, "feel the brand, or see it work?", and go on with what does not depend on it.

Both kinds of film come from the same stages. Only what stays fixed changes.

## 2. Dig

Write facts, not feelings. Every line has a source: a URL, a file in the repo, a capture, or what the owner said. A
fact nobody can check is not material. Hype words fail the check: write what it does, a number or a quote instead.

Dig in this order, and keep going past the obvious:

- The name, taken literally, in every language and tense it has.
- The mark, turned, cropped, mirrored, set inside a sentence.
- Real strings from the interface: empty states, errors, loading lines, button labels.
- Numbers the product produces, with their units.
- History: what came before it, what failed, what year it answers.
- One true thing about the person who uses it: what they fear or want on the day they need it.
- For each strong fact, the named rival it is false for (`rival:`). These facts are where devices come from.

For a closed or unreleased product, ask the owner three questions rather than invent a fact.

## 3. The obvious film

`npm run direct -- <film> --average` has a different model write the safe film for this product, one list item per
shot or move. With no engine it writes a prompt to hand a fresh agent. Every item on that list, and every device in
`memory/devices.log` (the ideas earlier films already used), is now struck: a device that matches one is crossed out on
the sheet automatically.

## 4. Devices

Write at least 24, using [moves.md](moves.md) as ways to dig, not as pictures to copy. Each is one sentence, "X is also
Y" or "the one thing that never changes is Z", and cites the facts it rests on. A device fails when:

- none of its facts names a rival it is false for (a rival could make this film too);
- once the brand name is taken out, it shares no words with the facts it cites (the idea is the name and nothing else);
- it is one of the first three written (everyone thinks of those);
- it matches the obvious film or a device used before.

Before anyone draws, cut the ideas that cannot become a good picture: they need a picture nobody has, only exist between two
frames, or repeat a better one. Add `| cut: <reason>` to the idea's line. It stays on the sheet as struck, so the person
picking can overrule you.

When you can, split the work: three agents, each with a different forced constraint (only the mark; only interface
strings; only history), write eight devices each without seeing the others.

## 5. Sketch

One still per living device, 1920 x 1080, in `films/<film>/direction/sketch/`. A sketch is a frame from the film, not
a diagram of it: the real part of the product, real type, the real colour. `npm run sketch -- <film>`
renders them all, strikes the dead ones and makes `out/<film>/sketch/contact.html`. Judge pictures, not prose: a
well-written idea that makes a dull still is a dull film.

## 6. Pick

A person picks one to three from the sheet: `npm run pick -- <film> D7`. The pick and the rejections are written to
`prefs.jsonl`, and the picked device goes into `memory/devices.log`, so no later film repeats it. Never pick for the
owner when the owner is there.

## 7. Score

Write what the picked device fixes before any timeline exists:

- `invariant`: the region of the frame that holds through every cut (the mark, the product's output). The audit
  measures it: a film whose fixed region holds may flip its ground at every cut; one whose region breaks fails. Draw
  the box tight around the fixed thing itself, not the area near it. Measured on a nine-second film that cuts 27 times:
  a box just around its centred mark held at all 27 cuts; a box four times larger, taking in the changing ground,
  held at 8. A film with three number cards in a row held at 1 of its 9 cuts.
- `thread`: the one object that travels the whole film.
- `second reading`: where the device turns (0.6 to 0.7 of the runtime is usual), before the name arrives.
- `cuts per quarter`: the pace, usually fast first and slowing to the end.
