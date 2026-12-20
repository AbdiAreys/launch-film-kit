---
name: score-launch-film
description: Make the music, sound effects and mix of a launch film and lock every sound to the frame where the picture moves. Use when a launch film in this repo needs a score, foley, sound design, a mix or a master, when it should be built on a track someone owns, or when a film's sound feels cheap, late, busy or flat. Don't use for podcasts, voice cloning or songs.
---

# Score the film

Sound is the craft viewers praise most exactly, and the one they miss at once when it is absent. You cannot hear unless you are Astra or Gemini with the file
attached, so measure, and get a model or a person to listen.

1. **Read [craft-sound](../../../docs/craft-sound.md), then decide the arc on paper, bar by bar, in the treatment.** When does the bass arrive, when does it leave, and where is the hole in front
   of the biggest hit? Holding the bass back is the commonest device in good launch films. Take out the low end to thin music. Do not muffle it.
2. **Choose the source of the music.** A track the owner has the rights to: `npm run beats -- song.wav` finds its bars and proposes a window, and the film is built on that grid.
   ElevenLabs with a key and a budget: takes from `music-plan.json`. No key: `score.json` on the bundled CC0 recordings.
3. **One family of effects**, made of the film's own materials. If the world is paper, a click is paper. Dry and close.
   craft-sound has fourteen measured sounds to start from. A landing is a soft low note of the key, not a recording of the thing:
   literal knocks, slaps and hard clicks make a film feel cheap. Fix every line that says `SHARP`.
4. **One sound for one event.** Cues name events in `timing.ts`, never frames. Leave some events silent and write down why in `cues.json`.
   Words get no sound each: a line arriving word by word is one idea, so it gets one sound on the word that lands it, or
   none. Only one studied film measurably hits every word, and there each word is its own shouted cut.
   The music starts on frame 1: hold back the bass and drums, not the score. `npm run check` fails a film whose music
   starts after 0.7 s and warns on a cue that taps a run of events a few frames apart.
5. `npm run sound -- <film>` makes, places, mixes and measures it all.
6. `npm run arc -- <film>` draws the loudness over time against the picture and lists what is flat, missing or cut off. Compare with `--ref` and your best reference.
7. **Listen.** `npm run watch -- out/<film>/demo.mp4 "Only the sound: what feels early, late, doubled, harsh, cheap or empty? Give film times."` Then check each claim on
   the measurements.
8. After any change to the picture, run it all again.

Finish at -14 LUFS with a true peak at or under -1 dBTP. Nearly half the films studied clip, and a few are so quiet they are lost on a phone.

Steps, formats and prices: [docs/07-sound.md](../../../docs/07-sound.md).
