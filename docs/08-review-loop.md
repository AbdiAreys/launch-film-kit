# Review rounds and owner changes

**Whoever made the film never grades it.** You know what every second was meant to be, so you see that instead of what is there. `npm run qa` hands the film to new agents of your own kind,
tests whether they can be believed, grades it against [the standard](standard.md), and keeps the list of what is wrong until somebody else says it is gone. You make the next cut
from that. Then you ask again.

Read [the standard](standard.md) before the first round. Two things have to be great, not everything. So a round is not only a list of faults: it also says what to protect and what to make far bigger.

**A world film, a screen film or an act film** has shown its twelve stills and been through its [three rounds](../.agents/skills/make-launch-film/SKILL.md#8-three-rounds) before it comes here, and begins with step 1 below. **For a film made of pictures** the first round is a small one, `--early`, and it grades [the proof](pictures/taste.md#5-eight-seconds-from-that-frame). Until two reviewers find something great in it, and neither its look, its motion nor its flow is `not yet`, no longer film is rendered. Before it starts it asks what you [looked at](pictures/README.md#nothing-comes-from-your-head): a film that nobody looked anything up for is not graded.

## What you need before starting

- A render of the film: `npm run demo -- <id>` for a first look, or `npm run render -- <id>`.
- A way to start a new agent: a subagent, or another session. No key, no second product and no other model is needed.

## A round

### 1. Self-check, before anyone else sees it

```bash
npm run check -- <id> --picture                  # rules, assets, sync, flat or half-loaded frames
npm run audit -- <id>                            # what a viewer trips over: small or brief type, glitches, strobing, loudness
npm run bar -- <id>                              # picture and sound against the studied films; only what is broken: it says nothing about the design
npm run arc -- <id>                              # the sound over time: where it is flat, missing or cut off
npm run listen -- <id>                           # what it sounds like, in words, beside professional launch films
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

Then watch a 540p copy at phone size, start to end. Watch the first five seconds again with the sound off. Then go through your own [table of lines](pictures/explain.md#2-every-line-is-done-while-it-is-said) with the film beside it: does the picture
do what each line says? If not, fix that before anything else. No round will save a film that is only explained by its words.

#### A jump that is meant

A word that grows out of one letter looks like a cut to `smooth` and like an unreadable line to `audit`. When you have looked at it and it is
right, say so in the film's `timing.ts`, in film frames, with the reason:

```ts
export const TIMING: Timing = {grid: G, shots, declared: [{from: 96, to: 108, why: 'the name grows out of its first letter'}]};
```

Both reports still print it, marked `declared:` with your reason, and a reviewer can disagree. It covers jumps and reading time only, never a
picture that stands still. All of them together may cover 15% of the film. Above that `npm run check` fails and none of them count.

### 2. Ask somebody who knows nothing

```bash
npm run qa -- <id> --early       # a first proof or a rough cut: only the design and the grades. Is the idea worth building?
npm run qa -- <id>               # a whole round
```

The command makes a folder for each reviewer and prints one line to give it. Start a new agent for each line, all at the same time, give it that line **and not a word more**, and run the
command again when they have written their answers. It then asks for one more, who checks what the others claim. An agent that has read this conversation is not a new one, and neither are you. Many apps give every new agent the project's
notes and memory. If yours has a kind that starts without them (in Claude Code, `Explore`), use that one. It may not be allowed to write files: then you save its last message as `reply.md`, word for word.

| Who | What they do | How we know they can be believed |
| --- | --- | --- |
| **One for every 24 seconds of picture** | Opens every single frame, in order, 30 to a sheet, and writes down what is damaged | Every sheet has a code on it, so we know it was opened. Two faults are planted in their copy: a picture that stops, a stray frame. Miss both, and nothing they say counts |
| **One for the sound** | Takes all of it apart, slowed down: half-speed sound for those who hear, and two seconds to a sheet for those who do not, with every hit listed beside the picture | The same: codes, a hole and a buzz planted in it |
| **Two for the grades** | List every line of the film with what they *saw* do it, and every stretch without the product. Then grade this film and another one, called A and B, on the ten lines of [the standard](standard.md) | The letters are the other way round for the second one. Only what both of them see counts, except for `idea`, `product`, `flow` and `look`, where one `not yet` is enough to hold a film. When fewer than six in ten lines are done, or the product is gone for more than six seconds, `product` is "not yet" and the other film is the better one, whatever they thought. What they *like* is weak evidence: they preferred the film our owner turned down |
| **Two for the design** | Get twelve still frames of this film and twelve of [Moons](media/moons.jpg), without names, movement or sound. For each frame they say how it is laid out, what fills it, and which marks of [the average](pictures/taste.md#first-leave-the-average) it carries. Then which design they would pay for, and what the weaker one lacks | A code on each sheet, and the letters are the other way round for the second one. The look is `not yet` when both say that most would have made it like this, when both put it a class below, or when more than seven of the twelve frames carry a mark for both. We tried it on films an owner had judged: the two they like passed, and the one they called sloppy did not, in its first cut and in its fourth, which the old round had let through |
| **A checker** | Gets each claim beside the frames it is about, without who said it | Some of the claims are ours, and false. Say yes to one, and nothing it says counts |

A round on a 47-second film took eight minutes and about 1.4 million tokens here, most of it pictures; `--early` takes a third of that. So look for yourself first.

None of them gets the brief, the round's number, an earlier review or a word about what changed. They write down whatever they were told, and the verdict prints it. The film beside yours is the
kit's example until a cut of yours has held its own beside it, and then your best cut so far.

#### The rules for looking and listening

They hold for the reviewers, and for you when you check your own work.

1. **Every frame, in order.** Not one in ten. A stray frame lasts a thirtieth of a second, and people see it.
2. **Each frame against the one before.** A fault is a difference: something stopped, skipped, came or went with nothing carrying it.
3. **What it does to you first,** once from start to end. Then how it is made.
4. **Slow the sound to half,** the same pitch, and hear every hit by itself. Then at full speed, with the picture.
5. **Two seconds at a time.** What starts, what stops, what does the picture do then?
6. **Early is worse than late.** A sound up to a frame late is on time.
7. **No claim without its second,** and nobody describes a sound they did not hear or measure.
8. **Say what is there,** never what was probably meant.

If you have another model that watches and hears (`GEMINI_API_KEY`, `OPENAI_API_KEY` or the `agy` program), `--engine` asks it in place of new agents. It is a good second opinion on sound. It is not needed.

Working where no new agent can be started? [Do it yourself](pictures/README.md#when-you-work-alone), and say so. It does not count as a round.

### 3. Work through the list

`films/<id>/qa.json` keeps every finding with its number. `npm run qa -- <id> --status` shows the list, worst first. For each one, look at its second before you touch
anything (`npm run stills -- <id> 371,372,373 --scale 1`; seconds x 30 is the frame), then do one of two things:

```bash
npm run qa -- <id> --fixed 3,5 "the arm no longer jumps, it swings through"   # add --at 12.4 when the cut moved it
npm run qa -- <id> --refuse 4 "the cut to black is the hush the brief asks for"
```

- **What is broken gets mended, all of it. What holds the film back is a direction.** The reviewer says where the film would have to go. How is yours, and the best answer is often one it did not think of.
- **Protect what they would not touch, and make the best thing bigger.** Both graders name them. A next cut that only has fewer faults is not a better film.
- **You cannot close a finding.** `--fixed` only says that you think so. In the next round a checker who has never heard of it looks for it. Still there: it is open again.
- **You can disagree,** with a reason. If the next reviewers see the same thing without knowing about you, it goes to the owner.
- **Fix the cause.** Three findings about one shot are usually one wrong idea. Fix the idea before the shots, the shots before the polish, the picture before the sound.
  A shot that comes back a third time is replaced.
- **Do not make the film for the reviewer.** When it is right and the film would be worse for it, refuse, and say why.

If picture timing moved, redo events and sound ([sound](07-sound.md)). Run the self-check again, render, and ask again.

### 4. What the verdict means

| It says | Do this |
| --- | --- |
| `GO AGAIN` | Work through the list, render, run it again |
| `REVIEW IS OLD` | The film changed since. A verdict belongs to one file |
| `REVIEW DOES NOT COUNT` | A reviewer missed the faults we planted, or did not open everything. `--new`, with new agents |
| `EARLY LOOK` | Only graded. Change the idea now if it has to change: it costs nothing yet |
| `START AGAIN` | An early look in which nobody called one thing great. Do not polish it. Take another idea |
| `STUCK` | Three cuts in a row, none better than the best one. More polish will not help. Go back to the best cut and [play](pictures/README.md#play-first), or ask the owner |
| `ASK THE OWNER` | You and the reviewers disagree. Show the owner that second and ask |
| `READY TO SHOW` | [Everything the standard asks for](standard.md#when-it-is-good-enough-to-show) is there. It is not a promise that the owner will like it |

It also says when the sound was read from pictures and not heard. Then a person listens to it before it goes anywhere.

`npm run review -- <id>` is something else: a long opinion against your reference films, for when you want ideas. It is one voice, untested. Treat every line as a claim.

## When to stop

`READY TO SHOW` is the earliest moment to call a film finished, and `npm run master` makes no master before it. A rough cut you show earlier goes out with its verdict beside it. **Only the owner says that it is good.** On our own films the
marks out of ten that models gave were far from the owner's, so there are none here, only `great`, `good` and `not yet`. What the owner says is kept word for word, above every review:

```bash
npm run qa -- <id> --owner "the first ten seconds are great, the grid is boring"
```

When they say that something feels off ("the transitions look wrong", "the name looks out of place"), that is the bar. Ask for a reference if the fix is a matter of
taste. **Send them** the phone preview (under 30 MB), a keyframe sheet, and a short list of what changed and what is still open.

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
