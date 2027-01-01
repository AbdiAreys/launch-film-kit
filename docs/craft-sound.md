# Craft: sound

What to write in the sound column of the plan. From 38 launch films with sound ([how we studied them](craft.md)), measured on the files. How to make and mix it is in
[07-sound](07-sound.md). Frames are at 30 per second.

## No effects, unless they ask

**A film has one real piece of music and no effects.** The owner of this kit heard clicks, pops, claps and deep falls that had all been planned, tuned and mixed by the pages below, and wrote: "the BANG the POP, its so unnecessary, stop it, it hurts to listen to". So in a film that nobody has asked more of: no click under a press, no pop under a card, no boom under the name, no riser, no whoosh.

**The music may hit.** It has a kick, hats and a bass, and it opens where the film does. We once took the bang out of the music as well: a soft kick with nothing over 700 Hz, no blow over 6 dB, 25 dB less in the ears' loudest range. Those limits threw out 31 of 31 professional takes, and what was left sounded, in the same owner's words, "horrible with just claude designed sound". A mix that hurts has an effect in it or is clipped. It does not have too good a drummer.

What follows here about hits and built sounds is for a film whose owner wants to hear them.

## What sound has to do

Viewers praise sound more exactly than anything else in a launch film, and they notice at once when there is none. Three things separate the films they praise:

1. **The bass is withheld, then given.** 19 of 38 films hold it back at the start, typically for about 5 seconds. Most of them take it out again later. This is the main way launch films build tension. Risers are
   not.
