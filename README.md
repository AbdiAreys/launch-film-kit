# Launch Film Kit

Make a product launch film on your own computer, at the level companies pay studios for: 4K60, cut to the beat, with real
3D, real photos, your real interface, and a sound for everything that moves.

![Nine frames from the example film](docs/media/cairn.jpg)

This is the method, the tools and the code behind a real 50-second launch film, cleaned up so anyone can use it. It comes
with a second film, made from scratch with the kit, for a product that does not exist. Watch it, read how it was built,
then make yours.

**[Watch the example (720p)](docs/media/cairn-720p.mp4)** · [its treatment](films/cairn/treatment.md) ·
[its source](films/cairn)

## Try it in five minutes

You need [Node 22.18 or newer](https://nodejs.org) and [ffmpeg](https://ffmpeg.org/download.html).

```sh
git clone https://github.com/AbdiAreys/launch-film-kit
cd launch-film-kit
npm install
npm run doctor
npm run demo
```

`doctor` tells you what is missing and what it costs you. `demo` renders the example film to `out/cairn/demo.mp4`. The 3D
frames, photos and mix are in the repository, so this works without Blender, a graphics card or any account.

## Make your own

The kit is written for a coding agent. Open the folder in Claude Code and say:

> Make a launch film for my product. Here is the site, here is the code, and here are four launch films I love.

The agent follows [the skill](.claude/skills/launch-film/SKILL.md): it asks what it needs, studies your four films, writes a
treatment for you to approve, builds, reviews and fixes. Other agents read [AGENTS.md](AGENTS.md), which points to the
same place. You can also do every step by hand, using the same commands and [guides](docs).

You bring the taste. Choosing four good references, saying "that looks cheap" and asking for another round is what
makes the film good, and no tool here does that for you.

## How it works

| Step | What happens | Tool |
| --- | --- | --- |
| 1. Study | Four films you admire are watched frame by frame: every cut, type move, camera move and sound, with timestamps. The model's answers are checked against cuts measured by ffmpeg | Gemini |
| 2. Treatment | One idea, one look, and a shot list on a beat grid. Every move cites the film it was learned from | You and the agent |
| 3. Picture | Each shot is a small React component, a pure function of the frame number | Remotion |
| 4. 3D | Objects with weight and real materials, rendered to image sequences | Blender |
| 5. People | Real photographs, credited, cut out, black and white. No generated faces | Unsplash |
| 6. Sound | A score written to the bar map, and one sound for each visible event, placed by the same file of frame numbers the picture uses | ElevenLabs |
| 7. Review | A fresh pair of eyes each round. Every claim is checked on a frame before anyone acts on it | Gemini, a new agent, you |
| 8. Master | Native 4K60 in chunks that survive a crash, plus a phone copy, poster and keyframe sheet | Remotion, ffmpeg |

There is no AI video anywhere in this, on purpose.

## What you need

| | For | Without it |
| --- | --- | --- |
| Node 22.18+, ffmpeg | Everything | Nothing runs |
| [Blender](https://www.blender.org/download/) 4.2+ | Your own 3D shots. A recent graphics card makes them quick | The example still renders. Your film has no 3D |
| [uv](https://docs.astral.sh/uv/) | Sound mixing and photo tools (it fetches Python for you) | The example still renders |
| Gemini API key, or the Antigravity CLI | Studying reference films, and reviewing yours. Gemini has a free tier | Do the study by hand with the [same questions](docs/02-reference-study.md) |
| ElevenLabs key | Music and effects made for your film. Commercial use needs a paid plan | The kit's sampler plays a score from public-domain recordings. The example film uses it |
| Unsplash key (free) | Finding photos from the command line | Download them by hand |

Keys are read from environment variables. Anything that spends money shows the cost first and waits for `--yes`.

## Commands

| | |
| --- | --- |
| `npm run doctor` | What works on this machine |
| `npm run new -- acme --name "Acme"` | Start a film |
| `npm run study -- acme a.mp4 b.mp4 c.mp4 d.mp4` | Study reference films |
| `npm run studio` | Scrub the film in a browser while you edit |
| `npm run stills -- acme hook:0,6,12 --sheet 3` | Look at single frames |
| `npm run 3d -- acme` | Render the Blender shots |
| `npm run photos -- search "fog mountain"` | Find, download, cut out and credit photos |
| `npm run sound -- acme` | Score, foley and mix |
| `npm run demo -- acme` | Quick 720p render with sound |
| `npm run check -- acme --picture` | Off-beat cuts, events where nothing moves, missing credits, loudness |
| `npm run review -- acme` | A second opinion on your render |
| `npm run master -- acme` | The 4K60 master |

## Good to know

- **Time.** The film behind this kit took about 22 hours of work over several days, much of it learning what is now in the guides. Expect a
  long day or two for a first film, most of it in review.
- **Licence.** The code is [MIT](LICENSE). Remotion is free for individuals, non-profits and companies of up to three
  people; [larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md). The example's
  photos keep the Unsplash licence. Everything is listed in [CREDITS.md](CREDITS.md).
- **Reference films** belong to whoever made them. Study them on your machine, learn the craft, and do not publish or copy them.
