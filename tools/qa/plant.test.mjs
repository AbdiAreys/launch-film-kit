import assert from 'node:assert/strict';
import test from 'node:test';
import {choosePlants, matchPlants, plantGraph, PLANTS, trusted} from './plant.mjs';

const seeded = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const medianOf = (values) => {
  const s = Array.from(values).sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const meanOf = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);

test('PLANTS has the five types with their areas, lengths and accept lists', () => {
  assert.deepEqual(Object.keys(PLANTS).sort(), ['block', 'buzz', 'dropout', 'flash', 'hold']);
  assert.equal(PLANTS.block.area, 'picture');
  assert.equal(PLANTS.block.seconds, 0.9);
  assert.deepEqual(PLANTS.block.accept, ['covered', 'flash', 'cut-off', 'broken', 'jump']);
  assert.equal(PLANTS.hold.area, 'picture');
  assert.equal(PLANTS.hold.seconds, 0.7);
  assert.deepEqual(PLANTS.hold.accept, ['frozen', 'jump']);
  assert.equal(PLANTS.flash.area, 'picture');
  assert.equal(PLANTS.flash.seconds, 0.1);
  assert.deepEqual(PLANTS.flash.accept, ['flash', 'jump', 'covered', 'broken']);
  assert.equal(PLANTS.dropout.area, 'sound');
  assert.equal(PLANTS.dropout.seconds, 0.45);
  assert.deepEqual(PLANTS.dropout.accept, ['sound-missing', 'sound-wrong']);
  assert.equal(PLANTS.buzz.area, 'sound');
  assert.equal(PLANTS.buzz.seconds, 0.25);
  assert.deepEqual(PLANTS.buzz.accept, ['sound-wrong', 'sound-loud']);
});

test('choosePlants respects edges, spacing, count, frame rounding and per-type rules over 200 seeds', () => {
  let holds = 0;
  let flashes = 0;
  let silent = 0;
  for (let seed = 0; seed < 200; seed++) {
    const rng = seeded(seed * 31 + 7);
    const rand = seeded(seed * 97 + 3);
    const duration = 14 + (seed % 20);
    const fps = [24, 25, 30, 60][seed % 4];
    const hasAudio = seed % 3 !== 0;
    const nFrames = Math.ceil(duration * fps);
    const motion = Array.from({length: nFrames}, () => 0.2 + rng() * 2);
    const cuts = seed % 5 === 0 ? [] : [2 + rng() * (duration - 4)];
    const rmsStep = 0.05;
    const rms = Array.from({length: Math.ceil(duration / rmsStep)}, () => 0.05 + rng() * 0.5);

    const plants = choosePlants({duration, fps, motion, cuts, rms, rmsStep, hasAudio, rand});

    assert.ok(Array.isArray(plants));
    assert.equal(plants.length, hasAudio ? 3 : 2, `seed ${seed}`);
    if (!hasAudio) silent++;

    assert.equal(plants.filter((p) => p.type === 'block').length, 1);
    const pic2 = plants.filter((p) => p.type === 'hold' || p.type === 'flash');
    assert.equal(pic2.length, 1);
    if (hasAudio) {
      const snd = plants.filter((p) => p.type === 'dropout' || p.type === 'buzz');
      assert.equal(snd.length, 1);
    }

    for (let i = 0; i < plants.length; i++) {
      const p = plants[i];
      const def = PLANTS[p.type];
      assert.equal(p.area, def.area);
      if (i > 0) assert.ok(p.from >= plants[i - 1].from);
      assert.ok(p.from >= 1.5, `seed ${seed} from ${p.from}`);
      assert.ok(p.to <= duration - 3 + 1e-9, `seed ${seed} to ${p.to} of ${duration}`);
      assert.ok(Math.abs(p.to - p.from - def.seconds) <= 1 / fps + 1e-9);
      assert.ok(Math.abs(p.from * fps - Math.round(p.from * fps)) < 1e-6);
      assert.ok(Math.abs(p.to * fps - Math.round(p.to * fps)) < 1e-6);
      if (i > 0) {
        assert.ok(p.from - plants[i - 1].to >= 2.5 - 1e-9, `seed ${seed} gap ${p.from - plants[i - 1].to}`);
      }

      if (p.type === 'block') {
        assert.ok(p.box.x >= 0.15 && p.box.x <= 0.55);
        assert.ok(p.box.y >= 0.15 && p.box.y <= 0.6);
        assert.equal(p.box.w, 0.3);
        assert.equal(p.box.h, 0.22);
        for (const c of cuts) assert.ok(c < p.from - 0.6 || c > p.to + 0.6, `seed ${seed} block cut`);
      }
      if (p.type === 'flash') {
        flashes++;
        assert.ok(p.source >= 0 && p.source <= duration);
        assert.ok(p.source <= p.from - 6 + 1e-6 || p.source >= p.to + 6 - 1e-6, `seed ${seed} source ${p.source}`);
        for (const c of cuts) assert.ok(c < p.from - 0.6 || c > p.to + 0.6, `seed ${seed} flash cut`);
      }
      if (p.type === 'hold') {
        holds++;
        const a = Math.max(0, Math.min(motion.length, Math.round(p.from * fps)));
        const b = Math.max(a, Math.min(motion.length, Math.round(p.to * fps)));
        const mean = meanOf(motion.slice(a, b));
        assert.ok(mean >= medianOf(motion) - 1e-12, `seed ${seed} hold mean ${mean}`);
      }
      if (p.type === 'dropout') {
        const a = Math.max(0, Math.floor(p.from / rmsStep));
        const b = Math.min(rms.length, Math.ceil(p.to / rmsStep));
        const mean = meanOf(rms.slice(a, b));
        assert.ok(mean >= medianOf(rms) - 1e-12, `seed ${seed} dropout mean ${mean}`);
      }
    }
  }
  assert.ok(holds > 20 && flashes > 20, `holds ${holds}, flashes ${flashes}`);
  assert.ok(silent > 20);
});

