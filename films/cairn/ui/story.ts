// What is written on every page in the film, in one place, so the transcript on the table, the same transcript full
// screen and the receipt on the card can never disagree. All of it is invented.

export const TRANSCRIPT = {
  title: 'Pricing sync',
  meta: '9 September, 38 min',
  lines: [
    {t: '14:29', who: 'June', text: 'So where did we land on annual?'},
    {t: '14:30', who: 'Tom', text: 'I like it on paper. Cash up front.'},
    {t: '14:32', who: 'Priya', text: 'We spend two days a week on proration.', key: true},
    {t: '14:33', who: 'Tom', text: 'Two days? Every week?'},
    {t: '14:33', who: 'Priya', text: 'Every week. Since spring.'},
    {t: '14:35', who: 'June', text: 'Then it is not free money.'},
    {t: '14:36', who: 'Tom', text: 'No. It really is not.'},
  ],
};

export const SHEET = {
  title: 'Refunds by plan',
  head: ['', 'Seats', 'Refunds', 'Rate'],
  rows: [
    ['Monthly, 1 to 5 seats', '1,204', '22', '1.8%'],
    ['Monthly, 6 to 20', '2,310', '51', '2.2%'],
    ['Monthly, over 20', '3,118', '69', '2.2%'],
    ['Annual', '986', '87', '8.8%'],
    ['Trial', '412', '0', '0.0%'],
    ['Total', '8,030', '229', '2.9%'],
  ],
  key: 3,
};

export const CALLS = {
  title: 'Customer calls, week 2',
  body: [
    'Nine calls, eight of them with teams under twenty people.',
    'Nobody asked for a discount. Almost everybody asked how to add one more seat.',
    'Teams want to start small, then add seats.',
    'Two had left a tool over a yearly contract they could not shrink.',
  ],
  key: 2,
};

export const CHAT = {
  channel: 'pricing',
  day: '14 October',
  messages: [
    {who: 'Tom', t: '16:02', text: 'ok so monthly only. are we sure sure'},
    {who: 'June', t: '16:04', text: 'three calls this week, same thing'},
    {who: 'Priya', t: '16:05', text: 'Annual goes away on 1 November.', key: true},
    {who: 'Tom', t: '16:05', text: 'works for me'},
  ],
};

export const DECISION = {
  title: 'We dropped the annual plan.',
  when: 'Decided 14 October',
  who: 'Priya, Tom and June',
  effect: 'Ends 1 November',
  reasons: [
    {text: 'Refunds on annual ran four times higher than monthly.', from: 'Refunds by plan', at: 'row 4'},
    {text: 'Proration was costing us two days of support a week.', from: 'Pricing sync', at: '14:32'},
    {text: 'Teams want to start small, then add seats.', from: 'Customer calls, week 2', at: 'page 1'},
  ],
  revisit: 'Look again in March, or if annual refunds halve.',
};

/** The cairns along the trail, nearest first: other decisions the same team can find again. */
export const TRAIL = [
  {text: 'No annual plan', when: '14 October'},
  {text: 'One database', when: '2 June'},
  {text: 'Support on Fridays', when: '19 March'},
  {text: 'Keep the old API', when: '8 January'},
];
