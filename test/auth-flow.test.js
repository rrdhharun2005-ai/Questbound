/*
 * End-to-end checks for the Codex authentication and session flows.
 *
 * The app ships as a single index.html, so there is nothing to import. This
 * test pulls the real inline <script> out of index.html and runs it inside a
 * stubbed DOM, then drives the actual submitLogin / finishNoviceInitiation /
 * restoreSession functions against a real backend started on a throwaway
 * port and database.
 *
 * It exists because the login screen used to be decorative: a wrong password,
 * a taken email or an unreachable server all still dropped you into the app,
 * and every API failure was swallowed into a console warning.
 *
 *   npm test        (from the repository root)
 */
const { spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const BACKEND = path.join(ROOT, 'codex-backend');
const PORT = Number(process.env.TEST_PORT || 4100);
const ORIGIN = `http://localhost:${PORT}`;

/* ---------------------------------------------------------------- DOM stub */

const elements = new Map();

function makeStyle() {
  const props = {};
  const api = {
    getPropertyValue: (k) => props[k] ?? '',
    setProperty: (k, v) => { props[k] = String(v); },
    removeProperty: (k) => { delete props[k]; },
  };
  return new Proxy(props, {
    get: (t, k) => (k in api ? api[k] : (t[k] ?? '')),
    set: (t, k, v) => (t[k] = v, true),
    has: () => true,
  });
}

// Every canvas/WebGL method returns this, so chains such as
// createLinearGradient(...).addColorStop(...) survive the stub.
const universal = new Proxy(function () {}, {
  get: (t, k) => (k === 'then' ? undefined : universal),
  set: () => true,
  apply: () => universal,
  construct: () => universal,
  has: () => true,
});

const ctx2d = new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : k === 'canvas' ? makeEl('canvas') : universal),
  set: (t, k, v) => (t[k] = v, true),
});

function makeEl(id) {
  return {
    id, value: '', textContent: '', innerHTML: '', hidden: false, disabled: false,
    className: '', style: makeStyle(),
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    options: [], selectedIndex: 0, checked: false, files: [],
    width: 800, height: 600, offsetWidth: 800, offsetHeight: 600, dataset: {},
    clientWidth: 800, clientHeight: 600,
    children: [], childNodes: [],
    // The 3D castle engine measures canvas.parentElement.clientWidth.
    parentNode: { clientWidth: 800, clientHeight: 600, appendChild() {} },
    parentElement: { clientWidth: 800, clientHeight: 600, appendChild() {} },
    appendChild() {}, append() {}, remove() {}, insertBefore() {},
    addEventListener() {}, setAttribute() {}, removeAttribute() {},
    getAttribute: () => null, querySelector: () => null, querySelectorAll: () => [],
    getContext: () => ctx2d,
    getBoundingClientRect: () => ({ width: 800, height: 600, top: 0, left: 0 }),
    focus() {}, blur() {}, click() {}, cloneNode() { return makeEl(id); },
  };
}

const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, makeEl(id));
    return elements.get(id);
  },
  createElement: (tag) => makeEl(tag),
  createElementNS: (ns, tag) => makeEl(tag),
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {},
  body: makeEl('body'),
  documentElement: makeEl('html'),
  head: makeEl('head'),
};

const THREE = new Proxy(function () {}, {
  get: () => THREE,
  apply: () => THREE,
  construct: () => new Proxy({}, { get: () => THREE, set: () => true }),
});

const storage = new Map();
const localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
  clear: () => storage.clear(),
};

// The app asks for '/api/...'; point that at the test server, and let a test
// simulate the backend being unreachable.
let networkDown = false;
async function stubFetch(url, options) {
  if (networkDown) throw new TypeError('Failed to fetch');
  return globalThis.fetch(url.startsWith('http') ? url : ORIGIN + url, options);
}

