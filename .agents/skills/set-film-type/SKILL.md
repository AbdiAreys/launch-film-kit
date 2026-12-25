---
name: set-film-type
description: Choose and set the fonts of a launch film so the type belongs to the product. Finds, downloads, checks and locks free fonts with no setup, compares them on the film's real words, and sets sizes and weights. Use when a film needs fonts, when its type looks generic or the same from shot to shot, or when a place, a person or a document on screen should have letters of its own. Don't use for drawing a logo or for website typography.
---

# Set a film's type

Words explain the picture and never replace it. A font belongs when you can say what
it has to do with the product, and when a rival could not use it without looking borrowed.

Nobody installs, hosts or signs up for a font. `npm run fonts` downloads each one once, checks it, and puts it in the film
with its licence. Renders never use the network, and a missing file stops the render instead of falling back.

## How many

As many as the idea needs. Most films need one or two, and one family used with nerve is a full answer. A film may also
bring a font for a single moment: in `films/hourfold` six cities each get their own time in letters from that city, once,
in the shot that says "Everyone gets their own time."

Give each font a job and a name in `films/<film>/fonts.json`:

- `voice`: what the film says out loud, and usually the name at the end.
- `worker`: the product's interface and small text. Use the product's real font if the real product is on screen.
- `detail`: what a machine wrote. A time, a price, a command, a receipt.
- Any name of your own (`hanoi`, `letter`, `rival`): one font, one moment, one reason.

If two fonts do the same job, drop one. If the film has a second speaker, a machine, a customer, five different agents, and all of them use the film's own voice, one is missing.

## Steps

1. **Start from the brand,** and without one from a normal face: a clean sans that people read without noticing, at a medium weight. It is right by default. Made-up display faces, very wide or thin ones, and heavy letters all through were turned down
   by the people the films were for. If the product has fonts, look at those first:
   `npm run capture -- look <address> --film <film>`, then
   `npm run fonts -- suggest --brand out/<film>/capture/brand.json`. A brand font the owner has a licence for goes in as a file:
   `npm run fonts -- use <film> voice=./Brand-400.woff2,./Brand-500.woff2 --family "Brand Sans"`. Otherwise the command names the nearest free one.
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
6. **Load it** in `product.tsx`: `const F = filmFonts('acme', fonts)`, then `F.voice`, `F.worker`, `F.hanoi`. The baseline comes out of
   the font file, so never tune one by hand.
7. **Set the sizes, then look at every shot again.** A new font has other widths. Run `npm run stills` on each shot and look for
   words that touch the picture, words set too close, and lines that break badly.

## Range

**One medium weight all through is fine when the pictures carry the film.** This section is for a film that is made of words, where one weight and one size sound like one person reading a list. Those films move: from the thinnest to the thickest large letters, the middle one of 81 studied films
covers 0.08 of a letter's height, which is regular to bold, and its largest lines are three times its usual ones.

**Every difference says something, and the same thing each time.** Decide it once, before the first shot, and write it in `brief.md`:

| Change | What it can mean |
| --- | --- |
| Weight | Two states of the same thing. In a film about tests, what fails is set heavy, what passes is set light, and a word nobody can trust mixes both |
| Size inside a line | The word the sentence is about. The rest of the line is how you get to it |
| Face | Somebody else is speaking: a machine, a customer, a rival. Five agents that build five versions can have five faces |
| Width, slant, colour | One moment each, when the word itself does it: stretched, leaning, live |

Use one or two of these, not all. `<Runs>` in `src/engine/type.tsx` sets pieces with different styles on one baseline:

```tsx
<Runs style={say(130, {weight: 300})} runs={[{text: 'Now it'}, {text: 'waits.', weight: 700, size: 190}]} at={12} x={110} y={600} align="left" />
```

Most lines stay plain. If every line has a loud word, none is loud. A family with a real range of weights (`npm run fonts -- list` shows it) gives you this without a second font.

## Size

- **Small, and part of the picture.** 50 to 90 px at 1080 lines for most of what is said, [standing on something in the shot](../../../docs/native.md#words). A large word happens once or twice in a film, when it does something.
- **When a word is large, make it far from the rest:** at least three times the quiet size. 150 beside 590 is a decision; 190 beside 230 looks like a mistake. A step between them is fine when it is a step: about one and a half times.
- Let the font decide how big. A narrow heavy face can fill the frame with a number; a light wide one cannot.
- **Heavy is an event.** Medium, about 500, for what is said. A film that is bold most of the time looks like every other poster; one heavy word beside light ones is heard.
- A font with one weight has size and colour for emphasis. That is enough.
- Fonts with different proportions need different sizes to look equal. Match the height of the figures, as `OWN` does in
  `films/hourfold/theme.ts`.
- Book faces at display size set words close together. Add `space: 0.06` to the style.

## Rules

- **A reason for every font,** in one sentence a stranger would accept. "Clean and modern" fits everything, so it is not one.
- **Inter, Space Grotesk, Sora, Outfit, Manrope** and the others the list marks as common: "it is quiet, and the picture does the talking" is a good enough reason. "It looks modern" is not.
- **Two films of yours never share a voice,** unless it is the brand's own (`**Brand typeface:**` in `brief.md`). `npm run check` compares them.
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
- [ ] You can say what each weight, size and face means, and no two lines with different jobs look alike. `npm run audit` has no `type-flat`.
- [ ] Every line stands on or in something in its shot, at a medium weight. A film that is carried by its pictures needs no large word.
- [ ] Every shot has been looked at in the new font, and `brief.md` says what each font is for.
