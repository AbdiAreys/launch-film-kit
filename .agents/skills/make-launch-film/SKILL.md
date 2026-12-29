---
name: make-launch-film
description: Make a faceless launch film of 10 to 75 seconds for software (an app, an AI agent, a developer tool, a platform), from a pitch to a native 4K60 master with music and picture-synced sound. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for software, or wants an existing one re-cut. Don't use for physical products, talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

You are the director, and [the level is enterprise, always](../../../docs/standard.md#enterprise-level-always): a film that a company would pay a studio for. Nobody has to ask for it, and only the best of what you make goes on. First say what the product does, so plainly that it can be shown. Then find one chain of things, each turning into
the next, that shows it being done. Prove it moving in eight seconds. Then build it, look at it, and fix it until a stranger stops for it.

Deliver a 16:9 film cut on a beat grid, a 1080p copy under 30 MB, a keyframe sheet and a credits list, and a native
3840x2160 60 fps master at -14 LUFS when the owner asks for it.

## What to read, and when

Before the first frame, seven files: this one, [explain it first](../../../docs/explain.md), [where taste comes from](../../../docs/taste.md), [the level](../../../docs/level.md), [chains](../../../docs/chains.md), the page of your look
([kinetic](../../../docs/kinetic.md), where a new film starts, or [tech](../../../docs/tech.md)) and [parts](../../../docs/parts.md). The level says what a finished film does; [the standard](../../../docs/standard.md) is what it is graded on. Open the rest when you get there:

| Step | Open |
| --- | --- |
| 1. One page | [Intake](../../../docs/01-intake.md). [Brand](../../../docs/brand.md) if there is only a name and a mark. Skill `study-launch-films` for the owner's references |
| 2. Look, play, then chains | [Taste](../../../docs/taste.md), its first three steps. [Flashes](../../../docs/flashes.md), when a word of the film means something else too. [Play first](#play-first). Skill `pitch-launch-film`, when the ideas are all ordinary |
| 3. The proof | [Taste](../../../docs/taste.md), steps 4 and 5, and [where things stand](../../../docs/balance.md) for the frame. The page of your look again, [worlds](../../../docs/worlds.md) if there are photographed or 3D things, [motion](../../../docs/craft-motion.md) for the moves and the sizes of type, and, once the proof is good, [the plan](../../../docs/03-treatment.md) |
| 4. Building | [The product's screen in code](../../../docs/ui.md), [picture](../../../docs/04-picture-remotion.md), [photographs](../../../docs/06-photos.md), skill `set-film-type`, skill `score-launch-film`. [Blender](../../../docs/05-blender.md) only with rendered 3D |
| 5. Fresh eyes | [The standard](../../../docs/standard.md), skill `review-launch-film`, and [the rounds](../../../docs/08-review-loop.md) |
| 6. Delivery | [Delivery](../../../docs/09-master-deliver.md) |
| A move will not come | [Craft](../../../docs/craft.md) and its pages. [Cinetic](cinetic/GUIDE.md), another author's motion guide, bundled whole |
| Something went wrong | [Lessons](../../../docs/lessons.md): what went wrong on the films behind this kit |

Two films are the level. **`films/press` for how a film explains and moves:** [frame by frame](../../../films/press/README.md#frame-by-frame). It is what a new film is measured by, and its owner approved it. **`films/moons` for how carefully a frame is made:** [frame by frame](../../../films/moons/README.md#frame-by-frame). It stands on old pictures because it is a film about this kit,
and a film for a product does not: there an old picture is [half a second long](../../../docs/flashes.md). Look at both sheets (`docs/media/press.jpg`, `docs/media/moons.jpg`), read both pages (21 KB) and the `timing.ts` of Press, to learn how it is made. Never use their things or their chains: a film that could be mistaken for one that is here has failed.
(`films/dot` is there for one reason, to show how a screen is drawn in code. As a film it did not explain its product.)

## Nothing comes from your head

What comes to your mind first is the average of everything you have read, and it looks like it. So each of these is looked up, opened and chosen from before you design with it. The commands keep a list of what you opened. `npm run qa -- <film> --early` asks for that list before anybody grades the film, and without a proof that holds nothing long can be rendered.

| What the film needs | Where it comes from | What stops you if it did not |
| --- | --- | --- |
| Its things | The product: the one part that acts, and what it works on, from the real one (`npm run capture`). Then what somebody has with it: `npm run photos -- search` (photographs), `art` (five museums, no key) or `kinds` (whole drawers of one kind), then `sheet`. Three different kinds, every sheet opened | `qa --early` counts the sheets |
| The shape that stays | In the product's control, its mark or its pictures: `photos -- look` and `place` measure it | Two reviewers, on the design |
| Its colours | The brand's own, written in `brief.md`. Or `npm run photos -- inks`: read off the pictures | `check` holds every colour in `theme.ts` against them, and stops the three that everybody has |
| How things move | `npm run pieces -- --job join`, then `see` four or more, and open the pictures it makes ([how to use one](../../../docs/parts.md#pieces)). Then [parts](../../../docs/parts.md), and your own | `qa --early` counts the pieces |
| Its letters | `npm run fonts -- suggest`, then `sheet` with the film's own words ([set-film-type](../set-film-type/SKILL.md)) | `qa --early` asks for the sheet |
| Its screens | The product's real one, `npm run capture`, drawn again in code ([how](../../../docs/ui.md)) | `check` |
| Its sound | [score-launch-film](../score-launch-film/SKILL.md): real recordings are in `assets/samples` | `check`, and a reviewer who takes it apart |
| Its layout | [How the crowd stands](../../../docs/kinetic.md#ways-a-crowd-can-stand), another one every two seconds, and one real thing that fills the frame. Never bars, rows or panels | `qa` counts plain bars and lines, and does not start on a film that is made of them |
| How good it has to be | `docs/media/press.jpg` for the movement, `docs/media/moons.jpg` for the care in a frame. Your frame beside theirs, at the same size | Two reviewers get twelve still frames of yours beside twelve of Moons. If both say most would have made it like this, the look is `not yet`, and no other grade makes up for it |

You may find a better source than these. Then say in `brief.md` where you looked. What you may not do is skip the looking.

## Work inside the kit

The commands, engine and fonts are beside this skill. If the folder you are in has no `films/` and no `npm run doctor`, clone
`https://github.com/AbdiAreys/launch-film-kit` next to the product, run `npm install` there, and make the film in that copy.
Never build inside a plugin's cache.

The starter film from `npm run new` is ten seconds long, moves and has a tune. It is one idea, [the product's button made many](../../../docs/kinetic.md#one-thing-made-many), with one [flash](../../../docs/flashes.md) in it, and it is [as full of movement](../../../docs/level.md#overload-the-eye) as yours has to be. Learn how one thing comes out of another in it, then replace all of it: `npm run check` fails a film that still
has its picture, colours or words. A new film is as long as its proof, and gets more bars in `timing.ts` when the proof holds.

Then send the owner **one** message: what you read about the product, the four things only they can answer (what it must
say, two to four films they love, what music they would play under it, deadline and format), and the defaults you will use for the rest. Keep working on what does
not depend on the answer.

## Know what you can see and hear

- **Never describe motion or sound you have not perceived or measured.**
- **GPT-6.3 Astra and Gemini** can watch a video and hear it. Codex and ChatGPT take an attached MP4 when the model is Astra.
- **Every other model sees stills and hears nothing.** Say which you are. Through Antigravity (`agy`) the Gemini 4 models did see a film to its end and heard most of it when we tested them; test yours, as `npm run watch` does.
- Any model can use a watching model through `npm run watch -- film.mp4 "question"`. It needs a key, or `--pack` makes files for the owner to
  attach by hand. Every answer carries a proof that the model saw the last frame and heard the sound. No proof, no answer. Measure what it says
  before you act on it.
- `npm run motion` turns movement into stills you can read. `npm run audit` and `npm run arc` measure what a viewer will notice.

## The method

Six steps. Each has one gate, and a gate is something you look at, never a form you fill in.

**1. Say what it does.** `npm run new -- <film>`, then `brief.md`. First [the four plain lines](../../../docs/explain.md#1-four-plain-lines-before-any-idea): who, what they ask for in their own words, what the product
does with it that can be seen, what they have afterwards. Then the table: every line of the film, and what does it on screen while it is there. Then the claims the owner
confirmed, and six to ten specific things to show. If the brand is only a name and a mark, make its set-up first.
Watch two to four films the owner loves: they set the level and are never the source.
*Gate: a fresh agent gets only the right-hand column of the table, and says what the product does.*

**2. Look, play, then chains.** Before any idea, [taste](../../../docs/taste.md): write down the film that everybody would make and leave it, then the first three steps. Look at the product's own control until you know its smallest whole piece, look at three kinds of pictures of what somebody has with it, and ask of every word in the film what else it means. The look is found and never invented, and this is where every film that looked good at first sight began.
Then [play](#play-first), with those pictures. Then write ten chains that carry the table, one line each: "A becomes B becomes C, becomes the mark", with one link that is the product's own screen and one that is quiet: the moment somebody
feels something. Write three out.
*Gate: a fresh agent can repeat the chain, say why each link follows, and say what the product does. A chain that is only about its own changes is thrown out, however good they are.*

**3. The moving proof. This is the main gate.** [One frame you would print, then eight seconds from it](../../../docs/taste.md#4-one-frame-you-would-print). Two of them, from two chains that have nothing in common, and one is thrown away. Eight seconds each, with music: the opening and the hardest change, in their
final materials. First at a quarter of the size, moving within minutes: stills hide a dead film. [Overload the eye](../../../docs/level.md#overload-the-eye): five things at once and a new layout every two seconds, planned in `brief.md` before the first shot. No second scene before it. Before you design a move, watch four that somebody else finished (`npm run pieces -- see`).
*Gate: hide the words (`--no-words`) and a fresh agent names what it sees. `npm run qa -- <film> --early` says `THE PROOF HOLDS`: two reviewers for the design, two for the film. Until it does, `demo` and `render` refuse anything longer than 14 seconds. `START AGAIN` means that: another idea, not more polish. Then the owner sees both, side by side.*

Then write the plan, one line for each place, and `timing.ts`.

**4. The whole film, rough, then the seven questions.** One still each, then every shot moving at low resolution in `npm run demo` with the score, in one sitting. Show it to the owner, or to a fresh agent, and ask
[the seven questions](../../../docs/explain.md#6-the-rough-cut-and-seven-questions). Throw out what does not explain, cut it again, three to five times. This is where our example became good. Only then every world at full
quality, and the joins one at a time.
*Gate: every section tells something about the product, and it is seen at work once from request to result. `npm run check -- <film> --picture` names no word that is cut off or covered, `npm run bar` says it meets the bar, `npm run smooth` lists nothing you have not looked at, and you have seen the middle frame of every
join and every scene playing, with the words on.*

**5. Fresh eyes, until it is ready.** `npm run qa -- <film>`: new agents of your own kind open every frame, take the sound apart and grade the film against [the standard](../../../docs/standard.md), without a
word from you. Work through what they find, make the best thing bigger, render, ask again. The owner's taste beats every
grade. *Gate: the verdict is `READY TO SHOW`. Until then it is a cut, you say so whenever you send it, and `npm run master` refuses it.*

**6. Lock the picture, finish the sound, deliver.** `npm run check -- <film>` clean, then `npm run render`, and
`npm run master` for 4K60. *Gate: you have watched the file you send.*

### Play first

Nobody finds a new idea by planning. So before the chains, make five moving sketches of about four seconds each, in code, quick and ugly, in `out/<film>/play/` or as throwaway shots. For this step only:

- **Nothing is judged.** No checks, no brief, no reviewer, no polish. Every rule below is off.
- **Start from [what was drawn by lot](../../../tools/cli/spark.mjs)** in `brief.md`: three limits you did not choose. Keep one, bend one, throw one out. `npm run spark` draws three others.
- **Take the product's real screen and do something to it that a screen cannot do.** Pour it, fold it, pull one thread out of it.
- **One sketch has to be something you do not know how to make.** One has to be nearly wrong.
- **Then look at all five, moving, side by side.** Which one made you look twice? Say why. That reason is worth more than the sketch: it is the seed of the chain, and of [the film's own way of moving](../../../docs/standard.md).

Come back here whenever the film is stuck. It is quicker than a fourth round of polish.

### When you work alone

Some gates need a fresh agent, a watching model or the owner. If you can reach none of them, do the review yourself, and do not skip it. Put the work
down, open the contact sheet and full-size frames as if a stranger had sent them, and answer the gate's question from the pictures only. Write
what you found, with frame numbers, in `films/<film>/review.md`, and mark the gate "self-reviewed". Tell the owner which gates were
self-reviewed when you send the film. It is weaker than a fresh eye, so ask for one when you can. Such a film is never `READY TO SHOW`: only the owner can say that it is finished.

If the owner asked you to run without stopping, write your assumptions in `brief.md`, choose the chain yourself, keep going,
and list those choices at the end. Spending money and publishing still need a yes.

## Rules

**The picture**

1. **Show the product doing its job.** Somebody asks, it is done while we watch, they have it ([explain it first](../../../docs/explain.md)). Never how it works inside: no code, commands, file names, check marks or feature names on screen, unless `brief.md` says "last card".
   Every section sells this product and no other.
2. **Start inside something happening, never let them wait, and end on the brand, inside [the largest moment of the film](../../../docs/level.md#go-out-on-the-climax).** [The level](../../../docs/level.md#second-by-second) says what has happened by when.
3. **Every boundary is designed.** One thing visibly becomes, opens, hides or carries the next. No bare cuts, no crossfades,
   and nothing pops. There are two exceptions: [a flash](../../../docs/flashes.md), and [a burst](../../../docs/plates.md#a-burst) round a shape that does not move. [Chains](../../../docs/chains.md#ways-one-thing-becomes-another) has the ways.
4. **Real things.** Photographs, the product's real screen [rebuilt in code](../../../docs/ui.md) so that it can move, or renders with a real texture that somebody can name. Never a screenshot. 3D is a short accent, never the subject. Never a
   plain-coloured 3D shape. No AI video, no founder to camera, and no faces at all: not generated, not from a photo site. (A face that was drawn before photography may be in a [flash](../../../docs/flashes.md).)
5. **The frame holds and the parts move.** A camera move is a rare accent that goes somewhere and lands: never in and back out, no slow push, pull or drift. Fast moves are blurred. No kind of change more than twice in a film,
   unless it is the film's one rule.
6. **[Overload the eye](../../../docs/level.md#overload-the-eye).** Five things move at once, against each other, each on its own clock, and no layout stands longer than two seconds. One hush in the film, right before its largest change. Nothing shakes, jitters or wobbles to fill the time, everything that moves has a cause you can see, and every thing is drawn whole
   ([finesse](../../../docs/level.md#finesse)). Before you show a cut, lay one frame of each shot side by side and go through [taste](../../../docs/level.md#taste).
7. **The look belongs to the product.** `brief.md` names it: [kinetic](../../../docs/kinetic.md), unless the real screen is the best thing there is, and then [tech](../../../docs/tech.md). Old pictures come in as [flashes](../../../docs/flashes.md), half a second on a word that means it, and never as the film. It is [art or flat motion, never a texture](../../../docs/level.md#art-or-flat-never-a-texture): nothing knitted, woven, wooden or stone from the first frame to the last. In both, many places,
   and one rule that holds them together from the first frame to the mark. **No plain rectangles and no plain lines as a layout:** a picture fills the frame, or one real thing does ([taste in the level](../../../docs/level.md#taste)).

**The words**

8. One short sentence for each thing, as a person says it ([the words](../../../docs/chains.md#the-words)). They arrive through `src/engine/type.tsx` or a helper
   of the film's own. Nothing ever covers a line that is being read. Fonts belong to this film and to no other.

**The sound**

9. **One tune, played by each world's own instruments,** from the first frame ([sound in the level](../../../docs/level.md#sound)). The cut lands on the beat because the
   music was written to the timing, and [the hit is on the beat](../../../docs/craft-sound.md#the-hit-is-on-the-beat), not the start of the move.
10. **What touches is heard, in its own material. Words are silent.** No sound for a picture that changes, for every card or word, and no dry knocks. The
    music [is never broken](../../../docs/craft-sound.md#one-piece-of-music-never-broken): the picture is cut to it, and [may play its drums](../../../docs/craft-sound.md#the-picture-plays-the-drums).
11. **Clear, not boomy.** Under 120 Hz stays below a third of the energy. Most of it sits between 120 Hz and 2 kHz.

**The work**

12. **One file of frame numbers.** Shots, Blender scripts and the mix all read or repeat `timing.ts`.
13. **Look constantly.** `npm run stills` after every change, a low-resolution demo for every move. Never call a shot done
    that you have not watched.
14. **Checks find defects and never certify quality.** `check`, `audit` and `bar` can all pass on a dull film. That is why somebody else grades it.
15. **Ask before money and before publishing.** Every paid step has `--dry-run`. Keys live in environment variables: never
    print, paste or commit one, and never take one in chat.

You may break a rule for a better idea. Say which and why.

## Working with other agents

Work on the chain and the proof alone: they are one taste. After that, agents can build at once because they own different
folders: one world each (`films/<film>/blender/<world>.py`), photographs (`public/<film>/photos`), sound
(`films/<film>/sound`). You own `brief.md`, `timing.ts`, the joins and the credits. Only one Blender runs at a time.
Ready-made briefs are in [docs/briefs.md](../../../docs/briefs.md).
