// Two devices, anywhere on the web. PeerJS introduces the two browsers through a short code, and after that
// they talk to each other directly. It offers the same calls as Claude's own "room", so play.js can use either:
// each side keeps one small note, and the other side always gets its latest version.
const link = (() => {
  const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', PREFIX = 'twos-company-', OPTIONS = {};
  let peer = null, wire = null, note = {}, other = null, heard = 0, sent = 0, changed = false, snap = [];

  const redo = () => { snap = peer?.id ? [{ peer: peer.id, sameTab: true, isMe: true, kind: 'viewer', by: null, presence: note }, ...(other ? [other] : [])] : [] };
  const room = {
    peers: () => snap,
    async presence(patch) { note = { ...note, ...patch }; for (const k in note) if (note[k] === null) delete note[k]; changed = true; redo() }
  };
  const library = () => self.Peer ? Promise.resolve() : new Promise((done, fail) => {
    const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = done; s.onerror = fail; document.head.append(s);
  });
  function attach(c) {
    wire = c;
    c.on('data', d => { heard = performance.now(); other = { peer: c.peer, sameTab: false, isMe: false, kind: 'viewer', by: null, presence: d && typeof d === 'object' ? d : {} }; redo() });
    c.on('close', () => { if (wire === c) { wire = other = null; redo() } });
  }
  setInterval(() => {
    const now = performance.now();
    if (wire?.open && (changed || now - sent > 1000)) { wire.send(note); changed = false; sent = now }
    if (other && now - heard > 7000) { other = null; redo() } // silent for too long: they have gone
  }, 33);

  async function meet(id) { // sign in to the meeting point under this name
    await library(); close();
    return new Promise((done, fail) => {
      const p = peer = id ? new Peer(id, OPTIONS) : new Peer(OPTIONS);
      p.on('open', () => { redo(); done(p) });
      p.on('error', e => { fail(e); p.asked?.(e) });
    });
  }
  async function host() {
    for (;;) {
      const code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
      try {
        const p = await meet(PREFIX + code);
        p.on('connection', c => wire ? c.close() : attach(c));
        return code;
      } catch (e) { if (e.type !== 'unavailable-id') throw e } // someone has that code already: draw another
    }
  }
  async function join(code) {
    const p = await meet();
    return new Promise((done, fail) => {
      p.asked = fail; setTimeout(() => fail({ type: 'timeout' }), 15000);
      const c = p.connect(PREFIX + code, { reliable: true });
      c.on('open', () => { attach(c); changed = true; done() });
    });
  }
  function close() { peer?.destroy(); peer = wire = other = null; note = {}; redo() }
  return { room, host, join, close };
})();