function buildSandbox() {
  const silentAudio = function () {
    return new Proxy({}, { get: () => () => new Proxy({}, { get: () => () => {} }) });
  };
  const sandbox = {
    document, THREE, localStorage, fetch: stubFetch, console,
    navigator: { userAgent: 'codex-test' },
    clearTimeout, clearInterval,
    // The atmosphere, petal and 3D castle engines schedule work the auth
    // checks do not need. Neutering the timers inside the sandbox keeps a
    // stray animation frame from crashing the run after the checks are done.
    setTimeout: () => 0,
    setInterval: () => 0,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    getComputedStyle: () => makeStyle(),
    ResizeObserver: function () { return { observe() {}, unobserve() {}, disconnect() {} }; },
    IntersectionObserver: function () { return { observe() {}, unobserve() {}, disconnect() {} }; },
    MutationObserver: function () { return { observe() {}, disconnect() {} }; },
    Image: function () { return makeEl('img'); },
    Audio: function () { return makeEl('audio'); },
    AudioContext: silentAudio,
    alert() {}, confirm: () => true, prompt: () => null,
    performance, Math, Date, JSON, URL,
  };
  sandbox.window = {
    location: {
      protocol: 'http:', origin: ORIGIN, href: `${ORIGIN}/`,
      reload() { sandbox.__reloaded = true; },
    },
    addEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800,
    localStorage, requestAnimationFrame: () => 0, AudioContext: silentAudio,
  };
  sandbox.location = sandbox.window.location;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  return sandbox;
}

/* ------------------------------------------------------------ test server */

