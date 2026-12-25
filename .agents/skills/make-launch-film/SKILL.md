---
name: make-launch-film
description: Make a faceless product launch film of 20 to 75 seconds, from a pitch to a native 4K60 master with music and picture-synced sound. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for a product, or wants an existing one re-cut. Don't use for talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

You are the director. The product is what people look at, and motion design is what makes it a film. The standard is `films/press`: how fast it goes, how every thing in it becomes the next, how type acts once and then stands, how the
music is locked to it. That took 27 cuts to find. **You do not start with a shot.** You ask the person, gather the brand and show three directions as pictures, and the tools refuse to make a film before one is picked. Then you start from what the 27 cuts found: `npm run new` gives you a film that already moves that way, with no rendered 3D. Put this product in it, find the chain only this product
could have, look at it, and fix it until a stranger stops for it.

Deliver a 16:9 film cut on a beat grid, a 1080p copy under 30 MB, a keyframe sheet and a credits list, and a native
3840x2160 60 fps master at -14 LUFS when the owner asks for it.

## What to read, and when

Watch or lay out the standard first: `npm run demo -- press`, or `docs/media/press.jpg` and `npm run motion -- press` when you see only stills. **Before the questions and the directions:** [the start](../../../docs/start.md), [the directions](../../../docs/directions.md), [taste](../../../docs/taste.md), [the product in use](../../../docs/placement.md), [native](../../../docs/native.md), [balance](../../../docs/balance.md) and [the brand kit](../../../docs/brand.md).
**After the pick:** [the level](../../../docs/level.md), [chains](../../../docs/chains.md), and the page of your look
([tech](../../../docs/tech.md), [collage](../../../docs/collage.md), or [worlds](../../../docs/worlds.md) for the colour look). [Parts](../../../docs/parts.md) when you build. The press film and [the examples](../../../docs/examples.md) are the standard: put your
frames next to theirs (`npm run examples -- --beside <film>`) before you show anything to anybody. Open the rest when you get there:

