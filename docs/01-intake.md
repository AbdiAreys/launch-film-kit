# Intake: settle the facts before any creative work

Most of the lost hours on the first film came from something intake could have settled: a format dropped late, a
wordmark that was never final, an image tool that was blocked, and sound tools that ran and spent nothing. Intake is
one conversation plus a machine check. Do it first.

"The owner" in these guides means the person who decides whether the film is good. It may be you.

## What you need before starting

- The product, running or described well enough to show.
- The owner for about 30 minutes, or permission to take defaults (step 5).
- A terminal in this repo with `npm install` done.

## Steps

### 1. Ask the owner, in one message

`npm run ask -- <id> --name "Product"` makes the page for the answers and prints the questions. [The start](start.md) has the four steps that come before any film: ask, gather, explore, pick. This list is what hides behind each question.

1. **The product.** What does it do, in one sentence? Who is it for? What changes in someone's day once they have it?
   Is there UI code or a demo account?
2. **Claims.** Which numbers and promises may appear on screen? Nothing else is claimed.
3. **Brand.** Logo as SVG. Is the wordmark final or open? A mascot and its geometry. Palette as hex. Its fonts, and
   whether there is a licence for them in a film. Banned looks: radii, pills, colours that may not be used as text.
4. **References.** Four films they love, as files you can read, not links to a player. Two is the minimum: with one, you
   will copy it. Which one is the main bar?
   What exactly do they love in each?
5. **Delivery.** 16:9 only, or 9:16 and 1:1 as well? Ask now: dropping 9:16
   saved the first film about three hours, and asking earlier would have saved more. A vertical cut is composed on its own, never cropped from 16:9, and
   roughly doubles the picture work. Length: 30 to 45 s works best. Deadline. Where it will be posted.
