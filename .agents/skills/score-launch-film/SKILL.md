---
name: score-launch-film
description: Make the music, sound effects and mix of a launch film and lock every sound to the frame where the picture moves. Use when a launch film in this repo needs a score, foley, sound design, a mix or a master, when it should be built on a track someone owns, or when a film's sound feels cheap, late, busy or flat. Don't use for podcasts, voice cloning or songs.
---

# Score the film

Sound is the craft viewers praise most exactly, and the one they miss at once when it is absent. You cannot hear unless you are Astra or Gemini with the file
attached, so measure, let `npm run listen` tell you what it hears, and get a model or a person to listen.

1. **Read [craft-sound](../../../docs/craft-sound.md), then decide the arc on paper, place by place, in `brief.md`.** When does the bass arrive, when does it leave, and which bars are thin in front
   of the biggest one? [Never break the music](../../../docs/craft-sound.md#one-piece-of-music-never-broken) to follow the picture. Holding the bass back is the commonest device in good launch films. Take out the low end to thin music. Do not muffle it.
2. **Choose the music, then its source.** What the owner would play under it. No answer: dark techno with a blurred voice, never a cheerful tune ([which music](../../../docs/craft-sound.md#which-music)). A track the owner has the rights to: `npm run beats -- song.wav` finds its bars and proposes a window, and the film is built on that grid.
   ElevenLabs with a key and a budget: takes from `music-plan.json`. No key: `score.json` on the bundled CC0 recordings,
   or a `make.py` in which [the picture plays the drums](../../../docs/craft-sound.md#the-picture-plays-the-drums).
3. **One family of effects**, made of the film's own materials. If the world is paper, a click is paper. Dry and close.
   craft-sound has thirteen measured sounds to start from. A landing is a soft low note of the key, not a recording of the thing:
   literal knocks, slaps and hard clicks make a film feel cheap. Fix every line that says `SHARP`.
4. **One sound for one event.** Cues name events in `timing.ts`, never frames. Leave some events silent and write down why in `cues.json`.
   A line gets at most one sound, on the word that lands it, never one a word. [A picture that changes gets no effect](../../../docs/craft-sound.md#what-gets-a-sound). The music starts on frame 1, and the last note is still ringing on the last frame. `npm run check`
   fails a film whose music starts after 0.7 s and warns on a cue that taps a run of events a few frames apart.
5. `npm run sound -- <film>` makes, places, mixes and measures it all.
6. `npm run arc -- <film>` draws the loudness over time against the picture and lists what is flat, missing or cut off. Compare with `--ref` and your best reference.
7. **Listen.** `npm run listen -- <film>` says in words what the mix sounds like, without a key: which music, which mood, which instruments, and what is out of place beside professional launch films. If the words are not the ones you would have used, it is the wrong music, and the words "playful", "corporate" and "music box" mean start again. `npm run qa` grades nothing before this was done for the mix as it is. With a key, `npm run watch -- out/<film>/demo.mp4 "Only the sound: what feels early, late, doubled, harsh, cheap or empty? Give film times."` Then check each claim on
   the measurements.
8. After any change to the picture, run it all again.
9. **Music the owner likes stays.** Never rewrite it along with something else. If the picture outgrows it, reuse its bars, or ask first.

Finish at -14 LUFS with a true peak at or under -1 dBTP. Nearly half the films studied clip, and a few are so quiet they are lost on a phone.

Steps, formats and prices: [docs/07-sound.md](../../../docs/07-sound.md).
