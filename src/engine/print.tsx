// Printed treatments for real photographs, through @remotion/effects and the documented <Img effects={...}> component.
// Rule: the house look is real photographs, printed. Materials and weather (paper, burlap, rain, snow, leaks, noise) are
// never simulated. This wrapper exposes only the print and colour treatments in PRINT_EFFECTS; anything else throws.
// Usage:
//   <Print src={staticFile('my-film/photos/harbour.jpg')}
//          treatment={{kind: 'halftone', ink: '#1b1b1b', paper: '#f2ead8', cell: 18, angle: 15}}
//          style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />

import React, {useEffect, useState} from 'react';
import {Img, cancelRender, continueRender, delayRender, staticFile, type EffectDescriptor, type EffectsProp} from 'remotion';
import {halftone} from '@remotion/effects/halftone';
import {duotone} from '@remotion/effects/duotone';
import {dotGrid} from '@remotion/effects/dot-grid';
import {lut} from '@remotion/effects/lut';

export const PRINT_EFFECTS = [
  'halftone',
  'halftoneLinearGradient',
  'duotone',
  'dotGrid',
  'levels',
  'curves',
  'lut',
  'grayscale',
  'contrast',
  'brightness',
  'tint',
  'linearGradientTint',
  'pixelate',
  'lines',
  'pattern',
  'rings',
  'gridlines',
] as const;

export type Treatment =
  | {kind: 'halftone'; ink: string; paper: string; cell: number; angle?: number}
  | {kind: 'duotone'; ink: string; paper: string; threshold?: number}
  | {kind: 'dots'; ink: string; paper: string; cell: number}
  | {kind: 'grade'; lut: string}
  | {kind: 'effects'; effects: EffectsProp};

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALLOWED = new Set<string>(PRINT_EFFECTS.map(normalize));

/** The name a person would use for an effect: its label without "()", or the last part of its type id. */
const namesOf = (effect: EffectDescriptor<unknown>) => {
  const d = effect as unknown as {definition?: {type?: unknown; label?: unknown}};
  const label = typeof d?.definition?.label === 'string' ? d.definition.label.replace(/\(\)\s*$/, '').trim() : '';
  const type = typeof d?.definition?.type === 'string' ? d.definition.type : '';
  const tail = type.split(/[./]/).filter(Boolean).pop() ?? '';
  return {label, tail};
};

/** Escape hatch: every descriptor must be an allowed print or colour effect. Throws with the effect's name otherwise. */
const checkEffects = (effects: EffectsProp): EffectsProp => {
  if (!Array.isArray(effects)) throw new Error('Print: effects must be an array of descriptors made with @remotion/effects factories.');
  for (const effect of effects) {
    const d = effect as unknown as {definition?: {type?: unknown; label?: unknown}} | null;
    if (!d || typeof d.definition !== 'object' || d.definition === null) {
      throw new Error('Print: every item in effects must be an effect descriptor from @remotion/effects.');
    }
    const {label, tail} = namesOf(effect);
    const names = [label, tail].filter(Boolean);
    if (!names.length) throw new Error('Print: an effect in effects has no name or type.');
    for (const name of names) {
      if (!ALLOWED.has(normalize(name))) {
        throw new Error(`Print: effect "${name}" is banned. It is not a print treatment on a real photograph; the house look allows only: ${PRINT_EFFECTS.join(', ')}.`);
      }
    }
  }
  return effects;
};

/** The canvas backing size comes from the numeric CSS box the caller gave, or from a 1920 x 1080 film frame. */
const px = (v: React.CSSProperties[keyof React.CSSProperties] | undefined): number | undefined => {
  if (typeof v === 'number' && Number.isFinite(v) && v > 0) return Math.round(v);
  if (typeof v === 'string') {
    const m = v.trim().match(/^(\d+(?:\.\d+)?)px$/i);
    if (m) return Math.round(Number(m[1]));
  }
  return undefined;
};
const boxOf = (style?: React.CSSProperties) => ({
  width: px(style?.width) ?? 1920,
  height: px(style?.height) ?? 1080,
});

const PrintImage: React.FC<{src: string; effects: EffectsProp; paper?: string; style?: React.CSSProperties; fit: 'cover' | 'contain'}> = ({
  src,
  effects,
  paper,
  style,
  fit,
}) => {
  const box = boxOf(style);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: paper, ...style}}>
      <Img
        src={src}
        width={box.width}
        height={box.height}
        effects={effects}
        style={{display: 'block', width: '100%', height: '100%', objectFit: fit}}
      />
    </div>
  );
};

/** A colour grade from a .cube file under public/. The file is read before the frame draws. */
const GradePrint: React.FC<{src: string; path: string; style?: React.CSSProperties; fit: 'cover' | 'contain'}> = ({src, path, style, fit}) => {
  const [content, setContent] = useState<string | null>(null);
  const [handle] = useState(() => delayRender(`Print: loading LUT ${path}`));
  useEffect(() => {
    let cancelled = false;
    fetch(staticFile(path))
      .then((r) => {
        if (!r.ok) throw new Error(`Print: could not load LUT "${path}" (HTTP ${r.status}). Put the .cube file under public/.`);
        return r.text();
      })
      .then((text) => {
        if (cancelled) return;
        setContent(text);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e instanceof Error ? e : new Error(String(e))));
    return () => {
      cancelled = true;
    };
  }, [path, handle]);
  if (content === null) return null;
  return <PrintImage src={src} effects={[lut({content})]} style={style} fit={fit} />;
};

export const Print: React.FC<{src: string; treatment: Treatment; style?: React.CSSProperties; fit?: 'cover' | 'contain'}> = ({
  src,
  treatment,
  style,
  fit = 'cover',
}) => {
  if (treatment.kind === 'grade') return <GradePrint src={src} path={treatment.lut} style={style} fit={fit} />;

  let effects: EffectsProp;
  let paper: string | undefined;
  if (treatment.kind === 'halftone') {
    paper = treatment.paper;
    effects = [
      halftone({
        shape: 'circle',
        dotSize: treatment.cell,
        dotSpacing: treatment.cell,
        rotation: treatment.angle ?? 0,
        colorMode: 'solid',
        dotColor: treatment.ink,
      }),
    ];
  } else if (treatment.kind === 'duotone') {
    paper = treatment.paper;
    effects = [duotone({darkColor: treatment.ink, lightColor: treatment.paper, threshold: treatment.threshold ?? 0.5})];
  } else if (treatment.kind === 'dots') {
    paper = treatment.paper;
    // Two inks first, then dotGrid reveals the picture as fixed dots. Light paper dots vanish into the paper ground.
    effects = [
      duotone({darkColor: treatment.ink, lightColor: treatment.paper}),
      dotGrid({dotSize: Math.max(1, treatment.cell * 0.62), gridSize: treatment.cell}),
    ];
  } else {
    effects = checkEffects(treatment.effects);
  }

  return <PrintImage src={src} effects={effects} paper={paper} style={style} fit={fit} />;
};
