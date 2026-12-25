---
name: review-launch-film
description: Critique a launch film like a blunt senior editor, with proof for every claim, and turn it into a fix list. Use when a film in this repo has a new render, or when someone hands over any launch video and asks what is wrong with it, why it feels cheap, whether it is ready or how it compares with others. Don't use for reviewing code or websites.
---

# Review the film

The standard is [the level](../../../docs/level.md). Come to it fresh. If you built it, start a new agent with the reviewer brief in [docs/briefs.md](../../../docs/briefs.md) and give it no opinions. If you cannot start one, [review it yourself](../make-launch-film/SKILL.md#when-you-work-alone).

## 1. Measure

```sh
npm run frames -- <film>            # every frame on sheets: open them all
npm run check -- <film> --picture   # the source: beats, missing things, sync, words cut off or covered
npm run audit -- <film>             # the video: type too small, too brief, too thick or never still, plain boxes, glitches, strobing, contrast, loudness
npm run bar -- <film>               # pace, colour and sound, in numbers; below the bar is not finished
npm run smooth -- <film>            # every frame that jumps, every stretch that stands still
npm run arc -- <film>               # the sound over time
npm run motion -- <film>            # movement as stills: paths, speed, overshoot
```

Audit also takes any video file, so it works on a film from outside this repo.

## 2. Watch

`npm run review -- <film>` has a model watch and listen against the study and `brief.md`. Use the engine that did NOT write the study. If you are Astra or Gemini with the film attached,
watch it yourself three times: once muted, once with your attention only on the sound, once for the cuts.

## 3. Ask these, in this order

1. **Muted, first five seconds:** what is the product and who is it for? If you cannot say, nothing else matters yet.
2. Say the film's idea in one sentence. Is it about this product, or could a rival use it? Cover the name and put the film beside the sites of this company and two rivals:
   whose is it, and which frames told you?
3. Which single picture would you send to a friend? If there is none, the film is competent and will be forgotten.
4. Where does it rest? Where does it get loud? Does the bass leave before the biggest change and come back on it?
5. Where did you feel the film waiting, and where could you not read in time? Which sentence never stood still?
6. Stop it at five rests. In each: what leads, is there clear ground round it, do things line up? Are the five built differently? **Name every thing in the picture without saying box, card, bar, line, circle or
   dot.** What you cannot name is a shape standing where the product belongs. What you can name but cannot find in the product was invented. More than two such places and the film needs its [brand kit](../../../docs/brand.md), not polish.
7. Go place by place: what is new in each? Which section could advertise a different product? That one goes first.
8. What looks like a template, like generated work, or like one particular reference?
9. Where does a sound come early, late, twice, or not at all? Is there music under the first seconds, and does any line
   tick on every word?
10. Which cuts jump? On a strip of 5 frames each side, name what carries across each cut (a position, a shape, a word,
   the speed of a move). A cut that carries nothing, or opens on empty ground, needs a join.
11. Does any word fall, drop or bounce into place? Does a picture knock or scale up when it is swapped, or does a finished flat piece only slide about? Does anything pass over a line while it is being read? Look at the frames where the biggest thing is largest.
12. Is it clean? Take out each photograph and each render in your mind: which would nobody miss? Those go. Does something pretend to be a material? Cover the words: is there still a subject? Does each thing look like
    what it stands for, and can you read it before it leaves?
13. What lies on top of the picture and not in it? Try each word, each screen, the mark and each cut-out against [the test](../../../docs/native.md). Is there one filter over everything?
14. Which sound is a hard literal knock? Would the music alone carry that landing better?
15. Does any number, name, date or claim contradict `brief.md`, or change between two shots?

## 4. Prove, then fix

Turn each claim into a frame (`npm run stills -- <film> 372`) or a measurement before acting. Reviewers, human and model, get details wrong even when their feeling is right.
Write down what you accepted and what you refused. Fix the idea before the shots, the shots before the polish, the picture before the sound.

Stop when the owner says it is finished, or a fresh round finds nothing that survives checking. Never chase a score. More in
[docs/08-review-loop.md](../../../docs/08-review-loop.md).
