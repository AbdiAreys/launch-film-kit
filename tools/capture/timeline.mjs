// Parses a capture script and turns its steps into an exact frame timeline: cursor position and pressed state on
// every frame, clicks, key times, scroll moves and per-frame actions for the browser. Pure functions, no browser here.
import {checkUrl} from './page.mjs';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const round2 = (n) => Math.round(n * 100) / 100;

/** Smooth acceleration and arrival for pointer moves. */
export const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const safeName = (raw) =>
  String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '') || 'capture';

const ACTION_KEYS = ['wait', 'move', 'click', 'type', 'key', 'scroll', 'waitFor'];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isPositive = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;
const isSelector = (v) => typeof v === 'string' && v.trim().length > 0;

/** Checks and fills defaults for a script object or its JSON text. */
export const parseScript = (input) => {
  let raw = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input);
    } catch (e) {
      throw new Error(`The script is not valid JSON: ${String(e.message).split('\n')[0]}`);
    }
  }
  if (!isObject(raw)) throw new Error('A capture script must be a JSON object with url and steps.');
  const url = checkUrl(raw.url);
  const size = raw.size ?? [1600, 900];
  if (!Array.isArray(size) || size.length !== 2 || !isPositive(size[0]) || !isPositive(size[1])) {
    throw new Error('size must be two positive numbers, for example [1600, 900].');
  }
  const scale = raw.scale ?? 2.4;
  if (!isPositive(scale)) throw new Error('scale must be a positive number, for example 2.4.');
  const fps = raw.fps ?? 60;
  if (!isPositive(fps) || !Number.isInteger(fps) || fps > 240) throw new Error('fps must be a whole number from 1 to 240.');
  const name = safeName(raw.name ?? 'capture');
  const stepsIn = raw.steps ?? [];
  if (!Array.isArray(stepsIn)) throw new Error('steps must be an array of steps.');
  const steps = stepsIn.map((step, index) => {
    const where = `Step ${index + 1}`;
    if (!isObject(step)) throw new Error(`${where} must be an object like {"wait": 0.4}.`);
    const actions = ACTION_KEYS.filter((key) => key in step);
    if (actions.length !== 1) throw new Error(`${where} needs exactly one of: ${ACTION_KEYS.join(', ')}.`);
    const action = actions[0];
    for (const key of Object.keys(step)) {
      if (key === action) continue;
      if ((action === 'move' || action === 'scroll') && key === 'over') continue;
      if (action === 'type' && key === 'cps') continue;
      if (action === 'click' && key === 'over') throw new Error(`${where}: click does not take over; use a move step before it.`);
      throw new Error(`${where} has an unknown key "${key}".`);
    }
    if (action === 'wait') {
      const s = step.wait;
      if (typeof s !== 'number' || !Number.isFinite(s) || s < 0) throw new Error(`${where}: wait must be a number of seconds, 0 or more.`);
      return {wait: s};
    }
    if (action === 'move' || action === 'click') {
      if (!isSelector(step[action])) throw new Error(`${where}: ${action} must be a CSS selector.`);
      if (action === 'click') return {click: step.click};
      const over = step.over ?? 0.4;
      if (!isPositive(over)) throw new Error(`${where}: over must be a positive number of seconds.`);
      return {move: step.move, over};
    }
    if (action === 'type') {
      if (typeof step.type !== 'string' || !step.type.length) throw new Error(`${where}: type needs the text to type.`);
      const cps = step.cps ?? 14;
      if (!isPositive(cps)) throw new Error(`${where}: cps must be a positive number of characters a second.`);
      return {type: step.type, cps};
    }
    if (action === 'key') {
      if (typeof step.key !== 'string' || !step.key.trim()) throw new Error(`${where}: key must name a key, for example Enter.`);
      return {key: step.key};
    }
    if (action === 'scroll') {
      if (typeof step.scroll !== 'number' || !Number.isFinite(step.scroll)) throw new Error(`${where}: scroll must be a number of pixels.`);
      const over = step.over ?? 0.5;
      if (!isPositive(over)) throw new Error(`${where}: over must be a positive number of seconds.`);
      return {scroll: step.scroll, over};
    }
    if (!isSelector(step.waitFor)) throw new Error(`${where}: waitFor must be a CSS selector.`);
    return {waitFor: step.waitFor};
  });
  return {url, size: [size[0], size[1]], scale, fps, name, steps};
};

/**
 * Steps to frames. `targets` maps each selector used by move or click to its centre in CSS pixels:
 * `{"#q": {x: 420, y: 310}}`. Each frame of `cursor` is {x, y, pressed}; `events` has clicks, keys and scrolls.
 */
