# Hourfold: intake

1. **The product.** Hourfold is an invented scheduling app for people in different time zones. It finds the hour everyone is
   awake, shows each person their own time, and moves the meeting when the clocks change.
2. **Claims.** Only what is on screen, and it is arithmetic: six cities on a Thursday in January, awake from 7:00 to 23:00.
   9:00 in Toronto leaves one asleep, 14:00 two, 12:00 and 11:00 one, and 10:00 none. In March, Vancouver and Toronto put
   their clocks forward and 10:00 in Toronto is still an hour when everyone is awake. `ui/people.ts` does the counting.
3. **Brand.** Wordmark `Hourfold` in Jost 500. The mark is six waking days stepped across the world with the shared
   hour cut through them. The colours are the light of a day: one photograph of the sky an hour. Banned looks: globes, clock faces,
   maps, avatars, gradients.
4. **References.** None shipped with the kit. The bar is the studied films, measured by `npm run bar`.
5. **Delivery.** 16:9, 1920x1080 at 30 fps, 14 bars at 120 BPM = 840 frames = 28 s, then a native 4K60 master.
6. **Budgets.** No paid tools. The score is played on the kit's CC0 samples and the foley is modelled.
7. **Hard rules.** Invented brands only. No AI video, no AI faces, no people. Words never fall, drop or bounce. No
   crossfades: every cut has a join. `banned.txt` lists words that must not appear.
8. **Rendered 3D:** no. Everything is photographs and type, drawn in Remotion.

**Look:** colour

## What it does, and who asks

1. **Who:** six people in six cities who have to meet.
2. **They ask, in their own words:** "When is everybody awake?"
3. **What the product does with it, that can be seen:** a window looks along six days for the hour that all of them share, and moves it when the clocks change.
4. **What they have afterwards:** one meeting, in six local times.

| The line | What does it on screen | Seconds |
| --- | --- | --- |
| Your 9:00 | The words are cut into six bands, and each slides to its own time zone | 0 to 4 |
| Find the hour | A window looks along the six days and stops where all of them are awake | 4 to 10 |
| Everyone gets their own time. | The time turns into the local time of one city after the other, over the sky of that hour | 10 to 16 |
| In March, the clocks change. Your meeting moves, too. | Two of the six days move by an hour, and the meeting follows | 16 to 22 |

## The chain

Six rows of a night going by, the same six rows on one drum, the window that looks for an hour, the sky of that hour, the same sky at a different time for each of the six,
the two that move when the clocks change, the drum unrolled and folded into the mark.
