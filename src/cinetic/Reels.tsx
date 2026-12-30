import React from 'react';
import {Composition} from 'remotion';
import {ReelCamera, reelCameraDuration} from './films/library/ReelCamera';
import {ReelDesigns, reelDesignsDuration} from './films/library/ReelDesigns';
import {ReelFx, reelFxDuration} from './films/library/ReelFx';
import {ReelGrounds, reelGroundsDuration} from './films/library/ReelGrounds';
import {ReelHosts, reelHostsDuration} from './films/library/ReelHosts';
import {ReelObjects, reelObjectsDuration} from './films/library/ReelObjects';
import {ReelTurns, reelTurnsDuration} from './films/library/ReelTurns';
import {ReelType, reelTypeDuration} from './films/library/ReelType';
import {ReelUi, reelUiDuration} from './films/library/ReelUi';

const REELS: [string, React.FC, number][] = [
  ['library-type', ReelType, reelTypeDuration],
  ['library-turns', ReelTurns, reelTurnsDuration],
  ['library-fx', ReelFx, reelFxDuration],
  ['library-camera', ReelCamera, reelCameraDuration],
  ['library-ui', ReelUi, reelUiDuration],
  ['library-hosts', ReelHosts, reelHostsDuration],
  ['library-objects', ReelObjects, reelObjectsDuration],
  ['library-grounds', ReelGrounds, reelGroundsDuration],
  ['library-designs', ReelDesigns, reelDesignsDuration],
];

/** Every piece of a category, playing one after the other. */
export const Reels: React.FC = () => (
  <>
    {REELS.map(([id, component, durationInFrames]) => (
      <Composition key={id} id={id} component={component} durationInFrames={durationInFrames} fps={30} width={1920} height={1080} />
    ))}
  </>
);
