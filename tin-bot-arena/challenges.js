// Tin Bot Arena: the challenges. Each one is a few lines of real code with a gap in it. The answer is put into the gap, the code runs,
// and play() turns what it does into pictures for the mat. The first of the options is the one that works; any other code that works is
// just as right.
// play(ask, test) resolves to {frames, why}. why is empty when the challenge is solved, else it says in a few words what went wrong.

import { arena, think, RIVALS, W, H } from './referee.js';
import { QUIZ, TOPIC } from './quiz.js';

const at = (x, y) => ({ x, y }), same = (a, b) => a.x === b.x && a.y === b.y, WAY = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0], WAIT: [0, 0] };
const shown = v => { const s = typeof v === 'string' ? `"${v}"` : JSON.stringify(v) ?? 'nothing'; return s === 'null' ? 'nothing' : s.length > 26 ? s.slice(0, 25) + '…' : s; };
const SYM = ['{', '}', ';', '(', ')', '#', 'if', '=', '<', '>', '[', ']', '+', '*', '&&'];
const maze = rows => { const o = { walls: [] }; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') o.walls.push({ x, y, sym: SYM[(o.walls.length * 7) % SYM.length] }); if (c === 'S') o.me = at(x, y); if (c === 'F') o.flag = at(x, y); })); return o; };

// A robot on the mat, alone or with a flag, blocks, batteries and a cat. ms: how long one step takes on the screen.
function trip(o, ms = 240) {
  const g = { me: { ...o.me }, flag: o.flag, walls: o.walls || [], cells: (o.cells || []).map(c => ({ ...c, power: 1 })), cat: o.cat && { ...o.cat }, frames: [], nums: null, trail: o.trail, fx: [] }, state = { w: W, h: H, walls: g.walls };
  g.shot = (more = {}) => { g.frames.push({ k: 'mat', ms, bots: [{ ...g.me, mood: '' }], flag: g.flag, walls: g.walls, cells: g.cells.slice(), cat: g.cat && { ...g.cat }, nums: g.nums, trail: g.trail, fx: g.fx, ...more }); g.fx = []; };
  g.state = state; g.open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !g.walls.some(w => w.x === x && w.y === y);
  g.go = way => {                                          // one move. Returns what went wrong, if anything did
    const d = WAY[String(way).toUpperCase()]; if (!d) { g.shot(); return `Your code said ${shown(way)}, and that is not a move.`; }
    const x = g.me.x + d[0], y = g.me.y + d[1]; if (g.walls.some(w => w.x === x && w.y === y)) { g.shot({ bump: d }); return 'The robot ran into a block.'; }
    g.me = at(x, y); if (x < 0 || y < 0 || x >= W || y >= H) { g.shot(); return 'The robot walked off the mat.'; }
    const c = g.cells.find(c => same(c, g.me)); if (c) { g.cells.splice(g.cells.indexOf(c), 1); g.fx.push({ t: 'pick', x, y, who: 0, power: 1 }); } g.shot(); return '';
  };
  g.end = why => { const f = g.frames.at(-1); if (why) f.bots[0].mood = 'off'; else for (let i = 0; i < 4; i++) g.frames.push({ ...f, fx: [], ms: 230, joy: true }); return { frames: g.frames, why }; };
  g.shot(); return g;
}
const walkAll = (g, moves, short) => { if (!moves.length) return g.end('The robot did not move.'); for (const m of moves) { const bad = g.go(m); if (bad) return g.end(bad); } return g.end(same(g.me, g.flag) ? '' : short); };
const pair = (code, options, tests, more = {}) => ({ code, options, tests, ...more });

export const CHALLENGES = [
  // ---- level 1 -------------------------------------------------------------------------------------------------------------------------
  { id: 'walk', level: 1, name: 'First steps', fn: 'step', text: 'Bring the robot to the flag. Columns count from left to right.',
    async play(ask, [a, b, c, d]) { const g = trip({ me: at(a, b), flag: at(c, d) }, 210); for (let n = 0; n < 14; n++) { const bad = g.go((await ask([g.me, g.flag])).v); if (bad) return g.end(bad); if (same(g.me, g.flag)) return g.end(''); } return g.end('The robot never got to the flag.'); },
    kinds: [
      pair('function step(robot, flag) {\n  if (flag.x ▢ robot.x) return "RIGHT";\n  return "LEFT";\n}', ['>', '<', '==='], [[4, 4, 9, 4], [9, 4, 4, 4]]),
      pair('function step(robot, flag) {\n  if (flag.y ▢ robot.y) return "UP";\n  return "DOWN";\n}', ['<', '>', '==='], [[4, 6, 4, 2], [8, 2, 8, 6]], { text: 'Bring the robot to the flag. Rows count from top to bottom.' }),
      pair('function step(robot, flag) {\n  const right = flag.x > robot.x;\n  return right ? ▢;\n}', ['"RIGHT" : "LEFT"', '"LEFT" : "RIGHT"', '"RIGHT" : "RIGHT"'], [[3, 3, 8, 3], [10, 5, 5, 5]]),
    ] },
  { id: 'edge', level: 1, name: 'The edge', fn: 'walk', text: 'The flag is on the last square. One step more, and the robot falls off.',
    async play(ask, from) { const g = trip({ me: at(from, 4), flag: at(W - 1, 4) }, 260), { said } = await ask([g.me, { width: W, height: H }]); return walkAll(g, said, 'The robot stopped in the wrong place.'); },
    kinds: [
      pair('function walk(robot, mat) {\n  let x = robot.x;\n  while (x ▢ mat.width - 1) {\n    step("RIGHT");\n    x++;\n  }\n}', ['<', '<=', '>'], [6]),
      pair('function walk() {\n  for (let i = 0; i ▢ 5; i++) {\n    step("RIGHT");\n  }\n}', ['<', '<=', '>'], [7], { text: 'The flag is 5 steps away, right at the edge.' }),
      pair('function walk() {\n  let left = 5;\n  while (left ▢) {\n    step("RIGHT");\n    left--;\n  }\n}', ['> 0', '>= 0', '< 5'], [7], { text: 'The flag is 5 steps away, right at the edge.' }),
    ] },
  { id: 'mice', level: 1, name: 'Guard the cheese', fn: 'aim', text: 'Mice roll to the cheese, and the robot stops one per turn. The closest has to go first.',
    async play(ask, dists) {
      const names = ['Pip', 'Nib', 'Dot', 'Fig', 'Bo', 'Zip']; let mice = dists.map((dist, row) => ({ name: names[row], dist, row })); const n = mice.length, frames = [{ k: 'lane', ms: 700, mice, n }];
      while (mice.length) {
        const { v } = await ask([mice.map(({ name, dist }) => ({ name, dist }))]), hit = mice.find(m => m.name === (v?.name ?? v)); if (!hit) return { frames: [...frames, { ...frames.at(-1), lost: true }], why: `Your code said ${shown(v)}, and that is not a mouse.` };
        mice = mice.filter(m => m !== hit).map(m => ({ ...m, dist: m.dist - 1 })); const there = mice.find(m => m.dist <= 0); frames.push({ k: 'lane', ms: 700, mice, n, hit, lost: !!there }); if (there) return { frames, why: `${there.name} got to the cheese.` };
      }
      for (let i = 0; i < 4; i++) frames.push({ k: 'lane', ms: 230, mice: [], n, joy: true }); return { frames, why: '' };
    },
    kinds: [
      pair('function aim(mice) {\n  mice.sort((a, b) => ▢);\n  return mice[0];\n}', ['a.dist - b.dist', 'b.dist - a.dist', 'a.name - b.name'], [[4, 2, 5, 1]]),
      pair('function aim(mice) {\n  let target = mice[0];\n  for (const m of mice) {\n    if (▢) target = m;\n  }\n  return target;\n}', ['m.dist < target.dist', 'm.dist > target.dist', 'm.dist === 0'], [[5, 3, 1, 2]]),
      pair('function aim(mice) {\n  const all = mice.map(m => m.dist);\n  const near = Math.▢(...all);\n  return mice.find(m => m.dist === near);\n}', ['min', 'max', 'abs'], [[3, 1, 5, 2]]),
    ] },
  { id: 'tea', level: 1, name: 'Mint tea', fn: 'pour', text: 'Pour the tea until the glass is full. One drop more, and it runs over.',
    async play(ask, { size, tea, adds }) {
      const { v } = await ask([{ size, tea }]), to = Number(v), frames = [{ k: 'tea', ms: 300, tea, size }]; if (v === null || !isFinite(to)) return { frames: [{ ...frames[0], lost: true }], why: `Your code said ${shown(v)}, and that is not an amount of tea.` };
      const end = adds ? tea + to : to, last = Math.min(end, size + 1), more = f => frames.push({ k: 'tea', ms: 300, size, ...f }); for (let k = tea + 1; k <= last; k++) more({ tea: k, pour: true });
      if (end === size) { for (let i = 0; i < 4; i++) more({ tea: size, ms: 230, joy: true }); return { frames, why: '' }; } if (end > size) { more({ tea: size + 1, lost: true, spill: true, ms: 420 }); return { frames, why: 'Too much. The tea ran over.' }; } more({ tea: Math.max(tea, last), lost: true }); return { frames, why: 'The glass is not full.' };
    },
    kinds: [
      pair('function pour(glass) {\n  let tea = glass.tea;\n  while (tea ▢ glass.size) {\n    tea++;\n  }\n  return tea;\n}', ['<', '<=', '>'], [{ size: 8, tea: 1 }]),
      pair('function pour(glass) {\n  // how much tea still fits?\n  return glass.size ▢ glass.tea;\n}', ['-', '+', '/'], [{ size: 8, tea: 2, adds: true }]),
    ] },
  // ---- level 2 -------------------------------------------------------------------------------------------------------------------------
  { id: 'gears', level: 2, name: 'Sorting line', fn: 'sort', text: 'Keep gears with 8 teeth or more and no crack. Everything else goes in the bin.',
    async play(ask, line) {
      const all = line.split(' ').map(t => ({ teeth: parseInt(t), cracked: t.endsWith('x') })), frames = [{ k: 'belt', ms: 620, all, i: 0 }];
      for (const [i, g] of all.entries()) { const { v } = await ask([g]), put = String(v).toUpperCase(), right = g.teeth >= 8 && !g.cracked ? 'KEEP' : 'BIN'; if (put !== 'KEEP' && put !== 'BIN') return { frames: [...frames, { ...frames.at(-1), lost: true }], why: `Your code said ${shown(v)}, not "KEEP" or "BIN".` }; frames.push({ k: 'belt', ms: 620, all, i: i + 1, put, lost: put !== right }); if (put !== right) return { frames, why: `${g.teeth} teeth and ${g.cracked ? 'a crack' : 'no crack'}: that one belongs in ${right === 'KEEP' ? 'KEEP' : 'the BIN'}.` }; }
      for (let i = 0; i < 4; i++) frames.push({ ...frames.at(-1), ms: 230, joy: true, put: '' }); return { frames, why: '' };
    },
    kinds: [
      pair('function sort(gear) {\n  if (gear.teeth >= 8 ▢ !gear.cracked)\n    return "KEEP";\n  return "BIN";\n}', ['&&', '||', '==='], ['9 6 12x 8 5x']),
      pair('function sort(gear) {\n  if (▢)\n    return "BIN";\n  return "KEEP";\n}', ['gear.teeth < 8 || gear.cracked', 'gear.teeth < 8 && gear.cracked', 'gear.teeth <= 8 || gear.cracked'], ['11 8 7 10x 9']),
      pair('function sort(gear) {\n  const ok = !gear.cracked;\n  return ok && gear.teeth ▢ 8\n    ? "KEEP" : "BIN";\n}', ['>=', '>', '<='], ['10 8 6 9x 12']),
    ] },
  { id: 'run', level: 2, name: 'Battery run', fn: 'next', text: 'Collect every battery before the turns run out. The closest one first.',
    async play(ask, { me, cells, most }) {
      const g = trip({ me: at(...me), cells: cells.map(c => at(...c)) }, 150);
      for (let n = 0; n < most; n++) { const { v } = await ask([g.me, g.cells.map(({ x, y }) => ({ x, y }))], g.state), to = v && g.cells.find(c => same(c, v)); if (!to) return g.end(`Your code said ${shown(v)}, and that is not a battery.`); const dx = to.x - g.me.x, dy = to.y - g.me.y; g.go(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : dy > 0 ? 'DOWN' : 'UP'); if (!g.cells.length) return g.end(''); }
      return g.end(`Out of turns, with ${g.cells.length} left.`);
    },
    kinds: [
      pair('function next(robot, batteries) {\n  const far = b =>\n    Math.abs(b.x - robot.x) ▢\n    Math.abs(b.y - robot.y);\n  return batteries\n    .sort((a, b) => far(a) - far(b))[0];\n}', ['+', '-', '*'], [{ me: [1, 3], cells: [[9, 2], [12, 5], [1, 5], [2, 4], [9, 5]], most: 22 }]),
      pair('function next(robot, batteries) {\n  const far = b => steps(robot, b);\n  let best = batteries[0];\n  for (const b of batteries)\n    if (far(b) ▢ far(best)) best = b;\n  return best;\n}', ['<', '>', '==='], [{ me: [7, 0], cells: [[9, 3], [7, 7], [9, 7], [3, 7], [9, 0]], most: 16 }]),
    ] },
  { id: 'home', level: 2, name: 'The way back', fn: 'home', text: 'The robot wants to go home the way it came.',
    async play(ask, { rows, went }) {
      const m = maze(rows), moves = [...went].map(c => ({ U: 'UP', D: 'DOWN', L: 'LEFT', R: 'RIGHT' })[c]), trail = [{ ...m.flag }]; for (const w of moves) trail.push(at(trail.at(-1).x + WAY[w][0], trail.at(-1).y + WAY[w][1]));
      const g = trip({ ...m, me: trail.at(-1), trail }, 190), { v } = await ask([moves], g.state); if (!Array.isArray(v)) return g.end(`Your code said ${shown(v)}, and that is not a list of moves.`); return walkAll(g, v, 'The robot is not home.');
    },
    kinds: [
      pair('function home(trip) {\n  return trip\n    .▢\n    .map(move => opposite(move));\n}', ['reverse()', 'sort()', 'slice()'], [{ rows: ['...#.........', '...#.........', '.......#.....', '.......#.##.#', '###....##....', '.......##....', '##F#...##....', '....#####....', '.............'], went: 'URUUURURRRRDRRRD' }]),
      pair('function home(trip) {\n  const way = [];\n  for (const move of trip)\n    way.▢(opposite(move));\n  return way;\n}', ['unshift', 'push', 'concat'], [{ rows: ['.............', '.......#.#...', '.....#####...', '.......##....', '...#...##....', '.F.#...#.....', '...#.#.......', '###..####....', '.....#.......'], went: 'UURRRDDRRDRRURUR' }]),
    ] },
  { id: 'statues', level: 2, name: 'Statues', fn: 'move', text: 'The cat looks up on turns 3, 6, 9 and so on. Stand still when it does.',
    async play(ask, [from, to, row]) {
      const g = trip({ me: at(from, row), flag: at(to, row), cat: { x: Math.round((from + to) / 2), y: row - 2, shut: true } }, 330);
      for (let n = 1; n <= 24; n++) { const { v } = await ask([n]), was = { ...g.me }; g.cat.shut = n % 3 !== 0; const bad = g.go(v); if (bad) return g.end(bad); if (!g.cat.shut && !same(was, g.me)) { g.cat.x = g.me.x; g.cat.y = g.me.y; g.shot(); return g.end(`It moved on turn ${n}, and the cat saw it.`); } if (same(g.me, g.flag)) return g.end(''); }
      return g.end('The robot never got to the flag.');
    },
    kinds: [
      pair('function move(turn) {\n  if (turn % 3 ▢ 0) return "WAIT";\n  return "RIGHT";\n}', ['===', '!==', '>'], [[3, 9, 6]]),
      pair('function move(turn) {\n  const looks = ▢;\n  return looks ? "WAIT" : "RIGHT";\n}', ['turn % 3 === 0', 'turn / 3 === 0', 'turn === 3'], [[2, 9, 5]]),
    ] },
  { id: 'souk', level: 2, name: 'In the souk', fn: 'guess', text: 'A lamp costs between 1 and 100 dirhams. Find the price in 7 guesses. The seller only says higher or lower.',
    async play(ask, { price, update }) {
      let low = 1, high = 100; const frames = [{ k: 'souk', ms: 300, low, high }], add = f => frames.push({ k: 'souk', ms: 640, low, high, ...f });
      for (let n = 1; n <= 7; n++) {
        const g = update ? Math.floor((low + high) / 2) : (await ask([low, high])).v; if (!Number.isInteger(g) || g < 1 || g > 100) { add({ guess: g, says: 'Ha!', lost: true }); return { frames, why: `Your code said ${shown(g)}. The seller laughs.` }; }
        if (g === price) { add({ guess: g, says: 'Deal!', deal: true }); for (let i = 0; i < 4; i++) add({ guess: g, says: 'Deal!', deal: true, joy: true, ms: 230 }); return { frames, why: '' }; }
        const says = g < price ? 'higher' : 'lower'; add({ guess: g, says }); if (update) { const { v } = await ask([{ low, high }, g, says]); low = v?.low; high = v?.high; } else if (says === 'higher') low = Math.max(low, g + 1); else high = Math.min(high, g - 1);
        if (!Number.isInteger(low) || !Number.isInteger(high) || low > high || low > price || high < price) { low = Math.max(1, Math.min(100, low || 1)); high = Math.max(low, Math.min(100, high || 100)); add({ guess: g, says: 'No!', lost: true }); return { frames, why: 'The price was in the part your code threw away.' }; }
      }
      add({ says: 'Too late', lost: true }); return { frames, why: 'Seven guesses, and no deal.' };
    },
    kinds: [
      pair('function guess(low, high) {\n  // the middle of what is left\n  return Math.floor((low ▢ high) / 2);\n}', ['+', '-', '*'], [{ price: 68 }]),
      pair('function guess(left, price, answer) {\n  if (answer === "higher")\n    left.low = price ▢;\n  else\n    left.high = price - 1;\n  return left;\n}', ['+ 1', '- 1', '* 2'], [{ price: 84, update: true }], { text: 'A lamp costs between 1 and 100 dirhams. After each guess, keep only the prices that are still possible.' }),
    ] },
  { id: 'zellige', level: 2, name: 'Zellige', fn: 'tile', text: 'Lay the tiles exactly like the faint pattern on the floor.',
    async play(ask, want) {
      const all = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) all.push([x, y]); const { v } = await ask(all, {}, true), as = c => c === 'blue' ? 1 : c === 'white' ? 0 : null, got = v.map(as), odd = v.findIndex(c => as(c) === null), plan = all.map(([x, y]) => want(x, y) ? 1 : 0);
      const frames = [{ k: 'tiles', ms: 90, plan, got, n: 0 }]; if (odd >= 0) return { frames: [{ ...frames[0], lost: true }], why: `Your code said ${shown(v[odd])}, not "blue" or "white".` };
      for (let n = 1; n <= W + H - 1; n++) frames.push({ k: 'tiles', ms: 95, plan, got, n }); const wrong = got.filter((g, i) => g !== plan[i]).length; if (wrong) { frames.push({ ...frames.at(-1), ms: 500, lost: true }); return { frames, why: `${wrong} of ${plan.length} tiles are not like the pattern.` }; }
      for (let i = 0; i < 5; i++) frames.push({ ...frames.at(-1), ms: 230, joy: true }); return { frames, why: '' };
    },
    kinds: [
      pair('function tile(x, y) {\n  if ((x + y) % 2 ▢ 0) return "blue";\n  return "white";\n}', ['===', '!==', '>='], [(x, y) => (x + y) % 2 === 0]),
      pair('function tile(x, y) {\n  if (x % 3 === 0 ▢ y % 3 === 1)\n    return "blue";\n  return "white";\n}', ['&&', '||', '!=='], [(x, y) => x % 3 === 0 && y % 3 === 1]),
      pair('function tile(x, y) {\n  const dx = Math.abs(x - 6);\n  const dy = Math.abs(y - 4);\n  const ring = dx ▢ dy;\n  return ring % 3 === 0 ? "blue" : "white";\n}', ['+', '-', '*'], [(x, y) => (Math.abs(x - 6) + Math.abs(y - 4)) % 3 === 0]),
    ] },
  { id: 'words', level: 2, name: 'Close in meaning', fn: 'search', text: 'Words with a similar meaning lie close together. That is how AI search works. Find the closest one.',
    async play(ask, { ask: word, at: from, words, best }) {
      const list = words.map(([w, x, y]) => ({ word: w, x, y })), { v } = await ask([{ word, x: from[0], y: from[1] }, list]), to = list.find(w => w.word === (v?.word ?? v)), first = { k: 'words', ms: 200, me: at(...from), q: { word, x: from[0], y: from[1] }, list }; if (!to) return { frames: [{ ...first, lost: true }], why: `Your code said ${shown(v)}, and that is not one of the words.` };
      const n = Math.max(3, Math.round(Math.hypot(to.x - from[0], to.y - from[1]) / .8)), ok = to.word === best, frames = [first]; for (let k = 1; k <= n; k++) frames.push({ ...first, ms: 130, to, me: at(from[0] + (to.x - from[0]) * k / n, from[1] + (to.y - from[1]) * k / n) }); const f = { ...frames.at(-1), ms: 230 };
      if (ok) for (let i = 0; i < 4; i++) frames.push({ ...f, joy: true }); else frames.push({ ...f, ms: 420, lost: true }); return { frames, why: ok ? '' : `"${to.word}" is not the closest to "${word}".` };
    },
    kinds: [
      pair('function search(ask, words) {\n  const far = w =>\n    Math.hypot(w.x - ask.x, w.y - ask.y);\n  words.sort((a, b) => ▢);\n  return words[0];\n}', ['far(a) - far(b)', 'far(b) - far(a)', 'a.x - b.x'], [{ ask: 'tagine', at: [4.2, 3.4], best: 'couscous', words: [['git', 11, 1.4], ['harira', 1.8, 5.6], ['python', 10.6, 3.4], ['couscous', 5.8, 4.9], ['medina', 7.6, 7.6], ['robot', 9.7, 5.7]] }]),
      pair('function search(ask, words) {\n  const far = w =>\n    Math.hypot(w.x - ask.x, w.y - ask.y);\n  return words.reduce((a, b) =>\n    far(a) ▢ far(b) ? a : b);\n}', ['<', '>', '==='], [{ ask: 'camel', at: [9, 5.4], best: 'caravan', words: [['server', 2.2, 1.6], ['desert', 10.9, 2.9], ['docker', 3.4, 3.4], ['caravan', 10.6, 6.9], ['lantern', 6.2, 6.4], ['token', 5.4, 1.4]] }]),
    ] },
  // ---- level 3 -------------------------------------------------------------------------------------------------------------------------
  { id: 'rocket', level: 3, name: 'Soft landing', fn: 'engine', text: 'Touch down at speed 5 or less. Full power is 4, and there is little fuel.',
    async play(ask, { h, v: speed, fuel }) {
      let y = h, v = speed, f = fuel; const frames = [{ k: 'sky', ms: 230, y, v, f, p: 0, top: h }];
      for (let n = 0; n < 60; n++) {
        const r = Number((await ask([y, v])).v); if (!isFinite(r)) return { frames: [...frames, { ...frames.at(-1), lost: true }], why: 'The engine needs a number from 0 to 4.' };
        const p = Math.min(f, Math.max(0, Math.min(4, Math.round(r)))); f -= p; v += 2 - p; y -= v; const down = y <= 0, lost = down && v > 5; frames.push({ k: 'sky', ms: 230, y: Math.max(0, y), v, f, p, top: h, lost });
        if (down) { if (!lost) for (let i = 0; i < 4; i++) frames.push({ ...frames.at(-1), p: 0, joy: true }); return { frames, why: lost ? `It hit the ground at speed ${v}.` : '' }; }
        if (y > h * 1.12) return { frames, why: 'The rocket flew away.' };
      }
      return { frames, why: 'The rocket never landed.' };
    },
    kinds: [
      pair('function engine(height, speed) {\n  // the way it still needs to brake\n  const way = speed * speed / 4 + 10;\n  return height ▢ way ? 4 : 0;\n}', ['<', '>', '==='], [{ h: 100, v: 6, fuel: 34 }]),
      pair('function engine(height, speed) {\n  // the way it still needs to brake\n  const way = speed * speed / 4 + 10;\n  return height < way ? ▢;\n}', ['4 : 0', '0 : 4', '2 : 2'], [{ h: 90, v: 4, fuel: 34 }]),
    ] },
  { id: 'wave', level: 3, name: 'The shortest way', fn: 'spread', text: 'Every square gets a number: its steps to the flag. The robot follows them down, and it has no turn to waste.',
    async play(ask, rows) {
      const m = maze(rows), g = trip(m, 150), { v } = await ask([{ ...m.flag, steps: 0 }], g.state), list = (v || []).filter(q => Number.isFinite(q.steps)), of = (x, y) => list.find(q => q.x === x && q.y === y)?.steps ?? Infinity; g.nums = [];
      for (let i = 0; i < list.length; i += 5) { g.nums = [...g.nums, ...list.slice(i, i + 5)]; g.shot({ ms: 60 }); }
      const most = shortest(m); for (let n = 0; n < most; n++) { let best = 'WAIT', low = of(g.me.x, g.me.y); for (const w of ['UP', 'DOWN', 'LEFT', 'RIGHT']) { const s = of(g.me.x + WAY[w][0], g.me.y + WAY[w][1]); if (s < low) { low = s; best = w; } } if (best === 'WAIT') return g.end('No number goes down from here.'); g.go(best); if (same(g.me, g.flag)) return g.end(''); }
      return g.end('That was a detour. No turns left.');
    },
    kinds: [
      pair('function spread(flag) {\n  const todo = [flag], done = [];\n  while (todo.length) {\n    const here = todo.▢();\n    done.push(here);\n    for (const next of free(here)) {\n      next.steps = here.steps + 1;\n      todo.push(next);\n    }\n  }\n  return done;\n}', ['shift', 'pop', 'at'], [['......#......', '##S##.#...#..', '....#.#...#..', '....#...#....', '.#..#...#....', '.#..#.#.#....', '.#..#.#.#....', '..#...#.#....', '..#...####.F.']]),
      pair('function spread(flag) {\n  const todo = [flag];\n  for (const here of todo) {\n    for (const next of free(here)) {\n      next.steps = ▢;\n      todo.push(next);\n    }\n  }\n  return todo;\n}', ['here.steps + 1', 'here.steps', 'here.steps - 1'], [['.............', '..##...#.....', '...#...#.....', '.S.#...#...F.', '...#.........', '...####......', '.............', '.......#.....', '.......#.....']]),
    ] },
  { id: 'cat', level: 3, name: 'Mind the cat', fn: 'score', text: 'The robot takes the move with the best score. The cat is half as fast, but it never gives up.',
    async play(ask, { me, cat, flag }) {
      const g = trip({ me: at(...me), cat: at(...cat), flag: at(...flag) }, 170);
      for (let n = 1; n <= 40; n++) {
        const ways = ['UP', 'DOWN', 'LEFT', 'RIGHT', 'WAIT'].map(w => [w, at(g.me.x + WAY[w][0], g.me.y + WAY[w][1])]).filter(([, p]) => g.open(p.x, p.y)), { v } = await ask(ways.map(([, p]) => [p, at(g.cat.x, g.cat.y), g.flag]), g.state, true); let k = 0; v.forEach((s, i) => { if (Number(s) > Number(v[k])) k = i; }); g.me = ways[k][1];
        if (same(g.me, g.cat)) { g.shot(); return g.end('The robot walked into the cat.'); } if (same(g.me, g.flag)) { g.shot(); return g.end(''); }
        if (n % 2 === 0) { const dx = g.me.x - g.cat.x, dy = g.me.y - g.cat.y; if (Math.abs(dx) >= Math.abs(dy)) g.cat.x += Math.sign(dx); else g.cat.y += Math.sign(dy); } g.shot(); if (same(g.me, g.cat)) return g.end('The cat got the robot.');
      }
      return g.end('The robot never got to the flag.');
    },
    kinds: [
      pair('function score(square, cat, flag) {\n  if (steps(square, cat) ▢) return -99;\n  return -steps(square, flag);\n}', ['< 3', '> 3', '=== 0'], [{ me: [0, 6], cat: [4, 6], flag: [10, 7] }]),
      pair('function score(square, cat, flag) {\n  if (steps(square, cat) < 3) return -99;\n  return ▢;\n}', ['-steps(square, flag)', 'steps(square, flag)', '-steps(square, cat)'], [{ me: [0, 0], cat: [6, 2], flag: [12, 7] }]),
    ] },
  { id: 'hill', level: 3, name: 'Down the valley', fn: 'step', text: 'This is how AI learns: feel the slope, take a step, again and again. Bring the robot to the lowest point.',
    async play(ask, { from, low }) {
      let x = from; const path = [x], frames = [{ k: 'hill', ms: 260, x, low, path: [x] }];
      for (let n = 0; n < 16; n++) {
        const { v } = await ask([x], { low }); if (typeof v !== 'number') { frames.push({ ...frames.at(-1), lost: true }); return { frames, why: `Your code said ${shown(v)}, and that is not a place.` }; } const was = x; x = Math.max(-2, Math.min(15, v)); path.push(x); const out = x < 0 || x > 13; frames.push({ k: 'hill', ms: 260, x, low, path: path.slice(), lost: out, out });
        if (out) return { frames, why: 'The robot went over the top and out of the picture.' }; if (Math.abs(x - low) < .12) { for (let i = 0; i < 4; i++) frames.push({ ...frames.at(-1), x: low, ms: 230, joy: true }); return { frames, why: '' }; } if (Math.abs(x - was) < .001) break;
      }
      frames.push({ ...frames.at(-1), lost: true }); return { frames, why: 'The robot never got to the lowest point.' };
    },
    kinds: [
      pair('function step(x) {\n  const rate = 0.2;\n  // slope(x) is above 0 where it goes up\n  return x ▢ rate * slope(x);\n}', ['-', '+', '*'], [{ from: 11.2, low: 4.5 }]),
      pair('function step(x) {\n  // how big is one step?\n  const rate = ▢;\n  return x - rate * slope(x);\n}', ['0.2', '2', '0'], [{ from: 2.2, low: 8 }]),
    ] },
  // ---- the last one --------------------------------------------------------------------------------------------------------------------
  { id: 'arena', level: 4, name: 'The arena', fn: 'worth', text: 'Get more points than Copper, who always takes the closest battery. The red one counts 4.',
    async play(ask, seed) {
      const g = arena(seed), rival = { ...RIVALS[1], rest: 1 }, frames = [], state = { w: W, h: H, walls: g.walls }, side = b => ({ x: b.x, y: b.y }); const shot = () => frames.push({ k: 'mat', ms: 125, duel: true, bots: g.bots.map(b => ({ x: b.x, y: b.y, score: b.score, mood: '' })), walls: g.walls, cells: g.cells.slice(), fx: g.fx, due: g.dueIn() }); shot();
      while (g.turn < 50) { const [me, foe] = g.bots; let to = null; if (g.cells.length) { const { v } = await ask(g.cells.map(({ x, y, power }) => [{ x, y, power }, side(me), side(foe)]), state, true); let top = -Infinity; v.forEach((s, i) => { const n = Number(s) - g.steps(me, g.cells[i]) / 1000; if (n > top) { top = n; to = g.cells[i]; } }); } g.step([to ? g.walk(me, to) : 'W', think(rival, g).move]); shot(); }
      const [a, b] = g.bots.map(x => x.score), f = frames.at(-1); f.bots[a > b ? 1 : 0].mood = 'off'; if (a > b) for (let i = 0; i < 4; i++) frames.push({ ...f, fx: [], ms: 230, joy: true }); return { frames, why: a > b ? '' : a === b ? `A draw, ${a} to ${b}. You need one more.` : `Copper won, ${b} to ${a}.` };
    },
    kinds: [
      pair('function worth(battery, me) {\n  // big and close is best\n  return battery.power ▢\n    steps(me, battery);\n}', ['/', '*', '+'], [6]),
      pair('function worth(battery, me, foe) {\n  const mine = steps(me, battery);\n  const its = steps(foe, battery);\n  // leave what Copper gets first\n  if (its ▢ mine) return 0;\n  return battery.power / mine;\n}', ['<', '>', '==='], [59]),
    ] },
];
function shortest(m) { const seen = new Map([[m.me.y * W + m.me.x, 0]]); for (const q = [m.me]; q.length;) { const p = q.shift(), d = seen.get(p.y * W + p.x); if (same(p, m.flag)) return d; for (const [x, y] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const n = at(p.x + x, p.y + y), k = n.y * W + n.x; if (n.x >= 0 && n.y >= 0 && n.x < W && n.y < H && !seen.has(k) && !m.walls.some(w => same(w, n))) { seen.set(k, d + 1); q.push(n); } } } return 99; }

