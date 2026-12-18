// extension/x-chat.js on a real browser page built from tests/fixtures/x_studio_chat.html (no X, no network): X Live
// Studio's own markup of a running livestream, with three chat lines in it. What X's page does when a button is
// pressed is played by STAND_IN below, as X did it on 18 December 2026.
// Needs Playwright and Edge: set PLAYWRIGHT to Playwright's folder if it isn't installed here.
//   node tests/browser/x_page.cjs
const path = require('path');
const fs = require('fs');
let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT || 'playwright')); } catch (e) {
  console.log('SKIPPED: Playwright not found (set PLAYWRIGHT to its folder)');
  process.exit(0);
}
const ROOT = path.join(__dirname, '..', '..');
const SCRIPTS = ['common.js', 'content.js', 'x-chat.js'].map((f) => fs.readFileSync(path.join(ROOT, 'extension', f), 'utf8'));
const PAGE = fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', 'x_studio_chat.html'), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : '  ' + JSON.stringify(info))); if (!ok) failed++; };

// What the stand-in page does that X's does: add a chat row (X's markup), send what is typed, and end the livestream.
const STAND_IN = () => {
  const list = () => document.querySelector('[role="region"][aria-label="Live chat messages"]');
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  window.addRow = (name, handle, words) => {            // words: HTML
    const t = document.createElement('template');
    t.innerHTML = '<div class="flex flex-col px-5 py-2"><div class="flex gap-2"><a href="https://x.com/' + handle + '" target="_blank" class="shrink-0"><span data-slot="avatar"><img alt="' + esc(name) + '"></span></a>' +
      '<div class="flex min-w-0 flex-1 flex-col gap-0.5"><div class="flex min-w-0 items-center gap-1.5"><span class="truncate font-bold"><a href="https://x.com/' + handle + '" target="_blank">' + esc(name) + '</a></span>' +
      '<span class="flex shrink-0 items-center gap-1"></span><span class="shrink-0">·</span><span class="shrink-0 text-xs whitespace-nowrap">now</span>' +
      '<button type="button" aria-label="More actions" aria-haspopup="menu"><svg aria-hidden="true"></svg></button></div>' +
      '<div class="text-sm wrap-break-word"><div class="whitespace-pre-wrap wrap-anywhere">' + words + '</div></div></div></div></div>';
    list().append(t.content.firstElementChild);
  };
  const box = document.querySelector('input[aria-label="Message"]'), send = document.querySelector('button[aria-label="Send message"]');
  box.addEventListener('input', () => { send.disabled = !box.value; });       // X's Send button works only with words in the box
  send.addEventListener('click', () => {
    window.addRow('Randy Northrup', 'RandyNorthrup', '<span>' + esc(box.value) + '</span>');
    box.value = '';
    send.disabled = true;
  });
  document.querySelector('button[aria-label="End livestream"]').addEventListener('click', () => {
    const ask = document.createElement('div');
    ask.setAttribute('role', 'dialog');
    ask.innerHTML = '<h2>End livestream?</h2><button>Cancel</button><button>End livestream</button>';
    ask.lastElementChild.addEventListener('click', () => { ask.remove(); document.querySelector('button[aria-label="End livestream"]').remove(); });
    document.body.append(ask);
  });
};

// A page at X Live Studio's address with the extension's messaging faked: the hub's answers come from `hub`.
async function open(ctx, where, hub) {
  const page = await ctx.newPage();
  const sent = [];
  await page.exposeFunction('__sent', (m) => { sent.push(m); return hub.answer(sent.length, m); });
  await page.addInitScript(() => {
    window.chrome = { runtime: {
      lastError: null,
      sendMessage(message, reply) { window.__sent(message).then((a) => reply && reply(a)); },
      onMessage: { addListener(fn) { window.__fromHub = (m) => new Promise((r) => fn(m, {}, r)); } },
    } };
  });
  await page.route('https://studio.x.com/**', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGE }));
  await page.goto('https://studio.x.com' + where);
  await page.evaluate(STAND_IN);
  for (const content of SCRIPTS) await page.addScriptTag({ content });
  const lines = () => sent.filter((m) => m.type === 'feed' && m.data.text).map((m) => m.data);
  return { page, sent, lines, said: () => lines().map((l) => l.handle + ': ' + l.text) };
}

