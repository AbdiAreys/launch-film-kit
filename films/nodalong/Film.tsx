import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {Shutter} from '../../src/engine/Shutter';
import fonts from './fonts.json';
import {Picture} from './Picture';
import {at, TIMING} from './timing';

const faces = filmFonts('nodalong', fonts);
const {Mix} = assets('nodalong');
const src = (name: string) => staticFile(`nodalong/photos/${name}.jpg`);
const MATERIALS = ['cobbles', 'asphalt', 'slabs', 'grass', 'blanket', 'hood', 'leather', 'mat', 'shade'];

const Now: React.FC = () => <Picture f={useCurrentFrame()} font={faces.voice} src={src} />;

/** One place from the first frame to the last, so there is one component and it is drawn behind every shot. The street always moves until
 * the pram stops, so the shutter is open until then. Eight moments a frame are enough: nothing goes faster than two pixels between two. */
const Walk: React.FC = () => (
  <AbsoluteFill>
    {/* under the picture and never seen: a frame waits for these, and not for a background in CSS */}
    {MATERIALS.map((m) => <Img key={m} src={src(m)} style={{position: 'absolute', width: 200}} />)}
    <Shutter when={[[0, at('home', 'stop') + 2], [at('home', 'home'), at('home', 'home') + 14]]} samples={8}>
      <Now />
    </Shutter>
  </AbsoluteFill>
);

export const Film: React.FC = () => (
  <AbsoluteFill>
    <Cuts timing={TIMING} shots={{}} world={Walk} />
    <Mix />
  </AbsoluteFill>
);