test('choosePlants throws a plain error for films under 14 s and allows 14 s', () => {
  const base = {fps: 30, motion: new Array(420).fill(1), cuts: [], rms: new Array(280).fill(0.2), rmsStep: 0.05, hasAudio: true, rand: () => 0.2};
  for (const duration of [0, 5, 13.9]) {
    assert.throws(() => choosePlants({...base, duration}), /14|short/i);
  }
  const plants = choosePlants({...base, duration: 14});
  assert.equal(plants.length, 3);
  for (const p of plants) {
    assert.ok(p.from >= 1.5);
    assert.ok(p.to <= 11 + 1e-9);
  }
});

test('choosePlants drops only the cut rule when cuts fill the film, keeping edges and spacing', () => {
  const duration = 16;
  const fps = 30;
  const cuts = [];
  for (let t = 0.2; t < duration; t += 0.2) cuts.push(t);
  const motion = new Array(duration * fps).fill(1);
  const rms = new Array(Math.ceil(duration / 0.05)).fill(0.2);
  for (let seed = 0; seed < 20; seed++) {
    const plants = choosePlants({
      duration, fps, motion, cuts, rms, rmsStep: 0.05, hasAudio: true, rand: seeded(seed + 1),
    });
    assert.ok(plants.some((p) => p.type === 'block'));
    for (let i = 1; i < plants.length; i++) {
      assert.ok(plants[i].from - plants[i - 1].to >= 2.5 - 1e-9);
    }
    for (const p of plants) {
      assert.ok(p.from >= 1.5);
      assert.ok(p.to <= duration - 3 + 1e-9);
    }
  }
});

test('choosePlants puts a hold where the picture moves and a dropout where the sound is loud', () => {
  const duration = 20;
  const fps = 30;
  const motion = [];
  for (let i = 0; i < duration * fps; i++) motion.push(i < 8 * fps ? 0 : 1);
  const rmsStep = 0.05;
  const rms = [];
  for (let i = 0; i < Math.ceil(duration / rmsStep); i++) rms.push(i * rmsStep < 10 ? 0.01 : 0.5);
  let sawHold = false;
  let sawDropout = false;
  for (let seed = 0; seed < 30; seed++) {
    const plants = choosePlants({
      duration, fps, motion, cuts: [], rms, rmsStep, hasAudio: true, rand: seeded(seed + 100),
    });
    const hold = plants.find((p) => p.type === 'hold');
    if (hold) {
      sawHold = true;
      const win = motion.slice(Math.round(hold.from * fps), Math.round(hold.to * fps));
      assert.ok(meanOf(win) >= medianOf(motion) - 1e-12);
      assert.ok(hold.from >= 8 - 0.7);
    }
    const dropout = plants.find((p) => p.type === 'dropout');
    if (dropout) {
      sawDropout = true;
      const a = Math.floor(dropout.from / rmsStep);
      const b = Math.ceil(dropout.to / rmsStep);
      assert.ok(meanOf(rms.slice(a, b)) >= medianOf(rms) - 1e-12);
      assert.ok(dropout.from >= 10 - 0.45);
    }
  }
  assert.ok(sawHold);
  assert.ok(sawDropout);
});

