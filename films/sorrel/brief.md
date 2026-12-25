# Sorrel: the brief

`npm run ask -- sorrel` prints the questions. Nothing is designed until the person has answered and has picked a direction ([the start](../../docs/start.md)).

## The answers

In their words, one line each. Never fill one in for them. What you looked up yourself goes in the brand kit, not here.

**Direction:** practical, tech (assumed from the product's overnight routine and the owner's taste for dark-mode, detailed interface)
**Must say:** Sorrel bakes bread overnight in four ovens and leaves it on your doorstep before seven on eleven bicycles; tell it once how your week looks (who is home, who moved out, when guests come) and every morning the right loaf is there. Only claims on screen: four ovens, eleven bicycles, baked overnight, doorstep before seven, your household week sets the bake.
**Films they love:** None brought; in their earlier words they love films that are "quick and snappy, where things turn into other things, with real detailed interface in dark mode and a unique look." Measured against the kit's examples: `Churr`, `Farsill`, and `Eel`.
**Never:** Plain and empty frames, interface that looks slapped on, generic interface, one colour filter over everything, jumpy cuts, heavy letters, bounce, static pieces sliding about, cartoons, slideshows; plus bakery clichés (sunlit marble tables, kraft-box unboxings, smiling customers tearing bread).
**Brand assets:** None supplied (invented product); provisional wordmark, dark-mode weekly household screen, palette, and font set are assumed and documented in `films/sorrel/kit/KIT.md`.
**Audience:** Assumed: households within the bakery's bicycle radius — families, couples, and hosts whose week changes — seeing the film online before signing up.
**Format:** 16:9 wide, 1920x1080 at 30 fps, 20 seconds (10 bars at 120 BPM = 600 frames); video, never a page; no 3D rendering.
**Voice-over:** None (assumed: the bread, the night, the doorstep, and close acoustic foley carry the film without a narrator).
**Music:** Acoustic ensemble from the kit's CC0 sampler (felt piano in the night, upright bass/brushes/pizzicato/guitar in the app, quiet breath in bar 7 beats 1–2 before morning blooms in G major on bar 7 beat 3 through bar 8, ringing chord on bars 9–10).

**Answered by:** assumed (2026-12-25)
**In their words:** "The person is asleep. They told you to run without them ('you pick')." Earlier taste: "quick and snappy, where things turn into other things, with real detailed interface in dark mode and a unique look."

<!-- Direction: surreal, practical, motion or tech, the main one first and at most two (docs/directions.md).
Answered by: "owner" and the date. Or "assumed", only when they told you to run without them.
In their words: quote how they said the film should feel. When assumed, quote where they told you to go on alone. -->

## Settled from the answers

**Energy:** lively

"calm" for a quiet film on purpose. Lively films are held to numbers for pace and colour (`npm run bar`, `docs/level.md`).

**Look:** tech

`npm run explore -- sorrel --pick` writes this from the direction they picked: "tech" (`docs/tech.md`), "collage" (`docs/collage.md`) or "colour" (`docs/worlds.md`).

**Brand colours:** Bakehouse charcoal `#0C0F15`, surface slate `#131822`, flour white `#F3EDE2`, muted ash `#9AA3B5`, oven-deck amber `#F2A03D` (`#C66715` on sunlit wall) held back for what is baking tonight and Thursday's guest change, and morning doorstep limestone `#EDE6D8`.
**Brand typeface:** none yet (free Fontsource faces: Work Sans 500 for voice and UI, Spline Sans Mono 400–500 for oven times, weights, and bike routes).
**Type range:** Medium weight (500) max, nothing under 24 px at 1920. Large display figure (`156 px`) for the Thursday household count (`2 -> 6`), `108–140 px` for perspective surface lines, `236 px` for `Sorrel`, `38 px` flour-white ink for `sorrel.example`, and `24–42 px` Spline Sans Mono for real times, weights, ovens, and bike numbers.
**Brand kit:** `films/sorrel/kit/KIT.md`
**Key picture:** Direction A ("Before Seven", picked): the dark timber shop window (`window.jpg`) at 03:10 with its three shelves of loaves waking unevenly before swinging square into Sorrel's three dark oven rows.
**Only ours:** Three photographed bakery shelves turning in place into three live dark-mode oven rows driven by a household's changing week (`Tariq moved out`, `Thursday +4 guests`), diving straight through the scored boule onto the morning doorstep before seven, and ending with the loaf's torn score drawing the mark.

