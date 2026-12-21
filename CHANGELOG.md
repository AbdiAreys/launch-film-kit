# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- A direction engine that finds the film's idea before anything is built. [The method](docs/direct.md): dig sourced facts, have another model write the obvious film so it is banned, write many "X is also Y" ideas, sketch one still each, and a person picks from a contact sheet. `npm run direct`, `npm run sketch` and `npm run pick`. Abstract and product films use the same steps; a dial says how much of the film shows the product working.
- [Moves](docs/moves.md): the eight ways people found the idea in 41 studied launch films.
- `npm run audit` measures a film's fixed region (from `score.md` or `--invariant`) across every cut. A film whose fixed thing holds may flip its ground at every cut; one whose fixed thing breaks fails.
- Printed photographs: halftone, stencil, dot grid and grade through `@remotion/effects`, and two-ink riso, line screen and ordered dither ([craft-look](docs/craft-look.md#printed-photographs)). `npm run check` fails a film that simulates a material with an effect.
- `memory/devices.log`: every idea a film picks is struck for later films.
- `| cut: <reason>` on a line of `devices.md` strikes an idea before anyone draws it, and the contact sheet keeps the reason.
- `npm run photos` and `npm run fonts` work for a film that only has a `direction/` folder, so sketches use real photos and type.

### Changed

- The pitch skill now runs the direction engine instead of asking for three ideas.

- No more runs of full-screen number cards that flip the ground every beat. [The craft rules](docs/craft.md#showing-the-product) say one number, or numbers inside the picture that proves them, and `npm run audit` warns on a card run.

### Fixed

- `npm run photos -- bw` and `credits` stop on a film name they do not know. They used to write into the only film there was.
- The docs said Hourfold is 24 photographs. It is 24 hours of sky cut from 22 photographs.

## [0.2.0] - 2026-12-19

**One look, led by Hourfold.** Plain ground, crisp type, motion design and real photographs. [Watch the film](docs/media/hourfold-720p.mp4) or [follow the cut](films/hourfold).

### Added

- Hourfold, the finished example, with a page that follows it second by second.
- [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md) v3, the motion design skill by Leonxlnx, bundled whole and fitted to this kit.
- [The standard](docs/craft-world.md) every film is held to, and [nine ways to put a photograph in motion](docs/craft-look.md#nine-ways-to-put-a-photograph-in-motion).
- Film type: a catalogue of open fonts, a shortlist by feeling, your real words in each, and as many fonts as the film has voices.
- `npm run bar` and `npm run pace`, which hold a film beside the studied ones.
- A Claude Code plugin.

### Changed

- Photographs are the material of every film. The photo guide starts with gathering them.
- Rendered 3D goes in only when the owner asks. It has [its own page](docs/craft-3d.md) and a [starter scene](tools/blender/starter) that is already lit.
- Every cut declares what it carries across. Words cut in or rise. Music starts on the first frame.

### Removed

- The earlier example films.
- Shaders for light, fog, paint and grain. Nothing real is simulated in code.

### Fixed

- Renders left a copy of the film's bundle, about 120 MB, in the temporary folder each time.

## [0.1.0] - 2026-12-16

The first version.
