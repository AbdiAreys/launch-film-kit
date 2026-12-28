<h1 align="center">
  <a href="docs/media/press-720p.mp4">
    <img src="docs/media/press.webp" alt="The film about this kit, made with this kit. A wedge of melon becomes a can of soda, a font shouts its own words, a letter grows into a mountain, a guitar pick is the play button." width="752">
  </a>
</h1>

<p align="center">
  <a href="docs/media/press-720p.mp4"><b>Watch with sound</b></a> · 38 seconds ·
  <a href="films/press">Source</a> ·
  <a href="CREDITS.md">Credits</a>
</p>

**Launch Film Kit** gives a coding agent everything it needs to make a launch film for your software: motion design, real photographs, your real interface, type with a reason, a score and sound effects on the frame, and tools that tell it when something looks wrong. It runs on your own computer. You get the film **and everything it is made of, to change**.

The film above is about this kit, and the kit made it, music included. The soda, the font, the climbing app and the guitar do not exist.

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#inside-the-film">Inside the film</a> ·
  <a href="docs/plates.md">The look</a> ·
  <a href="docs/level.md">The level</a> ·
  <a href="docs/parts.md">The parts</a>
</p>

## Three looks

| | For | What it is |
| --- | --- | --- |
| **[Plates](docs/plates.md)**, where a new film starts | Apps, AI agents, developer tools, platforms: anything with nothing to photograph | Old pictures of one kind, round one shape that never leaves its place, taken apart by your product's own control |
| **[Tech](docs/tech.md)** | A real screen that people already know, worth filming close | Near-black or near-white, one signal colour that means something, words and photographs made of lamps |
| **Colour**, the film above | Software whose users make things you can see: a menu, a cover, a map, a poster | One large real thing at a time on a strong, plain ground |

[![Twelve frames of Moons: a red sun in an old painting, a pointer boxing a red moon as my app, Need a launch film on a strip with a play button, a white camellia with a red heart, a paper wheel of 1540 with the clock of the film in the middle, couples dancing on a disc of 1893, a song written as a circle, a song written as a heart, a second moon in pink, and the pictures round the name](docs/media/moons.jpg)](docs/media/moons-720p.mp4)

[Moons](films/moons), also about this kit: [half a minute, with sound](docs/media/moons-720p.mp4). Every picture in it is between 110 and 750 years old and free to use.

## Install

