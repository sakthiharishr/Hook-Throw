import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const id of ['cv', 'bStart', 'bRestart', 'bPause', 'bLevels', 'bSkip', 'bMute']) {
  assert.ok(html.includes(`id="${id}"`), `index.html missing #${id}`);
}

const code = fs.readFileSync(new URL('../script.js', import.meta.url), 'utf8');

const storage = new Map();
const noop = () => {};
const grad = () => ({ addColorStop: noop });
const fakeCtx = {
  createLinearGradient: grad,
  createRadialGradient: grad,
  fillRect: noop,
  strokeRect: noop,
  beginPath: noop,
  closePath: noop,
  moveTo: noop,
  lineTo: noop,
  arc: noop,
  arcTo: noop,
  ellipse: noop,
  quadraticCurveTo: noop,
  fill: noop,
  stroke: noop,
  clip: noop,
  save: noop,
  restore: noop,
  translate: noop,
  rotate: noop,
  scale: noop,
  setLineDash: noop,
  fillText: noop,
  measureText: (s) => ({ width: String(s).length * 10 }),
  fillStyle: '',
  strokeStyle: '',
  font: '',
  textAlign: '',
  lineWidth: 1,
  globalAlpha: 1,
  shadowColor: '',
  shadowBlur: 0,
};

const elements = new Map();
const makeEl = (id) => {
  const el = {
    id,
    disabled: false,
    textContent: '',
    attrs: {},
    dataset: {},
    style: {},
    onclick: null,
    focus: noop,
    setPointerCapture: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
    getContext: () => fakeCtx,
    addEventListener: noop,
    setAttribute: (k, v) => { el.attrs[k] = String(v); },
    getAttribute: (k) => el.attrs[k],
  };
  elements.set(id, el);
  return el;
};

const listeners = new Map();
const sandbox = {
  Math,
  JSON,
  Array,
  Object,
  String,
  Number,
  Boolean,
  performance: { now: () => 0 },
  requestAnimationFrame: noop,
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
  },
  document: {
    getElementById: (id) => elements.get(id) || makeEl(id),
    querySelectorAll: () => [],
  },
  window: {
    matchMedia: () => ({ matches: false }),
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    AudioContext: null,
    webkitAudioContext: null,
  },
};

// Expose internal state/functions for verification without modifying game behavior
const instrumented = code.replace(/\}\s*$/, '\nthis.__test = { LEVELS, STORY, ENDING, startLevel, loadLevel, update, render, grab, release, target, win, fall, toggleMute, jumpPress, storyNext, storyDone, getState: () => ({ S, lvl, G, paused, muted, prog }) };\n}');
vm.createContext(sandbox);
vm.runInContext(instrumented, sandbox);

const t = sandbox.__test;
assert.equal(t.LEVELS.length, 5, 'Expected 5 chapters');
assert.equal(t.STORY.length, 5, 'Expected 5 chapter stories');
assert.ok(t.ENDING.length > 0, 'Expected epilogue lines');

// Render menu
t.render();
assert.equal(t.getState().S, 'MENU');
assert.equal(elements.get('bSkip').disabled, true);
assert.equal(elements.get('bPause').disabled, true);

// Test each chapter loads, renders, and has 5 sparks
for (let i = 0; i < 5; i++) {
  t.startLevel(i, true);
  assert.equal(t.getState().S, 'STORY');
  t.render();
  t.storyDone();
  assert.equal(t.getState().S, 'PLAY');
  const { G } = t.getState();
  assert.equal(G.spark.length, 5, `Chapter ${i + 1} should have 5 sparks`);
  assert.ok(G.ring.length >= 1, `Chapter ${i + 1} should have at least 1 ring`);
  t.update(1 / 60);
  t.render();
}

// Test jump, grapple, spark, flag, and win on Chapter 1
t.startLevel(0, false);
t.update(1 / 60); // settle onto starting platform
let st = t.getState();
assert.equal(st.G.p.onGround, true, 'Pip should stand on starting platform');
t.jumpPress();
t.update(1 / 60);
assert.ok(t.getState().G.p.vy < 0, 'Jump should apply upward velocity');

// Move near ring and grab
st = t.getState();
st.G.p.x = 500;
st.G.p.y = 450;
t.grab(true);
assert.ok(t.getState().G.p.rope !== null, 'Pip should attach to Chapter 1 ring');

// Blur should release grapple and pause
for (const fn of listeners.get('blur') || []) fn();
assert.equal(t.getState().G.p.rope, null, 'Blur must release grapple');
assert.equal(t.getState().paused, true, 'Blur must pause during gameplay');

// Mute toggle persistence
assert.equal(t.getState().muted, false);
t.toggleMute();
assert.equal(t.getState().muted, true);
assert.equal(storage.get('ht-muted'), '1');

// Win state & best time
t.startLevel(0, false);
t.update(5);
t.win();
st = t.getState();
assert.equal(st.S, 'RESULT');
assert.equal(st.prog.stars[0], 2, 'Door + under par with 0 sparks = 2 stars');
assert.ok(st.prog.time[0] > 0, 'Best time should be recorded');

console.log('All automated game verification checks passed!');
