// Everything the film says. All of it is printed on something that lies on the table.
export const NAME = 'Douse';
export const WHAT = 'A lid for your phone.';
export const WHEN = 'In spring, in this red.';

/** the page while the phone has you: the same line, again and again */
export const AGAIN = 'You have read this line before.';

/** the page when it does not. Written for this film. */
export const STORY = [
  'The tide had gone out further than anyone could remember. We took our shoes off at the wall and walked, because there was nobody to ask whether we should.',
  'Past the boats lying on their sides, past the posts in their green skirts, to where the sand still kept the shape of the water. After an hour the town was a row of small yellow lights, and it had stopped asking us for things.',
  'You said you could hear the harbour breathing. I said that was only me. We sat down on a hull that belonged to somebody who was asleep, and took a long time over an orange.',
  'Nobody knew where we were. It was the best thing about the place, and we never told anyone its name.',
].join(' ');

/** what the phone wants, one for each buzz, newest first on the screen */
export const WANTS = [
  ['Group chat', '14 new messages'],
  ['News', 'Five things you missed'],
  ['Work', 'Quick question'],
  ['Shop', 'Ends at midnight!'],
  ['Group chat', 'Hello?'],
  ['Photos', 'On this day in 2019'],
  ['Group chat', '31 new messages'],
] as const;
export const CLOCK = '21:47';
