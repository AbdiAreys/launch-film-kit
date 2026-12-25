import React from 'react';
import {Composition, Folder, Freeze, Still, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {FPS} from './engine/grid';
import {RateContext} from './engine/assets';
import type {FilmModule} from './engine/film';
import type {Board, Sketch} from './engine/sketch';
import {SketchFrame} from './engine/sketch';
import {WORDS_TAG, readWords} from './engine/words';

// Every films/<name>/index.ts becomes a set of compositions. Nothing to register by hand.
const found = require.context('../films', true, /^\.\/[^/]+\/index\.ts$/);
const films = found.keys().map((k) => found(k).default as FilmModule);

// Every films/<name>/direction/sketch/index.ts becomes one Still per sketch device in films/<name>-sketch/<name>-sketch-<id>.
const foundSketches = require.context('../films', true, /^\.\/[^/]+\/direction\/sketch\/index\.ts$/);
const safeId = (s: string) => s.replace(/[^A-Za-z0-9-]/g, '-');
const framed = (Still: React.FC): React.FC<{label: string; struck: string}> => {
  const Framed: React.FC<{label: string; struck: string}> = ({label, struck}) => <SketchFrame Still={Still} label={label} struck={struck} />;
  return Framed;
};
const sketchSets = foundSketches.keys().map((k) => {
  const film = k.split('/')[1];
  const list = foundSketches(k).default as Sketch[];
  return {
    film,
    stills: list.map((s) => ({
      id: safeId(`${film}-sketch-${s.id}`),
      component: framed(s.component),
    })),
  };
});

// Every films/<name>/explore/boards/index.ts becomes one composition per board of the brand exploration: <name>-board-A-key.
const foundBoards = require.context('../films', true, /^\.\/[^/]+\/explore\/boards\/index\.ts$/);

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
/** The film with its words taken out (`npm run stills -- <film> --no-words`): what is left must still say what the film
 * is about. Everything drawn as a picture stays, so lettering that is part of a rendered object stays too. */
const WORDLESS = '*{color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important}text{fill:transparent!important;stroke:transparent!important}[data-word]{visibility:hidden!important}';
/** Says where every word is, and what cuts it off or covers it, through the console (`npm run check -- <film> --picture`). */
const Words: React.FC = () => {
  const f = useCurrentFrame();
  React.useEffect(() => {
    const wait = delayRender('reading the words');
    const t = setTimeout(() => {
      console.log(WORDS_TAG + JSON.stringify({f, words: readWords()}));
      continueRender(wait);
    }, 60);
    return () => {
      clearTimeout(t);
      continueRender(wait);
    };
  }, [f]);
  return <style>{'*{pointer-events:auto!important}'}</style>;
};
type FilmProps = {wordless: boolean; words?: boolean};
const withWords = (Film: React.FC): React.FC<FilmProps> => {
  const Worded: React.FC<FilmProps> = ({wordless, words}) => (
    <>
      {wordless && <style>{WORDLESS}</style>}
      <Film />
      {words && <Words />}
    </>
  );
  return Worded;
};
const worded = new Map(films.map((m) => [m.id, withWords(m.Film)]));
const boardSets = foundBoards.keys().map((k) => ({film: k.split('/')[1], boards: (foundBoards(k).default as Board[]).map((b) => ({...b, component: withWords(b.component)}))}));
const sixty = new Map(films.map((m) => [m.id, at60(m.Film)]));

export const Root: React.FC = () => (
  <>
    {films.map((m) => (
      <Folder key={m.id} name={m.id}>
        <Composition id={m.id} component={worded.get(m.id) as React.FC<FilmProps>} defaultProps={{wordless: false}} durationInFrames={m.timing.grid.total} fps={FPS} width={1920} height={1080} />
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
    {sketchSets.map((set) => (
      <Folder key={`sketch-${set.film}`} name={`${set.film}-sketch`}>
        {set.stills.map((s) => (
          <Still
            key={s.id}
            id={s.id}
            width={1920}
            height={1080}
            component={s.component}
            defaultProps={{label: '', struck: ''}}
          />
        ))}
      </Folder>
    ))}
    {boardSets.map((set) => (
      <Folder key={`board-${set.film}`} name={`${set.film}-explore`}>
        {set.boards.map((b) => (
          <Composition key={b.id} id={safeId(`${set.film}-board-${b.id}`)} component={b.component} defaultProps={{wordless: false}} durationInFrames={b.frames ?? 1} fps={FPS} width={1920} height={1080} />
        ))}
      </Folder>
    ))}
  </>
);
