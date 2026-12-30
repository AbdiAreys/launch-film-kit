---
name: review-launch-film
description: Critique a launch film like a blunt senior editor, every frame of it and its sound slowed down, with proof for every claim, and turn it into a fix list. Use when a film in this repo has a new render, or when someone hands over any launch video and asks what is wrong with it, why it feels cheap, whether it is ready or how it compares with others. Don't use for reviewing code or websites.
---

# Review the film

A film is held to [the standard](../../../docs/standard.md): ten things, each `great`, `good` or `not yet`. Whoever made the film never grades it.

## A film in this repo

```sh
npm run qa -- <film> --early    # a first proof or a rough cut: only the grades
npm run qa -- <film>            # a whole round, before you show it to anybody
npm run qa -- <film> --status   # what is left to do
```

It prints one line for each reviewer. Start a new agent of your own kind for each, all at once, and give it that line and nothing else: not what the film is, not what changed, not what worries you.
Run the command again when they are done. [The round](../../../docs/08-review-loop.md) explains every step, the rules for looking and listening, and what each verdict asks of you.

Then work on it in this order:

1. **What the graders both call `not yet`.** It is usually one idea that is missing, not ten details. Fix the idea before the shots, the shots before the polish, the picture before the sound.
2. **What to make bigger.** Take the best thing in the film further than feels sensible, and look at it.
3. **What is broken.** All of it, however small.

When a finding is wrong, refuse it and say why. When three cuts in a row are no better than the best one, stop polishing and [play](../../../docs/pictures/README.md#play-first).

## A film from somewhere else

`npm run audit -- <file>` measures any video. For the rest, be the reviewer yourself, by the [same rules](../../../docs/08-review-loop.md#the-rules-for-looking-and-listening): see it once as a stranger, then every
frame, then the sound at half speed, then the ten lines of the standard. Also ask:

1. Muted, after five seconds: what is it, and who is it for? If you cannot say, nothing else matters yet.
2. Which single picture would you send to a friend?
3. Where did you wait? Where could you not read in time?
4. Which section could advertise a different product? That one goes first.
5. What looks like a template, like generated work, or like one particular film?
6. On five frames each side of every change: what carries across it? A change that carries nothing needs a join.

Prove each claim with a frame or a measurement before you say it. Reviewers, human and model, get details wrong even when their feeling is right.

## Measures

`npm run check`, `audit`, `bar`, `smooth`, `arc` and `motion` find what can be counted: type too small, a frame that jumps, a dead stretch, a film too grey or too still. They find defects and never say that
a film is good. A round runs three of them for you, and the film is not ready while one of them fails.
