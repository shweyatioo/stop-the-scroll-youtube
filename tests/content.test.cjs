const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function boot(pathname = '/', saved = {}) {
  const attributes = new Set();
  const frames = [];
  const elements = new Map();
  const listeners = {};
  let changed;
  let clicks = 0;
  let paused = false;
  let redirected;
  const root = { toggleAttribute(key, value) { value ? attributes.add(key) : attributes.delete(key); } };
  const document = {
    documentElement: root,
    body: { append(el) { elements.set(el.id, el); } },
    createElement() { return { append() {}, hidden: false }; },
    getElementById(id) { return elements.get(id); },
    querySelectorAll() { return [{ pause() { paused = true; } }]; },
    querySelector(selector) { return selector.startsWith('.ytp-autonav') ? { click() { clicks++; } } : null; },
    addEventListener(name, fn) { listeners[name] = fn; }
  };
  const context = vm.createContext({ document, location: { pathname, replace(url) { redirected = url; } },
    window: { addEventListener() {} }, console,
    requestAnimationFrame(fn) { frames.push(fn); },
    MutationObserver: class { constructor(fn) { listeners.mutate = fn; } observe() {} },
    chrome: { storage: { local: { async get(defaults) { return { ...defaults, ...saved }; } },
      onChanged: { addListener(fn) { changed = fn; } } } }
  });
  for (const file of ['settings.js', 'content.js']) vm.runInContext(fs.readFileSync(`extension/${file}`, 'utf8'), context);
  await Promise.resolve();
  const flush = () => { while (frames.length) frames.shift()(); };
  flush();
  return { attributes, elements, context, flush, listeners, frames,
    change(values, area = 'local') { changed(values, area); flush(); },
    get clicks() { return clicks; }, get paused() { return paused; }, get redirected() { return redirected; } };
}

test('focus defaults hide distractions and show an intentional Home message', async () => {
  const app = await boot();
  assert(app.attributes.has('data-sts-home'));
  assert(app.attributes.has('data-sts-home-page'));
  assert.equal(app.elements.get('sts-home-message').hidden, false);
  assert(app.clicks > 0);
});

test('master switch restores visibility and stops changing autoplay', async () => {
  const app = await boot();
  const clicks = app.clicks;
  app.change({ enabled: { newValue: false } });
  assert(!app.attributes.has('data-sts-home'));
  assert(!app.attributes.has('data-sts-shorts'));
  assert.equal(app.elements.get('sts-home-message').hidden, true);
  assert.equal(app.clicks, clicks);
});

test('SPA navigation keeps search usable and Home message hidden', async () => {
  const app = await boot();
  app.context.location.pathname = '/results';
  app.listeners['yt-navigate-finish']();
  app.flush();
  assert(!app.attributes.has('data-sts-home-page'));
  assert.equal(app.elements.get('sts-home-message').hidden, true);
});

test('direct Shorts links pause and redirect, while disabled Shorts stays accessible', async () => {
  const app = await boot('/shorts/abc');
  assert.equal(app.redirected, '/');
  assert.equal(app.paused, true);
  const allowed = await boot('/shorts/abc', { shorts: false });
  allowed.context.location.pathname = '/shorts/abc';
  allowed.listeners['yt-navigate-finish']();
  allowed.flush();
  assert.equal(allowed.redirected, undefined);
});

test('individual settings, reset, foreign storage events, and mutation batching', async () => {
  const app = await boot('/watch', { comments: false });
  assert(!app.attributes.has('data-sts-comments'));
  app.change({ comments: { newValue: true } }, 'sync');
  assert(!app.attributes.has('data-sts-comments'));
  app.change({ comments: {} });
  assert(app.attributes.has('data-sts-comments'));
  app.listeners.mutate(); app.listeners.mutate();
  assert.equal(app.frames.length, 1);
});

test('manifest limits access and all referenced files exist', () => {
  const manifest = JSON.parse(fs.readFileSync('extension/manifest.json'));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ['storage']);
  for (const entry of manifest.content_scripts) {
    assert(entry.matches.every(pattern => /^https:\/\/(www\.)?youtube\.com\/\*$/.test(pattern)));
    for (const file of [...entry.js, ...entry.css]) assert(fs.existsSync(`extension/${file}`));
  }
  assert(fs.existsSync(`extension/${manifest.action.default_popup}`));
});
