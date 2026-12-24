// Tin Bot Arena: the shared ranking. There is no account and no server of our own: a score is a small signed note that several public
// Nostr relays keep. A player gets a key on their first visit, and that key is the only thing that identifies them.
// The points are counted in the player's own browser, as in any small web game, so they are good for fun and not for prizes.

import { schnorr, utils, etc } from './secp256k1.js';
import { RIVALS } from './referee.js';
import { LOOKS } from './art.js';

const RELAYS = ['wss://relay.damus.io', 'wss://relay.primal.net', 'wss://nos.lol', 'wss://offchain.pub', 'wss://nostr.mom', 'wss://relay.ditto.pub'];
const TESTING = /^(localhost|127\.)/.test(location.hostname), APP = TESTING ? 'tin-bot-arena-test' : 'tin-bot-arena', KIND = 30078, TOP = 30;
// To take somebody off the board, add their public key here. It is the data-key of their row.
const HIDDEN = new Set([]);

// ---- what this browser remembers ------------------------------------------------------------------------------------------
export const keep = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem('tinbot.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tinbot.' + k, JSON.stringify(v)); } catch { /* a private window: play on without it */ } },
};
const { bytesToHex: hex, hexToBytes: bytes } = etc, HEX = /^[0-9a-f]{64}$/;
let secret = keep.get('key'); if (!HEX.test(secret)) { secret = hex(utils.randomSecretKey()); keep.set('key', secret); }
export const player = hex(schnorr.getPublicKey(bytes(secret)));

// ---- names ----------------------------------------------------------------------------------------------------------------
export const cleanName = s => [...String(s ?? '').normalize('NFKC').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 14).join('').trim();
const BAD = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('eyJhIjogWyJmdWNrIiwgInNoaXR0IiwgImJ1bGxzaGl0IiwgImJpdGNoIiwgImN1bnQiLCAibmlnZ2VyIiwgIm5pZ2dhIiwgImZhZ2dvdCIsICJ3aG9yZSIsICJhc3Nob2xlIiwgInB1c3N5IiwgImJhc3RhcmQiLCAid2Fua2VyIiwgIm1vdGhlcmYiLCAiaGl0bGVyIiwgInBvcm4iLCAidmFnaW5hIiwgInBlbmlzIiwgImRpbGRvIiwgImJsb3dqb2IiLCAicmV0YXJkIiwgInB1dGFpbiIsICJjb25uYXJkIiwgImNvbm5hc3NlIiwgInNhbG9wZSIsICJlbmN1bGUiLCAiZW5jdWxlciIsICJuaXF1ZSIsICJuaXF1ZXIiLCAiYmF0YXJkIiwgInBlZG9waGlsIiwgInNoYXJtb3V0YSIsICJjaGFybW91dGEiLCAic2hhcm11dGEiLCAiOWFoYmEiLCAicWFoYmEiLCAia2FoYmEiLCAiOTdiYSIsICJrYTdiYSIsICJ6YW1lbCIsICJ6YW1sIiwgImxrYWhiYSIsICJ0YWJvbm1vayIsICJ0Ym9ubW9rIiwgIm5pa21vayIsICLZgtit2KjYqSIsICLYtNix2YXZiNi3IiwgItiy2KfZhdmEIiwgItmG2YrZgyJdLCAidyI6IFsic2hpdCIsICJhc3MiLCAiY29jayIsICJkaWNrIiwgInNsdXQiLCAicmFwZSIsICJuYXppIiwgImN1bSIsICJ0aXQiLCAidGl0cyIsICJmYWciLCAia2trIiwgInB1dGUiLCAibWVyZGUiLCAiYml0ZSIsICJjb3VpbGxlIiwgImNvdWlsbGVzIiwgInBkIiwgIm50bSIsICJmZHAiLCAiemViIiwgInplYmkiLCAiemJpIiwgInpvYiIsICJ0Ym9uIiwgIjd3aSIsICJod2kiLCAibm1pIiwgInNleCIsICJzZXhlIiwgImFudXMiLCAia3lzIiwgItiy2KgiLCAi2YPYsyIsICLYt9mK2LIiXX0='), c => c.charCodeAt(0))));
export function rude(name) {
  const low = name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), plain = low.replace(/[01345@$!7]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' })[c]);
  return [low, plain].some(t => { const words = t.split(/[^\p{L}\p{N}]+/u), joined = words.join(''); return BAD.a.some(b => joined.includes(b)) || BAD.w.some(b => words.includes(b) || joined === b); });
}

