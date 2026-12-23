// The front page, the table where two people play, and the link between two devices.
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
let key = null, inst = null, match = 0, over = false, wins = [0, 0], chosen = null;

// ---------- the table ----------
const inClaude = !!self.claude || /claude/.test(location.hostname); // Claude has its own link between devices; anywhere else we use link.js
const nameOf = (i, mid) => net.with ? (i === net.seat ? (mid ? 'you' : 'You') : mid ? net.name.replace('Your', 'your') : net.name) : ['Red', 'Yellow'][i];
const turnOf = i => net.with && i === net.seat ? 'Your turn' : nameOf(i) + "'s turn";
function view(id) { for (const v of ['home', 'table', 'alone']) $(v).hidden = v !== id }
function sit(k) { key = k; match = 0; wins = [0, 0]; inst = null; $('sheet').close(); view('table'); fit(); label2(); score(0, 0); say(''); document.querySelector('#score small').textContent = GAMES[k].target; guide() }
function label2() { document.querySelectorAll('#score i').forEach((el, i) => el.textContent = nameOf(i).replace('Your friend', 'Friend')) }
function score(a, b) { document.querySelector('#score strong').textContent = `${a} : ${b}` }
function say(text, seat) { // on a turn, the message takes that player's colour; it goes grey while you wait for your friend
  const el = $('say'); el.textContent = text; el.classList.toggle('wait', !!net.with && seat === 1 - net.seat);
  if (seat === undefined) delete el.dataset.seat; else el.dataset.seat = seat;
}
// The short guide both players see before their first match, and again whenever they press the ? button
function guide() {
  const game = GAMES[key], touch = matchMedia('(pointer:coarse)').matches;
  $('steps').replaceChildren(...game.steps.map(([text, art]) => {
    const li = document.createElement('li'), c = document.createElement('canvas'), pen = c.getContext('2d');
    c.width = c.height = 204; pen.scale(2.04, 2.04); art(pen); li.append(c, text); return li;
  }));
  $('keys').textContent = game.controls(!!net.with, touch);
  $('who').hidden = !net.with; if (net.with) { $('who').lastChild.textContent = `You are ${['red', 'yellow'][net.seat]}`; $('who').firstChild.style.setProperty('--c', TINT[net.seat]) }
  $('ready').disabled = false; $('ready').textContent = inst ? 'Back to the game' : net.with ? "I'm ready" : 'Start';
  $('how').hidden = false; $('how').scrollTop = 0; $('ready').focus({ preventScroll: true });
}
$('ready').onclick = () => {
  wake();
  if (inst) $('how').hidden = true;
  else if (!net.with) deal();
  else { net.put({ r: 1 }); $('ready').disabled = true; $('ready').textContent = `Waiting for ${nameOf(1 - net.seat, true)}` }
};
$('help').onclick = () => { if (!$('end').hidden) return; $('how').hidden || !inst ? guide() : $('how').hidden = true };
function deal() {
  match++; over = false; $('end').hidden = $('how').hidden = true; score(0, 0); document.activeElement?.blur();
  inst = GAMES[key].make({
    online: !!net.with, boss: !net.with || net.seat === 0, local: net.with ? [net.seat === 0, net.seat === 1] : [true, true], first: (match + 1) % 2,
    name: nameOf, turn: turnOf, score, say,
    send: d => net.with && net.put({ d: { k: match, ...d } }), end: finish
  });
  inst.start();
}
function finish(w, note = '') {
  over = true; if (w >= 0) wins[w]++;
  say(''); $('how').hidden = true;
  $('won').textContent = w < 0 ? "It's a draw" : net.with && w === net.seat ? 'You win' : nameOf(w) + ' wins';
  $('note').textContent = note; $('note').hidden = !note;
  $('tally').textContent = `Games won: ${nameOf(0)} ${wins[0]}, ${nameOf(1, true)} ${wins[1]}`;
  $('again').disabled = false; $('again').textContent = 'Play again'; $('again').hidden = false; $('end').hidden = false; $('again').focus();
  if (w >= 0) [0, 1, 2, 3].forEach(i => beep(392 * 1.26 ** i, 392 * 1.26 ** i, .2, 'triangle', .2, i * .11));
}
$('again').onclick = () => {
  if (!net.with) return deal();
  net.put({ r: match + 1 }); $('again').disabled = true; $('again').textContent = `Waiting for ${nameOf(1 - net.seat, true)}`;
};
function goHome() { inst = null; $('alone').textContent = ''; $('end').hidden = $('how').hidden = true; net.leave(); view('home') }
$('leave').onclick = $('home2').onclick = goHome;
addEventListener('message', e => { if (e.data === 'home' && e.source === $('alone').firstChild?.contentWindow) goHome() }); // the back button of a game played alone
$('sound').onclick = () => { loud = !loud; $('sound').classList.toggle('off', !loud); $('sound').setAttribute('aria-pressed', loud); $('sound').blur() };
function fit() {
  const b = $('stage').getBoundingClientRect(), size = Math.max(180, Math.floor(Math.min(b.width - 32, b.height - 4)));
  cv.style.width = cv.style.height = size + 'px'; cv.width = cv.height = Math.round(size * Math.min(2, devicePixelRatio || 1));
}
const watch = new ResizeObserver(() => { if (!$('table').hidden) fit() }); watch.observe($('stage'));

