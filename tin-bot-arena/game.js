// Tin Bot Arena: the game on the page. The challenges are in challenges.js, the player's code runs in runner.js, mat.js acts it out and
// scores.js keeps the shared ranking.

import { CHALLENGES, pick, attempt } from './challenges.js';
import { closed, visit } from './quiz.js';
import { Program } from './runner.js';
import { LOOKS, face } from './art.js';
import { RIVALS } from './referee.js';
import { rest, play, fit, colours, hear } from './mat.js';
import { ranking, cleanName, rude, keep } from './scores.js';

const EACH = 1000, LEAST = 100, COUNT = 10;                  // points for one round at most and at least, and rounds in a run
const { board, connect, save: putUp } = ranking({
    app: 'tin-bot-arena', targets: RIVALS.map((r, i) => ({ target: true, name: r.name, look: { c: r.c, h: r.h }, score: [2500, 5000, 7000, 9000][i] })),
    read: d => Array.isArray(d.p) && d.p.length && d.p.length <= COUNT && d.p.every(p => Number.isInteger(p) && p >= LEAST && p <= EACH) ? { score: d.p.reduce((a, b) => a + b), look: LOOKS[d.l] || LOOKS[0], time: Number.isInteger(d.t) && d.t > 0 && d.t < 36000 ? d.t : 0 } : null,
});
const save = ({ name, look, points, time }) => putUp({ n: name, l: look, p: points, t: time }, points.reduce((a, b) => a + b, 0));

const $ = id => document.getElementById(id), body = document.body, still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), put = (el, html) => { if (el.was !== html) el.innerHTML = el.was = html; }, num = n => n.toLocaleString('en-US'), nap = ms => new Promise(r => setTimeout(r, ms)), clock = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const me = { name: '', look: Math.floor(Math.random() * LOOKS.length), sound: true, turn: Math.floor(Math.random() * 6), ...keep.get('me', {}) }, remember = () => keep.set('me', me); if (!LOOKS[me.look]) me.look = 0;
const program = (code, name) => new Program(code, name), actors = () => [LOOKS[me.look], RIVALS[1]];

// ---- sound ----------------------------------------------------------------------------------------------------------------------------
let ear = null; const wake = () => { try { ear ??= new (window.AudioContext || window.webkitAudioContext)(); ear.resume?.(); } catch { ear = null; } };
const tone = (from, to, len, type = 'triangle', vol = .08, wait = 0) => {
    if (!me.sound || !ear || body.dataset.view === 'home') return; const t = ear.currentTime + wait, o = ear.createOscillator(), g = ear.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ear.destination); o.start(t); o.stop(t + len + .03);
};
const tune = (notes, gap) => notes.forEach((s, i) => tone(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), .2, 'triangle', .09, i * gap));
hear(f => { if (f.creak) tone(180, 260, .3, 'sawtooth', .02); else if (typeof f.jump === 'number') tone(520, 880, .28, 'triangle', .07); else if (f.k === 'doors' && f.step) tone(210, 170, .04, 'square', .012); else if (f.pour) tone(300 + f.tea * 40, 340 + f.tea * 40, .16, 'sine', .05); else if (f.k === 'tiles' && f.n && !f.joy) tone(420 + f.n * 22, 400 + f.n * 22, .04, 'triangle', .04); else if (f.says && !f.joy) tone(f.deal ? 520 : 340, f.deal ? 780 : 300, .1, 'triangle', .06); else if (f.fx?.some(x => x.t === 'pick' && !x.who)) tone(520, 780, .09); else if (f.hit) tone(900, 240, .12, 'square', .025); else if (f.put) tone(300, 210, .08, 'square', .025); else if (f.k === 'sky' && f.p) tone(90, 70, .16, 'sawtooth', .03); else if (f.k === 'mat' && !f.joy && !f.duel && !f.nums) tone(210, 170, .04, 'square', .012); });

// ---- the code with its gap -----------------------------------------------------------------------------------------------------------------
const WORDS = /(\/\/[^\n]*)|("[^"\n]*"?|'[^'\n]*'?)|\b(\d+)\b|\b(const|let|for|of|while|if|else|return|function|true|false|new)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;       // comment, text, number, word, function
const tint = code => { let out = '', at = 0; for (const m of code.matchAll(WORDS)) { const k = m.findIndex((g, i) => i && g !== undefined); out += esc(code.slice(at, m.index)) + `<i class="${' ctnwf'[k]}">${esc(m[0])}</i>`; at = m.index + m[0].length; } return out + esc(code.slice(at)); };
const gap = () => $('gap'), fill = (text, mark = '') => { const g = gap(); g.value = text; g.className = mark; g.style.width = Math.max(3, text.length) + 'ch'; };

