import type React from 'react';
import type {Timing} from './grid';

/** One film: `films/<id>/index.ts` default-exports this and the studio, the renders and the checks find it by folder. */
export type FilmModule = {
  /** the folder name under films/ and public/ */
  id: string;
  Film: React.FC;
  timing: Timing;
  /** Single frames rendered for other tools: the card and page textures the Blender shots wrap onto paper, posters. */
  stills?: Record<string, {component: React.FC; width: number; height: number}>;
};
