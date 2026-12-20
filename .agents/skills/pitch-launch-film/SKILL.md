---
name: pitch-launch-film
description: Find the idea for a launch film before anything is built: dig sourced facts about the product, have another model write the obvious film so it can be banned, write many "X is also Y" devices, sketch one still each, and let a person pick from the contact sheet. Works for abstract films (a name, a mark, a mood) and direct ones (the product doing a task). Use when starting a launch film, when a film feels generic or like a template, or when someone asks for launch video ideas or hooks. Don't use for editing or polishing a film whose idea is settled.
---

# Pitch the film

A competent film with an ordinary idea is the most common way to fail, and no polish fixes it later. You will not find
the idea by asking yourself for one: your first answer is the average film, well described. So you dig, you write the
average down to ban it, you make many pictures, and a person picks.

Follow [docs/direct.md](../../../docs/direct.md). `npm run direct -- <film>` tells you which stage you are on and what
comes next; `--init` makes the files. Be bold: you have full artistic freedom inside [craft-world](../../../docs/craft-world.md).

## The stages, briefly

1. **Read** what the user gave, in their words, and set the dial (0 = pure mark and mood, 1 = the product doing a task
   the whole film). Unclear? Ask once: "feel the brand, or see it work?"
2. **Dig** 20 or more sourced facts into `material.md`: the name taken literally, the mark turned and cropped, real
   interface strings, numbers, history, one true thing about the viewer, and which named rival each strong fact is false
   for. Facts, not feelings: hype words fail the check.
3. **Ban the obvious film:** `npm run direct -- <film> --average` (another model writes it; with no engine, hand the
   prompt to a fresh agent that has not seen this conversation).
4. **Devices:** 24 or more in `devices.md`, each "X is also Y" citing the facts it rests on. Read
   [moves.md](../../../docs/moves.md) for the ways people found theirs: the name taken literally, the mark read as
   something else, one object carried to the end, one thing pinned while the world changes, the last line answering the
   first. If you can, run three agents with different forced constraints and pool their devices.
5. **Sketch** one 1920 x 1080 still per device that is still alive, as a frame from the film (real photographs, real
   type, real colour), then `npm run sketch -- <film>`. It strikes the first three, the ones that match the obvious
   film or an earlier film, and the ones a rival could make, and builds the contact sheet.
6. **The owner picks** from `out/<film>/sketch/contact.html`: `npm run pick -- <film> D7`. Show the sheet, say which
   one you would make and why, and stop. A mix of two usually loses what was good in both.
7. **Score** the picked device in `score.md`: the fixed region the audit will measure, the thread, the second reading
   and the pace. Then the treatment ([docs/03-treatment.md](../../../docs/03-treatment.md)).

## For the picked device, write in pitch.md

| | |
| --- | --- |
| **One sentence** | What a viewer would say to a friend. No "reimagined", no "the future of". |
| **0 to 3 seconds** | Frame by frame, picture and sound. Something is already moving. It works muted. |
| **The image only this product could have** | The picture people would screenshot, where it comes and how it is built. |
| **What you will gather** | The photographs, found online, and the searches that find them. Nothing simulated. |
| **The product** | Which real screen, doing which task, at which second, how large (scaled by the dial). |
| **The sound** | One unexpected music direction, and the family the effects come from. |
| **The turn** | Where the device shows its second reading, and what it is quiet for. |
| **The last shot** | How it answers the first one. |
| **Why it could fail** | Honestly. |

## Tests the commands cannot run

- **Nameless:** say the idea without the product's name. Would anyone still know which product it is?
- **Muted, five seconds:** could a stranger say what it is for?
- **Made:** put the still beside the best frame of the best film you have. If it is dull with the words covered, the
  film is dull.
- **Like a film that is here already:** share no subject, device, voice font, way of arriving or ending with any film in
  `films/`.
