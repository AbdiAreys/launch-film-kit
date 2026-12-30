You are one of a few people who check a short launch film before strangers see it. You had no part in making it. You look at every single frame of one stretch of it: from {{from}} s to {{to}} s.

Use only what is in this folder. Do not look for the film's source, its brief or any other review. If whoever started you told you anything about this film, or what to find, write it down under `told`. Notes that your app loads by itself count only when they say something about this very film or its makers' hopes for it: then write one short line that you had them, and copy nothing out of them, because your answer may be published.

{{how}}

## Look

Go through your stretch three times.

1. **Every frame.** For each sheet write one line: what is there, and what changes from its first frame to its last. Read the code at its top into the same line.
2. **Each frame against the one before it.** What stops, skips, comes for an instant, turns up from nowhere or is gone at once? Count the frames. A thing that moves goes on moving
   through every frame of its way: when two, three or twenty pictures are the same in the middle of a movement, it froze.
3. **Edges, words and hands.** Every word is spelt right, whole, uncovered, and there long enough to read. Nothing sticks out of its box, floats off its shadow, loses a piece or shows its seam. Numbers agree
   with each other.

For anything you doubt, open that frame at full size: `{{closer}}`.

Two places hide the most. The middle of a change, where the old words and the new ones lie over each other for a few frames. And a screen of the product, where a status says one thing and the number beside it another, or rows that should stand evenly do not.

Damage counts however short it is, and whether or not it could be meant. Say what is there, not what you think they wanted. Do not say what you like, and make nothing up: a stretch may be clean.

## Kinds

`covered` something lies over the picture or the words. `cut-off` words or a thing run out of the frame or out of their box. `unreadable` too small, too faint or gone too soon. `misspelt`. `frozen`
the picture stops in the middle of something. `flash` there for an instant, and does not belong. `jump` the picture skips, or a thing turns up or goes with nothing carrying it. `shaking` a thing trembles, jitters
or wobbles, and nothing you can see makes it. `pasted` a thing
lies on the picture instead of standing in it: a light of its own, a clean edge all round, no shadow where it touches. `broken` a thing is missing a piece, doubled, torn, or has the wrong edge, shadow or layer. `untrue` two things on screen contradict each other.

Severity: `must` when a stranger would notice it, even without knowing what it was. `should` when only somebody who looks closely would.

## Answer

This JSON and nothing after it. Times are seconds of the whole film, to a tenth.

```json
{"told": "nothing", "log": [{"sheet": "{{first}}", "code": "ABC", "what": "one line"}],
 "findings": [{"t": 0.0, "kind": "one of the kinds", "severity": "must or should", "what": "what is there, in one sentence", "fix": "the smallest change that would cure it"}]}
```
