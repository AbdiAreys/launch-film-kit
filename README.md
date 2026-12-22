<h1 align="center">
  <a href="docs/media/hourfold-720p.mp4">
    <img src="docs/media/hourfold.webp" alt="Hourfold, a launch film made with this kit. Six strips of real sky turn on a drum until everyone is awake, then fold into the mark." width="752">
  </a>
</h1>

<p align="center">
  <a href="docs/media/hourfold-720p.mp4"><b>Watch with sound</b></a> · 28 seconds · 720p copy of a 1080p60 film ·
  <a href="films/hourfold">Source</a> ·
  <a href="CREDITS.md">Credits</a>
</p>

**Launch Film Kit** gives a coding agent everything it needs to make a launch film for your product: motion design, real photographs, your real interface, type with a reason, a score and sound effects on the frame, and tools that tell it when something looks wrong. It runs on your own computer. You get the film **and the code to change it**.

The film above is Hourfold, for a scheduling app that does not exist. It is the sky at each of the 24 hours, cut from 22 photographs, and nothing in it was rendered in 3D or generated.

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#try-the-edit">Try the edit</a> ·
  <a href="films/hourfold">Study the cut</a> ·
  <a href="docs/craft.md">Field guide</a>
</p>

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
| **Claude Code** | Reads [CLAUDE.md](CLAUDE.md) in the folder, or install the plugin below |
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
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score on public-domain recordings. Hourfold was made that way |
| [Blender](https://www.blender.org/download/) 4.2+ | Only a film where you ask for rendered 3D | Nothing |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Inside Hourfold

![Six frames from Hourfold: Your 9:00 over a strip of skies, six cities and their times, the drum with the hour that works, 16:00 in Lagos, the clocks changing, and the mark](docs/media/hourfold.jpg)

### Try the edit

**Put everyone to bed an hour earlier.** In [`films/hourfold/ui/people.ts`](films/hourfold/ui/people.ts), change `SLEEP = 23` to `SLEEP = 22`. Then render one frame:

```sh
npm run stills -- hourfold find:110
```

Hanoi goes dark, and "6 of 6" becomes "5 of 6". The picture is drawn from the product's own arithmetic. Put it back and watch the whole film with `npm run demo -- hourfold`.

**See how the cut works.** [Follow the film second by second](films/hourfold), with the decision behind each moment and where it lives in the code.

## Try a brief

> Make a 25-second launch film for our recipe app. It tells you what to cook from what is already in the kitchen. Find real photographs of the ingredients, all in the same light.

A good cut makes one dinner, from things you can name. It does not show a grid of food.

> Make a 20-second film for our invoice tool. One plumber, one late invoice, paid by the end. Use the real interface.

A good cut follows that one invoice until the money arrives, with the screen big enough to read on a phone.

> Re-cut this launch film. Keep the music. People say they don't know what the product does.

A good cut says it by second five, with the sound off.

## What the kit gives your agent

| Creative decision | What it gets |
| --- | --- |
| What is the idea? | [A chain](docs/chains.md): one thing turns into the next until it is your mark. Written as one line, proved in eight moving seconds before anything else is built |
| What if I only have a name? | [A brand set-up](docs/brand.md) first: one key picture, two or three colours, one typeface, and the mark in real places |
| What should it look like? | [Real things in real places](docs/worlds.md): photographs, your product, textured objects somebody can name. Every film here has its own colours, letters and world |
| Where do the pictures come from? | [Real photographs](docs/06-photos.md), searched, compared, cut out, graded as a family and credited |
| How should it move? | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), the whole motion design skill by Leonxlnx, fitted to this kit, and [curves and durations](docs/craft-motion.md) measured on 39 launch films |
| How does one shot become the next? | [Nine ways](docs/chains.md#ways-one-thing-becomes-another) for one thing to become another, and motion blur for flat scenes. No bare cuts, no crossfades |
| Which letters? | [A font with a reason](.agents/skills/set-film-type/SKILL.md), or one for each voice, compared in your real words |
| What does it sound like? | [Music from the first frame and one sound for each visible change](.agents/skills/score-launch-film/SKILL.md), placed from the same frame numbers as the picture |
| Is it any good? | [Fresh eyes every round](.agents/skills/review-launch-film/SKILL.md), and checks for type nobody can read, flicker, dead stretches and sound that misses |
| Can it have 3D? | [Yes](docs/worlds.md), in Blender, on your own computer, when it makes a movement possible. Never a plain-coloured shape |

There is no AI video here, no generated faces and nobody talking to camera. Nothing on screen is code either: a film shows what people will have, not how it works.

## See it work

```sh
npm run new -- acme --name "Acme"       # a film that already renders, with sound
npm run capture -- look https://acme.com --film acme
npm run photos -- search kettle "copper kettle white background"
npm run fonts -- suggest calm outdoors
npm run studio                          # scrub it while the agent edits
npm run stills -- acme every:4 --no-words --sheet 10   # do the pictures say it without the words?
npm run master -- acme                  # native 4K60 and a phone copy
```

Add `-- --help` to any of these. [AGENTS.md](AGENTS.md) lists every command. [What's new](CHANGELOG.md).

**Time.** The first film made this way took about 22 hours over several days, most of it in review. You bring the taste: choosing good references and saying "that looks cheap" is what makes the film good.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and Hourfold's design. The photographs keep the Unsplash licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
