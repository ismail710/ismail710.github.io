// Tin Bot Arena: the mat in its frame. It plays a list of pictures, one after the other, and moves everything smoothly in between.

import { W, H } from './referee.js';
import { PAINT, picture, forget } from './art.js';

const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)'), canvas = $('mat'), pen = canvas.getContext('2d'), PAD = { x: .25, top: .58, foot: .2 };
let cell = 0, dpr = 1, col = {}, frames = [], looks = [], i = 0, p = 0, last = 0, done = null, floors = {}, heard = () => {};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wave = q => Math.sin(q * Math.PI);

// ---- playing ---------------------------------------------------------------------------------------------------------------------
const finish = ok => { const f = done; done = null; f?.(ok); };
export const hear = f => { heard = f; };                    // f(picture) is called for every new picture, for the sounds
export function rest(list, who) { finish(false); frames = list.slice(0, 1); looks = who; i = p = 0; }                                    // only the first picture
export function play(list, who) { finish(false); frames = list; looks = who; i = p = 0; return new Promise(r => { done = r; }); }          // true at the end, false when something else came first
function tick(t) {
  requestAnimationFrame(tick); const dt = Math.min(80, t - last); last = t;
  if (done) {
    for (let left = dt; left > 0;) { const next = frames[i + 1]; if (!next) { p = 0; finish(true); break; } const ms = next.cut ? 420 : next.ms, need = (1 - p) * ms; if (left < need) { p += left / ms; left = 0; } else { left -= need; i++; p = 0; heard(frames[i]); } }
  }
  if (!document.hidden) paint(t);
}
requestAnimationFrame(tick);

