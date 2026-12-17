# Launch Film Kit

Everything needed to make a product launch film on one computer: Remotion edit, Blender shots, real photos, a score and
foley locked to the picture, and the process that makes it good. If you were asked to make a film, follow
[.claude/skills/launch-film/SKILL.md](.claude/skills/launch-film/SKILL.md). This file is the map.

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `treatment.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `ui/`, `blender/`, `sound/`. `index.ts` registers it; there is no list to edit |
| `films/cairn/` | The finished example. An invented product |
| `public/<film>/` | What the film loads: `3d/` sequences, `photos/`, `audio/`, `textures/` (UI stills that Blender prints on things) |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, font gate, asset loading, contours, fog, paint, grain |
| `templates/film/` | What `npm run new` copies |
| `tools/` | `cli/` (the npm commands), `study/` (reference films), `blender/`, `photos/`, `sound/` |
| `docs/` | One guide per phase, agent briefs, lessons |
| `out/` | Everything generated. Never committed |

Commands: `npm run doctor | new | studio | stills | demo | render | textures | 3d | photos | study | sound | check | review |
master`. Add `-- --help` to any of them.

- `npm run check` and `npm test` pass before you call anything done. `npm run typecheck` too.
- Frame numbers live in `timing.ts` only. Text on screen that appears in two places comes from one constant.
- A shot is a pure function of the frame: no `Math.random`, `Date`, timers or CSS transitions. Use `rand()` from
  `src/engine/motion.ts`.
- Measure text with `useWidths`; it waits for the fonts. Never guess a width.
- Every photo, font, sample and 3D asset that is not yours gets a line in `CREDITS.md`.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and need `--yes`.
