// Tests for extension/x-chat.js on a stand-in for X Live Studio's livestream page: which chat lines and viewer count it
// passes to the hub. tests/fixtures/x_studio_chat.html has X's own chat markup, as its page had it on 18 December 2026.
// Run: node --test "tests/js/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage } from './fake-page.mjs';

const TICK = 2000;                                              // x-chat.js looks at the page this often

// The page with a livestream running, the page scripts of the manifest's X entry, and a hub that takes everything.
async function studio({ path = '/live/1aBcDeFgHiJkL' } = {}) {
  const page = await openPage('tests/fixtures/x_studio_chat.html', [], { url: 'https://studio.x.com' + path });
  page.sent = [];
  page.hub = { reached: true, data: {} };
  page.window.chrome = { runtime: {
    lastError: null, onMessage: { addListener() {} },
    sendMessage: (m, reply) => { page.sent.push(m); reply(page.hub.reached ? { reached: true, data: page.hub.data } : { reached: false }); },
  } };
  ['common.js', 'content.js', 'x-chat.js'].forEach((file) => page.script('extension/' + file));
  page.region = page.document.querySelector('[role="region"]');
  page.list = page.region.children[0];
  page.lines = () => page.sent.filter((m) => m.type === 'feed' && m.data.text).map((m) => m.data);
  page.said = () => page.lines().map((l) => l.handle + ': ' + l.text);
  return page;
}

function el(doc, tag, attrs, ...kids) {
  const e = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  e.append(...kids);
  return e;
}
const profile = (doc, handle, ...kids) => el(doc, 'a', { href: 'https://x.com/' + handle, target: '_blank' }, ...kids);

// One chat row the way X builds it now: the picture, then a line with the name, a dot and the time, then the words.
function row(doc, name, handle, ...words) {
  const body = words.map((w) => (typeof w === 'string' ? el(doc, 'span', {}, w) : w));
  return el(doc, 'div', { class: 'flex gap-2' },
    profile(doc, handle, el(doc, 'span', {}, el(doc, 'img', { alt: name }))),
    el(doc, 'div', {},
      el(doc, 'div', {}, el(doc, 'span', {}, profile(doc, handle, name)), el(doc, 'span', {}), el(doc, 'span', {}, '·'), el(doc, 'span', {}, 'now')),
      el(doc, 'div', {}, el(doc, 'div', { class: 'whitespace-pre-wrap' }, ...body))));
}

test("X's chat as its page has it now: the line reaches the hub with its sender, and the viewer count with it", async () => {
  const page = await studio();
  await page.advance(TICK);
  const [line, ...more] = page.lines();
  assert.equal(more.length, 0);
  assert.equal(line.name, 'Randy Northrup');
  assert.equal(line.handle, 'RandyNorthrup');
  assert.equal(line.text, 'Gonna start this test stream in a minute.');
  assert.match(line.id, /^\w+n1$/);
  assert.equal(line.viewers, '1200');                           // the page says 1.2K
});

test('a line is passed on once, and a new one by itself', async () => {
  const page = await studio();
  await page.advance(TICK * 3);
  assert.equal(page.lines().length, 1);
  page.list.append(row(page.document, 'Lena Park', 'lenap', 'hello from X'));
  await page.advance(TICK * 2);
  assert.deepEqual(page.said(), ['RandyNorthrup: Gonna start this test stream in a minute.', 'lenap: hello from X']);
});

test('several rows: each with its own sender, and the same words twice are two lines', async () => {
  const page = await studio();
  const doc = page.document;
  page.list.replaceChildren(row(doc, 'Lena Park', 'lenap', 'gg'), row(doc, 'byte bandit', 'byte_bandit', 'first'), row(doc, 'Lena Park', 'lenap', 'gg'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: gg', 'byte_bandit: first', 'lenap: gg']);
  const [a, , b] = page.lines();
  assert.notEqual(a.id, b.id);
  assert.deepEqual(page.lines().map((l) => l.name), ['Lena Park', 'byte bandit', 'Lena Park']);
});

test('the name line never becomes the message: a mention, a link and an emoji picture stay in the words', async () => {
  const page = await studio();
  const doc = page.document;
  page.list.replaceChildren(
    row(doc, 'Lena Park', 'lenap', profile(doc, 'byte_bandit', '@byte_bandit'), ' nice one ', el(doc, 'img', { alt: '🔥' })),
    row(doc, 'byte bandit', 'byte_bandit', 'see ', el(doc, 'a', { href: 'https://x.com/lenap/status/1' }, 'x.com/lenap/status/1')));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: @byte_bandit nice one 🔥', 'byte_bandit: see x.com/lenap/status/1']);
});

test('one line that mentions someone is still one line from its sender', async () => {
  const page = await studio();
  const doc = page.document;
  page.list.replaceChildren(row(doc, 'Lena Park', 'lenap', profile(doc, 'byte_bandit', '@byte_bandit'), ' you there?'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: @byte_bandit you there?']);
});

test("a row with buttons and no words after its message, and X's notices without a sender, add nothing", async () => {
  const page = await studio();
  const doc = page.document;
  const withMenu = row(doc, 'Lena Park', 'lenap', 'hi');
  withMenu.append(el(doc, 'button', {}, el(doc, 'svg', {}, el(doc, 'title', {}, 'More')), el(doc, 'span', { class: 'sr-only' }, 'More actions')));
  withMenu.children[1].children[1].append(el(doc, 'svg', {}, el(doc, 'title', {}, 'Translated')));
  page.list.replaceChildren(el(doc, 'div', {}, 'Welcome to the chat'), withMenu, row(doc, 'byte bandit', 'byte_bandit', 'yo'));
  page.region.append(el(doc, 'button', {}, 'Jump to latest'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: hi', 'byte_bandit: yo']);
});

test('the words in a <p> beside the name, as X had them before, are read too', async () => {
  const page = await studio();
  const doc = page.document;
  const old = (name, handle, words) => el(doc, 'div', {}, el(doc, 'div', {}, profile(doc, handle, name)), el(doc, 'p', {}, words));
  page.list.replaceChildren(old('Lena Park', 'lenap', 'old page'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: old page']);
  page.list.append(old('byte bandit', 'byte_bandit', 'still works'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: old page', 'byte_bandit: still works']);
});

test('lines the hub did not get are tried again, and none is lost', async () => {
  const page = await studio();
  page.hub.reached = false;
  await page.advance(TICK * 2);
  assert.ok(page.lines().length >= 2);                          // asked again
  page.sent.length = 0;
  page.hub.reached = true;
  await page.advance(TICK * 2);
  assert.equal(page.lines().length, 1);
});

test('an empty chat still reports the viewer count', async () => {
  const page = await studio();
  page.list.replaceChildren();
  await page.advance(TICK);
  assert.equal(page.lines().length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(page.sent[0])), { type: 'feed', data: { viewers: '1200' } });
});

test('nothing is read from a page without a running livestream, and its end is told once', async () => {
  const list = await studio({ path: '/live' });                 // the list of livestreams
  await list.advance(TICK * 2);
  assert.equal(list.sent.length, 0);

  const page = await studio();
  await page.advance(TICK);
  page.document.querySelector('button[aria-label="End livestream"]').remove();
  page.sent.length = 0;
  await page.advance(TICK * 3);
  assert.deepEqual(JSON.parse(JSON.stringify(page.sent)), [{ type: 'feed', data: { over: 1 } }]);
});
