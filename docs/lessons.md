# Lessons

The method in this kit came from one 50-second film, "the first film" in these guides, and from the films made with the kit
after it. Each item says what failed and the rule it became. The guides hold the rules. This page is the reason behind them.

## Direction

**The first version was rejected whole.** It used generated video clips, soft crossfades on nearly every cut, and moves
chosen because they looked good, with no source. A cold reviewer scored its type and pacing at 3 out of 10. Rules: no AI
video, no AI faces, no crossfades unless a reference has them, and every move in the film traces to a measured moment in
a reference.

**A creative model copied the film it was shown.** The brief asked for something similar and attached one reference's
frame grid, so the draft reproduced that film's ideas. Rules: describe moves and measurements, never "similar"; never
hand a model one film's frames; state an originality rule.

**Research in one piece overflowed.** One prompt covering four films produced output too long to use. Rules: study one
film at a time, in short clips, and strip opinions about your own product from the analysis before anything reads it.

**Models misstate tempo and shot length.** Two references were guessed at 95 and 103 BPM and measured at 84 and 90.
Rule: tempo, cut counts and loudness come from measurement. A model supplies descriptions.

**Tail shots were cut.** Shots added after the brand moment were polished for four rounds, then removed. Rule: end on
the brand, and show a rough cut on the beat grid before polishing anything near the end.

**A wordmark was redesigned blind.** Five rounds of glyph swaps from several sources were all rejected. A reference
video from the owner fixed it at once. Rule: for a logo or wordmark, ask for a reference before designing.

**Two clever devices, both turned down.** A sheet of paper that folds into every scene, and a dot that never leaves the screen. Both were easy to praise and both were about themselves. The film that was approved began with a person who
made something. Rule: [what the product does](pictures/explain.md) first, the device after it.

**Each new rule caused the next complaint.** After the approved film, its stretched letters came back in every film, so bold type was banned and everything looked the same; photographs were too central, so they were discouraged and only
boxes were left. Rule: a rule says what to do instead, and the approved film still passes it. If it does not, the rule is wrong.

## Picture

**Text was squeezed in the 4K master.** A web font adds itself to the page only after it loads, so a render chunk that
began mid-shot measured the fallback font. Only a person's eye caught it, and it cost a second full master. Rules: gate
every text measurement on font loading, and check the first frames of every render chunk.

**A name ran off both sides of the frame, and every check passed.** The film was laid out before its real bold was installed, so each line
grew when the font arrived: prices sat on top of words and the closing name was cropped. Only a sheet of the whole finished film showed it. Rules: install
the fonts before the layout, size a line on a canvas by measuring it against the room it has, and look at one sheet of the entire film after the last change
to anything.

**Words trembled in a slow push.** The owner saw a line move by a pixel or two, up, down and sideways, for six seconds. A
browser puts level text on whole pixels, so under a slow zoom each letter jumps to the next pixel at its own time. Measured:
jumps of 0.84 px, and 0.08 px once the text was drawn under a very slight perspective. `type.tsx` now does that everywhere.

