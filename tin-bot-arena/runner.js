// Tin Bot Arena: runs the player's answer. The code gets its own locked worker, as in the first Tin Bot Arena: it cannot reach the page,
// the network or anything saved here, and it is stopped if it never ends.

// What the code of a challenge may use besides its own arguments. This is sent into the worker, so it uses nothing from outside.
// now: the situation of this turn, {w, h, walls}. said: what the code did by calling step() or free().
export function kit(now, said) {
  const near = (a, b) => Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) <= 2, wall = (x, y) => (now.walls || []).some(w => w.x === x && w.y === y);
  const around = p => [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => ({ x: p.x + x, y: p.y + y })).filter(q => q.x >= 0 && q.y >= 0 && q.x < now.w && q.y < now.h && !wall(q.x, q.y));
  const steps = (a, b) => { const seen = { [a.x + ',' + a.y]: 0 }; for (const q = [a]; q.length;) { const p = q.shift(), d = seen[p.x + ',' + p.y]; if (p.x === b.x && p.y === b.y) return d; for (const n of around(p)) if (seen[n.x + ',' + n.y] === undefined) { seen[n.x + ',' + n.y] = d + 1; q.push(n); } } return 99; };
  return {
    near, steps,
    slope: x => 2 * (x - now.low),                          // how steep the valley is at x
    step: way => { said.push(way); if (said.length > 40) throw new Error('the robot never stops walking'); },
    opposite: way => ({ UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' })[way],
    free: p => { if (!said.length) said.push(p); const out = around(p).filter(q => !said.some(s => s.x === q.x && s.y === q.y)); said.push(...out); return out; },
  };
}

// Takes away everything a worker could use to talk to the outside.
function lock(scope) {
  const keep = new Set('Object Function Array Number parseFloat parseInt Infinity NaN undefined Boolean String Symbol Date Promise RegExp Error AggregateError EvalError RangeError ReferenceError SyntaxError TypeError URIError globalThis JSON Math Intl Map BigInt Set WeakMap WeakSet Proxy Reflect Iterator isFinite isNaN self constructor'.split(' '));
  for (let o = scope; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Reflect.ownKeys(o)) {
    if (typeof k === 'symbol' || keep.has(k)) continue;
    try { delete o[k]; } catch { /* some cannot be deleted, so they are emptied below */ }
    if (k in o) try { Object.defineProperty(o, k, { value: undefined, configurable: false, writable: false }); } catch { /* read only already */ }
  }
}
const source = (code, name) => `(load => {
  const post = self.postMessage.bind(self), listen = self.addEventListener.bind(self); (${lock})(self);
  const now = {}, said = [], tools = (${kit})(now, said); for (const k in tools) self[k] = tools[k];
  const why = e => (e && e.name || 'Error') + ': ' + (e && e.message || e); let run = null, bad = ''; try { run = load(); } catch (e) { bad = why(e); }
  post({ ready: true });
  listen('message', ({ data: { id, args, state, each } }) => {
    Object.assign(now, { walls: [] }, state); said.length = 0;
    try { if (bad) throw 0; const v = each ? args.map(a => run(...a)) : run(...args); post({ id, v: JSON.parse(JSON.stringify({ v: v === undefined ? null : v })).v, said }); } catch (e) { post({ id, bad: bad || why(e), said }); }
  });
})(function () { 'use strict';
${code}
; return ${name}; });`;

export class Program {
  constructor(code, name) {
    const url = URL.createObjectURL(new Blob([source(code, name)], { type: 'text/javascript' })); this.id = 0; this.wait = new Map(); this.worker = new Worker(url);
    this.worker.onmessage = ({ data }) => { if (data.ready) { URL.revokeObjectURL(url); this.warm = true; for (const w of this.wait.values()) this.hurry(w); return; } const w = this.wait.get(data.id); if (!w) return; this.wait.delete(data.id); clearTimeout(w.clock); if (data.bad) w.no(new Error(data.bad)); else w.yes(data); };
    this.worker.onerror = e => { e.preventDefault?.(); this.stop(String(e.message || 'The code could not start').replace(/^Uncaught /, '')); };   // the code cannot even be read
  }
  ask(args, state = {}, each = false) {                     // one call. Resolves to {v, said}, or fails with the message of the error
    return new Promise((yes, no) => { if (this.dead) return no(new Error(this.dead)); const id = ++this.id, w = { yes, no }; this.wait.set(id, w); this.hurry(w); this.worker.postMessage({ id, args, state, each }); });
  }
  hurry(w) { clearTimeout(w.clock); w.clock = setTimeout(() => this.stop('This code never stops'), this.warm ? 900 : 6000); }      // starting up may take a moment on a slow phone
  stop(why = 'stopped') { this.dead ||= why; this.worker.terminate(); for (const w of this.wait.values()) { clearTimeout(w.clock); w.no(new Error(this.dead)); } this.wait.clear(); }
}