// ---------- front page ----------
function posters() {
  document.querySelectorAll('.game').forEach(card => {
    const c = card.querySelector('canvas').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); GAMES[card.dataset.g].poster(c);
  });
}
posters();
document.querySelectorAll('.game').forEach(card => {
  const k = card.dataset.g;
  card.querySelector('.two').onclick = () => ask(k);
  card.querySelector('.one').onclick = () => {
    const f = document.createElement('iframe'); f.src = GAMES[k].solo; f.title = GAMES[k].title; f.onload = () => f.focus();
    $('alone').replaceChildren(f); view('alone');
  };
});
function ask(k) { chosen = k; $('st').textContent = GAMES[k].title; online(); panel('choose') }
function panel(id) { for (const p of ['choose', 'invite', 'wait', 'enter']) $(p).hidden = p !== id; if (!$('sheet').open) $('sheet').showModal() }
function online() { // can this page reach a second device?
  if (!chosen) return;
  $('apart').disabled = inClaude && !net.room;
  $('apart').lastChild.textContent = !inClaude || net.room ? 'You each play on your own phone or laptop.'
    : net.room === null ? 'Not available here. You both need to be signed in to Claude and invited to this page.' : 'Checking the connection.';
}
$('same').onclick = () => { wake(); sit(chosen) };
$('apart').onclick = async () => {
  wake();
  if (inClaude) { const table = net.tables().find(p => p.presence.w.g === chosen); return table ? net.join(table) : net.open(chosen) }
  waiting('Setting up your game.');
  try {
    const code = await link.host(); if (!$('sheet').open) return link.close();
    net.room = link.room; net.open(chosen);
    await invite(code);
  } catch { waiting(OFFLINE) }
};
async function invite(code) { // three ways in: scan, open the link, or type the code
  const web = location.protocol.startsWith('http'), url = `${location.origin}${location.pathname}?join=${code}`;
  $('st').textContent = 'Invite your friend'; $('mycode').textContent = code; $('scan').textContent = web ? 'Scan to join' : 'Join with a code';
  $('qr').hidden = $('send').hidden = !web; document.querySelector('.invite').classList.toggle('plain', !web);
  if (web) {
    await load('qrcode.js'); const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    const n = qr.getModuleCount(), px = 8, edge = 3, c = $('qr'), pen = c.getContext('2d'); c.width = c.height = (n + edge * 2) * px;
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.fillStyle = '#14171a';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) pen.fillRect((x + edge) * px, (y + edge) * px, px, px);
    const touch = navigator.share && matchMedia('(pointer:coarse)').matches; $('send').textContent = touch ? 'Send the link' : 'Copy the link';
    $('send').onclick = async () => {
      try { if (touch) return await navigator.share({ title: "Two's Company Games", text: `Play ${GAMES[chosen].title} with me`, url }); await navigator.clipboard.writeText(url); $('send').textContent = 'Link copied' }
      catch (e) { if (e.name !== 'AbortError') $('send').textContent = 'Could not share. Use the code' }
    };
  }
  if ($('sheet').open && net.state === 'open') panel('invite');
}
const OFFLINE = 'Could not connect. Check your internet and try again.';
const BLOCKED = 'The two devices could not reach each other. Put both on the same Wi-Fi, or switch one to mobile data, and try again.';
function enter() { chosen = null; $('st').textContent = 'Join your friend'; $('typed').value = ''; panel('enter'); $('typed').focus() }
$('code').hidden = inClaude; $('code').onclick = $('retry').onclick = enter;
$('typed').oninput = () => { $('typed').value = $('typed').value.replace(/\D/g, ''); if ($('typed').value.length === 4) enterGame($('typed').value) };
$('enter').onsubmit = e => { e.preventDefault(); $('typed').value.length === 4 ? enterGame($('typed').value) : $('typed').focus() };
async function enterGame(code) {
  $('st').textContent = 'Join your friend'; waiting('Joining the game.');
  try { await link.join(code); if (!$('sheet').open) return link.close(); net.room = link.room; net.state = 'linking'; net.since = 0 }
  catch (err) { link.close(); waiting(err.type === 'peer-unavailable' ? `No game found for ${code}. Check the number on your friend's screen.` : err.type === 'timeout' ? BLOCKED : OFFLINE, true) }
}
document.querySelectorAll('.shut').forEach(b => b.onclick = () => $('sheet').close());
$('sheet').addEventListener('close', () => { if (net.state !== 'idle' && !net.with) net.leave() });
function waiting(text, retry = false) { $('retry').hidden = !retry; $('waiting').textContent = text; panel('wait') }