export const buildTimeline = (input, targets = {}) => {
  const script = input?.steps && input?.fps ? input : parseScript(input);
  const {fps, size: [width, height]} = script;
  const actions = new Map();
  let frame = 0;
  let maxActionFrame = -1;
  let maxAnyFrame = -1;
  const pushAction = (at, action, recorded = true) => {
    const list = actions.get(at) ?? [];
    list.push(action);
    actions.set(at, list);
    maxAnyFrame = Math.max(maxAnyFrame, at);
    if (recorded) maxActionFrame = Math.max(maxActionFrame, at);
  };
  const resolve = (selector, what) => {
    const t = targets[selector];
    if (!t || !Number.isFinite(t.x) || !Number.isFinite(t.y)) {
      throw new Error(`${what} needs an element for "${selector}", but none was found on the page.`);
    }
    return {x: round2(t.x), y: round2(t.y)};
  };
  const start = {x: width / 2, y: height / 2};
  let pos = {...start};
  const segments = [];
  const events = [];
  const pressed = new Set();
  for (const step of script.steps) {
    if ('wait' in step) {
      frame += Math.round(step.wait * fps);
    } else if ('move' in step) {
      const target = resolve(step.move, 'move');
      const d = Math.max(1, Math.round(step.over * fps));
      const from = {...pos};
      segments.push({start: frame, end: frame + d, from, to: target, eased: true});
      for (let k = 1; k <= d; k++) {
        const t = easeInOut(k / d);
        pushAction(frame + k, {type: 'move', x: round2(from.x + (target.x - from.x) * t), y: round2(from.y + (target.y - from.y) * t)});
      }
      frame += d;
      pos = target;
    } else if ('click' in step) {
      const target = resolve(step.click, 'click');
      segments.push({start: frame, end: frame, from: target, to: target, eased: false});
      pos = target;
      pressed.add(frame);
      pushAction(frame, {type: 'click', x: target.x, y: target.y, selector: step.click});
      events.push({frame, type: 'click', x: target.x, y: target.y, selector: step.click});
    } else if ('type' in step) {
      const startFrame = frame;
      for (let i = 0; i < step.type.length; i++) {
        const at = startFrame + Math.floor((i / step.cps) * fps + 1e-6);
        const char = step.type[i];
        pushAction(at, {type: 'type', char, index: i});
        events.push({frame: at, type: 'key', key: char, char});
      }
      frame = startFrame + Math.ceil((step.type.length / step.cps) * fps);
    } else if ('key' in step) {
      pushAction(frame, {type: 'key', key: step.key});
      events.push({frame, type: 'key', key: step.key});
    } else if ('scroll' in step) {
      const startFrame = frame;
      const d = Math.max(1, Math.round(step.over * fps));
      let done = 0;
      for (let k = 1; k <= d; k++) {
        const target = Math.round(step.scroll * (k / d));
        const delta = target - done;
        done = target;
        if (delta !== 0) pushAction(startFrame + k, {type: 'scroll', x: pos.x, y: pos.y, deltaY: delta});
      }
      events.push({frame: startFrame, type: 'scroll', deltaY: step.scroll, duration: d});
      frame = startFrame + d;
    } else if ('waitFor' in step) {
      pushAction(frame, {type: 'waitFor', selector: step.waitFor}, false);
    }
  }
  const frames = Math.max(frame, maxActionFrame + 1, 1);
  const cursor = Array.from({length: frames}, (_, at) => {
    let p = {...start};
    for (const seg of segments) {
      if (at < seg.start) break;
      if (at >= seg.end) {
        p = {...seg.to};
      } else {
        const t = seg.eased ? easeInOut((at - seg.start) / (seg.end - seg.start)) : (at - seg.start) / (seg.end - seg.start);
        p = {x: seg.from.x + (seg.to.x - seg.from.x) * t, y: seg.from.y + (seg.to.y - seg.from.y) * t};
      }
    }
    return {x: round2(p.x), y: round2(p.y), pressed: pressed.has(at)};
  });
  const actionList = Array.from({length: Math.max(frames, maxAnyFrame + 1)}, (_, at) => actions.get(at) ?? []);
  events.sort((a, b) => a.frame - b.frame);
  return {
    name: script.name,
    fps,
    width,
    height,
    scale: script.scale,
    frames,
    duration: frames / fps,
    cursor,
    events,
    actions: actionList,
  };
};

/** The JSON written beside a clip: everything below the tool's private per-frame action list. */
export const timelineJson = (timeline) => ({
  name: timeline.name,
  fps: timeline.fps,
  width: timeline.width,
  height: timeline.height,
  scale: timeline.scale,
  frames: timeline.frames,
  duration: timeline.duration,
  cursor: timeline.cursor,
  events: timeline.events,
});

/** Interpolates a cursor array at a possibly fractional frame. */
export const cursorAtFrame = (cursor, frame) => {
  if (!Array.isArray(cursor) || !cursor.length) return {x: 0, y: 0, pressed: false};
  const f = Math.max(0, Math.min(cursor.length - 1, frame));
  const i = Math.floor(f);
  const t = f - i;
  const a = cursor[i];
  const b = cursor[Math.min(cursor.length - 1, i + 1)];
  const near = t < 0.5 ? a : b;
  return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, pressed: near.pressed};
};