6. **Budgets** per paid tool. Say what each step costs before you spend it.
   **The direction:** [surreal, practical, motion or tech](directions.md)? They say which, and the look follows from what they pick.
   **The look:** tech, colour or collage? Software, AI, developer tools and hardware start from [tech](tech.md): dark or white, one signal colour. [Collage](collage.md) is dark, strange and made of pictures. Do not make a serious product bright by habit.
   **The sound:** acoustic, electronic or hype? And **a voice-over**: offer it once, here, with what this computer has to make one ([how to ask](07-sound.md#a-voice-over)). The default is none.
7. **Hard rules.** No AI video, no generated people. Pictures from the internet may be used when [their licence allows it](06-photos.md#what-may-be-used): is there anything they do not want? Real brands allowed or not. Words they hate.
8. **The machine.** Can you use it fully, and when? Are games or other GPU programs running? Is it on mains power?
9. **3D.** Ask only when `npm run doctor` says rendered 3D is possible here. A flat film is a complete film, and the default. A render is worth it when it lets a real thing move in a way it otherwise
   could not, for a few seconds: write the answer in `brief.md`. On any other computer, do not bring it up.

### 2. Write the truth files

`npm run ask` made `films/<id>/`. Fill it in (`npm run new` comes after the pick):

- `brief.md`: the answers, budgets, rules and every assumption you made. Its section **Claims allowed on screen** lists
  each claim word for word with its source. Nothing outside that list is ever shown. `films/hourfold/brief.md` is an example.
- **Code on screen** in `brief.md`: "no" for almost every film. "One line" when the people watching write code: one real line, large. "Last card" for something people install: the single
  line that gets it, whole, so that it works when it is copied.
- `banned.txt` (optional): words that must never appear on screen. `npm run check` reads it.
- `kit/`, [the brand kit](brand.md): logo SVG, wordmark, mascot files, palette, fonts (woff2 plus licence), paths to UI components.
- `credits.md` writes itself: `npm run photos -- credits <id>` lists the photographs and fonts. Add scans, logos and music by hand under
  **Everything else**. (The `CREDITS.md` at the top of the repository is for what the kit itself ships.)

### 3. Check the machine

```bash
npm run doctor
```

It lists what is missing and what each missing thing costs you. Fix or swap every red line before the study.

| Needed | For | Without it |
| --- | --- | --- |
| Node 22.18 or newer, ffmpeg and ffprobe, installed dependencies, a browser Remotion can start | everything | stop |
| Blender 4.2 or newer (free) | a rendered accent | nothing: a film is motion design first |
| `uv` | sound and photo tools | those steps cannot run |
| `GEMINI_API_KEY` (free works) or `OPENAI_API_KEY` | study, watch, review | the `app` engine: attach clips by hand in ChatGPT, Codex or the Gemini app |
| `ELEVENLABS_API_KEY` (paid plan for commercial use) | music, foley | the bundled CC0 sampler (`07-sound.md`) |
| `UNSPLASH_ACCESS_KEY` (free) | photographs from Unsplash | museum art, NASA, Wikimedia Commons and Openverse, which need no key |
| `PEXELS_API_KEY`, `PIXABAY_API_KEY` (free) | more footage | the Internet Archive and NASA, which need no key ([all of them](assets.md)) |

There is no other image, video or film service in this pipeline. Keys come from environment variables. `doctor` prints
only "set" or "not set", and you must do the same: never print, paste or commit any part of a key.

Prove each paid service works. Make one tiny real call, and read the account balance before and after. A call that
"succeeds" and spends nothing did not happen, whatever the key check says ([it happened twice](lessons.md#sound)).

### 4. Prepare the machine now, not at 2 am

- **Windows:** set the power mode to "Best performance". "Best power efficiency" capped the CPU at about 22% of its
  maximum and slowed a render to 0.2 to 0.4 frames a second, against about 1 with full power. Keep normal process
  priority (below normal halved the speed). Stay plugged in.
- **macOS:** turn Low Power Mode off (`pmset -g` shows it). Blender uses Metal. The first film has no Mac timings, so
  render one test frame of your heaviest 3D shot before you promise a date, and plan fewer samples or fewer, shorter 3D shots.
- **Linux:** `powerprofilesctl set performance`.
- **A laptop GPU at its thermal limit** (about 87 C on the RTX laptop part of the first film): turn CPU boost off while
  plugged in. That took the GPU to 78 to 80 C and raised its clock. Capping power changed nothing.
- **Nothing else on the GPU during Blender renders.** A game running alongside took one shot from about 20 s to 40 to
  250 s a frame.
- **Disk:** 4K60 frame sequences and render chunks took about 20 to 40 GB on the first film. Treat that as an estimate
  for a 50 s film and check free space before the master.

### 5. If the owner is away

When they told you to go on without them, quote that in `brief.md`, [still draw three directions](start.md#when-they-told-you-to-run-without-them), and send them with the film. Without such words, wait for the answers. Small things nobody asked about get defaults, write each one into `brief.md` as an assumption, and carry on: 16:9 only, about 36 s, no AI video, no real
brands, phone-size deliverables. Default budget: up to 15,000 ElevenLabs credits and $0 for everything else. A missing
key is no reason to guess. Build everything else and leave that step for the owner.

- **A running product or site:** `npm run capture -- look <url> --film <id>` brings in its colours, fonts and logo, and `play` records real interactions. Viewers complain
  most when the product is missing or unclear, so this comes before any drawing.
- **No product to open:** design the two to four key screens as Remotion stills in `films/<id>/kit/` before round 1 (about an
  hour). The owner signs them off, or they go into `brief.md` as an assumption. They hold one real case with real names and
  numbers, and they look like this product, not like an app template ([software in motion](software.md)).
- **No final logo or wordmark:** set a provisional typeset wordmark, mark it open in `brief.md`, and ask for a
  reference before anyone draws one ([lessons](lessons.md#direction)).

### Capture on Linux

`npm run capture` keeps Chrome's sandbox on, because the browser opens pages from the internet. Ubuntu 24 and later
block the user namespaces that sandbox needs unless AppArmor allows the program. If the browser closes as soon as it
starts, allow them for your session (`sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`, reset at the
next boot), or add an AppArmor profile for the browser. Do not turn the sandbox off.

## Gate

`brief.md` exists, and its claims list is filled in. `npm run doctor` shows no red line you have not decided about. Every
paid service you plan to use has moved its balance on a test call. The owner has answered, or the defaults are written
down.
