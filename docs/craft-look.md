# Craft: the look, and twelve Blender set-ups

Ground, colour, light, material and texture, from 39 launch films ([how we studied them](craft.md)). The second half is twelve shots to build in Blender. How to run Blender in this kit
is in [05-blender](05-blender.md).

## Ground and colour

- **One or two grounds, changed once or twice, each time for a reason:** problem to answer, mystery to meeting, example to scale, search to result. 22 of 39 films change at
  most twice. Films with many grounds and no rule for them felt weaker.
- **Light and dark are equally common** (18 and 17). Light grounds are mostly a warm off-white near `#F8F7F4`, not pure white. Pure black means "no place at all". A lifted black near `#141414`
  to `#191918` suits interface.
- **One accent and neutrals.** The strongest use gives the accent a meaning, such as found, active or wrong, and shows it only then.
- **Low colour is normal.** Average saturation is 0.10 or less in 17 films. One saturated object on a quiet ground beats a colourful frame.
- An accent rarely works on both cream and black. Make two versions.

## Light

- **One direction that every shadow obeys.** Upper left at about 45 degrees is the commonest. Large and soft for clay, paper and props. Hard for metal, glass and sun.
- **On black, draw the edge with light behind the object. On a pale ground, draw it with something black:** a dark card out of frame, reflected in the edge. A pale object with no dark edge disappears.
- **Keep metal under white.** The best metal in the study never went above about 85% brightness, and that is why it read as a photograph.
- **Move the light, not the camera.** A sun crossing a room or a sweep over a card is rare and remembered.
- Glow only on things that give light.

## Texture and photographs

- **Grain goes on a photograph, never on interface.** A little noise in a smooth gradient stops banding after an upload.
- **Texture is part of the story:** dirt on the problem, none on the answer.
- **Photographs keep their own grade inside a frame on plain ground.** This is the cheapest way to mix sources. Or print them all into one material: halftone, creased paper, two inks.
- White type on a photograph needs the plate darkened by 30 to 45%, or a dark plate.

## Expensive or template

| Looks expensive | Looks like a template |
| --- | --- |
| One light that every shadow obeys | A glow behind a floating card |
| Highlights held under white | White highlights on every edge |
| One odd material against one exact one | Everything the same soft plastic |
| One idea through every shot | A new metaphor every few seconds |
| Particular names, dates and numbers in the interface | A dashboard too small to read |
| Empty space around the subject | A purple to orange gradient, a neon grid floor, an android's head |
| Small wear, uneven bevels, two roughnesses on one object | Perfect surfaces, one roughness, a bevel the same everywhere |

Most real glass in launch films is faked with blur and gradients. Real refraction is slow to render, and clear glass mostly shows noise. Frost it.

## How 3D is used

28 of 39 films use some 3D. In films where it is lit and modelled it fills about a fifth of the running time. It does one of four jobs: it is the hero, it stands for the idea, it carries the camera from
one place to another, or it explains how something works. Choose the job before the model.

**Joining it to the flat picture:**

- Type stays flat, and the object passes in front of part of one letter. Render with transparency and let Remotion own the ground.
- Interface on a screen is a texture made in Remotion (`npm run textures`). When the screen faces the camera, swap it for the flat version.
- Pin labels to points exported with `project()`.
- Let the 3D surface fill the frame at the cut.
- **An object in a place needs a dark, tight contact shadow and a wide soft one.** An object on a page can float with none.
- Characters and clay hold each pose for two or three frames while the camera moves on every frame.

## Twelve set-ups

Sizes in metres. Light strength is relative to the key: set the key first, so that matte surfaces reach about 80% and highlights stay under 95%. Frames at 30 per second. The scenes and
light directions were seen in the films. **The lens, size and strength numbers are our starting values, not measurements of those films.** Render one still, look, and change them.

Each can be built with `tools/blender/common.py` (`cycles`, `area_light`, `sun_light`, `camera`, `project`, `run`) and `materials.py`. Build the light, then put **your** object in it.

**1. Exact object, odd material, grey stage.** A hero product meets clay, felt or bread.
Curved backdrop 4 wide, `#C9CCD1`, roughness 0.9. Product: metal, roughness 0.35. Clay: roughness 0.8, a little subsurface, thumbprint bump at two sizes. Key 2 x 2, upper left, 1. Fill right, 1/3. Cool rim at top
back, 1/4. 70 mm, f/8. Push 6% over 90 frames.
*Fails when* the metal clips to white, or the clay moves smoothly and turns to rubber.

