import React from 'react';
import {Composition, Folder, Freeze, Still, useCurrentFrame} from 'remotion';
import {FPS} from './engine/grid';
import {RateContext} from './engine/assets';
import type {FilmModule} from './engine/film';

// Every films/<name>/index.ts becomes a set of compositions. Nothing to register by hand.
const found = require.context('../films', true, /^\.\/[^/]+\/index\.ts$/);
const films = found.keys().map((k) => found(k).default as FilmModule);

/** The film at 60 fps, natively (no frame blending, no interpolation): frame k shows the 30 fps time k / 2, so every cut
 * lands on an even frame. Freeze hands the half-frame time to the whole film (springs and ramps take it as it is,
 * stepped things read grid(f)); RateContext switches the Blender shots to their 4K60 renders. The layout stays
 * 1920 x 1080: render at scale 2 for 3840 x 2160. */
const at60 = (Film: React.FC): React.FC => {
  const Film60: React.FC = () => {
    const f = useCurrentFrame();
    return (
      <RateContext.Provider value={2}>
        <Freeze frame={f / 2}>
          <Film />
        </Freeze>
      </RateContext.Provider>
    );
  };
  return Film60;
};
const sixty = new Map(films.map((m) => [m.id, at60(m.Film)]));

export const Root: React.FC = () => (
  <>
    {films.map((m) => (
      <Folder key={m.id} name={m.id}>
        <Composition id={m.id} component={m.Film} durationInFrames={m.timing.grid.total} fps={FPS} width={1920} height={1080} />
        <Composition
          id={`${m.id}-60`}
          component={sixty.get(m.id) as React.FC}
          durationInFrames={m.timing.grid.total * 2}
          fps={FPS * 2}
          width={1920}
          height={1080}
        />
        {Object.entries(m.stills ?? {}).map(([name, s]) => (
          <Still key={name} id={`${m.id}-still-${name}`} component={s.component} width={s.width} height={s.height} />
        ))}
      </Folder>
    ))}
  </>
);
