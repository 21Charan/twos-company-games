// Near miss for two. Whoever shoots works out the whole shot and sends its path and result, so both screens always agree.
{
const SHIP = 38, BALL = 9, SEED = 27, KEEP = 10, SPRING = .8, PULL = 5000, DT = 1 / 120, FLIGHT = 3.2, WIN = 3, EVERY = 4;
const KIND = [['#f7a18a', '#dc7257'], ['#ffe08a', '#e2b347'], ['#fff0cf', '#e3c48f'], ['#a9dcc3', '#78b79b']], SUN = 2, MOON = 3;
const FONT = '800 {}px Figtree,system-ui,sans-serif', DARK = '#0b3a42', EYE = '#0c343b';

let ids = 0;
const planet = (x, y, r, kind) => ({ id: ++ids, x, y, r, kind, ring: Math.random() < .3, tilt: rand(-.5, .5) });
function blocks(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y) < p.r;
}
// Put a saucer on its own side, clear of planets and never with a straight shot at the other one
function place(st, i) {
  let spare = null;
  for (let n = 0; n < 400; n++) {
    const near = rand(.07, .2) * SIZE, s = { x: i ? SIZE - near : near, y: rand(.12, .88) * SIZE };
    if (st.planets.some(p => dist(p, s) < p.r + SHIP + 26)) continue;
    spare = s; if (st.planets.some(p => blocks(p, s, st.ships[1 - i]))) break;
  }
  if (spare) Object.assign(st.ships[i], spare);
}
function fresh(turn) {
  const st = { turn, planets: [planet(SIZE / 2 + rand(-40, 40), SIZE / 2 + rand(-50, 50), 78, SUN)], ships: [0, 1].map(i => ({ x: i ? 880 : 120, y: 500, hits: 0 })) };
  while (st.planets.length < 3) { const p = planet(rand(300, 700), rand(100, 900), 34, MOON); if (st.planets.every(q => dist(p, q) > q.r + 100)) st.planets.push(p) }
  place(st, 0); place(st, 1); return st;
}
const shot = (st, who, { a, p }) => { const v = 240 + 560 * p; return { who, x: st.ships[who].x, y: st.ships[who].y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, away: false, bounced: false } };
function tick(st, b) {
  for (const p of st.planets) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy), f = PULL * p.r * p.r / (d * d * d) * DT; b.vx += dx * f; b.vy += dy * f }
  b.x += b.vx * DT; b.y += b.vy * DT; b.t += DT; b.bounced = false;
  if (b.x < BALL || b.x > SIZE - BALL) { b.vx *= -1; b.x = clamp(b.x, BALL, SIZE - BALL); b.bounced = true }
  if (b.y < BALL || b.y > SIZE - BALL) { b.vy *= -1; b.y = clamp(b.y, BALL, SIZE - BALL); b.bounced = true }
  for (const p of st.planets) {
    const d = dist(p, b); if (d >= p.r + BALL) continue;
    const nx = (b.x - p.x) / d, ny = (b.y - p.y) / d, into = -(b.vx * nx + b.vy * ny);
    b.x = p.x + nx * (p.r + BALL); b.y = p.y + ny * (p.r + BALL);
    if (into <= 0) continue; if (into < 45) return { spent: true };
    b.vx += nx * into * (1 + SPRING); b.vy += ny * into * (1 + SPRING); b.bounced = true;
  }
  for (const i of [0, 1]) { const d = dist(st.ships[i], b); if (i === b.who && !b.away) b.away = d > 75; else if (d < SHIP + BALL) return { ship: i } }
  return b.t > FLIGHT ? { spent: true } : null;
}
// Work out a whole shot: the path to show, and the sky after it
function resolve(st, who, aim) {
  const b = shot(st, who, aim), path = [], knocks = []; let end = null, n = 0;
  while (!end) { if (n % EVERY === 0) path.push(Math.round(b.x), Math.round(b.y)); if (b.bounced) knocks.push(n / EVERY | 0); end = tick(st, b); n++ }
  path.push(Math.round(b.x), Math.round(b.y));
  const next = { turn: 1 - who, planets: st.planets.map(p => ({ ...p })), ships: st.ships.map(s => ({ ...s })) };
  if (end.ship !== undefined) { next.ships[1 - end.ship].hits++; if (next.ships[1 - end.ship].hits < WIN) place(next, end.ship) }
  else {
    for (let k = 0; k < 12; k++) { // nudge the new planet clear of the saucers and the other planets
      for (const q of [...next.planets, ...next.ships]) { const d = dist(b, q) || 1, room = SEED + (q.r ?? SHIP + 14); if (d < room) { b.x = q.x + (b.x - q.x) / d * room; b.y = q.y + (b.y - q.y) / d * room } }
      b.x = clamp(b.x, SEED, SIZE - SEED); b.y = clamp(b.y, SEED, SIZE - SEED);
    }
    next.planets.push(planet(b.x, b.y, SEED, who)); if (next.planets.length > 3 + KEEP) next.planets.splice(3, 1);
  }
  return { mv: { who, path, knocks, hit: end.ship ?? -1 }, next };
}
const pack = st => ({ t: st.turn, p: st.planets.map(p => [p.id, Math.round(p.x), Math.round(p.y), p.r, p.kind, p.ring ? 1 : 0, Math.round(p.tilt * 100)]), h: st.ships.map(s => [Math.round(s.x), Math.round(s.y), s.hits]) });
const unpack = s => ({ turn: s.t ? 1 : 0, planets: s.p.map(([id, x, y, r, kind, ring, tilt]) => ({ id, x, y, r, kind: KIND[kind] ? kind : MOON, ring: !!ring, tilt: tilt / 100 })), ships: s.h.map(([x, y, hits]) => ({ x, y, hits })) });