**2. Something large in the dark.** A character before its reveal.
Rounded body with hair 4 to 8 mm long, filling the lower half so its edge reads as a horizon. One glossy part, roughness 0.08. Key 1 x 1 behind and above, 1. Second back light, 1/2. Front, 1/20. Black world. 85
mm, f/2.8, focused on the gloss. Slide 10 to 15 cm along the edge over 90 frames, slowing all the way.
*Fails when* front light shows everything before the reveal.

**3. A device lit by its own screen.** Night, one message, one control.
Rail: metal `#1A1A1C`, roughness 0.35, anisotropic. Screen emits the interface, 1. One narrow strip low along the rail, 1/5. Black world. 50 mm, f/2.8, focus moving to the control that matters. Orbit 25 degrees over 105
frames.
*Fails when* studio lights are added and the screen stops being the source.

**4. An edge through a headline.** Cheap depth for a title.
Transparent render. Near-black body, roughness 0.3, a real bevel. Two thin strips behind it, 1 and 0.4. No front light. 50 mm, f/8, locked camera. The object tumbles half a turn over 60 frames and crosses one word.
*Fails when* the edge light breaks where it crosses the type.

**5. Interface as a standing slab.** An establishing shot of a product with no body.
Slab 0.30 x 0.20, 5 mm thick, front face carries the interface. Two more panels 3 and 6 cm behind. Frosted body, IOR 1.49, roughness 0.25. Pale gradient world, one key above left, a black card beside the near edge. 85 mm,
f/2. Push 8% over 150 frames.
*Fails when* it has no dark edge. Nobody can read text at this angle, so go flat straight after.

**6. Glowing frosted steps.** A path to the mark.
Ten to fourteen steps of 1.2 x 0.3 x 0.18. Transmission with roughness 0.45 and coloured absorption. Light under the steps, warm, 1. Soft sky, cool, 1/3. 35 mm, f/8. Rise over 120 frames.
*Fails when* the glass is clear. Roughness is what makes it glow.

**7. Lamp against window.** An old machine, a desk, into the screen and out again.
Three layers of depth: chair, desk, wall. Yellowed plastic at roughness 0.5, dust, worn edges. Lamp at 2900 K, 1. Window at 7500 K, 1/6. Screen, 1/8. 35 mm wide, 50 mm close, f/4. One push over 120 to 150 frames that ends when
the screen fills the frame.
*Fails when* the front of the machine is lit evenly by nothing.

**8. A map with no light at all.** Scale and place.
Unlit sphere: land as dots or fine lines, one brighter coast, rim on the upper arc only. 50 mm, cropped to the top third. Turn 25 degrees over 95 frames, then dive over 78 into a flat map.
*Fails when* it is only a globe. Give it a real place name within a second. It is a cliché that only particulars can save.

**9. A table from above.** Things gathered, packed or sorted.
Eight to ten objects at true size on putty `#C9C6BE` at roughness 0.9. One leather and one ceramic thing to break the matte. Key 1.5 x 1.5, upper left, 1. Bluish fill, 1/3. 85 mm straight down, f/8, still. One object every 8
to 10 frames.
*Fails when* objects slide without lifting. Raise each a few centimetres so its shadow parts and meets again.

**10. The card that hides the cut.** One object takes us to the product.
Card 85.6 x 54 mm, satin, roughness 0.35, emblem raised 0.1 mm and smoother. One softbox sweeps across it. Black world. 50 mm, f/4. It turns and flies to the lens in 19 frames, fastest in the last 4. Cut when it covers the
frame.
*Fails when* the next shot is a different white.

**11. Wet product, hard light.** Anything you can hold.
True size, on a ground of its own colour or on white. Coated metal at roughness 0.15. Drops as real geometry, three sizes, uneven. Hard key 0.3 across, 45 degrees up and 60 to the right, 1. Tall strips down both sides, 1/2.
100 mm, f/11. Turn the product, not the camera.
*Fails when* the product melts into its ground. Keep a bright strip on the edge.

**12. A model that explains, with a travelling sun.** Systems, buildings, data.
A cutaway in matte pale blocks with believable contents. Colour of a surface comes from your data. `sun_light` with an angle of 1 degree, crossing in 120 to 150 frames. 85 mm from 35 degrees above, f/11, nearly still. Labels
in Remotion on exported points.
*Fails when* the drawn sun and the real shadow disagree. Drive both from one number.

## Before you call a 3D shot done

- Say in one sentence what it tells the viewer that type could not.
- Compare its still with your best reference at the same size. Is its blackest black and whitest white where theirs are?
- Cover the object. Is the light alone worth looking at?
- Look for two objects with the same roughness, an edge with no shadow, and a light that contradicts another.
