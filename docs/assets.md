# Where to get things: footage, pictures, sounds, fonts and the rest

A film may use anything its licence allows. This page is the map of what is out there, how to reach it from here, and what each place asks for. The commands show only what needs no more than a credit, and write down who made
it. What a picture or a clip is **for** is [another page](06-photos.md), and how it belongs in the frame is [native](native.md).

**The licence is read, not assumed.** Open the page of the thing itself before the film goes out. We read the terms below on 24 December 2026. They change.

## From the command line

| | Command | Reaches | Key |
| --- | --- | --- | --- |
| Footage | `npm run footage -- search` | The film collections of the [Internet Archive](https://archive.org/details/movies), [NASA](https://images.nasa.gov), [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Videos) | none |
| | | [Pexels](https://www.pexels.com/videos/), [Pixabay](https://pixabay.com/videos/) | free: `PEXELS_API_KEY`, `PIXABAY_API_KEY` |
| Photographs | `npm run photos -- search` | [Unsplash](https://unsplash.com) | free: `UNSPLASH_ACCESS_KEY` |
| | `photos -- commons`, `web` | Wikimedia Commons, [Openverse](https://openverse.org) | none |
| Paintings, prints, plates, things | `photos -- art`, `cleveland`, `rijks`, `smithsonian`, `wellcome` | [The Met](https://www.metmuseum.org/art/collection), [Cleveland Museum of Art](https://www.clevelandart.org/art/collection/search), [Rijksmuseum](https://www.rijksmuseum.nl/en/rijksstudio), [Smithsonian](https://www.si.edu/openaccess), [Wellcome Collection](https://wellcomecollection.org/images), which has whole series of early photographs of movement | none. For many Smithsonian searches a free `SMITHSONIAN_API_KEY` |
| Space | `photos -- space` | NASA | none |
| Sounds and music | `npm run sounds -- search` | Openverse, mostly [Freesound](https://freesound.org). `--music` for music | none, about 10 searches a day with `photos -- web` |
| Fonts | `npm run fonts -- suggest`, `sheet`, `use` | Every family on [Fontsource](https://fontsource.org), which has all of [Google Fonts](https://fonts.google.com) | none |
| Surfaces | `photos -- material` | [Poly Haven](https://polyhaven.com/textures): paper, cloth, wood, plaster, seen from above and evenly lit, CC0. Something a flat film can stand on. `npm run textures` brings the same for rendered 3D | none |
| Whole places | `photos -- place`, `look`, `view` | [Poly Haven](https://polyhaven.com/hdris): rooms, streets, shores and roofs photographed all the way round, CC0. `view` cuts flat pictures out of one, so a film can stay in [one place](tastes/in-place.md#find-the-place) and see it from every side | none |
| Icons | `npm run icons -- search` | About 200 open sets through [Iconify](https://icon-sets.iconify.design), as outlines a film can draw, bend or open | none |
| The product itself | `npm run capture` | Its own site: colours, fonts, logo, screens | none |

`npm run doctor` says which keys are set. A key goes in an environment variable, never in a file.

## Footage

```sh
npm run footage -- search moon full moon            # NASA, the Archive and Commons, on one list
npm run footage -- sheet moon                       # a picture of each
npm run footage -- look moon 14                     # 24 pictures from inside number 14, with their times
npm run footage -- look moon 14 --from 60 --for 20  # closer
npm run footage -- get moon 14 fullmoon --film acme --from 71.5 --for 3
npm run footage -- get clouds 3 morning --film acme --from 10 --for 40 --faster 10   # forty seconds of sky in four
```

Nothing is fetched whole: `get` reads that stretch, takes out the repeated pictures of old transfers, stops before a cut, and puts the rest in `public/<film>/clips/`. In a shot:

```tsx
const {Clip} = assets('acme');
<Clip name="fullmoon" i={f - S.from} w={1920} h={1080} fx={0.5} fy={0.4} style={{filter: 'contrast(1.15) brightness(0.95)'}} />
```

- **Search for a thing somebody pointed a camera at:** "eye", "printing press", "switchboard", "ocean waves". Not a mood.
- **Look inside before you take.** The best five seconds of an old film are never on its cover.
- **Take less than you think.** One to four seconds. What you want is one gesture.

## Places without a command

They have no way in for a program, or refuse one. Open them yourself, or ask the person to, and write the credit by hand.

| | For | Terms |
| --- | --- | --- |
| [Mixkit](https://mixkit.co), [Coverr](https://coverr.co) | Footage | [Coverr](https://coverr.co/license): free, no credit, but not its "Premium" or "Sponsored" clips. Mixkit has more than one licence: read the one on the clip |
| [Art Institute of Chicago](https://www.artic.edu/collection), [Statens Museum for Kunst](https://open.smk.dk/en), [Europeana](https://www.europeana.eu), [Library of Congress](https://www.loc.gov/free-to-use/) | Paintings, prints, posters, maps, old photographs | Item by item. Take the ones marked CC0 or public domain |
| [iNaturalist](https://www.inaturalist.org) | Animals and plants, photographed and recorded, by name. Filter the pictures or sounds by CC0 | [Item by item](https://help.inaturalist.org/en/support/solutions/articles/151000173511). Each observation says who made it and on what terms |
| [NASA's Scientific Visualization Studio](https://svs.gsfc.nasa.gov) | The [moon at any hour](https://svs.gsfc.nasa.gov/4720), the sun, weather, the earth at night, with real data | Public domain unless a page says otherwise |
| [Fontshare](https://www.fontshare.com) | Well-made faces that are not on every site | [Free in a film, not to pass on](https://www.fontshare.com/licenses/itf-ffl): never commit the files to a public repository, and never cut them down or convert them. `fonts -- use <film> voice=./Face.woff2` |
| [ambientCG](https://ambientcg.com) | Paper, metal, cloth, concrete | CC0 |
| [Simple Icons](https://simpleicons.org) | Company marks | A mark still belongs to its company: show it only when it is true that the product works with it |
| [Sonniss GDC bundles](https://sonniss.com/gameaudiogdc) | Thousands of recorded effects | Free in a film, no credit. Not to pass on as sound files |
| [Incompetech](https://incompetech.com) | Music | Free with the credit it asks for |
| [ElevenLabs](https://elevenlabs.io), or any voice, music or picture service in your own tool list | [Voices](07-sound.md#a-voice-over), music, effects | Paid plans for commercial use. Say the price and wait for a yes. [No AI video and no made people](06-photos.md#what-may-be-used) |

**Your own tools count.** If this session has a connector for stock footage, sound effects or voices, use it, on the same terms: a licence you can name, a credit, a price said first.

## What each licence asks

| | In a launch film |
| --- | --- |
| **CC0, public domain mark** | Yes. A credit is kind |
| **CC BY** | Yes, with the maker, a link and the licence in `credits.md`, which goes out with the film |
| **CC BY-SA, NC, ND** | No. The commands leave them out |
| **Pexels, Pixabay, Unsplash** | Yes, no credit needed. Not as if the people or brands in them back the product |
| **NASA** | Yes. [Not its logo, not as if it backs you, and nobody who can be recognised](https://www.nasa.gov/nasa-brand-center/images-and-media/) |
| **The Internet Archive** | Item by item, and the licence there is what the uploader wrote. Trust the big public collections and items from a government body. For the Prelinger films use [only those with the public domain dedication](https://www.panix.com/~footage/prelarch.html). Music inside an old film can still belong to somebody: take the picture and leave its sound |
| **Freesound** | CC0 or Attribution only |
| **BBC Sound Effects, the YouTube Audio Library** | No: the first is not for commercial work, the second is for YouTube |
| **No licence you can find** | No |

People in what you find, and what may never be used, are in [pictures](06-photos.md#people).
