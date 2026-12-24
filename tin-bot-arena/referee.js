// Tin Bot Arena: the referee of a match between two robots, and the four house robots. No drawing and no page code here.
// A move is one letter: U, D, L, R (one square), Z (zap) or W (wait).

export const W = 13, H = 9;
const N = W * H, BIG = [14, 38, 62], DIR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const START = { x: 1, y: 4 }, MID = { x: 6, y: 4 };
const SYMBOLS = ['{', '}', ';', '(', ')', '#', 'if', '=', '<', '>', '[', ']', '+', '*', '&&', '!', '?', ':'];
const flip = p => ({ x: W - 1 - p.x, y: H - 1 - p.y });
const same = (a, b) => a.x === b.x && a.y === b.y;
const near = (a, b) => Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) <= 2;      // close enough to zap

const random = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// How many steps apart any two squares are, around the blocks. 99 means there is no way.
function distances(walls) {
  const solid = new Uint8Array(N), all = new Uint8Array(N * N).fill(99), queue = new Uint8Array(N);
  for (const w of walls) solid[w.y * W + w.x] = 1;
  for (let s = 0; s < N; s++) {
    if (solid[s]) continue;
    const row = s * N; let head = 0, tail = 0; all[row + s] = 0; queue[tail++] = s;
    while (head < tail) {
      const c = queue[head++], d = all[row + c] + 1, x = c % W;
      for (const n of [c >= W ? c - W : -1, c < N - W ? c + W : -1, x > 0 ? c - 1 : -1, x < W - 1 ? c + 1 : -1]) if (n >= 0 && !solid[n] && all[row + n] === 99) { all[row + n] = d; queue[tail++] = n; }
    }
  }
  return all;
}

export function arena(seed) {
  const r = random(seed), pick = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)); let walls, dist;
  const steps = (a, b) => dist[(b.y * W + b.x) * N + a.y * W + a.x];
  const walk = (a, b) => {                                 // the first step of the shortest way from a to b
    const here = steps(a, b); if (!here || here === 99) return 'W';
    for (const k of 'UDLR') { const x = a.x + DIR[k][0], y = a.y + DIR[k][1]; if (x >= 0 && y >= 0 && x < W && y < H && steps({ x, y }, b) < here) return k; }
    return 'W';
  };
  for (let ok = false; !ok;) {
    walls = [];
    for (let n = pick(7, 9); n--;) { const p = { x: pick(2, 6), y: pick(0, 8) }; if (same(p, MID) || walls.some(w => same(w, p))) continue; walls.push(p); if (!same(p, flip(p))) walls.push(flip(p)); }
    dist = distances(walls); ok = true;
    for (let i = 0; i < N && ok; i++) { const p = { x: i % W, y: Math.floor(i / W) }; if (!walls.some(w => same(w, p)) && steps(START, p) > 30) ok = false; }
  }
  const g = { seed, turn: 0, walls: walls.map((w, i) => ({ ...w, sym: SYMBOLS[(seed + i * 5) % SYMBOLS.length] })), cells: [], fx: [], steps, walk,
    bots: [START, flip(START)].map(p => ({ ...p, score: 0, frozen: 0, zap: 0, picked: -99 })) };
  const free = p => !walls.some(w => same(w, p)) && !g.cells.some(c => same(c, p)) && !g.bots.some(b => Math.abs(b.x - p.x) + Math.abs(b.y - p.y) < 3) && !same(p, MID);
  const pair = () => { for (let n = 0; n < 40; n++) { const p = { x: pick(0, 12), y: pick(0, 8) }, q = flip(p); if (!same(p, q) && free(p) && free(q)) { g.cells.push({ ...p, power: 1 }, { ...q, power: 1 }); return; } } };
  for (let i = 0; i < 4; i++) pair();

  g.open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !walls.some(w => w.x === x && w.y === y);
  g.dueIn = () => { const t = BIG.find(t => t >= g.turn); return t === undefined ? 99 : t - g.turn; };   // turns until the big battery
  g.view = i => ({ me: g.bots[i], foe: g.bots[1 - i], cells: g.cells, turn: g.turn, steps, dueIn: g.dueIn() });
  g.step = moves => {                                      // one turn: zaps first, then both robots move, then they pick up
    g.fx = [];
    const go = moves.map((m, i) => g.bots[i].frozen ? '' : m);
    go.forEach((m, i) => { const b = g.bots[i], foe = g.bots[1 - i]; if (m !== 'Z' || b.zap) return; const hit = near(b, foe); b.zap = 16; if (hit) foe.next = 5; g.fx.push({ t: 'zap', who: i, hit }); });
    go.forEach((m, i) => { const b = g.bots[i], d = DIR[m]; if (d && g.open(b.x + d[0], b.y + d[1])) { b.x += d[0]; b.y += d[1]; } });
    g.cells = g.cells.filter(c => { const who = [0, 1].filter(i => same(g.bots[i], c)); for (const i of who) { g.bots[i].score += c.power; g.bots[i].picked = g.turn; g.fx.push({ t: 'pick', x: c.x, y: c.y, who: i, power: c.power }); } return !who.length; });
    for (const b of g.bots) { if (b.frozen) b.frozen--; if (b.next) { b.frozen = Math.max(b.frozen, b.next - 1); b.next = 0; } if (b.zap) b.zap--; }
    g.turn++;
    if (g.turn % 5 === 0 && g.cells.length < 12) pair();
    if (BIG.includes(g.turn) && !g.cells.some(c => same(c, MID))) g.cells.push({ ...MID, power: 4 });
  };
  return g;
}