// ---- a run -------------------------------------------------------------------------------------------------------------------------------------
let run = null, last = 0; const left = () => Math.max(LEAST, Math.round(EACH - run.used / 100 - run.missed * 250)), total = () => run.points.reduce((a, b) => a + b, 0);      // ten points a second, 250 for a wrong answer
function begin() { wake(); me.turn++; remember(); me.asked ||= {}; run = { list: pick(me.turn, me.asked), at: -1, points: [], first: 0, time: 0 }; remember(); for (const c of run.list) if (c.art) new Image().src = painting(c.art); show('ask'); next(); }
const painting = name => `../moroccan-history/assets/chapters/${name}.webp`;
function next() {
    if (++run.at >= COUNT) return finish(); const c = run.now = run.list[run.at]; Object.assign(run, { used: 0, missed: 0, busy: false, solved: false, job: (run.job || 0) + 1, tried: new Set(), room: closed() }); $('ask').className = c.quiz ? 'quiz' : ''; $('code').hidden = !!c.quiz; $('art').hidden = !c.art; if (c.art) $('art').src = painting(c.art);
    $('what').textContent = c.name; $('text').textContent = c.text; $('said').innerHTML = run.at || touch ? '' : '<span class="hint">Pick a piece, or click the gap and type your own.</span>';
    if (!c.quiz) $('code').innerHTML = tint(c.code).replace('▢', `<input id="gap" aria-label="The missing code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"${touch ? ' readonly tabindex="-1"' : ''}>`); else $('code').innerHTML = '<input id="gap">'; fill('');
    $('bits').innerHTML = c.options.map((o, i) => `<button type="button" data-i="${i}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join('') + '<button type="button" class="run" hidden>Run</button>';
    $('dots').innerHTML = run.list.map((_, i) => `<li class="${i < run.at ? 'done' : i === run.at ? 'now' : ''}"></li>`).join(''); $('dots').setAttribute('aria-label', `Round ${run.at + 1} of ${COUNT}`); $('sum').textContent = run.at ? `${num(total())} points` : '';
    gap().oninput = () => { const g = gap(); fillKeep(g); $('bits').lastElementChild.hidden = !g.value.trim(); }; gap().onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); answer(gap().value); } };
    $('side').scrollTop = 0; scrollTo(0, 0); fit(); $('what').focus({ preventScroll: true }); if (c.quiz) rest([run.room], actors()); else preview(c, run.job);
}
const fillKeep = g => { g.className = ''; g.style.width = Math.max(3, g.value.length) + 'ch'; };
// Before the first answer the mat already shows the scene: the first picture is the same whatever the answer is.
async function preview(c, job) { const r = await attempt({ ...c, tests: c.tests.slice(0, 1) }, c.best, program); if (!run || job !== run.job) return; run.scene = r.frames[0]; if (!run.busy && !run.missed) rest(r.frames, actors()); }

async function answer(text) {
    text = text.trim(); if (!run || run.solved || !text || run.tried.has(text)) return; const job = ++run.job, c = run.now, bits = [...$('bits').querySelectorAll('[data-i]')], bit = bits.find((_, i) => c.options[i] === text), now = left();
    run.busy = true; run.tried.add(text); wake(); tone(330, 350, .04); fill(text, 'busy'); $('bits').lastElementChild.hidden = true; $('said').innerHTML = '';
    const door = c.options.indexOf(text), r = c.quiz ? { frames: visit(run.room, door, text === c.best), why: text === c.best ? '' : 'Only a cat behind that door.' } : await attempt(c, text, program); if (job !== run.job) return;
    if (c.quiz) run.room = r.frames.at(-1);
    if (r.why) run.missed++; else { run.solved = true; bits.forEach(b => { b.disabled = true; }); }
    if (!r.frames.length && run.scene) { const f = run.scene; rest([{ ...f, lost: true, ...(f.bots && { bots: [{ ...f.bots[0], mood: 'off' }, ...f.bots.slice(1)] }) }], actors()); }      // the code broke before anything moved: the robot blows a fuse
    if (r.frames.length) { showMat(); if (!await play(r.frames, actors()) || job !== run.job) return; } run.busy = false;
    if (r.why) { fill(text, 'no'); if (bit) { bit.className = 'no'; bit.disabled = true; } $('said').innerHTML = `<span class="bad">${esc(r.why)}</span>`; tone(260, 90, .4, 'sawtooth', .035); return; }
    fill(text, 'yes'); if (bit) bit.className = 'yes'; run.points.push(now); run.time += run.used / 1000; if (!run.missed) run.first++; $('dots').children[run.at].className = 'done'; $('sum').textContent = `${num(total())} points`; tune([0, 4, 7, 12], .1);
    $('said').innerHTML = `${c.fact ? `<span class="fact">${esc(c.fact)}</span>` : ''}<span><span class="plus">+${num(now)}</span><span class="took">${(run.used / 1000).toFixed(1)} s</span></span><button class="main" type="button">${run.at === COUNT - 1 ? 'See your score' : 'Next'}</button>`; const go = $('said').lastElementChild; go.onclick = next; go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
    if (run.at === 4) early();
}
const early = () => { if (me.name && run?.points.length) save({ name: me.name, look: me.look, points: run.points.slice(), time: Math.round(run.time) }).catch(() => {}); };         // whoever stops halfway still counts
// On a phone the answers can be below the mat: bring it back into view when something is about to happen on it.
function showMat() { const r = $('room').getBoundingClientRect(); if (r.top < 0) $('room').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); }
$('bits').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; answer(b.dataset.i ? run.now.options[b.dataset.i] : gap().value); };
addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return; const typing = e.target.tagName === 'INPUT';
    if (e.key === 'Escape') { e.preventDefault(); if (typing && e.target.id === 'gap') e.target.blur(); else if (body.dataset.view === 'ask') home(); else leave(); return; }
    if (body.dataset.view === 'ask' && !typing && /^[1-9]$/.test(e.key)) $('bits').querySelector(`[data-i="${e.key - 1}"]:enabled`)?.click();
});
const leave = () => { try { if (parent !== window) parent.document.getElementById('tin-bot-arena')?.close(); } catch { /* not inside the laptop */ } };
function tick(t) {                                             // the battery runs down while the player is thinking, never while something moves
    requestAnimationFrame(tick); const dt = Math.min(250, t - last); last = t; if (body.dataset.view !== 'ask' || !run?.now) return; if (!run.busy && !run.solved && !document.hidden) run.used += dt;
    const n = run.solved ? run.points[run.at] ?? run.held ?? left() : left(); if (tick.n !== n) { tick.n = n; $('power').lastElementChild.textContent = num(n); $('power').firstElementChild.style.transform = `scaleX(${n / EACH})`; $('power').classList.toggle('low', n < 400); }
}

// ---- the end of a run -------------------------------------------------------------------------------------------------------------------------------
async function finish() {
    const n = run.first; run.now = null; show('end'); $('total').textContent = `${num(total())} points`; $('story').textContent = `All ten solved in ${clock(run.time)} minutes${n === COUNT ? ', every one at the first try.' : n ? `, ${n} of them at the first try.` : '.'}`; $('credit').hidden = !run.list.some(c => c.art);
    $('late').hidden = !!me.name; $('place').textContent = me.name ? '' : 'Enter a name to save this score.'; (me.name ? $('again') : $('name2')).focus({ preventScroll: true }); party(); tune([0, 4, 7, 12, 16, 19], .11); if (me.name) await hand();
}
async function hand() {                                        // put the run on the board and say where it lands
    const mine = run; $('place').textContent = 'Saving your score.'; let r; try { r = await save({ name: me.name, look: me.look, points: mine.points, time: Math.round(mine.time) }); } catch (e) { console.warn('The score could not be saved.', e); r = 'later'; }
    await nap(350); if (run !== mine || body.dataset.view !== 'end') return; const where = `You are number ${board.rank} of ${board.players}.`;
    $('place').textContent = r === 'old' ? `Your best is still ${num(board.best)} points. ${where}` : r === 'later' ? "The shared ranking can't be reached right now. Your score is kept here and goes up next time." : where; ranks();
}
function party() { if (still.matches) return; for (let i = 0; i < 34; i++) { const p = document.createElement('i'); p.className = 'scrap'; p.style.cssText = `left:${Math.random() * 100}%;background:${['#2747b8', '#ffc933', '#d8402f', '#1f9a70', '#c9a468'][i % 5]};animation-delay:${Math.random() * .8}s;--r:${Math.random() * 900 - 450}deg;--x:${Math.random() * 120 - 60}px`; body.append(p); setTimeout(() => p.remove(), 3200); } }

// ---- names -------------------------------------------------------------------------------------------------------------------------------------------------
function named(input, oops) { const n = cleanName(input.value), bad = n && rude(n); oops.textContent = bad ? 'Please pick another name.' : ''; if (bad) { input.focus(); return false; } me.name = n; input.value = n; remember(); return true; }
$('go').onsubmit = e => { e.preventDefault(); if (named($('name'), $('oops'))) begin(); };
$('late').onsubmit = async e => { e.preventDefault(); if (!named($('name2'), $('oops2'))) return; if (!me.name) { $('oops2').textContent = 'Type a name first.'; return; } $('late').hidden = true; $('again').focus({ preventScroll: true }); await hand(); };
const dress = () => put($('look'), face(LOOKS[me.look], 46)); $('look').onclick = () => { me.look = (me.look + 1) % LOOKS.length; remember(); dress(); };
$('sound').setAttribute('aria-pressed', me.sound); $('sound').onclick = () => { me.sound = !me.sound; remember(); $('sound').setAttribute('aria-pressed', me.sound); wake(); tone(330, 350, .04); };
$('again').onclick = begin; $('other').onclick = () => home();
$('share').onclick = async () => {
    const url = new URL('./', location.href).href, text = `I got ${num(total())} points in ${clock(run.time)} in Tin Bot Arena, ten quick rounds of code, AI and Morocco on Ismail Moussaoui's portfolio. Can you beat that?`, b = $('share');
    try { if (navigator.share && touch) await navigator.share({ title: 'Tin Bot Arena', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Challenge a friend'; }, 2200); } } catch (e) { if (e?.name !== 'AbortError') b.textContent = url; }
};

// ---- the ranking on the page ------------------------------------------------------------------------------------------------------------------------------------
function ranks() {
    put($('list'), board.rows.map(r => `<li class="${r.me ? 'me' : ''}${r.target ? 'target' : ''}"${r.key ? ` data-key="${r.key}"` : ''}><span class="n">${r.rank || ''}</span>${face(r.look, 34)}<span><b>${esc(r.name)}</b>${r.target ? '<small>Target</small>' : r.me || r.time ? `<small>${[r.me && 'You', r.time && `${clock(r.time)} min`].filter(Boolean).join(', ')}</small>` : ''}</span><em>${num(r.score)}</em></li>`).join(''));
    $('note').textContent = board.state === 'load' ? 'Fetching the latest scores.' : board.state === 'off' ? "The shared ranking can't be reached right now. You can still play." : !board.players ? 'Nobody has a score yet. Yours will be the first.' : 'Your name and score are public.';
}

// ---- the first page ---------------------------------------------------------------------------------------------------------------------------------------------------
function show(view) { body.dataset.view = view; $('start').hidden = view !== 'home'; $('ask').hidden = view !== 'ask'; $('end').hidden = view !== 'end'; if (view !== 'ask') ranks(); $('side').scrollTop = 0; scrollTo(0, 0); fit(); }
function home() { if (run) { run.job++; if (run.now) early(); } run = null; $('name').value = me.name; show('home'); demo(); if (!touch) $('name').focus({ preventScroll: true }); }
let showing = 0;
async function demo() {                                        // the toys show what they do, one scene after the other
    const my = ++showing, list = ['tea', 'mice', 'zellige', 'doors', 'souk', 'rocket', 'home', 'words', 'hill', 'cat', 'doors', 'gears', 'arena', 'wave', 'statues'];
    for (let n = 0; my === showing && body.dataset.view === 'home'; n++) { const c = CHALLENGES.find(c => c.id === list[n % list.length]), k = c?.kinds[Math.floor(n / list.length) % c.kinds.length], r = c ? await attempt({ ...c, ...k }, k.options[0], program) : { frames: visit(closed(), n % 3, true) }; if (my !== showing || body.dataset.view !== 'home') return; if (still.matches) return rest(r.frames, actors()); if (!await play(r.frames, actors())) return; await nap(500); }
}
dress(); colours(); home(); new ResizeObserver(fit).observe($('room')); requestAnimationFrame(tick); document.fonts?.ready.then(fit); connect(() => { if (body.dataset.view !== 'ask') ranks(); });
new MutationObserver(colours).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
if (/^(localhost|127\.)/.test(location.hostname)) window.__arena = { get run() { return run; }, board, begin, answer, next, CHALLENGES };                // only for the tests on this computer