// ---------- two devices ----------
// Everything travels as presence, the small note each open page shares with the others, because it always
// arrives in its latest form, even after a dropped connection. In a note: w = a table waiting for a second
// player, m = who I'm playing, r = the match I'm ready for, d = my latest state in the game.
const net = {
  room: undefined, user: null, state: 'idle', with: null, seat: 0, id: '', name: 'Your friend', gone: 0, since: 0, target: null, names: new Map(),
  me() { return this.room?.peers().find(p => p.sameTab) },
  peer(id) { return this.room?.peers().find(p => p.peer === id) },
  tables() { return (this.room?.peers() ?? []).filter(p => !p.sameTab && p.kind === 'viewer' && GAMES[p.presence.w?.g]) },
  put(patch) { this.room?.presence(patch).catch(() => {}) },
  async learn(p) {
    if (this.names.has(p.peer)) return; this.names.set(p.peer, p.isMe ? 'Your other screen' : 'Your friend');
    if (!p.isMe && p.by && this.user) { const all = await this.user.profiles([p.by]); if (all[p.by]?.name) this.names.set(p.peer, all[p.by].name.split(' ')[0]) }
    if (this.with === p.peer) { this.name = this.names.get(p.peer); label2() }
    board = '';
  },
  open(g) { this.state = 'open'; this.since = 0; this.game = g; this.put({ w: { g }, m: null, r: 0, d: null }); if (inClaude) waiting('Waiting for your friend. Ask them to open this same page and press Join.') },
  join(p) {
    this.state = 'joining'; this.since = 0; this.target = p.peer; this.game = p.presence.w.g; this.id = Math.random().toString(36).slice(2, 8); chosen = this.game; $('st').textContent = GAMES[chosen].title;
    this.put({ w: null, m: { with: p.peer, g: this.game, id: this.id }, r: 0, d: null }); waiting('Joining the game.');
  },
  start(id, seat) {
    this.with = id; this.seat = seat; this.state = 'playing'; this.gone = 0; this.name = this.names.get(id) ?? 'Your friend';
    this.put({ w: null, m: { with: id, g: this.game, id: this.id }, r: 0, d: null }); sit(this.game);
  },
  leave() {
    if (this.state !== 'idle') this.put({ w: null, m: null, r: 0, d: null }); this.state = 'idle'; this.with = null;
    if (!inClaude && this.room) { this.room = undefined; setTimeout(() => { if (!this.room) link.close() }, 250) } // let the goodbye go out first
  },
  lost(text) { this.leave(); over = true; inst = null; $('how').hidden = true; say(''); $('won').textContent = 'Game stopped'; $('note').textContent = text; $('note').hidden = false; $('tally').textContent = ''; $('again').hidden = true; $('end').hidden = false },
  tick(dt) {
    if (!this.room) return;
    const me = this.me(); if (!me) return; this.since += dt;
    for (const p of this.room.peers()) if (!p.sameTab && p.kind === 'viewer') this.learn(p);
    if (this.state === 'linking') {
      const t = this.tables()[0]; if (t) this.join(t); else if (this.since > 10) { this.leave(); waiting('That game has already started or ended.', true) }
    } else if (this.state === 'open') {
      const p = this.room.peers().find(p => p.presence.m?.with === me.peer && p.presence.m.g === this.game && !p.sameTab);
      if (p) { this.id = p.presence.m.id; return this.start(p.peer, 0) }
      const other = this.tables().find(t => t.presence.w.g === this.game && t.peer < me.peer); if (other) this.join(other); // both opened a table
    } else if (this.state === 'joining') {
      const p = this.peer(this.target), m = p?.presence.m;
      if (m?.with === me.peer && m.id === this.id) this.start(p.peer, 1);
      else if (!p || (m && m.with !== me.peer) || this.since > 12) { this.leave(); waiting(p && m ? 'They have just started with someone else.' : 'They are no longer there. Go back and try again.') }
    } else if (this.state === 'playing') {
      const p = this.peer(this.with);
      this.gone = p ? 0 : this.gone + dt;
      if (this.gone > 8 || (p && p.presence.m?.id !== this.id)) return this.lost(`${this.name} has left the game.`);
      if (!p) return;
      if (match === 0 && p.presence.r > 0 && !me.presence.r && !$('say').textContent) say(`${this.name} is ready`);
      if ((match === 0 || over) && me.presence.r > match && p.presence.r > match) deal();
      const d = p.presence.d; if (d && d.k === match && inst) try { inst.remote(d) } catch (e) { console.warn('Skipped an update that could not be read', e) }
    }
  }
};
let board = '';
function whoWaits() { // front-page note when someone is waiting for a second player
  const t = net.state === 'idle' ? net.tables()[0] : null, text = t ? `${net.names.get(t.peer) ?? 'Someone'} is waiting to play ${GAMES[t.presence.w.g].title}.` : '';
  if (text !== board) { board = text; $('open').hidden = !t; $('open').querySelector('span').textContent = text }
  $('open').querySelector('button').onclick = () => { wake(); const now = net.tables()[0]; if (now) net.join(now) };
}
(async () => {
  const invited = new URLSearchParams(location.search).get('join');
  if (/^\d{4}$/.test(invited) && !inClaude) { history.replaceState(null, '', location.pathname); enterGame(invited) } // came from an invite link
  if (!inClaude) return;
  if (!self.claude) await new Promise(done => addEventListener('load', done, { once: true }));
  try {
    const room = await claude.use('room'); net.user = await claude.use('user'); net.room = room;
    room?.onPeers(() => {}, () => { net.room = null; online(); if (net.with) net.lost('The connection to the other device was lost.') });
  } catch { net.room = null }
  online();
})();