// A run has ten rounds: code and questions take turns, it gets harder on the way, and the arena comes last.
// turn picks other versions of the challenges every time. asked: which questions this player has had already, by topic.
const PLAN = [1, 'morocco', 'software', 2, 'ai', 'morocco', 3, 'software', 'ai', 4], mix = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function pick(turn, asked) {
  return PLAN.map(what => {
    if (typeof what === 'number') { const c = mix(CHALLENGES.filter(c => c.level === what))[0], k = c.kinds[(turn + c.id.length) % c.kinds.length]; return { ...c, ...k, text: k.text || c.text, options: mix(k.options), key: `${c.id}${c.kinds.indexOf(k)}`, best: k.options[0] }; }
    const all = QUIZ[what], had = asked[what] ||= []; if (had.length >= all.length) had.splice(0, had.length - 2); const n = mix(all.map((_, i) => i).filter(i => !had.includes(i)))[0]; had.push(n); const q = all[n];
    return { quiz: what, name: TOPIC[what], text: q.ask, options: mix(q.options), best: q.options[0], fact: q.fact, art: q.art, key: `${what}${n}` };
  });
}
// Runs one answer. program(code, name) gives something with ask() and stop(). Resolves to every picture, and why it did not work.
export async function attempt(ch, answer, program) {
  const p = program(ch.code.replace('▢', () => answer), ch.fn), frames = []; let why = '';
  try { for (const t of ch.tests) { const r = await ch.play((...a) => p.ask(...a), t); while (frames.at(-1)?.joy) frames.pop(); if (frames.length) r.frames[0].cut = true; frames.push(...r.frames); why = r.why; if (why) break; } }
  catch (e) { why = `${e.message}.`; } finally { p.stop(); }
  return { frames, why };
}
