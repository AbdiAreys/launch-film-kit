# Phase 1: reference study

The study turns four launch films you admire into a measured, frame-checkable description of what makes them work.
That description bounds every later choice: each move in the new film must trace to a row in it. On the first film,
skipping this step produced a film that was rejected whole. Doing it frame by frame, with a model that could watch and
listen, produced the one that shipped. One command now does the whole step:

```bash
npm run study -- <film> ref1.mp4 ref2.mp4 ref3.mp4 ref4.mp4 [--engine gemini|astra|antigravity|app] [--model id]
                 [--fps 24] [--clip 8] [--only name] [--dry-run] [--resume] [--fresh] [--blind]
```

## 1. Choose four films

Four is the recommended number (the tool accepts one to six). Each covers a job the others do not, and more than four
mostly repeat each other:

1. **Pace:** the cut rhythm you want, shot length, where it speeds up and where it holds.
2. **Type and interface:** how words arrive and how a product is shown without narration.
3. **Image and emotion:** photography, 3D or footage, and what the viewer feels.
4. **Sound, or the direct rival:** the score and foley standard, or the launch film from your own category.

Judge a reference by saves and likes per thousand views ([how](craft.md#where-this-comes-from-and-how-far-to-trust-it)), not by views, which can be bought. Films from small teams are often the better teachers.

Use the best copy you can get. The tool warns when a file is under 1080p or 24 fps (a 12 fps rip times moves only to
about 83 ms), but it cannot repair it. The references belong to other people: they and everything cut from them stay in
`out/` and are never committed.

## 2. Run it

Start with `--dry-run`: it measures cuts, plans the clips and prints the calls, tokens and cost, and sends nothing.
Then run without it. The engine is picked for you from the keys in your environment (read there only, never printed). With both keys, Gemini does the study, because
watching densely is several times cheaper on it, and Astra does the review, because a critic should not be the model that wrote the standard. With no key it uses `antigravity`
if that CLI is installed, else `app`.

| Engine | How it asks | Notes |
| --- | --- | --- |
| `gemini` | Gemini API, clips inline at up to 24 fps with sound | Default model `gemini-4-hydrogen` (free tier, low limits). `--model gemini-4-neon` or `-carbon` cost more. 3 calls at a time, retries on 429 and 5xx. |
| `astra` | GPT-6.3 Astra asks for the stretches it wants, and this computer cuts frames and sound out of the file | The film is never uploaded whole. The tool logs every stretch it looked at and sends it back when it skipped one. Estimate first: it costs several times more than Gemini. |
| `app` | Writes one ready-to-paste `.md` per step into `out/<film>/study/app-pack/` | You attach the named clips in ChatGPT or Codex (with GPT-6.3 Astra) or in the Gemini app, save each reply to the path it names, and rerun. This is how the first film was made. Clips default to 30 s here. |
| `antigravity` | Headless, plan mode, commands and writes denied | The Gemini 4 models saw our test clips to the end and heard them through it; older ones got a few stills without sound, so each clip still comes with labelled frame sheets. The slate shows which you have. One run at a time: two in parallel hung for 40+ minutes. |

**The slate.** When an upload fails, a video model does not say so. It describes a film that does not exist, in confident detail. So every clip ends with 1.5 seconds that the tool
added: a random code on screen and a few beeps. The model must report both. The right code means it saw the clip to its end, and the right count means it can hear. An answer without
them is thrown away. `npm run watch` uses the same proof for a single question.

Every reply is saved as it arrives, and a rerun skips what is finished, so an interrupted or partly failed run costs
nothing to continue. `--fresh` asks everything again; `--blind` withholds the measured cuts from the model, so you can test
how well it sees on its own. Keep the film files in `references/`, which git ignores.

Never put the product you are making into a prompt. The analysis stays clean of opinions about it, and the prompts in
`tools/study/prompts/` (plain text, edit them) hold none.

## 3. What happens

1. **Measure (no model):** size, fps, duration; hard cuts and average shot length; loudness, tempo and key
   (`tools/sound/analyze.py`); share of cuts on beats; contact sheets at 2 frames a second; and a **frame sheet for
   every cut**: four frames before and four from the cut, each cell with its frame number and time burnt in, the first
   frame of the new shot in a red border.
2. **The model watches:** each film is cut into clips of about 8 s at cut boundaries and sent at up to 24 fps with the
   measured cuts given as facts. One row per shot, per on-screen text, per motion move, per audible event. Then one pass
   over the full audio, and one text pass per film (idea, acts, palette, type, premium decisions, what is unique).
3. **Check:** the model's shot times are compared with the measured cuts. Rows more than 2 frames off are flagged, its
   tempo is compared with the measured one, and each film gets an agreement score. Measured numbers always win in the text.
4. **Compare:** side-by-side table, shared principles, the transition vocabulary, the twenty techniques, a never-do list.

## 4. Read the output

`films/<film>/reference-analysis.md` has the comparison first, then one section per film. Raw clips, sheets, JSON and
replies are in `out/<film>/study/<reference>/`.

- Read each film's **Measured** block and **Model against measurements** block first. A low agreement score means the
  model's timings are loose: lean on the frame sheets, not on its words.
- **Check what you rely on.** Open the frame sheet linked in a shot row, or any contact sheet, and confirm. A coding
  agent that can only see images can do the same. Never act on a model claim you have not seen.
- The shot log shows measured times where the model was within 2 frames; "(est.)" marks its own.

## Rebuild five seconds

The study says what happens. To learn why it works, take the five to ten seconds you like best and make them again in code, one to one, in a folder under `out/`. It is the fastest teacher there is.

1. **Guess first.** Write down how you would do every move: how long, which curve, what overlaps. Ten lines, before you open a frame.
2. **Look at every frame, at the film's own frame rate.** All sixty of a second if it has sixty: `npm run watch` and a contact sheet at two frames a second show what happens and never how. Measure each move: where the thing is, frame by frame, and how much of the way is done.
3. **Build it,** and lay your frame beside theirs, for every second frame. Different? Measure again, do not tune by feeling.
4. **Write down where your guess was wrong,** and what the difference makes one feel. That is the lesson. Ours from six such clips are [the moves in rhythm](rhythm.md#the-move).

The clip is theirs. It stays in `out/`, and no shape, picture or line of it goes into your film.

## 5. Lessons that still apply

- **Scene detection has blind spots.** It misses continuous zooms and match moves and counts strobe flashes as cuts.
  Treat its shot count as a start; the tool lists model shots it could not confirm so you can check them on the sheets.
- **Trust the order, check the times.** In a study of 39 films, models described shots and captions well and placed some of them 0.1 to 0.4 s out.
- **Never take tempo from a model.** The first film's notes carried guesses of 95 and 103 BPM for films measured at 84 and
  90. Models also give a different average shot length: 30-45% off on montage films.
- **Descriptions, not opinions.** Ask for timestamps and facts.
- **Sample fast.** Without an fps setting Gemini sees one frame a second, so a 0.4 s shot can be missed entirely. That is
  why clips are sent at up to 24 fps.
- **The ending traces to a reference:** a hold, a cut to black or a fade, and how long.
- **Loudness is a choice.** The first film's references ranged from about -13 to -8 LUFS with very different ranges.

## Gate

The comparison exists with a transition vocabulary whose every row has a timestamp (the tool checks and says so), every
film's agreement score has been read, and the claims the plan will lean on have been checked on frame sheets. The
closing sections name what is unique to each film: the plan must avoid those motifs. After a render, the same
tool watches your film against this standard: see `08-review-loop.md` (`npm run review -- <film>`).
