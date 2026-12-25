// The orchestra and what it plays: bars 47 to 66 of the second movement of a Symphony in G that nobody wrote. Every note on screen is
// made here. The first violins have the tune that the film's own score plays (sound/score.json), written the same way:
// pitch/length, the length in 16ths, a full stop for a rest.

export const FIRST_BAR = 47;
/** Bars 48 to 55 are the ones that go. */
export const CUT = {from: 1, bars: 8};

export type Clef = 'treble' | 'alto' | 'bass';
export type Part = {
  name: string;
  /** who sits at the first desk */
  player: string;
  players: number;
  /** pages on stands: a string player shares one with a neighbour */
  stands: number;
  clef: Clef;
  /** sharps in the key signature, as this instrument reads it */
  sharps: number;
  /** what a transposing instrument reads: [steps, semitones] above what sounds */
  up?: [number, number];
  /** twenty bars. In a pattern a, b, c and d are the root, third, fifth and seventh of the bar's chord, in this instrument's own register */
  bars: string[];
  /** lowest, first and highest note, sounding */
  range: [string, string, string];
};

/** One chord a bar, or two that share it. The cut goes from D7 straight to G: that is why a conductor would make it. */
export const CHORDS = ['D7', 'Em', 'B7', 'Em', 'C', 'Am', 'B7', 'Em', 'Am D7', 'G', 'C', 'Am D7', 'Em', 'C', 'G', 'Am D7', 'G', 'C', 'D7', 'G'];
export const TONES: Record<string, string[]> = {G: ['G', 'B', 'D'], C: ['C', 'E', 'G'], Em: ['E', 'G', 'B'], Am: ['A', 'C', 'E'], D7: ['D', 'F#', 'A', 'C'], B7: ['B', 'D#', 'F#', 'A']};

const TUNE = [
  'A4/4 B4/2 C5/2 D5/4 F#5/4',
  'G5/4 F#5/2 E5/2 B4/8',
  'D#5/4 E5/2 F#5/2 B4/8',
  'E5/4 G5/4 B5/8',
  'A5/4 G5/2 E5/2 C5/8',
  'C5/2 D5/2 E5/4 A5/8',
  'F#5/4 D#5/4 B4/8',
  'E5/2 F#5/2 G5/2 F#5/2 E5/8',
  'E5/4 C5/4 D5/8',
  'D5/4 B4/2 C5/2 D5/4 G5/4',
  'E5/4 D5/2 E5/2 C5/8',
  'C5/4 E5/2 D5/2 D5/2 C5/2 B4/2 A4/2',
  'B4/8 G4/8',
  'E5/4 C5/2 D5/2 E5/4 G5/4',
  'D5/4 B4/2 C5/2 D5/8',
  'E5/4 C5/2 E5/2 D5/4 F#5/4',
  'G5/16',
  'E5/4 G5/4 C5/8',
  'D5/4 E5/2 F#5/2 A5/4 F#5/4',
  'G5/16',
];
/** `before` is played in turn up to the cut and through it, `after` from there on. */
const turns = (before: string[], after: string[]) => CHORDS.map((_, i) => (i <= CUT.bars ? before[i % before.length] : after[(i - CUT.bars - 1) % after.length]));
/** The same, but the tune from bar 60 to 63: the oboe has it with the violins. */
const withTune = (bars: string[]) => bars.map((b, i) => (i >= 13 && i <= 16 ? TUNE[i] : b));

const Bb = {sharps: 3, up: [1, 2] as [number, number]};
const F = {sharps: 2, up: [4, 7] as [number, number]};
const part = (name: string, player: string, players: number, stands: number, clef: Clef, range: Part['range'], bars: string[], own: {sharps?: number; up?: [number, number]} = {}): Part => ({name, player, players, stands, clef, range, bars, sharps: 1, ...own});

