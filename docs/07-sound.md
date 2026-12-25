# Sound: score, foley, sync and mix

Sound was the weakest part of the first film made this way: a dozen sounds sat 7 to 41 frames from the picture
([lessons](lessons.md#sound)). What fixed it, in order: a real score cut to the
film's bars, effects that belong to one family, every cue placed on a frame the picture really moves on, and a mixer that
keeps the low end steady while every important sound stays audible.

Plan what should sound, and where nothing should, with [craft-sound](craft-sound.md). This page is how to make it.

A coding agent cannot hear. Measure everything, and get a model that can listen (`npm run review` uses Gemini) or the
owner to check by ear.

There are two ways to make the sound, and they share everything after the music and the effects exist:

| | Music | Effects | Cost |
| --- | --- | --- | --- |
| **ElevenLabs** (the main path) | `music-plan.json`, takes, cut to the bars | `sfx.json`, takes, the best ones picked | credits; needs `ELEVENLABS_API_KEY` |
| **Sampler** (no key) | `score.json` played on CC0 recordings | `foley.json`, modelled from physics and noise | nothing |

The sampler is a real way to finish a film, and it is how the example film in `films/hourfold` ships. Its ceiling is lower:
it plays what you write, so it is as good as your arrangement, and its instruments are few.

## One command

```bash
npm run sound -- <id>
```

It writes the events, makes or cuts the music, makes the effects, mixes, masters, checks every cue against the picture and
puts the result in `public/<id>/audio/mix.flac`, where the film plays it from. It needs `uv` and `ffmpeg`.

- `--score elevenlabs`, `--score samples` or `--score track:<file>` picks the music. Left out, it uses ElevenLabs when the
  key is set and the film has takes, otherwise the sampler.
- `--foley takes` or `--foley models` picks the effects. `--take 3` tries another music take.
- It never spends credits. Takes are only made by the two commands below, and those ask first.
- It ends with an error when a cue is off its frame or cannot be heard, or when a picture event has no sound and no reason
  for it. The mix is still there to listen to.

A film's sound lives in `films/<id>/sound/`. `films/hourfold/sound/` is a whole set, and each format is explained at the top
of the tool that reads it.

| File | What it says | Read by |
| --- | --- | --- |
| `cues.json` | which sound plays on which picture event | `mix.py` |
| `foley.json` | the sounds to model | `foley.py` |
| `score.json` | the arrangement for the sampler | `score.py` |
| `music-plan.json` | the arrangement in words, for ElevenLabs | `compose.mjs` |
| `sfx.json` | the effect prompts, and the takes you picked | `sfx.mjs`, `foley.py` |
| `conform.json` | which bar of a track goes under which bar of the film | `conform.py` |

`npm run new` gives a film a small `score.json`, `foley.json` and `cues.json`, so it has sound from the first minute.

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
two bars at 100 BPM. Always avoid "singing", "lyrics", "words" and "spoken word".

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
- A model sometimes sings. `node tools/sound/stems.mjs <id> 2` splits take 2 into stems and `node tools/sound/stt.mjs
  <vocal stem>` must find no words. Both spend credits, and only with `--yes`.

### 3. Cut it to the film

`conform.json` maps film bars to track bars: `["2-10", 2]` lays the track's bars 2 to 10 under the film's, `["11:1-11:2",
null]` is two beats of silence, `"stop"` ends the music on a picture event. `conform.py` measures the track, cuts 10 ms
before the downbeats, crosses over in 8 ms where two bars were not neighbours, and levels the result. It never stretches,
and it refuses a track whose tempo is more than 1% off. It works the same on a licensed track or your own recording:
`npm run sound -- <id> --score track:song.wav`.

Listen at every join it lists. Change the map, not the film, when one sounds wrong. When the owner cuts shots, write the
new map: never splice a hole.

### 4. Music without a key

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

### A voice-over

Optional. **Offer it once, in the first message to the owner, and never add one without a yes.** Say what is there on this computer and what each costs, like this:

> Do you want somebody to speak over the film? I can do a news reader, a calm narrator, a film-trailer voice, or you. ElevenLabs is set up here: about 40 words cost about 250 characters of your credit. There is also a free
> voice that runs on this computer and sounds plainer. Without one, the words on screen carry it.

If the owner asked you to run without stopping, there is no voice. Say in the last message that one can be added.

| What makes it | When | How |
| --- | --- | --- |
| **ElevenLabs** | `ELEVENLABS_API_KEY` is set | `npm run voice -- voices news` lists voices that fit a word. Then `npm run voice -- <film>` prints the price, and `--with elevenlabs --yes` spends it |
| **Any other voice tool you have** | A connector or a service in your own tool list: another voice service, a media catalogue | Make each line there, save it as `films/<film>/sound/voice/<line>.wav`, then `--with files` |
| **The owner** | They like the idea | They read the lines into a phone, one file for each. `--with files` |
| **This computer** | Always, with `uv` | `--with local`: an open model (Kokoro, Apache 2.0). Free, no key. Good for a draft, and good enough for a short film |

**Which voice.** Take the kind the person named. When they leave it to you: a news anchor for a dark or [surreal](directions.md#surreal) film, close to the microphone, level, never acting; a person from the trade for a practical one; for a film where the motion leads, none. Listen to three before you choose, and
to the whole line, not to its first word.

**Write it for the ear.** One person speaking calmly, in sentences of 2 to 9 words. In 132 launch films that we measured, 73 have a speaker. The middle one says 2.1 words for each second of film, and starts within half a second.
Leave more room than that when things flash: about 1.2 words a second. The picture shows the thing, and the voice says why it matters. They never say the same thing at the same time, except the one line that is written large.
The last words are the words on the last card.

1. Put each line on a picture event of its own (`say: 12`) and write `sound/voice.json`. `npm run voice -- <film>` says how long each line takes before anything is made.
2. Make it. The tool listens to every take, compares it with the script and writes the frame of every word to `sound/voice-words.json`. `<Said>` in `src/engine/collage.tsx` puts words on screen on those frames.
   A name that is read wrong gets a `"say"` spelling. The screen keeps the right one.
3. `npm run sound -- <film>`. The music goes down while somebody speaks and comes back between lines, and the effects step back with it. `UNCLEAR` means that the score is too full there: take instruments out, rather than turning it down.
   In `cues.json`, the voice is the sound of its own event, so list that event under `silent` with that reason.

Never copy the voice of a real person who has not said yes, and never let a made voice claim to be a journalist, a customer or a station that exists. Write in `voice.json` where the voice comes from and why the film may use it.
Commercial use of ElevenLabs needs a paid plan.

### Recorded sounds and music

`npm run sounds -- search door door closing` finds recordings that ask for no more than a credit, and `get` puts one in `films/<id>/sound/found/` and where the mixer looks. `--music` finds music, for `--score track:<file>`. [Other places](assets.md#places-without-a-command) have thousands more. A real recording under a
modelled sound is often what makes a place feel real: a room, a street, rain.

### A recording under the whole film

When the picture is made from a sound (birds, an engine, a room, a voice memo), that sound is a track of its own, as long as the film, and the music makes room for it. In `cues.json`:

```json
"recording": {"file": "public/churr/audio/birds.wav", "lufs": -19, "duck": 4, "room": -14}
```

`lufs` is how loud it is, `duck` how many dB the music above 300 Hz goes down while it sounds, and `room` how much of the score's own room it gets, so that both were recorded in one place. [Churr](../films/churr/README.md) draws everything on its screens from such a track.

### 8. Look at the arc

`npm run arc -- <id>` draws loudness and the low, middle and high bands over the film's events, and lists what is flat, missing, cut off or silent by accident. `--ref film.mp4` lays your
best reference underneath. Check that the bass leaves and returns where the plan says, and that the biggest hit has a hole in front of it.

### 9. Prove the picture moves where the events say

`npm run check -- <id> --picture` renders small frames just before and after every event and flags events where nothing
changes. Fix the shot or the event until they agree. After any change to `timing.ts`, run `npm run sound` again. When a cue
must stay, design the new picture onto its frame.

## Gate

- `npm run sound -- <id>` ends without an error: no cue off its frame, none inaudible, no event forgotten.
- `npm run check -- <id>` passes: length within one frame, -14 LUFS within 0.5, true peak at or under -1 dBTP.
- Pull sound and picture around five or six events from the rendered film and see that they line up.
- A model or the owner has listened, and you checked each of its claims against a measurement before acting on it. A
  listening model is right about what bothers it and often wrong about why: it reported a missing low end that measured
  within half a dB of the reference.
- The credits spent and the source of the music are written down. If the mix holds generated or licensed audio, its licence
  allows what you are about to do with it, including putting the file in a public repo.

## Common mistakes

- One loop for the whole film. Build the score in chapters.
- Judging effects on their own. Judge their level only inside the mix.
