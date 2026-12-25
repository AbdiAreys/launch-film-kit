---
name: pitch-launch-film
description: Find the idea for a launch film before anything is built. List specific things the product gives people, write ten chains in which one thing turns into the next, ban the obvious film, and prove the best one in eight moving seconds. Use when starting a launch film, when a film feels generic or like a template, or when someone asks for launch video ideas or hooks. Don't use for editing or polishing a film whose idea is settled.
---

# Find the film

A competent film with an ordinary idea is the most common way to fail, and no polish fixes it later. Your first answer is the
average film, well described. So collect real things, ban the average, write many chains, and prove one in motion.

**Where this fits.** Steps 1 to 3 feed the [three directions](../../../docs/start.md#3-explore) the person picks from: do them first, and give each direction its own things. Steps 4 to 7 come after the pick, inside the direction they chose. Nothing here replaces the pick.

1. **Collect.** Read what the owner gave you, in their words. Then list twenty facts with a source: what people really made,
   booked, sent or fixed with this product, the name taken literally, the mark turned and cropped, one true thing about the
   person watching. Facts, not feelings.
2. **Turn them into things.** Six to ten that a child could name and that come from the product: a message, a key, a ticket, a finished page. Say what each looks like in the [brand kit](../../../docs/brand.md). "Automated incident response" is not
   a thing. "The phone that did not ring at 3 am" is.
3. **Ban the obvious.** Ask an agent that has seen none of this for the launch film it would make. Strike everything on its
   list, everything an earlier film in `films/` did, and anything a rival could use without changing a word.
4. **Deal the cards:** put the things in `brief.md` and run `npm run cards -- <film>`. Every thing gets three moves, each with why it works and how it is made, and the deal brings two gaps nobody has tried
   ([the cards](../../../docs/chains.md#the-cards)).
5. **Write ten chains,** one line each, with [chains](../../../docs/chains.md) open. At least one uses a gap. If you can, let three agents write ten
   each under different limits: only the product's own parts, only letters, only one line. No photographs and no 3D in any of them: add one later if the idea turns out to be one.
6. **Pick three and write them out,** each with its [join plan](../../../docs/chains.md#the-join-plan). For each: what is moving on frame 1; the middle frame of every change; the picture
   people would send to a friend; how the last shot answers the first; the tune's instruments in each world; and why it
   could fail, honestly.
7. **Prove one in eight seconds,** with music, in final materials: the opening and the hardest change. Show it to somebody who was told nothing, with the words hidden.

## Tests

- **Nameless:** tell the chain without the product's name. Would anyone still know which product it is?
- **Retold:** a stranger watches once and tells it back. The links they skip are the weak ones.
- **Stopped:** pause on any frame. Is there a specific thing on it?
- **About them, not about you:** nobody on screen talks about features, tools, models or how the film was made.

For a film about a name, a mark or a mood, with no things at all, there is a longer route that digs up "X is also Y" devices and
builds a contact sheet to pick from: `npm run direct -- <film>`, explained in [direct](../../../docs/direct.md).
