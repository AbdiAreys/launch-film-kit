<h1 align="center">
  <a href="docs/media/moons-720p.mp4">
    <img src="docs/media/moons.webp" alt="Launch Film Kit. A film about this kit, made with this kit: one red disc in an old painting of an evening, then in flowers, fireworks and a night sky, a pointer that picks it as my app, the words Need a launch film typed on a cream control, and a paper wheel of 1540 that winds a clock up to the film's full length." width="752">
  </a>
</h1>

<p align="center">
  <b>Launch films for software, made by your coding agent.</b><br>
  <a href="docs/media/moons-720p.mp4">Watch with sound</a> · 32 seconds ·
  <a href="films/moons">How it is made</a>
</p>

Say what your software does. Your agent comes back with a film of it: your interface rebuilt so that it can move, pictures somebody once painted or engraved, letters chosen for it, and a score that lands on the frame. It renders on your own computer, and you keep the film **and everything it is made of, to change**.

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#ask-for-one">Ask for one</a> ·
  <a href="#why-it-does-not-look-generated">Why it does not look generated</a> ·
  <a href="#the-films">The films</a> ·
  <a href="AGENTS.md">The map</a>
</p>

## Install

You need [Node 22.18 or newer](https://nodejs.org) and [ffmpeg](https://ffmpeg.org/download.html).

```sh
git clone https://github.com/AbdiAreys/launch-film-kit
cd launch-film-kit
npm install
npm run doctor
```

`doctor` says what works on this machine and what each missing thing costs you. Then open the folder in your agent and say:

> Make a launch film for my product. Here is the site.

| Agent | How it starts |
| --- | --- |
| **Claude Code** | Reads [CLAUDE.md](CLAUDE.md) in the folder, or install the plugin below. On the web, pick this repository and set the environment's network access to Full: [on a cloud machine](docs/cloud.md) |
| **Codex, ChatGPT** | Finds the skills in the folder by itself. With GPT-6.3 Astra it also watches and hears video you attach |
| **Gemini** | Finds the skills through Antigravity. In the API it watches video with sound |
| **Any other** | Reads [AGENTS.md](AGENTS.md) |

As a Claude Code plugin, one line at a time. The plugin brings the skills; the first film still clones the kit next to your product.

```text
/plugin marketplace add AbdiAreys/launch-film-kit
/plugin install launch-film-kit@launch-film-kit
```

## Ask for one

> A 25-second launch film for our uptime monitor. One site goes down at 3:12 in the morning and is back before anybody wakes.

A good cut follows that one outage from the first red line to the quiet morning. It does not show a grid of charts.

> 30 seconds for our coding agent. It fixes the bug while you are on the train. Show what you come back to, not the code.

A good cut makes one bug worth hating, then lets the viewer see it gone, with the screen big enough to read on a phone.

> We are launching search for everything a company ever wrote down. Our users are tired of asking the same person.

A good cut loses one sentence among ten thousand, and finds it.

> Re-cut this launch film. Keep the music. People say they don't know what the product does.

A good cut says it by second two, with the sound off.

You bring the taste. "That part drags" or "that looks cheap" is what makes the film good, and each of your answers is kept, so that no later film repeats what you turned down.

## Why it does not look generated

An agent left alone makes the same film every time: coloured bars, a heavy sans, a centred line, a glow. It thinks the film is good, too. So nothing here comes from its head, and it never grades itself.

| Left alone, an agent | Here it has to | What stops it |
| --- | --- | --- |
| Lays words on coloured bars | [Take your product's control to its smallest piece](docs/kinetic.md#one-thing-made-many), and set forty of them going | `npm run bar` counts plain bars and lines in every part of the film, and turns it down when they are most of it |
| Makes up its colours | Take them from your brand, or read them out of the film's own pictures | `npm run check` holds the theme against them |
| Takes the font it always takes | [Compare your real words](.agents/skills/set-film-type/SKILL.md) in fonts that were chosen for a reason | Nobody grades a film for which nobody looked |
| Fades and slides everything | Find the move that does the job, in [192 finished ones](docs/parts.md#pieces) and [nine ways one thing becomes another](docs/chains.md#ways-one-thing-becomes-another) | The same |
| Pastes a screenshot on a laptop | [Rebuild the one part of your interface that acts](docs/ui.md), large, in code | `npm run check` |
| Polishes a weak idea for a minute | [Prove it in eight seconds](docs/taste.md#5-eight-seconds-from-that-frame) | Nothing longer than 14 seconds renders until the proof holds |
| Likes what it made | Hand it to [new agents that know nothing](docs/08-review-loop.md). They open every frame, slow the sound down, and compare it blind with the films below. Faults are planted in their copy, so you know that they looked | `npm run qa` says `READY TO SHOW`, or what is wrong |

There is no AI video here, nobody talking to camera and no faces. Code is on screen only when your viewers write it, and then it is one line.

## The films

| | |
| --- | --- |
| [![Twelve frames of Moons: a red sun in an old painting, a pointer boxing a red moon as my app, Need a launch film on a strip with a play button, a white camellia with a red heart, a paper wheel of 1540 with the clock of the film in the middle, couples dancing on a disc of 1893, a song written as a circle, a song written as a heart, a second moon in pink, and the pictures round the name](docs/media/moons.jpg)](docs/media/moons-720p.mp4) | **[Moons](films/moons)**, about this kit itself. One shape that never leaves its place, in pictures between 110 and 750 years old, all free to use. [Watch](docs/media/moons-720p.mp4) |
| [![Twelve frames of Slowlane: a house as large as the frame with the words 4,000,000 people use your app, phones in the lanes of a road, all of them red, one apricot lane, the product's window, and the name on apricot with traffic on both sides](docs/media/slowlane.jpg)](docs/media/slowlane-720p.mp4) | **[Slowlane](films/slowlane)**, the example of a film about a product, a tool that does not exist. Every screen in it is drawn in code. [Watch](docs/media/slowlane-720p.mp4) |
| [![Press, a film about this kit: a wedge of melon becomes a can of soda, a font shouts its own words, a letter grows into a mountain, a guitar pick is the play button](docs/media/press.webp)](docs/media/press-720p.mp4) | **[Press](films/press)**, the example of a film made of pictures. Four products that do not exist, each growing out of the one before it. [Watch](docs/media/press-720p.mp4) |
| [![Hourfold: a row of skies that is one day, turning until everybody is awake](docs/media/hourfold.jpg)](docs/media/hourfold-720p.mp4) | **[Hourfold](films/hourfold)**, a quiet one, for a scheduling app that does not exist: the sky at each of the 24 hours. [Watch](docs/media/hourfold-720p.mp4) |

The kit made all four, music included. Each has a page that follows it second by second, and each plays on your machine as soon as you have cloned it: `npm run demo -- press`.

**There are two kinds of film here.** A new one is [about a product](.agents/skills/make-launch-film/SKILL.md): calm words, your real screens, and one picture of what the product does that fills the frame. Ask for the other kind, [made of pictures](docs/picture-film.md), and everything moves all the time, the way Press does. Old paintings come in as [flashes](docs/flashes.md): somebody reaches for the top, and for half a second that is Icarus.

## Work on it yourself

```sh
npm run new -- acme --name "Acme"       # the folder, the brief and an empty film
npm run capture -- look https://acme.com --film acme
npm run photos -- art signals "railway signal diagram"
npm run pieces -- "a list sorts itself"        # the move that does this job
npm run studio                          # scrub it while the agent edits
npm run qa -- acme --early              # is there anything great in the first eight seconds?
npm run master -- acme                  # native 4K60 and a phone copy
```

Add `-- --help` to any of these. [AGENTS.md](AGENTS.md) lists every command. An agent has a rough cut with sound in an hour or two. [What's new](CHANGELOG.md).

| What else helps | For | Without it |
| --- | --- | --- |
| [uv](https://docs.astral.sh/uv/) | Sound, photo cut-outs, the film checks. It fetches Python for you | The examples still render |
| `UNSPLASH_ACCESS_KEY` (free) | Finding photographs from the command line | Old pictures need no key; photographs you download by hand |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | A model that watches your references and your film | The tools write clips and questions for you to attach in a chat |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score on public-domain recordings. The films above were made that way |
| [Blender](https://www.blender.org/download/) 4.2+ | [Short rendered accents](docs/worlds.md): a thing that turns, opens or is flown through | A flat film, which is a fine film |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and the design of the films. The photographs keep the Unsplash licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
