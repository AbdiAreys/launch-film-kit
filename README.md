<h1 align="center">
  <img src="docs/media/films.webp" alt="Launch Film Kit. Four films playing side by side: phones in the lanes of a road, old code that opens into the reason it was written, a chameleon that takes a word with its tongue and gives it back in another language, and a rooster whose cry fills the frame." width="860">
</h1>

<p align="center">
  <b>Launch films for software, made by your coding agent.</b><br>
  <a href="docs/media/slowlane-720p.mp4">Slowlane</a> ·
  <a href="docs/media/bygone-720p.mp4">Bygone</a> ·
  <a href="docs/media/chameleon-720p.mp4">Chameleon</a> ·
  <a href="docs/media/rooster-720p.mp4">Rooster</a>
</p>

Say what your software does. Your agent comes back with a film of it: your interface rebuilt so that it can move, real photographs that act, letters chosen for it. It renders on your own computer, and you keep the film **and everything it is made of, to change**.

<p align="center">
  <a href="#two-films-to-choose-from">Two films to choose from</a> ·
  <a href="#install">Install</a> ·
  <a href="#ask-for-one">Ask for one</a> ·
  <a href="#why-it-does-not-look-generated">Why it does not look generated</a> ·
  <a href="AGENTS.md">The map</a>
</p>

## Two films to choose from

| Screen film | Act film |
| --- | --- |
| Your product at work, large enough to read, in the world of the people who use it. One picture of what it does carries everything, from the first frame to the name | One real thing does with its own body what your product does. A chameleon says the same word again in another language. No screen explains it faster |
| 20 to 30 seconds. For a place where work happens | 10 to 20 seconds. For a product that is one verb |
| [![Twelve frames of Slowlane: a house as large as the frame with the words 4,000,000 people use your app, phones in the lanes of a road, one apricot lane, the product's window, and the name](docs/media/slowlane.jpg)](docs/media/slowlane-720p.mp4) | [![Twelve frames of Chameleon: its tongue takes a word, its skin turns from green to blue to yellow, a video call with three of them, a branch that becomes the name Tongues](docs/media/chameleon.jpg)](docs/media/chameleon-720p.mp4) |
| **[Slowlane](films/slowlane/README.md)** gives a new version to one percent of the people first. Its film is a road | **[Chameleon](films/chameleon/README.md)** is for Tongues, which translates a call while people talk |
| [![Twelve frames of Bygone: a line of old code on black, the pages and people it came from, and the reason in orange](docs/media/bygone.jpg)](docs/media/bygone-720p.mp4) | [![Twelve frames of Rooster: the same bird cries in Japanese, French and English, its comb pushes up the words same voice, three birds in a call](docs/media/rooster.jpg)](docs/media/rooster-720p.mp4) |
| **[Bygone](films/bygone/README.md)** knows why a line of code is the way it is. Its lines open into what they were written for | **[Rooster](films/rooster/README.md)** is for Tongues too, by another agent. No frame of the two could be exchanged |

None of these products exists. Each film has a page that follows it frame by frame and says why it works, and each plays on your machine as soon as you have cloned the kit: `npm run studio`. The two act films have no sound.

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
| **The idea comes first, in words.** What the product does, one true case, and one picture of it that no other product could use | [Six lines](.agents/skills/make-launch-film/SKILL.md) for a screen film. For an act film [eight things, the first three crossed out](docs/act-film.md#1-the-verb-and-eight-things) |
| **You see it before it moves.** | Twelve still frames, then rough cuts. Your words beat every number |
| **Everything becomes the next thing.** Nothing is swapped, nothing slides in from nowhere | A table of what becomes what, and `npm run motion -- <film> --changes`, which lays out every change large enough to look at |
| **Pause anywhere, and it is a whole picture** | No half words, no empty boxes. The same command shows them |
| **Your product is drawn, never pasted** | [The screen in code](docs/ui.md), with true names, times and amounts in it |
| **One calm piece of music.** No bangs, no pops, no whooshes, unless you ask for them | [Nothing strikes](docs/craft-sound.md#nothing-strikes), and `npm run sound` lists every blow in a mix |
| **It is measured against films that somebody liked** | `npm run bar` reads movement, rests, cuts and colour. `npm run qa` hands the film to new agents that open every frame and compare it with the examples blind |

[How the first films were built, what was wrong with every first cut, and what mended it](docs/three-films.md) is on one page.

There is no AI video here, nobody talking to camera, and no faces.

## A third kind

Ask for it by name. In a [film made of pictures](docs/pictures/README.md) everything moves all the time, and one thing after another turns into the next.

| | |
| --- | --- |
| [![Press, a film about this kit: a wedge of melon becomes a can of soda, a font shouts its own words, a letter grows into a mountain, a guitar pick is the play button](docs/media/press.webp)](docs/media/press-720p.mp4) | **[Press](films/press)**, the example of a film made of pictures. Four products that do not exist, each growing out of the one before it. [Watch](docs/media/press-720p.mp4) |
| [![Twelve frames of Moons: a red sun in an old painting, a pointer boxing a red moon as my app, Need a launch film on a strip with a play button, a white camellia with a red heart, a paper wheel of 1540 with the clock of the film in the middle, couples dancing on a disc of 1893, a song written as a circle, a song written as a heart, a second moon in pink, and the pictures round the name](docs/media/moons.jpg)](docs/media/moons-720p.mp4) | **[Moons](films/moons)**, about this kit itself. One shape that never leaves its place, in pictures between 110 and 750 years old, all free to use. [Watch](docs/media/moons-720p.mp4) |

## Work on it yourself

```sh
npm run new -- acme --name "Acme"        # a screen film: the folder, the brief and a start. --act for an act film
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
| [Antigravity](https://antigravity.google) or [Codex](https://openai.com/codex/), signed in | Photographs made to measure, on the plan you have: `npm run photos -- shoot` | Free photographs from Unsplash, which is how Rooster was made |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | A model that watches your references and your film | The tools write clips and questions for you to attach in a chat |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score on public-domain recordings, or the film makes its music in code, as Slowlane and Bygone do |
| [Blender](https://www.blender.org/download/) 4.2+ | [Short rendered accents](docs/worlds.md): a thing that turns, opens or is flown through | A flat film, which is a fine film |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and the design of the films. Photographs from Unsplash keep its licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
