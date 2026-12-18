import {loadFont as loadFamiljen} from '@remotion/google-fonts/FamiljenGrotesk';
import {loadFont as loadGeistMono} from '@remotion/google-fonts/GeistMono';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSerif} from '@remotion/google-fonts/SourceSerif4';
import {assets} from '../../src/engine/assets';
import {registerFontLoad} from '../../src/engine/fontGate';

// Cairn's look. Colours and type live here and nowhere else; treatment.md says what each one is for.

export const W = 1920;
export const H = 1080;

export const C = {
  lichen: '#DFE2DB',
  slate: '#1C2023',
  blaze: '#FF5A1F',
  stone: '#33393D',
  grey: '#8A908C',
  // product UI
  card: '#FBFBF8',
  line: '#D3D6CE',
  quiet: '#6B7370',
  // on slate
  chalk: '#EEF0EA',
  slate2: '#262B2F',
  slateLine: '#434A4E',
  slateQuiet: '#939B97',
};

const familjen = loadFamiljen('normal', {weights: ['500', '600'], subsets: ['latin']});
const inter = loadInter('normal', {weights: ['400', '500', '600'], subsets: ['latin']});
const mono = loadGeistMono('normal', {weights: ['400'], subsets: ['latin']});
const serif = loadSerif('normal', {weights: ['400', '600'], subsets: ['latin']});
[familjen, inter, mono, serif].forEach((f) => registerFontLoad(f.waitUntilDone()));

/** Everything said out loud: 500 for lines, 600 for a word that is shouted and for the name. */
export const SAY = familjen.fontFamily;
/** The product's own interface. */
export const UI = inter.fontFamily;
/** What a machine wrote: a timecode, a file name. Nothing else. */
export const MONO = mono.fontFamily;

/** Other people's documents, so the pages on the table do not all look like ours. */
export const DOC = serif.fontFamily;

export const SAY_TRACK = -0.035;
export const sayFont = (px: number) => `600 ${px}px ${SAY}`;

export const {Shot3D, side, photo, Photo, Mix} = assets('cairn');
