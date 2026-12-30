import {registerRoot} from 'remotion';
import {Reels} from './Reels';

// The demo reels have an entry of their own, so a film's bundle never carries them. `npm run pieces -- see <Name>` renders from here.
registerRoot(Reels);
