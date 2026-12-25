import React from 'react';
import {Audio, Img, staticFile} from 'remotion';
import data from './assets.generated.json';

// What a film has in public/<film>/. tools/cli/scan.mjs writes the list before every render. A missing asset draws a
// quiet labelled stand-in, so the film always renders and nobody waits for anybody.

export type Seq = {dir: string; first: number; frames: number; pad: number; ext: string; width: number | null; height: number | null};
export type PhotoFile = {file: string; width: number | null; height: number | null};
type FilmAssets = {sequences: Record<string, Seq>; side: Record<string, unknown>; clips?: Record<string, Seq>; photos: Record<string, PhotoFile>; mix: string | null};

const ALL = (data as unknown as {films: Record<string, FilmAssets>}).films;

/** 1 in the 30 fps film; 2 in the 60 fps one, which evaluates the film at half frames. */
export const RateContext = React.createContext(1);

/** Frame `i` (0-based, clamped) of a sequence. */
const seqSrc = (s: Seq, i: number) => {
  const n = Math.max(0, Math.min(s.frames - 1, i));
  return staticFile(`${s.dir}/${String(s.first + n).padStart(s.pad, '0')}.${s.ext}`);
};

/** A quiet labelled stand-in for an asset that has not arrived. */
export const Missing: React.FC<{label: string; dark?: boolean; style?: React.CSSProperties}> = ({label, dark, style}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'flex-end',
      padding: 18,
      fontFamily: 'Arial, sans-serif',
      fontSize: 18,
      color: dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.5)',
      backgroundImage: `repeating-linear-gradient(135deg, ${dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} 0 2px, transparent 2px 22px)`,
      ...style,
    }}
  >
    {label}
  </div>
);

/** Picture `i` of a stretch of `n`, played forwards and then backwards for as long as it is needed. */
export const thereAndBack = (i: number, n: number) => {
  if (n < 2) return 0;
  const round = 2 * (n - 1);
  const k = ((i % round) + round) % round;
  return k < n ? k : round - k;
};

/** Cover-fit placement of a W x H image in a w x h box, with the point (fx, fy) kept as central as the edges allow. */
export const cover = (W: number, H: number, w: number, h: number, fx = 0.5, fy = 0.5, zoom = 1) => {
  const scale = Math.max(w / W, h / H) * zoom;
  const [iw, ih] = [W * scale, H * scale];
  return {left: Math.min(0, Math.max(w - iw, w / 2 - fx * iw)), top: Math.min(0, Math.max(h - ih, h / 2 - fy * ih)), width: iw, height: ih};
};

/** One film's assets: `const {Shot3D, side, Photo} = assets('hourfold')`. */
export const assets = (film: string) => {
  const A: FilmAssets = ALL[film] ?? {sequences: {}, side: {}, photos: {}, mix: null};

  /** Plays the Blender sequence public/<film>/3d/<name>, image `i` (0-based; may be fractional in the 60 fps film). The
   * 60 fps film plays `<name>-4k60` instead, two images for every film frame, once that render is complete. */
  const Shot3D: React.FC<{name: string; i: number; dark?: boolean; style?: React.CSSProperties}> = ({name, i, dark, style}) => {
    const rate = React.useContext(RateContext);
    const lo = A.sequences[name];
    const hi = A.sequences[`${name}-4k60`];
    if (!lo) return <Missing label={`3D: ${name}`} dark={dark} style={style} />;
    const src = rate === 2 && hi && hi.frames >= lo.frames * 2 ? seqSrc(hi, Math.round(i * 2)) : seqSrc(lo, Math.floor(i + 1e-6));
    return <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...style}} />;
  };

  /** A Blender side file: whatever the shot script wrote about each frame (corners, centres), in 1920 x 1080 pixels. */
  const side = <T,>(name: string): T | null => (A.side[name] as T | undefined) ?? null;

  /** Footage from public/<film>/clips/<name> (`npm run footage`), filling a w x h box. One picture of the film for every frame, so nothing
   * doubles or judders: `i` is the frame inside the shot. When the stretch is shorter than the shot it goes there and back, never round.
   * `fx`, `fy` is the point to keep in view. Grade each clip for itself with `style.filter`; docs/assets.md says why. */
  const Clip: React.FC<{name: string; i: number; w: number; h: number; fx?: number; fy?: number; zoom?: number; style?: React.CSSProperties}> = ({name, i, w, h, fx, fy, zoom, style}) => {
    const c = A.clips?.[name];
    return (
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', ...style}}>
        {c?.width && c.height ? <Img src={seqSrc(c, thereAndBack(Math.floor(i + 1e-6), c.frames))} style={{position: 'absolute', maxWidth: 'none', ...cover(c.width, c.height, w, h, fx, fy, zoom)}} /> : <Missing label={`clip: ${name}`} />}
      </div>
    );
  };
  /** How many pictures a clip has, for shots that must end before it turns round. */
  const clipFrames = (name: string) => A.clips?.[name]?.frames ?? 0;

  const photo = (name: string): PhotoFile | null => A.photos[name] ?? null;

  /** A photo filling a w x h box, or a labelled stand-in. (fx, fy) is the point of the photo to keep in view. */
  const Photo: React.FC<{name: string; w: number; h: number; fx?: number; fy?: number; zoom?: number; style?: React.CSSProperties}> = ({
    name,
    w,
    h,
    fx,
    fy,
    zoom,
    style,
  }) => {
    const p = photo(name);
    return (
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', ...style}}>
        {p?.width && p.height ? (
          <Img src={staticFile(p.file)} style={{position: 'absolute', maxWidth: 'none', ...cover(p.width, p.height, w, h, fx, fy, zoom)}} />
        ) : (
          <Missing label={`photo: ${name}`} />
        )}
      </div>
    );
  };

  const Mix: React.FC = () => (A.mix ? <Audio src={staticFile(A.mix)} /> : null);

  return {Shot3D, side, Clip, clipFrames, photo, Photo, Mix};
};