**Code on screen:** no

It becomes "yes" only when the people the film is for write code.

**Budgets.** $0 for all tools (no paid keys, no ElevenLabs, no paid stock; free CC0/CC BY photographs and kit CC0 audio only, per `TASK.md`).
**The machine.** Lead renders on a separate machine (`DRAW explore`, `DRAW demo`, `DRAW stills`); local workspace handles files and metadata only, no 3D rendering.

## Claims allowed on screen

Word for word, each with who said it. Nothing else is claimed.

- "Four ovens. Eleven bikes." (Product brief, `task.md`)
- "Baked while you sleep." / "Baked overnight. Before seven." (Product brief, `task.md`)
- "Every morning, the right loaf." (Product brief, `task.md`)
- Real household example arithmetic (`42 Alder Rd`: Mon–Wed 2 home = Country Miche 450 g; Tariq moved out to Leeds; Thu ordinary = Milk Rolls, +4 guests = 6 home, Sesame Boule + Bâtard 1,600 g, Oven 2 at 03:10 / 235 °C, 18 -> 22 / 22 loaves, Bike 07 leaves 04:40, doorstep 06:30 everywhere; Fri 1 home = Dark Seeded Rye 400 g). (Assumed example case)
- Web address: `sorrel.example` (Turn 3 `task.md`)

## What the film shows

Six to ten specific things somebody will have with this product. Things a child could name, not features. Beside each, how it is drawn from the kit (`docs/brand.md`, the cast), never a box, a bar or a disc.
Motion design carries the film. Name a photograph or a render here only with the reason the film needs it (`docs/level.md`).

1. **The 03:10 timber bakehouse window** — real photograph (`window.jpg`), its three shelves glowing unevenly under large perspective words on the top shelf edge before swinging square via `<Facing>`.
2. **A cut Country Miche loaf on a dark board** — real photograph (`crumb.jpg`) filling Oven 1's top row.
3. **Warm Milk Rolls on a wire bakery rack** — real photograph (`rack.jpg`) for the ordinary two-person Thursday state in Oven 2 before guests are toggled on.
4. **A giant floured, scored sourdough boule** — real photograph (`floured.jpg`) swapped into Oven 2 and dived straight into until it fills the frame.
5. **A dark seeded rye loaf on a wooden peel** — real photograph (`peel.jpg`) for Friday's solo small loaf in Oven 3.
6. **The household week control (`42 Alder Rd`)** — pared-down dark left rail showing the Thursday count (`2 -> 6` in four discrete steps), the 7-day strip with four Thursday guest marks, and three household rows (`Nadia & Sam`, `Tariq — Moved out · Leeds`, `Thursday supper · +4 guests`).
7. **The doorstep at 04:40 night** — real photograph (`lantern.jpg`), with `04:40 · Bike 07` on the dark door boards to the right as coming daylight grows from the left.
8. **The sunlit morning doorstep before seven** — full-frame real photograph (`crate.jpg`, no panel), with `"Before seven."` on the pale wall clear of the crate handle; the camera travels in one move from the wall and words down into the wooden crate to the red lid of the nearer bottle, and the round lid opens onto the round loaf, where the three shelf lines, `236 px` `Sorrel`, tagline, and `38 px` `sorrel.example` arrive 11 frames apart while the loaf's thin crust score draws slowly to the last frame.

## The chain

