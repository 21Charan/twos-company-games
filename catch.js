// Catch yourself for two. Each device moves its own player and past selves; seat 0 (ctx.boss) settles mangoes and rounds.
{
const STEP = 1 / 60, LOW = 58, HIGH = SIZE - 58, HIT = 42, EAT = 60, SPEED = 330, TURN = 6.5, GRACE = 1, WIN = 5;
const ROPE = 850, MORE = 170, LONGEST = 2200; // rope at the start, extra per mango, and the most you can have
const FONT = '800 {}px Figtree,system-ui,sans-serif', DARK = '#17402a', SHADE = 'rgba(18,64,34,.35)';

function drawPerson(g, p, seat, isPast) {
  const c = isPast ? { body: '#5a50c4', dark: '#443ba0', foot: '#2b2570' } : { body: '#fff1cf', dark: '#efcd95', foot: '#8a4b22' };
  const hat = isPast ? DEEP[seat] : TINT[seat], band = isPast ? '#2b2570' : seat ? '#7a4a1e' : '#fff1cf';
  const stride = Math.sin(p.walk / 13), bob = Math.abs(stride) * 3, lx = Math.cos(p.a) * 8, ly = Math.sin(p.a) * 5;
  g.save(); g.translate(p.x, p.y);
  if (isPast && p.age < GRACE) g.globalAlpha = .25 + .45 * p.age / GRACE;
  oval(g, 5, 27, 27, 9, SHADE);
  oval(g, -10, 24 - Math.max(0, stride) * 7, 8, 6, c.foot); oval(g, 10, 24 - Math.max(0, -stride) * 7, 8, 6, c.foot);
  g.translate(0, -bob);
  oval(g, 0, 0, 26, 27, c.dark);
  g.save(); g.beginPath(); g.ellipse(0, 0, 26, 27, 0, 0, TAU); g.clip(); oval(g, -6, -6, 26, 27, c.body); g.restore();
  for (const s of [-1, 1]) {
    if (isPast) {
      oval(g, lx + s * 9, ly, 6.5, 7.5, '#fff'); oval(g, lx * 1.3 + s * 9, ly * 1.3 + 1, 3, 3.6, '#1c1850');
      g.strokeStyle = '#1c1850'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx + s * 15, ly - 11); g.lineTo(lx + s * 4, ly - 6); g.stroke();
    } else { oval(g, lx + s * 9, ly, 4, 5.5, '#3a2413'); oval(g, lx + s * 9 - 1.3, ly - 2, 1.4, 1.6, '#fff'); oval(g, lx + s * 16, ly + 8, 4, 2.6, '#f6a585') }
  }
  oval(g, 0, -17, 34, 9, hat);
  g.fillStyle = hat; g.beginPath(); g.moveTo(-18, -18); g.quadraticCurveTo(-17, -42, -6, -40); g.quadraticCurveTo(0, -35, 6, -40); g.quadraticCurveTo(17, -42, 18, -18); g.fill();
  g.strokeStyle = band; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-18, -22); g.quadraticCurveTo(0, -16, 18, -22); g.stroke();
  g.restore();
}
function drawMango(g, { x, y }, time) {
  const lift = Math.sin(time * 4) * 3;
  g.strokeStyle = 'rgba(255,246,214,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 40 + lift, 0, TAU); g.stroke();
  oval(g, x + 4, y + 25, 20, 7, SHADE);
  g.save(); g.translate(x, y - lift); g.rotate(-.35);
  oval(g, 0, 0, 23, 27, '#f0662b');
  g.save(); g.beginPath(); g.ellipse(0, 0, 23, 27, 0, 0, TAU); g.clip(); oval(g, -6, 5, 23, 27, '#ff9a1f'); oval(g, -10, 8, 11, 14, '#ffc042'); g.restore();
  g.strokeStyle = '#6b431d'; g.lineWidth = 4; g.beginPath(); g.moveTo(1, -26); g.lineTo(4, -35); g.stroke();
  g.fillStyle = '#1f7a3a'; g.beginPath(); g.moveTo(4, -32); g.quadraticCurveTo(16, -48, 32, -36); g.quadraticCurveTo(18, -25, 4, -32); g.fill();
  g.restore();
}
const grass = g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 3 ? '#79c354' : '#86cf5f'; g.fillRect(i % 2 * 50, (i >> 1) * 50, 51, 51) } };
function trace(g, points) { g.beginPath(); for (const p of points) g.lineTo(p.x, p.y) }
function drawRope(g, rope, seat, shift) {
  if (rope.length < 2) return;
  g.lineJoin = g.lineCap = 'round'; trace(g, rope);
  g.strokeStyle = seat ? '#8a5a00' : '#7d1d10'; g.lineWidth = 13; g.stroke();
  g.strokeStyle = seat ? '#ffd968' : '#ff8d74'; g.lineWidth = 9; g.stroke();
  g.lineCap = 'butt'; g.setLineDash([4, 9]); g.lineDashOffset = shift; g.strokeStyle = DEEP[seat]; g.stroke(); g.setLineDash([]);
}
const lawn = still(c => {
  const rnd = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(11);
  c.fillStyle = '#1d5c38'; c.fillRect(0, 0, SIZE, SIZE);
  c.save(); c.beginPath(); c.roundRect(30, 30, SIZE - 60, SIZE - 60, 30); c.clip();
  const tile = (SIZE - 60) / 9;
  for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) { c.fillStyle = (x + y) % 2 ? '#86cf5f' : '#79c354'; c.fillRect(30 + x * tile, 30 + y * tile, tile + 1, tile + 1) }
  c.strokeStyle = '#5fab43'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 44; i++) { const x = rnd() * SIZE, y = rnd() * SIZE; for (const d of [-6, 0, 6]) { c.beginPath(); c.moveTo(x + d * .4, y); c.lineTo(x + d, y - 11 + Math.abs(d) * .5); c.stroke() } }
  for (let i = 0; i < 16; i++) { const x = rnd() * SIZE, y = rnd() * SIZE; for (let k = 0; k < 5; k++) oval(c, x + Math.cos(k * TAU / 5) * 6, y + Math.sin(k * TAU / 5) * 6, 4.5, 4.5, '#fff'); oval(c, x, y, 4, 4, '#ffc42e') }
  c.fillStyle = 'rgba(18,64,34,.22)'; c.fillRect(30, 30, SIZE, 16); c.fillRect(30, 30, 16, SIZE); c.restore();
  const bush = (x, y) => { const r = 20 + rnd() * 8; oval(c, x, y, r, r, '#24693f'); oval(c, x - 5, y - 6, r * .68, r * .68, '#32854f') };
  for (let k = 0; k <= SIZE; k += 35) { bush(k, 12); bush(k, SIZE - 12); bush(12, k); bush(SIZE - 12, k) }
});
// Does the newest bit of rope touch an older bit? If so, return the loop it closes.
function closedLoop(rope) {
  const n = rope.length, a = rope[n - 2], b = rope[n - 1], side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  for (let i = n - 14; i >= 0; i--) {
    const c = rope[i], d = rope[i + 1], s1 = side(c, d, a), s2 = side(c, d, b);
    if (s1 * s2 <= 0 && (s1 || s2) && side(a, b, c) * side(a, b, d) <= 0) return rope.slice(i + 1);
  }
  return null;
}
function inside(p, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) hit = !hit }
  return hit;
}
const KEYS = [{ KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }, { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }];