// ---- the four house robots -------------------------------------------------------------------------------------------
// Each one looks at the mat and names the battery it wants. rest: how many turns it thinks after picking up a battery.
// zaps: it only looks for a zap on every third or fourth turn.
const least = (list, f) => { let best = list[0], low = Infinity; for (const x of list) { const v = f(x); if (v < low) { low = v; best = x; } } return best; };
const closest = g => least(g.cells, b => g.steps(g.me, b));
export const RIVALS = [
  { name: 'Rusty', c: 8, h: 2, rest: 1, goal: g => g.cells[0] },
  { name: 'Copper', c: 9, h: 0, rest: 3, goal: closest },
  { name: 'Silver', c: 10, h: 3, rest: 4, zaps: 3,
    goal: g => { const mine = g.cells.filter(b => g.foe.frozen || g.steps(g.me, b) <= g.steps(g.foe, b)); return least(mine.length ? mine : g.cells, b => g.steps(g.me, b) / b.power); } },
  { name: 'Goldie', c: 11, h: 1, rest: 3, zaps: 4,
    goal: g => {
      const all = g.cells.slice(); if (g.dueIn > 0 && g.dueIn < 12) all.push({ ...MID, power: 4, wait: g.dueIn });
      const late = b => { const f = g.steps(g.foe, b) + g.foe.frozen, m = g.steps(g.me, b); return m < f ? 1 : m === f ? .55 : .12; }, luck = all.map(late);
      const plan = (from, used, t, deep) => { let best = 0; for (let i = 0; i < all.length; i++) { if (used & (1 << i)) continue; const b = all[i], s = Math.max(g.steps(from, b), (b.wait || 0) - t); let v = b.power / (t + s + 1.5); if (deep) v += plan(b, used | (1 << i), t + s, deep - 1); if (v > best) best = v; } return best; };
      let goal = all[0], top = -1; all.forEach((b, i) => { const s = Math.max(g.steps(g.me, b), b.wait || 0), v = b.power * luck[i] / (s + 1.5) + plan(b, 1 << i, s, 1); if (v > top) { top = v; goal = b; } });
      return goal;
    } },
];
export function think(rival, g, i = 1) {                  // {move, goal}: what a house robot does this turn, playing on side i
  const v = g.view(i), goal = v.cells.length ? rival.goal(v) : MID;
  if (g.turn - v.me.picked <= rival.rest) return { move: 'W', goal };        // it needs a moment to think after each battery, as people do
  if (rival.zaps && g.turn % rival.zaps === 0 && !v.me.zap && !v.foe.frozen && near(v.me, v.foe)) return { move: 'Z', goal };
  return { move: g.walk(v.me, goal), goal };
}
