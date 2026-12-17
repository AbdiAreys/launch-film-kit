# Lessons from the first film

The method in this kit came from one 50-second film and the things that went wrong while making it. Each item says what
failed and the rule it became. The guides repeat these rules where they apply. This page is the reason behind them.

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

## Picture

**Text was squeezed in the 4K master.** A web font adds itself to the page only after it loads, so a render chunk that
began mid-shot measured the fallback font. Only a person's eye caught it, and it cost a second full master. Rules: gate
every text measurement on font loading, and check the first frames of every render chunk.

**A false number, a wrong clock and a real domain reached the picture.** A clock read 07:59 and then 07:09. Rule: every
claim and every animated number comes from the facts file, and domains and names are invented unless listed.

**Type was too small on a phone.** The first pass used about 5.8% of the frame height for thesis type. Rule: about 8% or
more, and watch a 540p copy at phone size.

## Sound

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

**The beat tracker mislabelled a key.** A D major take came out as C-sharp minor. Rule: check the key from spectral
peaks before tuning anything to it.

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