function eyes(g, x, y, gap, size, at) {
  const a = Math.atan2(at.y - y, at.x - x);
  for (const s of [-1, 1]) { oval(g, x + s * gap, y, size, size * 1.15, '#fff'); oval(g, x + s * gap + Math.cos(a) * size * .42, y + Math.sin(a) * size * .5, size * .52, size * .6, EYE) }
}
function drawPlanet(g, p, r, at, wow) {
  const [base, dark] = KIND[p.kind], ring = (from, to) => { g.strokeStyle = dark; g.lineWidth = r * .16; g.beginPath(); g.ellipse(p.x, p.y, r * 1.55, r * .38, p.tilt, from, to); g.stroke() };
  if (p.ring) ring(Math.PI, TAU);
  oval(g, p.x, p.y, r, r, dark);
  g.save(); g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.clip(); oval(g, p.x - r * .2, p.y - r * .2, r, r, base);
  for (const [x, y, s] of [[-.55, -.5, .17], [.45, -.62, .11], [-.42, .62, .13], [.6, .35, .16]]) oval(g, p.x + x * r, p.y + y * r, r * s, r * s * .8, dark);
  g.restore(); if (p.ring) ring(0, Math.PI);
  eyes(g, p.x, p.y - r * .08, r * .3, r * .2, at);
  g.strokeStyle = EYE; g.lineWidth = Math.max(2, r * .07); g.lineCap = 'round'; g.beginPath();
  if (wow) g.ellipse(p.x, p.y + r * .38, r * .1, r * .13, 0, 0, TAU); else g.arc(p.x, p.y + r * .24, r * .18, .3, Math.PI - .3);
  g.stroke();
}
function drawShip(g, i, x, y, at) {
  g.strokeStyle = '#fff0cf'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 5, y - 41); g.stroke(); oval(g, x + 5, y - 43, 4.5, 4.5, TINT[i]);
  g.save(); g.beginPath(); g.ellipse(x, y - 2, 22, 28, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#c9f0e8'; g.fill(); g.clip();
  oval(g, x, y - 4, 15, 17, TINT[i]); oval(g, x - 13, y - 20, 4, 9, 'rgba(255,255,255,.8)', .5); g.restore();
  eyes(g, x, y - 11, 6, 4.6, at); oval(g, x, y + 5, 39, 13, DEEP[i]);
  g.save(); g.beginPath(); g.ellipse(x, y + 5, 39, 13, 0, 0, TAU); g.clip(); oval(g, x, y, 39, 13, TINT[i]); g.restore();
  for (const k of [-24, -8, 8, 24]) oval(g, x + k, y + 7 - Math.abs(k) * .09, 3.4, 3, '#fff0cf');
}
function dots(g, points, i) { g.strokeStyle = TINT[i]; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.setLineDash([1, 13]); g.beginPath(); for (let k = 0; k < points.length; k += 2) g.lineTo(points[k], points[k + 1]); g.stroke(); g.setLineDash([]) }
function star(c, x, y, r) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, q = k % 2 ? r * .16 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.fill() }
const sky = still(c => {
  const rnd = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(5);
  c.fillStyle = '#12525c'; c.fillRect(0, 0, SIZE, SIZE);
  for (let r = 1100, k = 0; r > 100; r -= 190, k++) oval(c, 720, 300, r, r, k % 2 ? '#155b65' : '#12525c');
  for (let i = 0; i < 65; i++) oval(c, rnd() * SIZE, rnd() * SIZE, 1.6 + rnd() * 1.6, 1.6 + rnd() * 1.6, '#7fb8b4');
  c.fillStyle = '#fff0cf'; for (let i = 0; i < 12; i++) star(c, rnd() * SIZE, rnd() * SIZE, 9 + rnd() * 15);
  c.strokeStyle = '#2b7f86'; c.lineWidth = 12; c.strokeRect(0, 0, SIZE, SIZE);
});