**A box that shook.** An agent alone with this kit made a film about robots. A cardboard box stood on a wet floor and trembled by a pixel for six seconds, then by ten, with no robot under it. The owner stopped the film there: "whats this
shaking box", and asked where the finesse was. The agent's plan had asked for "subtle realistic vibration", and nothing in the kit spoke against it. Four pages said that things float, sway and flicker and may never be frozen, and
none said that a movement needs a cause. The box was also a clean cut-out laid on the photograph: "images should always look native to a frame". Rules: [finesse](pictures/level.md#finesse),
a check that stops a fast wobble whose cause is not written beside it, [`Stand`](parts.md#a-thing-that-stands-in-a-photograph) and a check for cut-outs without it, and two words for reviewers, `shaking` and `pasted`.

**A slow creep spoiled the quietest shot.** A film held one word and one chair for two seconds and grew them by 9% on the way.
It was the only shot in it the owner disliked: never again. In the same film a cut from a row of chairs to one of them close
up was asked to be a move. Rules: no slow push, pull or drift of the frame, ever. When the camera comes closer to the same thing, it goes there, in 12
to 20 frames, and lands on a beat. Otherwise it stands still. And a word that answers the picture stays until the next thing
happens: a second and a half at least.

**Every film spoke in the same voice.** Five invented products, five clean sans faces in three near sizes, and the owner
said the type felt native to none of them. Rule: a font needs a reason that comes from the product, and the film needs one
size that is at least three times the quiet one.

**A film with no subject scored 3 out of 10, and the cure was worse.** One example was flat colour, rectangles and good type, and nothing to look at. The rule written after it said every film needs a material.
Five films then computed one: sand, sea, cloth, paper, a darkroom, all in shaders. The owner said they looked like edited videos from 2012. What the 10 out of 10 film had was not a material. It was 22 real photographs, on
a plain ground, in one simple shape that moved. Rules: clean ground, real photographs found online, motion design, a few things lit well, and never simulate ([worlds](worlds.md)).

**The film the owner was proud of was the one that took longest to dress.** Twenty-four skies were found, graded into one day and given a font from each city before
any shot was built. The owner asked for that from every film: gather, take care, and let the brand be felt. Rule: the photographs and the first still come first and get the most time;
a film made by recolouring another is thrown away.

**Nobody could tell what the marks were.** Small dashes flew into three clock times. They were meant to be notifications, and
the owner asked what they were. Rule: a thing on screen looks like itself at the size and speed it is seen, with its icon, its name and its words, and is
readable for half a second before it moves away.

**A false number, a wrong clock and a real domain reached the picture.** A clock read 07:59 and then 07:09. Rule: every
claim and every animated number comes from the facts file, and domains and names are invented unless listed.

**Type was too small on a phone.** The first pass used about 5.8% of the frame height for thesis type. Rule: keep to the
[smallest sizes](craft-motion.md#type), and watch a 540p copy at phone size.

**Music drawn as plain lines looked like no work at all.** A shot about the score showed its notes as arcs on rings. The owner
called it low effort. The same notes, set as real sheet music with a proper music font, beside photographs of the instruments that
play them, became one of the best shots in the film. Rule: when a picture stands for a craft, draw it the way that craft does.

**A beautiful section sold somebody else's product.** One part of the example was a rendered night landscape. It looked good, and the owner said it
made the film look like an advertisement for a 3D plugin. A typeface that acts out its own words took its place. Rules: every section shows
something the product gives people, and 3D is a short accent.

**A spinning object covered the sentence about it.** The object and the words were each right alone. Rule: look at the frames where the thing is
largest, with the words on.

**Words ran out of their box and nobody looked.** An agent built a whole film from this kit alone. The story was good, and one line was cut off at
the bottom of the frame, one sat behind a blanket and one spilled out of its panel. Every measurement passed. Rule: `npm run check -- <film> --picture` names
such words now, and every place gets looked at at full size, at rest, with its words on, before it counts as built.

**The last card was a name on half a frame.** The other half was empty, and the film ended weaker than it began. Rule: the end card is a picture too. What
the film was about is still there, under or around the name.

**The slow part was the part people would leave in.** Half the film was fast and colourful and half was admired and slow. Rule: something new
every second, all the way through, and the first two seconds are the fastest.

## Sound

**A better score was not wanted.** The music was rewritten together with a picture change, and the owner asked why the tune they liked had gone.
Rule: approved music stays. Say so before changing it.

**Sound sat 7 to 41 frames from the picture.** The cue sheet had been written against the plan, and the picture had
moved since. Rules: cue on frames the picture really moves on, re-check after every picture change, and when a cue must
stay, design the new picture onto its frame.

**Two sound revisions spent nothing.** In one the key was unset in the shell, and in the other the connection was down.
Nobody noticed for hours, and the "new" takes were old ones. Rule: read the credit counter before and after every paid
step.

**The score was one loop.** A single groove ran for 27 seconds. A listening model never rated the sound above 5.5.
Rules: build the score in chapters that match the treatment, choose a take by arrangement shape first, and get a
listener involved early.

**Foley was too loud and too busy.** Typing sat 6 to 8 dB too high with harsh 2 to 6 kHz. Game-like arpeggios fought a
warm score. After delivery, two sounds on one move read as unnatural, and removing both was better. Rules: one sound per
visual moment, silence is allowed, dry and close, and a mix that is a script so a change takes minutes.

**The stones cheapened the best-looking film.** Every stone landed with a modelled knock of stone on stone, in sync and loud. The owner
liked the picture and the music and called the knocks tacky. Measured, they reached full level at once and their contact was as loud as
their body or louder. Each is now a soft low note of the key that takes 2 to 10 ms to arrive, and ten small sounds are gone. Rule: the score gives a landing
its weight, not a recording of the thing. `npm run sound` names any sound that is all edge.

**The beat tracker mislabelled a key.** A D major take came out as C-sharp minor. Rule: check the key from spectral
peaks before tuning anything to it.

**The music tripped before the first big hit.** A marimba followed the picture's six quick landings, four frames apart, while the band kept playing eighths:
two rising tunes 8 to 70 ms out of step, then a fill on every drum, then a dead stop. Rule: when the picture sets notes (`on`), the whole bar plays on that grid,
one part leads, and the others get out of its way. Look for attacks that nearly meet, and for any fall of more than 10 dB nobody asked for.

## Photos

**Real photos carry brands.** Six marks came out of one street photo, and a fresh reviewer still found a crest on a
garment. Rules: scan every photo at full size, zoom into every sign and garment, and replace a photo whose mark you
cannot crop out. Never alter a person. A retouch once left a notch that showed only at full size.

**A striped fill read as a glitch.** Rule: use flat or softly graded fills behind cut-outs.

**A caption beside a thing, again and again.** Three films were made from this kit alone. All three explained their product, and the owner's note was "need tastefulnesss yk". Laid side by side, two of them kept coming back to
words on the left and an object on the right, and the third was full of small technical labels. The film they approved is louder than any of them, but its words and its things are one picture, and no layout returns. Rule: [Taste](pictures/level.md#taste), with one frame of each shot side by
side before a cut is shown.

**The made-up room lost the viewer in the fourth second.** A film opened on real old prints, and its owner called that part the best yet. Then came a room, a desk and a notebook from an image model, and "u lost the visual taste right after". With
real plates to the end the same story kept them. Rule: one kind of picture from the first frame to the last, and nothing generated in between ([plates](pictures/plates.md)).

**One method, one film, four animals.** The kit offered its shortest method first, one real thing that acts out the product, and told agents to look for ideas in nature. They made a chameleon, a rooster, a starfish and five ducks, all cut out on a flat ground with one huge word behind them. Asking for four pictures of the animal instead of one gave the same film with four pictures. Their owner: "at this rate it'll never design something like the moons film". Rule: [six places, each built another way](../.agents/skills/make-launch-film/SKILL.md#2-six-worlds-or-more), and when two films in a row look alike, the fault is in the method and not in the films.

**A coupon told the story.** Two films explained a double charge with a printed coupon that came back twice. The owner liked the design and wanted the coupon gone. A prop is a second story. Rule:
[show what goes wrong on the thing itself](pictures/explain.md#show-what-goes-wrong-on-the-thing-itself).

## 3D and the 4K master

**Cards clipped, but only at 4K.** An overlap hid at 1080p. A larger gap then pushed cards out of focus. Rules: render
4K stills of every 3D shot before the long queue, keep depth gaps small, and test overlap with geometry, not by eye.

**A game on the same GPU slowed a shot by two to twelve times.** Rule: nothing else on the GPU during renders. If the
GPU sits at its thermal limit, switch CPU boost off on mains power.

**The power mode capped the CPU.** The laptop's saving mode held the processor to about a fifth of its speed, and a low
process priority halved it again. Rule: check power mode, priority and temperature before every long render.

## Process

**A format was dropped late.** Skipping vertical saved about three hours, and asking first would have saved more. Rule:
ask about formats before any creative work.

**A paid tool was blocked mid-build.** Rule: test every paid service during intake.

**The demo was not the frame rate asked for.** A scale of 0.6667 gave a height of 720.036 and failed. Rule: match the
demo spec the owner asks for, and write the scale as a full fraction.

**Scores did not decide the film.** The owner accepted a round that a model still scored 6.0, and turned down one that got 9.0. Later, nine reviewers out of ten preferred a film the owner had turned down. Rule: reviewers are asked what they
*saw* a film do, second by second. What they like comes after that, and the owner's taste is the bar.
