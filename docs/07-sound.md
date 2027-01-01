# Sound: score, foley, sync and mix

Sound was the weakest part of the first film made this way: a dozen sounds sat 7 to 41 frames from the picture
([lessons](lessons.md#sound)). What fixed it, in order: a real score cut to the
film's bars, effects that belong to one family, every cue placed on a frame the picture really moves on, and a mixer that
keeps the low end steady while every important sound stays audible.

Plan what should sound, and where nothing should, with [craft-sound](craft-sound.md). This page is how to make it.

A coding agent cannot hear. Measure everything, and get a model that can listen (`npm run review` uses Gemini) or the
owner to check by ear.

The music comes from [the first of three places](craft-sound.md#which-music) that you can have. Everything after it is the same:

| | Music | Cost |
| --- | --- | --- |
| **A track of the owner's** | `--score track:<file>`, cut to the bars | nothing |
| **ElevenLabs** | `music-plan.json`, takes, cut to the bars | credits; needs `ELEVENLABS_API_KEY` and a yes |
| **A real track that is free to use** | `npm run music -- "<words>" --film <id>`, then `fit`, then `use <n>`, which writes `track.json`, the map and the credit | nothing; needs the internet once |

Two older ways are still there. The sampler plays your `score.json` on CC0 recordings of real instruments: it is as good as your arrangement, its instruments are few, and [Hourfold](../films/hourfold/README.md) ships with it. A film's own `make.py` is for a piece made of recordings in which [the picture plays the drums](craft-sound.md#the-picture-plays-the-drums). Neither may be a score of synths.

## One command

```bash
npm run sound -- <id>
```

It writes the events, makes or cuts the music, makes the effects, mixes, masters, checks every cue against the picture and
puts the result in `public/<id>/audio/mix.flac`, where the film plays it from. It needs `uv` and `ffmpeg`.

- `--score track`, `--score track:<file>`, `--score own`, `--score elevenlabs` or `--score samples` picks the music. Left out, it uses the track
  in `track.json` when there is one, then the film's own `make.py`, then ElevenLabs when the key is set and the film has takes, otherwise the sampler.
- `--foley takes` or `--foley models` picks the effects. `--take 3` tries another music take.
- It never spends credits. Takes are only made by the two commands below, and those ask first.
- It ends with an error when a cue is off its frame or cannot be heard, or when a picture event has no sound and no reason
  for it. The mix is still there to listen to.

A film's sound lives in `films/<id>/sound/`. `films/hourfold/sound/` is a whole set, and each format is explained at the top
of the tool that reads it.

| File | What it says | Read by |
| --- | --- | --- |
| `sfx-plan.json` | every effect, its event, its level and its reason ([launch-sfx](../.agents/skills/launch-sfx/SKILL.md)) | `plan.mjs`, which writes the next two into `out/` |
| `cues.json` | in older films: which sound plays on which picture event | `mix.py` |
| `foley.json` | in older films: the sounds to model | `foley.py` |
| `score.json` | the arrangement for the sampler | `score.py` |
| `make.py` | a piece arranged from recordings, called with `events.json` and the file to write, in place of `score.json`. Its events have the name of their shot in front: `main.drop`. [Moons](../films/moons/sound/make.py) has one. The effects stay in `sfx-plan.json` | `sound.mjs` |
| `track.json` | the free track the film uses: where it comes from, its tempo and who made it. `npm run music -- use <n>` writes it, and `npm run sound` fetches the file again when it is not there | `sound.mjs` |
| `music-plan.json` | the arrangement in words, for ElevenLabs | `compose.mjs` |
| `sfx.json` | the effect prompts, and the takes you picked | `sfx.mjs`, `foley.py` |
| `conform.json` | which bar of a track goes under which bar of the film | `conform.py` |

`npm run new` gives a film a small `score.json`, `music-plan.json` and `sfx-plan.json`, so it has sound from the first minute. They name the starter's events: when you name your own, change them there too.

## Before starting

- `timing.ts` with named events, and the plan's sound column: which instruments each place has, and where the bass is in or out.
- For a track the owner has the rights to: `npm run beats -- song.wav` finds its tempo and bars and proposes the window to build the film on. Do this before the plan.
- Either `ELEVENLABS_API_KEY` in the shell and a budget, or nothing. Never put the key in a file in the repo. If it is
  missing, say so and use the sampler: the film is not blocked.

## Steps

### 1. Events

`node tools/sound/events.mjs <id>` reads `films/<id>/timing.ts` and writes `out/<id>/events.json`: every event as a film
frame (in Hourfold `find.lock`, `find.hop.0`, `own.turn.2`). It stops with a list of problems if the timing has a gap, an overlap,
a cut off the beat or an event outside its shot, because a mix built on that is wrong everywhere. The shots animate from
the same numbers, so the sound follows the picture by construction.

### 2. Music with ElevenLabs

Write `music-plan.json`: sections in **bars**, what happens in each, styles to want and to avoid. `compose.mjs` turns bars
into exact lengths from `timing.ts` and refuses a plan that does not cover the film. A section is 3 seconds at least, so
two bars at 100 BPM. What to ask for: [which music](craft-sound.md#which-music). `npm run new` writes a plan in the default sound. Change its words to the film's own.

A section with `"voice": ["still running", "still running"]` has somebody say those lines. How the voice sounds goes in `styles` ("whispered woman's voice smeared through a vocoder, words barely understandable"). A section
without `voice` is asked for as an instrumental: there, avoid "singing", "lyrics" and "spoken word".

No key, but the ElevenLabs connector or its website? Paste the prompt from [which music](craft-sound.md#which-music) with your own tempo, words and length, download the takes, and use one with `--score track:<file>`.

```bash
node tools/sound/compose.mjs <id> --dry-run         # print the exact request, send nothing
node tools/sound/compose.mjs <id> --takes 3         # print the price and the balance, send nothing
node tools/sound/compose.mjs <id> --takes 3 --yes   # make them
```

The balance is read before and after. If it did not move, nothing was made, and the command says so and fails. Takes go to
`out/<id>/sound/takes/`, which is never committed.

- Make five to seven takes, one of them with `--model music_v1` for contrast. Only one take in seven had the right
  arrangement on the first film. Its seven takes cost about 10,000 credits. `compose.mjs` counts 900 a minute, as last
  measured, so a 50 s take is about 750: trust the price it prints and the balance, not this page.
- Measure each one, because a plan is a request and not a result:
  `uv run tools/sound/analyze.py out/<id>/sound/takes/music/take-1.mp3 --bpm 100`. It gives the real tempo, the downbeats,
  the key, and for every bar its loudness, low end, drums and the bars it could swap places with.
- Choose by arrangement first (the intro, drop, breakdown and peak the plan asks for), then by warmth. Write the number
  as `"pick"` in `music-plan.json`.
- A model sometimes sings where you asked for no voice. `node tools/sound/stems.mjs <id> 2` splits take 2 into stems and `node tools/sound/stt.mjs
  <vocal stem>` must find no words. Both spend credits, and only with `--yes`.

### An effect that nobody recorded, without a key

[earshot](https://github.com/Leonxlnx/earshot) makes a sound from plain words on your processor. What it makes is yours to use anywhere. It is not part of the kit: `uvx` fetches this one version when you call it, the first time in about a minute.

```bash
uvx --from git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05 earshot make "a paper sheet slides on a wooden table" --n 3 -o out/<id>/sound/takes/sfx/slide.wav
```

It says which design it took, where the hit is, and what it did not understand. Name the takes in `sfx.json`, `{"sounds": {"slide": {"pick": [1, 2, 3]}}}`, and `npm run sound -- <id> --foley takes` puts them on their frames like any other. Ask for the film's own material, for three takes of anything that plays more than once, and keep to
[one family](../.agents/skills/score-launch-film/SKILL.md). A set of ready-made whooshes and hits is what every film has.

### 3. Cut it to the film

`conform.json` maps film bars to track bars: `["2-10", 2]` lays the track's bars 2 to 10 under the film's, `["11:1-11:2",
null]` is two beats of silence, `"stop"` ends the music on a picture event: the hit on that beat is still played, and after it only the room rings, for as long as `"tail"` says. `conform.py` measures the track, cuts 10 ms
before the downbeats, crosses over in 8 ms where two bars were not neighbours, and levels the result. It never stretches,
and it refuses a track whose tempo is more than 1% off. It works the same on a licensed track or your own recording:
`npm run sound -- <id> --score track:song.wav`.

A song that `npm run music` found has its map already: `fit` looks for the passage, and `use` writes it. A map with one row is the best one: [the music is not broken](craft-sound.md#one-piece-of-music-never-broken) to follow the picture. Listen at every join it lists. Change the map, not the film, when one sounds wrong. When the owner cuts shots, write the
new map: never splice a hole.

### 4. The sampler

A stand-in, to have some sound from the first minute, and for a film that wants a few real instruments and nothing else. The music of a film is a song somebody made: steps 2 and 3, with a key or without.

`score.json` is an arrangement in plain text: chords by name, notes as `F4/2`, drums as `X..o-.x.`, then swells, filter
rides and hard stops. `score.py` plays it on the recordings in `assets/samples/` (credits in `assets/samples/CREDITS.md`)
with a player's timing, and the same file always gives the same audio. What made the biggest difference, by measurement and
by a listening model's notes:

- **Contrast.** Leave the bar before a drop thinner, and lead into it: one line of melody that runs across the bar line, harmony that wants to
  go home, a bass that walks there. A hard stop (`stops`) is for a picture that goes still. As a habit it is a hole: on the example film a tenth of a second of
  it, 24 dB down, was the one thing its owner heard. Four parts in the first
  groove and everything in the last one beats eight parts all the way.
- **Vary every two bars.** A drum line takes several bars in turn; write four that differ.
- **One short hook** with its own rhythm that comes back higher, not a new tune in each section.
- **Leave out what the library cannot do.** Bowed strings held for a bar sounded like a keyboard in every review that had them. Piano,
  plucked strings, upright bass and hand percussion do not.
- `uv run tools/sound/measure.py your-mix.wav reference.wav` shows tone per octave, punch, stereo width and loudness per
  bar side by side. Trust it over the arrangement in your head. `--picture <folder>` adds spectrograms.

### 5. Effects

**With ElevenLabs.** One entry in `sfx.json` per sound. A prompt is one object, one action, the material, then "close, dry":
"a palm-sized river stone set down once on a flat slate, one solid dry clack, close, dry".

```bash
node tools/sound/sfx.mjs <id> --dry-run
node tools/sound/sfx.mjs <id> --only "tap-*" --yes
uv run tools/sound/inspect_sfx.py <id>              # which takes are one clean hit, and which are three or a rumble
```

Then write `"pick": [2, 3]` beside each sound you like. About 40 credits a second.

**Without a key, or for any sound with no pick.** `foley.py` models it from `foley.json`: stone, paper, keys, felt, paint
roller, wind, slap, scrape, struck metal, plain tones and clicks, and any recording in `assets/samples`, in layers. Give a sound at least 3 variants
if it plays more than once. Impacts come out well. Paper, wind and wet paint are the weak ones: keep them short and quiet,
and make those first if you have credits for only a few.

**Rules for both.**

- One sound per visual moment, and a move may be silent. After delivery the owner removed the zip under the first film's
  only wipe, then a camera swish too, and liked it much better.
- Dry and close. The mixer puts every cue in the score's own room with `"room"`.
- Typing sits much lower than you think. It was called too loud in every review of both films, at every level tried.
- Only tune what really has a pitch, such as a bell or a pop. A stone with a clear note is a wood block.
- A cue never shares its moment with a drum hit that does the same job. Take the drum out of the score there.

### 6. Cues

A new film writes `sfx-plan.json` and nothing else for its effects: [launch-sfx](../.agents/skills/launch-sfx/SKILL.md) has the format, the five sounds and the limits. The rest of this step is the format underneath, for older films and for a film of pictures.

`cues.json` names events, never frames: `{"on": "find.hop.*", "play": "hop", "level": [-10, -9, -9, -9],
"class": "secondary"}`. Lists are dealt out over the matching events in order. The class says how far a cue must stand out and how
far the music dips for it: `hero`, `secondary`, `texture` or `key`. Move an event in `timing.ts` and its sound moves too. An
event that should be silent goes under `"silent"` with the reason.

### 7. The mix

`mix.py` lines up each sound's own hit with its event, splits the music at 300 Hz so the kick and bass never pump, dips the
rest for a moment under each cue, raises a masked cue within limits, and masters through a limiter. It writes the master to
`out/<id>/mix.wav`, a 3 dB louder version for social feeds, the music alone and the effects alone to `out/<id>/sound/`, and
`cues-placed.json` there: for every cue, its event, the event's frame, the frame its hit was found on by listening to the
audio again, and how far it stands out.

The film plays a FLAC. An AAC encoder adds a short silence in front, and not every player takes it off.

### 8. Look at the arc

`npm run listen -- <id>` is a pair of ears for an agent that has none. Two open models on this computer say what the sound is like ("techno music, futuristic, gears, a person breathing" for Moons, "playful children's piano music, a music box" for the kind of score an owner called too jolly), hold it against `**Music:**` in the brief, and compare the mix with professional launch films. It hears what it is, and not whether it is good.

`npm run arc -- <id>` draws loudness and the low, middle and high bands over the film's events, and lists what is flat, missing, cut off or silent by accident. `--ref film.mp4` lays your
best reference underneath. Check that the bass leaves and returns where the plan says, and that the music is thin in front of the biggest hit.

### 9. Prove the picture moves where the events say

`npm run check -- <id> --picture` renders small frames just before and after every event and flags events where nothing
changes. Fix the shot or the event until they agree. After any change to `timing.ts`, run `npm run sound` again. When a cue
must stay, design the new picture onto its frame.

## Gate

- `npm run sound -- <id>` ends without an error: no cue off its frame, none inaudible, no event forgotten.
- `npm run check -- <id>` passes: length within one frame, -14 LUFS within 0.5, true peak at or under -1 dBTP.
- Pull sound and picture around five or six events from the rendered film and see that they line up.
- `npm run listen -- <id>` names the music you meant, and does not call it computed. Then a model that hears, or the owner, has listened, and you checked each of its claims against a measurement before acting on it. A
  listening model is right about what bothers it and often wrong about why: it reported a missing low end that measured
  within half a dB of the reference.
- The credits spent and the source of the music are written down. If the mix holds generated or licensed audio, its licence
  allows what you are about to do with it, including putting the file in a public repo.

## Common mistakes

- One loop for the whole film. Build the score in chapters.
- Judging effects on their own. Judge their level only inside the mix.
