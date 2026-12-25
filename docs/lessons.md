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

**Nobody was asked how it should feel.** A dark film for a news product went through five versions. The first was too practical, the next too static, then too flat, then a pile of cuts. Each was a guess at a feeling that one question and three pictures would have settled on the first day. Rules: [ask, gather, explore,
pick](start.md), and the tools hold you to it.

## Picture

**It was shown before it was looked at.** Version four went out after a look at a sheet with one picture for every half second. The owner saw at once what the sheet had missed: jumps at every section, an eye that closed badly, a panel stuck on a machine. Rule: [every single frame](08-review-loop.md#every-single-frame), written down,
before anybody else sees it.

**Everything was pasted on.** Words over photographs, a product window on an old machine, a mascot cut out and laid on top, and one orange and blue filter over all of it to make it match. Every one was noticed. The version that worked had one line in it: it was the horizon, the words stood on it, the brand's own live character landed on
it and bent it, and at the end it was the line between the rows of the product. Rule: [native](native.md).

**Moves were made up.** Pictures knocked as they were swapped and finished pieces slid about. No film we had studied does either. Rule: [moves that real films use](collage.md#moves-that-real-films-use).

**Letters with too much character.** A light serif, then a face drawn for the film, both turned down. A normal sans at medium weight, small, was right at once. Rule: [the skill](../.agents/skills/set-film-type/SKILL.md).

**Old footage doubled and cut in the middle of a shot.** A clip at 24 pictures a second in a film at 30 showed two at once in the blur, and archive films change shot every few seconds. Rule: [one picture for every frame, and stop before the cut](assets.md#footage).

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

**A slow creep spoiled the quietest shot.** A film held one word and one chair for two seconds and grew them by 9% on the way.
It was the only shot in it the owner disliked: never again. In the same film a cut from a row of chairs to one of them close
up was asked to be a move. Rules: no slow push, pull or drift of the frame, ever. When the camera comes closer to the same thing, it goes there, in 12
to 20 frames, and lands on a beat. Otherwise it stands still. And a word that answers the picture stays until the next thing
happens: a second and a half at least.

**Every film spoke in the same voice.** Five invented products, five clean sans faces in three near sizes, and the owner
said the type felt native to none of them. Rule: a font needs a reason that comes from the product, and the film needs one
size that is at least three times the quiet one.

**Then every line had the same weight.** After the owner tired of thick words, the guides said two sizes, regular or medium. Two films made with them used one font in
nearly one weight from the first line to the last. The owner said of the first: "always the same size and the same types", and that it "needs more variation that makes sense". Measured in the second, large letters
ran from 0.14 to 0.16 of their height; the middle studied film covers 0.08. Rule: give weight, size and face a meaning, then use them ([range](../.agents/skills/set-film-type/SKILL.md#range)). `npm run audit` calls a film without it `type-flat`.

**A film with no subject scored 3 out of 10, and the cure was worse.** One example was flat colour, rectangles and good type, and nothing to look at. The rule written after it said every film needs a material.
Five films then computed one: sand, sea, cloth, paper, a darkroom, all in shaders. The owner said they looked like edited videos from 2012. What the 10 out of 10 film had was not a material. It was 22 real photographs, on
a plain ground, in one simple shape that moved. Rules: clean ground, motion design, a real photograph
where the idea is one, and never simulate ([worlds](worlds.md)).

**Then photographs went, and boxes came back.** The owner found the stock pictures generic and the renders too central, so the guides pushed both aside and named what is left: type, lines, shapes, light. Two
films followed that to the letter. Their motion was called incredible and their sound beautiful, and the picture was "plain lines, plain boxes with text": cards with grey bars, rows of discs, a chart, a hand made of
five strips. In their richest frames they held 21 and 26 colours, where the middle studied film holds 89. A key picture of "one large disc" had passed every gate. Rule: when a way of making pictures is taken
away, something takes its place.

**What took their place was a cartoon.** The next guide asked for a drawn subject, "a creature, a tool, a plant", with a drawing for every noun, before any shot. Three test films for real companies then came back as illustrated
scenes: a robot, a street, a page of paper. The owner disliked all three: "launch vids, with product central, while telling a story". In 69 studied films an illustrated scene was the main thing in five, and the product in 38. Meanwhile the film the owner
called great was the first one, whose rules had been written over. Rules: the picture comes from [the product itself](brand.md), its control, its screens, what it makes. A drawn character is there only if the brand has one. And
when a film is right, new rules may add to what made it, never replace it.

**The film the owner was proud of was the one that took longest to dress.** Twenty-four skies were found, graded into one day and given a font from each city before
any shot was built. The owner asked for that from every film: gather, take care, and let the brand be felt. Rule: the first still comes first and gets the most time;
a film made by recolouring another is thrown away.

**Nobody could tell what the marks were.** Small dashes flew into three clock times. They were meant to be notifications, and
the owner asked what they were. Rule: a thing on screen looks like itself at the size and speed it is seen, with its icon, its name and its words, and is
readable for half a second before it moves away.

**The best idea was shown six times in one place.** A bird that eats the posts nobody needed: a strong start, a strong end, and ten seconds between them in which it sat on the left and a line of 40 px came and went on the right. Every rule about
size, pace and rest had passed. Rule: [each time is another picture](craft.md#showing-the-product), and a wall, a crowd or a night behind the action is light enough to be seen, or the frame counts as empty.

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

**The slow part was the part people would leave in.** Half the film was fast and colourful and half was admired and slow. Rule: a burst in
every place, and the first two seconds are the fastest.

**Then every word danced.** A test film for a voice product stretched each word while it was being said, for up to three and a half seconds without a rest. It met every
number, and nobody could read it. The kit had asked for movement on every frame, and letters are the cheapest thing to move. Rule: things move, sentences stand.

**Thick letters and white boxes.** The starter film set every line in bold and carried one blank white card through every cut, so the films made from it did too. Rule: a
placeholder must look like one. Regular or medium letters, and a picture where the box was.

**Then every film was made of stock pictures.** Hourfold's skies were right for Hourfold, so this kit told every film to start from a photograph, and to render what it could not find. Films for
software came back with server rooms and desks. The owner: photographs and renders "too central". In 52 of 80 good launch films neither carries the film. Rule: motion design carries it, and a picture has to [pass a test](level.md#what-carries-it).

**Then pictures from the internet were kept out, and the films got plainer.** The rule against stock had grown into a rule against pictures, and against every face. The owner: "anything that can be used should be used, at a
balance". Rule: the licence decides what may be used, the test decides what stays, and the product leads ([photos](06-photos.md)).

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

**Scores did not decide the film.** The owner accepted a round that a model still scored 6.0. Rule: scores find defects,
and the owner's taste is the bar.
