// While a livestream is running on this page (X's Live Studio), this script:
//   - passes its viewer count and new chat lines to the CrossChat hub on this PC, which shows them in the
//     CrossChat window;
//   - types a reply that comes from that window into the chat box here and sends it;
//   - ends the livestream when the hub says OBS has stopped streaming.
// It does nothing on any other page, and nothing when no livestream is running.
(() => {
  const { sleep, clean, ask, hash, waitFor } = globalThis.CrossChatCommon;
  const text = (el) => clean(el.innerText || el.textContent);
  const endButton = () => document.querySelector('button[aria-label="End livestream"]');
  const live = () => /^\/live\/\w/.test(location.pathname) && !!endButton();       // that button exists only while live
  const told = new WeakSet();                 // chat lines already passed on (the name link of each)
  let wasLive = false, busy = false, ending = false;

  // The number X shows next to "Concurrent viewers" (it writes big ones as 1.2K), or '' when it shows none.
  function viewers() {
    const plain = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
    const count = (s) => {
      const m = /^([\d,.]+) ?([KM])?$/.exec(s);
      const n = m ? parseFloat(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6 }[m[2]] || 1) : NaN;
      return isFinite(n) ? String(Math.round(n)) : '';
    };
    for (const el of document.querySelectorAll('span, h3, p')) {
      const label = /^Concurrent viewers ?(.*)$/.exec(plain(el));
      if (!label) continue;
      const n = count(label[1]) || (el.nextElementSibling ? count(plain(el.nextElementSibling)) : '');
      if (n) return n;
    }
    return '';
  }

  const PROFILE = 'a[href^="https://x.com/"]';
  const handleOf = (a) => (/^https:\/\/x\.com\/(\w+)/.exec(a.getAttribute('href') || '') || [])[1] || '';
  // What an element says, with a picture's name in place of the picture (an emoji drawn as an image). A button or an
  // icon says nothing: what is written in one (a menu's name for screen readers, say) is never part of a message.
  const words = (n) => (n.nodeType === 3 ? n.textContent : n.nodeType !== 1 || /^(button|svg)$/i.test(n.localName) ? ''
    : n.localName === 'img' ? n.getAttribute('alt') || '' : [...n.childNodes].map(words).join(''));

  // What is written after the line with the sender's name: going down from the row towards the name, the first step
  // with something written after it. (The name's own line, with its dot and time, is further down: a row with a
  // message never gets there.)
  function said(row, who) {
    for (let el = row; el && el !== who;) {
      const at = [...el.children].findIndex((c) => c.contains(who));
      const rest = clean([...el.children].slice(at + 1).map(words).join(' '));
      if (rest) return rest;
      el = el.children[at];
    }
    return '';
  }

  // One chat line per row: in a row, the first profile link with words in it is the sender's name (the link before it
  // is their picture).
  function linesOf(rows) {
    const out = [];
    for (const row of rows) {
      const who = [...row.querySelectorAll(PROFILE)].find((a) => handleOf(a) && text(a));
      const line = who && said(row, who);
      if (line) out.push({ who, name: text(who), handle: handleOf(who), text: line });
    }
    return out;
  }

  // The chat lines on the page, oldest first. X has changed what a line is made of (its words were a <p>, and are
  // <div>s since late 2026), so a line is found by where things sit, not by tag or class name: the rows are the
  // children of the smallest element that holds every profile link of the chat. With one line in the chat that
  // element is the row itself, or the name alone, so those are tried next.
  function chatLines(region) {
    const links = [...region.querySelectorAll(PROFILE)];
    let list = links[0];
    while (list && list !== region && !links.every((a) => list.contains(a))) list = list.parentElement;
    if (!list) return [];
    for (const rows of [[...list.children], [list], [region]]) {
      const found = linesOf(rows);
      if (found.length) return found;
    }
    return [];
  }

  // Chat lines not passed on yet. X gives them no ids, so one is made from who said what and which time
  // they said it; the hub uses it to skip lines it already has (after a reload of this page, say).
  function fresh() {
    const region = document.querySelector('[role="region"][aria-label="Live chat messages"]');
    const out = [], times = {};
    for (const line of region ? chatLines(region) : []) {
      const key = line.handle + '\n' + line.text;
      times[key] = (times[key] || 0) + 1;
      if (!told.has(line.who)) out.push({ ...line, id: hash(key) + 'n' + times[key] });
    }
    return out;
  }

  async function tick() {
    if (busy) return;
    busy = true;
    try {
      if (!live()) {
        if (wasLive) { wasLive = false; await ask('feed', { over: 1 }); }
        return;
      }
      wasLive = true;
      const now = { viewers: viewers() };
      const lines = fresh();
      let answer = lines.length ? null : await ask('feed', now);
      for (const line of lines) {
        answer = await ask('feed', { ...now, name: line.name, handle: line.handle, text: line.text, id: line.id });
        if (!answer || !answer.reached) break;      // the hub is not running: these lines are tried again
        told.add(line.who);
      }
      if (answer && answer.reached && answer.data.end && !ending) end();
    } finally {
      busy = false;
    }
  }

  async function end() {
    ending = true;
    endButton().click();
    const yes = await waitFor(() => {               // X asks "are you sure?": press the End button in that box
      if (!live()) return true;
      const box = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].pop();
      return box && [...box.querySelectorAll('button')].find((b) => /^end\b/i.test(text(b)));
    }, 10000);
    if (yes && yes !== true) yes.click();
    await waitFor(() => !live(), 20000);
    await ask('result', { ok: live() ? 0 : 1, mode: 'end', step: 'the End livestream button' });
    ending = false;
  }

  async function say(line) {
    const box = document.querySelector('input[aria-label="Message"]');
    const send = () => document.querySelector('button[aria-label="Send message"]');
    if (!live() || !box) return { ok: false, why: 'no livestream is running on the X page' };
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, line);
    box.dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(200);
    if (!send() || send().disabled) return { ok: false, why: 'X would not take the message' };
    send().click();
    return (await waitFor(() => !box.isConnected || box.value === '', 5000, 200)) ? { ok: true } : { ok: false, why: 'X did not send it' };
  }

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type !== 'x-say') return;
    say(String(message.text || '')).then(respond);
    return true;   // the answer comes later
  });
  setInterval(tick, 2000);
})();
