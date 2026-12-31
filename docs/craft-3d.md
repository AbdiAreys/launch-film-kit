# Craft: rendered objects, and thirteen Blender set-ups

> For looking things up. Much of it records what 39 films by other people did. Where it disagrees with the method of your film, the method wins: [world film](../.agents/skills/make-launch-film/SKILL.md), [screen film](screen-film.md), [act film](act-film.md),
> [film made of pictures](pictures/README.md).

Only for a film whose owner asked for rendered 3D ([05-blender](05-blender.md) has the rules and the commands). Everything else is made of type, the product, photographs and flat motion: [craft-look](craft-look.md).

**The light is the work.** The owner of this kit said constant rendering made films look like videos edited in 2012, and named proper lighting as what made two others look good. One key from one side, one shadow, a dark card or a pale one so that the
edges draw themselves. `tools/blender/starter/` is a scene lit that way: replace its object and keep its light. If the render is not clearly better lit than a photograph of the same thing, use the photograph.

**[The rule](worlds.md#the-rule-for-rendered-3d) comes before every set-up below:** textured, makes sense, makes a movement possible. Where a set-up names clay, plastic or a plain body, that is what was seen in somebody else's film.

Keep it few and short: one object, one or two shots. It lifts the flat film around it. It does not replace it.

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

## Thirteen set-ups

Most real glass in launch films is faked with blur and gradients. Real refraction is slow to render, and clear glass mostly shows noise. Frost it.

Sizes in metres. Light strength is relative to the key: set the key first, so that matte surfaces reach about 80% and highlights stay under 95%. Frames at 30 per second. The scenes and
light directions were seen in the films. **The lens, size and strength numbers are our starting values, not measurements of those films.** Render one still, look, and change them.
Set-ups 1, 2, 5 and 7 had a slow camera push or slide. It is recorded here because it was seen, not to be copied: in this kit the object or the light moves, or
nothing does ([lessons](lessons.md#picture)).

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

**13. The light that goes round the edge.** A mark on an end card that must hold still for its last seconds.
Polished metal, lying flat, already at rest. One soft lamp, 3.4 x 1.3, 2.6 out and 1.3 up, so only the turned edge can see it. It goes once round in 36 frames, slow, fast, slow, dark at both ends. Hide it from diffuse
rays (`visible_diffuse = False`) so the shadow does not move. Let it come home on the last event of the film.
*Fails when* the lamp is high enough to cross the face, or small enough to be a dot.

## Before you call a 3D shot done

- Say in one sentence what it tells the viewer that type could not.
- Compare its still with your best reference at the same size. Is its blackest black and whitest white where theirs are?
- Cover the object. Is the light alone worth looking at?
- Look for two objects with the same roughness, an edge with no shadow, and a light that contradicts another.
