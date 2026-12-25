// The slate: direction A, as it was approved. This copy is the film's own, so change it as the film grows; explore/boards/ keeps what was shown.
import type {Board} from '../../../src/engine/sketch';
import * as A from './A';

const key: Board = {id: 'A-key', component: A.Key};
const use: Board = {id: 'A-use', component: A.Use};
const move: Board = {id: 'A-move', component: A.Move, frames: A.frames};
export const Key = key.component;
export const Use = use.component;
export const Move = move.component;
export {LOOK} from './A';