You need [Node 22.18 or newer](https://nodejs.org) and [ffmpeg](https://ffmpeg.org/download.html). Run this in your terminal.

```sh
git clone https://github.com/AbdiAreys/launch-film-kit
cd launch-film-kit
npm install
npm run doctor
```

`doctor` says what works on this machine and what each missing thing costs you. Then open the folder in your agent and say:

> Make a launch film for my product. Here is the site, and here are three launch films I love.

| Agent | How it starts |
| --- | --- |
| **Codex, ChatGPT** | Finds the skills in the folder by itself. With GPT-6.3 Astra it also watches and hears video you attach |
| **Claude Code** | Reads [CLAUDE.md](CLAUDE.md) in the folder, or install the plugin below. On the web, pick this repository and set the environment's network access to Full: [on a cloud machine](docs/cloud.md) |
| **Gemini** | Finds the skills through Antigravity. In the API it watches video with sound |
| **Any other** | Reads [AGENTS.md](AGENTS.md) |

**Claude Code plugin** · Run these one at a time inside Claude Code. The plugin brings the skills; the first film still clones the kit next to your product.

```text
/plugin marketplace add AbdiAreys/launch-film-kit
/plugin install launch-film-kit@launch-film-kit
```

### What else helps

| | For | Without it |
| --- | --- | --- |
| [uv](https://docs.astral.sh/uv/) | Sound, photo cut-outs, the film checks. It fetches Python for you | The example still renders |
| `UNSPLASH_ACCESS_KEY` (free) | Finding photographs from the command line | Download them by hand |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | A model that watches your references and your film | The tools write clips and questions for you to attach in a chat |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score on public-domain recordings. Both films here were made that way |
| [Blender](https://www.blender.org/download/) 4.2+ | Short rendered accents: a thing that turns, opens or is flown through | A flat film, which is a fine film |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Inside the film

![Six frames from the film: I made a soda, the can, letters that dance, a climbing app called Crux, a guitar that says Loud, and the score being placed under the shots](docs/media/press.jpg)

It plays on your machine as soon as you have cloned it, and so does Moons:

```sh
npm run demo -- press
```

[Second by second](films/press), with what each part says and where it is made. The moves in it are [shared parts](docs/parts.md) your film can use: letters that push each other, an outline that becomes a photograph, a drawing made real.

[Hourfold](films/hourfold) is a quieter one, for a scheduling app that does not exist: the sky at each of the 24 hours, cut from 22 photographs. [Watch it](docs/media/hourfold-720p.mp4).

## Try a brief

> Make a 25-second launch film for our uptime monitor. One site goes down at 3:12 in the morning and is back before anybody wakes. Use the real interface.

A good cut follows that one outage from the first red line to the quiet morning. It does not show a grid of charts.

> Make a 30-second film for our coding agent. It fixes the bug while you are on the train. Show what you come back to, not the code.

A good cut makes one bug worth hating, then lets the viewer see it gone, with the screen big enough to read on a phone.

> We are launching a pocket recorder that writes up your meetings. Photograph the real thing on a desk, all in the same light.

A good cut turns one messy meeting into one page somebody would send.

> Re-cut this launch film. Keep the music. People say they don't know what the product does.

A good cut says it by second two, with the sound off.

## What the kit gives your agent

| Creative decision | What it gets |
| --- | --- |
| How good does it have to be? | [The level](docs/level.md): what a finished film does second by second, with numbers the tools check: how fast it starts, how long you wait for something new, how much colour |
| What is the idea? | [A chain](docs/chains.md): one thing turns into the next until it is your mark. Written as one line, proved in eight moving seconds before anything else is built |
| What if I only have a name? | [A brand set-up](docs/brand.md) first: one key picture, two or three colours, one typeface, and the mark in real places |
| What should it look like? | [Plates](docs/plates.md) to start from, or [real things in real places](docs/worlds.md): photographs, your product, textured objects somebody can name. Every film has its own colours, letters and world |
| Where do the pictures come from? | [Real photographs](docs/06-photos.md), searched, compared, cut out, graded as a family and credited |
| Which move does this job? | `npm run pieces`: [192 finished moves](docs/parts.md#pieces) by Leonxlnx, searched by what they have to do, with this kit's rules on top |
| How should it move? | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), the whole motion design skill by Leonxlnx, fitted to this kit, and [curves and durations](docs/craft-motion.md) measured on 39 launch films |
| How does one shot become the next? | [Nine ways](docs/chains.md#ways-one-thing-becomes-another) for one thing to become another, and [the code for them](docs/parts.md). No bare cuts, no crossfades |
| Which letters? | [A font with a reason](.agents/skills/set-film-type/SKILL.md), or one for each voice, compared in your real words |
| What does it sound like? | [Music from the first frame and one sound for each visible change](.agents/skills/score-launch-film/SKILL.md), placed from the same frame numbers as the picture |
| Is it any good? | [New agents that know nothing](docs/08-review-loop.md) open every frame, take the sound apart at half speed and grade the film against [the standard](docs/standard.md). They are of the same kind as the one that made it, so you need no second product. Faults are planted in their copy, so you know that they looked |
| How do two films not look alike? | Every new film starts with [three limits drawn by lot](tools/cli/spark.mjs) and a step in which [nothing is judged](.agents/skills/make-launch-film/SKILL.md#play-first) |
| Can it have 3D? | [Yes](docs/worlds.md), in Blender, on your own computer, when it makes a movement possible. Never a plain-coloured shape |

There is no AI video here and nobody talking to camera. There are no faces either: a stock licence does not cover the person in the picture, so the photo tools refuse them. Code is on screen only when the viewers write it, and then it is one line.

## See it work

```sh
npm run new -- acme --name "Acme"       # a film that already moves, with sound, to replace piece by piece
npm run capture -- look https://acme.com --film acme
npm run photos -- search rack "server rack blue light"
npm run fonts -- suggest calm outdoors
npm run studio                          # scrub it while the agent edits
npm run stills -- acme every:4 --no-words --sheet 10   # do the pictures say it without the words?
npm run master -- acme                  # native 4K60 and a phone copy
```

Add `-- --help` to any of these. [AGENTS.md](AGENTS.md) lists every command. [What's new](CHANGELOG.md).

**Time.** An agent has a rough cut with sound in an hour or two. The film above took 27 of them. You bring the taste: saying "that part drags" or "that looks cheap" is what makes the film good.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and the design of both films. The photographs keep the Unsplash licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