// ---- the rows ---------------------------------------------------------------------------------------------------------------
export const EACH = 1000, LEAST = 100, COUNT = 10;          // points for one round at most and at least, and rounds in a run
// Four targets between the players, so that there is something to pass from the first day.
const targets = RIVALS.map((r, i) => ({ target: true, name: r.name, look: { c: r.c, h: r.h }, score: [2500, 5000, 7000, 9000][i] }));
const found = new Map();                                    // player key -> every score we have heard of from them
export const board = { state: 'load', rows: targets.slice().sort((a, b) => b.score - a.score), players: 0, best: 0, rank: 0, changed() {} };

const claims = () => { const out = []; for (const list of found.values()) { let top = null; for (const e of list) if (e.ok !== false && (!top || e.score > top.score)) top = e; if (top) out.push(top); } return out.sort((a, b) => b.score - a.score || a.at - b.at); };
function redraw() {
  const all = claims(), good = all.filter(e => e.ok).slice(0, TOP), me = found.has(player) ? all.find(e => e.key === player) : null;
  board.players = all.length; board.best = me?.score || 0; board.rank = me ? 1 + all.filter(e => e !== me && (e.score > me.score || (e.score === me.score && e.at < me.at))).length : 0;
  let n = 0; board.rows = [...good, ...targets].sort((a, b) => b.score - a.score || (a.target ? 1 : 0) - (b.target ? 1 : 0) || a.at - b.at).map(e => e.target ? e : { ...e, rank: ++n, me: e.key === player });
  board.changed();
}

const sha = async text => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));
const idOf = n => sha(JSON.stringify([0, n.pubkey, n.created_at, n.kind, n.tags, n.content]));
async function honest(e) {                                  // the note really comes from the player it names
  try { return await idOf(e.note) === e.id && await schnorr.verifyAsync(bytes(e.note.sig), bytes(e.id), bytes(e.key)); } catch { return false; }
}
let busy = false, more = false;
async function check() {                                    // from the highest score down, until the list is full
  if (busy) { more = true; return; } busy = true;
  do {
    more = false; let good = 0;
    for (const e of claims()) { if (good >= TOP) break; if (e.ok === undefined) { e.ok = await honest(e); if (!e.ok) more = true; await new Promise(r => setTimeout(r)); } if (e.ok) good++; }
  } while (more);
  busy = false; redraw(); relays.forEach(heal);
}

function read(n) {                                          // a note from a relay is only text from a stranger: take nothing for granted
  if (!n || n.kind !== KIND || !HEX.test(n.id) || !HEX.test(n.pubkey) || HIDDEN.has(n.pubkey) || typeof n.content !== 'string' || n.content.length > 600 || !Array.isArray(n.tags) || !n.tags.some(t => t?.[0] === 't' && t[1] === APP)) return null;
  let d; try { d = JSON.parse(n.content); } catch { return null; }
  if (!d || !Array.isArray(d.p) || !d.p.length || d.p.length > COUNT || !d.p.every(p => Number.isInteger(p) && p >= LEAST && p <= EACH)) return null;
  const name = cleanName(d.n); return { id: n.id, key: n.pubkey, note: n, name: !name || rude(name) ? 'Player' : name, look: LOOKS[d.l] || LOOKS[0], score: d.p.reduce((a, b) => a + b), time: Number.isInteger(d.t) && d.t > 0 && d.t < 36000 ? d.t : 0, at: Number(n.created_at) || 0 };
}
function take(n) {
  const e = read(n); if (!e) return; const list = found.get(e.key) || []; if (list.some(x => x.id === e.id)) return;
  list.push(e); found.set(e.key, list); clearTimeout(take.wait); take.wait = setTimeout(check, 120);
}

