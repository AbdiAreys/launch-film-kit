// The colours that are not photographed, and the words. The rest of the colour is in the materials: a yellow blanket, grey stones, green cord.
export const C = {
  yellow: '#FFBE1A', // the blanket's yellow: the way to go on the phone, and the paint on the street
  paint: '#F3EFE4', // white road paint
  ink: '#16191A', // the phone, and what is written on yellow
  street: '#34393A', // the streets on the map
  chalk: '#F1EEE4', // what is written on the phone
  soft: '#A3A9A4', // the quieter words there
  shadow: '#0F1626', // every shadow on the street: the blue of a sky, not black
};

export const SAY = {
  name: 'Nodalong',
  quick: ['The quick', 'way home.'],
  quiet: ['The quiet', 'way home.'],
  tag: 'Walks without the bumps.',
  // on the phone
  asleep: 'Asleep',
  minutes: (n: number) => `${n} min`,
  quickWay: ['Quick', '9 min'],
  quietWay: ['Quiet', '11 min'],
  done: 'Still asleep',
} as const;
/** Minutes asleep: when the film starts, and at the door. */
export const NAP = [18, 29] as const;
