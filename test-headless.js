/* Last Call — headless smoke + behavior tests.
   Loads the game's <script> from index.html into a Node vm with DOM/canvas
   stubs and drives real frames through the captured rAF callback.
   Run: node test-headless.js   (exit code 0 = all checks passed) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const src = blocks.sort((a, b) => b.length - a.length)[0];
if (!src || src.length < 10000) { console.error('FAIL: game script not found'); process.exit(1); }

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('FAIL  ' + name); }
}

function gradStub() { return { addColorStop() {} }; }
function ctxStub() {
  return new Proxy({}, {
    get(t, k) {
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return gradStub;
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'canvas') return null;
      if (typeof k === 'string' && !(k in t)) t[k] = function () {};
      return t[k];
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function elStub() {
  return {
    style: {}, textContent: '', value: '', disabled: false,
    setAttribute() {}, appendChild() {}, addEventListener() {},
    getContext: () => ctxStub(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 })
  };
}

function loadGame(opts) {
  opts = opts || {};
  const winListeners = {}, docListeners = {}, canvasListeners = {};
  const store = {};
  const canvas = elStub();
  canvas.addEventListener = (type, fn) => { (canvasListeners[type] = canvasListeners[type] || []).push(fn); };
  const wrap = elStub();
  let rafCb = null;
  const sandbox = {
    console, Math, JSON, Date, Blob,
    setInterval, clearInterval, setTimeout, clearTimeout,
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    navigator: {},
    document: {
      hidden: false,
      getElementById: id => (id === 'game' ? canvas : (id === 'wrap' ? wrap : null)),
      createElement: () => elStub(),
      addEventListener: (type, fn) => { (docListeners[type] = docListeners[type] || []).push(fn); },
      body: elStub()
    },
    requestAnimationFrame: cb => { rafCb = cb; },
    addEventListener: (type, fn) => { (winListeners[type] = winListeners[type] || []).push(fn); }
    // AudioContext deliberately absent: AU must degrade silently.
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  if (opts.pointerEvent !== false) sandbox.PointerEvent = function () {};
  sandbox.module = { exports: {} };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'last-call-script.js' });
  return {
    api: sandbox.module.exports,
    winListeners, docListeners, canvasListeners,
    _ts: 0,
    frames(n, stepMs) {
      for (let i = 0; i < n; i++) {
        const cb = rafCb; rafCb = null;
        if (!cb) throw new Error('rAF chain broke at frame ' + i);
        this._ts += (stepMs || 16.7);
        cb(this._ts);
      }
    },
    key(code) { (winListeners.keydown || []).forEach(fn => fn({ code, preventDefault() {}, target: null })); }
  };
}

/* ---------------- instance 1: main behavior ---------------- */
console.log('— main instance (Pointer Events available) —');
const G = loadGame();
const A = G.api;
check('exports present', !!A && typeof A.startShift === 'function');
check('menu roster has 14 drinks', A.DRINKS.length === 14);
check('every recipe ingredient exists on the shelf data',
  A.DRINKS.every(d => d.recipe.every(k => !!A.ING[k])));
check('every drink has a name, price and color',
  A.DRINKS.every(d => d.name && d.price > 0 && d.color));
check('late drinks are time-gated, openers are not',
  A.DRINKS.some(d => d.at >= 100) && A.DRINKS.filter(d => !d.at).length >= 6);

G.frames(30); // menu frames
check('boots to menu', A.state().state === 'menu');
A.startShift();
check('shift starts', A.state().state === 'playing');
G.frames(120); // ~2s: first customer spawns at 0.4s
let st = A.state();
check('a customer arrives', st.customers.length >= 1);
check('customer has a name', !!st.customers[0].name);
check('an active customer is selected', st.activeId !== null);

/* serve a full drink in recipe order */
const cust = st.customers.find(c => c.id === st.activeId);
cust.drink.recipe.forEach(k => A.tapIngredient(k));
st = A.state();
check('serving the full recipe serves the drink', st.served === 1 && st.tips >= cust.drink.price);
check('flair window opens after a serve', !!st.flair);
A.resolveFlair();
check('flair resolves and clears', A.state().flair === null);

