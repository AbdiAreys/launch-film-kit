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
3. **Plan the effects with [launch-sfx](../launch-sfx/SKILL.md).** They are felt and hardly heard, each has a written reason, and they never share a moment with a drum or a rise that does the same job. The older films in this repo have `cues.json` and `foley.json` instead, and the mixer reads both.
4. **The music starts on frame 1,** and the last note is still ringing on the last frame. `npm run check` fails a film whose music starts after 0.7 s.
5. `npm run sound -- <film>` makes, places, mixes and measures it all.
6. `npm run arc -- <film>` draws the loudness over time against the picture and lists what is flat, missing or cut off. Compare with `--ref` and your best reference.
7. **Listen.** `npm run listen -- <film>` says in words what the mix sounds like, without a key: which music, which mood, which instruments, and what is out of place beside professional launch films. If the words are not the ones you would have used, it is the wrong music, and the words "playful", "corporate" and "music box" mean start again. `npm run qa` grades nothing before this was done for the mix as it is. With a key, `npm run watch -- out/<film>/demo.mp4 "Only the sound: what feels early, late, doubled, harsh, cheap or empty? Give film times."` Then check each claim on
   the measurements.
8. After any change to the picture, run it all again.
9. **Music the owner likes stays.** Never rewrite it along with something else. If the picture outgrows it, reuse its bars, or ask first.

Finish at -14 LUFS with a true peak at or under -2 dBTP, which leaves room for the encoder (-1 in the older films). Nearly half the films studied clip, and a few are so quiet they are lost on a phone.

Steps, formats and prices: [docs/07-sound.md](../../../docs/07-sound.md).