function startServer() {
  const dbPath = path.join(os.tmpdir(), `codex-test-${crypto.randomUUID()}.db`);
  const child = spawn(process.execPath, [path.join('src', 'index.js')], {
    cwd: BACKEND,
    env: {
      ...process.env,
      PORT: String(PORT),
      DB_PATH: dbPath,
      JWT_SECRET: crypto.randomBytes(32).toString('hex'),
      NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  return { child, dbPath, getLog: () => log };
}

async function waitForHealth(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${ORIGIN}/api/health`);
      if (res.ok) return true;
    } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 200));
  }
  return false;
}

function cleanup(server) {
  try { server.child.kill(); } catch {}
  // better-sqlite3 in WAL mode leaves -wal and -shm beside the database.
  ['', '-wal', '-shm'].forEach(suffix => {
    try { fs.rmSync(server.dbPath + suffix, { force: true }); } catch {}
  });
}

/* ------------------------------------------------------------------ checks */

const results = [];
function check(name, pass, detail = '') {
  results.push({ name, pass });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? `  -> ${detail}` : ''}`);
}

async function main() {
  const server = startServer();
  try {
    if (!await waitForHealth()) {
      console.error('Backend never became healthy on ' + ORIGIN + '\n' + server.getLog());
      process.exitCode = 1;
      return;
    }

    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
    if (!script.trim()) throw new Error('No inline <script> found in index.html');

    const sandbox = buildSandbox();
    const ctx = vm.createContext(sandbox);
    vm.runInContext(script, ctx, { filename: 'index.html:inline' });

    // Record every view the app navigated to, not just the last one: a failed
    // login that reaches the dashboard and then bounces back to the login
    // screen is still a failed login that got in. showView is a function
    // declaration, so it is a context global and can be replaced here.
    ctx.__visited = [];
    ctx.showView = (v) => { ctx.__view = v; ctx.__visited.push(v); };

    const token = () => localStorage.getItem('codex_token');
    const loginError = () => document.getElementById('login-error').textContent;
    const signupError = () => document.getElementById('signup-error').textContent;
    const view = () => ctx.__view;
    const resetNav = () => { ctx.__view = null; ctx.__visited = []; };
    const reachedApp = () => ctx.__visited.includes('dashboard');

    const setLogin = (email, password) => {
      ['li-email', 'li-email-2'].forEach(id => { document.getElementById(id).value = email; });
      ['li-pass', 'li-pass-2'].forEach(id => { document.getElementById(id).value = password; });
    };

    const EMAIL = `test_${Date.now()}@codex.local`;
    const PASSWORD = 'testpassword123';

    console.log('\nSession restore');
    localStorage.clear();
    check('no stored token means no session', (await ctx.restoreSession()) === false);

    console.log('\nLogging in with bad credentials');
    setLogin(EMAIL, 'wrong-password');
    resetNav();
    await ctx.submitLogin();
    check('stores no token', token() === null, `token=${token()}`);
    check('never reaches the app', !reachedApp(), `visited=${ctx.__visited.join(',') || 'nothing'}`);
    check('shows an inline error', loginError().length > 0, loginError());

    setLogin('', '');
    await ctx.submitLogin();
    check('an empty form is rejected before any request', token() === null && /enter your email/i.test(loginError()), loginError());

    console.log('\nRegistering');
    document.getElementById('su-name').value = 'Test User';
    document.getElementById('su-email').value = EMAIL;
    document.getElementById('su-pass').value = PASSWORD;
    resetNav();
    await ctx.finishNoviceInitiation();
    check('stores a token', typeof token() === 'string' && token().length > 20);
    check('enters the dashboard', reachedApp(), `visited=${ctx.__visited.join(',') || 'nothing'}`);

    const tokenBefore = token();
    resetNav();
    await ctx.finishNoviceInitiation();
    check('a taken email reports the conflict', /already exists/i.test(signupError()), signupError());
    check('a taken email never reaches the app', !reachedApp(), `visited=${ctx.__visited.join(',') || 'nothing'}`);
    check('a taken email keeps the existing session', token() === tokenBefore);

    document.getElementById('su-pass').value = 'abc';
    await ctx.finishNoviceInitiation();
    check('a short password is rejected', /at least 6/i.test(signupError()), signupError());

    console.log('\nLogging in with good credentials');
    localStorage.clear();
    setLogin(EMAIL, PASSWORD);
    resetNav();
    await ctx.submitLogin();
    check('stores a token', typeof token() === 'string' && token().length > 20);
    check('enters the dashboard', reachedApp(), `visited=${ctx.__visited.join(',') || 'nothing'}`);
    check('clears the error box', loginError() === '', `error="${loginError()}"`);
    check('shows the name the server returned', document.getElementById('tb-name').textContent === 'Test User',
      `topbar=${document.getElementById('tb-name').textContent}`);

    console.log('\nSession restore after a reload');
    resetNav();
    check('a valid token restores the session', (await ctx.restoreSession()) === true);
    check('lands on the dashboard', reachedApp(), `visited=${ctx.__visited.join(',') || 'nothing'}`);

    localStorage.setItem('codex_token', 'not.a.real.jwt');
    check('a bad token does not restore', (await ctx.restoreSession()) === false);
    check('a bad token is cleared', token() === null, `token=${token()}`);

    console.log('\nBackend unreachable');
    localStorage.clear();
    networkDown = true;
    document.getElementById('offline-banner').hidden = true;
    check('apiFetch yields null', (await ctx.apiFetch('/dashboard')) === null);
    check('the offline banner is shown', document.getElementById('offline-banner').hidden === false);
    setLogin(EMAIL, PASSWORD);
    resetNav();
    await ctx.submitLogin();
    check('login cannot succeed', !reachedApp() && token() === null, `visited=${ctx.__visited.join(',') || 'nothing'}`);
    check('login explains why', /cannot reach|offline/i.test(loginError()), loginError());
    networkDown = false;

    console.log('\nSigning out');
    localStorage.setItem('codex_token', 'something');
    ctx.logout();
    check('clears the token', token() === null);
    check('reloads the page', sandbox.__reloaded === true);

    const failed = results.filter(r => !r.pass);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
    if (failed.length) process.exitCode = 1;
  } finally {
    cleanup(server);
  }
}

main()
  .catch(e => {
    console.error('\nTest run failed:', e);
    process.exitCode = 1;
  })
  // Exit explicitly: the sandboxed app leaves listeners and handles behind
  // that would otherwise keep the process alive after the checks are done.
  .finally(() => process.exit(process.exitCode || 0));