const space = g => { g.fillStyle = '#12525c'; g.fillRect(0, 0, 100, 100); g.fillStyle = '#fff0cf'; star(g, 84, 82, 6); star(g, 14, 16, 5) };

GAMES.miss = {
  title: 'Near Miss Game', solo: 'solo/near-miss.html', line: 'Every miss becomes a planet that bends the next shot.',
  target: 'First to 3', ground: sky,
  steps: [
    ['Take turns shooting at the other saucer.', g => { space(g); g.save(); g.scale(.62, .62); dots(g, [52, 104, 74, 84, 96, 64], 0); drawShip(g, 0, 40, 122, { x: 120, y: 40 }); drawShip(g, 1, 118, 52, { x: 40, y: 120 }); g.restore() }],
    ['Planets pull your shot and bend its path.', g => { space(g); g.save(); g.scale(.62, .62); dots(g, [8, 128, 14, 74, 40, 34, 84, 20, 126, 34, 150, 72], 0); drawPlanet(g, { x: 82, y: 96, kind: SUN }, 40, { x: 150, y: 60 }); g.restore() }],
    ['Every miss becomes a new planet.', g => { space(g); g.save(); g.scale(.62, .62); dots(g, [6, 150, 30, 118, 52, 98], 0); drawPlanet(g, { x: 88, y: 76, kind: 0 }, 38, { x: 0, y: 160 }, true); g.restore() }]
  ],
  controls: (online, touch) => touch ? 'Pull back anywhere on the screen, then let go.' : 'Pull back with the mouse and let go, or use the arrow keys and Enter.',
  poster(g) {
    g.fillStyle = '#12525c'; g.fillRect(0, 0, 500, 310);
    for (let r = 420, k = 0; r > 60; r -= 80, k++) oval(g, 360, 90, r, r, k % 2 ? '#12525c' : '#165d68');
    g.fillStyle = '#fff0cf'; for (const [x, y, r] of [[60, 60, 14], [430, 40, 18], [330, 280, 12], [110, 265, 9]]) star(g, x, y, r);
    const path = []; for (let q = .1; q <= .9; q += .02) path.push((1 - q) ** 2 * 70 + 2 * q * (1 - q) * 210 + q * q * 385, (1 - q) ** 2 * 220 + 2 * q * (1 - q) * -40 + q * q * 105);
    dots(g, path, 0);
    drawPlanet(g, { x: 235, y: 195, kind: SUN }, 62, { x: 385, y: 105 }); drawPlanet(g, { x: 385, y: 100, kind: 0 }, 30, { x: 440, y: 215 });
    drawShip(g, 0, 70, 225, { x: 385, y: 100 }); drawShip(g, 1, 435, 215, { x: 385, y: 100 });
  },
  make(ctx) {
    let st = null, n = 0, phase = 'idle', wait = 0, time = 0, anim = null, fx = [], fading = [], trails = [[], []], aims = [{ a: 0, p: .6 }, { a: Math.PI, p: .6 }], aiming = false, drag = null, shots = 0;
    const size = new Map(); // planets grow into view
    const myTurn = () => phase === 'aim' && ctx.local[st.turn];
    function nextTurn() {
      phase = 'aim'; aiming = false; drag = null;
      ctx.say(ctx.turn(st.turn) + (myTurn() && shots < 2 ? ': pull back, then let go' : ''), st.turn);
    }
    function fire() {
      const { mv, next } = resolve(st, st.turn, aims[st.turn]);
      n++; ctx.send({ n, mv, s: pack(next) }); show(mv, next);
    }
    function show(mv, next) { anim = { mv, next, t: 0, len: (mv.path.length / 2 - 1) * EVERY * DT, heard: 0 }; phase = 'fly'; shots++; aiming = false; ctx.say(''); beep(260, 620, .16, 'triangle', .22) }
    function land() {
      const { mv, next } = anim, was = st; trails[mv.who] = mv.path; anim = null; phase = 'settle'; wait = .9;
      if (mv.hit >= 0) { const at = was.ships[mv.hit]; fx.push({ x: at.x, y: at.y, t: 0, color: TINT[mv.hit], text: mv.hit === mv.who ? 'Own goal!' : 'Hit!' }); beep(620, 60, .45, 'sawtooth', .13); wait = 1.4 }
      else beep(180, 420, .22, 'sine', .25);
      fading.push(...was.planets.filter(p => !next.planets.some(q => q.id === p.id)));
      st = next; ctx.score(st.ships[0].hits, st.ships[1].hits);
    }
    return {
      start() { if (ctx.boss) { st = fresh(ctx.first); n = 1; ctx.send({ n, s: pack(st) }); nextTurn() } else ctx.say('Getting ready') },
      update(dt) {
        time += dt;
        if (phase === 'fly') {
          anim.t += dt;
          while (anim.heard < anim.mv.knocks.length && anim.mv.knocks[anim.heard] * EVERY * DT <= anim.t) { beep(480, 400, .07, 'square', .05); anim.heard++ }
          if (anim.t >= anim.len) land();
        } else if (phase === 'settle' && (wait -= dt) <= 0) {
          const winner = st.ships.findIndex(s => s.hits >= WIN);
          if (winner >= 0) { phase = 'done'; ctx.end(winner, `After ${shots} shots`) } else nextTurn();
        }
      },
      remote(d) {
        if (!(d.n > n) || phase === 'fly' || phase === 'settle') return;
        const next = unpack(d.s), follows = d.n === n + 1 && d.mv && st; n = d.n;
        if (follows) show({ who: d.mv.who ? 1 : 0, path: d.mv.path, knocks: d.mv.knocks, hit: d.mv.hit }, next);
        else { st = next; ctx.score(st.ships[0].hits, st.ships[1].hits); nextTurn() }
      },
      key(code, down) {
        if (!/^(Arrow|Enter|Space)/.test(code)) return false;
        if (!down || !myTurn()) return true; const aim = aims[st.turn];
        if (code === 'Enter' || code === 'Space') { fire(); return true }
        if (code === 'ArrowLeft') aim.a -= .03; if (code === 'ArrowRight') aim.a += .03;
        if (code === 'ArrowUp') aim.p = Math.min(1, aim.p + .02); if (code === 'ArrowDown') aim.p = Math.max(0, aim.p - .02);
        aiming = true; return true;
      },
      release() {},
      pointer(kind, e) {
        if (phase !== 'aim' || !myTurn()) return;
        if (kind === 'down') drag = e;
        else if (kind === 'move' && drag) {
          const dx = drag.cx - e.cx, dy = drag.cy - e.cy, d = Math.hypot(dx, dy), full = Math.min(190, innerWidth * .4);
          aiming = d > 12; if (aiming) aims[st.turn] = { a: Math.atan2(dy, dx), p: clamp((d - 12) / (full - 12), 0, 1) };
        } else if (kind === 'up') { if (drag && aiming) fire(); drag = null } else { drag = null; aiming = false }
      },
      draw(g, dt) {
        sky(g); if (!st) return;
        let ball = null;
        if (anim) {
          const p = anim.mv.path, k = Math.min(p.length / 2 - 1.001, anim.t / (EVERY * DT)), i = Math.floor(k), f = k - i;
          ball = { x: p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, y: p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f, at: i };
        }
        const watched = ball || st.ships[st.turn];
        for (const i of [0, 1]) if (!(anim && anim.mv.who === i)) { g.globalAlpha = .4; dots(g, trails[i], i); g.globalAlpha = 1 }
        if (anim) dots(g, [...anim.mv.path.slice(0, ball.at * 2 + 2), ball.x, ball.y], anim.mv.who);
        fading = fading.filter(p => (size.get(p.id) ?? 0) > 2);
        for (const [list, live] of [[fading, 0], [st.planets, 1]]) for (const p of list) {
          const was = size.get(p.id) ?? BALL, r = was + (p.r * live - was) * Math.min(1, dt * 9); size.set(p.id, r);
          if (r > 1) drawPlanet(g, p, r, watched, ball && dist(ball, p) < p.r + 110);
        }
        for (const i of [0, 1]) {
          const s = st.ships[i];
          if (phase === 'aim' && st.turn === i) { g.strokeStyle = '#fff0cf'; g.lineWidth = 4; g.setLineDash([10, 10]); g.lineDashOffset = -time * 26; g.beginPath(); g.arc(s.x, s.y, 54, 0, TAU); g.stroke(); g.setLineDash([]) }
          drawShip(g, i, s.x, s.y + Math.sin(time * 2.4 + i * 2) * 3, watched === s ? st.ships[1 - i] : watched);
        }
        if (myTurn() && aiming) {
          const aim = aims[st.turn], b = shot(st, st.turn, aim), s = st.ships[st.turn]; let k = 0;
          while (b.t < .42 && !tick(st, b)) if (++k % 6 === 0) oval(g, b.x, b.y, 5.5 - b.t * 6, 5.5 - b.t * 6, '#fff0cf');
          g.strokeStyle = TINT[st.turn]; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(s.x, s.y, 66, aim.a + Math.PI - aim.p * 1.2, aim.a + Math.PI + aim.p * 1.2); g.stroke();
        }
        if (ball) { oval(g, ball.x, ball.y, 11, 11, '#fff0cf'); oval(g, ball.x - 1.5, ball.y - 1.5, 7.5, 7.5, TINT[anim.mv.who]) }
        fx = fx.filter(f => { f.t += dt / 1.2; if (f.t >= 1) return false; burst(g, f, f.color); label(g, f.text, f.x, f.y - 50, 58, FONT, DARK); return true });
      },
      peek: () => ({ phase, st, n, aims, fire, resolve })
    };
  }
};
}
