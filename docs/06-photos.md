# Photos: where they come from, and how they are used

A film needs few of them, and [none as wallpaper](../.agents/skills/make-launch-film/SKILL.md#a-picture-is-not-wallpaper). Anything real on screen is a real photograph, found online and credited: a sky, a circuit board, a desk at 2 am, a row of servers, a street at night. Nothing is simulated in code, and nothing is generated. Unsplash and local background removal cost nothing.
Engravings, charts and old prints are found with `photos -- art`: [plates](pictures/plates.md).

Hourfold is the proof. It is a scheduling app, which has nothing to look at, and the film is the sky at each of the 24 hours, cut from 22 photographs, graded until they made one day. That gathering took longer than any shot, and it is why the film works.

## Gather before you draw

1. **Find the subject.** What in this product's world is worth looking at? Ask for a thing, not a mood: "dusk sky orange", not "time" or "connection".
2. **Search wide, keep little.** Three or four searches, forty pictures on the sheets, four kept. Choose for light, for a plain background and for an edge you can cut. Hourfold's 24 hours were chosen one at a time, each beside its neighbours.
3. **Make one family.** The same kind of light, angle and distance, then one grade over all of them. Put them side by side at thumbnail size: the one your eye stops on is the one to replace.
4. **Give them a simple shape.** A strip, a circle, a band, a row: a shape that says what the product does and can slide, turn, open and fold. [Nine ways](craft-look.md#nine-ways-to-put-a-photograph-in-motion).
5. **Finish one still** with the real words on it before you build a shot.

## No faces

Not from a photo site, and not generated. The licence of a stock photo covers the picture. It says nothing about the person in it, who never agreed to be
in an advertisement or to say the words you put beside them. So the tools refuse:

- `search` turns down words that ask for a person, and leaves out results described as people.
- `sheet` shows a blank where a photo has a face in it. `get` and `bw` stop.
- `check` fails a film with a face in `public/<id>/photos/`.

The search runs on your computer and looks for faces, not people: a hand on a keyboard passes, a stranger's face does not. It misses some, such as a head turned away or tiny
in the distance. Choose photos with nobody to recognise in them. A face that was drawn before there were cameras passes, when the credit has the year.

You do not need them. A person is there when their things are: the message they sent, a cursor with their name on it, the laptop still open at 2 am, the cup beside it.

## What you need before starting

- The plan's photo list: role, what it shows, orientation, the shot it is for.
- `UNSPLASH_ACCESS_KEY` set (free). Without it, download photos by hand into `photos/raw/` and start at step 3.
- `uv` installed. The cut-out step downloads its model the first time it runs: about 1 GB.

## The one rule about changing a photo

A photo is changed only by colour, by its crop and by removing its background. Never by inventing what was not there: pick a different photo.

## Steps

All photo work goes through one command, `npm run photos -- <step>`. `npm run photos -- --help` lists the flags.

1. **Search once per role.** `npm run photos -- search <slug> "<query>" [--orientation portrait]`, for example
   `search rack "server rack blue light" --orientation portrait`. Results are cached, because a demo key allows 50
   requests an hour.
2. **Look at the contact sheet** yourself and choose for light, composition and room for type. Reject
   visible logos and text.
3. **Download with `get`.** It fires Unsplash's download ping, which the API terms require, and saves the
   photographer's name and link for the credits. Do not skip it by saving the image from a browser.
4. **Finish places and objects** with `bw <name> <id> --keep-colour`. A whole photo becomes a plain colour JPEG in
   `public/<id>/photos/`; a cut-out keeps its colours and its alpha. `scan` finds anything in that folder, and a shot reads it with
   `<Photo name="rack" .../>`, the file name without its extension.
5. **Take the part you need** with `crop <name> x0,y0,x1,y1 <new name>`: one hand out of a sheet of studies, one instrument out of a page. It keeps the credit of the picture it comes from.
   Read the numbers off `look <name>`.
6. **Cut out things** with `cut <name> [<name> ...]` (model `birefnet-general`). Name all of them at once: the model loads once, and you get one sheet of every cut on cream, black and red.
   A drawing in outline comes out with holes where the paper shows inside the line. Take another drawing, one that is shaded all over, or fill the inside of its outline yourself.
   A dial, a cup or a lens seen from above is cut with `cut <name> --ellipse cx,cy,rx,ry`: the models keep what is on a plate and throw the plate away.
   The model is MIT licensed. After rembg it removes the old background's colour from the edge pixels, so no halo shows on a dark or a
   light ground.
7. **Check every cut-out's edge.** `uv run tools/photos/edgecheck.py <cutout.png> <out.jpg> <dark hex> <light hex>` composites
   it on your film's two grounds and zooms the edges. Pass your palette, not the defaults, and look at every one: a dark thing on a light
   ground shows halos that a dark ground hides.
8. **Make black and white** with `bw <name> <id>`: a clean WebP with alpha. Only the colour changes.
9. **Write the credits.** `npm run photos -- credits <id>` writes `public/<id>/photos/credits.json`, and `npm run check` fails
   on a photo that is not in it. It also writes `films/<id>/credits.md`, for when the film is posted.

## Scan every photo for brand marks

Real photos are full of brands: payment stickers, bin labels, banners, city emblems, ticket machines, crests on
clothing. One street photo in the first film had six ([lessons](lessons.md#photos)). So:

1. Open each photo at full size and zoom into every sign, label and garment.
2. Choose another photo, or crop so the mark is out of frame. For a background plate you may paint
   out a small mark: `uv run tools/photos/prepare.py <raw.jpg> <out.jpg> '<json>'` takes retouch boxes (`open` removes thin bright marks, `close` thin dark
   ones). For a mark on the thing itself, choose another photo.
3. Check any retouch at 4K. A crest fix once left a jagged notch in a stethoscope that only showed at full size.

A cut-out removes background marks along with the background, which is one reason to cut things out.

## A thing in a photograph of somewhere else

It has to look as if it was there when the picture was taken. In this order:

1. **Find a photograph that already has the thing in it.** The box on the shelf, the arm at its bench. Nothing beats it, and light, words and a cursor can still move over it.
2. **Or give it the whole frame,** on a plain ground with its own shadow.
3. **Or stand it in the other photograph with `Stand`** ([parts](parts.md#a-thing-that-stands-in-a-photograph)), never with a bare `<Photo>` on top. Choose the two together: the same height of the camera, the same lens, light from the same
   side. No filter mends a box seen from above in a room seen from the floor.

Then look at one still, small and in grey. If your eye goes to the edge of the thing, or it is brighter than anything the lamp in that room could make it, it is still a sticker. `npm run check` stops a shot that draws a cut-out over a
photograph without `Stand`. A cut-out of that same photograph, put back where it was so that something can pass behind it, is fine. When the film's own code does the job, say how on the line above: `// stands: its shadow and light are in Bench.tsx`.

## Styling photos for the film

- **Black and white cut-outs on a ground,** with a brand-colour graphic shape or fill behind or in the garments. A
  striped fill read as a glitch on the first film. A flat or softly graded fill worked.
- **Sky or place plates** under UI, graded to the act's time of day.
- **Places, skies, machines and objects** keep their colour. Cut them to one shape, and grade them as a set.
- **Photos on a rendered card,** when the owner asked for 3D: give Blender the prepared JPEGs as image textures.
- Never put one photo behind every shot. Never let a photo fight the UI for attention.
- The thing must read at phone size. Crop with `fx` and `fy` in `<Photo>`, and look at a 540p copy.

## Gate

Every photo in `public/<id>/photos/` is in `credits.json` and `credits.md`. Every cut-out has an edge check you looked at. Nobody
has looked at a photo's corners and found a brand. `npm run check` reports no credit or asset errors.

## Common mistakes

- Looking for a person to stand for the customer. Show what the customer has now.
- Searching again and again on a demo key until it is rate limited.