1. Dark timber shop window shelves light unevenly under evenly spaced top-shelf perspective type -> bay swings square at frame 40 so the three shelves become three dark oven rows -> camera flows without stopping into the household column as the pointer presses Thursday's `+4 guests` at frame 170 -> `2` steps cleanly to `6` in four 4-frame steps lighting Thursday's marks and adding loaves `18 -> 22` -> Oven 2 swaps from Milk Rolls (`rack.jpg`) to Sesame Boule + Bâtard (`floured.jpg`, `For 42 Alder Rd · 6 home`, `Bike 07 · 06:30 · 1,600 g`) -> camera dives straight into the boule photo at frame 210 -> boule shifts right and up so `"Four ovens. Eleven bikes."` stands completely clear on the bare ochre table at bottom-left -> wooden doorway edge sweeps in `lantern.jpg` (60 frames), address arrives 10 frames later, dawn light grows from the left 14 frames later and sweeps as soon as it reaches the lantern -> sunlit diagonal sweeps into full-frame `crate.jpg` with `"Before seven."` on the pale wall clear of the handle -> camera travels in one move down into the wooden crate to the red lid, which opens onto the loaf -> three shelf lines, `236 px` `Sorrel`, tagline, and `38 px` `sorrel.example` arrive 11 frames apart (all settled 47 frames before the end) while the loaf's thin baker's score draws slowly to frame 599.
2. **Chosen chain (one continuous place, 10 bars at 120 BPM = 20.0 s):**
   - `window -> week` (mid-frame 65): the glowing shelves of `window.jpg` swing square directly into Oven 1–3's horizontal bands while the household column enters seamlessly into the camera's push.
   - `week -> boule` (mid-frame 232): the dark UI glides cleanly off all four edges as `into(OVEN2_PHOTO_BOX)` enlarges `floured.jpg` to fill the frame.
   - `boule -> lantern` (mid-frame 316): a dark timber door edge sweeps straight across the crust into the 04:40 lantern doorstep as the bicycle freewheel coasts to a stop.
   - `lantern -> morning` (mid-frame 394): growing morning light on the wooden door boards reaches the lantern and sweeps diagonally into sunlit full-frame `crate.jpg`.
   - `morning -> close` (mid-frame 475): one camera move travels from the pale wall down to the red lid of the nearer bottle; the lid opens onto the loaf, in the same place and as wide.

## The joins

Before any shot is built: one line for every shot after the first, by its name in `timing.ts`. A line you cannot finish is a cut with nothing in it: change the chain, not the wording.

| Into | Stays | Its job, before and after | Why only this product | Card |
| --- | --- | --- | --- | --- |
| week | The three horizontal bakery shelves (`BAY`) | Wooden shelves holding loaves in `window.jpg`; become the three dark-mode oven rows (`Oven 1–3`) in the app | Only a real overnight bakery's shelves map 1-to-1 onto its oven schedule rows | In place / `<Facing>` |
| boule | Oven 2's scored sourdough boule (`floured.jpg`) | The updated Thursday guest loaf inside Oven 2's row; expands via `into()` to fill the entire frame | The product's screen exits straight through the actual loaf it just scheduled | Through a window in a photo / `into()` |
| lantern | The dark wooden doorway edge | Sweeps across the full-frame boule crust; becomes the dark door frame of `lantern.jpg` at 04:40 | Connects the overnight bakehouse directly to the pre-dawn doorstep | Same darkness / seam |
| morning | Growing morning daylight across the doorway | Dawn light growing across `lantern.jpg`'s wooden boards until it reaches the lantern; sweeps diagonally into sunlit full-frame `crate.jpg` | Sorrel's promise is night-to-morning arrival before seven | The place changes / diagonal wipe |
| close | The round lid of the nearer milk bottle | The lid opens and the round loaf lies inside it, in the same place and as wide | What was left on the doorstep holds what the film began with | Same shape / the lid opens |
