// The acts: whole shots with no look of their own. Each takes what the film shows and the frames things happen on, and starts and ends in
// a state another one can take over; the comment at the top of each file says which. Every length of a move is in here, every frame
// something happens on comes from the film's timing.ts. templates/film puts them together in three ways (npm run new -- <id> --shape ...).
export {Press, type Control} from './Press';
export {Pile, type Does, type Row, type Take} from './Pile';
export {Opens} from './Opens';
export {Dive, onScreen, Seen, viewed, type View, type WorldProps} from './Dive';
export {Swap, type Way} from './Swap';
export {Hung, Taut} from './Taut';
export {Wall, type Tile} from './Wall';
export {Close} from './Close';
export {boxAt, between, clip, Fit, FRAME, grown, Held, H, into, line, middle, mix, Over, pointAt, put, rect, Rise, Shot, Standing, upTo, useStood, W, type Box, type Point} from './shared';
