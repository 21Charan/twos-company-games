// Shared by the three games: every board is a square of 1000 by 1000 units.
const SIZE = 1000, TAU = Math.PI * 2, GAMES = {};
const TINT = ['#e8452f', '#ffc933'], DEEP = ['#a82c1a', '#d2930c']; // player one is red, player two is yellow
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), rand = (a, b) => a + Math.random() * (b - a);

function oval(g, x, y, rx, ry, fill, turn = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fill() }
function box(g, x, y, w, h, r, fill) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
// Draw something once at the size of the canvas, then reuse the picture
function still(paint) {
  let pic = null;
  return g => {
    const px = g.canvas.width;
    if (!pic || pic.width !== px) { pic = document.createElement('canvas'); pic.width = pic.height = px; const c = pic.getContext('2d'); c.scale(px / SIZE, px / SIZE); paint(c) }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pic, 0, 0); g.restore();
  };
}
function burst(g, f, color) { // f.t runs from 0 to 1
  g.globalAlpha = Math.min(1, 2 - 2 * f.t);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = 95 * (1 - (1 - f.t) ** 3); oval(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 13 * (1 - f.t), 13 * (1 - f.t), i % 2 ? '#fff4d6' : color) }
  g.globalAlpha = 1;
}
function label(g, text, x, y, size, font, back) {
  g.font = font.replace('{}', size); g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = back; g.lineWidth = size * .22;
  const w = g.measureText(text).width / 2 + 14; x = clamp(x, w, SIZE - w); y = clamp(y, size + 8, SIZE - 16);
  g.strokeText(text, x, y); g.fillStyle = '#fff4d6'; g.fillText(text, x, y);
}

const load = src => load[src] ??= new Promise((done, fail) => { // fetch a library only when it is first needed
  const s = document.createElement('script'); s.src = src; s.onload = done; s.onerror = e => { load[src] = null; fail(e) }; document.head.append(s);
});

let audio = null, loud = true;
const wake = () => audio ??= new (window.AudioContext || window.webkitAudioContext)();
function beep(from, to, len, type, vol, delay = 0) {
  if (!audio || !loud) return;
  const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
}
