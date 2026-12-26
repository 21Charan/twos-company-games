// What goes around. Crabs circle a round island, and every crab is always on its way to one of the two frogs.
// Each device settles what happens at its own frog, then hands the crab on, so a slow link never costs you a point.
{
const STEP = 1 / 60, R = 240, BIG = 1.4, MID = SIZE / 2, HOME = [Math.PI, 0], WIN = 5;
const LEAP = 1100, BOUNCE = 830, FALL = 5000, REST = .28, EARLY = .2; // jump, jump off a crab, gravity, pause after landing, how early a tap still counts
const TALL = 36, NIP = 34, LAND = 44;                 // a crab's height, how near it pinches, how near you can land on it
const PACE = 270, FAST = 680, PASS = 1.03, TURN = 1.12; // crab speed: at first, at most, and the gain each time it is jumped or turned
const NEXT = 10, MOST = 3;                                // seconds between new crabs, and how many waves of them
const FONT = '800 {}px Figtree,system-ui,sans-serif', DARK = '#3b2a86', INK = '#2a1d5e';
const KEYS = [['KeyW', 'KeyA', 'KeyS', 'KeyD'], ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- drawing: feet at 0,0 and up is up ----------
function line(g, color, width, ...points) { g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of points) g.lineTo(x, y); g.stroke() }
function drawFrog(g, seat, h = 0, squash = 0, out = false) {
  const skin = TINT[seat], dark = DEEP[seat], air = Math.min(1, h / 40);
  g.save();
  if (out) { g.translate(0, -50); g.rotate(Math.PI) }
  g.scale(1 + squash * .3, 1 - squash * .4);
  for (const s of [-1, 1]) { // legs fold on the ground and stretch in the air
    line(g, dark, 11, [s * 20, -16], [s * (30 - 6 * air), -9 + 6 * air], [s * (24 - 2 * air), -4 + 20 * air]);
    oval(g, s * (29 - 2 * air), -4 + 22 * air, 13, 6, dark);
  }
  oval(g, 0, -25, 32, 25, dark);
  g.save(); g.beginPath(); g.ellipse(0, -25, 32, 25, 0, 0, TAU); g.clip(); oval(g, -3, -29, 32, 25, skin); g.restore();
  oval(g, 0, -17, 19, 14, '#fff1cf');
  for (const s of [-1, 1]) {
    oval(g, s * 16, -47, 13, 13, skin); oval(g, s * 16, -48, 9.5, 10, '#fff');
    if (out) { line(g, INK, 3.5, [s * 16 - 5, -53], [s * 16 + 5, -43]); line(g, INK, 3.5, [s * 16 + 5, -53], [s * 16 - 5, -43]) }
    else { oval(g, s * 15, -47 - 2 * air, 5, 6, INK); oval(g, s * 15 - 1.6, -49.5 - 2 * air, 1.8, 2, '#fff') }
    oval(g, s * 23, -29, 4.5, 3, dark);
  }
  g.strokeStyle = INK; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath();
  if (out) g.arc(0, -23, 7, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -37, 11, Math.PI * .18, Math.PI * .82);
  g.stroke(); g.restore();
}
function drawCrab(g, walk, cross = false, snap = 0) {
  const shell = '#12a594', dark = '#0a7468';
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const k = Math.sin(walk / 7 + i * 2.1 + s) * 4; line(g, dark, 4.5, [s * (10 + i * 5), -11], [s * (21 + i * 5), -12 - i * 2], [s * (24 + i * 6) + k, 0]) }
    line(g, dark, 6, [s * 20, -18], [s * 32, -26]);
    g.save(); g.translate(s * 33, -35); g.rotate(s * (.35 + snap)); const gap = .32 + .25 * Math.abs(Math.sin(walk / 22));
    g.fillStyle = shell; g.beginPath(); g.moveTo(0, 2); g.arc(0, 0, 12, -Math.PI / 2 + gap, -Math.PI / 2 - gap + TAU); g.closePath(); g.fill(); g.restore();
    line(g, dark, 4, [s * 7, -26], [s * 8, -37]);
  }
  oval(g, 0, -17, 26, 15, dark);
  g.save(); g.beginPath(); g.ellipse(0, -17, 26, 15, 0, 0, TAU); g.clip(); oval(g, -2, -20, 26, 15, shell); oval(g, -9, -27, 9, 4, '#5fd3c4'); g.restore();
  for (const s of [-1, 1]) { oval(g, s * 8, -40, 7, 7.5, '#fff'); oval(g, s * 7, -39, 3.2, 4, INK); if (cross) line(g, INK, 4, [s * 15, -50], [s * 3, -45]) }
  g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  if (cross) g.arc(0, -8, 6, Math.PI * 1.2, Math.PI * 1.8); else g.arc(0, -17, 6, Math.PI * .15, Math.PI * .85);
  g.stroke();
}
function drawPalm(g, lean) {
  g.save(); g.rotate(lean);
  g.strokeStyle = '#a8713a'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(12, -40, 2, -84); g.stroke();
  for (const [a, c] of [[-2.75, '#1f8a4c'], [-.4, '#1f8a4c'], [-2.1, '#2fa95f'], [-1.05, '#2fa95f'], [-3.3, '#2fa95f'], [.15, '#2fa95f']]) {
    g.save(); g.translate(2, -86); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(28, -20, 58, 6); g.quadraticCurveTo(28, 2, 0, 0); g.fill(); g.restore();
  }
  oval(g, -3, -80, 6.5, 6.5, '#7a4a1e'); oval(g, 9, -79, 6.5, 6.5, '#8f5a28'); g.restore();
}
function onIsland(g, a, h, r, paint) { g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -r - h); paint(); g.restore() }
function drawIsland(g, r, holes) { // centred on 0,0; the crabs come out of the holes
  for (const a of holes) for (const [d, lean] of [[-.36, -.1], [.33, .12]]) onIsland(g, a + d, 0, r, () => drawPalm(g, lean));
  oval(g, 0, 0, r, r, '#e9b566');
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); oval(g, 0, 0, r - 14, r - 14, '#ffdf9e');
  const s = r / 240; oval(g, 0, 0, 122 * s, 122 * s, '#fbd086'); oval(g, 0, 0, 104 * s, 104 * s, '#4cc0e6'); oval(g, -8 * s, -8 * s, 84 * s, 84 * s, '#6fd2f1');
  for (const [a, d, k] of [[.5, .8, 5], [1.35, .68, 4], [2.2, .84, 4], [2.75, .62, 5], [3.7, .78, 4], [4.3, .6, 5], [5.1, .84, 5], [5.8, .66, 4]]) oval(g, Math.cos(a) * d * r, Math.sin(a) * d * r, k * 1.5, k, '#e9b566');
  for (const [a, d, c] of [[.95, .72, '#ff8d74'], [3.25, .7, '#ff8d74']]) { const x = Math.cos(a) * d * r, y = Math.sin(a) * d * r; for (let i = 0; i < 5; i++) oval(g, x + Math.cos(a + i * TAU / 5) * 9 * s, y + Math.sin(a + i * TAU / 5) * 9 * s, 10 * s, 5.5 * s, c, a + i * TAU / 5) }
  g.restore();
  for (const a of holes) onIsland(g, a, 0, r, () => { oval(g, 0, 5, 66, 16, '#e9b566'); oval(g, 0, 1, 48, 10, '#8a5a2b') });
}
const rings = (g, x, y, k) => { g.fillStyle = '#8f7ff0'; g.fillRect(0, 0, SIZE, SIZE); for (const [r, c] of [[640, '#9988f3'], [500, '#a494f6'], [380, '#b1a3f9']]) oval(g, x, y, r * k, r * k, c) };
const sky = still(c => {
  rings(c, MID, MID, 1);
  for (const [x, y, s] of [[120, 130, 1], [880, 105, .8], [895, 880, 1], [115, 890, .8]]) for (const [a, b, r] of [[-40, 8, 26], [0, -6, 38], [42, 8, 28], [0, 16, 34]]) oval(c, x + a * s, y + b * s, r * s * 1.25, r * s, '#d9d1ff');
});
const board = (g, turn, holes) => { sky(g); g.save(); g.translate(MID, MID); g.rotate(turn); drawIsland(g, R, holes); g.restore() };
const sides = [-Math.PI / 2, Math.PI / 2]; // the two holes sit halfway between the frogs
function arrow(g, points, tip) { line(g, '#fff', 5, ...points); const [x, y] = points.at(-1); g.save(); g.translate(x, y); g.rotate(tip); line(g, '#fff', 5, [-9, -8], [0, 0], [-9, 8]); g.restore() }
function scene(g, paint) { rings(g, 50, 260, .5); oval(g, 50, 262, 182, 182, '#e9b566'); oval(g, 50, 270, 182, 182, '#ffdf9e'); g.save(); g.translate(50, 81); g.scale(.56, .56); paint(); g.restore() }
const curve = (cx, cy, r, from, to) => Array.from({ length: 13 }, (_, i) => [cx + Math.cos(from + (to - from) * i / 12) * r, cy + Math.sin(from + (to - from) * i / 12) * r]);

