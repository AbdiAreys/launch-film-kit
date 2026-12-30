---
name: launch-sfx
description: Decide whether a launch film in this repo gets sound effects at all, and make the few it may have. The default is none. Use when a film's sound bangs, pops, clicks or hurts, when somebody asks for clicks, whooshes or sound design, or when effects have to be taken out. Don't use for the music itself, a voice, or games.
---

# No effects, unless they ask

**A film has no effects.** The owner of this kit heard every sound below, planned and mixed as this page says, and called them bangs and pops that hurt ([nothing strikes](../../../docs/craft-sound.md#nothing-strikes)). The music carries the film. Write this and stop reading:

```json
{"cues": [], "silent": {"main.*": "the music carries every change by itself"}}
```

If somebody says that a film bangs, pops or hurts, take **all** effects out first, then look at the music: `npm run sound` ends with a list of its blows. Do not turn them down and send the same thing again.

**Go on only when the owner asks for effects in their own words.** Then nobody should be able to name a single one. The music comes first and is [one piece that never breaks](../../../docs/craft-sound.md#one-piece-of-music-never-broken). No key, no sound library.

## 1. Write the plan first

`films/<film>/sound/sfx-plan.json` holds every effect of the film. Nothing can be mixed without it.

```json
{
 "cues": [
  {"on": "main.press", "recipe": "ceramic_tick", "gain": -14, "pan": 0.2, "why": "The hand presses Ship"},
  {"on": "main.card", "when": "lands", "recipe": "soft_bubble_pop", "params": {"note": "C"}, "gain": -12, "why": "The answer stops under the question"}
 ],
 "silent": {"main.name": "a word makes no sound"}
}
```

- `on` is an event in `timing.ts`, never a frame. Move the picture and the sound moves with it.
- `when: "lands"` is for a thing that arrives. A move made with `flow` is fastest on its event and has arrived six frames later.
- `why` says what somebody **sees** that would make a sound. "It needs energy" is no reason.
- Every event is either in `cues` or in `silent`, with its reason.

`npm run sound -- <film> --plan` prints it with the frame, the time, the level and the reason of each, and stops when a limit is broken. Read it from top to bottom as if you were watching. Then take out half.

## 2. The five sounds

| Recipe | For | Gain | Where it sits |
| --- | --- | --- | --- |
| `ceramic_tick` | a press, a switch, a key | -16 to -13 dB | on the event |
| `soft_bubble_pop` | a card, a message or a bar that has landed | -14 to -11 | `when: "lands"` |
| `velvet_air_swell` | one large move: the whole frame travels | -18 to -14 | its loudest place is on the event. `dur_ms` as long as the move |
| `sub_weight_drop` | the name, or the end | -11 to -8 | `when: "lands"`, twice in a film at most |
| `warm_chord_shimmer` | it works at last | -17 to -14 | opens a moment before the event, twice at most |

Give the ones with a pitch a `note` of the music. In a minor key the chord takes the note three semitones above the key: Ab in F minor.

The kit makes more, if the film's own world has a better sound: `key`, `felt`, `paper`, `wind`, `tone`, and real recordings with `sample`. They and every `params` are at the top of [foley.py](../../../tools/sound/foley.py). Choose one family and stay in it.

## 3. What stays silent

Words, pictures that change, fades, drifts, things that only light up, and anything the music already plays on the same beat. A group gets one sound. When the music has a rise or a deep fall of its own at that moment, one of the two goes.

The plan stops at more than eight sounds in ten seconds (a run of typing is one), at air under two moves within three seconds, and at a third sub drop.

## 4. Make it and look at it

`npm run sound -- <film>` makes the music, places every effect, masters at -14 LUFS with a true peak of -2 dB, and draws `out/<film>/sound/marks.png`. Open that picture: each effect is shown from close by with the frame it belongs to. The music steps back by 2 dB at most, and its bass never moves.

- `INAUDIBLE`: the music covers it. Usually it is not needed. Take it out before you make it louder.
- More than 10 dB over the music in the printed list: the music is thin there. Take 2 dB off.

## 5. Let somebody hear it

You most likely cannot hear. Say so. Send the film twice, without the effects first and then with them, and ask which one they would post. If they cannot tell the difference, that is good. If they name a sound, it goes out.
