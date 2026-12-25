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

**Launch Film Kit** gives a coding agent everything it needs to make a launch film for your product: motion design, your real interface, type with a reason, a score and sound effects on the frame, and tools that tell it when something looks wrong. It runs on your own computer. You get the film **and everything it is made of, to change**.

The film above is about this kit, and the kit made it, music included. The soda, the font, the climbing app and the guitar do not exist.

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#inside-the-film">Inside the film</a> ·
  <a href="docs/tech.md">The tech look</a> ·
  <a href="docs/level.md">The level</a> ·
  <a href="docs/parts.md">The parts</a>
</p>

## Three looks

| | For | What it is |
| --- | --- | --- |
| **[Tech](docs/tech.md)**, where a new film starts | Software, AI, developer tools, hardware | Near-black or near-white, one signal colour that means something, your real screen filmed close, and motion design that says what the product does |
| **Colour**, the film above | Things people eat, wear, play or give | A strong ground for every thing in the film |
| **[Collage](docs/collage.md)** | Products that find, read, see or make something | Dark and strange: paintings, eyes, moons and engravings flash past in one shape, half picture and half characters, with quiet type and hype music |

## It asks before it designs

Your agent sends you nine questions in one message, the first being which way the film should lean: **surreal, practical, motion or tech** ([what each means](docs/directions.md)). Then it gathers your brand and draws three directions as real pictures, a few seconds of each moving. You pick one, or the ground of one and the move of another. Only then
does it design the film, and [the tools hold it to that](docs/start.md). It looks at every single frame before you see one.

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
| `UNSPLASH_ACCESS_KEY` (free) | Photographs from Unsplash | Museum art, NASA, Wikimedia Commons and Openverse need no key |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` | A model that watches your references and your film | The tools write clips and questions for you to attach in a chat |
| `ELEVENLABS_API_KEY` | Music and effects made for your film. Commercial use needs a paid plan | A sampler plays your score on public-domain recordings. Both films here were made that way |
| [Blender](https://www.blender.org/download/) 4.2+ | An optional rendered accent, a second or two | Nothing is lost: films are flat 2D, and a moment of depth needs no Blender and no graphics card |

Keys are read from environment variables and never written down. Anything that spends money shows its price first.

## Inside the film

![Six frames from the film: I made a soda, the can, letters that dance, a climbing app called Crux, a guitar that says Loud, and the score being placed under the shots](docs/media/press.jpg)

It plays on your machine as soon as you have cloned it:

```sh
npm run demo -- press
```

[Second by second](films/press), with what each part says and where it is made. The moves in it are [shared parts](docs/parts.md) your film can use: letters that push each other, an outline that becomes a photograph, a drawing made real.

[Hourfold](films/hourfold) is a quieter one, for a scheduling app that does not exist: the sky at each of the 24 hours, cut from 22 photographs. [Watch it](docs/media/hourfold-720p.mp4).

## Thirteen more, each another way

Films for products that do not exist, drawn in code. Click one to watch it. [All of them](docs/examples.md), with what each can teach your film and what it must never lend.

<table>
<tr>
<td width="50%"><a href="docs/media/examples/farsill.mp4"><img src="docs/media/examples/farsill.jpg" alt="Six moments of Farsill"></a><br><b>Farsill</b>, surreal: live sound from far away, to fall asleep to</td>
<td width="50%"><a href="docs/media/examples/eel.mp4"><img src="docs/media/examples/eel.jpg" alt="Six moments of Eel"></a><br><b>Eel</b>, motion: a night train, drawn with one line</td>
</tr>
<tr>
<td width="50%"><a href="docs/media/examples/setdown.mp4"><img src="docs/media/examples/setdown.jpg" alt="Six moments of Setdown"></a><br><b>Setdown</b>, practical: a mat that remembers every part you put down</td>
<td width="50%"><a href="docs/media/examples/latchet.mp4"><img src="docs/media/examples/latchet.jpg" alt="Six moments of Latchet"></a><br><b>Latchet</b>, tech: a chip in a luggage tag</td>
</tr>
<tr>
<td width="50%"><a href="docs/media/examples/douse.mp4"><img src="docs/media/examples/douse.jpg" alt="Six moments of Douse"></a><br><b>Douse</b>, surreal: a weighted lid for your phone</td>
<td width="50%"><a href="docs/media/examples/noonward.mp4"><img src="docs/media/examples/noonward.jpg" alt="Six moments of Noonward"></a><br><b>Noonward</b>, motion: a calendar that moves meetings before noon</td>
</tr>
<tr>
<td width="50%"><a href="docs/media/examples/nodalong.mp4"><img src="docs/media/examples/nodalong.jpg" alt="Six moments of Nodalong"></a><br><b>Nodalong</b>, practical: the smoothest way home with a pram</td>
<td width="50%"><a href="docs/media/examples/leggio.mp4"><img src="docs/media/examples/leggio.jpg" alt="Six moments of Leggio"></a><br><b>Leggio</b>, tech: every part of an orchestra, kept the same</td>
</tr>
</table>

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
| Where does it start? | [A whole film that already moves like the one above](docs/parts.md#acts), with no 3D, in three shapes: for software with a screen, for an API or a model, for things people hold |
| What does it show? | [Your product](docs/brand.md): its one real control, its screens with real content, what people make with it, its mark, its letters and colours. No invented characters |
| What is it made of? | [Motion design](docs/level.md#what-carries-it): your product's own parts, letters, lines, light and colour, and [a cast of what can act](docs/parts.md#what-can-act) |
| Which way does it lean? | [Surreal, practical, motion or tech](docs/directions.md): you pick, from [three directions drawn for your product](docs/start.md) |
| Where do the pictures come from? | [Every free bank worth knowing](docs/assets.md): archive film, NASA, museums, photographs, sounds, music, fonts and icons, most of them one command away, with the licence written down |
| Where does everything stand? | [Balance](docs/balance.md): what is heavy, what answers it, where words sit and how large, measured on 68 launch films |
| Does it hang together? | [Native](docs/native.md): words, screens and characters stand in the scene, and nothing is pasted on |
| Can it have photographs? | [When the idea is one](docs/06-photos.md): searched, compared, cut out, graded as a family and credited. Paintings, prints and space pictures too. Anything the licence allows, and the product leads |
| How should it move? | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), the whole motion design skill by Leonxlnx, fitted to this kit, and [curves and durations](docs/craft-motion.md) measured on 39 launch films |
| How does one shot become the next? | [Nine ways](docs/chains.md#ways-one-thing-becomes-another) for one thing to become another, and [the code for them](docs/parts.md). No bare cuts, no crossfades |
| Which letters? | [A font with a reason](.agents/skills/set-film-type/SKILL.md), or one for each voice, compared in your real words |
| Can somebody speak? | [A voice-over](docs/07-sound.md#a-voice-over), if you want one: your agent offers it once. ElevenLabs, any other tool you have, your own recording, or a free voice on your computer |
| What does it sound like? | [Music from the first frame and one sound for each visible change](.agents/skills/score-launch-film/SKILL.md), placed from the same frame numbers as the picture |
| Is it any good? | [Fresh eyes every round](.agents/skills/review-launch-film/SKILL.md), and checks for type nobody can read, flicker, dead stretches and sound that misses |
| Can it have 3D? | If your computer can make it: `npm run doctor` says so. Every film is complete without it. The flat picture can [tip back or open](docs/parts.md#a-moment-of-depth) for a second or two on any computer. A [Blender render](docs/worlds.md) is optional, and never a plain-coloured shape |
| What if my computer is small? | `npm run render -- <film> --light` makes the same film at 720p |

There is no AI video here, nobody talking to camera and no generated people. A stock licence does not cover the person in the picture, so the tools point out every face and ask why it is fine. Nothing on screen is code either: a film shows what people will have, not how it works.

## See it work

```sh
npm run ask -- acme --name "Acme"        # the questions, and the page for your answers
npm run capture -- look https://acme.com --film acme
npm run footage -- search night city lights at night
npm run explore -- acme                  # three directions on one page: pick one, and the film starts as those boards
npm run new -- acme                      # your pick, playing in time with a score: the slate the film grows from
npm run photos -- search rack "server rack blue light"
npm run fonts -- suggest calm outdoors
npm run studio                          # scrub it while the agent edits
npm run stills -- acme every:4 --no-words --sheet 10   # do the pictures say it without the words?
npm run frames -- acme                  # every frame, looked at before you see it
npm run round -- acme --words "the words are too big, love the door"   # and again
npm run master -- acme                  # native 4K60 and a phone copy
```

Add `-- --help` to any of these. [AGENTS.md](AGENTS.md) lists every command. [What's new](CHANGELOG.md).

**Time.** An agent has a rough cut with sound in an hour or two. The film above took 27 of them. You bring the taste: saying "that part drags" or "that looks cheap" is what makes the film good.

## Contributing

Open an issue with the brief, the film and what looked wrong. Run `npm test`, `npm run typecheck` and `npm run check -- <film>` before a pull request. Reference films belong to whoever made them: study them on your own machine, and never add one here.

## License

[MIT](LICENSE) for the code, the guides and the design of both films. The photographs keep the Unsplash licence, the fonts the Open Font License, and Cinetic its own [MIT licence](.agents/skills/make-launch-film/cinetic/LICENSE.txt). [CREDITS.md](CREDITS.md) lists everything.

**Before you use it at work:** Remotion, which renders the film, is free for individuals, non-profits and companies of up to three people. [Larger companies need a licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