const labelDefs = (graph) => {
  const defs = [];
  for (const chain of graph.split(';')) {
    const m = chain.trim().match(/\[([A-Za-z0-9_]+)\]$/);
    if (m) defs.push(m[1]);
  }
  return defs;
};

test('plantGraph builds unique labels, counts inputs and keeps [v] and [a] as outputs', () => {
  const opts = {width: 1280, height: 720, fps: 30, duration: 30, hasAudio: true};
  const plants = [
    {type: 'block', area: 'picture', from: 2, to: 2.9, box: {x: 0.15, y: 0.15, w: 0.3, h: 0.22}},
    {type: 'hold', area: 'picture', from: 5, to: 5.7},
    {type: 'flash', area: 'picture', from: 8, to: 8.1, source: 16},
    {type: 'dropout', area: 'sound', from: 11, to: 11.45},
    {type: 'buzz', area: 'sound', from: 14, to: 14.25},
  ];
  const graph = plantGraph(plants, opts);
  assert.equal(graph.inputs, 3);
  assert.match(graph.filterComplex, /freezeframes=/);
  assert.match(graph.filterComplex, /drawbox=x=192:y=108:w=384:h=158:color=0x8a8a8a:t=fill:enable='between\(t,2,2\.9\)'/);
  assert.match(graph.filterComplex, /volume=0:enable='between\(t,11,11\.45\)'/);
  assert.match(graph.filterComplex, /0\.25\*sgn\(sin\(2\*PI\*220\*t\)\)\*between\(t,14,14\.25\)/);
  assert.match(graph.filterComplex, /setsar=1/);
  assert.match(graph.filterComplex, /fps=30/);
  assert.match(graph.filterComplex, /scale=1280:720/);
  assert.match(graph.filterComplex, /amix=inputs=2:normalize=0\[a\]$/);

  const defs = labelDefs(graph.filterComplex);
  assert.equal(new Set(defs).size, defs.length, `duplicate labels: ${defs.join(',')}`);
  assert.ok(defs.includes('v'));
  assert.ok(defs.includes('a'));
  assert.equal(defs.filter((d) => d === 'a').length, 1);
  assert.equal(defs.filter((d) => d === 'v').length, 1);
});

test('plantGraph still ends in [v] and [a] with no plants, and only [v] without sound', () => {
  const base = {width: 320, height: 180, fps: 24, duration: 16};
  const silent = plantGraph([], {...base, hasAudio: false});
  assert.equal(silent.inputs, 1);
  assert.match(silent.filterComplex, /\[v\]$/);
  assert.ok(!/\[a\]/.test(silent.filterComplex));
  assert.equal(new Set(labelDefs(silent.filterComplex)).size, labelDefs(silent.filterComplex).length);

  const sound = plantGraph([], {...base, hasAudio: true});
  assert.equal(sound.inputs, 1);
  assert.match(sound.filterComplex, /\[a\]$/);
  assert.ok(labelDefs(sound.filterComplex).includes('v'));
  const defs = labelDefs(sound.filterComplex);
  assert.equal(new Set(defs).size, defs.length);

  const onlyPicture = plantGraph([{type: 'hold', from: 3, to: 3.7}], {...base, hasAudio: false});
  assert.equal(onlyPicture.inputs, 2);
  assert.match(onlyPicture.filterComplex, /freezeframes=first=72:last=88:replace=72/);
  assert.match(onlyPicture.filterComplex, /\[v\]$/);

  const onlySound = plantGraph(
    [
      {type: 'dropout', from: 3, to: 3.45},
      {type: 'buzz', from: 6, to: 6.25},
    ],
    {...base, hasAudio: true},
  );
  assert.equal(onlySound.inputs, 1);
  assert.match(onlySound.filterComplex, /\[a\]$/);
});

