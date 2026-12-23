// Full stop for two: hens take turns, and only moves are sent, because every board follows the same rules on both screens.
{
const N = 7, T = SIZE / 7, U = T / 100, WIN = 4, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const HEN = [['#ea6a50', '#c0452e', '#f48d76'], ['#ffd45c', '#dba02a', '#ffe697']], EGG = [['#ffdcd2', '#efb3a3'], ['#fff2bd', '#e8cf7d']];
const DARK = '#3a1410', SHADE = 'rgba(20,60,90,.28)';
// 1 and 2 are the hens, # a hay bale, c corn. Each board looks the same turned half round, and was tested
// with simulated games so that going first is no advantage.
const BOARDS = [
  '#c....1...c.c..#...#....c....#...#..c.c...2....c#',
  '..c.c2#...........c.....c.....c...........#1c.c..',
  'c....c......c...##..2...c...1..##...c......c....c',
  '#...#.2.....c......c..#ccc#..c......c.....1.#...#',
  '...c.......c#2#.c..#....c....#..c.#1#c.......c...',
  '...c..c1..c........#..#.c.#..#........c..2c..c...',
  '.##...c.2##.....c..c....c....c..c.....##1.c...##.',
  '2.........#...c.##c.c...c...c.c##.c...#.........1',
  '..1....#.#......c#.c#c..c..c#c.#c......#.#....2..',
  '..c....1#.......c..#c...c...c#..c.......#2....c..',
  '..c....c....#1##..c.....c.....c..##2#....c....c..',
  '....#..c......2.cc..###.c.###..cc.1......c..#....',
  '...#...c...##.1.#.cc....c....cc.#.2.##...c...#...',
  '..##.c......2..c..c.....c.....c..c..1......c.##..',
  '#c.##.#...c...2....c...#c#...c....1...c...#.##.c#',
  '.c..1c....#.....c.##....c....##.c.....#....c2..c.',
  'cc2.............c#...#..c..#...#c.............1cc',
  '.......1...c..c...c..##.c.##..c...c..c...2.......',
  '.c...........1.c#.#.c...c...c.#.#c.2...........c.',
  '....#.#.c.....2..#c.c...c...c.c#..1.....c.#.#....'
];
const mid = i => ({ x: (i % N + .5) * T, y: (Math.floor(i / N) + .5) * T });
function read(b) { const map = [...BOARDS[b]]; return { bales: new Set(map.flatMap((c, i) => c === '#' ? [i] : [])), corn: map.flatMap((c, i) => c === 'c' ? [i] : []), hens: [map.indexOf('1'), map.indexOf('2')] } }
function roll(map, st, who, d) {
  const from = st.hens[who], got = []; let x = from % N, y = Math.floor(from / N);
  for (;;) {
    const a = x + DIRS[d][0], c = y + DIRS[d][1], i = c * N + a;
    if (a < 0 || c < 0 || a >= N || c >= N || map.bales.has(i) || i === st.hens[1 - who] || st.eggs.some(e => e[0] === i)) break;
    x = a; y = c; const k = map.corn.indexOf(i); if (k >= 0 && st.got[k] < 0) got.push(k);
  }
  const to = y * N + x; return to === from ? null : { who, d, from, to, got };
}
const canMove = (map, st, who) => [0, 1, 2, 3].some(d => roll(map, st, who, d));
const count = (st, who) => st.got.filter(w => w === who).length;
function apply(map, st, mv) {
  const next = { ...st, hens: st.hens.map((h, i) => i === mv.who ? mv.to : h), eggs: [...st.eggs, [mv.from, mv.who]], got: st.got.map((w, k) => mv.got.includes(k) ? mv.who : w) };
  next.turn = canMove(map, next, 1 - mv.who) ? 1 - mv.who : canMove(map, next, mv.who) ? mv.who : -1;
  return next;
}

function drawBale(g, x, y) {
  box(g, x - 38, y - 22, 88, 66, 12, SHADE); box(g, x - 44, y - 36, 88, 74, 12, '#c98518'); box(g, x - 44, y - 40, 88, 58, 12, '#f4b92f');
  g.strokeStyle = '#dc9b1f'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
  for (const [a, b, c] of [[-34, -26, -14], [-4, -30, 12], [18, -22, 34], [-30, -8, -12], [2, -10, 16], [-36, 8, -18], [20, 4, 36], [-6, 8, 8]]) { g.moveTo(x + a, y + b); g.lineTo(x + c, y + b + 3) }
  g.stroke(); g.strokeStyle = '#8f4a1c'; g.lineWidth = 5; g.beginPath(); for (const k of [-20, 20]) { g.moveTo(x + k, y - 39); g.lineTo(x + k, y + 36) } g.stroke();
}
function drawCorn(g, x, y) {
  oval(g, x + 4, y + 34, 20, 6, SHADE); g.save(); g.translate(x, y); g.rotate(.32); oval(g, 0, -8, 15, 30, '#e8a90c');
  g.save(); g.beginPath(); g.ellipse(0, -8, 15, 30, 0, 0, TAU); g.clip(); oval(g, -4, -9, 15, 30, '#ffd21f'); for (let r = -34; r < 22; r += 9) for (const c of [-9, 0, 9]) oval(g, c, r, 3, 3, '#fff0a0'); g.restore();
  for (const [s, c] of [[-1, '#3f9b45'], [1, '#2f7f38']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(s * 30, 20, s * 20, -14); g.quadraticCurveTo(s * 8, 6, 0, 30); g.fill() }
  g.restore();
}
function drawEgg(g, x, y, who, size, hatch) {
  const [base, dark] = EGG[who];
  oval(g, x + 4, y + 26, 22 * size, 7 * size, SHADE); g.save(); g.translate(x, y + 28); g.scale(size, size);
  if (hatch > 0) {
    const up = Math.min(1, hatch * 4), hop = Math.abs(Math.sin(hatch * 7)) * 5 * up;
    g.save(); g.translate(0, -hop); oval(g, 0, -14 - 14 * up, 19, 19, HEN[who][1]); oval(g, -3, -16 - 14 * up, 16, 16, HEN[who][2]);
    for (const s of [-1, 1]) oval(g, s * 7, -19 - 14 * up, 2.8, 3.4, DARK);
    g.fillStyle = '#f07a1a'; g.beginPath(); g.moveTo(-5, -13 - 14 * up); g.lineTo(5, -13 - 14 * up); g.lineTo(0, -6 - 14 * up); g.fill(); g.restore();
    g.fillStyle = base; g.beginPath(); g.moveTo(-21, -20); for (let i = 1; i <= 6; i++) g.lineTo(-21 + i * 7, i % 2 ? -12 : -20); g.quadraticCurveTo(22, 1, 0, 1); g.quadraticCurveTo(-22, 1, -21, -20); g.fill();
  } else {
    g.beginPath(); g.moveTo(0, -56); g.bezierCurveTo(16, -56, 24, -34, 24, -20); g.bezierCurveTo(24, -5, 13, 1, 0, 1); g.bezierCurveTo(-13, 1, -24, -5, -24, -20); g.bezierCurveTo(-24, -34, -16, -56, 0, -56);
    g.fillStyle = dark; g.fill(); g.save(); g.clip(); oval(g, -6, -30, 24, 30, base); for (const [a, b, r] of [[-9, -36, 4.5], [7, -26, 5], [-6, -13, 4], [12, -42, 3], [13, -10, 3]]) oval(g, a, b, r, r, DEEP[who]); g.restore();
  }
  g.restore();
}
function drawHen(g, x, y, who, face, lean = 0, squash = 0, flap = 0) {
  const [body, dark, light] = HEN[who];
  g.save(); g.translate(x, y + 40); oval(g, 5, 1, 34, 8, SHADE); g.rotate(lean); g.scale(face * (1 + squash * .5), 1 - squash);
  g.strokeStyle = '#f07a1a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -14); g.lineTo(-8, -30); g.moveTo(13, -14); g.lineTo(10, -30); g.stroke();
  for (const k of [-20, 5]) { box(g, k, -19, 20, 12, 5, '#fff6e0'); for (const w of [4, 16]) { oval(g, k + w, -4, 5, 5, DARK); oval(g, k + w, -4, 2, 2, '#fff6e0') } }
  for (const [a, b, r] of [[-33, -62, -.9], [-37, -53, -.5], [-35, -45, -.1]]) oval(g, a, b, 16, 7, dark, -r - 1.2);
  oval(g, 0, -45, 33, 25, dark); oval(g, 17, -62, 15, 21, dark, .25);
  g.save(); g.beginPath(); g.ellipse(0, -45, 33, 25, 0, 0, TAU); g.clip(); oval(g, -2, -51, 33, 24, body); g.restore();
  for (const [a, b] of [[10, -88], [19, -91], [27, -86]]) oval(g, a, b, 6.5, 7.5, '#c9202a');
  oval(g, 33, -58, 5, 8, '#c9202a'); oval(g, 16, -62, 14, 20, body, .25); oval(g, 20, -72, 15, 14, body);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, -77); g.lineTo(48, -70); g.lineTo(32, -65); g.fill(); g.fillStyle = '#f7941d'; g.beginPath(); g.moveTo(33, -76); g.lineTo(46, -70); g.lineTo(33, -66); g.fill();
  oval(g, 25, -75, 5, 5.6, '#fff'); oval(g, 26, -75, 3, 3.8, DARK);
  g.save(); g.translate(8, -48); g.rotate(flap); oval(g, -14, 2, 19, 12, dark); oval(g, -14, 0, 18, 10, light); g.restore(); g.restore();
}
const rink = still(c => {
  for (let i = 0; i < N * N; i++) { c.fillStyle = i % 2 ? '#93d8f2' : '#82cbe9'; c.fillRect(i % N * T, Math.floor(i / N) * T, T + 1, T + 1) }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 10; const m = SIZE / 2; c.beginPath(); c.arc(m, m, 171, 0, TAU); c.moveTo(m, 0); c.lineTo(m, m - 171); c.moveTo(m, m + 171); c.lineTo(m, SIZE); c.stroke();
});
const KEYS = { ArrowRight: 0, KeyD: 0, ArrowDown: 1, KeyS: 1, ArrowLeft: 2, KeyA: 2, ArrowUp: 3, KeyW: 3 };
const toward = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 0 : 2) : (y > 0 ? 1 : 3);

