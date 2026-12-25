# Review rounds and owner changes

The first film got good in rounds, not in the first build. Round 1 scored 6 out of 10 with a fresh reviewer, rounds 2 to
4 found real defects, and the owner accepted round 5. Each round has four steps. Every skipped step let a defect reach
the owner.

## What you need before starting

- A render of the film: `npm run render -- <id>`, or `npm run demo -- <id>` for a first look.
- `brief.md`, and `reference-analysis.md` if there are reference films. Without them the standard is [the level](level.md).
- A model that can watch for step 3 (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or files you attach by hand), or an owner who will listen.

## Steps

### 1. Self-check, before anyone else sees it

```bash
npm run check -- <id> --picture                  # rules, assets, sync, flat or half-loaded frames
npm run audit -- <id>                            # what a viewer trips over: small or brief type, glitches, strobing, loudness
npm run bar -- <id>                              # picture and sound against the studied films; below the bar is not finished
npm run arc -- <id>                              # the sound over time: where it is flat, missing or cut off
npm run motion -- <id>                           # movement as stills: paths, speed, overshoot
npm run stills -- <id> every:15 --sheet 8        # a frame every half second, as one sheet
npm run stills -- <id> title:0,15,30 --scale 1   # full size around the cuts you doubt, by shot name
```

Look at every frame you pull. Check for:

- Text clipped, squeezed or overlapping.
- A placeholder still showing, or a frame whose fill did not load.
- A cut-out with a halo, and a brand mark in a photo.
- A wrong digit or claim against `brief.md`.
- A clock or counter that jumps (one reviewer found 07:59 followed by 07:09).
- The last frame not what the ending promises.
- Colour not tagged BT.709. `ffprobe -show_streams` must show `color_primaries=bt709`. Untagged output reads as BT.601.

Then watch a 540p copy at phone size, start to end. Watch the first five seconds again with the sound off. If a stranger could not say what the product does, fix that before anything else.

#### Every single frame

```bash
npm run demo -- <id>
npm run frames -- <id>     # every frame, thirty on a sheet, and films/<id>/frames.md to fill in
```

**Nobody sees a film before you have looked at every frame of it.** A sheet every half second misses what people notice: a word that sits across an edge for four frames, a face half shut, a picture that jumps by a hand's width, a screen that is empty for a moment. Open each
sheet at full size, one at a time, go through it frame by frame, and write in its row what is on it and what is wrong. For each second ask:

1. **Does it flow?** Follow one thing from frame to frame. Does it jump, stop dead, turn back, or arrive before it left? Does the last frame of this sheet lead into the first of the next?
2. **Does anything lie on top?** A word, a screen or a cut-out that does not share the light, the grain and the angle of its place ([native](native.md)).
3. **Is every in-between a picture?** The middle of a move is seen as well: an eye half closed, a page half turned, a letter half risen. If it is ugly at rest, it is ugly at speed.
4. **Would you keep this frame?** Colour, light, what leads, what answers it, where it is empty ([balance](balance.md)).
5. **Is anything generic?** A card, a glow, a slide, a move you have seen in every template.

Fix, render, run it again: only the rows whose frames changed are empty. `check` says which are left, and `master` stops until none is.

#### A jump that is meant

A word that grows out of one letter looks like a cut to `smooth` and like an unreadable line to `audit`. When you have looked at it and it is
right, say so in the film's `timing.ts`, in film frames, with the reason:

```ts
export const TIMING: Timing = {grid: G, shots, declared: [{from: 96, to: 108, why: 'the name grows out of its first letter'}]};
```

Both reports still print it, marked `declared:` with your reason, and a reviewer can disagree. It covers jumps and reading time only, never a
picture that stands still. All of them together may cover 15% of the film. Above that `npm run check` fails and none of them count.

### 2. A fresh reviewer: a new agent every round