// ---- size and colours ---------------------------------------------------------------------------------------------------------------
export function fit() {
  const r = $('room').getBoundingClientRect(); if (r.width < 40 || r.height < 40) return; const frame = 2 * parseFloat(getComputedStyle($('tray')).paddingLeft), cols = W + 2 * PAD.x, rows = H + PAD.top + PAD.foot;
  cell = Math.max(12, Math.floor(Math.min((r.width - frame) / cols, (r.height - frame - 4) / rows) * 4) / 4); dpr = Math.min(2.5, devicePixelRatio || 1);
  const w = Math.round(cols * cell), h = Math.round(rows * cell); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); forget(); floors = {}; paint(performance.now());
}
export function colours() { const s = getComputedStyle(document.documentElement); for (const k of ['mat', 'mat-2', 'mat-line', 'star', 'star-line', 'cobalt', 'ink', 'soft']) col[k] = s.getPropertyValue('--' + k).trim(); floors = {}; }
function star(g, x, y, r) { g.beginPath(); for (let n = 0; n < 16; n++) { const a = n * Math.PI / 8 - Math.PI / 2, d = n % 2 ? r * .765 : r; g[n ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); }
function floor(kind) {                                       // squares for the robots, or a plain sheet for the other toys. Drawn once
  if (floors[kind]) return floors[kind]; const f = floors[kind] = document.createElement('canvas'), g = f.getContext('2d'), c = cell * dpr; f.width = canvas.width; f.height = canvas.height;
  g.fillStyle = col.mat; g.fillRect(0, 0, f.width, f.height); g.translate(PAD.x * c, PAD.top * c); g.fillStyle = col['mat-2'];
  if (kind === 'mat') for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if ((x + y) % 2) g.fillRect(x * c, y * c, c, c);
  g.strokeStyle = col['mat-line']; g.lineWidth = Math.max(1, c / 40); if (kind === 'mat') g.strokeRect(0, 0, W * c, H * c);
  g.fillStyle = col['mat-line']; for (let x = kind === 'mat' ? 1 : 0; x < W + (kind === 'mat' ? 0 : 1); x++) for (let y = kind === 'mat' ? 1 : 0; y < H + (kind === 'mat' ? 0 : 1); y++) { star(g, x * c, y * c, c * .085); g.fill(); }      // eight-pointed stars, as on zellige tiles
  return f;
}

// ---- small helpers. x is the middle and foot the bottom of a toy, in squares ------------------------------------------------------------
function toyAt(name, args, x, foot, height, tilt = 0, alpha = 1, grow = 1) {
  const c = cell * dpr, im = picture(name, args, height * c); if (!im || alpha <= 0) return; pen.globalAlpha = alpha;
  if (tilt || grow !== 1) { pen.save(); pen.translate(x * c, (foot - height / 2) * c); pen.rotate(tilt); pen.scale(grow, grow); pen.drawImage(im, -im.width / 2, -im.height / 2); pen.restore(); } else pen.drawImage(im, Math.round(x * c - im.width / 2), Math.round(foot * c - im.height)); pen.globalAlpha = 1;
}
const shade = (x, y, w) => { const c = cell * dpr; pen.fillStyle = '#1a10082e'; pen.beginPath(); pen.ellipse(x * c, y * c, w * c, w * .32 * c, 0, 0, 7); pen.fill(); };
function text(s, x, y, size, colour, align = 'center', weight = 500) { const c = cell * dpr; pen.font = `${weight} ${Math.max(11 * dpr, size * c)}px Jost,system-ui,sans-serif`; pen.textAlign = align; pen.textBaseline = 'middle'; pen.fillStyle = colour; pen.fillText(s, x * c, y * c); }
function pill(s, x, y, size, back) { const c = cell * dpr, h = Math.max(17 * dpr, size * c); pen.font = `600 ${h * .72}px Jost,system-ui,sans-serif`; const w = pen.measureText(s).width + h * .75; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = '#fff'; pen.beginPath(); pen.roundRect(x * c - w / 2 - h * .1, y * c - h * .6, w + h * .2, h * 1.2, h); pen.fill(); pen.fillStyle = back; pen.beginPath(); pen.roundRect(x * c - w / 2, y * c - h / 2, w, h, h); pen.fill(); pen.fillStyle = '#fff'; pen.fillText(s, x * c, y * c + h * .04); }
function robot(who, x, foot, o = {}) {                       // o: big, up, tilt, spin (the key turns), off, alpha, grow, ring
  const k = looks[who] || looks[0], c = cell * dpr, big = o.big || 1; if (!k) return;
  if (o.ring) { pen.globalAlpha = o.alpha ?? 1; pen.strokeStyle = PAINT[k.c][0]; pen.lineWidth = c * .07; pen.beginPath(); pen.ellipse(x * c, (foot - .07) * c, .44 * c, .17 * c, 0, 0, 7); pen.stroke(); pen.globalAlpha = 1; }
  if ((o.alpha ?? 1) > .9) shade(x, foot - .07, .4 * big); toyAt('bot', [k.c, k.h, o.off ? 1 : '', o.spin === undefined ? 1 : [1, .5, .12, -.5][Math.floor(o.spin * 4) % 4]], x + .03 * big, foot - (o.up || 0), 1.48 * big, o.tilt || 0, o.alpha ?? 1, o.grow ?? 1);
}
const cheer = b => b.joy && !still.matches ? { up: wave(p) * .3, spin: p, tilt: Math.sin(p * Math.PI * 2) * .09 } : {};

// ---- the four kinds of pictures ------------------------------------------------------------------------------------------------------------
const draw = {
  mat(a, b, t) {                                             // robots, flag, blocks, batteries, the cat, numbers
    const c = cell * dpr, list = [], add = (y, f) => list.push([y, f]), calm = still.matches, mix = (u, v, k) => u[k] + (v[k] - u[k]) * p, D = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    if (b.nums?.length) { const top = Math.max(...b.nums.map(n => Math.abs(n.steps)), 1); for (const n of b.nums) { const fresh = !(a.nums || []).includes(n); pen.globalAlpha = (fresh ? p : 1) * (.1 + .42 * (1 - Math.abs(n.steps) / top)); pen.fillStyle = col.cobalt; pen.fillRect(n.x * c + 1, n.y * c + 1, c - 2, c - 2); pen.globalAlpha = 1; text(n.steps, n.x + .5, n.y + .54, .36, col.ink); } }
    if (a.trail) { pen.strokeStyle = col.cobalt; pen.globalAlpha = .5; pen.lineWidth = c * .09; pen.lineCap = pen.lineJoin = 'round'; pen.setLineDash([.02 * c, .26 * c]); pen.beginPath(); a.trail.forEach((q, n) => pen[n ? 'lineTo' : 'moveTo']((q.x + .5) * c, (q.y + .62) * c)); pen.stroke(); pen.setLineDash([]); pen.globalAlpha = 1; }
    if (a.duel) { pen.fillStyle = col.star; star(pen, 6.5 * c, 4.5 * c, c * .6); pen.fill(); pen.strokeStyle = col['star-line']; pen.lineWidth = c * .045; pen.stroke(); star(pen, 6.5 * c, 4.5 * c, c * .4); pen.stroke(); if (b.due > 0 && b.due <= 7) { pen.strokeStyle = '#d8402f'; pen.lineWidth = c * .09; pen.lineCap = 'round'; pen.beginPath(); pen.arc(6.5 * c, 4.5 * c, c * .7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - (b.due - p) / 7)); pen.stroke(); } }
    for (const w of a.walls || []) add(w.y + .9, () => toyAt('block', [w.sym, (w.x * 3 + w.y) % 4], w.x + .5, w.y + 1, 1.28));
    if (a.flag) add(a.flag.y + .4, () => { shade(a.flag.x + .62, a.flag.y + .84, .28); toyAt('flag', [], a.flag.x + .84, a.flag.y + .92, 1.45); });
    for (const k of (p < .6 ? a.cells : b.cells) || []) add(k.y + .6, () => { shade(k.x + .5, k.y + .88, k.power > 1 ? .34 : .24); toyAt(k.power > 1 ? 'big' : 'cell', [], k.x + .5, k.y + .93 - (calm ? 0 : Math.abs(Math.sin(t / 420 + k.x * 1.7 + k.y)) * .05), k.power > 1 ? 1.12 : .82); });
    if (a.cat) { const n = b.cat, x = mix(a.cat, n, 'x'), y = mix(a.cat, n, 'y'), run = n.x !== a.cat.x || n.y !== a.cat.y; add(y + .95, () => { shade(x + .5, y + .92, .45); toyAt('cat', [p < .3 ? !!a.cat.shut : !!n.shut], x + .5, y + .98 - (run && !calm ? wave(p) * .12 : 0), 1.34); if (n.shut === false && p > .3) pill('!', x + .5, y - .62, .6, '#d8402f'); }); }
    a.bots.forEach((r, who) => {
      const n = b.bots[who], go = n.x !== r.x || n.y !== r.y, fell = n.x < 0 || n.y < 0 || n.x >= W || n.y >= H, off = (p > .5 ? n : r).mood === 'off'; let x = mix(r, n, 'x'), y = mix(r, n, 'y'); if (b.bump) { x += b.bump[0] * wave(p) * .36; y += b.bump[1] * wave(p) * .36; } if (r.x < 0 || r.y < 0 || r.x >= W || r.y >= H) return;
      const meet = a.bots.length > 1 && Math.hypot(a.bots[0].x - a.bots[1].x, a.bots[0].y - a.bots[1].y) < 1 ? (who ? .2 : -.2) : 0, drop = fell ? clamp((p - .35) / .65) : 0;
      add(y + .8 + who * .01, () => robot(who, x + .5 + meet, y + .97 + drop * .5, { ring: true, off, up: go && !calm && !fell ? Math.abs(wave(p)) * .09 : 0, tilt: fell ? drop * 2.6 : go && !calm ? Math.sin(p * Math.PI * 2) * .06 : 0, spin: go ? p : undefined, alpha: 1 - drop * .95, grow: 1 - drop * .6, ...(who === 0 ? cheer(b) : {}) }));
    });
    list.sort((u, v) => u[0] - v[0]).forEach(l => l[1]());
    for (const [fx, q] of [[a.fx, .5 + p], [b.fx, p - .5]]) for (const f of fx || []) if (f.t === 'pick' && q > 0 && q < 1) pill('+' + f.power, f.x + .5 + (f.who ? .3 : -.1), f.y - .1 - q * .7, f.power > 1 ? .8 : .58, f.who ? '#a96a2e' : f.power > 1 ? '#d8402f' : '#1f7a5c');
    if (a.duel) { const s = (p > .5 ? b : a).bots.map(r => r.score); pill(`${s[0]} : ${s[1]}`, 6.5, -.12, .8, '#16203a'); }
  },
  lane(a, b) {                                               // wind-up mice roll to the cheese
    const c = cell * dpr, h = H / a.n, X = d => 2.9 + d * 1.35, TINT = ['#b7bfd3', '#e7b98a', '#9fc4e8', '#d9a5c9', '#a9d3a4', '#f0c36d'], size = Math.min(1.35, h * .72), shot = b === a ? null : b.hit, lost = a.lost || (b.lost && p > .8);
    pen.fillStyle = col['mat-line']; for (let n = 0; n < a.n; n++) pen.fillRect(2.6 * c, (h * (n + 1) - .1) * c, 10.2 * c, .05 * c);
    if (!lost) { shade(1.25, 7.9, 1); toyAt('cheese', [], 1.25, 8, 1.7); } robot(0, 1.3, 5.7, { big: 1.7, off: lost, up: shot && p < .25 ? .06 : 0, ...cheer(b) });
    for (const m of a.mice) {
      const n = b.mice.find(q => q.row === m.row), hit = shot?.row === m.row, y = h * (m.row + 1) - .12, d = n ? m.dist + (n.dist - m.dist) * p : m.dist, there = n && n.dist <= 0, q = m.dist <= 0 ? 1 : p, x = there ? X(m.dist) + (1.2 - X(m.dist)) * q : X(d) + (hit && p > .3 ? (p - .3) * 2.4 : 0), Y = there ? y + (7.95 - y) * q : y - (hit && p > .3 ? Math.sin((p - .3) * 4.4) * 1 : 0);
      shade(x + .3, there ? Y - .02 : y - .02, .5); toyAt('mouse', [TINT[m.row % 6]], x + .4, Y, size, hit && p > .3 ? (p - .3) * 6 : 0, hit ? clamp(1.7 - p * 1.8) : 1); if ((!hit || p < .3) && !(there && q > .3)) { if (cell > 21) text(m.name, x + 1.7, y - size * .62, .42, col.soft, 'left', 400); text(`dist ${m.dist}`, x + 1.7, y - size * .24, .42, col.ink, 'left'); }
    }
    if (shot && p < .34) { const y = h * (shot.row + 1) - size * .5, q = Math.min(1, p / .28), sx = 1.9, sy = 4.7; pen.lineCap = 'round'; for (const [w, k] of [[.2, '#f0a500'], [.07, '#fff']]) { pen.lineWidth = w * c; pen.strokeStyle = k; pen.beginPath(); pen.moveTo(sx * c, sy * c); pen.lineTo((sx + (X(shot.dist) + .1 - sx) * q) * c, (sy + (y - sy) * q) * c); pen.stroke(); } }
  },
  belt(a, b) {                                               // gears roll by, one falls into a bin each time
    const c = cell * dpr, y = 5.2, e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, roll = a.i + (b.i - a.i) * e, lost = a.lost || (b.lost && p > .6);
    toyAt('bin', ['KEEP', '#1f9a70', '#0f6547'], 2.6, 8.8, 2.1); toyAt('bin', ['BIN', '#5d6b85', '#3a455b'], 10.4, 8.8, 2.1); pen.fillStyle = '#16203a'; pen.beginPath(); pen.roundRect(-.25 * c, y * c, 13.5 * c, .62 * c, .3 * c); pen.fill(); pen.fillStyle = '#3f4c68'; for (let k = -1; k < 15; k++) { pen.beginPath(); pen.arc((k + .5 + (roll * 2.8) % 1) * c, (y + .31) * c, .2 * c, 0, 7); pen.fill(); }
    robot(0, 6.5, 2.95, { big: 1.7, off: lost, ...cheer(b) });
    a.all.forEach((q, k) => {
      const args = [q.teeth, q.cracked]; if (k > a.i) { const x = 6.5 - (k - roll) * 2.8; if (x > -1) toyAt('gear', args, x, y + .06, 1.8); return; } if (k !== a.i) return;
      if (b.i > a.i) { const to = b.put === 'KEEP' ? 2.6 : 10.4; if (p < .97) toyAt('gear', args, 6.5 + (to - 6.5) * e, y + (7.6 - y) * e * e - wave(p) * .9, 1.8, (to > 6 ? 1 : -1) * e * 3, 1, 1 - e * .35); } else toyAt('gear', args, 6.5, y + .06, 1.8);
    });
    const now = a.all[a.i]; if (now && (p < .5 || b.i === a.i)) text(`${now.teeth} teeth${now.cracked ? ', cracked' : ''}`, 6.5, 6.5, .55, col.ink);
  },
  sky(a, b, t) {                                             // the toy rocket over its pad, with a ruler
    const c = cell * dpr, top = a.top * 1.12, Y = h => 8.25 - Math.min(1.25, h / top) * 6.9, h = a.y + (b.y - a.y) * p, lost = a.lost || (b.lost && p > .7), bad = lost && b.y === 0, x = 5.6, y = Y(h) - (b.joy && !still.matches ? wave(p) * .12 : 0);
    pen.fillStyle = '#ffc933'; pen.fillRect(.3 * c, .1 * c, 1.15 * c, 8.35 * c); pen.fillStyle = '#16203a'; for (let k = 0; k <= a.top + 20; k += 5) { const y = Y(k); if (y < .3) break; const big = k % 20 === 0; pen.fillRect(.3 * c, y * c - dpr, (big ? .32 : .18) * c, 2 * dpr); if (big && k) text(k, 1.37, y, .34, '#16203a', 'right', 600); }
    toyAt('pad', [], x, 8.65, .85);
    if (b.p && !bad && done) { const f = (.35 + b.p * .2) * (1 + Math.sin(t / 25) * .12); for (const [w, l, k] of [[.32, 1, '#ff7a2f'], [.18, .65, '#ffe07a']]) { pen.fillStyle = k; pen.beginPath(); pen.moveTo((x - w) * c, (y - .05) * c); pen.quadraticCurveTo(x * c, (y + f * l * 2) * c, (x + w) * c, (y - .05) * c); pen.fill(); } }
    shade(x, 8.42, .3 + .3 * (1 - Math.min(1, h / top))); toyAt('rocket', [], x, y, 2.5, bad ? .55 : 0); if (bad) for (let k = 0; k < 6; k++) { pen.fillStyle = k % 2 ? '#c9d0dc' : '#8b95a9'; pen.beginPath(); pen.arc((x - 1.3 + k * .5) * c, (8.3 - (k % 3) * .16) * c, (.32 + (k % 2) * .14) * c, 0, 7); pen.fill(); }
    const v = p > .5 ? b : a; [['height', v.y], ['speed', v.v], ['fuel', v.f], ['engine', b.p]].forEach(([n, q], k) => { text(n, 8.7, 1.1 + k * 1.1, .48, col.soft, 'left', 400); text(Math.round(q), 12.6, 1.1 + k * 1.1, .6, n === 'speed' && q > 5 ? '#d8402f' : col.ink, 'right', 600); }); robot(0, 11.1, 8.75, { big: 1.7, off: lost, ...cheer(b) });
  },
};
function paint(t) {
  const a = frames[i], c = cell * dpr; if (!a || !c || !col.mat) return; let b = frames[i + 1] || a; if (b.cut) b = a; const keep = p; if (b === a) p = 0;
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(floor(a.k === 'mat' ? 'mat' : 'plain'), 0, 0); pen.translate(PAD.x * c, PAD.top * c); draw[a.k](a, b, t); p = keep;
}
