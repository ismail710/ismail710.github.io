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
  if (kind === 'blue' || kind === 'white') {                // one zellige tile
    g.setTransform(1, 0, 0, 1, 0, 0); f.width = f.height = Math.ceil(c); const blue = kind === 'blue'; g.fillStyle = blue ? '#2747b8' : '#fff7e4'; g.fillRect(0, 0, c, c); g.fillStyle = blue ? '#1f7a5c' : '#d9a62e'; for (const [x, y] of [[0, 0], [c, 0], [0, c], [c, c]]) { star(g, x, y, c * .3); g.fill(); }
    g.fillStyle = blue ? '#fff7e4' : '#a5402b'; star(g, c / 2, c / 2, c * (blue ? .36 : .25)); g.fill(); g.fillStyle = blue ? '#d9a62e' : '#fff7e4'; star(g, c / 2, c / 2, c * .15); g.fill(); g.strokeStyle = '#5a452a66'; g.lineWidth = Math.max(1, c * .03); g.strokeRect(0, 0, c, c); return f;
  }
  g.strokeStyle = col['mat-line']; g.lineWidth = Math.max(1, c / 40); if (kind === 'mat') g.strokeRect(0, 0, W * c, H * c);
  if (kind === 'bare') return f;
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
  doors(a, b, t) {                                           // a question: three Moroccan doors, and only one is right
    const c = cell * dpr, foot = 7.05, s = .0235, PAINTED = ['#2747b8', '#1f7a5c', '#a5402b'], calm = still.matches; pen.fillStyle = col['mat-2']; pen.fillRect(-PAD.x * c, foot * c, canvas.width, canvas.height); pen.fillStyle = col['mat-line']; pen.fillRect(-PAD.x * c, foot * c, canvas.width, Math.max(1, c * .06));
    const arch = x => { pen.beginPath(); pen.moveTo((x - 50 * s) * c, foot * c); pen.lineTo((x - 50 * s) * c, (foot - 85.6 * s) * c); pen.arc(x * c, (foot - 113 * s) * c, 57 * s * c, 2.641, .501 + Math.PI * 2); pen.lineTo((x + 50 * s) * c, foot * c); pen.closePath(); }, rx = a.x + (b.x - a.x) * p;
    a.doors.forEach((d, i) => {
      const e = b.doors[i], o = d.open + (e.open - d.open) * p, x = 13 / 3 * (i + .5); pen.fillStyle = col.mat; pen.strokeStyle = col['star-line']; pen.lineWidth = c * .06; pen.beginPath(); pen.roundRect((x - 1.9) * c, 1.1 * c, 3.8 * c, (foot - 1.1) * c, [c * .25, c * .25, 0, 0]); pen.fill(); pen.stroke();
      for (let k = 0; k < 7; k++) { pen.fillStyle = ['#2747b8', '#d9a62e', '#1f7a5c', '#a5402b'][(k + i) % 4]; star(pen, (x - 1.5 + k * .5) * c, 1.6 * c, c * .2); pen.fill(); }
      pen.save(); arch(x); pen.clip(); if (e.right) { const g = pen.createLinearGradient(0, 3 * c, 0, foot * c); g.addColorStop(0, '#fff3c9'); g.addColorStop(1, '#f3a94b'); pen.fillStyle = g; } else pen.fillStyle = '#121a33'; pen.fillRect((x - 1.6) * c, 2.8 * c, 3.2 * c, 4.4 * c);
      if (e.right && o > .1) { pen.fillStyle = '#ffffff66'; for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4 + (calm ? 0 : t / 1600); pen.beginPath(); pen.moveTo(x * c, 5.6 * c); pen.lineTo((x + Math.cos(q) * 4) * c, (5.6 + Math.sin(q) * 4) * c); pen.lineTo((x + Math.cos(q + .3) * 4) * c, (5.6 + Math.sin(q + .3) * 4) * c); pen.fill(); } toyAt('big', [], x, foot - .1, 2.1); }
      if (!e.right && o > .1 && !d.cat && b.jump !== i && a.jump !== i) for (const k of [-.3, .3]) { pen.fillStyle = '#e8ffd1'; pen.beginPath(); pen.ellipse((x + k) * c, 5.7 * c, .2 * c, .16 * c, 0, 0, 7); pen.fill(); pen.fillStyle = '#121a33'; pen.beginPath(); pen.ellipse((x + k) * c, 5.7 * c, .06 * c, .14 * c, 0, 0, 7); pen.fill(); }
      const w = 57 * s * (1 - o * .87); for (const side of [-1, 1]) { const L = side < 0 ? x - 57 * s : x + 57 * s - w; pen.fillStyle = PAINTED[i]; pen.fillRect(L * c, 2.8 * c, w * c, 4.4 * c); pen.fillStyle = '#0000002b'; pen.fillRect((side < 0 ? L + w * .82 : L) * c, 2.8 * c, w * .18 * c, 4.4 * c); if (o < .5) { pen.fillStyle = '#ffffff38'; for (const y of [4.2, 5.3, 6.4]) { star(pen, (L + w / 2) * c, y * c, c * .24 * (1 - o)); pen.fill(); } pen.fillStyle = '#e8c27e'; pen.beginPath(); pen.arc((x + side * .16) * c, 5.3 * c, c * .08, 0, 7); pen.fill(); } }
      pen.restore(); arch(x); pen.strokeStyle = col['star-line']; pen.lineWidth = c * .1; pen.stroke(); if (d.cat || (e.cat && p > .5)) toyAt('cat', [true], x, foot + .22, 1.95);
      pen.fillStyle = '#c9a468'; pen.beginPath(); pen.arc(x * c, 2.55 * c, c * .42, 0, 7); pen.fill(); text(i + 1, x, 2.58, .56, '#16203a', 'center', 600);
    });
    const go = b.step, off = a.off || (b.off && p > .5); robot(0, rx, 8.8, { big: 1.55, off, up: go && !calm ? Math.abs(wave(p)) * .12 : 0, tilt: go && !calm ? Math.sin(p * Math.PI * 2) * .06 : 0, spin: go ? p : undefined, ...cheer(b) });
    const j = typeof b.jump === 'number' ? [b.jump, p] : typeof a.jump === 'number' && p < .5 ? [a.jump, 1] : null; if (j) { const x = 13 / 3 * (j[0] + .5); toyAt('cat', [false], x + .75 * j[1], foot + .1 + 1.75 * j[1] - (calm ? 0 : wave(j[1]) * 1.1), 2.05); }
  },
  tea(a, b, t) {                                             // a glass of mint tea
    const c = cell * dpr, x = 7.9, low = 7.8, high = 4.5, lvl = clamp((a.tea + (b.tea - a.tea) * p) / a.size, 0, 1), y = low - .15 - (low - high - .3) * lvl, half = q => .82 + .34 * (low - q) / (low - high), pour = b.pour && done, spill = a.spill || (b.spill && p > .2) || b.tea > b.size, lost = a.lost || (b.lost && p > .5);
    pen.fillStyle = '#a8803f'; pen.beginPath(); pen.ellipse(x * c, 8.08 * c, 3.5 * c, .62 * c, 0, 0, 7); pen.fill(); pen.fillStyle = '#d9b377'; pen.beginPath(); pen.ellipse(x * c, 7.98 * c, 3.5 * c, .6 * c, 0, 0, 7); pen.fill(); pen.strokeStyle = '#a8803f88'; pen.lineWidth = c * .05; pen.beginPath(); pen.ellipse(x * c, 7.98 * c, 2.8 * c, .44 * c, 0, 0, 7); pen.stroke();
    if (spill) { pen.fillStyle = '#b0701ecc'; pen.beginPath(); pen.ellipse(x * c, 8 * c, 1.9 * c, .34 * c, 0, 0, 7); pen.fill(); }
    if (pour) { pen.strokeStyle = '#b0701e'; pen.lineCap = 'round'; pen.lineWidth = c * (.13 + Math.sin(t / 40) * .02); pen.beginPath(); pen.moveTo(8.13 * c, 2.62 * c); pen.quadraticCurveTo(7.95 * c, 3.2 * c, 7.93 * c, (y + .1) * c); pen.stroke(); }
    const body = (top, bottom) => { pen.beginPath(); pen.moveTo((x - half(top)) * c, top * c); pen.lineTo((x + half(top)) * c, top * c); pen.lineTo((x + half(bottom)) * c, bottom * c); pen.lineTo((x - half(bottom)) * c, bottom * c); pen.closePath(); };
    pen.fillStyle = '#9fc4e833'; body(high, low); pen.fill(); if (lvl > 0) { const g = pen.createLinearGradient(0, y * c, 0, low * c); g.addColorStop(0, '#d9952f'); g.addColorStop(1, '#8a4f12'); pen.fillStyle = g; body(y, low - .15); pen.fill(); }
    if (lvl > .985) { pen.fillStyle = '#fff4d6'; pen.beginPath(); pen.ellipse(x * c, y * c, half(y) * c, .2 * c, 0, 0, 7); pen.fill(); for (let k = 0; k < 5; k++) { pen.beginPath(); pen.arc((x - .75 + k * .38) * c, (y - .06) * c, .17 * c, 0, 7); pen.fill(); } }
    if (spill) { pen.strokeStyle = '#b0701e'; pen.lineWidth = c * .13; pen.lineCap = 'round'; for (const k of [-1, 1]) { pen.beginPath(); pen.moveTo((x + k * half(high)) * c, high * c); pen.lineTo((x + k * (half(low) + .04)) * c, low * c); pen.stroke(); } }
    pen.strokeStyle = col.soft; pen.lineWidth = c * .06; body(high, low); pen.stroke(); for (let k = 0; k < 4; k++) { pen.fillStyle = ['#2747b8', '#d9a62e'][k % 2]; star(pen, (x - .66 + k * .44) * c, 5.15 * c, c * .16); pen.fill(); }
    toyAt('pot', [], 9.72, 3.95, 3.3, pour ? -.55 : -.12); text('tea', 4.9, 5.3, .5, col.soft, 'right', 400); text(p > .5 ? b.tea : a.tea, 5.3, 5.3, .62, col.ink, 'left', 600); text('size', 4.9, 6.05, .5, col.soft, 'right', 400); text(a.size, 5.3, 6.05, .62, col.ink, 'left', 600); robot(0, 1.9, 8.75, { big: 1.9, off: lost, ...cheer(b) });
  },
  souk(a, b) {                                               // a stall, a seller, and all the prices that are still possible
    const c = cell * dpr, X = n => .9 + (n - 1) / 99 * 11.2, at = b.guess === undefined ? null : a.guess === undefined ? b.guess : a.guess + (b.guess - a.guess) * p, now = p > .45 ? b : a, lost = a.lost || (b.lost && p > .5);
    pen.fillStyle = '#8d6636'; for (const x of [5.75, 12.35]) pen.fillRect(x * c, 1.2 * c, .16 * c, 5 * c); robot(1, 9.1, 5.65, { big: 1.75, ...(b.deal && b.joy ? cheer(b) : {}) });
    const wood = pen.createLinearGradient(0, 4.8 * c, 0, 6.3 * c); wood.addColorStop(0, '#b98a4f'); wood.addColorStop(1, '#8d6636'); pen.fillStyle = wood; pen.beginPath(); pen.roundRect(5.45 * c, 4.75 * c, 7.3 * c, 1.5 * c, c * .1); pen.fill(); pen.fillStyle = '#d7b27c'; pen.fillRect(5.45 * c, 4.75 * c, 7.3 * c, .16 * c); for (let k = 0; k < 9; k++) { pen.fillStyle = ['#2747b8', '#fff4dc', '#1f7a5c', '#d9a62e'][k % 4]; star(pen, (5.95 + k * .79) * c, 5.6 * c, c * .24); pen.fill(); }
    if (!(now.deal)) toyAt('lamp', [], 11.5, 4.85, 1.9); else toyAt('lamp', [], 3.9, 6.2, 1.9);
    for (let k = 0; k < 8; k++) { pen.fillStyle = k % 2 ? '#fff4dc' : '#c8352b'; pen.beginPath(); pen.moveTo((5.4 + k * .925) * c, .25 * c); pen.lineTo((6.325 + k * .925) * c, .25 * c); pen.lineTo((6.325 + k * .925) * c, 1.3 * c); pen.arc((5.8625 + k * .925) * c, 1.3 * c, .4625 * c, 0, Math.PI); pen.closePath(); pen.fill(); }
    robot(0, 2.1, 6.2, { big: 1.7, off: lost, ...cheer(b) }); if (now.guess !== undefined) pill(`${now.guess} dh`, 2.1, 2.95, .82, '#2747b8'); if (now.says) pill(now.says, 9.1, 2.45, .78, now.deal ? '#1f7a5c' : '#16203a');
    const y = 7.45, lo = a.low + (b.low - a.low) * p, hi = a.high + (b.high - a.high) * p; pen.lineCap = 'round'; pen.lineWidth = c * .16; pen.strokeStyle = col['mat-line']; pen.beginPath(); pen.moveTo(X(1) * c, y * c); pen.lineTo(X(100) * c, y * c); pen.stroke(); pen.lineWidth = c * .3; pen.strokeStyle = lost ? '#d8402f' : now.deal ? '#1f7a5c' : col.cobalt; pen.beginPath(); pen.moveTo(X(lo) * c, y * c); pen.lineTo(X(hi) * c, y * c); pen.stroke();
    const l = Math.round(lo), h = Math.round(hi); if (h - l > 7) { text(l, X(l), 8.2, .5, col.ink); text(h, X(h), 8.2, .5, col.ink); } else text(l === h ? l : `${l} to ${h}`, X((l + h) / 2), 8.2, .5, col.ink); if (at !== null) { const x = X(Math.max(1, Math.min(100, at))); pen.fillStyle = '#d9a62e'; pen.beginPath(); pen.moveTo(x * c, (y - .16) * c); pen.lineTo((x - .24) * c, (y - .62) * c); pen.lineTo((x + .24) * c, (y - .62) * c); pen.closePath(); pen.fill(); }
  },
  tiles(a, b) {                                              // the robot lays a zellige floor, one diagonal after the other
    const c = cell * dpr, lost = a.lost || b.lost; a.plan.forEach((want, i) => { const x = i % W, y = Math.floor(i / W), d = x + y, put = im => pen.drawImage(im, x * c, y * c, c + .5, c + .5); if (d >= b.n) { pen.globalAlpha = .2; put(floor(want ? 'blue' : 'white')); pen.globalAlpha = 1; return; } const fresh = d >= a.n; if (fresh) { pen.globalAlpha = .2 + .8 * p; } put(floor(a.got[i] ? 'blue' : 'white')); pen.globalAlpha = 1; if (lost && a.got[i] !== want) { pen.strokeStyle = '#ff5a47'; pen.lineWidth = c * .09; pen.strokeRect((x + .08) * c, (y + .08) * c, .84 * c, .84 * c); } });
    const k = Math.min(1, (a.n + (b.n - a.n) * p) / (W + H - 1)); robot(0, .5 + 12 * k, 1 + 8 * k, { ring: true, big: 1.1, off: lost && !b.joy, spin: b.n > a.n ? p : undefined, up: b.n > a.n && !still.matches ? Math.abs(wave(p)) * .09 : 0, ...cheer(b) });
  },
  words(a, b) {                                              // words on a map of meaning
    const c = cell * dpr, q = a.q, x = a.me.x + (b.me.x - a.me.x) * p, y = a.me.y + (b.me.y - a.me.y) * p, lost = a.lost || (b.lost && p > .3); pen.strokeStyle = col['star-line']; pen.lineWidth = c * .04; for (const r of [2, 4, 6, 8]) { pen.globalAlpha = .55 - r * .05; pen.beginPath(); pen.arc(q.x * c, q.y * c, r * c, 0, 7); pen.stroke(); } pen.globalAlpha = 1;
    if (b.to) { pen.strokeStyle = col.cobalt; pen.lineWidth = c * .09; pen.lineCap = 'round'; pen.setLineDash([.02 * c, .24 * c]); pen.beginPath(); pen.moveTo(q.x * c, q.y * c); pen.lineTo(x * c, y * c); pen.stroke(); pen.setLineDash([]); }
    for (const w of a.list) pill(w.word, w.x, w.y, .66, b.to?.word === w.word && (lost || b.joy) ? (lost ? '#c8352b' : '#1f7a5c') : '#3a4a6b'); pill(q.word, q.x, q.y, .82, '#a8701a'); const go = b.me.x !== a.me.x || b.me.y !== a.me.y; robot(0, x, y - .28, { big: 1.05, off: lost, up: go && !still.matches ? Math.abs(wave(p)) * .1 : 0, spin: go ? p : undefined, ...cheer(b) });
  },
  hill(a, b, t) {                                            // a valley. The lower the robot stands, the smaller the error
    const c = cell * dpr, L = a.low, Y = x => 7.75 - 5.5 * Math.min(1.25, ((x - L) / 7.4) ** 2), x = a.x + (b.x - a.x) * p, lost = a.lost || (b.lost && p > .6), right = canvas.width / c;
    pen.fillStyle = col['mat-line']; for (const [px, h, w] of [[1.6, 3.4, 3.2], [4.6, 2.3, 2.6], [8, 3, 3.4], [11.4, 3.9, 3]]) { pen.beginPath(); pen.moveTo((px - w * 1.4) * c, 8.4 * c); pen.lineTo(px * c, (7 - h) * c); pen.lineTo((px + w * 1.4) * c, 8.4 * c); pen.fill(); }
    const g = pen.createLinearGradient(0, 2 * c, 0, 9 * c); g.addColorStop(0, '#d9a868'); g.addColorStop(1, '#a5683a'); pen.fillStyle = g; pen.beginPath(); pen.moveTo(-1 * c, 10 * c); for (let k = -1; k <= right; k += .2) pen.lineTo(k * c, Y(k) * c); pen.lineTo(right * c, 10 * c); pen.fill(); pen.strokeStyle = '#7a4a24'; pen.lineWidth = c * .09; pen.beginPath(); for (let k = -1; k <= right; k += .2) pen[k === -1 ? 'moveTo' : 'lineTo'](k * c, Y(k) * c); pen.stroke();
    toyAt('flag', [], L + .3, Y(L) + .02, 1.6); for (const q of a.path) { pen.fillStyle = '#fff4dc'; pen.beginPath(); pen.arc(q * c, (Y(q) + .28) * c, c * .11, 0, 7); pen.fill(); }
    const go = b.x !== a.x; robot(0, x, Y(x) + .06, { big: 1.15, off: lost, tilt: Math.max(-.35, Math.min(.35, (x - L) * -.05)), up: go && !still.matches ? Math.abs(wave(p)) * .14 : 0, spin: go ? p : undefined, ...(b.joy ? cheer(b) : {}) }); text('error', 12.7, 8.3, .46, '#fff4dc', 'right', 400); text(((x - L) ** 2).toFixed(1), 12.7, 8.85, .58, '#fff4dc', 'right', 600);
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
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(floor(a.k === 'mat' ? 'mat' : ['doors', 'tea', 'souk', 'tiles', 'hill'].includes(a.k) ? 'bare' : 'plain'), 0, 0); pen.translate(PAD.x * c, PAD.top * c); draw[a.k](a, b, t); p = keep;
}
