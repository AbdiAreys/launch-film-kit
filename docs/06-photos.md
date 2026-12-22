# Photos: the material every film is made of

Anything real on screen is a real photograph, found online and credited: a sky, a kettle, a ball of yarn, a street, a face. Nothing is simulated in code, and nothing is generated. Unsplash and local background removal cost nothing.

Hourfold is the proof. It is a scheduling app, which has nothing to look at, and the film is the sky at each of the 24 hours, cut from 22 photographs, graded until they made one day. That gathering took longer than any shot, and it is why the film works.

## Gather before you draw

1. **Find the subject.** What in this product's world is worth looking at? Ask for a thing, not a mood: "dusk sky orange", not "time" or "connection".
2. **Search wide, keep little.** Three or four searches, forty pictures on the sheets, four kept. Choose for light, for a plain background and for an edge you can cut. Hourfold's 24 hours were chosen one at a time, each beside its neighbours.
3. **Make one family.** The same kind of light, angle and distance, then one grade over all of them. Put them side by side at thumbnail size: the one your eye stops on is the one to replace.
4. **Give them a simple shape.** A strip, a circle, a band, a row: a shape that says what the product does and can slide, turn, open and fold. [Nine ways](craft-look.md#nine-ways-to-put-a-photograph-in-motion).
5. **Finish one still** with the real words on it before you build a shot.

Never use generated faces: the owner of the first film saw them at once, and they helped get a film rejected.

## What you need before starting

- The plan's photo list: role, what it shows, orientation, the shot it is for.
- `UNSPLASH_ACCESS_KEY` set (free). Without it, download photos by hand into `photos/raw/` and start at step 3.
- `uv` installed. The cut-out step downloads its model the first time it runs: about 1 GB for each of the two.

## The one rule about changing a photo

A photo is changed only by colour (black and white is typical) and by removing its background. Never alter a person's
face, body or clothes. That includes retouching a mark off a garment: pick a different photo.

## Steps

All photo work goes through one command, `npm run photos -- <step>`. `npm run photos -- --help` lists the flags.

1. **Search once per role.** `npm run photos -- search <slug> "<query>" [--orientation portrait]`, for example
   `search nurse "nurse portrait natural light hospital" --orientation portrait`. Results are cached, because a demo key allows 50
   requests an hour.
2. **Look at the contact sheet** yourself and choose for light, expression, composition and room for type. Reject
   visible logos, text, and faces too small to read on a phone.
3. **Download with `get`.** It fires Unsplash's download ping, which the API terms require, and saves the
   photographer's name and link for the credits. Do not skip it by saving the image from a browser.
4. **Finish places and objects** with `bw <name> <id> --keep-colour`. A whole photo becomes a plain colour JPEG in
   `public/<id>/photos/`; a cut-out keeps its colours and its alpha. `scan` finds anything in that folder, and a shot reads it with
   `<Photo name="kettle" .../>`, the file name without its extension.
5. **Cut out people** with `cut <name>` (model `birefnet-portrait`), and objects with `cut <name> --object` (`birefnet-general`).
   A plate, a cup or a clock seen from above is cut with `cut <name> --ellipse cx,cy,rx,ry`: the models keep the food and throw the plate away.
   Both models are MIT licensed. After rembg it removes the old background's colour from the edge pixels, so no halo shows on a dark or a
   light ground.
6. **Check every cut-out's edge.** `uv run tools/photos/edgecheck.py <cutout.png> <out.jpg> <dark hex> <light hex>` composites
   it on your film's two grounds and zooms the edges. Pass your palette, not the defaults, and look at every one: dark hair on a light
   ground shows halos that a dark ground hides.
7. **Make black and white** with `bw <name> <id>`: a clean WebP with alpha. Only the colour changes.
8. **Write the credits.** `npm run photos -- credits <id>` writes `public/<id>/photos/credits.json`, and `npm run check` fails
   on a photo that is not in it. It also writes `films/<id>/credits.md`, for when the film is posted.

## Scan every photo for brand marks

Real photos are full of brands: payment stickers, bin labels, banners, city emblems, ticket machines, crests on
clothing. One street photo in the first film had six ([lessons](lessons.md#photos)). So:

1. Open each photo at full size and zoom into every sign, label and garment.
2. Choose another photo, or crop so the mark is out of frame. For a background-only plate with no people you may paint
   out a small mark: `uv run tools/photos/prepare.py <raw.jpg> <out.jpg> '<json>'` takes retouch boxes (`open` removes thin bright marks, `close` thin dark
   ones). For anything on a person or their clothes, choose another photo.
3. Check any retouch at 4K. A crest fix once left a jagged notch in a stethoscope that only showed at full size.

A cut-out removes background marks along with the background, which is one reason to cut out people.

## Styling photos for the film

- **Black and white cut-outs on a ground,** with a brand-colour graphic shape or fill behind or in the garments. A
  striped fill read as a glitch on the first film. A flat or softly graded fill worked.
- **Sky or place plates** under UI, graded to the act's time of day.
- **Places, skies, food and objects** keep their colour. Cut them to one shape, and grade them as a set.
- **Photos on a rendered card,** when the owner asked for 3D: give Blender the prepared JPEGs as image textures.
- Never put one photo behind every shot. Never let a photo fight the UI for attention.
- Faces and gestures must read at phone size. Crop with `fx` and `fy` in `<Photo>`, and look at a 540p copy.

## Gate

Every photo in `public/<id>/photos/` is in `credits.json` and `credits.md`. Every cut-out has an edge check you looked at. Nobody
has looked at a photo's corners and found a brand. `npm run check` reports no credit or asset errors.

## Common mistakes

- Using a generated face because the real photo was hard to find. Search again with different words.
- Searching again and again on a demo key until it is rate limited.
