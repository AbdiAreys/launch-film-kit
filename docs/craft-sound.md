# Craft: sound

What to write in the sound column of the plan. From 38 launch films with sound ([how we studied them](craft.md)), measured on the files. How to make and mix it is in
[07-sound](07-sound.md). Frames are at 30 per second.

## What sound has to do

Viewers praise sound more exactly than anything else in a launch film, and they notice at once when there is none. Three things separate the films they praise:

1. **The bass is withheld, then given.** 19 of 38 films hold it back at the start, typically for about 5 seconds. Most of them take it out again later. This is the main way launch films build tension. Risers are
   not.
2. **The biggest hit has a hole in front of it.** After a gap, a hit rises 25 to 36 dB above what came before. Inside running music it rises 3 to 17. The size comes from the hole.
3. **A dry hand in a wet world.** Clicks, keys and taps are close and dry. Echo belongs to chords, big moves and the mark.

More sounds do not help. In 12 of 16 pairs we measured, the passage our breakdowns praised was quieter than the one they faulted.

## Which music

Ask the owner, in the first message: what would they play under this film? Write the answer in `brief.md` as `**Music:**`. Nothing dates or cheapens a film for a serious product
like a cheerful tune nobody asked for.

**With no answer, it is dark techno.** The owner of this kit turned down two scores of marimba and plucked strings as too jolly and picked this sound as the default:

> Slow heavy mechanical techno, exactly 112.5 BPM, 4/4, F minor. Thick four-on-the-floor kick from the very first beat, steady sixteenth-note analogue bass pulse like a train on rails, metallic percussion loop,
> crisp hats, a low distorted synth drone, no melody. A woman's voice, close and whispered, then smeared through a vocoder, delay and long reverb so the words can barely be made out; the voice is a texture inside
> the rhythm, never a sung chorus. Dark, confident, hypnotic, clean expensive club production. Full groove within the first two bars, one bare breakdown past the middle with only the drone and the voice,
> then the heaviest section last. No piano, no marimba, no plucked strings, no bells, no uplifting chords, no hand claps.

- **Your tempo, not this one.** Say the film's own BPM and drop the word "slow" when it is fast. At 150 it still works.
- **The voice says two or three words of the film's own,** so blurred that somebody has to listen twice. Give it four to six short lines. Lay the clearest one under the same line on
  screen: a voice that breathes "nobody noticed" as those words appear is worth more than any effect.
- **Ask for the breakdown and the last hit in words.** Half the takes run flat from end to end. Take the one with a shape, or make the shape when you cut it: no low end in the quiet scene, one empty beat before
  the biggest moment, the biggest hit on the name.
- **Two films must not sound the same.** Change the key, the metal, the words and the shape.

**Playful music** (marimba, plucked strings, ukulele, whistling, bells, claps on two and four, a major key) is for a film whose owner asks for it, or whose world is a toy or a treat, as in `films/press`. Then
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
- **One full stop per film,** 0.5 to 0.7 s, for the moment that deserves it.
- **The loudest moment is the main reveal.** In the 21 films where we placed it, it fell on the logo twice.
- **Choose how cuts meet the beat** ([craft-edit](craft-edit.md)): every cut, or only three to six section changes.

## Gaps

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

## The music makes the move

The best answer to a big change of picture is the music changing with it. Then the film has one sound, and nothing in it sounds laid on top. Choose the frames first, then do this to the track or write it in `score.json`:

| The picture | The music |
| --- | --- |
| Something is found, asked for, got ready | Behind a wall: a low-pass that opens slowly, no kick, or a kick from the next room |
| A press that sets everything off | A breath of nothing, 40 to 60 ms, that ends one frame after the press. Then all of it, on that frame |
| Something runs faster and faster | One beat of the track, caught, and repeated: half, quarter, eighth. Raise it a little each time and take the floor out |
| It stops dead | Every dry sound is cut on that frame. Leave the room it was played in, and nothing else, for as long as somebody has to read |
| It comes back | The next chord backwards into the frame, then the beat |
| A choice, a close look | The low-pass shuts for a beat, and opens on the answer |
| The name | The widest bars of the track, and a last note that is over on the last frame |

A sung or spoken word may land on its picture, once: "blue" on the frame where the blue one comes out. Keep the low end in the middle and in the key of the track, and let it come and go: a film whose bass never leaves has no drop.

## What gets a sound

**A picture that changes has no sound of its own.** Not a tick, not a plop, not paper: cut it on the music and let the music be the sound. We put a small plop on every swap in a film whose owner liked the picture, and they called the effects "really bad". What is left is a short list: the press, soft keys, and
one long low tone under each of the two or three largest changes. Try the film with none of them first: [Moons](../films/moons/README.md#the-sound) has no cue at all. `npm run check` stops a cue that sounds on every picture of a [burst](plates.md#a-burst).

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

A chord as the name appears, 2 to 5 s of fade, then 0.3 s or more of true silence. Or an exact loop. Write down which. Do not cut a sound off on the last frame.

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
| The last hit | Still heard through a 150 Hz high-pass |

**Do not trust a model that says what it hears.** Ours heard silence at a film's loudest point, muffled music that was bright, beats the cuts did not follow, and interface pops at
quite the wrong level. Ask it what bothers it, and where. Then measure.
