# Launch Film Kit

Tools and a method that let a coding agent make a launch film worth watching: real 3D, your real product, sound for everything that moves, cut to the beat, 4K60. It runs on
your own computer.

![Nine frames from the example film](docs/media/cairn.jpg)

**[Watch the example (720p, sound on)](docs/media/cairn-720p.mp4)** · [its treatment](films/cairn/treatment.md) · [its source](films/cairn)

The example is for a product that does not exist. Your film should look nothing like it.

> **Before you use it at work:** the kit is MIT, but Remotion, which renders the film, is free only for individuals, non-profits and companies of up to three people.
> [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

> **Blender is required.** It is free, and it is where the objects, materials and light in a film come from. [Install 4.2 or newer](https://www.blender.org/download/) before you
> start; `npm run doctor` fails without it.

## Why this exists

Agents can already write animation code. What they lack is eyes, ears and a standard. They cannot tell that a move lands late, that a line is gone before anyone reads it, or that the
music never rests, so they ship the same floating dashboard as everyone else.

This kit gives them a loop:

1. **Watch.** GPT-6.3 Astra or Gemini goes through launch films you admire, frame by frame with sound. Every answer is tested: a hidden slate proves the model saw the last frame and heard the
   audio, and its cut times are compared with measured ones.
2. **Pitch.** Three ideas that differ in kind, each with one image only your product could have. You choose.
3. **Build.** Objects, materials and light in Blender, type and interface in Remotion, your real product recorded frame by frame, real photographs.
4. **Score.** Music and effects placed from the same file of frame numbers the picture uses.
5. **Judge.** Tools measure what viewers punish: unreadable type, glitches, strobing, flat energy, sound that misses. Then fresh eyes, then yours.

The [craft guide](docs/craft.md) holds what came out of studying 39 launch films and the replies under 77 launch posts. There is no AI video anywhere in this, and no presenter to camera.

## Try it in five minutes

Install [Node 22.18 or newer](https://nodejs.org), [ffmpeg](https://ffmpeg.org/download.html) and [Blender 4.2 or newer](https://www.blender.org/download/).

```sh
git clone https://github.com/AbdiAreys/launch-film-kit
cd launch-film-kit
npm install
npm run doctor
npm run demo
```

`doctor` says what works on this machine. `demo` renders the example to `out/cairn/demo.mp4`. It is quick because the example's finished 3D frames, photos and mix are in the repository.
To see Blender do its part, render one of its frames yourself: `npm run 3d -- cairn stack --still 41 --quick`.

## Make yours

Open the folder in your agent and say:

> Make a launch film for my product. Here is the site, and here are three launch films I love.

| Agent | What it can do here |
| --- | --- |
| **Codex or ChatGPT with GPT-6.3 Astra** | Watches and hears video you attach. Finds the skills by itself; `$make-launch-film` calls one by name |
| **Gemini** | In the API it watches up to 24 frames a second with sound. The Antigravity CLI finds the skills by itself, and sees stills, so it uses the API or files you attach in the Gemini app |
| **Any other agent** | Reads [AGENTS.md](AGENTS.md) and asks one of the two above through `npm run watch` |

No API key is needed. Without one, the tools write clips and questions for you to attach by hand in ChatGPT or the Gemini app, then check the answers the same way.

You bring the taste. Choosing good references, saying "that looks cheap" and asking for another round is what makes the film good, and no tool here does that for you.

## The tools

| Learn | |
| --- | --- |
| `npm run study -- acme a.mp4 b.mp4` | Break reference films down: shots, type, moves, sounds, with times checked against the file |
| `npm run watch -- a.mp4 "How does the logo arrive?"` | One question about any video, answered with proof |
| `npm run beats -- song.wav --film acme` | Tempo, bars and the best window of a track you own, turned into a film grid |

| Build | |
| --- | --- |
| `npm run new -- acme --name "Acme"` | A film that already renders, with sound |
| `npm run capture -- look https://acme.com --film acme` | Your product's colours, fonts and logo. Also records real interactions with every frame exact (`play`), lifts out one element (`piece`), and cleans a screen recording (`clean`) |
| `npm run studio` | Scrub the film in a browser while the agent edits |
| `npm run 3d -- acme` | Blender shots, resumable, with positions for anything drawn over them |
| `npm run photos -- search "fog mountain"` | Find, cut out and credit photographs |
| `npm run sound -- acme` | Score, effects, placement, mix and master |

| Judge | |
| --- | --- |
| `npm run stills -- acme hook:0,6,12 --sheet 3` | Any frames, as one sheet |
| `npm run motion -- acme` | Movement as stills: the path, the speed, the overshoot, frames to settle |
| `npm run audit -- acme` | Type too small or too brief, contrast, glitch frames, strobing, pace, loudness. Works on any video |
| `npm run arc -- acme` | Loudness over time against the picture: where it rests, what has no sound |
| `npm run check -- acme --picture` | The source: cuts off the beat, events where nothing moves, missing credits |
| `npm run review -- acme` | A model watches your film against your references and argues with it |

| Finish | |
| --- | --- |
| `npm run demo -- acme` | 720p with sound, in minutes. Work at this size |
| `npm run master -- acme` | Native 4K60 in chunks that survive a crash, plus a phone copy, poster and keyframe sheet |

## What you need

| | For | Without it |
| --- | --- | --- |
| Node 22.18+, ffmpeg | Everything | Nothing runs |
| [Blender](https://www.blender.org/download/) 4.2+ | Every film: the objects, materials and light. A recent graphics card makes renders quick; without one they are slow but work | You cannot make a film with this kit |
| [uv](https://docs.astral.sh/uv/) | Sound, photos, audit, motion sheets (it fetches Python for you) | The example still renders, and films work with a finished mix |
| `OPENAI_API_KEY` or `GEMINI_API_KEY` | Automatic watching. Gemini is several times cheaper for studying at high frame rates; Astra judges well | Attach files by hand |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score from public-domain recordings |
| `UNSPLASH_ACCESS_KEY` (free) | Finding photographs from the command line | Download them by hand |

Keys are read from environment variables and never written down. Anything that spends money shows the price first.

## Good to know

- **Time.** The first film made this way took about 22 hours over several days. Expect a long day or two, most of it in review.
- **What has been tested.** `npm run doctor` and the example run on Windows, macOS and Linux in [CI](.github/workflows), which also renders one small Blender frame on each. The full 3D renders were made on Windows with an
  NVIDIA card.
- **Licences.** The code is [MIT](LICENSE). The example's photographs keep the Unsplash licence. Everything else is in [CREDITS.md](CREDITS.md).
- **Reference films** belong to whoever made them. Study them on your machine, learn the craft, and do not publish or copy them.
