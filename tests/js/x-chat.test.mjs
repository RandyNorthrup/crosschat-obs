// Tests for extension/x-chat.js on a stand-in for X Live Studio's page of a running livestream: which chat lines and
// viewer count it passes to the hub. tests/fixtures/x_studio_chat.html is X's own markup, copied from that page on
// 18 December 2026 with a livestream running and three lines in its chat.
// Run: node --test "tests/js/*.test.mjs"   (tests/browser/x_page.cjs runs the same page in a real browser)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage } from './fake-page.mjs';

const TICK = 2000;                                              // x-chat.js looks at the page this often
const plain = (v) => JSON.parse(JSON.stringify(v));             // out of the page's own world, to compare here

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
  page.chat = page.document.querySelector('[role="region"]');   // X puts each row straight into it
  page.lines = () => page.sent.filter((m) => m.type === 'feed' && m.data.text).map((m) => plain(m.data));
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

// One chat row the way X builds it: the picture, then a line with the name, a dot, the time and a menu button, then
// the words.
function row(doc, name, handle, ...words) {
  const body = words.map((w) => (typeof w === 'string' ? el(doc, 'span', {}, w) : w));
  return el(doc, 'div', { class: 'flex flex-col px-5 py-2' }, el(doc, 'div', { class: 'flex gap-2' },
    profile(doc, handle, el(doc, 'span', {}, el(doc, 'img', { alt: name }))),
    el(doc, 'div', {},
      el(doc, 'div', {}, el(doc, 'span', {}, profile(doc, handle, name)), el(doc, 'span', {}), el(doc, 'span', {}, '·'), el(doc, 'span', {}, 'now'),
        el(doc, 'button', { 'aria-label': 'More actions' }, el(doc, 'svg', {}))),
      el(doc, 'div', {}, el(doc, 'div', { class: 'whitespace-pre-wrap' }, ...body)))));
}

test("X's page with a livestream running: its three chat lines reach the hub, each with its sender", async () => {
  const page = await studio();
  await page.advance(TICK);
  const lines = page.lines();
  assert.deepEqual(lines.map((l) => l.text), ['CrossChat test one',
    'hello @RandyNorthrup 🔥 see https://github.com/RandyNorthrup/crosschat-obs #test', 'CrossChat test one']);
  for (const line of lines) assert.deepEqual([line.name, line.handle, line.viewers], ['Randy Northrup', 'RandyNorthrup', '0']);
  assert.match(lines[0].id, /^\w+n1$/);
  assert.equal(lines[2].id, lines[0].id.replace(/n1$/, 'n2'));  // the same words again: another line, another id
});

test('the viewer count is passed on as a number, 1.2K as 1200', async () => {
  const page = await studio();
  const label = page.document.querySelectorAll('span.sr-only').find((s) => s.textContent === 'Concurrent viewers ');
  label.parentNode.lastChild.textContent = '1.2K';
  page.chat.replaceChildren();
  await page.advance(TICK);
  assert.deepEqual(plain(page.sent), [{ type: 'feed', data: { viewers: '1200' } }]);   // an empty chat still reports in
});

test('a line is passed on once, and a new one by itself', async () => {
  const page = await studio();
  await page.advance(TICK * 3);
  assert.equal(page.lines().length, 3);
  page.chat.append(row(page.document, 'Lena Park', 'lenap', 'hello from X'));
  await page.advance(TICK * 2);
  assert.deepEqual(page.said().slice(3), ['lenap: hello from X']);
});

test('the first line of a chat, alone in it, is read', async () => {
  const page = await studio();
  const doc = page.document;
  page.chat.replaceChildren(row(doc, 'Lena Park', 'lenap', 'first!'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: first!']);
  page.chat.replaceChildren(row(doc, 'Lena Park', 'lenap', profile(doc, 'byte_bandit', '@byte_bandit'), ' you there?'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: first!', 'lenap: @byte_bandit you there?']);
});

test('several rows: each with its own sender, and the same words twice are two lines', async () => {
  const page = await studio();
  const doc = page.document;
  page.chat.replaceChildren(row(doc, 'Lena Park', 'lenap', 'gg'), row(doc, 'byte bandit', 'byte_bandit', 'first'), row(doc, 'Lena Park', 'lenap', 'gg'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: gg', 'byte_bandit: first', 'lenap: gg']);
  const [a, , b] = page.lines();
  assert.notEqual(a.id, b.id);
  assert.deepEqual(page.lines().map((l) => l.name), ['Lena Park', 'byte bandit', 'Lena Park']);
});

test('the name line never becomes the message: a mention, a link and an emoji picture stay in the words', async () => {
  const page = await studio();
  const doc = page.document;
  page.chat.replaceChildren(
    row(doc, 'Lena Park', 'lenap', profile(doc, 'byte_bandit', '@byte_bandit'), ' nice one ', el(doc, 'img', { alt: '🔥' })),
    row(doc, 'byte bandit', 'byte_bandit', 'see ', el(doc, 'a', { href: 'https://x.com/lenap/status/1' }, 'x.com/lenap/status/1')));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: @byte_bandit nice one 🔥', 'byte_bandit: see x.com/lenap/status/1']);
});

test("what a button or an icon says is no part of a message, and X's notices without a sender add nothing", async () => {
  const page = await studio();
  const doc = page.document;
  const withMenu = row(doc, 'Lena Park', 'lenap', 'hi');
  const [, content] = withMenu.children[0].children;
  content.children[1].append(el(doc, 'svg', {}, el(doc, 'title', {}, 'Translated')));
  content.append(el(doc, 'button', {}, el(doc, 'svg', {}, el(doc, 'title', {}, 'More')), el(doc, 'span', { class: 'sr-only' }, 'More actions')));
  page.chat.replaceChildren(el(doc, 'div', {}, 'Welcome to the chat'), withMenu, row(doc, 'byte bandit', 'byte_bandit', 'yo'));
  page.chat.append(el(doc, 'button', {}, 'Jump to latest'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: hi', 'byte_bandit: yo']);
});

test('the words in a <p> beside the name, as X had them before, are read too', async () => {
  const page = await studio();
  const doc = page.document;
  const list = el(doc, 'div', {});
  const old = (name, handle, words) => el(doc, 'div', {}, el(doc, 'div', {}, profile(doc, handle, name)), el(doc, 'p', {}, words));
  page.chat.replaceChildren(list);
  list.append(old('Lena Park', 'lenap', 'old page'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: old page']);
  list.append(old('byte bandit', 'byte_bandit', 'still works'));
  await page.advance(TICK);
  assert.deepEqual(page.said(), ['lenap: old page', 'byte_bandit: still works']);
});

test('lines the hub did not get are tried again, and none is lost', async () => {
  const page = await studio();
  page.hub.reached = false;
  await page.advance(TICK * 2);
  assert.deepEqual(page.said(), ['RandyNorthrup: CrossChat test one', 'RandyNorthrup: CrossChat test one']);   // the first line, asked twice
  assert.equal(page.lines()[0].id, page.lines()[1].id);
  page.sent.length = 0;
  page.hub.reached = true;
  await page.advance(TICK * 2);
  assert.equal(page.lines().length, 3);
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
  assert.deepEqual(plain(page.sent), [{ type: 'feed', data: { over: 1 } }]);
});