/* spill path: wrong bottle resets the build and stings */
if (!A.state().customers.length) A.spawnCustomer();
st = A.state();
const active = st.customers.find(c => c.id === st.activeId);
const wrong = Object.keys(A.ING).find(k => k !== active.drink.recipe[0]);
A.tapIngredient(wrong);
check('wrong bottle spills (build reset)', A.state().build.length === 0);

/* pause: timers must freeze solid */
if (!A.state().customers.length) A.spawnCustomer();
G.frames(10);
const before = A.state();
A.setPaused(true);
check('pause engages', A.state().paused === true);
G.frames(180); // 3 simulated seconds while paused — draw path runs too
const during = A.state();
check('patience is frozen while paused',
  during.customers.length === before.customers.length &&
  during.customers.every((c, i) => Math.abs(c.patience - before.customers[i].patience) < 1e-9));
check('shift clock is frozen while paused', Math.abs(during.elapsed - before.elapsed) < 1e-9);
A.setPaused(false);
check('resume releases the pause', A.state().paused === false);
G.frames(30);
check('patience drains again after resume',
  A.state().customers.length === 0 ||
  A.state().customers.some((c, i) => !before.customers[i] || c.patience < before.customers[i].patience) ||
  A.state().elapsed > before.elapsed);

/* keyboard pause: P toggles, Esc toggles back */
G.key('KeyP');
check('P key pauses', A.state().paused === true);
G.key('Escape');
check('Esc key resumes', A.state().paused === false);

/* long clean run: 600 frames of live play with random taps */
A.startShift();
let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 600; i++) {
  G.frames(1);
  if (i % 7 === 0) {
    const s2 = A.state();
    const c2 = s2.customers.find(c => c.id === s2.activeId);
    if (c2 && rnd() < 0.8) A.tapIngredient(c2.drink.recipe[s2.build.length] || c2.drink.recipe[0]);
    if (s2.flair && rnd() < 0.5) A.resolveFlair();
  }
}
check('600 frames of live play run clean', true);
check('random-play shift scored serves', A.state().served > 0);

/* ---------------- instance 2: touch fallback ---------------- */
console.log('— touch instance (no Pointer Events) —');
const T = loadGame({ pointerEvent: false });
check('touch fallback installs touchend', (T.canvasListeners.touchend || []).length >= 1);
check('touch scroll guard installs touchmove', (T.canvasListeners.touchmove || []).length >= 1);
T.frames(5); // let the menu render (buttons get their rects)
const endEv = {
  changedTouches: [{ clientX: 480, clientY: 363 }], // START SHIFT button center
  preventDefault() {}
};
T.canvasListeners.touchend.forEach(fn => fn(endEv));
check('a touch tap starts the shift', T.api.state().state === 'playing');
T.frames(90);
check('touch-started shift runs and spawns', T.api.state().customers.length >= 1);

/* ---------------- instance 3: shift timer + last call wrap-up ---------------- */
console.log('— timer instance —');
const L = loadGame();
const LA = L.api;
LA.startShift();
check('shift opens with the full 3 minutes on the clock',
  LA.state().SHIFT_LEN === 180 && Math.abs(LA.state().shiftLeft - 180) < 0.01);
check('not last call at the open', LA.state().lastCall === false);

function serveActive(LA) {
  const s = LA.state();
  const c = s.customers.find(x => x.id === s.activeId);
  if (c) c.drink.recipe.forEach(k => LA.tapIngredient(k));
  if (LA.state().flair) LA.resolveFlair();
}
/* perfect play in half-second steps, all the way to the clock */
let sawLastCall = false, steps = 0;
while (LA.state().state === 'playing' && steps < 500) {
  LA.update(0.5);
  serveActive(LA);
  if (LA.state().lastCall) sawLastCall = true;
  steps++;
}
check('last call arrives when the clock runs out', sawLastCall);
check('perfect play keeps all three hearts to the end', LA.state().hearts === 3);
check('the shift ends once the rail is finished', LA.state().state === 'over');
check('ending is a close, not a walk-out', LA.state().endReason === 'close');
check('the final tally kept the serves', LA.state().served > 0);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
