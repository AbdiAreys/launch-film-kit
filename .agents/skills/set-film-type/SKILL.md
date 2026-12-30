---
name: set-film-type
description: Choose and set the fonts of a launch film so the type belongs to the product. Finds, downloads, checks and locks free fonts with no setup, compares them on the film's real words, and sets sizes. Use when a film needs fonts, when its type looks generic or the same from shot to shot, or when a place, a person or a document on screen should have letters of its own. Don't use for drawing a logo or for website typography.
---

# Set a film's type

The words are most of what a launch film shows, so the font is most of how it looks. A font belongs when you can say what
it has to do with the product, and when a rival could not use it without looking borrowed.

Nobody installs, hosts or signs up for a font. `npm run fonts` downloads each one once, checks it, and puts it in the film
with its licence. Renders never use the network, and a missing file stops the render instead of falling back.

## How many

As many as the idea needs. Most films need one or two, and one family used with nerve is a full answer. A film may also
bring a font for a single moment: in `films/hourfold` six cities each get their own time in letters from that city, once,
in the shot that says "Everyone gets their own time."

## The voice is Host Grotesk

A new film starts with it, at 500 for lines and 600 for a name, and it stays unless the brand has a font of its own or the person asks for another. **No serif on screen unless the person asks for one.** The owner of the kit, about a film whose lines were set in Newsreader: "I dont like times new roman in launch films, use whatever font is in slowlane". So what makes two films look different is their picture, their colours and how large the words stand, not their letters.

Give each font a job and a name in `films/<film>/fonts.json`:

- `voice`: what the film says out loud, and usually the name at the end.
- `worker`: the product's interface and small text. Use the product's real font if the real product is on screen.
- `detail`: what a machine wrote. A time, a price, a command, a receipt.
- Any name of your own (`hanoi`, `letter`, `rival`): one font, one moment, one reason.

If two fonts do the same job, drop one.

## Steps

For a brand's own font, for a font the person asked for, and for a second one with a job of its own.

1. **Start from the brand.** If the product has fonts, look at those first:
   `npm run capture -- look <address> --film <film>`, then
   `npm run fonts -- suggest --brand out/<film>/capture/brand.json`. A brand font the owner has a licence for goes in as a file:
   `npm run fonts -- use <film> voice=./Brand.woff2 --family "Brand Sans"`. Otherwise the command names the nearest free one.
2. **Ask what the letters could come from.** The product's own world has type in it: the till receipt, the trail sign, the
   page of a book, the timetable, the terminal. That beats a mood word.
3. **Get a shortlist.** `npm run fonts -- suggest <three to six words>` with how the product feels and where it comes from. Add
   `--job worker` or `--job detail` for the others. The scores only shorten the list. Any family on fontsource.org works too.
4. **Look at the real words.** Set the film's longest line, its biggest word and its numbers in three or four sets that differ in
   kind, not in shade:

   ```sh
   npm run fonts -- sheet acme "voice=young-serif worker=overpass" "voice=jost" "voice=big-shoulders worker=jetbrains-mono" \
     --line "You decided this" --line "already." --data "14:32" --ground "#DFE2DB" --ink "#1C2023"
   ```

   Open `out/acme/fonts.jpg` at full size. Look at the letters this film leans on: the o that holds a picture, the figures of a
   clock, the first letter of the name. A model that cannot see pictures asks the owner to choose.
5. **Lock it with the reason.** One command per font, because each has its own reason:
   `npm run fonts -- use acme voice=young-serif --why "Cut like letters in a trail marker."`
6. **Load it** in `kit.tsx` (`theme.ts` in a film of pictures): `const F = filmFonts('acme', fonts)`, then `F.voice`, `F.worker`, `F.hanoi`. The baseline comes out of
   the font file, so never tune one by hand.
7. **Set the sizes, then look at every shot again.** A new font has other widths. Run `npm run stills` on each shot and look for
   words that touch the picture, words set too close, and lines that break badly.

## When the words set the pace

A line that stands still while everything round it moves is what the viewer keeps time by. Give that job to the voice, at 500 or 600, large and close.

- **It is what somebody says:** "This one." "No. This one." Two to five words, with a full stop. It never explains the product.
- **One line, one thought, then a rest.** The line comes, the hands move, and the next line comes when they are done. A short answer straight after a long line is the joke.
- **It stands in the picture,** on its calm part and in an ink taken from it, and it goes with that picture.
- **What a person says is large, and the interface is small.** Where the two meet, a name in a sentence, is the moment to build the film round.
- Put it on the photograph, or on one strong colour.

## Size

- **Two sizes far apart, not five near each other.** One quiet size for lines, and one at least three times that for the word or number
  the film turns on. 150 beside 590 is a decision; 190 beside 230 looks like a mistake.
- Let the font decide how big. A narrow heavy face can fill the frame with a number; a light wide one cannot.
- A font with one weight has size and colour for emphasis. That is enough.
- Fonts with different proportions need different sizes to look equal. Match the height of the figures, as `OWN` does in
  `films/hourfold/theme.ts`.
- Book faces at display size set words close together. Add `space: 0.06` to the style.

## Rules

- **A reason for every font,** in one sentence a stranger would accept. "Clean and modern" fits everything, so it is not one.
- **Inter, Space Grotesk, Sora, Outfit, Manrope** and the others the list marks as common need a better reason than the rest.
- **Two films may share Host Grotesk, and no other voice.** `npm run check` compares them, and speaks up at a serif.
- **Letters from a place need a true tie:** drawn there, drawn for something there, or modelled on signs there, and you can name the
  source. Never costume lettering, the fake brush or bamboo kind that only a visitor would draw. If there is no honest tie, use the voice.
  Check that the font has that language's letters.
- **No fake bold or italic.** The render stops if a shot asks for a weight the film did not bring.
- **Keep the licence file** next to the font, and its line in `films/<film>/credits.md` (`npm run photos -- credits <film>` writes it). A font you bought usually may not be passed on.
- Text that a shot draws itself, without `Line` or `Unit`, and that moves slowly needs `STEADY` from `src/engine/type.tsx` as its
  transform. Without it the letters step from pixel to pixel and the line trembles.

## Done when

- [ ] `npm run check -- <film>` has nothing to say about fonts.
- [ ] With the sound and the pictures gone, the type alone suggests what the product is.
- [ ] One frame in the film is carried by type, and its size is at least three times the quiet size.
- [ ] Every shot has been looked at in the new font, and `brief.md` says what each font is for.