Working alone? [Do it yourself](../.agents/skills/make-launch-film/SKILL.md#when-you-work-alone), and say so.

Start a new agent with the reviewer brief in `briefs.md`. Give it the film, the references or their contact sheets,
`reference-analysis.md` and [the level](level.md). Never give it your opinion, an earlier review, or a
score. A reviewer that has seen the film goes easy on it.

The brief asks questions that force evidence. The skill
[review-launch-film](../.agents/skills/review-launch-film/SKILL.md) has the longer list, in the order to ask them.

Fresh reviewers on the first film caught sound 7 to 41 frames off, a cropped vertical card, missing colour tags, a clock
reading wrong, a crest on a garment, and a fade that ended on grey.

### 3. A model that watches and listens

`npm run review -- <id>` has Gemini or GPT-6.3 Astra watch and listen to the render the way the study watched the references. Use the one that did not write the study. It acts as
a blunt editor and music supervisor, with `reference-analysis.md` as the standard and `brief.md` as the intent, and
writes `out/<id>/review/round-N.md`. It links every time it names to a contact sheet and the nearest cut's frame sheet.

- Run one at a time. Two in parallel hung for over 40 minutes, and solo runs took 2.5 to 4 minutes.
- Its first test is to prove it can hear: its tempo and first drop must match `analyze.py`. If not, it is guessing.
- It names real things (an instrument, a late swoosh, a loud click) and it also invents things. Treat every line as a
  claim.

**A second eye while you make it.** Any model that can watch and hear, from another maker than you, is a good adviser for picture and sound. Write down first what the film is meant to do and what each part is for, then ask where it falls short of **that**, never "is this good?". Send it your own film only: a film you studied
belongs to somebody else, so describe it in your words. Its answer is an opinion to check, like every other.

### 4. Verify, fix, re-render, send

**Verify each claim before acting on it.** Reviewers were wrong on details often enough that an unchecked fix list
wastes a round.

1. Turn the time into a frame: seconds x 30. "0:12.4" is frame 372.
2. Render that frame and its neighbours: `npm run stills -- <id> 371,372,373 --scale 1`. Or look at them in the
   movie: `npm run inspect -- zoom out/<id>/demo.mp4 --start 12.3 --end 12.6 --fps 30`.
3. Look. Is the thing the reviewer described there? If it is a fact, the frame settles it.
4. For a number (tempo, loudness, a cue's offset), measure it: `analyze.py`, `ffmpeg ... ebur128`, `cues-placed.json`.
5. For taste, there is no test. Record it as an opinion, and let the owner decide.
6. Write down what you accepted and what you rejected, with the reason. Do not carry the list into the next reviewer's
   brief.

Then fix. Fix the plan first if the claim is about the plan, and the code if it is about the build. Re-render. If
picture timing moved, redo events and sound (`07-sound.md`). Run the self-check again.

**Send the owner:** the phone preview (under 30 MB), a keyframe sheet, and a short list of what changed and what is
still open. No scores unless they ask.

## What they said, and what they meant

`npm run round -- <id> --words "..."` keeps the version they saw and writes their words down, a line for each point. Before you change anything, find what is behind each line. A remark names the place where somebody noticed, and the cause is usually everywhere.

| They say | It is nearly always | Fix |
| --- | --- | --- |
| "It looks slapped on", "like a cutout" | It has no light, no place to stand and no camera in common with the picture | Everywhere, not in that shot: [native](native.md). Build it from what is in the scene |
| "Generic", "I have seen this" | You took the first idea, or the first move | Go back to [the average](taste.md) and leave it. A new finish does not help |
| "It jumps", "significant cuts" | The next place was not there before the join, or the eye had to look for it | One place, one camera. Start the next thing while the last still moves, where the eye already is |
| "It is static", "pieces sliding about" | Things are carried across, and nothing happens inside them or because of them | One thing causes the next. What stands still is alive inside |
| "The words are too much" | Size, weight and number, all three | Smaller, medium, fewer, and standing on something |
| "Too practical", "too literal" | You showed the task and not what it is like to be free of it | One impossible thing, plainly shown, with the product doing its ordinary job |
| "Make it better", "100 times" | The idea is right and nothing in it surprises | Keep the idea. Change its scale, its material and its hardest move |
| "I love this part" | The only thing you may not touch | Say what makes it work, and give the rest of the film the same |

Answer every point in `rounds.md`, also those you did not follow, with the reason. A point that comes back a second time was not understood the first time: say what you now think it means, and show two versions.

**A round changes the film, it does not patch it.** Look at the whole after every fix (`npm run round -- <id>`: what was approved, the last version, this one). If a row is worse than the one above it, the round is not over.

## When to stop

Scores find defects. They do not decide the film. The owner accepted round 5 while the model still scored it 6.0 and its
sound 5.5. Stop when one of these is true:

- The owner says it is the finished film.
- A fresh round yields no must-fix that survives verification, and `npm run check` is clean.

Do not stop because a score reached a number, and do not chase one. When the owner says something feels off ("the
transitions look wrong", "the name looks out of place"), that is the bar. Ask for a reference if the fix is a matter of
taste.

## Owner changes after acceptance

- **Demo before spending.** For any change that needs a re-render longer than about 15 minutes, render only the changed
  seconds at 720p (`npm run demo -- <id> --from <shot> --to <shot>`), send them, and wait for a yes. Match the demo spec
  the owner asks for, including frame rate.
- **Keep the mix.** Design the change onto the existing cue frames: the same number of letters, flaps and taps on the
  same frames. Then the sound needs no new revision.
- **Cut, do not append.** When the owner cuts shots, rebuild the music to the new bar count (`07-sound.md`). Expect cuts
  near the end.
- **Logo and wordmark.** Ask for a reference before designing ([lessons](lessons.md#direction)).
- **A screen the owner does not understand gets replaced** with something that shows the product's value plainly. Do not
  defend it.

## When the owner is away

- Keep working the round and queue the results.
- Send one message if you are blocked, naming the one decision you need. Repeated "waiting" messages confuse more than
  they help.
- Hold anything that spends beyond the approved budgets or is hard to undo.