const ice = g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 3 ? '#82cbe9' : '#93d8f2'; g.fillRect(i % 2 * 50, (i >> 1) * 50, 51, 51) } };

GAMES.stop = {
  title: 'Full Stop Game', solo: 'solo/full-stop.html', line: 'Two hens on skates, no brakes, and eggs everywhere.',
  target: 'First to 4', ground: rink,
  steps: [
    ['Take turns rolling. Your hen only stops when she hits something.', g => { ice(g); g.save(); g.scale(.7, .7); drawBale(g, 122, 82); drawHen(g, 48, 84, 0, 1, -.16); g.restore() }],
    ['Every stop leaves an egg that blocks both hens.', g => { ice(g); drawEgg(g, 50, 62, 0, 1.15, 0) }],
    ['Roll over the corn to collect it.', g => { ice(g); drawCorn(g, 50, 56) }]
  ],
  controls: (online, touch) => touch ? 'Swipe the way you want to roll.' : 'Press an arrow key, or drag with the mouse.',
  poster(g) {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#93d8f2' : '#82cbe9'; g.fillRect(x * 100, y * 104, 101, 105) }
    drawBale(g, 50, 56); drawEgg(g, 250, 56, 1, 1, 0); drawCorn(g, 450, 56); drawEgg(g, 50, 262, 0, 1, 0); drawBale(g, 450, 262); drawHen(g, 155, 166, 0, 1); drawHen(g, 345, 166, 1, -1);
  },
  make(ctx) {
    let map = null, st = null, n = 0, phase = 'idle', time = 0, ride = null, wait = 0, over = 0, face = [1, -1], bump = [-9, -9], swipe = null, moves = 0;
    const myTurn = () => phase === 'turn' && ctx.local[st.turn];
    const pack = () => ({ b: st.b, h: st.hens, e: st.eggs, g: st.got, t: st.turn });
    const scores = () => ctx.score(count(st, 0), count(st, 1));
    function nextTurn(last = -1) {
      phase = 'turn';
      ctx.say(last === st.turn ? `${ctx.name(1 - last)} can't move. ${ctx.turn(last)} again` : ctx.turn(st.turn), st.turn);
    }
    function go(d) {
      if (!myTurn()) return;
      if (DIRS[d][0]) face[st.turn] = DIRS[d][0];
      const mv = roll(map, st, st.turn, d);
      if (!mv) { bump[st.turn] = time; beep(150, 110, .08, 'square', .06); return }
      const next = apply(map, st, mv); n++; show(mv, next); ctx.send({ n, d, w: mv.who, s: { b: next.b, h: next.hens, e: next.eggs, g: next.got, t: next.turn } });
    }
    function show(mv, next) {
      const steps = Math.abs(mv.to % N - mv.from % N) + Math.abs(Math.floor(mv.to / N) - Math.floor(mv.from / N));
      if (DIRS[mv.d][0]) face[mv.who] = DIRS[mv.d][0];
      ride = { mv, next, t: 0, len: .1 + steps * .06, steps, took: [] }; phase = 'ride'; moves++; ctx.say(''); beep(210, 330, ride.len, 'triangle', .1);
    }
    function arrive() {
      const { mv, next } = ride; st = next; ride = null; bump[mv.who] = time; scores(); beep(170, 120, .07, 'square', .07); beep(600, 950, .08, 'sine', .16, .06);
      if (count(st, mv.who) >= WIN || st.turn < 0) { phase = 'over'; over = time; wait = 2.2; st.eggs.slice(0, 12).forEach((_, i) => beep(700 + i * 70, 1100 + i * 70, .09, 'sine', .16, .3 + i * .09)) }
      else nextTurn(mv.who);
    }
    function load(s) { map = read(s.b); st = { b: s.b, hens: s.h, eggs: s.e, got: s.g, turn: s.t } }
    return {
      start() {
        if (!ctx.boss) return ctx.say('Getting ready');
        const b = Math.floor(Math.random() * BOARDS.length); map = read(b); st = { b, hens: map.hens, eggs: [], got: map.corn.map(() => -1), turn: ctx.first };
        n = 1; ctx.send({ n, s: pack() }); nextTurn();
      },
      update(dt) {
        time += dt;
        if (ride && (ride.t += dt) >= ride.len) arrive();
        if (phase === 'over' && (wait -= dt) <= 0) {
          phase = 'done'; const a = count(st, 0), b = count(st, 1);
          ctx.end(a > b ? 0 : b > a ? 1 : -1, st.turn < 0 && Math.max(a, b) < WIN ? 'Nobody could move any more' : `After ${moves} moves`);
        }
      },
      remote(d) {
        if (!(d.n > n) || phase === 'ride' || !BOARDS[d.s.b]) return;
        const follows = d.n === n + 1 && d.d !== undefined && st; n = d.n;
        const mv = follows && roll(map, st, d.w ? 1 : 0, d.d & 3);
        if (mv) show(mv, apply(map, st, mv)); else { load(d.s); scores(); if (st.turn >= 0) nextTurn(); else { phase = 'over'; over = time; wait = 1 } }
      },
      key(code, down) { if (!(code in KEYS)) return false; if (down) go(KEYS[code]); return true },
      release() {},
      pointer(kind, e) {
        if (kind === 'down') swipe = { ...e, used: false };
        else if (kind === 'move' && swipe && !swipe.used) { const x = e.cx - swipe.cx, y = e.cy - swipe.cy; if (Math.hypot(x, y) > 26) { swipe.used = true; go(toward(x, y)) } }
        else if (kind === 'up') { if (swipe && !swipe.used && myTurn() && e.on) { const h = mid(st.hens[st.turn]), x = e.x - h.x, y = e.y - h.y; if (Math.hypot(x, y) > T / 2) go(toward(x, y)) } swipe = null }
        else if (kind === 'cancel') swipe = null;
      },
      draw(g) {
        rink(g); if (!st) return;
        const rows = Array.from({ length: N }, () => []), put = (y, f) => rows[clamp(Math.floor(y / T), 0, N - 1)].push(f), shown = ride ? ride.next : st;
        const at = (x, y, f) => put(y, () => { g.save(); g.translate(x, y); g.scale(U, U); f(); g.restore() });
        const hens = st.hens.map(mid); let k = 1;
        if (ride) {
          k = Math.min(1, ride.t / ride.len); const a = mid(ride.mv.from), b = mid(ride.mv.to), h = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; hens[ride.mv.who] = h;
          for (const c of ride.mv.got) if (!ride.took.includes(c) && dist(h, mid(map.corn[c])) < T * .45) { ride.took.push(c); beep(880, 1320, .09, 'triangle', .2) }
        }
        for (const i of map.bales) { const p = mid(i); at(p.x, p.y, () => drawBale(g, 0, 0)) }
        map.corn.forEach((c, i) => { if (st.got[i] < 0 && !ride?.took.includes(i)) { const p = mid(c); at(p.x, p.y, () => drawCorn(g, 0, Math.sin(time * 3 + c) * 2.5)) } });
        shown.eggs.forEach(([i, who], j) => { const p = mid(i), fresh = ride && ride.mv.from === i; at(p.x, p.y, () => drawEgg(g, 0, 0, who ? 1 : 0, fresh ? Math.min(1, k * ride.steps) : 1, phase === 'over' || phase === 'done' ? time - over - .3 - j * .09 : 0)) });
        hens.forEach((h, i) => {
          const rolling = ride?.mv.who === i, since = time - bump[i], squash = since < .22 ? Math.sin(since / .22 * Math.PI) * .16 : 0;
          if (phase === 'turn' && st.turn === i) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.setLineDash([14, 12]); g.lineDashOffset = -time * 30; g.beginPath(); g.ellipse(h.x, h.y + 44, 62, 24, 0, 0, TAU); g.stroke(); g.setLineDash([]) }
          at(h.x, h.y, () => drawHen(g, 0, 0, i, face[i], rolling ? DIRS[ride.mv.d][0] * -.16 : 0, squash, rolling ? .5 + Math.sin(time * 40) * .25 : 0));
        });
        for (const row of rows) for (const f of row) f();
      },
      peek: () => ({ phase, st, map, go, legal: () => [0, 1, 2, 3].filter(d => roll(map, st, st.turn, d)), roll: d => roll(map, st, st.turn, d) })
    };
  }
};
}
