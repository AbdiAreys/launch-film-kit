import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Missing} from './assets';

// Real product captures made by npm run capture. public/<film>/captures/captures.json lists the clips and stills, the
// same way assets.generated.json lists the other film assets. A missing capture draws the quiet labelled stand-in.

export type CaptureEntry = {
  file: string;
  kind: 'piece' | 'play' | 'clean';
  width: number;
  height: number;
  fps?: number;
  frames?: number;
  duration?: number;
  json?: string;
};

export type CaptureCursor = {x: number; y: number; pressed: boolean};
export type CaptureEvent = {
  frame: number;
  type: string;
  x?: number;
  y?: number;
  key?: string;
  char?: string;
  deltaY?: number;
  selector?: string;
  duration?: number;
};
export type CaptureJson = {
  name: string;
  fps: number;
  width: number;
  height: number;
  scale?: number;
  frames: number;
  duration: number;
  cursor: CaptureCursor[];
  events: CaptureEvent[];
};
export type CaptureData = CaptureJson & {
  cursorAt: (frame: number) => CaptureCursor;
};
export type Crop = {x: number; y: number; w: number; h: number} | readonly [number, number, number, number];

type Manifest = {film?: string; captures: Record<string, CaptureEntry>};

const syncGet = (url: string): string | null => {
  if (typeof XMLHttpRequest === 'undefined') return null;
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, false);
    xhr.send();
    if (xhr.status !== 0 && (xhr.status < 200 || xhr.status >= 300)) return null;
    return xhr.responseText;
  } catch {
    return null;
  }
};

const manifestCache = new Map<string, Manifest | null>();
const jsonCache = new Map<string, CaptureData | null>();

const readManifest = (film: string): Manifest | null => {
  const rel = `${film}/captures/captures.json`;
  if (!manifestCache.has(rel)) {
    const text = syncGet(staticFile(rel));
    let parsed: Manifest | null = null;
    if (text) {
      try {
        const raw = JSON.parse(text) as Manifest;
        if (raw && typeof raw === 'object' && raw.captures && typeof raw.captures === 'object') parsed = raw;
      } catch {
        parsed = null;
      }
    }
    manifestCache.set(rel, parsed);
  }
  return manifestCache.get(rel) ?? null;
};

/** The manifest entry for one capture, or null when it has not been recorded yet. */
export const captureEntry = (film: string, name: string): CaptureEntry | null => readManifest(film)?.captures[name] ?? null;

const sampleCursor = (data: CaptureJson, frame: number): CaptureCursor => {
  const list = data.cursor;
  if (!Array.isArray(list) || !list.length) return {x: data.width / 2, y: data.height / 2, pressed: false};
  const f = Math.max(0, Math.min(list.length - 1, frame));
  const i = Math.floor(f);
  const t = f - i;
  const a = list[i];
  const b = list[Math.min(list.length - 1, i + 1)];
  const near = t < 0.5 ? a : b;
  return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, pressed: near.pressed};
};

/** The interaction JSON for a played capture: cursor path, clicks, key times and `cursorAt(frame)` interpolated. */
export const useCapture = (film: string, name: string): CaptureData | null => {
  const entry = captureEntry(film, name);
  if (!entry || !entry.json) return null;
  if (!jsonCache.has(entry.json)) {
    const text = syncGet(staticFile(entry.json));
    let data: CaptureData | null = null;
    if (text) {
      try {
        const raw = JSON.parse(text) as CaptureJson;
        if (raw && Array.isArray(raw.cursor) && Array.isArray(raw.events)) {
          data = {...raw, cursorAt: (frame: number) => sampleCursor(raw, frame)};
        }
      } catch {
        data = null;
      }
    }
    jsonCache.set(entry.json, data);
  }
  return jsonCache.get(entry.json) ?? null;
};

const regionOf = (crop: Crop | undefined): {x: number; y: number; w: number; h: number} | null => {
  if (!crop) return null;
  if (Array.isArray(crop)) {
    const [x, y, w, h] = crop as unknown as readonly number[];
    return w > 0 && h > 0 ? {x, y, w, h} : null;
  }
  const c = crop as {x: number; y: number; w: number; h: number};
  return c.w > 0 && c.h > 0 ? c : null;
};

/** Plays one recorded capture at an exact frame inside a shot. `at` delays its start; `speed` scales playback. */
export const Capture: React.FC<{
  name: string;
  film: string;
  at?: number;
  speed?: number;
  crop?: Crop;
  style?: React.CSSProperties;
  dark?: boolean;
}> = ({name, film, at = 0, speed = 1, crop, style, dark}) => {
  const entry = captureEntry(film, name);
  if (!entry) return <Missing label={`capture: ${name}`} dark={dark} style={style} />;
  const src = staticFile(entry.file);
  const region = regionOf(crop);
  const isVideo = /\.(mp4|webm|mov)$/i.test(entry.file);
  if (!isVideo) {
    return (
      <AbsoluteFill style={{overflow: 'hidden', ...style}}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain'}} />
      </AbsoluteFill>
    );
  }
  const width = entry.width || 1;
  const height = entry.height || 1;
  const videoStyle: React.CSSProperties = region
    ? {
        position: 'absolute',
        width: `${(width / region.w) * 100}%`,
        height: `${(height / region.h) * 100}%`,
        left: `${-(region.x / region.w) * 100}%`,
        top: `${-(region.y / region.h) * 100}%`,
        maxWidth: 'none',
      }
    : {width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <Sequence from={Math.max(0, at)} name={`capture ${name}`} layout="none">
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <OffthreadVideo src={src} muted playbackRate={Math.max(0.01, speed)} style={videoStyle} />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
