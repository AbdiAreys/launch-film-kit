// npm run spark -- <film>: three limits drawn by lot, one from each list. An agent asked for an idea reaches for the same few things every
// time, and so do all its copies; a limit it did not choose is what makes the second film differ from the first.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, die} from './lib.mjs';

export const LIMITS = {
  'How it moves': [
    'Everything hangs from one point and swings. Nothing slides.',
    'Nothing moves until something touches it.',
    'Everything is poured: it fills its shape from the bottom up.',
    'One line is never broken. Whatever appears, that line draws it.',
    'Nothing comes in from outside the frame. It was all there from the start, folded.',
    'Things move like a ratchet: they catch, hold, give.',
    'Whenever one thing opens, another closes.',
    'The ground moves and the things stay.',
    'All movement goes round. Nothing travels in a straight line.',
    'Things grow out of their own edges. No thing is ever swapped for another.',
    'Large is slow, small is quick, and they pull on each other.',
    'It is all cut from one sheet: whatever leaves, leaves a hole in its own shape.',
    'It is drawn row by row, and one row is always late.',
    'Everything rides on one belt that never stops.',
    'Everything is under pressure, and finds the one way out.',
    'Things only ever fold.',
  ],
  'How it is told': [
    'Backwards: it begins with the result and ends with the request.',
    'One real second, stretched to the length of the film.',
    "Everything happens inside the product's screen, or comes out of it.",
    'One thing is followed from the first frame to the last. It never leaves the picture.',
    'Eight words in the whole film, and the name.',
    'The same action three times, each time ten times as large.',
    'It is about something that does not happen.',
    'It is told by a thing, not by a person: the cursor, the log line, the gripper.',
    'One place, from night to day.',
    'Frame 1 asks a question. Only the mark answers it.',
    'Two things, left and right, turn out to be one.',
    'It starts with the smallest thing there is and ends with the largest.',
    'Something goes wrong in the third second, and that makes the film.',
    'There are two characters, and neither is a person.',
    'It is a game with one rule. The viewer has understood the rule by second five.',
    'Everything counts down to one moment.',
  ],
  'How it looks and sounds': [
    'The tune is played on sounds the product or its world makes.',
    'One instrument and nothing else, until the last third.',
    'The music stops for two whole seconds in the middle.',
    'One colour is missing until the end.',
    'Two colours and black. They change places at the biggest moment.',
    'One thickness of line in the whole film, from a hair to a wall.',
    'All the type is one size, except once.',
    'Numbers are the only words until the name.',
    'All of it is seen from straight above.',
    'Shadows arrive before the things that throw them.',
    'One thing is a photograph, in colour. Everything else is line.',
    'Every picture is made of the same small part, repeated.',
    'The bass comes in once, late, and everything changes.',
    'It gets quieter as it gets bigger.',
    'Nothing is centred until the name.',
    'The first sound and the last sound are the same, and by then it means something else.',
  ],
};

/** One limit from each list, none that is in `used` while there is another. */
export const draw = (used = '', rand = Math.random) =>
  Object.entries(LIMITS).map(([list, all]) => {
    const fresh = all.filter((l) => !used.includes(l));
    const from = fresh.length ? fresh : all;
    return {list, limit: from[Math.min(from.length - 1, Math.floor(rand() * from.length))]};
  });

/** Every brief in the kit, as one text: a limit that is in it was drawn before. */
export const briefs = (root = ROOT) => {
  const films = path.join(root, 'films');
  if (!fs.existsSync(films)) return '';
  return fs.readdirSync(films).map((f) => path.join(films, f, 'brief.md')).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
};

export const asLines = (drawn) => drawn.map((d) => `- **${d.list}:** ${d.limit}`).join('\n');

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {positionals} = cli(
    `
npm run spark                three limits drawn by lot, none that a film here has had
npm run spark -- <film>      the same, and writes them into its brief.md under "Drawn by lot"

npm run new has already drawn three for a new film. Draw again once if they are impossible for this product, not because they are hard.
`,
    {},
  );
  const drawn = asLines(draw(briefs()));
  if (positionals[0]) {
    const file = path.join(ROOT, 'films', positionals[0], 'brief.md');
    if (!fs.existsSync(file)) die(`There is no films/${positionals[0]}/brief.md.`);
    const text = fs.readFileSync(file, 'utf8').trimEnd();
    fs.writeFileSync(file, `${text}\n\n${/^## Drawn by lot/m.test(text) ? '## Drawn by lot, again' : '## Drawn by lot'}\n\n${drawn}\n`);
  }
  console.log(drawn);
}
