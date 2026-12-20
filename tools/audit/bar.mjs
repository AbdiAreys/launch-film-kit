// Score a finished film against the studied launch films, picture and sound. Pure functions only.

/** Ordered list of the metrics bar.py measures and bar.json ranks. `worse` is the side that is a problem. */
export const METRICS = [
  {
    key: 'motion',
    label: 'movement',
    unit: '',
    worse: 'low',
    fix: 'Keep the camera or the subject moving through every hold.',
  },
  {
    key: 'still_share',
    label: 'time standing still',
    unit: '%',
    worse: 'high',
    fix: 'Cut or shorten holds so the picture almost never stops.',
  },
  {
    key: 'longest_still',
    label: 'longest still',
    unit: 's',
    worse: 'high',
    fix: 'Break up long holds so nothing sits still for more than about two seconds.',
  },
  {
    key: 'fill',
    label: 'frame used',
    unit: '%',
    worse: 'low',
    fix: 'Fill more of the frame with the product, letters or subject.',
  },
  {
    key: 'empty_share',
    label: 'time nearly empty',
    unit: '%',
    worse: 'high',
    fix: 'Keep something on screen in every shot instead of empty ground.',
  },
  {
    key: 'flat_share',
    label: 'flat, empty colour',
    unit: '%',
    worse: 'none',
    fix: 'Plain ground is right when something strong stands on it. Give the frame a subject: a photograph, the product, one large shape (docs/craft-world.md).',
  },
  {
    key: 'ground_changes_30s',
    label: 'changes of ground in 30 s',
    unit: '/30s',
    worse: 'none',
    fix: 'One or two grounds is normal. Change when the story turns (docs/craft-look.md).',
  },
  {
    key: 'colour',
    label: 'strong colour',
    unit: '%',
    worse: 'none',
    fix: 'Give the film a stronger colour idea; it is nearly grey.',
  },
  {
    key: 'lufs',
    label: 'loudness',
    unit: 'LUFS',
    worse: 'none',
    fix: 'Mix to about -14 LUFS, the level of the studied films.',
  },
  {
    key: 'loudness_range',
    label: 'loudness range',
    unit: 'LU',
    worse: 'none',
    fix: 'Let the arrangement breathe more between loud and quiet passages.',
  },
  {
    key: 'onsets_per_s',
    label: 'sounds a second',
    unit: '/s',
    worse: 'low',
    fix: 'Put more notes in the score: a pulse, plucks, hats. Do not add knocks and clicks to the picture to reach it.',
  },
  {
    key: 'low_db',
    label: 'bass',
    unit: 'dB',
    worse: 'low',
    fix: 'Bring up the bass and kick in the mix.',
  },
  {
    key: 'air_db',
    label: 'top end',
    unit: 'dB',
    worse: 'low',
    fix: 'Add top end: hats, air and sparkle above 6 kHz.',
  },
  {
    key: 'width_db',
    label: 'stereo width',
    unit: 'dB',
    worse: 'low',
    fix: 'Widen the stereo field; the mix sits close to mono.',
  },
  {
    key: 'low_swing_db',
    label: 'bass coming and going',
    unit: 'dB',
    worse: 'low',
    fix: 'Let the bass come and go with the edit instead of sitting level.',
  },
  {
    key: 'level_swing_db',
    label: 'level coming and going',
    unit: 'dB',
    worse: 'low',
    fix: 'Give the mix louder and quieter passages instead of one flat level.',
  },
];

const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Compare one film's measurements `m` against the studied percentiles `bar` (bar.json or its metrics map).
 * One row per metric: {key, label, value, low: p25, high: p75, verdict}. Missing values on ranked metrics fail.
 */
export const score = (m = {}, bar = {}) => {
  const metrics = bar?.metrics ?? bar ?? {};
  return METRICS.map(({key, label, worse}) => {
    const raw = m?.[key];
    const value = finite(raw) ? raw : null;
    const b = metrics[key] ?? {};
    const low = finite(b.p25) ? b.p25 : null;
    const high = finite(b.p75) ? b.p75 : null;
    let verdict = 'info';
    if (worse !== 'none') {
      if (value == null) {
        verdict = 'far below';
      } else if (worse === 'low') {
        if (finite(b.p10) && value < b.p10) verdict = 'far below';
        else if (low != null && value < low) verdict = 'below';
        else verdict = 'ok';
      } else if (worse === 'high') {
        if (finite(b.p90) && value > b.p90) verdict = 'far below';
        else if (high != null && value > high) verdict = 'below';
        else verdict = 'ok';
      }
    }
    return {key, label, value, low, high, verdict};
  });
};

/** Count verdicts and decide whether the film meets the bar: no "far below" and at most 2 "below". */
export const summary = (rows = []) => {
  const counts = {ok: 0, below: 0, farBelow: 0, info: 0};
  for (const r of rows) {
    if (r.verdict === 'ok') counts.ok++;
    else if (r.verdict === 'below') counts.below++;
    else if (r.verdict === 'far below') counts.farBelow++;
    else if (r.verdict === 'info') counts.info++;
  }
  return {
    counts,
    total: rows.length,
    failing: counts.below + counts.farBelow,
    meets: counts.farBelow === 0 && counts.below <= 2,
  };
};