// ---- the relays ---------------------------------------------------------------------------------------------------------------
const relays = RELAYS.map(url => ({ url, ws: null, ready: false, done: false, tries: 0, has: new Set(), sent: 0 })), waiting = new Map();
const settle = () => { if (relays.some(r => r.ready && r.done)) board.state = 'on'; else if (relays.every(r => r.done)) board.state = 'off'; redraw(); };
function open(r) {
  if (r.ws) return; let ws; try { ws = r.ws = new WebSocket(r.url); } catch { r.done = true; return settle(); }
  const slow = setTimeout(() => ws.close(), 15000);
  ws.onopen = () => { ws.send(JSON.stringify(['REQ', 'top', { kinds: [KIND], '#t': [APP], limit: 500 }])); };
  ws.onmessage = m => {
    let d; try { d = JSON.parse(m.data); } catch { return; }
    if (d[0] === 'EVENT') { if (HEX.test(d[2]?.id)) r.has.add(d[2].id); take(d[2]); }
    if (d[0] === 'EOSE') { clearTimeout(slow); r.ready = r.done = true; r.tries = 0; settle(); heal(r); }
    if (d[0] === 'OK') { if (d[2]) r.has.add(d[1]); waiting.get(d[1])?.(!!d[2], r); }
  };
  ws.onclose = ws.onerror = () => { clearTimeout(slow); if (r.ws !== ws) return; r.ws = null; r.ready = false; r.done = true; settle(); if (r.tries++ < 4) setTimeout(() => open(r), 2500 * 2 ** r.tries); };
}
// Relays forget now and then. Whoever has the page open hands the best scores back to a relay that no longer has them.
function heal(r) {
  if (!r.ready || busy) return; const own = found.get(player) || [], list = [...claims().filter(e => e.ok).slice(0, 10), ...own.filter(e => e.score === board.best)];
  for (const e of list) if (!r.has.has(e.id) && r.sent < 3) { r.has.add(e.id); setTimeout(() => r.ready && r.ws.send(JSON.stringify(['EVENT', e.note])), 1500 * ++r.sent); }       // a few, and slowly
}
export function connect(changed) {
  board.changed = changed; const old = keep.get('last'); if (old) take(old);       // my own best is on the board right away, even offline
  redraw(); relays.forEach(open); addEventListener('online', () => relays.forEach(r => { r.tries = 0; open(r); }));
}

// Puts a run on the board. points: one number for each solved round. time: seconds spent thinking. Resolves to 'saved' once a relay has it, 'later' when none can be
// reached, 'old' when an earlier run was better.
export async function save({ name, look, points, time }) {
  if (points.reduce((a, b) => a + b, 0) <= board.best) return 'old';
  const note = { pubkey: player, created_at: Math.floor(Date.now() / 1000), kind: KIND, tags: [['d', APP], ['t', APP]], content: JSON.stringify({ n: name, l: look, p: points, t: time }) };
  if (TESTING) note.tags.push(['expiration', String(note.created_at + 86400)]);
  note.id = await idOf(note); note.sig = hex(await schnorr.signAsync(bytes(note.id), bytes(secret)));
  keep.set('last', note); take(note);
  return new Promise(done => {
    const end = r => { clearTimeout(t); waiting.delete(note.id); done(r); }, t = setTimeout(() => end('later'), 14000), again = new Set();
    waiting.set(note.id, (ok, r) => { if (ok) end('saved'); else if (!again.has(r)) { again.add(r); setTimeout(() => r.ready && r.ws.send(JSON.stringify(['EVENT', note])), 4000); } });     // too busy: ask once more
    for (const r of relays) if (r.ready) { r.has.add(note.id); r.ws.send(JSON.stringify(['EVENT', note])); } else { r.tries = 0; open(r); }
  });
}