// ---------- input and drawing ----------
const spot = e => { const b = cv.getBoundingClientRect(), k = SIZE / b.width; return { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k, mouse: e.pointerType === 'mouse', on: e.target === cv } };
$('table').addEventListener('pointerdown', e => { if (!e.target.closest('button,.card')) { wake(); inst?.pointer('down', spot(e)) } });
addEventListener('pointermove', e => inst?.pointer('move', spot(e)));
addEventListener('pointerup', e => inst?.pointer('up', spot(e)));
addEventListener('pointercancel', e => inst?.pointer('cancel', spot(e)));
addEventListener('keydown', e => { if (inst && !over && !e.ctrlKey && !e.metaKey && !e.target.closest?.('button') && inst.key(e.code, true)) e.preventDefault() });
addEventListener('keyup', e => inst?.key(e.code, false));
addEventListener('blur', () => inst?.release());
document.fonts.ready.then(posters);

let before = performance.now();
function frame(now) {
  const dt = Math.min(.1, (now - before) / 1000); before = now;
  net.tick(dt); whoWaits();
  if (!inst && !$('table').hidden && key) { const s = cv.width / SIZE; g.setTransform(s, 0, 0, s, 0, 0); GAMES[key].ground(g) }
  if (inst && !$('table').hidden) { if ($('how').hidden || net.with) inst.update(dt); if (inst) { const s = cv.width / SIZE; g.setTransform(s, 0, 0, s, 0, 0); inst.draw(g, dt) } }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
