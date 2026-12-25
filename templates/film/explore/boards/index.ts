import type {Board} from '../../../../src/engine/sketch';

// Three for each direction in EXPLORE.md: `A-key` (the picture people would send to a friend, with its words), `A-use` (the product
// doing its job in this world, its screen properly designed) and `A-move` (two to four seconds that move: give it `frames`).
// Each direction has its own file: A.tsx, B.tsx, C.tsx. `npm run explore -- <film> --read` says what gives them away before anything is drawn.
// {id: 'A-key', component: A.Key}, {id: 'A-use', component: A.Use}, {id: 'A-move', component: A.Move, frames: 90}
export default [] satisfies Board[];
