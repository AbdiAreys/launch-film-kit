---
name: study-launch-films
description: Break down launch films or any short product video frame by frame with a model that really watches and listens, and check its answer against measurements. Use when someone hands over reference videos, asks how a launch film was made, wants a shot list, transition list or sound breakdown of a video, or before making a new launch film. Don't use for long videos, interviews or summaries of talks.
---

# Study launch films

The output is a measured description a film can be built from: every cut, type move, camera move and sound with its time, what each film does that
the others do not, and what not to copy.

1. **Get files, not links.** Two to four films that do different jobs: pace, type and interface, image and emotion, sound. Put them in `references/`
   (git ignores it). They belong to other people: study them on this machine, never commit, publish or copy them.
2. **Watch, then look.** `npm run inspect -- shots a.mp4`, then `board`, then `zoom` on what the shot list flagged ([how](../../../docs/02-reference-study.md#look-at-a-video)). It is the only way to look at a video:
   never pull frames with ffmpeg, and never open the study's own sheets one after another. For most questions this is enough. The full study below is for the films a new one is built on.
3. **Estimate.** `npm run study -- <film> a.mp4 b.mp4 --dry-run` measures the cuts and prints calls, tokens and cost. Show the cost and get a yes.
4. **Run it** without `--dry-run`. Engines:
   - `gemini`: needs `GEMINI_API_KEY`. Watches up to 24 frames a second with sound. The best choice here, because dense watching is cheap on it.
   - `astra`: needs `OPENAI_API_KEY`. GPT-6.3 Astra asks for the frames and sound it wants, this computer cuts them out of the file, and the tool logs what it
     looked at. Stronger judgement, several times the price.
   - `app`: no key. The tool writes clips and prompts. Attach them in ChatGPT or Codex with GPT-6.3 Astra, or in the Gemini app, save each answer where the prompt says, and run
     the command again.
   - **You are Astra or Gemini with the video attached:** answer the same prompts yourself (`tools/study/prompts/`), one film at a time.
   - `antigravity`: stills and separate audio only. Use it when nothing else is there.
5. **Trust nothing unproven.** Models invent whole films when an upload fails. Each clip ends with a slate the model must read back, and the tool refuses an
   answer without it. It also compares shot times with the measured cuts. Measured numbers win.
6. **Look yourself** at every move you plan to borrow, with `inspect -- zoom`.
7. **Write the vocabulary** in `films/<film>/reference-analysis.md`: each move with its time. A move without a time does not exist.

One question about one moment: `npm run watch -- ref1.mp4 "How does the logo arrive?" --from 3 --to 6`.

The full guide is [docs/02-reference-study.md](../../../docs/02-reference-study.md). What a study of dozens of films found is in
[docs/craft.md](../../../docs/craft.md).
