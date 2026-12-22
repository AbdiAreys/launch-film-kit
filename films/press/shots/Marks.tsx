import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Shot3D} from '../theme';

/** Frames of marks.py: the film comes in when the pick is at the lens, and leaves when the melon lands. */
export const PICK = 48;
export const Marks: React.FC = () => <Shot3D name="marks" i={PICK + useCurrentFrame()} />;
