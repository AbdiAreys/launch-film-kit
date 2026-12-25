import type {Board} from '../../../../src/engine/sketch';
import * as A from './A';
import * as B from './B';
import * as C from './C';

export default [
  {id: 'A-key', component: A.Key}, {id: 'A-use', component: A.Use}, {id: 'A-move', component: A.Move, frames: A.frames},
  {id: 'B-key', component: B.Key}, {id: 'B-use', component: B.Use}, {id: 'B-move', component: B.Move, frames: B.frames},
  {id: 'C-key', component: C.Key}, {id: 'C-use', component: C.Use}, {id: 'C-move', component: C.Move, frames: C.frames},
] satisfies Board[];
