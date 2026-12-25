import React from 'react';
import {rand} from '../../src/engine/motion';
import {ADDRESS, BUTTONS, CORK, NAME, WHAT, labelCreased, rollAt} from './place';
import {liesAt} from './cloth';

// What is sewn on the shirt, and the cork the iron lives on. All of it in millimetres on the same table.

const Button: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0.9} cy={1.1} r={5.9} fill="#1B1F52" opacity={0.3} />
    <circle r={5.6} fill="url(#pearl)" />
    <circle r={3.9} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={0.5} />
    <circle r={4.3} fill="none" stroke="#8C93B8" strokeOpacity={0.5} strokeWidth={0.35} />
    <path d="M-1.3 -1.3L1.3 1.3M1.3 -1.3L-1.3 1.3" stroke="#263AD0" strokeWidth={0.8} strokeLinecap="round" />
  </g>
);

export const ShirtDefs: React.FC = () => (
  <defs>
    <linearGradient id="pearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#ECEBF2" /><stop offset="1" stopColor="#C6C8DA" /></linearGradient>
    <linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9AECB" /><stop offset="0.3" stopColor="#D6D8E6" /><stop offset="1" stopColor="#E6E7EF" /></linearGradient>
    <linearGradient id="wingL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#ECEBF1" /></linearGradient>
    <linearGradient id="wingR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBFAF8" /><stop offset="1" stopColor="#DDDEE9" /></linearGradient>
    <linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D9DBE8" /></linearGradient>
    <radialGradient id="cork" cx="0.38" cy="0.34" r="0.8"><stop offset="0" stopColor="#DDAA72" /><stop offset="0.7" stopColor="#C98F55" /><stop offset="1" stopColor="#A97340" /></radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
  </defs>
);

export const Buttons: React.FC<{f: number}> = ({f}) => <>{BUTTONS.filter((y) => y > rollAt(f).y + rollAt(f).r).map((y) => <Button key={y} {...liesAt(0, y, f)} />)}</>;

const OPENING = 'M-62 -34C-42 -64 42 -64 62 -34C64 -10 36 22 0 34C-36 22 -64 -10 -62 -34Z';
const WING = 'M0 32C-34 22 -62 -6 -62 -36C-70 -36 -80 -30 -88 -20C-88 14 -78 58 -56 102C-34 82 -12 58 0 32Z';
const STITCH = 'M-5 34C-36 24 -66 -2 -67 -29M-83 -17C-82 14 -74 54 -54.5 94C-36 77 -17 56 -6 36';

/** The open collar. White, because a white collar on a striped shirt is its own small ceremony. `children` lie inside it. */
export const Collar: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <path d="M-62 -36C-44 -66 44 -66 62 -36C70 -36 80 -30 88 -20C64 -78 -64 -78 -88 -20C-80 -30 -70 -36 -62 -36Z" transform="translate(3 4)" fill="#1B1F52" opacity={0.28} filter="url(#soft)" />
    <path d={OPENING} fill="url(#inside)" />
    {children}
    <path d="M-88 -20C-64 -78 64 -78 88 -20C80 -30 70 -36 62 -36C44 -54 -44 -54 -62 -36C-70 -36 -80 -30 -88 -20Z" fill="url(#band)" />
    <path d="M-82 -29C-58 -70 58 -70 82 -29" fill="none" stroke="#9AA0C4" strokeOpacity={0.7} strokeWidth={0.5} strokeDasharray="2.2 1.3" />
    {[1, -1].map((s) => (
      <g key={s}>
        <path d={WING} transform={`translate(3 5) scale(${s} 1)`} fill="#1B1F52" opacity={0.3} filter="url(#soft)" />
        <g transform={`scale(${s} 1)`}>
          <path d={WING} fill={s > 0 ? 'url(#wingL)' : 'url(#wingR)'} />
          <path d={STITCH} fill="none" stroke="#9AA0C4" strokeOpacity={0.75} strokeWidth={0.5} strokeDasharray="2.2 1.3" />
        </g>
      </g>
    ))}
    <Button x={0} y={41} />
  </g>
);

/** The label. It is folded over, name and all, until the nose has been there. */
export const Label: React.FC<{f: number; font: string}> = ({f, font}) => {
  const q = labelCreased(f);
  // the crease runs from the top edge to the right edge; the corner lies mirrored on the other side of it
  const lip = {x: 40 - 66 * q, y: -33 + 35 * q};
  const [a, b] = [66 * q, 35 * q];
  const flap = (2 * a * b) / Math.max(1e-6, a * a + b * b);
  const tip = {x: 40 - flap * b, y: -33 + flap * a};
  return (
    <g transform={`rotate(${-5 * q}) skewX(${9 * q})`}>
      <rect x={-13} y={3} width={57} height={10} rx={0.6} fill="#F7F6F2" />
      <text x={0} y={9.9} transform="translate(15.5 0)" textAnchor="middle" fontFamily={font} fontSize={6} fontWeight={500} fill="#263AD0">{ADDRESS}</text>
      <rect x={-39} y={-31} width={80} height={35.6} rx={0.8} fill="#1B1F52" opacity={0.3} filter="url(#near)" />
      <rect x={-40} y={-33} width={80} height={36} rx={0.8} fill="#263AD0" />
      <path d="M-40 -32.2H40M-40 2.2H40" stroke="#1A2AA6" strokeWidth={1.6} strokeDasharray="0.9 0.7" />
      <text x={0} y={-13.6} textAnchor="middle" fontFamily={font} fontSize={17} fontWeight={500} letterSpacing={-0.1} fill="#FAF9F5">{NAME}</text>
      <text x={0} y={-3.6} textAnchor="middle" fontFamily={font} fontSize={6.8} fontWeight={500} fill="#FAF9F5">{WHAT}</text>
      {q > 0.01 ? (
        <g opacity={q}>
          <path d={`M41 -34H${lip.x}L41 ${lip.y}Z`} fill="#C6C9DE" />
          <path d={`M${lip.x} -33L40 ${lip.y}L${tip.x} ${tip.y}Z`} fill="#4458E2" stroke="#1A2AA6" strokeWidth={0.5} />
          <path d="M-33 -33L-27 3" stroke="#101C86" strokeOpacity={0.5} strokeWidth={1.4} />
        </g>
      ) : null}
    </g>
  );
};

export const Cork: React.FC = () => (
  <g transform={`translate(${CORK.x} ${CORK.y})`}>
    <circle cx={4} cy={5} r={CORK.r} fill="#7A1F3C" opacity={0.34} filter="url(#near)" />
    <circle r={CORK.r} fill="url(#cork)" />
    {Array.from({length: 230}, (_, i) => {
      const [a, r] = [rand(i * 3 + 1) * 6.283, CORK.r * 0.97 * Math.sqrt(rand(i * 3 + 2))];
      const s = 0.6 + 1.9 * rand(i * 3 + 3) ** 2;
      return <ellipse key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={s * 1.5} ry={s} transform={`rotate(${rand(i + 900) * 180} ${Math.cos(a) * r} ${Math.sin(a) * r})`} fill={rand(i + 500) < 0.6 ? '#8A5A2E' : '#EBC393'} opacity={0.42} />;
    })}
    <circle r={CORK.r - 0.8} fill="none" stroke="#F0CC9E" strokeOpacity={0.6} strokeWidth={0.8} />
  </g>
);
