import React from 'react';
import {Ground, Say} from '../kit';
import {C} from '../theme';
import {T} from '../timing';

// Type with weight: three words, each one lands on a frame from timing.ts. Replace the words and keep the idea.
export const Title: React.FC = () => (
  <Ground>
    <Say words={['Say', 'it', 'once.']} land={T.title.events.land} size={220} y={600} color={C.ink} />
  </Ground>
);
