# Larder: intake

A short version of the film brief, and the assumptions made while building it.

## Answers

1. **The product.** Larder is an invented kitchen app: it plans dinner from what is already in your kitchen, so you buy
   nothing. It is for home cooks at the end of the day. The change in their day: the answer to "what's for dinner?" is
   already on the shelf; nothing is bought. There is no real UI code or demo account: the app is one white panel built in
   Remotion for shot 2.
2. **Claims.** Only what is on screen in the brief: the four items in the kitchen ("½ lemon", "3 eggs", "1 spinach leaf",
   "some rice"), the recipe "Lemon egg rice with spinach", "4 of 4 in your kitchen", "0 to buy", "20 min", and its three
   steps. Every number and name is invented.
3. **Brand.** Wordmark "Larder." in Fraunces 700. No logo symbol, no mascot. Palette: oat `#EFE7DA`, white `#FFFFFF`,
   ink `#1E1B16`, tomato `#D8432B`, deep green `#1F4D36`, with a quiet UI edge `#E2D8C6` (and muted `#8B8172` for
   "20 min"). Type: Fraunces 700 for big type (tracking -0.02em) and DM Sans 500/700 for the app UI, both from
   `@remotion/google-fonts` (SIL Open Font License). Banned looks: crossfades, dissolves, opacity fades on type, pills,
   symbols read as emoji, stock icons, people, hands, real brands, URLs, and anything else outside the brief.
4. **References.** No reference films were supplied with the brief. The finished example `films/cairn` was read for
   method only (timing, harness, sound formats); its look, colours, words and fonts are not reused.
5. **Delivery.** 16:9 only, 1920x1080 at 30 fps (the lead renders the 4K60 master). Length 32.0 s: 12 bars at 90 BPM,
   beat 20 frames, bar 80, total 960 frames. No posting or full render in this task.
6. **Budgets.** No paid tools: score and foley use only the kit's CC0 samples and modelled sounds, and photos are the
   four already in `public/larder/photos/`. Credits in `public/larder/photos/credits.json` are unchanged.
7. **Hard rules.** No people, faces or hands; no real brands, logos, URLs or domains; no AI video or generated faces; no
   emoji; corner radius at most 8 px; fonts and text measured with `useWidths`; nothing fades in; nothing outside the
   palette; words in `banned.txt` never appear on screen. Exactly one Blender shot, procedural only.
8. **The machine.** Blender 5.3 with an NVIDIA RTX 5070 Laptop GPU (OPTIX), rendering the 240-frame board shot at
   1920x1080 with 32 samples and the OIDN denoiser. No other GPU jobs run while it renders.

## Assumptions made

- The brief's "mute" colour for "20 min" is a warm neutral `#8B8172`; the 1 px panel edge is `#E2D8C6` as specified for
  the app panel.
- Labels on oat tiles are ink; labels on the green and tomato tiles are oat (the brief names the tile colours and the
  oat text on coloured tiles, and leaves the oat-tile text to the palette).
- During `clear`, the three tomato extras slide together to frame-right, off the board and out of the frame.
- The "one low piano note" on `leftovers.ask` and the "last chord" on `end.word` are played by the score on those
  events, and listed under `silent` in `cues.json` with that reason.