2. **The biggest hit has room in front of it, and the room is played.** After a gap, a hit rises 25 to 36 dB above what came before. Inside running music it rises 3 to 17. So the music is thin there: the drums and the bass leave for a few beats, and something rings on. It is written that way. [Nobody cuts it into a track](#one-piece-of-music-never-broken).
3. **A dry hand in a wet world.** Clicks, keys and taps are close and dry. Echo belongs to chords, big moves and the mark.

More sounds do not help. In 12 of 16 pairs we measured, the passage our breakdowns praised was quieter than the one they faulted.

## Which music

Ask the owner, in the first message: what would they play under this film? Write the answer in `brief.md` as `**Music:**`. Nothing dates or cheapens a film for a serious product like a cheerful tune nobody asked for.

**Somebody has to have played it.** Take the first of these that you can have:

1. **The owner's own track,** or one they have the rights to.
2. **ElevenLabs,** with a key or the connector and their yes to the price. The prompt is below.
3. **A real track that is free to use.** `npm run music -- "dark minimal techno" --film <film>` looks through two archives of artists who allow it, with their name (CC BY) or without (CC0). It measures each one and puts the best first. `npm run music -- fit --film <film>` then looks through all of them for the passage that goes up and down with [the plan of the film](rhythm.md#the-plan) and comes back on its peak, in one piece. `npm run music -- use 3 --film <film>` takes number 3 into the film and writes the credit, which goes wherever the film goes. Listen to three before you take one: `npm run listen -- out/music/<file>`.

**Never a whole score made in code.** We made five, from sines, noise and filters. A listening model put them at 11 to 64% "real", the three films whose sounds had been recorded or produced at 92 or more, and 21 of 22 passages from real electronic songs at 47 or more. Measured beside 31 takes and 22 launch films, the middle of our mix never let go between two notes, half of what it had from 2 to 8 kHz was bare tones, and every bar came back the same. Mending one of these at a time changed nearly nothing. A `make.py` may arrange recordings, as [Moons](../films/moons/README.md#the-sound) does with a singer of 1919 and a deck of cards. `npm run listen` fails a mix that sounds computed.

**With no answer, it is dark techno.** The owner of this kit turned down two scores of marimba and plucked strings as too jolly and picked this sound as the default:

> Slow heavy mechanical techno, exactly 112.5 BPM, 4/4, F minor. Thick four-on-the-floor kick from the very first beat, steady sixteenth-note analogue bass pulse like a train on rails, metallic percussion loop,
> crisp hats, a low distorted synth drone, no melody. A woman's voice, close and whispered, then smeared through a vocoder, delay and long reverb so the words can barely be made out; the voice is a texture inside
> the rhythm, never a sung chorus. Dark, confident, hypnotic, clean expensive club production. Full groove within the first two bars, one bare breakdown past the middle with only the drone and the voice,
> then the heaviest section last. No piano, no marimba, no plucked strings, no bells, no uplifting chords, no hand claps.

- **Your tempo, not this one.** Say the film's own BPM and drop the word "slow" when it is fast. At 150 it still works.
- **The voice says two or three words of the film's own,** so blurred that somebody has to listen twice. Give it four to six short lines. Lay the clearest one under the same line on
  screen: a voice that breathes "nobody noticed" as those words appear is worth more than any effect.
- **Ask for the breakdown and the last hit in words.** Half the takes run flat from end to end. Take the one with a shape.
- **For a free track, search for the same words:** dark, minimal, hypnotic, techno, and the film's tempo. Leave out what the models call chiptune, playful, happy or children. If somebody sings, have a speech model write the words down and read them: the song that fitted one of our films best was about something else entirely.
- **Two films must not sound the same.** Another artist, another key, another shape.

**Playful music** (marimba, plucked strings, ukulele, whistling, bells, claps on two and four, a major key) is for a film whose owner asks for it, as in `films/press`. Then
the brief says `**Music:** playful`.

## Plan the arc

| Arc | Timeline that works | Good for |
| --- | --- | --- |
| **Held bass** | 8 bars with no low end, the last second emptier still, bass on bar 9. Take it away once more before the last act | A build to one reveal |
| **Cold open, then the wall** | Up to 0.7 s of silence, 6 s of one instrument, then everything | A product with attitude |
| **Room, then record** | 6 s of real room tone as the bed (in the bed, not as scattered cues), 0.3 s of nothing, then the track | Physical worlds |
| **Ticks become the beat** | A quiet pad from frame 1, one tick, four ticks, then bass under the same ticks | Type-led films |
| **Chapters** | Light, full, thin, no bass, peak, one chord | Films over a minute |
| **Breakdown on the product** | The beat stops when the interface opens and only its own clicks remain. Bass returns on the result | Demos |

Rules under all of them:

- **The bed starts on the first frame.** Music (or a room tone that plays the part of music) is there from frame 1, and what
  is held back is the bass and the drums, not the whole score: a pad, a pulse, the motif on its own, high-passed at about
  180 Hz, 6 to 10 LU under the body, rising into the first drop. Nearly every film we measured has music from the top
  (one has no music at all); a film that opens on silence with a few effects over it sounds unfinished. A silence on purpose may last 0.7 s at most, broken by one hit. `npm run check` fails
  a film whose music starts later than that, and warns when the first 2.5 s are more than 14 LU under the rest.
- **To thin music, take out the low end and keep the top.** Open a high-pass at about 150 Hz. The "music through a wall" sound is the opposite, and models
  report it in films where the top never went away. Use it only for a thing that is being switched on, and open it in 8 to 12 frames.
- **A full stop is written, or there is none.** One in a film at most, 0.5 to 0.7 s, in music that was composed with it. [In a track, none](#one-piece-of-music-never-broken).
- **The loudest moment is the main reveal.** In the 21 films where we placed it, it fell on the logo twice.
- **Choose how cuts meet the beat** ([craft-edit](craft-edit.md)): every cut, or only three to six section changes.

## Gaps

What a rest says when it is part of the music. This is for music you write, and not for a finished track.

| Length | What it says |
| --- | --- |
| 125 to 250 ms (4 to 8 frames) | Punctuation. The next downbeat feels louder |
| 300 to 600 ms (9 to 18 frames) | A change of act |
| 0.7 to 1 s | Everyone notices. A failure, or a decision |
| 1.2 s | Empties the room before the biggest reveal |

The floor of a good gap is about -40 to -49 dB, the tail of what came before. Digital zero sounds like a fault except between two dry ticks.

## Inside a hit

| Layer | Where | Level |
| --- | --- | --- |
| Body | A sine falling from 90 to 45 Hz in 60 ms | 0 dB, the loudest |
| Weight | 120 to 500 Hz | 7 to 15 dB under |
| Contact | 500 Hz to 4 kHz | 15 to 30 dB under |
| Air | Above 6 kHz | 25 to 35 dB under, or more if it is liquid, paper or glass |

- Full level in 7 to 26 ms.
- **A punch** is 10 dB down after 60 to 220 ms. **An ending** takes 0.75 to 3.3 s.
- Keep the body in the middle of the stereo field.
- Phones cannot play 45 Hz. Put a quiet layer near 148 Hz in every hit that matters, then check it through a 150 Hz high-pass.

## Thirteen sounds you can build

`foley.py` makes all of these, with no key and no library. Put an entry in `films/<film>/sound/foley.json` and change the numbers until the sound belongs to your film. Most shapes
were measured, and the layers are our reading of them. The film's own material comes first: if its world is paper, the click is paper.

```json
"hit": {"variants": 1, "layers": [
  {"make": "tone", "from": 90, "to": 45, "glide": 0.06, "rise": 0.012, "fall": 0.13},
  {"make": "tone", "from": 180, "to": 148, "glide": 0.06, "rise": 0.01, "fall": 0.09, "gain": -11},
  {"make": "click", "low": 500, "high": 4000, "fall": 0.012, "gain": -18, "delay": 0.004}]},
"pop": {"variants": 3, "layers": [
  {"make": "tone", "from": 355, "to": 480, "glide": 0.07, "rise": 0.012, "fall": 0.027},
  {"make": "click", "low": 700, "high": 5000, "fall": 0.002, "gain": -14}]},
"boom": {"variants": 1, "make": "tone", "to": 37, "rise": 0.06, "fall": 3.3,
  "partials": [[1, 0], [4, -9], [6, -9], [8, -12], [12, -16]]}
```

| Sound | Build | Where it goes |
| --- | --- | --- |
| **Hit** | Above | A cut to the main claim, after a gap |
| **Boom** | Above. Everything else drops 20 dB in 100 ms and stays down for half a second first | The one biggest change of picture |
| **Pop** | Above, dry | The frame a control changes state. The same pop every time, and for nothing else |
| **Tick** | `click` 700 to 3000 Hz, rise 0.002, fall 0.008 | Type on cuts, with nothing around it |
| **Dial** | `click` 4000 to 16000 Hz, fall 0.012, with a small `tone` at 200 Hz | One per notch crossed, from the animated value, never a loop |
| **Press and release** | Two `click` layers, 4 to 6 ms each, 0.12 s apart, the second 4 dB lower | The decisive click. Take the rhythm out 0.8 s before and bring the band back 0.24 s after |
| **Switch, hole, chord** | A dry click with a low knock, 9 empty frames, then `tone` on the key's root with rise 0.03 and fall 0.35 | Parts meet, then the name |
| **Heartbeat** | `tone` at 38 to 60 Hz, rise 0.012, fall 0.05, a glass tick 20 dB under, a soft octave near 90 Hz | Three messages arriving, 1.3 s apart |
| **Power off** | A 1 ms snap, `tone` 245 to 170 Hz with glide 0.18 and fall 0.16 | The old way is switched off |
| **Bubbles** | `felt` or `tone` on five rising notes of your key, uneven, inside 1.1 s | Items that answer one by one |
| **Typing** | `key`, about 8 a second with gaps of 70 to 215 ms, at most one per letter, last one on the last letter | The brand's own sentence, and again at the end |
| **The joke room** | One sound in a huge space while every other sound in the film is dry, then one dry click | The single surprise |
| **Mark** | `tone` at 37 Hz with partials at 73 and 148 Hz, rise 0.1, fall 0.75, under a chord | The frame the mark turns solid |

## One piece of music, never broken

**One track, played once, from the first frame to the last. The picture is cut to it.** We tried it the other way round in Moons: the music held its breath on the press, repeated a beat faster and faster with a wheel, stopped dead with it and came back. On paper every move had its sound. Its owner said "still choppy and not seamless".

| The picture | What to do | Not this |
| --- | --- | --- |
| A press that sets everything off, a new world | Put it on the first beat of a bar where the track opens by itself: the drums, the bass or the voice come in | A gap before it, a stop, a drop made with an edit |
| Something runs faster and faster | Let it run through one bar, and stop it on a beat | A beat that is caught and repeated |
| It stops, and somebody reads | The band plays on | A cut to silence |
| [The climax](pictures/level.md#go-out-on-the-climax) | A bar or two of everything at once, on the frame where the light comes. Before it a roll that doubles its speed, the low end left out for one beat, and the music a step back, so that the light is a step forward | The fullest bar early, and one long chord for the end |
| The name | In the climax, and then the last chord with the room it was played in | The music faded in the middle of a bar |

- **Choose the part of the track before you time a shot.** Find a stretch that is as long as the film and opens up where the film does, and lay the grid on its bars (`npm run beats -- song.wav`). Then the drop you need is one somebody played.
- **If the track is too long, use one stretch of it.** Joining two is a last resort: on a bar line, where the same chord and the same drums meet, and never where the picture changes too.
- **Check that nothing breaks.** Listen with your eyes shut. If you can point at a frame where something was edited, move the picture and give the music back.
- A silence belongs in a film whose music was written with it. Then it is in the score, and not in the mix.

A sung or spoken word may land on its picture, once: "blue" on the frame where the blue one comes out. Keep the low end in the middle and in the key of the track.

## The picture plays the drums

The other half of the rule above. The music does not stop for the picture, so the picture joins the music: **what you see is what the band plays on.** This is how the present cut of [Moons](../films/moons/README.md#the-sound) is made, after its owner asked for the sound to be designed again from nothing. They have not judged it
yet, so learn the method and keep your own ear.

1. **Make one drum kit out of what is on the screen.** Moons is made of paper, so it is cards: put down, slid, flicked, riffled. Take real recordings, start each at its attack, cut it to 30 to 120 ms and take the lows out. A short dry click is a drum. Something round and pitched that drops is a plop.
2. **The changes of picture are strokes in its pattern.** Each one falls on the frame, and the same sounds keep the groove going in between. A sound that is heard once is an effect laid on top. The same sound in a pattern is the music, and that is the whole difference.
3. **Kick and bass from the first frame, and they never leave.** Without a beat to hear, a picture that lands on the beat lands on nothing.
4. **Each thing that is asked for adds a layer, and nothing is taken away.** More movement opens the drums, a love song brings the singer, a colour brings the strings. The film grows, and there is no drop to edit.
5. **Count a moving thing from the picture.** The card in the teeth of the wheel ticks where the wheel's own curve passes a tooth, so it runs when the wheel runs and stops dead with it.
6. **Give the melody the largest picture.** The leap of an octave falls on the frame where the heart closes.

The kit has the recordings (`card-*`, `sheet-*`, `page-*`, `riffle`, `place-*`, wood, stone, switches, all CC0). A sound like this is one script, [make.py](../films/moons/sound/make.py): `npm run sound` plays the film's own `sound/make.py` when it has one, and it reads every frame from `timing.ts`. Raise the drums until `sounds a second` in `npm run bar`
is inside the studied range: in Moons they were first so far under the kick that nobody would have heard them.

### An old voice

An old picture is taken apart and moved by the product. A recording can be too. Moons has one singer on a disc of about 1919: her longest notes, laid on top of each other, are the choir, and single notes of hers are the melody.

- **Find one** in the [National Jukebox](https://www.loc.gov/collections/national-jukebox/) or among the 78s of the [Internet Archive](https://archive.org/details/georgeblood). In the United States a recording is free 100 years after it was published, and older ones already are. Look up the song as well, the music and the words, and in the countries where the film will be seen:
  many of them count 70 years from the death of the writer. Write what you found in `credits.md`.
- **Take her out of the orchestra** with a separation model such as Demucs, on a machine that may do heavy work.
- **Measure before you choose.** Pitch, tuning and loudness of every note, and the key. Then the music is written in her key, and not the other way round.
- **Use held vowels.** Cut after the consonant, tune by a few hundredths, stretch by a quarter at most, and let one note run into the next. No word is left, which is also what a blurred voice should sound like, and words that are still protected are not used.
- **Put everything in the same room.** One reverb for her, the keys and the cards.

## The hit is on the beat

The owner of Moons said "movements are not on beat" of a cut in which every move began on one. **What people see as the beat is the hit and not the start:** the frame where a picture changes, where something that flies stops, where a burst leaves. It came 5 to 14 frames after the beat.

- **Write the hit into `timing.ts`, and count the start back from it.** Every landing is on a beat, a half or a quarter.
- **Take a beat that halves.** 16 frames (112.5 BPM) gives 8, 4 and 2. 20 (90 BPM) gives 10 and 5, and 12 (150 BPM) gives 6 and 3. With an odd one, half a beat falls between two frames.
- **What goes on turning pushes on every beat:** `pulse()` in `src/engine/motion.ts`.
- **Do not change a drawing every second frame beside things that glide.** It reads as a fault, "an unnatural movement". Turn it smoothly, one step to a beat.

## What gets a sound

**A picture that changes has no effect laid on it.** Not a tick, not a plop, not a rustle on top of a track: cut it on the music and let the music be the sound, or let it be [a stroke of the music's own drums](#the-picture-plays-the-drums). We put a small plop on every swap in a film whose owner liked the picture, and they called the effects "really bad". What is left is a short list: the press, soft keys, and
one long low tone under each of the two or three largest changes. Try the film with none of them first: [Moons](../films/moons/README.md#the-sound) has no cue at all. `npm run check` stops a cue that sounds on every picture of a [burst](pictures/plates.md#a-burst).

Give a sound to a change of state, a landing and a press. Leave drifts, fades, hovers and small staggers silent: one sound for a group of cards, not one each. Every sound
in an act comes from one family of material, and the family may change when the act does.

**A landing is a note, not a knock.** Real stone on stone, a slap or a hard click on every landing makes a good picture feel cheap,
however well it is synced. Give the landing a soft low note of the score's key: full level in 5 to 12 ms, contact at least 10 dB under the body, little
above 3 kHz. Let the material be a trace on top, or leave it out. If the film still works with the sound muted to music only, that effect was decoration: lower it or cut it.
`npm run sound` prints `SHARP` for a hero or secondary sound that is at full level in under 2 ms with its contact within 10 dB of its body. Change it, or write why you keep it under
`"sharp"` on the cue, after someone has heard it in the film.

```json
"rest": {"variants": 3, "eq": ["lp 1600"], "layers": [
  {"make": "tone", "from": 98, "to": 87.3, "glide": 0.05, "rise": 0.012, "fall": 0.25},
  {"make": "felt", "note": "F", "size": 0.8, "gain": -7}]}
```

**Words get no sound of their own.** A line arriving word by word is one idea, and the music carries it; a tap on every
word turns it into typing. In the onset test only one studied film measurably hits every word, and there each word is
its own shouted full-screen cut on the beat (motion study, move 3). Three more films are said to by a model's breakdown
only, and those claims matched measured sound no better than chance. Give a line at most one sound, on the word that
lands the idea, and usually none.

**A sound may start before its picture:** a touch 1 to 2 frames, a voice 6 to 9, a whoosh 5 to 6, a new world 8 to 12. Tails run on across the cut. That overlap is what makes
two shots feel like one place.

**Sync:** clicks land on the frame, or up to one after. A heavy low hit may sit 2 to 5 frames behind its cut, which reads as weight. Keep the same offset all through the film.

## A voice

Speech should stand 12 to 24 dB above what is left between its words, in the 300 Hz to 4 kHz band. Take instruments out of that range rather than turning the music down.
Stop the voice when the product starts to act, and let the interface answer.

## Endings

The last chord comes after [the climax](pictures/level.md#go-out-on-the-climax) and never instead of it. Then 2 to 5 s of fade, then 0.3 s or more of true silence. Or an exact loop. Write down which. Do not cut a sound off on the last frame.

## Checks

`npm run arc -- <film>` measures several of these and `npm run check` the first two. Look at the rest yourself.

| Check | Aim |
| --- | --- |
| Loudness | -14 LUFS. 13 of 38 films were either over -11 or under -20 |
| True peak | -1 dBTP or lower. 17 of 38 films went over 0 |
| Loudness range | 4 LU or more |
| First sound | By 0.15 s, or after a deliberate 0.4 to 0.7 s |
| No bass | At least one stretch of a second or more before the last act |
| Gap before the biggest hit | 125 to 600 ms, 20 dB down or more |
| Edge | No `SHARP` line from `npm run sound` |
| A person played it | `npm run listen` does not say that it sounds computed |
| The last hit | Still heard through a 150 Hz high-pass |

**Do not trust a model that says what it hears.** Ours heard silence at a film's loudest point, muffled music that was bright, beats the cuts did not follow, and interface pops at
quite the wrong level. Ask it what bothers it, and where. Then measure.