test('matchPlants matches by accept list and slack, swallows several findings and keeps rest in order', () => {
  const plants = [
    {type: 'block', area: 'picture', from: 10, to: 10.9},
    {type: 'dropout', area: 'sound', from: 20, to: 20.45},
    {type: 'flash', area: 'picture', from: 30, to: 30.1},
  ];
  const findings = [
    {t: 9.5, kind: 'covered', id: 1},
    {t: 10.3, kind: 'broken', id: 2},
    {t: 15, kind: 'covered', id: 3},
    {t: 20.5, kind: 'sound-missing', id: 4},
    {t: 10, kind: 'sound-wrong', id: 5},
    {t: 30.1, kind: 'flash', id: 6},
  ];
  const m = matchPlants(plants, findings);
  assert.deepEqual(m.found.map((p) => p.type), ['block', 'dropout', 'flash']);
  assert.deepEqual(m.missed, []);
  assert.deepEqual(m.rest.map((f) => f.id), [3, 5]);

  const partial = matchPlants(plants, [findings[0], findings[3]]);
  assert.deepEqual(partial.found.map((p) => p.type), ['block', 'dropout']);
  assert.deepEqual(partial.missed.map((p) => p.type), ['flash']);
  assert.deepEqual(partial.rest, []);

  const tight = matchPlants(
    [{type: 'block', area: 'picture', from: 10, to: 10.9}],
    [{t: 9.5, kind: 'covered'}, {t: 11.5, kind: 'covered'}, {t: 10.2, kind: 'covered'}],
    {slack: 0.2},
  );
  assert.equal(tight.found.length, 1);
  assert.equal(tight.rest.length, 2);
});

test('picture findings never match sound plants and sound findings never match picture plants', () => {
  const picture = {type: 'block', area: 'picture', from: 5, to: 5.9};
  const sound = {type: 'dropout', area: 'sound', from: 5, to: 5.45};
  for (const kind of PLANTS.dropout.accept) {
    const m = matchPlants([picture], [{t: 5, kind}]);
    assert.equal(m.found.length, 0, `sound finding ${kind} matched a picture plant`);
  }
  for (const kind of PLANTS.buzz.accept) {
    const m = matchPlants([picture], [{t: 5, kind}]);
    assert.equal(m.found.length, 0, `buzz finding ${kind} matched a picture plant`);
  }
  for (const kind of PLANTS.block.accept) {
    const m = matchPlants([sound], [{t: 5, kind}]);
    assert.equal(m.found.length, 0, `picture finding ${kind} matched a sound plant`);
  }
  for (const kind of PLANTS.hold.accept) {
    const m = matchPlants([sound], [{t: 5, kind}]);
    assert.equal(m.found.length, 0, `hold finding ${kind} matched a sound plant`);
  }
});

test('trusted requires the sense and at least half of the plants in that area', () => {
  const p1 = {type: 'block', area: 'picture', from: 1, to: 2};
  const p2 = {type: 'flash', area: 'picture', from: 4, to: 4.1};
  const s1 = {type: 'dropout', area: 'sound', from: 7, to: 7.45};
  const s2 = {type: 'buzz', area: 'sound', from: 9, to: 9.25};

  const halfPic = trusted({found: [p1], missed: [p2]}, {saw: true, heard: false});
  assert.deepEqual(halfPic, {picture: true, sound: false, missed: ['flash']});

  const nonePic = trusted({found: [], missed: [p1, p2]}, {saw: true, heard: true});
  assert.equal(nonePic.picture, false);
  assert.equal(nonePic.sound, true);
  assert.deepEqual(nonePic.missed, ['block', 'flash']);

  const blind = trusted({found: [p1, p2], missed: []}, {saw: false, heard: false});
  assert.equal(blind.picture, false);
  assert.equal(blind.sound, false);

  const deafWithSound = trusted({found: [p1, p2, s1], missed: [s2]}, {saw: true, heard: false});
  assert.equal(deafWithSound.picture, true);
  assert.equal(deafWithSound.sound, false);
  assert.deepEqual(deafWithSound.missed, ['buzz']);

  const heardHalfSound = trusted({found: [p1, s1], missed: [p2, s2]}, {saw: false, heard: true});
  assert.equal(heardHalfSound.picture, false);
  assert.equal(heardHalfSound.sound, true);

  const soundMissed = trusted({found: [p1, p2], missed: [s1]}, {saw: true, heard: true});
  assert.equal(soundMissed.picture, true);
  assert.equal(soundMissed.sound, false);

  const noSoundPlants = trusted({found: [p1, p2], missed: []}, {saw: true, heard: true});
  assert.equal(noSoundPlants.sound, true);
  const noSoundPlantsDeaf = trusted({found: [p1], missed: [p2]}, {saw: true, heard: false});
  assert.equal(noSoundPlantsDeaf.sound, false);
});