GAMES.catch = {
  title: 'Catch Yourself Game', solo: 'solo/catch-yourself.html', line: 'Rope your rival before a past self gets you.',
  target: 'First to 5', ground: lawn,
  steps: [
    ['Grab mangoes. Your rope gets longer, but a purple copy of you appears.', g => { grass(g); drawMango(g, { x: 50, y: 52 }, 0) }],
    ['Loop your rope around the other player to win the round.', g => {
      grass(g); const loop = []; for (let a = -.5; a < 5.3; a += .15) loop.push({ x: 50 + Math.cos(a) * 38, y: 54 + Math.sin(a) * 34 });
      g.save(); g.translate(50, 54); g.scale(.62, .62); drawRope(g, loop.map(p => ({ x: (p.x - 50) / .62, y: (p.y - 54) / .62 })), 0, 0); drawPerson(g, { x: 0, y: 4, a: 1, walk: 0 }, 1); drawPerson(g, { x: 52, y: -38, a: 2.4, walk: 8 }, 0); g.restore();
    }],
    ['Touch any purple copy and you lose the round.', g => { grass(g); drawPerson(g, { x: 50, y: 56, a: 2.6, walk: 6, age: 9 }, 0, true) }]
  ],
  controls: (online, touch) => online ? (touch ? 'Drag your finger to steer.' : 'Steer with the mouse or the arrow keys.')
    : touch ? 'Red: drag on the bottom half. Yellow: drag on the top half.' : 'Red: W A S D keys. Yellow: arrow keys.',
  poster(g) {
    for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) { g.fillStyle = (x + y) % 2 ? '#86cf5f' : '#79c354'; g.fillRect(x * 63, y * 63, 64, 64) }
    const loop = []; for (let a = -.4; a < 5.4; a += .08) loop.push({ x: 250 + Math.cos(a) * 165, y: 165 + Math.sin(a) * 105 });
    drawRope(g, loop, 0, 0); const end = loop.at(-1);
    for (const [x, y, a, s] of [[195, 135, .4, 0], [250, 205, 3.6, 1]]) drawPerson(g, { x, y, a, walk: 9, age: 9 }, s, true);
    drawPerson(g, { x: 320, y: 155, a: 2.6, walk: 14 }, 1); drawPerson(g, { x: end.x, y: end.y, a: .4, walk: 4 }, 0); drawMango(g, { x: 455, y: 235 }, 0);
  },
  make(ctx) {
    const mine = ctx.local.indexOf(true);
    let runners = [], mango = { no: 0, gone: true }, round = 0, score = [0, 0], phase = 'idle', wait = 0, owed = 0, time = 0, fx = [], roped = [], claim = null, result = null, ate = 0, sendIn = 0, ticks = 0, heard = null;
    const held = new Set(), drags = new Map(); let mouse = null;

    const runner = seat => ({ seat, local: ctx.local[seat], x: seat ? 790 : 210, y: 500, a: seat ? Math.PI / 2 : -Math.PI / 2, walk: 0, rope: [], len: 0, max: ROPE, route: [], past: [], eaten: 0 });
    function newRound(r) {
      round = r; runners = [runner(0), runner(1)]; roped = []; claim = result = null; phase = 'ready'; wait = 1.7; owed = 0; fx = [];
      if (ctx.boss) newMango();
      ctx.say(`Round ${r}: get ready`);
    }
    function newMango() {
      let m; do m = { x: rand(130, SIZE - 130), y: rand(130, SIZE - 130) }; while (runners.some(r => dist(r, m) < 280));
      mango = { ...m, no: mango.no + 1 };
    }
    function steer(seat) {
      let x = 0, y = 0;
      for (const k of held) for (const s of [0, 1]) if (KEYS[s][k] && (ctx.online || s === seat)) { x += KEYS[s][k][0]; y += KEYS[s][k][1] }
      if (x || y) return Math.atan2(y, x);
      for (const d of drags.values()) if (d.seat === seat && d.a !== null) return d.a;
      if (ctx.online && mouse && dist(mouse, runners[seat]) > 20) return Math.atan2(mouse.y - runners[seat].y, mouse.x - runners[seat].x);
      return null;
    }
    function step() {
      const order = ++ticks % 2 ? runners : [runners[1], runners[0]]; // take turns going first, so neither player has an edge
      for (const me of order) if (me.local) {
        const want = steer(me.seat);
        if (want !== null) me.a += clamp(Math.atan2(Math.sin(want - me.a), Math.cos(want - me.a)), -TURN * STEP, TURN * STEP);
        const v = SPEED * STEP, last = me.rope.at(-1);
        me.x = clamp(me.x + Math.cos(me.a) * v, LOW, HIGH); me.y = clamp(me.y + Math.sin(me.a) * v, LOW, HIGH); me.walk += v;
        me.route.push({ x: me.x, y: me.y });
        const moved = last ? dist(me, last) : 9;
        if (moved > 1) {
          me.rope.push({ x: me.x, y: me.y }); if (last) me.len += moved;
          while (me.len > me.max) { me.len -= dist(me.rope[0], me.rope[1]); me.rope.shift() }
          const loop = me.rope.length > 15 && closedLoop(me.rope);
          if (loop) lasso(me, loop);
        }
        const pace = Math.min(.9, .4 + me.eaten * .03);
        for (const p of me.past) {
          const x = p.x, y = p.y, end = p.route.length - 1;
          p.i = clamp(p.i + p.dir * pace, 0, end); if (p.i === 0 || p.i === end) p.dir *= -1;
          const k = Math.floor(p.i), a = p.route[k], b = p.route[Math.min(k + 1, end)], part = p.i - k;
          p.x = a.x + (b.x - a.x) * part; p.y = a.y + (b.y - a.y) * part; stroll(p, x, y);
        }
        if (!mango.gone && dist(me, mango) < EAT) {
          me.eaten++; me.max = Math.min(LONGEST, me.max + MORE); ate = mango.no;
          fx.push({ kind: 'text', x: mango.x, y: mango.y - 40, t: 0, text: 'Longer rope' });
          me.past.push({ n: me.eaten, route: me.route, i: 0, dir: 1, x: me.route[0].x, y: me.route[0].y, a: 0, walk: 0, age: 0 }); me.route = [{ x: me.x, y: me.y }];
          beep(520, 800, .1, 'triangle', .2); beep(190, 330, .22, 'sine', .22, .1);
          if (ctx.boss) newMango(); else mango.gone = true;
        }
      }
      for (const me of order) if (me.local && phase === 'run') for (const o of runners) for (const p of o.past) if (p.age > GRACE && dist(p, me) < HIT) return lose(me.seat, 'touch');
    }
    function stroll(p, x, y) { const d = Math.hypot(p.x - x, p.y - y); if (d > .4) p.a = Math.atan2(p.y - y, p.x - x); p.walk += d; p.age += STEP }
    function lasso(me, loop) {
      me.rope = [{ x: me.x, y: me.y }]; me.len = 0; let won = 0;
      for (const o of runners) o.past = o.past.filter(p => {
        if (!inside(p, loop)) return true;
        won++; fx.push({ kind: 'puff', x: p.x, y: p.y, t: 0 }); if (!o.local) roped.push(p.n);
      });
      const rival = runners[1 - me.seat], got = inside(rival, loop);
      fx.push({ kind: 'loop', loop, t: 0, won: won || got });
      for (let i = 0; i < won; i++) beep(440 * 1.19 ** i, 660 * 1.19 ** i, .13, 'triangle', .2, i * .07);
      if (got) lose(rival.seat, 'rope');
    }
    function lose(seat, why) {
      if (phase !== 'run') return;
      if (!ctx.boss) { claim = { r: round, l: seat, w: why }; phase = 'held'; return }
      score[1 - seat]++; result = { r: round, l: seat, w: why, s: [...score] }; settle(result);
    }
    function settle({ l, w, s }) {
      score = [...s]; phase = 'between'; wait = 2.3; ctx.score(...score);
      fx.push({ kind: 'burst', x: runners[l].x, y: runners[l].y, t: 0, color: TINT[l] });
      ctx.say(w === 'rope' ? `${ctx.name(1 - l)} roped ${ctx.name(l, true)}` : `${ctx.name(l)} ran into a past self`);
      beep(330, 70, .45, 'sawtooth', .12);
    }
    const flat = rope => { const out = []; for (let i = 0; i < rope.length; i += 9) out.push(Math.round(rope[i].x), Math.round(rope[i].y)); return out };
    function publish() {
      const me = runners[mine];
      ctx.send({ r: round, x: Math.round(me.x), y: Math.round(me.y), a: +me.a.toFixed(2), rp: flat(me.rope), pa: me.past.map(p => [p.n, Math.round(p.x), Math.round(p.y)]), gone: roped, ate, claim, ...(ctx.boss && { mg: [mango.no, mango.x | 0, mango.y | 0], res: result }) });
    }
    return {
      start() { if (ctx.boss) newRound(1); else { runners = [runner(0), runner(1)]; ctx.say('Getting ready') } },
      update(dt) {
        time += dt;
        for (const r of runners) if (!r.local && r.to) { // glide the other device's player between updates
          const k = Math.min(1, dt * 14), x = r.x, y = r.y;
          r.x += (r.to.x - r.x) * k; r.y += (r.to.y - r.y) * k; r.a = r.to.a; r.walk += Math.hypot(r.x - x, r.y - y);
          for (const p of r.past) { const px = p.x, py = p.y; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; const d = Math.hypot(p.x - px, p.y - py); if (d > .4) p.a = Math.atan2(p.y - py, p.x - px); p.walk += d; p.age += dt }
        }
        if (phase === 'ready' && (wait -= dt) <= 0) { phase = 'run'; ctx.say('') }
        if (phase === 'run') { owed += dt; while (owed >= STEP && phase === 'run') { step(); owed -= STEP } }
        if (phase === 'between' && (wait -= dt) <= 0) {
          if (Math.max(...score) >= WIN) { phase = 'done'; ctx.end(score[0] > score[1] ? 0 : 1) }
          else if (ctx.boss) newRound(round + 1);
        }
        if (ctx.online && round && (sendIn -= dt) <= 0) { sendIn = 1 / 15; publish() }
      },
      remote(d) {
        if (d === heard) return; heard = d;
        if (!ctx.boss && d.r > round) newRound(d.r);
        if (d.r !== round) return;
        const o = runners[1 - mine], me = runners[mine];
        o.to = { x: +d.x || 0, y: +d.y || 0, a: +d.a || 0 }; if (Math.hypot(o.to.x - o.x, o.to.y - o.y) > 200) { o.x = o.to.x; o.y = o.to.y }
        o.rope = []; for (let i = 0; i < d.rp.length; i += 2) o.rope.push({ x: d.rp[i], y: d.rp[i + 1] });
        const old = new Map(o.past.map(p => [p.n, p]));
        o.past = d.pa.filter(([n]) => !roped.includes(n)).map(([n, x, y]) => Object.assign(old.get(n) ?? { n, x, y, a: 0, walk: 0, age: 0 }, { tx: x, ty: y }));
        me.past = me.past.filter(p => { if (!d.gone.includes(p.n)) return true; fx.push({ kind: 'puff', x: p.x, y: p.y, t: 0 }) });
        if (ctx.boss) {
          if (d.ate >= mango.no) newMango();
          if (d.claim?.r === round && phase === 'run') lose(d.claim.l ? 1 : 0, d.claim.w);
        } else {
          if (d.mg[0] > mango.no) mango = { no: d.mg[0], x: d.mg[1], y: d.mg[2], gone: d.mg[0] <= ate };
          if (d.res?.r === round && (phase === 'run' || phase === 'held' || phase === 'ready')) settle(d.res);
        }
      },
      key(code, down) { if (!KEYS[0][code] && !KEYS[1][code]) return false; down ? held.add(code) : held.delete(code); if (down) mouse = null; return true },
      release() { held.clear() },
      pointer(kind, e) {
        if (e.mouse) { if (kind === 'move') mouse = e; return }
        if (kind === 'down') drags.set(e.id, { seat: ctx.online ? mine : e.y < SIZE / 2 ? 1 : 0, x: e.cx, y: e.cy, a: null });
        else if (kind === 'move') {
          const d = drags.get(e.id); if (!d) return;
          const dx = e.cx - d.x, dy = e.cy - d.y, far = Math.hypot(dx, dy);
          if (far > 8) d.a = Math.atan2(dy, dx);
          if (far > 44) { d.x = e.cx - dx / far * 44; d.y = e.cy - dy / far * 44 }
        } else drags.delete(e.id);
      },
      draw(g, dt) {
        lawn(g);
        for (const r of runners) drawRope(g, r.local ? r.rope : [...r.rope, r], r.seat, r.len);
        if (!mango.gone) drawMango(g, mango, time);
        const all = runners.flatMap(r => [[r, r.seat, false], ...r.past.map(p => [p, r.seat, true])]).sort((a, b) => a[0].y - b[0].y);
        for (const [p, seat, old] of all) drawPerson(g, p, seat, old);
        if (phase === 'ready') for (const r of runners) label(g, ctx.name(r.seat), r.x, r.y - 58, 38, FONT, DARK);
        fx = fx.filter(f => {
          f.t += dt / (f.kind === 'loop' ? .45 : f.kind === 'puff' ? .5 : 1); if (f.t >= 1) return false;
          if (f.kind === 'burst') burst(g, f, f.color);
          else if (f.kind === 'loop') { trace(g, f.loop); g.closePath(); g.globalAlpha = (1 - f.t) * (f.won ? .75 : .25); g.fillStyle = '#fff4d6'; g.fill() }
          else if (f.kind === 'puff') { g.globalAlpha = 1 - f.t; for (let i = 0; i < 7; i++) oval(g, f.x + Math.cos(i * .9) * 52 * f.t, f.y + Math.sin(i * .9) * 52 * f.t, 17 - 8 * f.t, 17 - 8 * f.t, i % 2 ? '#fff' : '#8d84ea') }
          else { g.globalAlpha = Math.min(1, 2 - 2 * f.t); label(g, f.text, f.x, f.y - f.t * 40, 32, FONT, DARK) }
          g.globalAlpha = 1; return true;
        });
      },
      peek: () => ({ phase, round, score, runners, mango, held })
    };
  }
};
}