| Step | Open |
| --- | --- |
| 1. Ask, gather, explore, pick | [The start](../../../docs/start.md): `npm run ask`, then `npm run explore`. [Directions](../../../docs/directions.md): surreal, practical, motion or tech. [Where to get pictures, footage, sounds and fonts](../../../docs/assets.md). [Intake](../../../docs/01-intake.md). [The brand kit](../../../docs/brand.md), gathered from the product before any chain. Skill `study-launch-films` for the owner's references |
| 2. Chains | `npm run cards -- <film>`, then [the join plan](../../../docs/chains.md#the-join-plan) in `brief.md`, before any shot. Skill `pitch-launch-film`, when the ideas are all ordinary |
| 3. The proof | [Software in motion](../../../docs/software.md) and [a real screen, as code](../../../docs/app.md) when that is the product. [Acts](../../../docs/parts.md#acts), the shots that are ready. [Worlds](../../../docs/worlds.md) for what a place is made of, [motion](../../../docs/craft-motion.md) for the moves and the sizes of type, then [the plan](../../../docs/03-treatment.md) |
| 4. Building | [Picture](../../../docs/04-picture-remotion.md), skill `set-film-type`, skill `score-launch-film`. Only if the film has them: [pictures](../../../docs/06-photos.md), [a voice](../../../docs/07-sound.md#a-voice-over), [Blender](../../../docs/05-blender.md) |
| 5. Fresh eyes | Skill `review-launch-film`, and [the rounds](../../../docs/08-review-loop.md) |
| 6. Delivery | [Delivery](../../../docs/09-master-deliver.md) |
| A move will not come | [Learn it by rebuilding it](../../../docs/rebuild.md), with how the hard ones are made. [Craft](../../../docs/craft.md) and its pages. [Cinetic](cinetic/GUIDE.md), another author's motion guide, bundled whole |
| Something went wrong | [Lessons](../../../docs/lessons.md): what went wrong on the films behind this kit |

In `films/press`, read `timing.ts`, `shots/Font.tsx` and `shots/Climb.tsx`: they are made of letters, a photograph and an app, with nothing rendered, and they are the level for motion. The soda and the guitar around them are
rendered 3D, which is an extra. Match how it moves. Never use its things, its chain or its look: a film that resembles one that is here has failed.

## Work inside the kit

The commands, engine and fonts are beside this skill. If the folder you are in has no `films/` and no `npm run doctor`, clone
`https://github.com/AbdiAreys/launch-film-kit` next to the product, run `npm install` there, and make the film in that copy.
Never build inside a plugin's cache.

**First, the questions.** `npm run ask -- <film> --name "Product"` prints them. Send them in one message with your own guess beside each, and wait. Then [the exploration](../../../docs/start.md#3-explore): three directions, three boards each, and the person picks from pictures.
Only when they told you to run without them do you pick alone, and you say so.

`npm run new` starts the film as [the boards they approved](../../../docs/start.md#5-the-slate): their code, playing in time, with a score. Take that apart into one place with one camera, and take every colour, letter and line from its `LOOK`. To see how a whole film moves, make a scratch one:
`npm run new -- zz-look --shape tour` (an app or a site in a real place, with full screens), `screen` (one control and one screen), `words` (a model, an API, a service with nothing to look at) or `things` (what people eat, wear, hold). Take an act from it when it fits. If a stranger could tell that two films began from the same starter, the second is not finished.

**It gets good in rounds.** `npm run round -- <film> --words "what they said"` keeps the version they saw and every point they made. After the next render, `npm run round -- <film>` shows what was approved, the last version and this one together ([what they said, and what they meant](../../../docs/08-review-loop.md#what-they-said-and-what-they-meant)).

While you wait, gather the kit and look for footage. Do not build a shot.

## Know what you can see and hear

- **Never describe motion or sound you have not perceived or measured.**
- **GPT-6.3 Astra and Gemini** can watch a video and hear it. Codex and ChatGPT take an attached MP4 when the model is Astra. If that is you: watch your own render with the sound on after every round,
  then the example beside it, and write what you saw with times before you change anything. Look between the frames too: does what stands on something slide?
- **You know many ways to draw.** The parts here are a start and never the limit: write your own SVG, canvas or shader when the picture asks for it. Say how a thing should move, then find the code, then look.
- **Every other model sees stills and hears nothing**, and so does Antigravity when it opens a video file. Say which you are.
- Any model can use a watching model through `npm run watch -- film.mp4 "question"`. It needs a key, or `--pack` makes files for the owner to
  attach by hand. Every answer carries a proof that the model saw the last frame and heard the sound. No proof, no answer. Measure what it says
  before you act on it.
- `npm run motion` turns movement into stills you can read. `npm run audit` and `npm run arc` measure what a viewer will notice.

## Done means

You have looked at every frame of the last render, and: a stranger says what the product is for with the sound off; the product is [in use](../../../docs/placement.md) for at least half of the film; nothing is [pasted on](../../../docs/native.md); nothing jumps in the picture or the sound; beside
two examples you would keep yours, or you can say why not. The commands find what is broken. None of them can tell you that it is good.

## The method

Six steps. Each has one gate, and a gate is something you look at, never a form you fill in.

**1. Ask, gather, explore, pick.** [The start](../../../docs/start.md) has the four steps. The answers go in `brief.md` in their words, with what the viewer will be able to do, the claims the owner
confirmed, and six to ten specific things to show. One of them is the product itself, doing what people would switch for. Strike feature names.
Then what is this company's and nobody else's: `npm run capture -- look <address>` reads its colours and typeface off its site, and you gather
its [brand kit](../../../docs/brand.md) in `films/<film>/kit/`: the control people touch, two or three real screens as components, the things people make or get, the mark taken apart, grounds that come from the product. Never
invent a character or a scene.
Films the owner loves set the level and are never the source. Most owners bring none: then [taste](../../../docs/taste.md) and [the examples](../../../docs/examples.md) do that work. Draw three directions, each with its own taste, and let them pick.
*Gate: the kit on one sheet, name covered. Put a rival's name on it: something must look wrong. Every picture on it comes from the product. Then a direction somebody picked: `npm run new` works.*

**2. Chains.** Write ten, one line each: "A becomes B becomes C, becomes the mark". Write three out.
*Gate: a fresh agent can repeat the chain and say why each link follows.*

**3. The moving proof. This is the main gate.** Eight seconds, with music: the opening and the hardest change, in their
final materials. No second scene before it. The changes in [parts](../../../docs/parts.md) are code you can use today.
*Gate: hide the words (`--no-words`) and a fresh agent names what it sees. Then the owner sees it, or two of them side by
side. If it is dull, change the idea. Polish never saved one.*

Then write the plan, one line for each place, and `timing.ts`.

**4. Build every world, then every join.** One finished still each, then the whole film in `npm run demo` with the score,
then the joins one at a time.
*Gate: `npm run check -- <film> --picture` names no word that is cut off or covered, `npm run bar` says it meets the bar, `npm run audit` has no error and you have read every sentence it lists at speed, `npm run smooth` lists nothing you have not looked at, and `npm run frames` has no row left: you have looked at every single frame of
the film, with the words on, before anybody else. Then [show it early](../../../docs/level.md#show-it-early).*

**5. Two rounds of fresh eyes** on the whole film. A new reviewer sees the film and the
references and never your opinion of it. Check each claim on a frame before acting on it. The owner's taste beats every
score. *Gate: nothing on the list would make somebody scroll on.*

**6. Lock the picture, finish the sound, deliver.** `npm run check -- <film>` clean, then `npm run render`, and
`npm run master` for 4K60. *Gate: you have watched the file you send.*

### When you work alone

Some gates need a fresh agent, a watching model or the owner. If you can reach none of them, do the review yourself, and do not skip it. Put the work
down, open the contact sheet and full-size frames as if a stranger had sent them, and answer the gate's question from the pictures only. A sentence that never settles looks
like a bold poster on a sheet, so lay every sentence out with `npm run motion` too, and read it once at speed. Write
what you found, with frame numbers, in `films/<film>/review.md`, and mark the gate "self-reviewed". Tell the owner which gates were
self-reviewed when you send the film. It is weaker than a fresh eye, so ask for one when you can.

If the owner asked you to run without stopping, [the start](../../../docs/start.md#when-they-told-you-to-run-without-them) says how: quote where they said so, still draw three directions, pick, keep going,
and send the boards and your choices with the film. Spending money and publishing still need a yes.

## Rules

**The picture**

1. **Show the product [in use](../../../docs/placement.md): its real job, in its real place, and what is different after.** Never how it works. No commands, file names or feature names as the film's own words, and code only when `brief.md` allows it. The product's screens have [everything a real one has](../../../docs/app.md#what-a-real-screen-holds).
   Every section sells this product and no other.
2. **Start inside something happening, never let them wait, and end on the brand.** [The level](../../../docs/level.md#second-by-second) says what has happened by when.
3. **Every boundary is designed, and the film flows over it.** By default it is [one continuous place](../../../docs/native.md#one-place) with one camera, in the picture and in the sound. One thing visibly becomes, opens, hides or carries the next. No crossfades, no jumps, nothing pops. Quick cuts only inside [one run](../../../docs/collage.md#the-run),
   when the person asked for that kind of film. [Chains](../../../docs/chains.md#ways-one-thing-becomes-another) has the ways.
4. **The product is in the picture, and motion design carries it.** Its control, its screens, what it makes, its mark, and letters that act. No invented characters, no illustrated scenes. A plain rectangle, bar, line or disc never stands
   for a thing: show the thing. Any picture [its licence allows](../../../docs/06-photos.md#what-may-be-used) is welcome when it is the thing or carries the idea, and wrong as a filler ([what carries it](../../../docs/level.md#what-carries-it)). **Rendered 3D is never needed:** the film is complete without it,
   and it goes in only when `npm run doctor` says this computer can make it and the owner wants it. Never a plain-coloured 3D shape. No AI video, no founder to camera, no generated people, and [no stranger shown as a customer](../../../docs/06-photos.md#people).
5. **The camera goes somewhere and lands, or stands still.** A slow push is never the event: something else happens meanwhile, or it goes. Fast moves are blurred. **Build on moves that work:** [the ways](../../../docs/chains.md#ways-one-thing-becomes-another), [how software moves](../../../docs/software.md), [the dark film's moves](../../../docs/collage.md#moves-that-real-films-use), a film you studied. What is new is what they are done to. No picture bounces when it is swapped.
6. **Things move, sentences stand.** One thing leads, for a reason, and lands, and what it touched answers a few frames later: the product did something, or this carries us to what is next. Then the line beside it
   stands whole and still while it is read. At rest the frame is a [composed picture](../../../docs/level.md#the-frame-at-rest): one heavy thing and [something that answers it](../../../docs/balance.md).
7. **The look belongs to this company.** `brief.md` names [tech](../../../docs/tech.md), [collage](../../../docs/collage.md) or colour, never bright by habit, and the key picture. Its material, its light and its
   shape are in every place, up to the mark.

**The words**

8. **Native: nothing is pasted on.** [Words, screens, the mark and footage](../../../docs/native.md) stand in the place, under its camera and its light. The product's [screen gives way to the film](../../../docs/software.md#the-screen-gives-way-to-the-film): its words and its job stay, its material, size and layout are the scene's. No screen stuck on a picture, no mascot cut out and laid on top, no one filter over everything. Words are small, in a normal face at a medium weight.
9. One short sentence for each thing, as a person says it ([the words](../../../docs/chains.md#the-words)). They arrive through `src/engine/type.tsx` or a helper
   of the film's own. Nothing ever covers a line that is being read. The brand's own typeface comes first; without one, a normal sans that fits the product. Quiet by default, never bold by habit. A film made of words uses
   [a range](../set-film-type/SKILL.md#range).

**The sound**

10. **One tune, played by each world's own instruments,** from the first frame ([sound in the level](../../../docs/level.md#sound)). The cut lands on the beat because the
   music was written to the timing.
11. **What touches is heard, in its own material. Words are silent.** No sound for every card or word, no dry knocks. Leave
    a hole before the biggest moment. [Sound](../../../docs/craft-sound.md)
12. **Clear, not boomy.** Under 120 Hz stays below a third of the energy. Most of it sits between 120 Hz and 2 kHz.

**The work**

13. **One file of frame numbers.** Shots, Blender scripts and the mix all read or repeat `timing.ts`.
14. **Look constantly.** `npm run stills` after every change, a low-resolution demo for every move. Never call a shot done
    that you have not watched, and never show a film with [a frame you have not looked at](../../../docs/08-review-loop.md#every-single-frame): judging from a few stills is how every bad one got out.
15. **Checks find defects and never certify quality.** `check`, `audit` and `bar` can all pass on a dull film.
16. **Ask before money and before publishing.** Every paid step has `--dry-run`. Keys live in environment variables: never
    print, paste or commit one, and never take one in chat.

You may break a rule for a better idea. Say which and why.

## Working with other agents

Work on the chain and the proof alone: they are one taste. After that, agents can build at once because they own different
folders: one world each (`films/<film>/shots/`), sound
(`films/<film>/sound`). You own `brief.md`, `timing.ts`, the joins and the credits. If the film has photographs or 3D, each is one more folder, and only one Blender runs at a time.
Ready-made briefs are in [docs/briefs.md](../../../docs/briefs.md).
