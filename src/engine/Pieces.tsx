import React from 'react';
import {useCurrentFrame} from 'remotion';
import {arrange, wear, type Box, type Look, type Part} from './look';

// A product's screen that can be taken apart and worn by a film (docs/software.md#the-screen-gives-way-to-the-film). Every part draws
// itself for the room it is given: it is laid out again, never scaled, so its letters stay sharp and its lines keep their weight.

export type DrawProps = {w: number; h: number; look: Look; /** 0 at home in the product, 1 where the film wants it. */ p: number};
export type Piece = Part & {Draw: React.FC<DrawProps>};

/** `app` is what the product looks like when somebody opens it, `look` what the film makes of it. With no `app` the parts wear the film from the
 * start. `Skin` draws what a part is made of, behind it: a sheet with its shadow, a hollow in the ground, cloth. Without one it is `look.surface`. */
export const Pieces: React.FC<{
  pieces: readonly Piece[];
  to: Readonly<Record<string, Box>>;
  at: number;
  look: Look;
  app?: Look;
  first?: string;
  frames?: number;
  lag?: number;
  Skin?: React.FC<DrawProps & {id: string}>;
}> = ({pieces, to, at, look, app, Skin, ...how}) => {
  const f = useCurrentFrame();
  return (
    <>
      {arrange(pieces, to, f, at, how).map(({id, box, p, here}) => {
        const piece = pieces.find((x) => x.id === id);
        if (!piece || here <= 0) return null;
        const worn = app ? wear(app, look, p) : look;
        const give = {w: box.w, h: box.h, look: worn, p};
        return (
          <div key={id} style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h}}>
            {Skin ? <Skin {...give} id={id} /> : <div style={{position: 'absolute', inset: 0, background: worn.surface, borderRadius: worn.corner}} />}
            <div style={{position: 'absolute', inset: 0, overflow: here < 1 ? 'hidden' : undefined, fontFamily: worn.voice, fontWeight: worn.weight, color: worn.ink}}>
              <piece.Draw {...give} />
            </div>
          </div>
        );
      })}
    </>
  );
};
