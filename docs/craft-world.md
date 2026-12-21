# Craft: the look. Clean, real, and one thing lit well

This is the page about the part no tool does for you. Read it before the pitch, and again when a film is correct and dull.

The owner of this kit rated its films. Hourfold got 10 out of 10. Five films that computed their own sand, sea, cloth, paper and darkroom in shaders got this: "the incessant
rendering is making the launches look more like 2012 edited videos rather than a launch film." So every film here has Hourfold's traits.

## The traits

1. **A plain ground.** One light and one dark, or one colour at a time. Flat, with nothing on it: no texture, no vignette, no glow, no grain. Change it once or twice, when the story turns.
2. **Anything real is a real photograph.** Sea, cloth, food, a kettle, a person, a sky: find it online (`npm run photos`, Unsplash first) and credit it. See [06-photos](06-photos.md).
3. **Never simulate.** No material made in a shader, on a canvas or with filters: no computed water, sand, fabric, paper, metal, smoke, ink or film. If no photograph of it exists, the idea is wrong or it is
   drawn flat and honestly, as a shape.
4. **Motion design carries the film.** Flat shapes, photographs inside simple geometry, type and the product, moving with intent. That is [Cinetic](../.agents/skills/make-launch-film/cinetic/GUIDE.md), and it is most of the work.
5. **One device, and it is the product.** In Hourfold the day is a row of skies, the rows wrap into a drum, the drum turns until everyone is awake, and the same rows fold up into the mark. One thing
   developed for the whole film beats six clever shots.
6. **A few things lit well.** One object, perhaps two, with weight: a cut-out photograph with a soft contact shadow, a drum that darkens at its sides, or a Blender object when the owner asks for 3D. It
   has one light, from one side, and it makes the flat things around it look better. If it does not make sense to a viewer with the sound off, take it out.
7. **Space.** The subject has room. Most of a frame is ground, and that is right.
8. **Crisp type.** One line, in one place, at a calm size, and one moment where the type is huge. See [set-film-type](../.agents/skills/set-film-type/SKILL.md).
9. **One accent,** and it means something: found, chosen, wrong, in tune.
10. **The ending is made of the film.** The pieces we have been watching become the mark. Then the name, one line, and a hold.

## You have permission

You are the designer, not the operator of a template. The traits are a level of finish, not a style to copy: they leave the idea, the subject, the colours, the letters, the pace, the device and the joke to you, and you are expected to
use that.

- **Clean is not plain.** A frame of type and boxes on a colour is unfinished: it has no subject. Clean means one strong thing, well chosen, with nothing beside it.
- **Break a guide when the idea is better for it,** and say so in `treatment.md` in one line: which rule, and what the film gains. Only the owner's rules, the safety rules and what `npm run check` calls an error are fixed.
- **Use as many fonts as the film has voices.** One is normal. In Hourfold each city's hour is in letters that belong to that city.
- **Surprise is allowed.** A small idea that only this film could have is worth more than a tidy layout.

## There is no hurry

A rushed film looks like every other film, because the first idea and the first layout are the ones everybody has. Spend the time where it shows:

1. **Think about the product until something is odd.** What does it do to a thing you can touch? Ten answers, then strike the first three.
2. **Gather before you draw.** Hourfold began with 22 photographs of real skies, one or two hours from each, graded until they made one day. Look at forty pictures to keep four. Choose for light, for a plain background and for an
   edge you can cut. One family: the same kind of light, the same angle, the same distance.
3. **Find the geometry.** Put the photographs into one simple shape (a strip, a circle, a band, a row) that also says what the product does, and that can grow, turn, split and fold.
4. **Finish one still,** at full size, and put it beside Hourfold and the best film you have. Then one more from another part of the film. Only then build shots.
5. **Design the change between them.** Draw the frame halfway from one still to the next. If that one is dull, the transition is.
6. **Look, and go back.** Name the weakest frame and fix it before you go on. If the whole film is correct and you would not show it to a friend, the device is wrong. Change it.

A few finished shots are better than many thin ones. If time is short, make the film shorter, not plainer. Do not build several films at once by changing the colours of one.

## The brand should be felt

Cover the name and play the film. Someone should still know what kind of thing this is and how it would feel to use.

- **The device does what the product does.** If a rival could use the same one, it is decoration.
- **It has one rule, and everything that moves, moves for that reason.**
- **The sound comes from the same place.**

## No two alike

Clean films can look the same faster than any other kind. Before you start, look at one frame of every film in `films/` and of every reference. Yours shares none of these with them: the subject of the photographs, the
device, the voice font, the ground colours, the way words arrive, the way it ends, the lead instrument. If two films could swap frames, one of them is not designed yet.

## Cut-outs that look expensive

- Photograph lit softly from one side, taken straight on or straight down. Mixed angles in one frame look like a collage.
- Keep the object's own shading. Add a tight dark contact shadow and a wide soft one, both falling away from the light in the photograph, in a darker version of the ground and not in grey.
- Match the group: one white balance, one contrast, one grain. `npm run photos -- bw` and the grading options do that.
- Check the edge on the ground it will stand on (`tools/photos/edgecheck.py`). One halo spoils the frame.
- Large. An object is at least a third of the frame height, or it is one of many.

## Before you say it is done

- Would you stop scrolling for this frame? Which one? Is it in the first five seconds?
- Is anything on screen pretending to be a material? Replace it with a photograph or a flat shape.
- Cover the name. Whose film is it?
- What did you find for it that you did not have this morning?
- Which shot did you build because the plan had a gap there? Take it out or make it earn its place.
