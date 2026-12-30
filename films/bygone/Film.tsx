import React from 'react';
import {Cuts} from '../../src/engine/Cuts';
import {Mix} from './kit';
import {Stage} from './stage';
import {TIMING} from './timing';

/** One stage from the first frame to the last, and the music. */
export const Film: React.FC = () => (
  <>
    <Cuts timing={TIMING} shots={{main: Stage}} />
    <Mix />
  </>
);