GAMES.around = {
  title: 'What Goes Around Game', solo: 'solo/what-goes-around.html', line: 'Dodge a crab and it runs round to your friend.',
  target: `First to ${WIN}`, ground: g => board(g, 0, sides),
  steps: [
    ['Jump over a crab. It runs round the island to your friend.', g => scene(g, () => { g.save(); g.translate(8, 1); drawCrab(g, 4); g.restore(); g.save(); g.translate(-14, -76); drawFrog(g, 0, 58); g.restore(); arrow(g, [[50, -14], [74, -10]], .16) })],
    ['Land on a crab to turn it back, faster.', g => scene(g, () => { drawCrab(g, 0, true); g.save(); g.translate(0, -44); drawFrog(g, 1, 0, .25); g.restore(); arrow(g, [[-46, -14], [-74, -10]], Math.PI - .16) })],
    ['If a crab pinches you, your friend gets the point.', g => scene(g, () => { g.save(); g.translate(-28, 4); drawFrog(g, 0, 0, 0, true); g.restore(); g.save(); g.translate(38, 3); drawCrab(g, 9, true, -.5); g.restore() })]
  ],
  alone: g => { board(g, Math.PI / 2, [0]); g.save(); g.translate(MID, MID); onIsland(g, -Math.PI / 2, 0, R, () => { g.scale(BIG, BIG); drawFrog(g, 0) }); g.restore() },
  controls: (online, touch) => online ? (touch ? 'Tap anywhere to jump.' : 'Press Space, or click, to jump.')
    : touch ? 'Red: tap the left half to jump. Yellow: tap the right half.' : 'Red: W key to jump. Yellow: up arrow.',
  poster(g) {
    const r = 215, put = (a, h, paint) => onIsland(g, a, h, r, paint);
    rings(g, 250, 345, .72);
    for (const [x, y, s] of [[60, 56, .6], [446, 46, .7]]) for (const [a, b, q] of [[-40, 8, 26], [0, -6, 38], [42, 8, 28], [0, 16, 34]]) oval(g, x + a * s, y + b * s, q * s * 1.25, q * s, '#d9d1ff');
    g.save(); g.translate(250, 345); put(-1.78, 0, () => drawPalm(g, -.1)); put(-1.45, 0, () => drawPalm(g, .12)); drawIsland(g, r, []);
    put(-2.24, 72, () => { g.scale(1.1, 1.1); drawFrog(g, 0, 72) }); put(-2.2, 0, () => { g.scale(1.1, 1.1); drawCrab(g, 5) });
    put(-1.08, 0, () => { g.scale(1.1, 1.1); drawCrab(g, 20, true) }); put(-.66, 0, () => { g.scale(1.1, 1.1); drawFrog(g, 1) }); g.restore();
  },
  make(ctx) {
    const alone = ctx.local.length === 1, single = ctx.local.filter(Boolean).length === 1, mine = ctx.local.indexOf(true);
    const holes = alone ? [HOME[0] + Math.PI] : sides, turn = single ? -Math.PI / 2 - HOME[mine] : 0; // with a screen to yourself, your frog stands on top
    let frogs = [], crabs = [], round = 0, score = [0, 0], points = 0, phase = 'idle', wait = 0, owed = 0, time = 0, ticks = 0, waves = 0, due = 0, spin = 1, fx = [], claim = null, result = null, sendIn = 0, heard = null;
    const held = new Set();

    const frog = seat => ({ seat, local: ctx.local[seat], h: 0, v: 0, rest: 0, want: 0, safe: 0, hops: 0, push: 0, flat: 0, out: false });
    // to: the frog it reaches next; n: how many frogs have dealt with it; slip: how far the picture still has to slide into place
    const crab = (id, to, n, a, v) => ({ id, to, n, a, v, slip: 0, met: false, walk: 0, age: 0 });
    function reset() { frogs = ctx.local.map((_, i) => frog(i)); crabs = []; claim = result = null; owed = waves = due = 0; fx = [] }
    function newRound(r) {
      reset(); round = r; phase = 'ready'; wait = 1.7; spin = Math.random() < .5 ? 1 : -1;
      ctx.say(alone ? 'Get ready' : `Round ${r}: get ready`);
    }
    function newWave() { // always even: one crab for each frog, the same distance away
      waves++; spin *= -1; due = NEXT;
      if (alone) crabs.push(crab(waves, 0, 0, holes[0], spin * PACE));
      else sides.forEach((a, i) => crabs.push(crab(waves * 2 + i, (i === 0) === (spin < 0) ? 0 : 1, 0, a, spin * PACE)));
      beep(180, 420, .16, 'sine', .14);
    }
    function lift(f, v) { f.v = f.push = v; f.hops++ }
    function hopStep(f) {
      f.want -= STEP; f.safe -= STEP;
      if (f.h > 0 || f.v > 0) {
        f.v -= FALL * STEP; f.h += f.v * STEP;
        if (f.h <= 0) { f.h = f.v = 0; f.rest = REST; f.flat = 1 }
      } else if ((f.rest -= STEP) <= 0 && f.want > 0) { f.want = 0; lift(f, LEAP); beep(260, 540, .11, 'triangle', .16) }
    }
    function handOn(c, gain) { c.n++; c.met = true; if (!alone) c.to = 1 - c.to; c.v = Math.sign(c.v) * Math.min(FAST, Math.abs(c.v) * gain) }
    function step() {
      if (ctx.boss && (due -= STEP) <= 0 && waves < (alone ? MOST + 2 : MOST)) newWave();
      for (const f of frogs) hopStep(f);
      for (const c of crabs) {
        const ahead = wrap(c.a - HOME[c.to]) * R * Math.sign(c.v); // how far past the frog it is; negative while still coming
        if (!frogs[c.to].local && ahead > 130 && ahead < 400) continue; // wait here for news from the other device
        c.a = wrap(c.a + c.v / R * STEP); c.walk += Math.abs(c.v) * STEP; c.age += STEP;
      }
      for (const f of ++ticks % 2 ? frogs : [...frogs].reverse()) if (f.local) {
        const near = [];
        for (const c of crabs) if (c.to === f.seat) {
          const d = wrap(c.a - HOME[f.seat]) * R;
          if (c.met) { if (Math.abs(d) > 150) c.met = false; continue }
          if (Math.abs(d) < LAND) near.push([c, Math.abs(d)]);
          else if (d * Math.sign(c.v) > 0 && Math.abs(d) < 150) { handOn(c, PASS); gain(1, f); beep(900, 1200, .05, 'sine', .08) }
        }
        if (!near.length || f.h > TALL) continue;
        if (f.v < 0) { // came down on it
          for (const [c] of near) { handOn(c, TURN); c.v *= -1; fx.push({ kind: 'puff', a: c.a, t: 0 }); gain(2, f) }
          f.h = TALL; f.safe = .12; lift(f, BOUNCE); beep(520, 170, .1, 'square', .09); beep(700, 1150, .1, 'triangle', .16, .05);
        } else if (f.safe <= 0 && near.some(([, d]) => d < NIP)) return lose(f.seat);
      }
    }
    function gain(n, f) { if (alone) { ctx.score(points += n); if (n > 1) fx.push({ kind: 'text', seat: f.seat, text: '+' + n, t: 0 }) } }
    function lose(seat) {
      if (phase !== 'run') return;
      if (!ctx.boss) { claim = { r: round, l: seat }; phase = 'held'; return }
      score[1 - seat]++; result = { r: round, l: seat, s: [...score] }; settle(result);
    }
    function settle({ l, s }) {
      score = [...s]; phase = 'between'; wait = alone ? 1.1 : 2; frogs[l].out = true;
      fx.push({ kind: 'burst', seat: l, t: 0 }); beep(330, 70, .45, 'sawtooth', .12);
      if (!alone) { ctx.score(...score); ctx.say(`A crab got ${ctx.name(l, true)}`) }
    }
    function press(seat) { if (phase === 'run' && frogs[seat]?.local) frogs[seat].want = EARLY }
    function publish() {
      const f = frogs[mine];
      ctx.send({ r: round, f: [f.hops, f.push], c: crabs.map(c => [c.id, c.to, c.n, +c.a.toFixed(3), Math.round(c.v)]), claim, ...(ctx.boss && { res: result }) });
    }
    const spotOf = (seat, h) => ({ x: MID + Math.cos(HOME[seat] + turn) * (R + h), y: MID + Math.sin(HOME[seat] + turn) * (R + h) });
    return {
      start() { if (ctx.boss) newRound(1); else { reset(); ctx.say('Getting ready') } },
      update(dt) {
        time += dt;
        if (phase === 'ready' && (wait -= dt) <= 0) { phase = 'run'; ctx.say('') }
        if (phase === 'run') { owed += dt; while (owed >= STEP && phase === 'run') { step(); owed -= STEP } }
        if (phase === 'between' && (wait -= dt) <= 0) {
          if (alone || Math.max(...score) >= WIN) { phase = 'done'; ctx.end(score[0] > score[1] ? 0 : 1) }
          else if (ctx.boss) newRound(round + 1);
        }
        if (ctx.online && round && (sendIn -= dt) <= 0) { sendIn = 1 / 15; publish() }
      },
      remote(d) {
        if (d === heard) return; heard = d;
        if (!ctx.boss && d.r > round) newRound(d.r);
        if (d.r !== round) return;
        const f = frogs[1 - mine]; if (d.f[0] > f.hops) { f.hops = d.f[0]; f.v = +d.f[1] || 0 } // replay the friend's jump here
        for (const [id, to, n, a, v] of d.c) { // the version of a crab that more frogs have dealt with is the newer one
          const c = crabs.find(c => c.id === id);
          if (!c) { if (!ctx.boss) crabs.push(crab(id, to ? 1 : 0, n, a, v)) }
          else if (n > c.n) { if (v * c.v < 0) fx.push({ kind: 'puff', a, t: 0 }); Object.assign(c, { to: to ? 1 : 0, n, a, v, slip: wrap(c.a + c.slip - a), met: false }) }
        }
        if (ctx.boss) { if (d.claim?.r === round && phase === 'run') lose(d.claim.l ? 1 : 0) }
        else if (d.res?.r === round && (phase === 'run' || phase === 'held' || phase === 'ready')) settle(d.res);
      },
      key(code, down) {
        const seat = KEYS[0].includes(code) ? 0 : KEYS[1].includes(code) ? 1 : code === 'Space' && single ? mine : -1;
        if (seat < 0) return false;
        if (!down) held.delete(code); else if (!held.has(code)) { held.add(code); press(single ? mine : seat) }
        return true;
      },
      release() { held.clear() },
      pointer(kind, e) { if (kind === 'down') press(single ? mine : e.x < MID ? 0 : 1) },
      draw(g, dt) {
        board(g, turn, holes);
        g.save(); g.translate(MID, MID); g.rotate(turn);
        for (const c of crabs) {
          c.slip *= Math.exp(-12 * dt); const up = Math.min(1, c.age / .25), hurry = Math.abs(c.v) > PACE * 1.3;
          onIsland(g, c.a + c.slip, 0, R, () => { g.scale(BIG * up, BIG * up); if (hurry) for (const k of [0, 1]) oval(g, -Math.sign(c.v) * (48 + k * 16), -8 - k * 5, 8 - k * 3, 6 - k * 2, 'rgba(255,255,255,.75)'); drawCrab(g, c.walk, hurry) });
        }
        for (const f of frogs) { f.flat = Math.max(0, f.flat - dt / REST); onIsland(g, HOME[f.seat], f.h, R, () => { g.scale(BIG, BIG); drawFrog(g, f.seat, f.h, f.flat * .8, f.out) }) }
        fx = fx.filter(f => {
          if ((f.t += dt / (f.kind === 'burst' ? 1 : .5)) >= 1) return false;
          if (f.kind === 'puff') onIsland(g, f.a, 0, R, () => { g.globalAlpha = 1 - f.t; for (const s of [-1, 1]) for (const k of [0, 1]) oval(g, s * (36 + 60 * f.t + k * 16), -10 - k * 18 * f.t, 15 - 10 * f.t, 12 - 8 * f.t, '#fff') });
          g.globalAlpha = 1; return true;
        });
        g.restore();
        for (const f of fx) {
          if (f.kind === 'burst') burst(g, { ...spotOf(f.seat, 30), t: f.t }, TINT[f.seat]);
          else if (f.kind === 'text') { const p = spotOf(f.seat, 150); g.globalAlpha = Math.min(1, 2 - 2 * f.t); label(g, f.text, p.x + 70, p.y + 30 - f.t * 30, 44, FONT, DARK); g.globalAlpha = 1 }
        }
        if (phase === 'ready' && !alone) for (const f of frogs) { const p = spotOf(f.seat, turn ? 122 : 46); label(g, ctx.name(f.seat), p.x, p.y + (turn ? 14 : -84), 40, FONT, DARK) }
      },
      peek: () => ({ phase, round, score, points, frogs, crabs, HOME, R, waves })
    };
  }
};
}
