<h1 align="center">
  <img src="docs/media/films.webp" alt="Launch Film Kit. Four films playing side by side: a chameleon that takes a word with its tongue and gives it back in another language, an old picture with a moon that is a play button, a slice of melon that becomes a can of soda, and phones in the lanes of a road." width="860">
</h1>

<p align="center">
  <b>Launch films for software, made by your coding agent.</b><br>
  <a href="docs/media/moons-720p.mp4">Moons</a> ·
  <a href="docs/media/press-720p.mp4">Press</a> ·
  <a href="docs/media/slowlane-720p.mp4">Slowlane</a> ·
  <a href="docs/media/bygone-720p.mp4">Bygone</a> ·
  <a href="docs/media/chameleon-720p.mp4">Chameleon</a>
</p>

Say what your software does. Your agent comes back with a film that could belong to nobody else: many places, several layers deep, that turn into each other, with your interface rebuilt so that it can move in them. It renders on your own computer, and you keep the film **and everything it is made of, to change**.

<p align="center">
  <a href="#what-it-makes">What it makes</a> ·
  <a href="#install">Install</a> ·
  <a href="#ask-for-one">Ask for one</a> ·
  <a href="#why-it-does-not-look-generated">Why it does not look generated</a> ·
  <a href="AGENTS.md">The map</a>
</p>

## What it makes

One shape of your product goes through six whole places or more. Each is built another way and several layers deep, each becomes the next, and at the end they are all one picture, with your name in it.

| | |
| --- | --- |
| [![Twelve frames of Moons: a red sun in an old painting, a pointer boxing a red moon as my app, Need a launch film on a strip with a play button, a white camellia with a red heart, a paper wheel of 1540 with the clock of the film in the middle, couples dancing on a disc of 1893, a song written as a circle, a song written as a heart, a second moon in pink, and the pictures round the name](docs/media/moons.jpg)](docs/media/moons-720p.mp4) | [![Press, a film about this kit: a wedge of melon becomes a can of soda, a font shouts its own words, a letter grows into a mountain, a guitar pick is the play button](docs/media/press.webp)](docs/media/press-720p.mp4) |
| **[Moons](films/moons/README.md)** is about this kit. One round shape that never leaves its place, in pictures between 110 and 750 years old | **[Press](films/press/README.md)** is about this kit too. A soda, a font, a letter and a song, each growing out of the one before |

Your film uses [what these and 69 launch films we took apart have in common](docs/scope.md), and looks like none of them: its shape, its pictures and its colours come from your product and the people who use it.

Two other kinds are there when you ask for them:

| Your product on its own screen | One real thing that acts it out |
| --- | --- |
| [![Twelve frames of Slowlane: a house as large as the frame with the words 4,000,000 people use your app, phones in the lanes of a road, one apricot lane, the product's window, and the name](docs/media/slowlane.jpg)](docs/media/slowlane-720p.mp4) | [![Twelve frames of Chameleon: its tongue takes a word, its skin turns from green to blue to yellow, a video call with three of them, a branch that becomes the name Tongues](docs/media/chameleon.jpg)](docs/media/chameleon-720p.mp4) |
| [How](docs/screen-film.md). **[Slowlane](films/slowlane/README.md)** gives a new version to one percent of the people first, and [Bygone](films/bygone/README.md) knows why a line of code is the way it is | [How](docs/act-film.md). **[Chameleon](films/chameleon/README.md)** is for Tongues, which translates a call while people talk |

Click a picture to watch the film. Each has a page that follows it frame by frame and says why it works, and each plays on your machine as soon as you have cloned the kit: `npm run studio`. Tongues, Slowlane and Bygone do not exist.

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

An agent left alone makes the same film every time: a card in the middle, a heavy sans, a line that slides up, a glow. So the kit is firm about a few things and leaves the rest to the agent.

| What it is firm about | How |
| --- | --- |
| **The idea comes first, in words.** Something that was true before your product existed and already says what it does. No other product could use it | [One thing that was already true in ten places](.agents/skills/pitch-launch-film/SKILL.md#something-that-was-true-before-the-product) |
| **Six worlds, and depth.** Every place is built another way, with something in front, something behind, and one light | The brief plans them, `npm run check` counts them, and two new agents are asked whether the design would survive with another thing in it. If it would, it is a template |
| **It races, and it rests.** A plan of fast and slow parts is written before the film: what strong launch films have and weak ones lack | [The rhythm](docs/rhythm.md), from 56 films measured in every frame. `npm run check` stops a plan that stays at one speed and goes to sleep, and `npm run pace` lays the plan beside the film |
| **You see it before it moves.** | Twelve still frames, then rough cuts. Your words beat every number |
| **Everything becomes the next thing.** Nothing is swapped, nothing slides in from nowhere | A table of what becomes what, and `npm run motion -- <film> --changes`, which lays out every change large enough to look at |
| **Pause anywhere, and it is a whole picture** | No half words, no empty boxes. The same command shows them |
| **Your product is drawn, never pasted** | [The screen in code](docs/ui.md), with true names, times and amounts in it |
| **Real music, and no effects.** Your own track, one made by ElevenLabs, or a free one by a real artist. No bangs, no pops, no whooshes, unless you ask for them | `npm run music` finds and credits a free track, and `npm run listen` fails a score that [sounds computed](docs/craft-sound.md#which-music) |
| **It is measured against films that somebody liked** | `npm run bar` reads movement, rests, cuts and colour. `npm run qa` hands the film to new agents that open every frame and compare it with the examples blind |

[How the first films were built, what was wrong with every first cut, and what mended it](docs/three-films.md) is on one page.

There is no AI video here, nobody talking to camera, and no faces.

## Work on it yourself

```sh
npm run new -- acme --name "Acme"        # the folder, the brief and a start. Or --screen, or --act
npm run capture -- look https://acme.com --film acme
npm run photos -- shoot hero "Studio photograph, a brass padlock..."
npm run studio                           # scrub it while the agent edits
npm run motion -- acme --changes         # every change of the film, large
npm run check -- acme                    # the rules
npm run master -- acme                   # native 4K60 and a phone copy
```

Add `-- --help` to any of these. [AGENTS.md](AGENTS.md) lists every command. An agent has a rough cut in an hour or two. [What's new](CHANGELOG.md).

| What else helps | For | Without it |
| --- | --- | --- |
| [uv](https://docs.astral.sh/uv/) | Sound, photo cut-outs, the film checks. It fetches Python for you | The examples still render |
| `UNSPLASH_ACCESS_KEY` (free) | Finding photographs from the command line | Old pictures need no key; photographs you download by hand |
| [Antigravity](https://antigravity.google) or [Codex](https://openai.com/codex/), signed in | Photographs made to measure, on the plan you have: `npm run photos -- shoot` | Free photographs from Unsplash, which is how Slowlane was made |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | A model that watches your references and your film | The tools write clips and questions for you to attach in a chat |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | `npm run music` finds a real track that is free to use, as in Slowlane and Bygone |
| [Blender](https://www.blender.org/download/) 4.2+ | [Short rendered accents](docs/worlds.md): a thing that turns, opens or is flown through | A flat film, which is a fine film |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and the design of the films. Photographs from Unsplash keep its licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
