# Photos: when a film has them

**Use anything you are allowed to use, and let the product lead.** A picture is right when it is the product, what the product makes, or when it carries the idea. How many depends on [the look](level.md#in-numbers): a tech film may
need none, a [collage](collage.md) is made of them. The test is the same for all: take it out, and the film should say less. Generic stock fails it: a desk, a skyline, hands on a keyboard, a server room.

When something real is on screen, it is a real photograph, painting or print, found and credited, and never imitated in code. Searching and local background removal cost nothing.

[Hourfold](../films/hourfold/README.md) is the case for a film made of them: it schedules across time zones, so the film is the sky at each of the 24 hours, cut from 22 photographs, graded until they made one day. The skies *are* the idea. Take them out and there is no film.

## Gather with care

1. **Find the subject.** What in this product's world is worth looking at? Ask for a thing, not a mood: "dusk sky orange", not "time" or "connection".
2. **Search wide, keep little.** Three or four searches, forty pictures on the sheets, four kept. Choose for light, for a plain background and for an edge you can cut. Hourfold's 24 hours were chosen one at a time, each beside its neighbours.
3. **Make one family.** The same kind of light, angle and distance. Then clean each one by itself until its white, its black and its light fit the others ([colour](native.md#colour)). Put them side by side at thumbnail size: the one your eye stops on is the one to replace.
4. **Give them a simple shape.** A strip, a circle, a band, a row: a shape that says what the product does and can slide, turn, open and fold. [Nine ways](craft-look.md#nine-ways-to-put-a-photograph-in-motion).
5. **Finish one still** with the real words on it before you build a shot.

## Where to look

| Command | What it finds | Key |
| --- | --- | --- |
| `npm run photos -- search` | Unsplash photographs | free key |
| `npm run photos -- art` | Paintings, prints and sculpture that the Metropolitan Museum gives away | none |
| `npm run photos -- cleveland` | The same from the Cleveland Museum of Art, with many Japanese prints | none |
| `npm run photos -- wellcome` | Eyes, bodies, plants, machines: old science plates and new photographs, from the Wellcome Collection | none |
| `npm run photos -- space` | The moon, planets, rockets and the earth from above, from NASA | none |
| `npm run photos -- commons` | Wikimedia Commons, only what needs no more than a credit | none |
| `npm run photos -- web` | Free pictures from many sites, through Openverse. About 10 searches a day | none |

They all add to the same sheet, so you can compare them side by side, and `get` saves who made each picture and its licence. Moving pictures come through `npm run footage`, and [the asset page](assets.md) lists every other place: footage, sounds, music, fonts, icons.

## What may be used

| | |
| --- | --- |
| **Yes** | What the owner made or paid for. Public domain and CC0, such as [the Met's open access pictures](https://www.metmuseum.org/hubs/open-access). [Unsplash](https://unsplash.com/license) and [Pexels](https://www.pexels.com/license/). Licences that ask only for a credit, with the credit. Footage under the same terms, played with [`<Clip>`](assets.md#footage) |
| **Yes, with care** | [NASA pictures](https://www.nasa.gov/nasa-brand-center/images-and-media/): not with its logo, not as if NASA backed the product, and not with an astronaut or anybody else who can be recognised |
| **Ask the owner first** | Anything whose licence you cannot find, says "no commercial use" or "share alike", and any picture made by a model |
| **No** | Film stills, news footage, another company's advertisement, a picture from a search page with no licence, AI video |

"I found it online" is not a licence. If you cannot write down who made it and why it may be used, choose another.

## People

A licence covers the picture. It does not say that the person in it agreed to advertise something. So:

- **People in museum art are free to use:** paintings, prints, statues.
- **A stranger in a licensed photo** can be in the film as part of a moment: a crowd, a hand, somebody running. Never as your customer, never beside words they did not say, never in a bad light.
- **Anybody whose name people know,** and anybody the viewer could recognise as a particular person: only when they said yes, in writing.
- **Never generate a person,** and never change a real one's face or body.

The tools look for faces on your computer and say so on the sheet. `npm run check` asks about each one until its credit says why it is fine (`"people": "..."`). It misses some, such as a head turned away.

Most films tell it better without: a person is there when their things are. The message they sent, a cursor with their name on it, the laptop still open at 2 am.

## What you need before starting

- The plan's photo list: role, what it shows, orientation, the shot it is for.
- `UNSPLASH_ACCESS_KEY` set (free), for Unsplash only. The other sources need no key.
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
5. **Cut out things** with `cut <name>` (model `birefnet-general`).
   A dial, a cup or a lens seen from above is cut with `cut <name> --ellipse cx,cy,rx,ry`: the models keep what is on a plate and throw the plate away.
   The model is MIT licensed. After rembg it removes the old background's colour from the edge pixels, so no halo shows on a dark or a
   light ground.
6. **Check every cut-out's edge.** `uv run tools/photos/edgecheck.py <cutout.png> <out.jpg> <dark hex> <light hex>` composites
   it on your film's two grounds and zooms the edges. Pass your palette, not the defaults, and look at every one: a dark thing on a light
   ground shows halos that a dark ground hides.
7. **Make black and white** with `bw <name> <id>`: a clean WebP with alpha. Only the colour changes.
8. **Write the credits.** `npm run photos -- credits <id>` writes `public/<id>/photos/credits.json`, and `npm run check` fails
   on a photo that is not in it. It also writes `films/<id>/credits.md`, for when the film is posted.
9. **Tidy up when the film is whole.** `npm run photos -- tidy <id>` puts the pictures no code names, the starter's among them, aside in
   `out/<id>/spare-photos` and writes the credits again.

## Scan every photo for brand marks

Real photos are full of brands: payment stickers, bin labels, banners, city emblems, ticket machines, crests on
clothing. One street photo in the first film had six ([lessons](lessons.md#photos)). So:

1. Open each photo at full size and zoom into every sign, label and garment.
2. Choose another photo, or crop so the mark is out of frame. For a background plate you may paint
   out a small mark: `uv run tools/photos/prepare.py <raw.jpg> <out.jpg> '<json>'` takes retouch boxes (`open` removes thin bright marks, `close` thin dark
   ones). For a mark on the thing itself, choose another photo.
3. Check any retouch at 4K. A crest fix once left a jagged notch in a stethoscope that only showed at full size.

A cut-out removes background marks along with the background, which is one reason to cut things out.

## Styling photos for the film

- **Black and white cut-outs on a ground,** with a brand-colour graphic shape or fill behind or in the garments. A
  striped fill read as a glitch on the first film. A flat or softly graded fill worked.
- **Sky or place plates** under UI, graded to the act's time of day.
- **Places, skies, machines and objects** keep their colour. Cut them to one shape, and clean each one until they stand well together. [No filter over all of them](native.md#colour).
- **Photos on a rendered card,** when the owner asked for 3D: give Blender the prepared JPEGs as image textures.
- Never put one photo behind every shot. Never let a photo fight the UI for attention.
- The thing must read at phone size. Crop with `fx` and `fy` in `<Photo>`, and look at a 540p copy.

## Gate

Every photo in `public/<id>/photos/` is in `credits.json` and `credits.md`. Every cut-out has an edge check you looked at. Nobody
has looked at a photo's corners and found a brand. `npm run check` reports no credit or asset errors.

## Common mistakes

- Looking for a person to stand for the customer. Show what the customer has now.
- Fetching pictures because a frame looks empty. Make the thing in it larger.
- Searching again and again on a demo key until it is rate limited.