/** In score order. 45 players at 29 stands. */
export const PARTS: Part[] = [
  part('Flute 1', 'Hana Sato', 1, 1, 'treble', ['C5', 'G5', 'B5'], turns(['c/8 b/8', './16'], ['b/4 c/4 a/8', 'c/8 b/8'])),
  part('Flute 2', 'Greta Lund', 1, 1, 'treble', ['A4', 'D5', 'G5'], turns(['./16', 'a/8 c/8'], ['a/8 c/8', 'a/16'])),
  part('Oboe 1', 'Luc Perrin', 1, 1, 'treble', ['A4', 'D5', 'A5'], withTune(turns(['c/4 b/4 a/8', 'a/16'], ['b/8 c/8', './16']))),
  part('Oboe 2', 'Ana Vidal', 1, 1, 'treble', ['D4', 'B4', 'D5'], turns(['a/16', './16'], ['./16', 'b/8 a/8'])),
  part('Clarinet 1', 'Jonas Beck', 1, 1, 'treble', ['G4', 'B4', 'G5'], turns(['a/2 b/2 c/4 a/2 b/2 c/4'], ['a/2 b/2 c/4 b/8', 'c/2 b/2 a/4 c/8']), Bb),
  part('Clarinet 2', 'Mei Tan', 1, 1, 'treble', ['D4', 'G4', 'D5'], turns(['c/8 b/8'], ['a/2 c/2 b/4 a/2 c/2 b/4', 'a/8 b/8']), Bb),
  part('Bassoon 1', 'Omar Said', 1, 1, 'bass', ['E3', 'G3', 'E4'], turns(['a/4 ./4 c/4 ./4'], ['a/8 c/8', 'c/16'])),
  part('Bassoon 2', 'Eva Novak', 1, 1, 'bass', ['G2', 'C3', 'G3'], turns(['a/8 a/8'], ['a/4 ./4 a/4 ./4', 'a/16'])),
  part('Horn 1', 'Carl Ekman', 1, 1, 'treble', ['G3', 'C4', 'G4'], turns(['c/16', 'b/16'], ['c/8 b/8', 'c/16']), F),
  part('Horn 2', 'Rosa Bianchi', 1, 1, 'treble', ['D3', 'G3', 'D4'], turns(['a/16'], ['a/8 a/8', 'a/16']), F),
  part('Trumpet 1', 'Dov Levin', 1, 1, 'treble', ['D4', 'G4', 'D5'], turns(['./16', './8 c/4 c/4'], ['./8 c/4 c/4', 'c/16'])),
  part('Trumpet 2', 'Kate Moran', 1, 1, 'treble', ['C4', 'D4', 'B4'], turns(['./16'], ['./8 a/4 a/4', './16'])),
  part('Timpani', 'Ivo Petrov', 1, 1, 'bass', ['G2', 'D3', 'D3'], ['D3/4 ./4 ./8', ...Array<string>(8).fill('./16'), 'G2/4 ./4 D3/4 ./4', './16', './8 D3/4 D3/4', './16', './16', 'G2/4 ./4 D3/4 ./4', './8 D3/4 D3/4', 'G2/16', './16', 'D3/4 ./4 D3/4 ./4', 'G2/4 ./4 ./8'], {sharps: 0}),
  part('Violin I', 'Ilse Marten', 10, 5, 'treble', ['G3', 'D5', 'B5'], TUNE),
  part('Violin II', 'Tomasz Wilk', 8, 4, 'treble', ['F#4', 'B4', 'E5'], turns(['b/2 c/2 b/2 c/2 a/4 c/4', 'a/4 b/4 c/8'], ['b/2 a/2 b/4 c/2 b/2 a/4', 'c/8 b/8'])),
  part('Viola', 'Noor Haddad', 6, 3, 'alto', ['D3', 'G3', 'D4'], turns(['./4 b/4 ./4 c/4'], ['./4 c/4 ./4 b/4', './4 b/4 ./4 b/4'])),
  part('Cello', 'Bram Oosting', 6, 3, 'bass', ['E2', 'C3', 'G3'], turns(['a/8 c/8', 'a/4 b/4 c/8'], ['a/4 c/4 b/8', 'a/8 c/8'])),
  part('Double bass', 'Paula Reis', 2, 1, 'bass', ['E2', 'G2', 'E3'], turns(['a/4 ./4 c/4 ./4'], ['a/4 ./4 c/4 ./4', 'a/8 ./8'])),
];
export const VIOLINS = PARTS.findIndex((p) => p.name === 'Violin I');

/** The order they stand in at first: whoever opened their part last is on top. */
export const OPENED = ['Violin I', 'Flute 2', 'Cello', 'Horn 1', 'Oboe 1', 'Viola', 'Trumpet 2', 'Bassoon 1', 'Violin II', 'Clarinet 2', 'Timpani', 'Flute 1', 'Double bass', 'Oboe 2', 'Horn 2', 'Clarinet 1', 'Trumpet 1', 'Bassoon 2'].map((n) => PARTS.findIndex((p) => p.name === n));