const takes = (extra) => ({ data: {}, answer(n) { return { reached: true, data: this.data }; }, ...extra });

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const ctx = await browser.newContext();
  const errs = [];

  // a running livestream; the hub's first answer is lost (the line must be sent again, same id)
  const hub = takes({ answer(n) { return n === 1 ? { reached: false } : { reached: true, data: this.data }; } });
  const live = await open(ctx, '/live/1aBcDeFgHiJkL', hub);
  live.page.on('pageerror', (e) => errs.push(e.message));
  await sleep(4500);
  const first = live.lines();
  check("X's own page: its three chat lines are passed on", JSON.stringify(live.said().slice(1)) === JSON.stringify(['RandyNorthrup: CrossChat test one',
    'RandyNorthrup: hello @RandyNorthrup 🔥 see https://github.com/RandyNorthrup/crosschat-obs #test', 'RandyNorthrup: CrossChat test one']), live.said());
  check('with the name of who wrote them', first.every((l) => l.name === 'Randy Northrup'), first.map((l) => l.name));
  check('a lost answer is sent again with the same id, then no more', first.length === 4 && first[0].id === first[1].id, first);
  check('the same words twice are two lines', first[3].id !== first[1].id, first);
  check('the viewer count goes with it', first[0].viewers === '0', first[0]);
  await live.page.evaluate(() => { [...document.querySelectorAll('span.sr-only')].find((s) => s.textContent === 'Concurrent viewers ').nextSibling.data = '1.2K'; });

  // more rows, as X builds them
  await live.page.evaluate(() => {
    addRow('Lena Park', 'lenap', '<span>hello from X</span>');
    addRow('byte bandit', 'byte_bandit', '<a href="https://x.com/lenap" target="_blank">@lenap</a><span> welcome </span><img alt="🔥" src="data:,">');
    addRow('Lena Park', 'lenap', '<span>two\nlines   here</span>');
    addRow('Zoë <b>', 'zoe_9', '<span>&lt;script&gt;alert(1)&lt;/script&gt; &amp; more</span>');
    addRow('Lena Park', 'lenap', '<span>hello from X</span>');
  });
  await sleep(4500);
  check('each row is one line from its own sender, in order', JSON.stringify(live.said().slice(4)) === JSON.stringify([
    'lenap: hello from X', 'byte_bandit: @lenap welcome 🔥', 'lenap: two lines here', 'zoe_9: <script>alert(1)</script> & more', 'lenap: hello from X']), live.said());
  check('a name is passed on as written', live.lines().some((l) => l.name === 'Zoë <b>'), live.lines().map((l) => l.name));
  check('1.2K viewers are 1200', live.lines().slice(-1)[0].viewers === '1200', live.lines().slice(-1)[0]);
  const twice = live.lines().filter((l) => l.handle === 'lenap' && l.text === 'hello from X');
  check('the same words twice from one person are two lines', twice.length === 2 && twice[0].id !== twice[1].id, twice);
  const before = live.lines().length;
  await sleep(4500);
  check('nothing is sent twice once the hub has it', live.lines().length === before, live.said().slice(before));

  // a burst
  await live.page.evaluate(() => { for (let i = 0; i < 150; i++) addRow('fan ' + i, 'fan' + i, '<span>' + (i % 2 ? '🎉'.repeat(100) : 'hi') + '</span>'); });
  await sleep(9000);
  check('a burst arrives in full, once', live.lines().filter((l) => /^fan\d+$/.test(l.handle)).length === 150, live.lines().length);

  // a reply from the CrossChat window is typed into X's box and sent
  const answer = await live.page.evaluate(() => window.__fromHub({ type: 'x-say', text: 'thanks all' }));
  check('a reply is typed and sent', answer && answer.ok === true, answer);
  await sleep(2500);
  check('and comes back as a chat line', live.said().includes('RandyNorthrup: thanks all'), live.said().slice(-2));

  // the hub says OBS stopped: the livestream is ended, and the hub hears so
  hub.data = { end: 1 };
  await sleep(4500);
  hub.data = {};
  check('the livestream is ended', await live.page.evaluate(() => !document.querySelector('button[aria-label="End livestream"]')));
  check('the hub hears it ended', live.sent.some((m) => m.type === 'result' && m.data.mode === 'end' && m.data.ok === 1), live.sent.filter((m) => m.type === 'result'));
  await sleep(2500);
  check('and that the page is no longer live, once', live.sent.filter((m) => m.type === 'feed' && m.data.over).length === 1, live.sent.slice(-3));
  const gone = await live.page.evaluate(() => window.__fromHub({ type: 'x-say', text: 'too late' }));
  check('a reply after the end is refused', gone && gone.ok === false, gone);

  // the list of livestreams (no livestream of its own): nothing is read
  const list = await open(ctx, '/live', takes());
  list.page.on('pageerror', (e) => errs.push(e.message));
  await sleep(4500);
  check('the list of livestreams: nothing passed on', list.sent.length === 0, list.sent);

  check('no page errors', errs.length === 0, errs);
  await browser.close();
  console.log(failed ? failed + ' FAILED' : 'ALL PASSED');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
