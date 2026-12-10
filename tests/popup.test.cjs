const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('popup loads saved settings, persists switches, and rolls back failed saves', async () => {
  const ids = ['enabled', 'home', 'shorts', 'recommendations', 'comments', 'endscreen', 'autoplay', 'status', 'controls'];
  const elements = Object.fromEntries(ids.map(id => [id, { id, addEventListener(event, fn) { this.change = fn; } }]));
  let fail = false;
  let written;
  const context = vm.createContext({ document: { getElementById(id) { return elements[id]; } },
    chrome: { storage: { local: {
      async get(defaults) { return { ...defaults, comments: false }; },
      async set(values) { if (fail) throw Error('disk failure'); written = values; }
    } } }
  });
  vm.runInContext(fs.readFileSync('extension/settings.js', 'utf8'), context);
  await vm.runInContext(fs.readFileSync('extension/popup.js', 'utf8'), context);
  assert.equal(elements.comments.checked, false);
  assert.equal(elements.enabled.disabled, false);
  elements.enabled.checked = false;
  await elements.enabled.change();
  assert.equal(written.enabled, false);
  assert.equal(elements.controls.disabled, true);
  fail = true;
  elements.enabled.checked = true;
  await elements.enabled.change();
  assert.equal(elements.enabled.checked, false);
  assert.equal(elements.controls.disabled, true);
  assert.match(elements.status.textContent, /Could not save/);
});
