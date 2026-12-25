import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {assets} from '../../src/engine/assets';
import {filmFonts} from '../../src/engine/fonts';
import {Shutter} from '../../src/engine/Shutter';
import fonts from './fonts.json';
import {FAST, Picture} from './Picture';
import {TIMING} from './timing';

const faces = filmFonts('eel', fonts);
const {Mix} = assets('eel');

const Now: React.FC = () => <Picture f={useCurrentFrame()} font={faces.voice} />;
const World: React.FC = () => (
  <Shutter when={FAST} samples={16}>
    <Now />
  </Shutter>
);

export const Film: React.FC = () => (
  <AbsoluteFill>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
