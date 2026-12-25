# Halyard: the brief

`npm run ask -- halyard` prints the questions. Nothing is designed until the person has answered and has picked a direction ([the start](../../docs/start.md)).

## The answers

In their words, one line each. Never fill one in for them. What you looked up yourself goes in the brand kit, not here.

**Direction:** practical, motion (assumed)
**Must say:** You say what you need, it finds them, they say yes, and everybody gets the same plan. Free for crew, 6 a month for a boat. halyard.example. (assumed: the currency is shown as pounds)
**Films they love:** Quick and snappy, where things turn into other things, with real detailed interface in dark mode and a unique look.
**Never:** Plain and empty frames, interface that looks slapped on, generic interface, one colour filter over everything, jumpy cuts, heavy letters, bounce, static pieces sliding about, cartoons, slideshows.
**Brand assets:** none: "There is no brand yet: make one."
**Audience:** Owners of small sailing boats who race, and people near the harbour who want to crew (assumed: seen on a phone and on the site).
**Format:** 16:9, 20 to 35 seconds (assumed)
**Voice-over:** nobody (assumed)
**Music:** quick and percussive, wood and rope and water from the kit samples (assumed)

**Answered by:** assumed, 25 December 2026
**In their words:** "they love films that are quick and snappy, where things turn into other things, with real detailed interface in dark mode and a unique look." And on running alone: "you pick".

<!-- Direction: surreal, practical, motion or tech, the main one first and at most two (docs/directions.md).
Answered by: "owner" and the date. Or "assumed", only when they told you to run without them.
In their words: quote how they said the film should feel. When assumed, quote where they told you to go on alone. -->

## Settled from the answers

**Energy:** lively

"calm" for a quiet film on purpose. Lively films are held to numbers for pace and colour (`npm run bar`, `docs/level.md`).

**Look:** tech

`npm run explore -- halyard --pick` writes this from the direction they picked: "tech" (`docs/tech.md`), "collage" (`docs/collage.md`) or "colour" (`docs/worlds.md`).

**Brand colours:** none existed; made here: night water #06141D, sailcloth #F2EEE3, flare orange #FF6A2B (somebody said yes)
**Brand typeface:** none existed; Instrument Sans for the interface and the name, DM Mono for times (assumed)
**Type range:** 400 what is read in the product, 500 what the film says, 600 nowhere but the name
**Brand kit:** films/halyard/kit/KIT.md
**Key picture:** a small boat seen from above with two dashed places, and Two short. combed into the water under it
**Only ours:** Who near your harbour can do which job on a boat, when they are free, and one plan everybody gets.

The colours and letters of the product's own site (`npm run capture -- look <address>`), the path of its `KIT.md`, the board they picked, and what a
rival could not show or say. Type range: what each weight, size and second face means in this film ([range](../../.agents/skills/set-film-type/SKILL.md#range)). "none yet" is an answer for the first two.

**Code on screen:** no

It becomes "yes" only when the people the film is for write code.

**Budgets.** What each paid tool may cost, and who said so.
**The machine.** Can it be used fully, and when? On mains power?

## Claims allowed on screen

Word for word, each with who said it. Nothing else is claimed.

- "Free for crew. £6 a month for a boat." (the brief given to the agent; currency assumed)
- "halyard.example" (the same)
- "Halyard finds you a crew." (the same)

## What the film shows

Six to ten specific things somebody will have with this product. Things a child could name, not features. Beside each, how it is drawn from the kit (`docs/brand.md`, the cast), never a box, a bar or a disc.
Motion design carries the film. Name a photograph or a render here only with the reason the film needs it (`docs/level.md`).

1. Your boat, Tern, seen from above, with two places empty.
2. A person near the harbour: initials, job (trim, bow), races sailed, minutes away.
3. Their free hours on Saturday, as a bar against the race.
4. Saturday's wind, hour by hour.
5. A yes.
6. One plan: 09:30, Pontoon C berth 14, gloves, warm layer, lunch.

## The chain

Cards were not dealt for this film: the direction and its rule came from the picked board (A, read the water) and the lead's notes on it.

Chosen: Tern's two empty places become the two places on the crew screen, the two chosen rows become two dinghies, their initials step over into the empty places, V becomes C, the full boat sets sail and its wake writes the name.

## The joins

The film is one stretch of water under one camera; there is no cut. Each stretch of `timing.ts` starts from a thing the one before had.

| Into | Stays | Its job, before and after | Why only this product | Card |
| --- | --- | --- | --- | --- |
| ask | the boat's wake | the line the boat leaves; the road the camera takes to the screen | the question is the boat's | road |
| come | the two chosen rows | people to ask; dinghies on their way | crew come by water | hulls |
| aboard | the two discs of initials | who is coming; who has which job on the boat | a job on a boat per person | stepping |
| plan | the water under Full boat. | the words; the one plan everybody gets | the plan follows the full boat | unfolding |
| go | the boat and its crew | moored; under sail | it is the race | setting |
| close | the wake | the boat's trace; the hand that writes the name | the name is where the boat has been | writing |
