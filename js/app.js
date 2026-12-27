{
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const zone = Object.fromEntries(BB.zones.map(z => [z.id, z])), items = BB.entries.filter(e => zone[e.zone]);
const byId = Object.fromEntries(items.map(e => [e.id, e]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const off = new Set(load('atlas-off', [])), found = BB.store.found;
const svg = $('map'), panel = $('panel'), stage = $('stage'), [W, H] = BB.world;
const at = e => { const [x, y, w, h] = zone[e.zone].box; return [x + e.x / 100 * w, y + e.y / 100 * h]; };
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BB.kinds[k][2]}" fill="${BB.kinds[k][1]}" fill-rule="evenodd"/></svg>`;
// Phones and tablets get lighter drawing.
BB.lite = matchMedia('(pointer:coarse)').matches || innerWidth <= 720;
// A phone on its side is short: the panel stands beside the map. Any other narrow screen is small: the panel slides up from below.
const short = () => innerHeight <= 480 && innerWidth >= 560, small = () => innerWidth <= 720 && !short();
let sel = null, view = { x: 0, y: 0, k: .3 };

// ---------- drawing ----------
const mid = z => [z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2];
const G = BB.graph;
const ROAD = { path: ['#e9d3a4', ''], lift: ['#9fd6e8', '10 7'], drop: ['#e9d3a4', '2 7'], secret: ['#c3e08c', '6 8'], shortcut: ['#ff9d5c', '9 7'], key: ['#f5cb52', '16 9'], warp: ['#bd93f2', '1 11'] };
const LABEL = { path: 'Path', lift: 'Lift', drop: 'Drop', secret: 'Hidden way', shortcut: 'Shortcut', key: 'Locked way', warp: 'Warp' };
const grain = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = BB.art.rng('grain'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v < .6 ? 0 : 220; d.data[i + 3] = v < .6 ? r() * 70 : r() * 26; } g.putImageData(d, 0, 0); return c.toDataURL(); };
const road = e => { const [c, d] = ROAD[e.kind] || ROAD.path, w = e.inside ? 4 : 6;
  return `<g class="road ${e.inside ? 'in' : e.walk ? 'built' : ''} ${e.rite ? 'rite' : e.kind === 'warp' ? 'warp' : ''}" data-edge="${e.i}"><path d="${e.d}" stroke="#0b090a" stroke-width="${w + 4}" opacity=".6"/><path d="${e.d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/><path class="hit" d="${e.d}" stroke-width="24"/>${e.oneway ? arrow(e, c) : ''}</g>`; };
function arrow(e, c) { const a = G.nodes[e.from], b = G.nodes[e.to]; return `<path class="arr" transform="translate(${e.m}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})" d="M10 0l-16-9l5 9l-5 9z" fill="${c}"/>`; }
// Where a road leaves the first zone and reaches the second, as fractions of its length.
function spans() { for (const e of G.edges) if (!e.inside) { const a = G.nodes[e.from].zone, b = G.nodes[e.to].zone, h = (z, p) => BB.art.loops(z).some(l => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }); let s = 0, t = 1; while (s < .8 && h(a, e.at(s))) s += .02; while (t > s + .08 && h(b, e.at(t))) t -= .02; e.span = [Math.max(0, s - .03), Math.min(1, t + .03)];
    // Bridges, stairs and dream paths reach further over the lower zone, which makes them long enough to climb.
    const far = { bridge: .22, stairs: .12, clock: .2, door: .08, fall: .1, road: .12, grove: .06, cave: .08 }[e.way], low = BB.heights[a.id] < BB.heights[b.id]; if (far) low ? e.span[0] = Math.max(.14, Math.min(e.span[0], e.span[0] - far)) : e.span[1] = Math.min(.86, Math.max(e.span[1], e.span[1] + far)); } }
const sign = (e, t, to) => { const [x, y] = e.at(t); return `<g class="sign" data-edge="${e.i}" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}"><text>To ${esc(to.name)}</text></g>`; };
let still = null;
function draw() {
  for (const z of BB.zones) z.pal = z.pal.map((c, i) => { const n = parseInt(c.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255], g = v[0] * .3 + v[1] * .59 + v[2] * .11; return '#' + v.map(q => Math.round((q + (g - q) * [.42, .45, .2][i]) * [.8, .86, 1][i]).toString(16).padStart(2, '0')).join(''); });
  spans(); const roadsBetween = G.edges.filter(e => e.walk);
  const r = BB.art.rng('sky');
  let stars = ''; for (let i = 0; i < 420; i++) stars += `M${(r() * (W + 800) - 400).toFixed(0)} ${(r() * (H + 600) - 300).toFixed(0)}h${(1 + r() * 2).toFixed(1)}v2h-2z`;
  const defs = BB.zones.map(z => `<clipPath id="c-${z.id}"><path d="${z.d = BB.art.outline(z)}"/></clipPath><radialGradient id="g-${z.id}" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="color-mix(in srgb,${z.pal[1]} 45%,${z.pal[0]})"/><stop offset="1" stop-color="${z.pal[0]}"/></radialGradient>`).join('');
  const zones = BB.zones.map(z => {
    const [x, y, w, h] = z.box, size = Math.min(34, w / z.name.length * 1.9), far = Math.min(58, w / z.name.length * 2.25);
    return `<g class="zone" data-zone="${z.id}"><path d="${z.d}" transform="translate(10 22)" fill="#000" opacity=".5"/><path d="${z.d}" transform="translate(4 12)" fill="color-mix(in srgb,${z.pal[0]} 45%,#000)"/><path d="${z.d}" transform="translate(2 6)" fill="color-mix(in srgb,${z.pal[0]} 75%,#000)"/><path d="${z.d}" fill="url(#g-${z.id})"/><g clip-path="url(#c-${z.id})" >${BB.art.fill(z)}</g><path class="edge" d="${z.d}" fill="none" stroke="${z.pal[2]}" stroke-width="3" stroke-opacity=".55"/></g>`;
  }).join('');
  const names = BB.zones.map(z => { const [x, y, w, h] = z.box, size = Math.min(34, w / z.name.length * 1.9), far = Math.min(58, w / z.name.length * 2.25); return Object.entries(z.landmarks).map(([n, p]) => `<text class="mark" data-in="${z.id}" data-x="${x + p[0] / 100 * w}" data-y="${y + p[1] / 100 * h}">${esc(n)}</text>`).join('')
      + `<text class="zlabel" data-z="${z.id}" data-near="${size}" data-far="${far}" fill="${z.pal[2]}">${esc(z.name)}</text>`; }).join('');
  // The still part of the map: live shapes on computers, picture tiles on phones (js/board.js).
  const shades = `${defs}<pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image width="256" height="256" href="${grain()}"/></pattern><radialGradient id="moon"><stop offset="0" stop-color="#f6e6c4"/><stop offset=".32" stop-color="#e2b98a"/><stop offset=".36" stop-color="#a5553f" stop-opacity=".45"/><stop offset="1" stop-color="#a5553f" stop-opacity="0"/></radialGradient><linearGradient id="sky" x2="1"><stop offset="0" stop-color="#1a1c24"/><stop offset=".58" stop-color="#1d151b"/><stop offset="1" stop-color="#2a1626"/></linearGradient>`;
  const ground = roadsOn => `<path d="M-3000-3000h9000v8000h-9000z" fill="url(#sky)"/><path d="${stars}" fill="#cdbfae" opacity=".35"/><circle cx="1215" cy="430" r="190" fill="url(#moon)"/>${zones}${roadsOn ? `<g id="causeways">${roadsBetween.map(BB.ways.draw).join('')}</g>` : ''}<g id="plans">${BB.zones.map(z => BB.plans.plan(z)).join('')}</g><path d="${BB.zones.map(z => z.d).join('')}" fill="${BB.lite ? 'none' : 'url(#grain)'}" pointer-events="none"/>`;
  const touch = BB.zones.map(z => `<g class="zone" data-zone="${z.id}"><path d="${z.d}"/></g>`).join('');
  still = on => `<defs>${shades}</defs><style>.ln,#causeways .ln{fill:none}#causeways path:not(.ln){stroke-linejoin:round}</style>${ground(on)}`;
  svg.innerHTML = `<defs>${BB.lite ? '' : shades}</defs>
  <g id="world"><g id="ground">${BB.lite ? touch : ground(true)}</g><g id="roads">${G.edges.map(road).join('')}</g><g id="veil"></g><g id="nodes">${Object.values(G.nodes).map(n => `<circle class="node" data-node="${esc(n.key)}" cx="${n.x}" cy="${n.y}" r="7"/>`).join('')}</g><g id="seals">${BB.ways.seals()}</g><g id="pins"></g><g id="signs">${roadsBetween.map(e => sign(e, Math.max(.06, e.span[0] - .05), G.nodes[e.to].zone) + (e.oneway ? '' : sign(e, Math.min(.94, e.span[1] + .05), G.nodes[e.from].zone))).join('')}</g><g id="names">${names}</g></g>`;
  $('pins').innerHTML = [...items].sort((a, b) => (a.type === 'boss') - (b.type === 'boss')).map(e => {
    const k = BB.kindOf(e), col = BB.kinds[k][1], big = e.type === 'boss', s = big ? 17 : e.type === 'npc' ? 13 : 11, [x, y] = at(e), q = s / 17;
    return `<g class="pin ${e.type === 'item' ? 'minor' : ''}" data-id="${esc(e.id)}" data-k="${k}" data-x="${x}" data-y="${y}" tabindex="0" role="button" aria-label="${esc(e.name)}"><g class="s"><circle r="${s}" fill="${big ? '#4a120e' : '#17130f'}"/><circle class="ring" r="${s}" fill="none" stroke="${col}" stroke-width="2"/><path transform="scale(${q}) translate(-12 -12)" d="${BB.kinds[k][2]}" fill="${big ? '#ffe2d2' : col}" fill-rule="evenodd"/>${big ? '<path class="cut" d="M-15 11Q-3 1 16-13Q4 5-15 11zM-9 15Q3 7 15-3Q6 9-9 15z"/>' : ''}</g></g>`;
  }).join('');
}
svg.classList.toggle('lite', BB.lite); draw();
const world = $('world'), pins = [...document.querySelectorAll('.pin')];

// ---------- view ----------
// While a finger or an animation moves the map, phones slide the finished picture and redraw it once it rests.
const over = $('over'); over.innerHTML = `<g id="moving"><g id="flow">${BB.lite ? '' : BB.ways.flow()}</g><g id="trace"></g><g id="badges"></g><g id="hint"></g></g>`;
let base = null, rest = 0, lastK = 0;
const look = () => ({ roads: $('showroads').checked, warps: $('showwarps').checked });
const board = BB.lite ? BB.board({ stage, before: svg, art: still, look, moved: () => board.paint(view), roads: G.edges.filter(e => e.kind !== 'warp' && !e.rite && (e.inside || e.oneway)).map(e => { const a = G.nodes[e.from], b = G.nodes[e.to], [color, dash] = ROAD[e.kind] || ROAD.path; return { d: e.d, inside: e.inside, color, dash: dash.split(' ').filter(Boolean).map(Number), m: String(e.m).split(',').map(Number), arrow: e.oneway && { a: Math.atan2(b.y - a.y, b.x - a.x) } }; }) }) : null;
// If a browser cannot turn the drawing into a picture, the live drawing comes back.
if (board) board.fail = () => { svg.classList.remove('lite'); $('ground').innerHTML = still(true); night.unlite(); };
const track = BB.tracker(found), shield = BB.shield(items, track);
const night = BB.night({ svg, over, host: board && $('board'), items, at, found, whole: z => track.zone(z).complete, hid: z => shield.hidesZone(z), changed: () => V3?.night() });
// On phones the live layer is a little larger than the screen, so pins do not pop in at the edges while it slides.
let edge = [0, 0]; const sizeUp = () => { if (!board) return; edge = [stage.clientWidth * .25 | 0, stage.clientHeight * .25 | 0]; svg.style.cssText += `;width:${stage.clientWidth + 2 * edge[0]}px;height:${stage.clientHeight + 2 * edge[1]}px;margin:-${edge[1]}px 0 0 -${edge[0]}px`; }; sizeUp();
// The chosen boss stands over its pin. It is a page element of its own, so it stays smooth while the map moves.
const ghost = $('boss'), ghostImg = ghost.querySelector('img'); let shown = null, called = null, summon = 0;
const tall = () => Math.min(small() ? 170 : 250, stage.clientHeight * (short() ? .45 : .3));
function standBoss(x, y, grow) { ghost.style.transform = `translate(${x}px,${y}px) scale(${Math.max(.3, Math.min(1.25, grow))})`; }
const placeBoss = () => { if (shown && !in3d()) { const [x, y] = at(shown); standBoss(view.x + x * view.k, view.y + y * view.k - 12, (view.k / 2) ** .7); } };
function callBoss(e) {
  const turn = ++summon; if (shown) namesSoon(); shown = null; called = e?.type === 'boss' ? e : null; ghost.classList.remove('up', 'fall'); ghost.classList.toggle('dead', !!called && found.has(called.id));
  if (e?.type !== 'boss') { setTimeout(() => { if (turn === summon) ghost.hidden = true; }, 350); return; }
  ghost.hidden = true;
  const files = [`photos/pins-web/${e.id}.webp`, `photos/pins/${e.id}.png`], next = i => {
    if (!files[i]) return; const t = new Image(); t.onerror = () => turn === summon && next(i + 1);
    t.onload = () => { if (turn !== summon) return; const k = Math.min(1, 1.5 * t.height / t.width); ghostImg.src = t.src; ghost.style.setProperty('--h', Math.round(tall() * k) + 'px'); ghost.style.setProperty('--w', Math.round(tall() * k * t.width / t.height) + 'px'); shown = e; ghost.hidden = false; placeBoss(); namesSoon(); V3?.sync(); void ghost.offsetWidth; ghost.classList.add('up'); };
    t.src = files[i];
  }; next(0);
}
function paint() {
  const w = stage.clientWidth, h = stage.clientHeight, k = view.k;
  view.x = Math.max(w * .3 - W * k, Math.min(w * .7, view.x)); view.y = Math.max(h * .3 - H * k, Math.min(h * .7, view.y));
  $('moving').setAttribute('transform', `translate(${view.x} ${view.y}) scale(${k})`); placeBoss(); placeHint(); placeBadges(); board?.paint(view); night.paint(view);
  if (BB.lite && base) {
    const r = k / base.k, dx = view.x - base.x * r, dy = view.y - base.y * r; clearTimeout(rest);
    if (r > .55 && r < 1.9 && Math.abs(dx) < w * .24 && Math.abs(dy) < h * .24) { svg.style.transform = `translate(${dx + edge[0] * (1 - r)}px,${dy + edge[1] * (1 - r)}px) scale(${r})`; rest = setTimeout(commit, 130); return; }
  }
  commit();
}
function commit() {
  clearTimeout(rest); const k = view.k; base = { ...view }; svg.style.transform = '';
  world.setAttribute('transform', `translate(${view.x + edge[0]} ${view.y + edge[1]}) scale(${k})`);
  svg.classList.toggle('far', k < .62); svg.classList.toggle('mid', k >= .62 && k < .9); svg.classList.toggle('near', k >= .9);
  svg.classList.toggle('tiny', k < .2); for (const c of ['far', 'mid', 'near', 'tiny']) over.classList.toggle(c, svg.classList.contains(c)); sortNames(); if (k === lastK) return; lastK = k;
  const s = pinScale(k) / k;
  for (const p of pins) p.setAttribute('transform', `translate(${p.dataset.x} ${p.dataset.y}) scale(${s})`);
}
const pinScale = k => Math.min(1.25, Math.max(small() ? .4 : .62, k ** .5)), pinR = p => p.dataset.k === 'boss' ? 17 : byId[p.dataset.id].type === 'npc' ? 13 : 11;
// Pins on the flat map right now, in screen pixels.
function pinsNow() { const { x, y, k } = view, s = pinScale(k), out = [], tiny = k < .2; for (const p of pins) { if (p.classList.contains('veiled') || (pick ? p.dataset.k !== wanted() : p.style.display === 'none' || k < .62 && p.classList.contains('minor') || tiny && /^(lamp|npc)$/.test(p.dataset.k))) continue; out.push({ id: p.dataset.id, x: x + p.dataset.x * k, y: y + p.dataset.y * k, r: pinR(p) * s }); } return out; }
// Names keep a readable size at every zoom. They move aside for each other, the pins and the boss, or wait until there is room.
const ruler = document.createElement('canvas').getContext('2d'), texts = [...document.querySelectorAll('.zlabel,.sign,.mark')].map(el => ({ el, kind: el.classList[0], z: zone[el.dataset.z], x: +el.dataset.x, y: +el.dataset.y, text: el.textContent, was: '' }));
const measure = () => { for (const t of texts) { ruler.font = t.kind === 'zlabel' ? "20px 'IM Fell English',Georgia,serif" : "italic 20px 'Alegreya Sans',sans-serif"; t.wide = ruler.measureText(t.text).width / 20; } }; measure();
let naming = 0; const namesSoon = () => { naming ||= requestAnimationFrame(() => { naming = 0; sortNames(); }); };
document.fonts?.ready.then(() => { measure(); namesSoon(); });
function sortNames() {
  const { x, y, k } = view, w = stage.clientWidth, h = stage.clientHeight, slim = small();
  const bar = [$('guide'), $('router')].find(b => !b.hidden), box = [4, bar ? bar.offsetTop + bar.offsetHeight + 4 : 4, w - 4, h - sheetH() - 4], show = [], here = byId[sel]?.zone || location.hash.slice(1);
  for (const t of texts) {
    if (t.el.classList.contains('veiled')) continue;
    if (t.kind === 'zlabel') {
      const [a, b, c, d] = t.z.box, px = t.px = Math.min(slim ? 26 : 34, Math.max(10, (k < .62 ? t.el.dataset.far : t.el.dataset.near) * k)), L = x + a * k, R = L + c * k, T = y + b * k, B = T + d * k; t.w = t.wide * px + 6; t.h = px * 1.05; t.top = true;
      const cx = (L + R) / 2, cy = T - 12 * k - px * .3, inside = R > box[0] && L < box[2] && B > box[1] && T < box[3]; t.spots = [[cx, cy]];
      // The name of a zone that runs off the screen slides along, so it can always be read.
      if (inside) { const lo = box[0] + t.w / 2, hi = box[2] - t.w / 2, X = Math.max(lo, Math.min(hi, cx)), Y = Math.max(box[1] + t.h / 2, cy), ok = q => q >= L && q <= R; if (lo < hi && Y < B - 20) t.spots = [X, lo, hi, (X + lo) / 2, (X + hi) / 2].filter(ok).map(q => [q, Y]); if (T - t.h > box[1] && ok(X)) t.spots.push([X, cy - t.h]); }
      t.rank = t.z.id === here ? 0 : 1; show.push(t); continue;
    }
    if (k < .9 || t.kind === 'sign' && !$('showroads').checked) { t.off = true; if (t.was !== null) { t.was = null; t.el.classList.add('hid'); } continue; }
    const sx = x + t.x * k, sy = y + t.y * k; if (sx < -w * .4 || sx > w * 1.4 || sy < -h * .4 || sy > h * 1.4) { if (t.was !== null) { t.was = null; t.el.classList.add('hid'); } continue; }
    const mark = t.kind === 'mark', px = t.px = mark ? Math.max(12, Math.min(slim ? 14 : 16, 12.5 * k)) : Math.max(12, Math.min(slim ? 14 : 16, 15 * k)), gap = Math.max(15, 15 * k); t.w = t.wide * px + 4; t.h = px * 1.1; t.rank = mark ? 2 : 3;
    const side = t.w / 2 + 13; t.spots = mark ? [[sx, sy + gap], [sx, sy - gap], [sx + side, sy], [sx - side, sy]] : [[sx, sy - gap * 1.4], [sx, sy + gap * 1.4]]; show.push(t);
  }
  show.sort((a, b) => a.rank - b.rank); const blocks = [], dots = k < .62 ? [] : pinsNow().map(p => [p.x, p.y, p.r, p.id === sel || byId[p.id].type === 'boss']);
  if (shown) { const [a, b] = at(shown), g = Math.max(.3, Math.min(1.25, (k / 2) ** .7)), fw = parseFloat(ghost.style.getPropertyValue('--w')) * g * .42, fh = parseFloat(ghost.style.getPropertyValue('--h')) * g, X = x + a * k, Y = y + b * k - 12; blocks.push([X - fw, Y - fh, X + fw, Y]); }
  BB.tidy(show, { view: box, blocks, dots }).forEach((p, i) => {
    const t = show[i], to = p && `translate(${((p[0] - x) / k).toFixed(1)} ${((p[1] + t.px * .3 - y) / k).toFixed(1)}) scale(${(t.px / 20 / k).toFixed(4)})`; if (to === t.was) return;
    if (p) t.el.setAttribute('transform', to); if (!p !== !t.was || t.was === '') t.el.classList.toggle('hid', !p); t.was = to;
  });
}
const min = () => Math.min(stage.clientWidth / W, stage.clientHeight / H) * .85;
function zoomAt(f, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
  const k = Math.max(min(), Math.min(4, view.k * f)), r = k / view.k;
  view = { k, x: x - (x - view.x) * r, y: y - (y - view.y) * r }; paint();
}
let anim = 0;
let V3 = null; const in3d = () => V3 && V3.on;
// How much of the map the resting panel covers on a phone. Opening it further does not move the map.
// Before anything new opens: forget a waiting tap, an open pin list and a panel that is still on its way out.
// How much the map says by itself.
const HELP = { explorer: 'You explore. The map shows where you have been and stays quiet until you ask.', guide: 'Shows the names of all places and bosses, and what to do next.', all: 'Everything, with the guided journey and the speedrun path.' }; let help = 'all';
let running = false, runPath = []; const settled = auto => { running = false; hush(); taps.cancel(); unask(); quarry = null; planned = false; endPick(); if (!auto) showNightBox(false); tonight = null; badge([]); $('omen').hidden = true; if ($('trace').classList.contains('blood')) { $('trace').innerHTML = ''; $('trace').classList.remove('blood'); cancelAnimationFrame(walk); V3?.wipe(); } if (landing) plain(); };
const PEEK = .46, sheetH = () => small() && !panel.classList.contains('home') ? Math.min(panel.offsetHeight, stage.clientHeight * PEEK) : 0;
function fly(cx, cy, k, ms = 450, lift = 0) {
  if (in3d()) return V3.fly(cx, cy, k, lift);
  cancelAnimationFrame(anim); cancelAnimationFrame(walk);
  const sheet = sheetH();
  const to = { k, x: stage.clientWidth / 2 - cx * k, y: (stage.clientHeight - sheet) / 2 - cy * k }, from = { ...view }, t0 = performance.now();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { view = to; return paint(); }
  const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)), q = 1 - (1 - p) ** 3; for (const n of ['k', 'x', 'y']) view[n] = from[n] + (to[n] - from[n]) * q; paint(); if (p < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
const fit = () => { if (in3d()) return V3.home(); const k = Math.min(stage.clientWidth / (W + 40), stage.clientHeight / (H + 60)); cancelAnimationFrame(anim); view = { k, x: (stage.clientWidth - W * k) / 2, y: (stage.clientHeight - H * k) / 2 }; paint(); };
// A click on open ground lets the boss go and pulls back to the whole map.
let whole = false;
const leaveBoss = () => { whole = true; if (location.hash.length > 1) go(''); else route(); };
function pullBack() { whole = false; if (in3d()) { press(0); return V3.home(); } fly(W / 2, H / 2, Math.min(stage.clientWidth / (W + 40), stage.clientHeight / (H + 60)), 900); }
const flyZone = z => fly(...mid(z), Math.min(2.2, Math.min(stage.clientWidth / z.box[2], stage.clientHeight / z.box[3]) * .85));

// ---------- pointer ----------
const pts = new Map(), taps = BB.taps(), swipe = BB.swipe(); let moved = 0, gap = 0, downOn = null;
// When pins lie on top of each other, a small list asks which one is meant.
const which = $('which'), unask = () => which.hidden = true;
function ask(ids, p) {
  which.innerHTML = `<p>Which one?</p>${ids.map(i => `<button data-go="${esc(i)}"${found.has(i) ? ' class="done"' : ''}>${icon(BB.kindOf(byId[i]))}<span>${esc(byId[i].name)}</span></button>`).join('')}`; which.hidden = false; $('tip').hidden = true;
  const w = which.offsetWidth, h = which.offsetHeight, H = stage.clientHeight - sheetH(); which.style.left = Math.max(8, Math.min(p[0] - w / 2, stage.clientWidth - w - 8)) + 'px'; which.style.top = Math.max(8, p[1] + 18 + h > H ? p[1] - h - 18 : p[1] + 18) + 'px';
}
which.onclick = e => { const b = e.target.closest('button'); if (b) { unask(); openPin(b.dataset.go); } };
const choose = (near, p) => near.length > 1 ? ask(near.map(q => q.id), p) : openPin(near[0].id);
// Double tap or double click: twice as close, around that point.
function zoomTo(f, x, y) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return zoomAt(f, x, y); cancelAnimationFrame(anim); const k0 = view.k, k1 = Math.min(4, k0 * f), t0 = performance.now(), tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 300)), q = 1 - (1 - p) ** 3; zoomAt(k0 * (k1 / k0) ** q / view.k, x, y); if (p < 1) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); }
// After a swipe the map glides on for a moment.
function glide(v) { let last = performance.now(); const tick = t => { const d = Math.max(0, Math.min(50, t - last)), f = Math.exp(-d / 260); last = t; view.x += v[0] * d; view.y += v[1] * d; v = [v[0] * f, v[1] * f]; paint(); if (Math.hypot(...v) > .02) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); }
const local = e => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); unask(); if (!pts.size) { moved = 0; downOn = e.target; swipe.start(); taps.hold(); } pts.set(e.pointerId, local(e)); svg.setPointerCapture(e.pointerId); if (pts.size === 2) { gap = spread(); moved = 99; taps.cancel(); } });
svg.addEventListener('pointermove', e => {
  const p = local(e), o = pts.get(e.pointerId);
  if (!o) return hover(e, p);
  pts.set(e.pointerId, p);
  if (pts.size === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); swipe.add(...p, e.timeStamp); if (moved > 5) { taps.cancel(); if (hinted) hint(null); view.x += p[0] - o[0]; view.y += p[1] - o[1]; svg.classList.add('drag'); $('tip').hidden = true; paint(); } }
  else if (pts.size === 2) { const [a, b] = [...pts.values()], g = spread(); zoomAt(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = g; swipe.start(); }
});
svg.addEventListener('pointerup', e => {
  if (!pts.delete(e.pointerId)) return; svg.classList.remove('drag');
  if (pts.size) return; if (moved > 5) { const v = swipe.speed(e.timeStamp); if (v) glide(v); return; }
  const p = local(e), pin = downOn.closest('.pin'), z = downOn.closest('.zone'), ed = downOn.closest('.road,.sign,.seal'), nd = downOn.closest('.node');
  const near = BB.near(pinsNow(), p, e.pointerType !== 'mouse'), exact = nd || ed && !ed.matches('.road');
  if (near.length && (pin || !exact || near[0].d <= near[0].r)) { taps.cancel(); choose(near, p); }
  else if (!pick && downOn.closest('.watcher')) { taps.cancel(); tellEyes(); }
  else if (pin || nd || ed) { taps.cancel(); if (pin) openPin(pin.dataset.id); else if (nd) openNode(nd.dataset.node); else if (!pick) showEdge(G.edges[ed.dataset.edge]); }
  else taps.tap(p, e.timeStamp, () => { if (pick) return; if (called) leaveBoss(); else if (z) go(z.dataset.zone); }, () => zoomTo(2, ...p));
});
svg.addEventListener('pointercancel', e => { pts.delete(e.pointerId); svg.classList.remove('drag'); });
svg.addEventListener('pointerleave', e => { $('tip').hidden = true; if (hinted && e.pointerType !== 'touch') hint(null); });
svg.addEventListener('wheel', e => { e.preventDefault(); unask(); taps.cancel(); cancelAnimationFrame(anim); zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...local(e)); }, { passive: false });
function hover(e, p) {
  if (lampPick()) { const n = BB.near(pinsNow(), p, e.pointerType === 'pen')[0]; if ((n?.id ?? null) !== hinted) hint(n?.id ?? null); if (n) return; }
  const pin = e.target.closest('.pin'), ed = e.target.closest('.road,.seal'), nd = e.target.closest('.node'), t = $('tip'), g = ed && G.edges[ed.dataset.edge]; t.hidden = !(pin || ed || nd); if (t.hidden) return;
  const d = pin ? byId[pin.dataset.id] : nd ? { name: G.nodes[nd.dataset.node].name, short: 'Click for ways on from here' } : { name: wayName(g), short: `${G.nodes[g.from].name} to ${G.nodes[g.to].name}` }; t.innerHTML = `${pin ? lampPhoto(d) : ''}${esc(d.name)}<small>${esc(d.short)}</small>`;
  t.style.left = Math.max(4, Math.min(p[0] + 16, stage.clientWidth - 270)) + 'px'; t.style.top = Math.min(p[1] + 16, stage.clientHeight - 90) + 'px';
}
svg.addEventListener('keydown', e => {
  const pin = e.target.closest('.pin'), m = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
  if (pin && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPin(pin.dataset.id); }
  else if (m) { e.preventDefault(); view.x += m[0]; view.y += m[1]; paint(); }
  else if (e.key === '+' || e.key === '=') zoomAt(1.3); else if (e.key === '-') zoomAt(1 / 1.3);
});
$('zin').onclick = () => in3d() ? V3.zoom(1.4) : zoomAt(1.4); $('zout').onclick = () => in3d() ? V3.zoom(1 / 1.4) : zoomAt(1 / 1.4); $('zfit').onclick = fit;

// ---------- details ----------
const sec = (t, b) => b ? `<h3>${t}</h3>${b}` : '', para = t => t ? String(t).split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('') : '';
const list = (a, tag = 'ul') => a?.length ? `<${tag}>${a.map(s => `<li>${esc(s)}</li>`).join('')}</${tag}>` : '';
const facts = o => { const r = Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)); return r.length ? `<dl>${r.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : typeof v === 'number' ? v.toLocaleString('en') : v)}</dd>`).join('')}</dl>` : ''; };
const btns = all => { const a = all.filter(e => e.type ? !shield.hides(e.id) : !shield.hidesZone(e.id)), n = all.length - a.length; return all.length ? `<div class="links">${a.map(e => `<button data-go="${esc(e.id)}"${e.type === 'boss' && found.has(e.id) ? ' class="done"' : ''}>${esc(e.name)}</button>`).join('')}${n ? `<span class="still">${a.length ? `and ${n} still hidden` : things(n) + ' still hidden'}</span>` : ''}</div>` : ''; };
// Story that gives things away stays folded while the shield is up.
const tale = (t, b) => b && shield.on ? `<details class="tale"><summary>${t} <small>may contain spoilers</small></summary>${b}</details>` : sec(t, b);
const speech = e => (e.lines || []).map(l => `<blockquote>“${esc(l.text)}”<small>${esc(l.when)}</small></blockquote>`).join('') + para(e.speech);
const top = (ic, name, sub, col, tick = '') => `<div class="top" style="background:linear-gradient(135deg,${col},transparent),var(--panel)">${ic}<button id="grow" aria-label="Show more or less" aria-expanded="${panel.classList.contains('tall')}"></button><button id="close" aria-label="Close details">✕</button><h2>${esc(name)}</h2><div class="under"><small>${sub}</small>${tick}</div></div>`;
// The game itself says Nightmare Slain for these three and Prey Slaughtered for everyone else.
const NIGHTMARES = ['boss-mergos-wet-nurse', 'boss-moon-presence', 'boss-orphan-of-kos'];
const picture = (art, name, id) => `<figure id="pic">${art}<img alt="${esc(name)}" decoding="sync" hidden><figcaption class="slain">${NIGHTMARES.includes(id) ? 'Nightmare slain' : 'Prey slaughtered'}</figcaption></figure>`;
// Boss pictures are found and loaded ahead of time, so a panel opens with the right one already in place.
const shots = new Map(), grab = src => new Promise(ok => { const t = new Image(); t.onload = () => ok(t); t.onerror = () => ok(null); t.src = src; });
function shot(id) {
  if (shots.has(id)) return shots.get(id);
  const r = { url: undefined }; shots.set(id, r);
  r.done = (async () => {
    for (const f of [`pictures-web/${id}.webp`, ...['pictures/', ''].flatMap(d => ['png', 'jpg', 'webp', 'jpeg'].map(x => `${d}${id}.${x}`))]) if (r.keep = await grab('photos/' + f)) return r.url = 'photos/' + f;
    return r.url = null;
  })(); return r;
}
function bossPicture(id) {
  const box = $('pic'), im = box.querySelector('img'), art = box.querySelector('svg'), r = shot(id);
  const show = () => { box.classList.toggle('wait', r.url === undefined); art.style.display = r.url === null ? '' : 'none'; im.hidden = !r.url; if (r.url) im.src = r.url; };
  show(); if (r.url === undefined) r.done.then(() => box.isConnected && show());
}
// Ticking Defeated: the boss burns away over its pin and only a pale shade stays.
let fallen = 0;
function slay(e, dead) {
  $('pic').classList.remove('strike'); if (dead) { void $('pic').offsetWidth; $('pic').classList.add('strike'); } $('pic').classList.toggle('dead', dead);
  if (called !== e) return; clearTimeout(fallen); ghost.classList.remove('fall'); void ghost.offsetWidth; ghost.classList.toggle('dead', dead);
  if (dead) { ghost.classList.add('fall'); fallen = setTimeout(() => ghost.classList.remove('fall'), 4200); }
}
ghost.insertAdjacentHTML('beforeend', Array.from({ length: 22 }, (_, i) => { const n = k => (i * k % 22) / 22; return `<b style="--x:${(n(7) - .5).toFixed(2)};--y:${(n(13) * .8).toFixed(2)};--d:${(n(5) * .8).toFixed(2)}s;--s:${(2 + n(9) * 4).toFixed(1)}px;--l:${((n(3) - .5) * 60).toFixed(0)}px"></b>`; }).join(''));
// Places have wide paintings with several scenes, so they drift slowly from end to end.
const views = new Map();
function placeShot(id) {
  if (views.has(id)) return views.get(id);
  const r = { url: undefined }; views.set(id, r);
  r.done = (async () => { for (const f of [`places-web/${id}.webp`, `places/${id}.png`, `places/${id}.jpg`]) if (r.keep = await grab('photos/' + f)) return r.url = 'photos/' + f; return r.url = null; })(); return r;
}
function placePicture(z) {
  const box = $('place'), im = box.querySelector('img'), r = placeShot(z.id);
  const show = () => { box.hidden = r.url === null; if (!r.url) return; const wide = r.keep.naturalWidth / r.keep.naturalHeight; box.classList.toggle('pan', wide > 2.4); im.src = r.url; if (wide <= 2.4) box.style.setProperty('--back', `url("${im.src}")`); im.hidden = false; };
  show(); if (r.url === undefined) r.done.then(() => box.isConnected && show());
}
const figures = [];
async function warm() {
  const line = items.filter(e => e.type === 'boss'); if (navigator.connection?.saveData) return;
  const work = async () => { let e; while (e = line.shift()) { await shot(e.id).done; figures.push(await grab(`photos/pins-web/${e.id}.webp`)); } }; for (let i = 0; i < 4; i++) work(); for (const z of BB.zones) placeShot(z.id);
}
const tickFor = e => `<label class="check tick"><input type="checkbox" id="tick" ${found.has(e.id) ? 'checked' : ''}> ${{ boss: 'Defeated', npc: 'Met', lamp: 'Lit', item: 'Collected' }[e.type]}</label>`;
function wireTick(e) { $('tick').onchange = ev => { BB.store.mark(e.id, ev.target.checked); if (e.type === 'boss') slay(e, ev.target.checked); }; $('tick').dataset.id = e.id; if (e.type === 'boss') $('pic').classList.toggle('dead', found.has(e.id)); }
// Ticks from this tab, another tab or, later, another device.
BB.store.watch(mine => { news(mine); veil(); apply(); zoneBar(); swept(); night.sync(); fogSay(); tickStops(); if (pick === 'prey') { for (const i of chosen) if (found.has(i)) chosen.delete(i); showPrey(); } const t = $('tick'); if (mine || !t || t.checked === found.has(t.dataset.id)) return; t.checked = found.has(t.dataset.id); $('pic')?.classList.toggle('dead', t.checked); if (called) ghost.classList.toggle('dead', found.has(called.id)); });
const lampPhoto = (e, small = true) => e.type === 'lamp' ? `<img alt="" src="photos/lamps-web/${small ? 'small/' : ''}${e.id}.webp" data-next="photos/lamps/${e.id.slice(5)}.png">` : '';
// A photo that is not there yet falls back to the original file, then steps aside.
document.addEventListener('error', e => { const m = e.target; if (m.tagName !== 'IMG' || m.dataset.next === undefined) return; const n = m.dataset.next; delete m.dataset.next; if (n) { m.dataset.next = ''; m.src = n; } else m.closest('#lampshot') ? m.closest('#lampshot').remove() : m.remove(); }, true);
function showEntry(e) {
  const k = BB.kindOf(e), z = zone[e.zone], tick = tickFor(e);
  let b = `<p style="margin-top:14px">${esc(e.short)}</p>`;
  if (e.type === 'lamp') b = `<figure id="lampshot"><img alt="${esc(e.name)}" src="photos/lamps-web/${e.id}.webp" data-next="photos/lamps/${e.id.slice(5)}.png"></figure>` + b;
  b = '<div id="when"></div>' + b; if (e.type === 'boss') b = picture(BB.plate(e, z.pal), e.name, e.id) + `<button class="hunt" data-hunt="${esc(e.id)}"><b>Hunt this boss</b><small>${huntStart(e).lit ? 'Walk there from your nearest lit lamp' : 'Walk there from the closest way in'}</small></button>` + b;
  if (e.type === 'boss') b += facts({ Status: e.optional ? 'Optional' : 'Required', Health: e.hp, 'Blood echoes': e.echoes, 'Weak to': e.weak, Drops: e.drops }) + tale('Lore', para(e.lore)) + sec('Encounter', para(e.encounter)) + sec('Phases', (e.phases || []).map(p => `<p><b>${esc(p.name)}.</b> ${esc(p.text)}</p>`).join('')) + sec('How to win', list(e.tips)) + tale('What it says', speech(e));
  else if (e.type === 'npc') b += facts({ Role: e.role }) + tale('Lore', para(e.lore)) + sec('Where to meet', para(e.encounter)) + tale('Quest steps', list(e.quest, 'ol')) + tale('Rewards', list(e.rewards)) + tale('How it ends', para(e.outcome)) + tale('What they say', speech(e));
  else if (e.type === 'item') b += (e.missable ? '<p class="warn">Can be missed.</p>' : '') + sec('What it does', para(e.effect)) + sec('Description', para(e.desc)) + sec('Where to find it', para(e.where)) + sec('Stats', facts(e.stats || {}));
  else b += para(e.desc);
  b += sec('Related', btns((e.related || []).map(i => byId[i]).filter(Boolean))) + `<div class="links" style="margin-top:18px"><button data-to="${esc(G.near(e.zone, ...at(e)).key)}">Route to here</button></div>` + sec('Zone', btns([z]));
  panel.innerHTML = top(icon(k), e.name, `${esc(e.type === 'item' ? e.cat[0].toUpperCase() + e.cat.slice(1) : { boss: 'Boss', npc: 'Character', lamp: 'Lamp' }[e.type])}, ${esc(z.name)}`, z.pal[1], tick) + b;
  if (e.type === 'boss') bossPicture(e.id);
  wireTick(e); sayWhen(e.id);
}
function showZone(z) {
  panel.innerHTML = top('', z.name, esc(z.stage), z.pal[1]) + '<div id="far"></div>' + `<figure id="place"><img alt="${esc(z.name)}" decoding="sync" hidden></figure>` + `<div id="eyes" data-z="${esc(z.id)}"></div><div id="todo" data-z="${esc(z.id)}"></div>` + sec('About this place', `<p>${esc(z.blurb)}</p>`) + tale('Lore', para(z.lore)) + sec('Enemies', list(z.enemies)) + sec('Ways in and out', ways(G.edges.filter(g => !g.inside && (G.nodes[g.from].zone === z || G.nodes[g.to].zone === z)), z)) + sec('Shortcuts and hidden ways', ways(G.edges.filter(g => g.inside && g.kind !== 'path' && G.nodes[g.from].zone === z)));
  placePicture(z); showTodo(); eyesBox();
}
// ---------- progress in a zone ----------
const DO = { boss: 'Defeat', npc: 'Meet', lamp: 'Light', item: 'Find' }, DOING = { boss: 'defeating', npc: 'meeting', lamp: 'lighting', item: 'finding' }, DONE = { boss: 'has fallen', npc: 'met', lamp: 'lit', item: 'collected' }, RANK = ['lamp', 'npc', 'item', 'boss'], TYPES = { boss: 'Bosses', npc: 'Characters', lamp: 'Lamps', item: 'Items' };
const things = n => n === 1 ? '1 thing' : `${n} things`, places = n => n === 1 ? '1 place' : `${n} places`;
const listed = (a, most = 4) => { const n = a.filter(e => !shield.hides(e.id)).slice(0, most).map(e => e.name), rest = a.length - n.length; return !n.length ? `${things(rest)} still hidden` : rest ? `${n.join(', ')} and ${rest} more` : n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0]; };
// What to do next for a zone: first what would soon be lost, then lamps, characters and items, and bosses last.
// When nothing can be done there, the first step anywhere that brings it closer.
function advice(zid) {
  const p = track.zone(zid); if (!p.left) return null; const rank = e => (track.of(e.id).ends ? 0 : 10) + RANK.indexOf(e.type), here = p.now.length > 0;
  let id = here ? p.now.slice().sort((a, b) => rank(a) - rank(b))[0].id : p.later.map(e => track.towards(e.id)).sort((a, b) => a.steps - b.steps)[0].id, before = null;
  // Never send anyone past something they could still have. Do that first.
  for (let i = 0; i < 6; i++) { const at = id, first = track.loses(at).find(e => track.of(e.id).is === 'now' && e.id !== at); if (!first) break; id = first.id; before = at; }
  return { e: byId[id], here, before: before || track.of(id).ends || null };
}
const row = (e, sub) => `<li data-id="${esc(e.id)}"${found.has(e.id) ? ' class="done"' : ''}><label class="check"><input type="checkbox" data-mark="${esc(e.id)}" aria-label="${esc(e.name)}"${found.has(e.id) ? ' checked' : ''}></label><button data-go="${esc(e.id)}">${icon(BB.kindOf(e))}<span>${esc(e.name)}${sub ? `<small>${sub}</small>` : ''}</span></button></li>`;
const rows = (a, sub = () => '') => `<ul class="todo">${a.slice().sort((x, y) => RANK.indexOf(x.type) - RANK.indexOf(y.type)).map(e => row(e, sub(e))).join('')}</ul>`;
const fold = (key, name, n, body, open) => `<details data-key="${esc(key)}"${open ? ' open' : ''}><summary>${name} <small>${n}</small></summary>${body}</details>`;
function nextBox(zid, p) {
  const a = advice(zid); if (!a) return p.found.length ? `<div class="next whole"><small>Zone complete</small><b>${p.lost.length ? 'Nothing more to do here' : 'Everything here is done'}</b><p>${p.lost.length ? `${things(p.lost.length)} can no longer be had in this playthrough.` : 'The mist has left this place for good.'}</p></div>` : '';
  const { e, here, before } = a, away = e.zone !== zid, cost = track.loses(e.id), note = BB.when.ends[e.id];
  return `<div class="next"><small>${here ? 'Do this next' : 'Nothing more to do here yet. First'}</small><b>${DO[e.type]} ${esc(e.name)}</b><p>${away ? `In ${esc(zone[e.zone].name)}. ` : ''}${before ? `Do it before ${DOING[byId[before].type]} ${esc(shield.name(byId[before]))}, or the chance is gone.` : here ? esc(e.short) : `That is the first step on the way. ${things(p.later.length)} still ${p.later.length === 1 ? 'waits' : 'wait'} here.`}</p>${note ? `<p class="warn">${esc(note)}</p>` : ''}${cost.length ? `<p class="warn">After this you can no longer get ${esc(listed(cost))}.</p>` : ''}<div class="links">${e.type === 'boss' ? `<button data-hunt="${esc(e.id)}">Hunt this boss</button>` : `<button data-way="${esc(e.id)}">Show the way</button>`}<button data-go="${esc(e.id)}">Details</button></div></div>`;
}
function progressBox(zid, p) {
  const here = items.filter(e => e.zone === zid), pc = percent(p);
  return `<div class="far"><b>${pc}%</b><span>${p.found.length} of ${p.all} ticked</span></div><div class="bar" role="progressbar" aria-label="Progress in this zone" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div><div class="counts">${Object.entries(TYPES).map(([t, n]) => { const a = here.filter(e => e.type === t); return a.length ? `<span>${n} <b>${a.filter(e => found.has(e.id)).length}/${a.length}</b></span>` : ''; }).join('')}</div>`;
}
const percent = p => p.found.length === p.all ? 100 : Math.min(99, Math.round(p.share * 100));
let todoWait = 0;
function showTodo() {
  clearTimeout(todoWait); const box = $('todo'); if (!box) return; const zid = box.dataset.z, p = track.zone(zid), was = new Map([...box.querySelectorAll('details')].map(d => [d.dataset.key, d.open])), top0 = panel.getBoundingClientRect().top;
  const mark = [...box.querySelectorAll('li')].filter(l => !l.classList.contains('done')).map(l => [l.dataset.id, l.getBoundingClientRect()]).find(([, r]) => r.height && r.top >= top0), focus = box.contains(document.activeElement) ? document.activeElement.dataset : null;
  const waits = new Map(); for (const e of p.later) { const w = track.of(e.id).why; waits.set(w, [...(waits.get(w) || []), e]); }
  const behind = track.behind(zid), urgent = p.now.filter(e => track.of(e.id).ends), calm = p.now.filter(e => !track.of(e.id).ends), until = e => { const b = byId[track.of(e.id).ends]; return `Before ${DOING[b.type]} ${esc(shield.name(b))}`; };
  $('far').innerHTML = progressBox(zid, p); const quiet = help === 'explorer', all = p.now.length + p.lost.length;
  const next = quiet ? p.complete ? nextBox(zid, p) : urgent.length ? '<p class="wait">Not everything here will wait forever.</p>' : '' : behind.includes(advice(zid)?.e) ? '' : nextBox(zid, p);
  const lists = (urgent.length ? sec('Before it is too late', rows(urgent, until)) : '') + (p.now.length > 1 ? `<button class="hunt" data-sweep="${esc(zid)}"><b>Sweep this zone</b><small>One way past all ${p.now.length} things you can do here now</small></button>` : '') + (calm.length ? sec(quiet ? 'Here now' : 'You can do now', rows(calm)) : '');
  const got = all && p.found.length ? `<div class="links" style="margin:14px 0"><button data-got="${esc(zid)}">I have everything here</button></div>` : '';
  box.innerHTML = (behind.length ? `<div class="behind"><p>You must already have done ${things(behind.length)} here that ${behind.length === 1 ? 'is' : 'are'} not ticked: ${esc(listed(behind))}.</p><button data-behind="${esc(zid)}">Tick ${behind.length === 1 ? 'it' : 'them'}</button></div>` : '') + `<div id="next">${next}</div>`
    + (quiet && p.now.length ? fold('left', 'What is left here', p.now.length, lists, was.get('left')) : lists) + got
    + (shield.on ? p.later.length ? sec('Come back later', `<p>${things(p.later.length)} here ${p.later.length === 1 ? 'opens' : 'open'} up as you go on. ${p.later.length === 1 ? 'It stays' : 'They stay'} hidden until then.</p>`) : '' : waits.size ? sec('Come back later', [...waits].map(([w, a], i) => fold(w, `After ${DOING[byId[w].type]} ${esc(byId[w].name)}`, a.length, (byId[w].zone !== zid ? `<div class="links"><button data-go="${esc(w)}">${esc(byId[w].name)}, ${esc(zone[byId[w].zone].name)}</button></div>` : '') + rows(a), was.get(w) ?? (!p.now.length && !i))).join('')) : '')
    + (p.lost.length ? sec('Not ticked, and no longer there', fold('lost', 'Tick what you already have', p.lost.length, rows(p.lost, e => { const b = byId[track.of(e.id).why]; return b ? `Could be had until ${esc(b.name)}` : ''; }), was.get('lost'))) : '')
    + (p.found.length ? sec('Done', fold('done', 'Ticked off', p.found.length, rows(p.found), was.get('done'))) : '');
  // The list stays where the eye was.
  const li = mark && box.querySelector(`li[data-id="${CSS.escape(mark[0])}"]`); if (li?.getBoundingClientRect().height) panel.scrollTop += li.getBoundingClientRect().top - mark[1].top;
  if (focus) { const k = Object.keys(focus)[0], v = k && box.querySelector(`[data-${k}="${CSS.escape(focus[k])}"]`); if (v?.getBoundingClientRect().height) v.focus({ preventScroll: true }); else keepIn(); }
}
const keepIn = () => { const h = panel.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
// After a tick the numbers change at once, but the row keeps its place for a moment, so a second tap never hits the next row.
function zoneBar() {
  for (const b of $('zones').querySelectorAll('button')) { const p = track.zone(b.dataset.z), s = b.lastChild; s.textContent = p.complete ? 'Complete' : p.found.length ? percent(p) + '%' : ''; b.classList.toggle('whole', p.complete); }
  const w = $('when'); if (w) sayWhen(w.dataset.id); const box = $('todo'); if (!box) return; const p = track.zone(box.dataset.z); $('far').innerHTML = progressBox(box.dataset.z, p);
  for (const l of box.querySelectorAll('li')) { const f = found.has(l.dataset.id); l.classList.toggle('done', f); l.querySelector('input').checked = f; } clearTimeout(todoWait); todoWait = setTimeout(showTodo, 1100);
}
// On a single entry: what it waits for, what ends its chance, and what it ends itself.
function sayWhen(id) {
  const w = $('when'), s = track.of(id), e = byId[id]; w.dataset.id = id; const say = (t, i) => `<p class="warn">${t}</p>${i ? btns([byId[i]]) : ''}`, cost = track.loses(id), note = BB.when.ends[id];
  w.innerHTML = s.is === 'found' ? '' : (s.is === 'later' ? `<p class="wait">Not yet. First ${DO[byId[s.why].type].toLowerCase()} this:</p>${btns([byId[s.why]])}` : s.is === 'lost' ? say('Tick this if you have it. Otherwise its chance has passed with:', s.why) : s.ends ? say(`Do it before ${DOING[byId[s.ends].type]} this, or the chance is gone:`, s.ends) : '') + (note ? say(esc(note)) : '') + (!cost.length ? '' : help === 'explorer' ? `<details class="tale"><summary>Point of no return <small>something ends here</small></summary><p>After ${DOING[e.type]} ${esc(e.name)} you can no longer get:</p>${btns(cost)}</details>` : `<p class="warn">Point of no return. After ${DOING[e.type]} ${esc(e.name)} you can no longer get:</p>${btns(cost)}`);
}
// The way to anything, from the nearest lit lamp or else from a lamp in the same zone.
function wayFor(id) {
  const e = byId[id], goal = lampNode(e), to = l => { const n = lampNode(l), w = wayTo(n.key, goal.key); return w && { n, ...w }; }, best = a => a.map(to).filter(w => w && !w.legs.some(l => l.e.kind === 'warp')).sort((a, b) => a.cost - b.cost)[0];
  const s = best(LAMPS.filter(l => found.has(l.id) && l !== e)) || best(LAMPS.filter(l => l.zone === e.zone && l !== e)); if (s && s.legs.length) openRouter(s.n.key, goal.key); else go(id);
}
// ---------- news after a tick ----------
let known0 = track.snapshot(), whole0 = new Set(BB.zones.filter(z => track.zone(z.id).complete).map(z => z.id)), changedNow = null, wordWait = 0;
function news(mine) {
  const was = known0, wholes = whole0; track.read(); known0 = track.snapshot(); whole0 = new Set(BB.zones.filter(z => track.zone(z.id).complete).map(z => z.id)); hush(); if (!mine) return;
  const ticked = items.filter(e => known0[e.id] === 'found' && was[e.id] !== 'found'); if (!ticked.length) return;
  const opened = items.filter(e => known0[e.id] === 'now' && was[e.id] === 'later'), lost = items.filter(e => known0[e.id] === 'lost' && was[e.id] !== 'lost' && was[e.id] !== 'found'), z = [...whole0].find(i => !wholes.has(i));
  if (z) { const p = track.zone(z), o = $('omen'); clearTimeout(omenWait); omenWait = setTimeout(() => { o.innerHTML = `<span>${p.lost.length ? 'Nothing more to do in' : 'Zone complete'}</span><b>${esc(zone[z].name)}</b>`; o.hidden = true; void o.offsetWidth; o.hidden = false; }, ticked[0].type === 'boss' ? 1500 : 200); }
  if (!z && !opened.length && !lost.length) return; changedNow = { ticked, opened, lost };
  const n = new Set(opened.map(e => e.zone)).size, head = z ? `${zone[z].name} is complete` : ticked.length > 1 ? `${ticked.length} things ticked` : ticked[0].type === 'boss' ? `${ticked[0].name} ${DONE.boss}` : `${ticked[0].name}, ${DONE[ticked[0].type]}`;
  const text = `<b>${esc(head)}</b><p>${[z ? night.fogged ? 'The mist lifts from it for good.' : '' : '', opened.length ? `${things(opened.length)} ${opened.length === 1 ? 'opens' : 'open'} up in ${places(n)}.` : '', lost.length ? `${things(lost.length)} you have not ticked ${lost.length === 1 ? 'is' : 'are'} out of reach from here on.` : ''].filter(Boolean).join(' ')}</p><div class="links">${opened.length || lost.length ? '<button data-changed>See what changed</button>' : ''}<button data-hush>Close</button></div>`;
  // The banner speaks first.
  if (z && !matchMedia('(prefers-reduced-motion:reduce)').matches) wordWait = setTimeout(() => notice(text), (ticked[0].type === 'boss' ? 1500 : 200) + 2300); else notice(text);
}
function notice(html, ms = 9000) {
  hush(); const w = $('word'); w.innerHTML = html;
  const r = stage.getBoundingClientRect(), under = [$('guide'), $('router')].reduce((m, g) => g.hidden ? m : Math.max(m, g.offsetTop + g.offsetHeight), 0), low = small() && panel.classList.contains('tall'); w.style.left = r.left + r.width / 2 + 'px'; w.style.top = low ? 'auto' : r.top + under + 10 + 'px'; w.style.bottom = low ? '12px' : 'auto'; w.style.maxWidth = Math.min(440, r.width - 20) + 'px';
  w.hidden = false; wordWait = setTimeout(hush, ms);
}
let omenWait = 0; function hush() { clearTimeout(wordWait); $('word').hidden = true; }
$('word').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.changed !== undefined) showChanged(); if (d.eyes === 'show') { showNightBox(false); go([...watched].find(z => !shield.hidesZone(z))); } if (d.eyes === 'hide') { setInsight(BB.night.EYES - 1); save('atlas-insight', night.level); eyesBox(); } hush(); if (d.untick !== undefined) { BB.store.mark(lastTicked, false); route(); } if (d.undo !== undefined) bringBack(BB.store.copies()[0]); }; $('word').onpointerenter = $('word').onfocusin = () => clearTimeout(wordWait); $('word').onpointerleave = () => { clearTimeout(wordWait); wordWait = setTimeout(hush, 4000); };
function showChanged() {
  const { ticked, opened, lost } = changedNow, group = a => BB.zones.filter(z => a.some(e => e.zone === z.id)).map(z => `<h3>${esc(z.name)}</h3><div class="links">${a.filter(e => e.zone === z.id).map(e => `<button data-go="${esc(e.id)}">${esc(e.name)}</button>`).join('')}</div>`).join('');
  mode(''); callBoss(null); sel = null; apply(); panel.classList.remove('home'); panel.innerHTML = top('', 'What changed', `After ${ticked.length > 1 ? things(ticked.length) : esc(ticked[0].name)}`, '#5a1712') + (opened.length ? `<p class="wait" style="margin-top:14px">You can do now</p>${group(opened)}` : '') + (lost.length ? `<p class="warn" style="margin-top:18px">Out of reach from here on, unless you already have it</p>${group(lost)}` : ''); panel.scrollTop = 0; keepIn();
}
panel.addEventListener('change', e => { const i = e.target.dataset.mark; if (i) BB.store.mark(i, e.target.checked); });
const wayName = g => g.way ? BB.ways.NAME[g.way] : LABEL[g.kind];
const wayBtn = g => `<button class="way" data-edge="${g.i}"><b style="color:${ROAD[g.kind][0]}">${wayName(g)}</b> ${esc(G.nodes[g.from].name)} ${g.oneway ? 'to' : 'and'} ${esc(G.nodes[g.to].name)}${g.inside ? '' : `<small>${esc(G.nodes[g.from].zone.name)} ${g.oneway ? 'to' : 'and'} ${esc(G.nodes[g.to].zone.name)}</small>`}</button>`;
const ways = a => a.map(wayBtn).join('');
function showEdge(g) {
  settled();
  const a = G.nodes[g.from], b = G.nodes[g.to]; panel.classList.remove('home');
  panel.innerHTML = top('', wayName(g), `${esc(a.name)} ${g.oneway ? 'to' : 'and'} ${esc(b.name)}`, a.zone.pal[1]) + `<p style="margin-top:14px">${esc(g.note)}</p>` + facts({ Needs: g.needs, Direction: g.oneway ? 'One way' : 'Both ways' }) + sec('Ends at', `<div class="links">${[a, b].map(n => `<button data-node="${esc(n.key)}">${esc(n.name)}, ${esc(n.zone.name)}</button>`).join('')}</div>`);
  panel.scrollTop = 0; if (in3d() && !g.inside) V3.look(g); else fly(...g.m, Math.max(view.k, g.inside ? 1.4 : g.walk ? 1.7 : .8), g.inside ? 450 : 900);
}
function showNode(n) {
  settled(); if (shield.hidesZone(n.zone.id)) return go(n.zone.id);
  const near = items.filter(e => e.zone === n.zone.id && G.near(e.zone, ...at(e)) === n); panel.classList.remove('home');
  panel.innerHTML = top('', n.name, esc(n.zone.name), n.zone.pal[1]) + `<div class="links" style="margin-top:14px"><button data-from="${esc(n.key)}">Route from here</button><button data-to="${esc(n.key)}">Route to here</button></div>` + sec('Ways on', ways(G.edges.filter(g => g.from === n.key || g.to === n.key))) + sec('Around here', btns(near)) + sec('Zone', btns([n.zone]));
  panel.scrollTop = 0; fly(n.x, n.y, Math.max(view.k, 1.25));
}
function home() {
  dropSheet();
  panel.classList.add('home');
  panel.innerHTML = `<div class="top"><h2>Choose a pin</h2><small>Lore, encounters and locations open here.</small></div><p style="margin-top:14px">Drag to move and scroll to zoom. Item pins appear as you get closer, and clicking open ground describes the zone. ${shield.on ? 'Places you have not reached stay in the mist. Stuck? One button gives hints, a little at a time.' : 'This guide contains full story spoilers.'}</p>` + sec('Tonight', `<div class="links"><button data-tonight>${prey.some(i => !found.has(i)) ? "Go on with tonight's hunt" : "Plan tonight's hunt"}</button><button data-card>Hunter's card</button>${help === 'all' ? '<button data-run="">Speedrun path</button>' : ''}</div>`) + (help === 'explorer' ? '' : sec('Main road through the night', btns(['cleric-beast', 'father-gascoigne', 'vicar-amelia', 'shadow-of-yharnam', 'rom', 'one-reborn', 'micolash', 'mergos-wet-nurse', 'gehrman'].map(s => items.find(e => e.type === 'boss' && e.id.includes(s))).filter(Boolean)))) + sec('Reading the paths', `<ul class="key">${Object.entries(ROAD).map(([k, [c, d]]) => `<li><svg viewBox="0 0 60 10"><path d="M3 5h54" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${d}"/></svg>${LABEL[k]}</li>`).join('')}</ul><p>Arrows mark one-way routes. Click any line or junction for details.</p>`) + sec('Ways between zones', `<p>Bridges, roads, stairs, caves, lifts and dream doors are drawn as what they are. Moving lights are teleports, and each kind has its own seal.</p><ul class="key">${Object.entries(BB.ways.PORTAL).map(([k, [c, d]]) => `<li><svg class="sealkey" viewBox="-16 -16 32 32"><circle r="14" fill="#120f16" stroke="${c}" stroke-width="2"/><path transform="scale(.8) translate(-12 -12)" d="${d}" fill="${c}" fill-rule="evenodd"/></svg>${BB.ways.NAME[k]}</li>`).join('')}</ul>`);
}
const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };
const bossZoom = () => Math.max(view.k, small() ? 1.6 : 2);
const aimBoss = e => { const k = bossZoom(), [x, y] = at(e); fly(x, in3d() ? y : y - tall() * .45 / k, k, 1000, tall()); };
function route() {
  settled();
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
  let e = byId[id], z = zone[id]; if (e && shield.hides(id) || z && shield.hidesZone(id)) { const at = z || zone[e.zone]; sel = null; panel.classList.remove('home'); showHidden(e || z); callBoss(null); panel.scrollTop = 0; $('side').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); apply(); return flyZone(at); }
  sel = e ? id : null; panel.classList.remove('home');
  if (e) showEntry(e); else if (z) showZone(z); else home(); callBoss(e);
  panel.scrollTop = 0; $('side').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); apply();
  if (e?.type === 'boss') aimBoss(e);
  else if (e) fly(...at(e), Math.max(view.k, 1.25)); else if (z) flyZone(z); else if (whole) pullBack();
  whole = false;
}
panel.addEventListener('click', e => { const b = e.target.closest('[data-go]'), d = e.target.closest('button')?.dataset || {}; if (b) go(b.dataset.go); else if (d.edge) showEdge(G.edges[d.edge]); else if (d.node) showNode(G.nodes[d.node]); else if (d.from) openRouter(d.from); else if (d.to) openRouter(null, d.to); else if (d.hunt) hunt(byId[d.hunt]); else if (d.way) wayFor(d.way); else if (d.sweep) sweep(d.sweep); else if (d.run !== undefined) run(d.run); else if (d.peek) { shield.peek(d.peek); veil(); apply(); route(); } else if (d.where !== undefined) whereBox(); else if (d.been) beenTo(d.been); else if (d.got) gotAll(d.got); else if (d.stuck !== undefined) stuck(+d.stuck); else if (d.close !== undefined) go(''); else if (d.insight !== undefined) { showNightBox(true); $('insight').focus(); } else if (d.behind) BB.store.mark(track.behind(d.behind).map(e => e.id), true); else if (d.stop) toStop(d.stop); else if (d.prey) choosePrey(d.prey); else if (d.tonight !== undefined) e.target.closest('.stopbar') ? showTonight() : nightHunt(); else if (d.card !== undefined) openCard(); else if (d.lamp) listLamp(d.lamp, e); else if (d.pick !== undefined) openRouter(); else if (d.step) step(+d.step); else if (e.target.closest('#close')) putAway(); else if (e.target.closest('#grow')) settle(!panel.classList.contains('tall')); });

// ---------- the panel on phones ----------
// It rests low, and its header can be dragged: up for the full text, down to put it away. A tap on the bar does the same.
let pull = null, landing = 0;
const room = () => panel.parentElement.clientHeight, plain = () => { clearTimeout(landing); landing = 0; panel.style.cssText = ''; };
function dropSheet() { pull = null; plain(); panel.classList.remove('tall'); }
// While it moves the panel has its full height and only slides, which costs the phone almost nothing.
function lift() {
  const now = panel.getBoundingClientRect(), shownH = room() - (now.top - panel.parentElement.getBoundingClientRect().top), at = panel.scrollTop; clearTimeout(landing); panel.style.cssText = 'max-height:none;height:auto';
  const all = panel.offsetHeight, full = Math.min(room() - 12, all), peek = Math.min(all, room() * PEEK);
  const p = { full, peek, h: shownH }; panel.style.cssText = `max-height:none;height:${full}px;will-change:transform`; panel.scrollTop = at; slide(p, shownH); return p;
}
function slide(p, h) { p.h = Math.max(0, Math.min(p.full, h)); panel.style.transform = `translateY(${p.full - p.h}px)`; }
function settle(up, p = lift(), gone = false) {
  pull = null; void panel.offsetHeight; panel.style.transition = 'transform .28s cubic-bezier(.2,.8,.3,1)'; slide(p, gone ? 0 : up ? p.full : p.peek); clearTimeout(landing);
  landing = setTimeout(() => { landing = 0; if (gone) return putAway(); const at = panel.scrollTop; panel.classList.toggle('tall', up); plain(); panel.scrollTop = at; $('grow')?.setAttribute('aria-expanded', up); }, 290);
}
const hold = (y, t) => pull = { y, t, from: null, v: 0, p: null };
function drag(y, t) {
  const d = pull; if (!d.p) { if (Math.abs(y - d.y) < 6) return; d.v = (d.y - y) / Math.max(1, t - d.t); d.p = lift(); d.from = d.p.h; d.y = d.last = y; d.t = t; }
  if (t > d.t) { d.v = d.v * .4 + (d.last - y) / (t - d.t) * .6; d.last = y; d.t = t; } slide(d.p, d.from + d.y - y);
}
let dragged = 0;
function letGo(t) {
  const d = pull; pull = null; if (!d?.p) return; dragged = performance.now(); const { h, peek, full } = d.p, v = t - d.t > 90 ? 0 : d.v;
  if (h < peek * .7 || v < -.5 && d.from <= peek + 4 && h < peek - 12) return settle(false, d.p, true);
  const far = h - d.from; settle(Math.abs(v) > .4 ? v > 0 : Math.abs(far) > 60 ? far > 0 : d.from > (peek + full) / 2, d.p);
}
panel.addEventListener('pointerdown', e => { if (!small() || !e.isPrimary || e.button || !e.target.closest('.top') || e.target.closest('#close')) return; hold(e.clientY, e.timeStamp); pull.id = e.pointerId; });
panel.addEventListener('pointermove', e => { if (pull?.id !== e.pointerId) return; const was = pull.p; drag(e.clientY, e.timeStamp); if (!was && pull.p) panel.setPointerCapture(e.pointerId); });
for (const n of ['pointerup', 'pointercancel']) panel.addEventListener(n, e => { if (pull?.id === e.pointerId) letGo(e.timeStamp); });
panel.addEventListener('click', e => { if (performance.now() - dragged < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
// With the text at its start, pulling the page itself down lowers the panel too.
panel.addEventListener('touchstart', e => { if (small() && e.touches.length === 1 && panel.classList.contains('tall') && panel.scrollTop <= 0 && !e.target.closest('.top')) { hold(e.touches[0].clientY, e.timeStamp); pull.touch = true; pull.x = e.touches[0].clientX; } else if (pull?.touch) letGo(e.timeStamp); }, { passive: true });
panel.addEventListener('touchmove', e => {
  if (!pull?.touch) return; const q = e.touches[0], dy = q.clientY - pull.y;
  if (!pull.p && (dy < 0 || Math.abs(q.clientX - pull.x) > dy)) return dy || q.clientX !== pull.x ? pull = null : 0;
  if (e.cancelable) e.preventDefault(); drag(q.clientY, e.timeStamp);
}, { passive: false });
for (const n of ['touchend', 'touchcancel']) panel.addEventListener(n, e => { if (pull?.touch) letGo(e.timeStamp); });

// ---------- filters, zones, search ----------
function apply() {
  for (const p of pins) { const i = p.dataset.id, s = i === sel; p.classList.toggle('sel', s); p.classList.toggle('minor', !s && byId[i].type === 'item'); p.classList.toggle('found', found.has(i)); p.style.display = !s && !(running && marked.includes(i)) && (off.has(p.dataset.k) || $('hidefound').checked && found.has(i)) ? 'none' : ''; }
  $('filters').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !off.has(b.dataset.k)));
  const n = t => items.filter(e => e.type === t), d = t => n(t).filter(e => found.has(e.id)).length;
  $('progress').textContent = `${d('boss')} of ${n('boss').length} bosses defeated, ${d('item')} of ${n('item').length} items collected`; $('nosave').hidden = BB.store.saving; namesSoon(); V3?.sync();
}
$('filters').innerHTML = Object.entries(BB.kinds).map(([k, v]) => `<button data-k="${k}">${icon(k)}<span>${v[0]}</span><span>${items.filter(e => BB.kindOf(e) === k).length}</span></button>`).join('');
$('filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; off.has(k) ? off.delete(k) : off.add(k); save('atlas-off', [...off]); apply(); };
$('hidefound').checked = load('atlas-hide', false); $('hidefound').onchange = e => { save('atlas-hide', e.target.checked); apply(); };
$('zones').innerHTML = [['dream', 'The Dream'], ['waking', 'Waking world'], ['nightmare', 'Nightmares'], ['dlc', 'The Old Hunters'], ['depths', 'Below']].map(([r, t]) => `<h3>${t}</h3>` + BB.zones.filter(z => z.realm === r).map(z => `<button data-z="${z.id}"><i style="background:linear-gradient(135deg,${z.pal[2]},${z.pal[1]} 45%,${z.pal[0]})"></i>${esc(z.name)}<span></span></button>`).join('')).join('');
zoneBar(); $('zones').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.z); };
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('side').classList.toggle('open'));
const pool = [...BB.zones.map(z => ({ id: z.id, name: z.name, sub: 'Zone', text: (z.blurb + Object.keys(z.landmarks)).toLowerCase() })), ...items.map(e => ({ id: e.id, name: e.name, sub: `${BB.kinds[BB.kindOf(e)][0]}, ${zone[e.zone].name}`, text: [e.short, e.effect, e.where, e.drops, e.rewards].join(' ').toLowerCase() }))];
let hi = 0;
function search() {
  const q = $('q').value.trim().toLowerCase(), box = $('hits'); hi = 0; box.hidden = !q; if (!q) return;
  const res = pool.filter(p => !shield.hides(p.id) && !(zone[p.id] && shield.hidesZone(p.id))).map(p => { const n = p.name.toLowerCase(), i = n.indexOf(q); return [i === 0 ? 0 : i > 0 ? 1 : p.text.includes(q) ? 2 : 9, p]; }).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 24);
  const known = q.length > 2 ? shield.known(q) : [];
  box.innerHTML = known.map(e => `<button role="option" data-id="${esc(e.id)}">You typed a hidden name<small>Open it, and say if you have been there</small></button>`).join('') + (res.length ? res.map(([, p], i) => `<button role="option" class="${i ? '' : 'on'}" data-id="${esc(p.id)}">${esc(p.name)}<small>${esc(p.sub)}</small></button>`).join('') : known.length ? '' : `<p>Nothing matches. ${shield.on ? 'It may still be hidden. If you know it, type the whole name.' : 'Try a shorter word.'}</p>`);
}
$('q').oninput = search; $('q').onfocus = search;
$('q').onkeydown = e => {
  const b = [...$('hits').querySelectorAll('button')];
  if (e.key === 'Escape') $('hits').hidden = true;
  if (!b.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); b[hi].classList.remove('on'); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length; b[hi].classList.add('on'); b[hi].scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && !$('hits').hidden) b[hi].click();
};
$('hits').onclick = e => { const b = e.target.closest('button'); if (b) { $('hits').hidden = true; $('q').blur(); go(b.dataset.id); } };
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find')) $('hits').hidden = true; });
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || document.activeElement === $('q')) return; if (document.querySelector('dialog[open]')) return; if (!which.hidden) unask(); else if (!$('nightbox').hidden) { showNightBox(false); $('bnight').focus(); } else if (pick) $('rclose').onclick(); else if (location.hash.length > 1) go(''); });
// ---------- journey and route finder ----------
const J = (BB.journey || []).filter(s => G.nodes[G.key(s.zone, s.landmark)]); let ji = Math.max(0, BB.store.place ? J.findIndex(s => s.id === BB.store.place) : Math.min(load('atlas-step', 0), J.length - 1)), playing = 0, walk = 0;
const trace = $('trace'), LANTERN = '<g id="lantern"><circle r="26" fill="#ffd27a" opacity=".25"/><circle r="11" fill="#1a120a" stroke="#ffd27a" stroke-width="3"/><path d="M0-6q5 5 0 11q-5-6 0-11z" fill="#ffd27a"/></g>';
const hop = (a, b) => ({ fwd: true, warp: true, e: { a, b, d: `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 160} ${b.x} ${b.y}` } });
function drawTrace(legs, blood, walking = true) { trace.classList.remove('past'); trace.classList.toggle('blood', !!blood); trace.innerHTML = legs.map(l => `<path d="${l.fwd ? l.e.d : l.e.rd}" class="leg ${l.warp || l.e.kind === 'warp' ? 'hop' : ''}"/>`).join('') + (walking ? LANTERN : ''); }
function lantern(x, y) { $('lantern')?.setAttribute('transform', `translate(${x} ${y}) scale(${Math.min(2.4, .9 / view.k ** .7)})`); }
// Moves the lantern along a route, the camera with it, then calls done.
function travel(legs, end, k, done, blood) {
  cancelAnimationFrame(walk); cancelAnimationFrame(anim); drawTrace(legs, blood); if (in3d()) return V3.travel(legs, end, done, blood);
  const ps = [...trace.querySelectorAll('.leg')], len = ps.map(p => p.getTotalLength()), sum = len.reduce((a, b) => a + b, 0), from = { ...view }, t0 = performance.now(), ms = blood ? Math.max(2800, Math.min(6500, 1500 + sum * 3.5)) : Math.min(5200, 700 + sum * 3.2);
  const cw = stage.clientWidth / 2, sheet = sheetH(), ch = (stage.clientHeight - sheet) / 2 + 40, fx = (cw - from.x) / from.k, fy = (ch - from.y) / from.k;
  const place = p => { let d = p * sum, i = 0; while (i < ps.length - 1 && d > len[i]) d -= len[i++]; const q = ps.length ? ps[i].getPointAtLength(d) : end; const b = Math.min(1, p * 4), cx = fx + (q.x - fx) * b, cy = fy + (q.y - fy) * b; view.k = from.k + (k - from.k) * b; view.x = cw - cx * view.k; view.y = ch - cy * view.k; paint(); lantern(q.x, q.y); };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { place(1); return done?.(); }
  const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); place(p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); if (p < 1) walk = requestAnimationFrame(tick); else done?.(); }; walk = requestAnimationFrame(tick);
}
const stop = () => { clearTimeout(playing); playing = 0; $('gplay').textContent = 'Play'; };
const nextOf = (i, d) => { do i += d; while (J[i] && J[i].optional && $('gopt').checked); return J[i] ? i : -1; };
function step(i, auto) {
  if (!J[i]) return;
  settled(auto); if (!auto) stop(); callBoss(null);
  const s = J[i], n = G.nodes[G.key(s.zone, s.landmark)], was = J[ji], legs = i === ji || !was ? [] : G.find(G.key(was.zone, was.landmark), n.key);
  ji = i; BB.store.setPlace(s.id); panel.classList.remove('home');
  $('gtitle').textContent = `${s.phase}, step ${i + 1} of ${J.length}: ${s.title}`; $('gbar').firstChild.style.width = (i + 1) / J.length * 100 + '%';
  $('gprev').disabled = nextOf(i, -1) < 0; $('gnext').disabled = nextOf(i, 1) < 0;
  const up = J.map((q, m) => [q, m]).filter(([, m]) => m > i).slice(0, 6);
  panel.innerHTML = top('', s.title, `${esc(s.phase)}, ${esc(n.name)}, ${esc(n.zone.name)}${s.optional ? ' (optional)' : ''}`, n.zone.pal[1]) + `<div style="margin-top:14px">${para(s.text)}</div>` + (s.missable ? `<p class="warn"><b>Before you go on:</b> ${esc(s.missable)}</p>` : '') + sec('How you get here', legs ? legs.map(l => wayBtn(l.e)).join('') : `<p>Return to the Hunter's Dream from any lamp, then warp to the lamp nearest ${esc(n.name)}.</p>`) + sec('At this step', btns((s.entries || []).map(x => byId[x]).filter(Boolean))) + sec('Coming up', up.length && `<div class="links">${up.map(([q, m]) => `<button data-step="${m}">${esc(q.title)}</button>`).join('')}</div>`);
  panel.scrollTop = 0;
  travel(legs || [hop(G.nodes[G.key(was.zone, was.landmark)], n)], n, 1.25, () => { if (auto && playing) { const m = nextOf(i, 1); if (m < 0) stop(); else playing = setTimeout(() => step(m, true), 6500); } });
}
function mode(m) {
  settled();
  stop(); cancelAnimationFrame(walk); trace.innerHTML = ''; V3?.wipe(); $('guide').hidden = m !== 'j'; $('router').hidden = m !== 'r';
  $('bjourney').setAttribute('aria-pressed', m === 'j'); $('broute').setAttribute('aria-pressed', m === 'r'); namesSoon();
}
$('bjourney').onclick = () => { if (!$('guide').hidden) return mode(''); mode('j'); const kept = J.findIndex(s => s.id === BB.store.place); if (kept >= 0) ji = kept; else if (BB.store.place === '') ji = 0; step(ji); };
$('gclose').onclick = () => mode(''); $('gprev').onclick = () => step(nextOf(ji, -1)); $('gnext').onclick = () => step(nextOf(ji, 1));
$('gopt').onchange = () => { $('gprev').disabled = nextOf(ji, -1) < 0; $('gnext').disabled = nextOf(ji, 1) < 0; };
$('gplay').onclick = () => { if (playing) return stop(); $('gplay').textContent = 'Pause'; playing = 1; const m = nextOf(ji, 1); step(m < 0 ? 0 : m, true); };
const opts = () => BB.zones.filter(z => !shield.hidesZone(z.id)).map(z => `<optgroup label="${esc(z.name)}">${Object.keys(z.landmarks).map(l => `<option value="${esc(G.key(z.id, l))}">${esc(l)}</option>`).join('')}</optgroup>`).join('');
$('rfrom').innerHTML = $('rto').innerHTML = opts(); $('rfrom').value = $('rto').value = '';
// ---------- picking lamps ----------
// The route finder asks for a start and an end. Pointing at a lamp, in the list or on the map, with a mouse or a hovering pen,
// shows its photo, where it is and the way to it. A finger cannot hover, so in the list the first tap shows and the second picks.
let planned = false, pick = null, hinted = null, touched = false, quarry = null; const LAMPS = items.filter(e => e.type === 'lamp'), lampNode = e => G.near(e.zone, ...at(e)), lampAt = Object.fromEntries(LAMPS.map(e => [lampNode(e).key, e])), spot = n => lampAt[n.key]?.name ?? n.name;
addEventListener('pointerdown', e => touched = e.pointerType === 'touch', true);
const lampPick = () => pick === 'from' || pick === 'to', wanted = () => pick === 'prey' ? 'boss' : 'lamp';
const picking = () => { for (const m of [svg, over]) { m.classList.toggle('picking', lampPick()); m.classList.toggle('choosing', pick === 'prey'); } };
function endPick() { if (!pick && !hinted) return; pick = null; hint(null); picking(); apply(); }
function startPick(w) {
  const focused = panel.contains(document.activeElement); settled(); callBoss(null); sel = null; pick = w; trace.innerHTML = ''; V3?.wipe(); picking(); apply(); const from = G.nodes[$('rfrom').value], pen = matchMedia('(hover:none) and (pointer:coarse)').matches; panel.classList.remove('home');
  panel.innerHTML = top('', w === 'from' ? 'Where do you start?' : 'Where to?', w === 'from' ? (pen ? 'Tap a lamp on the map, or tap one here twice' : 'Point at a lamp to see it, click to choose it') : `From ${esc(spot(from))}`, '#4a3a1c') + BB.zones.map(z => { const a = LAMPS.filter(e => e.zone === z.id && !shield.hides(e.id) && !(w === 'to' && lampNode(e) === from)); return a.length ? `<h3>${esc(z.name)}</h3><div class="lamps">${a.map(e => `<button data-lamp="${esc(e.id)}"><span class="shot">${icon('lamp')}${lampPhoto(e).replace('<img', '<img loading="lazy"')}</span><span>${esc(e.name)}${found.has(e.id) ? '<small>Lit</small>' : ''}</span></button>`).join('')}</div>` : ''; }).join('') + '<p class="fine">Any other place can be chosen in the boxes above the map.</p>';
  panel.scrollTop = 0; if (focused) { const h = panel.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); } hint(null); if (w === 'from' || small()) overview();
}
// The whole map, in the part the panel leaves free.
function overview() { if (in3d()) { press(0); return V3.home(); } const h = stage.clientHeight - sheetH(), bar = $('router').offsetTop + $('router').offsetHeight; const top = small() ? bar : 0, k = Math.min(stage.clientWidth / (W + 40), (h - top) / (H + 60)); fly(W / 2, H / 2 - top / 2 / k, k, 600); }
function choosePlace(key) { if (pick === 'to') { if (key === $('rfrom').value) return; $('rto').value = key; plan(); } else { if (!pick) $('rto').value = ''; $('rfrom').value = key; plan(); } }
// While the route finder is open, lamps on the map are for choosing.
const putAway = () => pick ? $('rclose').onclick() : go('');
const openPin = id => pick === 'prey' ? choosePrey(id) : (pick || planned) && !$('router').hidden && byId[id].type === 'lamp' ? choosePlace(lampNode(byId[id]).key) : go(id), openNode = key => pick === 'prey' ? 0 : pick ? choosePlace(key) : showNode(G.nodes[key]);
function listLamp(id, e) { if (touched && e.detail && hinted !== id) return hint(id, true); choosePlace(lampNode(byId[id]).key); }
panel.addEventListener('pointerover', e => { if (!lampPick() || e.pointerType === 'touch') return; const b = e.target.closest('[data-lamp]'); if ((b?.dataset.lamp ?? null) !== hinted) hint(b?.dataset.lamp ?? null, true); });
panel.addEventListener('pointerleave', e => { if (pick && e.pointerType !== 'touch') hint(null); });
panel.addEventListener('focusin', e => { const b = pick && e.target.closest('[data-lamp]'); if (b && b.matches(':focus-visible')) hint(b.dataset.lamp, true); });
// Shows one lamp: a pulsing ring, its photo and, once the start is known, the way to it. move: bring it into view first.
function hint(id, move) {
  hinted = id; const g = $('hint'), t = $('tip'), e = byId[id]; panel.querySelectorAll('[data-lamp]').forEach(b => b.classList.toggle('on', b.dataset.lamp === id));
  const from = pick === 'to' ? G.nodes[$('rfrom').value] : null, ring = (x, y, c) => `<g class="ring ${c}" data-x="${x}" data-y="${y}"><circle r="15"/><circle r="15" class="wave"/></g>`;
  if (!e) { g.innerHTML = from ? ring(from.x, from.y, 'start') : ''; t.hidden = true; t.classList.remove('lampcard'); placeHint(); V3?.sync(); return; }
  const n = lampNode(e), legs = from && G.find(from.key, n.key), [x, y] = at(e);
  g.innerHTML = (legs || []).map(l => `<path class="ghost" d="${l.fwd ? l.e.d : l.e.rd}"/>`).join('') + (from ? ring(from.x, from.y, 'start') : '') + ring(x, y, '');
  t.innerHTML = `${lampPhoto(e, false)}<b>${esc(e.name)}</b><small>${esc(zone[e.zone].name)}${from ? legs === null ? '. No way on foot from there.' : `. ${legs.length} ${legs.length === 1 ? 'stretch' : 'stretches'} from ${esc(spot(from))}.` : ''}</small>${touched && move ? '<small>Tap again to choose it</small>' : ''}`; t.hidden = false; t.classList.add('lampcard'); placeHint();
  if (in3d()) { V3.sync(); if (move) V3.fly(x, y, .5); return; }
  if (!move) return; const px = view.x + x * view.k, py = view.y + y * view.k, bottom = stage.clientHeight - sheetH(), bar = $('router').offsetTop + $('router').offsetHeight;
  if (small() || px < 40 || px > stage.clientWidth - 40 || py < bar + 30 || py > bottom - 30) { const k = Math.max(view.k, small() ? .45 : .3); fly(x, y - (small() ? bar / 2 + 28 : 0) / k, k, 350); }
}
function placeHint() {
  for (const r of $('hint').querySelectorAll('.ring')) r.setAttribute('transform', `translate(${r.dataset.x} ${r.dataset.y}) scale(${Math.max(.7, pinScale(view.k)) / view.k})`);
  const t = $('tip'); if (!hinted || t.hidden) return; const w = t.offsetWidth, h = t.offsetHeight, H = stage.clientHeight - sheetH(), bar = $('router').offsetTop + $('router').offsetHeight + 6, [a, b] = at(byId[hinted]);
  let x = stage.clientWidth / 2, y = bar + h + 20; if (!in3d()) { x = view.x + a * view.k; y = view.y + b * view.k; }
  // Beside the lamp, on the side away from where the route comes from.
  const from = pick === 'to' && !in3d() && G.nodes[$('rfrom').value]; if (from && !small()) { const right = from.x < a ? x + 26 + w < stage.clientWidth : x - 26 - w < 6; t.style.left = Math.max(6, right ? x + 26 : x - 26 - w) + 'px'; t.style.top = Math.max(bar, Math.min(y - h / 2, H - h - 6)) + 'px'; return; }
  t.style.left = Math.max(6, Math.min(x - w / 2, stage.clientWidth - w - 6)) + 'px'; t.style.top = (y - h - 22 > bar || y + 22 + h > H ? Math.max(bar, y - h - 22) : y + 22) + 'px';
}
function openRouter(a, b) { mode('r'); $('rfrom').value = a || ''; $('rto').value = b || ''; plan(); }

// ---------- the hunt ----------
const known = new Map(), wayTo = (a, b) => { const k = a + '>' + b; if (!known.has(k)) { const legs = G.find(a, b); known.set(k, legs && { legs, cost: legs.reduce((s, l) => s + l.e.cost, 0) }); } return known.get(k); };
// The lamp the game gives for each boss. It is used until the player has lit lamps of their own.
const WAYIN = { 'cleric-beast': 'central-yharnam', 'father-gascoigne': 'central-yharnam', 'blood-starved-beast': 'old-yharnam', 'vicar-amelia': 'cathedral-ward', 'witch-of-hemwick': 'hemwick-charnel-lane', 'darkbeast-paarl': 'hypogean-gaol', 'shadow-of-yharnam': 'forbidden-woods', 'rom-the-vacuous-spider': 'byrgenwerth', 'the-one-reborn': 'yahargul-chapel', 'martyr-logarius': 'forsaken-castle-cainhurst', 'celestial-emissary': 'upper-cathedral-ward', 'ebrietas-daughter-of-the-cosmos': 'lumenflower-gardens', amygdala: 'nightmare-frontier', 'micolash-host-of-the-nightmare': 'mergos-loft-base', 'mergos-wet-nurse': 'mergos-loft-middle', 'ludwig-the-holy-blade': 'nightmare-church', 'laurence-the-first-vicar': 'nightmare-church', 'living-failures': 'research-hall', 'lady-maria-of-the-astral-clocktower': 'lumenwood-garden', 'orphan-of-kos': 'lighthouse-hut' };
// Some doors open only from the boss's side, so a way that asks for the boss to be dead already is no way to the boss.
const barred = (legs, e) => legs.some((l, i) => { const need = String(l.e.needs || '').split(', before')[0]; return /defeat/i.test(need) && !(l.fwd && i === legs.length - 1) && e.name.split(/[ ,]+/).some(w => w.length > 2 && !/^(the|The|One|Old|and|Beast|Darkbeast|Yharnam|First|Hunter|Lords|Vicar)$/.test(w) && need.includes(w)); });
function huntStart(e) {
  const goal = lampNode(e), way = n => { const w = wayTo(n.key, goal.key); return w && { n, ...w }; }, own = byId['lamp-' + WAYIN[e.id.slice(5)]];
  // Bosses in the Dream and the labyrinth are reached from the headstones, not from a lamp.
  if (!own) return { ...way(G.nodes['hunters-dream/Headstones']), lit: false };
  const lit = LAMPS.filter(l => found.has(l.id) && lampNode(l) !== goal).map(l => way(lampNode(l))).filter(w => w && !barred(w.legs, e)).sort((a, b) => a.cost - b.cost)[0];
  // A lit lamp on the other side of the world is no help: whoever can reach the boss also has the lamp the game gives for it.
  const near = way(lampNode(own)); return lit && !lit.legs.some(l => l.e.kind === 'warp') && lit.cost <= near.cost + 500 ? { ...lit, lit: true } : { ...near, lit: found.has(own.id) };
}
function rise() { const e = quarry; quarry = null; if (e) { callBoss(e); trace.classList.add('past'); } return e; }
function hunt(e, stop) {
  const { n, legs, lit, on } = stop || huntStart(e), lamp = lampAt[n.key], z = zone[e.zone], needs = [...new Set(legs.map(l => l.e.needs).filter(Boolean))]; mode(''); callBoss(null); sel = e.id; apply(); panel.classList.remove('home');
  panel.innerHTML = top(icon('boss'), e.name, `The hunt, ${esc(z.name)}`, '#5a1712', tickFor(e)) + (stop ? stopBar(e) : '') + picture(BB.plate(e, z.pal), e.name, e.id) + '<div id="when"></div>'
    + (on ? sec('Set out from', `<p>${legs.length ? `Walk on from where ${esc(on.name)} fell.` : `Stay where you are. ${esc(e.name)} comes to the same place as ${esc(on.name)}.`}</p>`) : sec('Set out from', `<div class="lamps"><button data-go="${esc(lamp?.id || n.zone.id)}"><span class="shot">${icon('lamp')}${lamp ? lampPhoto(lamp) : ''}</span><span>${esc(spot(n))}<small>${lit ? 'Your nearest lit lamp' : lamp ? 'The closest way in. Your own lit lamps are used when they are near.' : esc(n.zone.name)}</small></span></button></div>`))
    + facts({ 'You need': needs, 'Weak to': e.weak, Health: e.hp }) + sec('The way', steps(legs)) + sec('How to win', list((e.tips || []).slice(0, 3))) + `<div class="links" style="margin-top:18px"><button ${stop ? 'data-stop' : 'data-hunt'}="${esc(e.id)}">Walk it again</button><button data-go="${esc(e.id)}">All about ${esc(e.name)}</button></div>`;
  bossPicture(e.id); wireTick(e); sayWhen(e.id); panel.scrollTop = 0; quarry = e;
  const o = $('omen'); o.innerHTML = `<span>The hunt is on</span><b>${esc(e.name)}</b>`; o.hidden = true; void o.offsetWidth; o.hidden = false;
  travel(legs, lampNode(e), 1.25, () => { if (quarry === e) { rise(); aimBoss(e); } }, true);
}
$('omen').addEventListener('animationend', e => { if (e.target === $('omen')) $('omen').hidden = true; });
const steps = legs => `<ol>${legs.map(l => { const n = G.nodes[l.to]; return `<li><b>${esc(spot(n))}</b>${l.e.inside ? '' : `, ${esc(n.zone.name)}`} <small>${LABEL[l.e.kind]}. ${esc(l.e.note)}</small></li>`; }).join('')}</ol>`;
// ---------- tonight's hunt ----------
// The chosen bosses in their best order. prey is saved; tonight holds the stops while the list is open.
let prey = load('atlas-tonight', []), tonight = null, chosen = new Set(), marked = []; prey = Array.isArray(prey) ? prey.filter(i => byId[i]?.type === 'boss') : [];
// From the boss before on foot, or back to a lamp when that is shorter. Changing place through the Dream counts as a walk of its own.
function approach(e, was, s = huntStart(e)) {
  if (!was) return { ...s, e }; const a = lampNode(was), w = wayTo(a.key, lampNode(e).key);
  return w && !barred(w.legs, e) && w.cost <= s.cost + 500 && !w.legs.some(l => l.e.kind === 'warp') ? { e, n: a, ...w, on: was } : { ...s, e };
}
const bestOrder = ids => { const from = new Map(ids.map(i => [i, huntStart(byId[i])])); return BB.hunts.order(ids, (a, b) => { const s = approach(byId[b], a && byId[a], from.get(b)); return s.cost + (a && !s.on ? 500 : 0); }); };
// The keyboard goes on in the new panel when it was in the one that is replaced.
const keepFocus = () => { const was = panel.contains(document.activeElement) || $('nightbox').contains(document.activeElement); return () => { if (!was) return; const h = panel.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }; };
const stopsOf = ids => ids.map((id, i) => approach(byId[id], i ? byId[ids[i - 1]] : null));
const preyPic = id => `<span class="shot">${icon('boss')}<img alt="" loading="lazy" src="photos/pins-web/${esc(id)}.webp" data-next=""></span>`;
// Numbers over the pins of the chosen bosses, on the flat map; the 3D view asks for them itself.
let numbers = null;
function badge(ids, nos = null) { if (!ids.length && !marked.length) return; marked = ids; numbers = nos; $('badges').innerHTML = ids.map((id, i) => { const [x, y] = at(byId[id]); return `<g data-x="${x}" data-y="${y}" class="${found.has(id) ? 'done' : ''}"><circle class="halo" r="21"/><circle cx="15" cy="-15" r="11"/><text x="15" y="-10">${nos ? nos[i] : i + 1}</text></g>`; }).join(''); placeBadges(); V3?.sync(); }
function placeBadges() { for (const g of $('badges').children) g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${pinScale(view.k) / view.k})`); }
function startPrey() {
  const focus = keepFocus(); mode(''); callBoss(null); sel = null; pick = 'prey'; picking(); apply(); panel.classList.remove('home'); chosen = new Set(prey.filter(i => !found.has(i)));
  panel.innerHTML = top('', "Tonight's hunt", 'Choose bosses here or on the map', '#5a1712') + `<button class="hunt" id="setout"><b>Plan the hunt</b><small></small></button><div class="links"><button id="nobody">Clear the list</button></div>`
    + BB.hunts.PARTS.map(p => ({ ...p, ids: p.ids.filter(i => !shield.hides(i)) })).filter(p => p.ids.length).map(p => `<h3>${esc(p.name)}</h3><div class="lamps prey">${p.ids.filter(i => byId[i]).map(i => `<button data-prey="${i}" aria-pressed="false"${found.has(i) ? ' disabled' : ''}>${preyPic(i)}<span>${esc(byId[i].name)}<small>${found.has(i) ? 'Defeated' : esc(zone[byId[i].zone].name)}</small></span><i></i></button>`).join('')}</div>`).join('');
  $('setout').onclick = () => { prey = bestOrder([...chosen]); save('atlas-tonight', prey); showTonight(); }; $('nobody').onclick = () => { chosen.clear(); showPrey(); };
  panel.scrollTop = 0; focus(); showPrey(); overview();
}
function showPrey() {
  const o = chosen.size ? bestOrder([...chosen]) : []; for (const b of panel.querySelectorAll('[data-prey]')) { const n = o.indexOf(b.dataset.prey) + 1; b.setAttribute('aria-pressed', n > 0); b.lastChild.textContent = n || ''; b.disabled = found.has(b.dataset.prey); b.querySelector('small').textContent = b.disabled ? 'Defeated' : zone[byId[b.dataset.prey].zone].name; }
  $('setout').disabled = !o.length; $('setout').lastChild.textContent = o.length ? `${o.length} ${o.length === 1 ? 'boss' : 'bosses'}, in the best order` : 'Nobody chosen yet'; $('nobody').disabled = !o.length; badge(o);
}
function choosePrey(id) { if (byId[id]?.type !== 'boss' || found.has(id)) return; chosen.has(id) ? chosen.delete(id) : chosen.add(id); showPrey(); const b = panel.querySelector(`[data-prey="${CSS.escape(id)}"]`); if (b && b !== document.activeElement) b.scrollIntoView({ block: 'nearest' }); }
const stopHow = (s, i) => s.on ? s.legs.length ? `Walk on from ${s.on.name}` : `In the same place as ${s.on.name}` : `${i ? 'Warp to' : 'Set out from'} ${spot(s.n)}`;
function showTonight() {
  if (!prey.length) return startPrey(); const focus = keepFocus(); mode(''); callBoss(null); sel = null; apply(); panel.classList.remove('home'); const stops = stopsOf(prey), needs = [...new Set(stops.flatMap(s => s.legs.map(l => l.e.needs)).filter(Boolean))], missing = BB.hunts.before(prey, i => found.has(i));
  tonight = stops;
  panel.innerHTML = top('', "Tonight's hunt", `${prey.length} ${prey.length === 1 ? 'boss' : 'bosses'}, in the best order`, '#5a1712') + `<p id="huntover" hidden>The hunt is over. Everyone on tonight's list has fallen.</p><button class="hunt" id="nextprey"><b></b><small></small></button><ol class="stops">${stops.map((s, i) => `<li data-id="${s.e.id}"><button data-stop="${s.e.id}"><i>${i + 1}</i>${preyPic(s.e.id)}<span>${esc(s.e.name)}<small>${esc(stopHow(s, i))}</small></span></button><label class="check"><input type="checkbox" data-slain="${s.e.id}" aria-label="${esc(s.e.name)} defeated"></label></li>`).join('')}</ol>`
    + (missing.length ? sec('Has to fall first', `<p>Tonight's list cannot be reached without these. Tick them as defeated if they already are, or add them to the hunt.</p>${btns(missing.map(i => byId[i]))}`) : '') + sec('You will need', list(needs)) + '<div class="links" style="margin-top:18px"><button id="changeprey">Change the list</button></div>';
  $('changeprey').onclick = startPrey; $('nextprey').onclick = () => { const i = prey.find(i => !found.has(i)); if (i) hunt(byId[i], tonight.find(s => s.e.id === i)); }; panel.querySelectorAll('[data-slain]').forEach(c => c.onchange = () => BB.store.mark(c.dataset.slain, c.checked));
  panel.scrollTop = 0; focus(); tickStops(); const all = stops.flatMap((s, i) => [...(i && !s.on ? [hop(lampNode(stops[i - 1].e), s.n)] : []), ...s.legs]);
  drawTrace(all, true, false); if (in3d()) { press(0); V3.home(); return trace3d(); }
  const pts = stops.flatMap(s => [[s.n.x, s.n.y], at(s.e)]), a = Math.min(...pts.map(p => p[0])), b = Math.max(...pts.map(p => p[0])), c = Math.min(...pts.map(p => p[1])), d = Math.max(...pts.map(p => p[1])); fly((a + b) / 2, (c + d) / 2, Math.min(1.1, stage.clientWidth / (b - a + 260), (stage.clientHeight - sheetH()) / (d - c + 220)), 700);
}
const trace3d = () => running ? V3.trace(runPath) : tonight && V3.trace(tonight.map(s => s.legs));
function tickStops() {
  if (!tonight || !$('nextprey')) return; const next = prey.find(i => !found.has(i)); for (const li of panel.querySelectorAll('.stops li')) { const f = found.has(li.dataset.id); li.classList.toggle('done', f); li.querySelector('input').checked = f; }
  $('huntover').hidden = !!next; $('nextprey').hidden = !next; if (next) { $('nextprey').firstChild.textContent = next === prey[0] ? 'Begin the hunt' : 'Go on with the hunt'; $('nextprey').lastChild.textContent = `Walk to ${byId[next].name}`; } badge(prey);
}
const stopBar = e => { const i = prey.indexOf(e.id), n = prey[i + 1]; return `<div class="links stopbar"><small>Stop ${i + 1} of ${prey.length}</small><button data-tonight>Tonight's list</button>${n ? `<button data-stop="${esc(n)}">Next: ${esc(byId[n].name)}</button>` : ''}</div>`; };
function toStop(id) { const s = stopsOf(prey).find(s => s.e.id === id); if (s) hunt(s.e, s); }
const nightHunt = () => prey.length && prey.some(i => !found.has(i)) ? showTonight() : startPrey();
function plan() {
  settled();
  const a = G.nodes[$('rfrom').value], b = G.nodes[$('rto').value]; if (!a || !b) return startPick(a ? 'to' : 'from'); planned = true; const legs = G.find(a.key, b.key); callBoss(null); panel.classList.remove('home');
  const needs = [...new Set((legs || []).map(l => l.e.needs).filter(Boolean))];
  panel.innerHTML = top('', `To ${spot(b)}`, `From ${esc(spot(a))}, ${esc(a.zone.name)}`, b.zone.pal[1]) + '<div class="links" style="margin-top:14px"><button data-pick>Choose other lamps</button></div>' + (legs === null ? '<p style="margin-top:14px">There is no way on foot in this direction. Return to the Dream and warp to a lamp.</p>' : !legs.length ? '<p style="margin-top:14px">You are already there.</p>' : sec('You will need', list(needs)) + sec('Directions', steps(legs)));
  panel.scrollTop = 0; if (legs) travel(legs, b, legs.length > 6 ? .8 : 1.1);
}
$('broute').onclick = () => $('router').hidden ? openRouter() : $('rclose').onclick(); $('rclose').onclick = () => { const was = pick; mode(''); if (was) go(''); }; $('rfrom').onchange = $('rto').onchange = plan; $('router').onsubmit = e => e.preventDefault();
$('rswap').onclick = () => { const v = $('rfrom').value; $('rfrom').value = $('rto').value; $('rto').value = v; plan(); };
$('showroads').checked = load('atlas-roads', true); const roads = () => { for (const m of [svg, over]) { m.classList.toggle('noroads', !$('showroads').checked); m.classList.toggle('nowarps', !$('showwarps').checked); } namesSoon(); V3?.sync(); }; $('showwarps').checked = load('atlas-warps', true); $('showwarps').onchange = e => { save('atlas-warps', e.target.checked); roads(); board?.paint(view); }; $('showroads').onchange = e => { save('atlas-roads', e.target.checked); roads(); board?.load(); }; roads(); board?.load();
svg.addEventListener('pointerdown', () => { cancelAnimationFrame(walk); rise(); if (playing) stop(); }); svg.addEventListener('wheel', () => { cancelAnimationFrame(walk); rise(); }, { passive: true });
// ---------- layered 3D view ----------
const LAYERS = [['Everything', null], ['The Dream', ['hunters-dream']], ['Nightmares', ['nightmare-mensis', 'lecture-building', 'nightmare-frontier']], ['The Old Hunters', ['hunters-nightmare', 'research-hall', 'fishing-hamlet']], ['Church heights', ['cainhurst', 'upper-cathedral', 'healing-church-workshop']], ['City', ['cathedral-ward', 'hemwick', 'central-yharnam', 'yahargul']], ['Woods and valley', ['forbidden-woods', 'byrgenwerth', 'old-yharnam']], ['Labyrinth', ['chalice-dungeons']]];
$('layers').innerHTML = LAYERS.map((l, i) => `<button data-l="${i}" aria-pressed="${!i}">${l[0]}</button>`).join('');
const press = i => $('layers').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
$('layers').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; const i = +b.dataset.l; press(i); LAYERS[i][1] ? V3.layer(LAYERS[i][1]) : V3.home(); };
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const seen = i => document.querySelector(`.pin[data-id="${CSS.escape(i)}"]`);
let busy = false;
// The flat map lies over the 3D one while they fade into each other: 1 is all flat, 0 is all 3D.
function fade2d(v) { if (v < 1) unask(); board?.fade(v); for (const m of [svg, over]) { m.style.visibility = v > 0 ? '' : 'hidden'; m.style.opacity = v < 1 ? v : ''; } svg.style.pointerEvents = v < 1 ? 'none' : ''; }
// Where the flat map will be when 3D ends. It is drawn at once, unseen, so it is ready for the fade.
function land(v) {
  if (called) { const k = small() ? 1.6 : 2, [x, y] = at(called), sheet = sheetH(); v = { k, x: stage.clientWidth / 2 - x * k, y: (stage.clientHeight - sheet) / 2 + tall() * .45 - y * k }; }
  v.k = Math.max(min(), Math.min(4, v.k)); view = v; base = null; fade2d(0.001); paint(); return { ...view };
}
$('b3d').onclick = async () => {
  if (busy) return; taps.cancel(); rise(); night.settle(); busy = true; stop(); cancelAnimationFrame(anim); cancelAnimationFrame(walk);
  if (in3d()) { $('layers').hidden = true; $('b3d').setAttribute('aria-pressed', false); return V3.leave(v => { view = v; fade2d(1); ghost.style.visibility = ''; paint(); busy = false; }); }
  if (!V3) { $('raise').hidden = false; await new Promise(r => setTimeout(r, 60)); try { if (!window.THREE) await script('vendor/three.min.js'); if (!BB.ways3d) await script('js/ways3d.js'); if (!BB.make3d) await script('js/world3d.js'); await document.fonts?.ready; V3 = BB.make3d(stage, { night: night.now, hidden: z => shield.hidesZone(z), creature: () => { if (!pick) tellEyes(); }, open: (id, node) => node ? openNode(node) : openPin(id), picking: () => !!pick, touch: () => { rise(); if (playing) stop(); }, fade: fade2d, land, away: zid => { if (pick) return; if (called) leaveBoss(); else if (zid) go(zid); }, choose, unask, state: i => { const p = seen(i); return { off: shield.hides(i) || (pick ? p.dataset.k !== wanted() : p.style.display === 'none'), found: found.has(i), n: marked.includes(i) ? numbers ? numbers[marked.indexOf(i)] : marked.indexOf(i) + 1 : 0 }; }, sel: () => hinted || sel, stand: (x, y, near, seen) => { if (!shown || !in3d()) return; ghost.style.visibility = seen ? '' : 'hidden'; standBoss(x, y, near); }, inset: sheetH, warps: () => $('showwarps').checked, roads: () => $('showroads').checked, lost: () => { V3 = null; busy = false; $('gl')?.remove(); fade2d(1); ghost.style.visibility = ''; $('layers').hidden = true; $('b3d').setAttribute('aria-pressed', false); fit(); $('raise').textContent = 'This device ran out of graphics memory, so the map went back to 2D.'; $('raise').hidden = false; setTimeout(() => $('raise').hidden = true, 5000); }, tip: (t, p, id) => { if (lampPick()) { const l = id && byId[id].type === 'lamp' ? id : null; if (l !== hinted) hint(l); if (l || !t) return; } const b = $('tip'); b.hidden = !t; if (!t) return; b.innerHTML = `${id ? lampPhoto(byId[id]) : ''}${esc(t[0])}<small>${esc(t[1])}</small>`; b.style.left = Math.max(4, Math.min(p[0] + 16, stage.clientWidth - 270)) + 'px'; b.style.top = Math.min(p[1] + 16, stage.clientHeight - 90) + 'px'; } }); } catch (x) { console.error(x); $('raise').textContent = 'The 3D view could not start. It needs WebGL, which this browser may have turned off.'; setTimeout(() => $('raise').hidden = true, 6000); V3 = null; document.getElementById('gl')?.remove(); busy = false; return; } $('raise').hidden = true; }
  $('b3d').setAttribute('aria-pressed', true); $('layers').hidden = false; press(0); V3.layer(null); const first = called; V3.enter(view, first && [...at(first), bossZoom(), tall()], () => { busy = false; trace3d(); if (called && called !== first) aimBoss(called); });
};
// ---------- the night: Insight, fog and the Hunter's card ----------
function showNightBox(on) { $('nightbox').hidden = !on; $('bnight').setAttribute('aria-expanded', on); }
function fogSay() { const n = night.left(); $('fogsay').textContent = night.fogged ? n ? `${n} of ${BB.zones.length} places still lie in the mist. It parts around whatever you find, and leaves a place for good when nothing is left to do there.` : 'The mist is gone. You have walked the whole night.' : ''; }
// The lesser Amygdalas look like a mistake to anyone who does not know why they are there, so the map says it.
const creatureName = () => shield.hides('boss-amygdala') ? 'Strange creatures' : 'Lesser Amygdalas', watched = new Set(BB.night.WATCHERS.map(w => w[0])), eyesHere = zid => night.level >= BB.night.EYES && watched.has(zid);
function tellEyes(first) {
  const at = [...watched].filter(z => !shield.hidesZone(z)).map(z => zone[z].name), here = watched.has(location.hash.slice(1));
  notice(`<b>${first ? 'Your eyes are open' : creatureName()}</b><p>${first ? `${creatureName()} now cling` : 'They cling'} to the buildings${at.length ? ` in ${esc(at.join(' and '))}` : ' of places you have not reached yet'}. They were always there. In the game you see them from ${BB.night.EYES} Insight, and yours is set to ${night.level}.</p><div class="links">${at.length && !here ? '<button data-eyes="show">Show me</button>' : ''}<button data-eyes="hide">Hide them</button><button data-hush>Close</button></div>`, 15000);
}
const eyesBox = () => { const b = $('eyes'); if (b) b.innerHTML = eyesHere(b.dataset.z) ? `<div class="eyes"><p>${creatureName()} cling to the buildings here, because your Insight is set to ${night.level}. In the game you see them from ${BB.night.EYES}.</p><button data-insight>Change Insight</button></div>` : ''; };
const setInsight = v => { $('insightsay').textContent = night.insight(v); $('insight').value = night.level; $('insightnow').textContent = night.level; const next = BB.night.LEVELS.find(l => l[0] > night.level); $('insightnext').textContent = next ? `Next change at ${next[0]}.` : 'Nothing more is hidden from you.'; $('insight').style.setProperty('--p', night.level / 99); };
$('bnight').onclick = () => { const on = $('nightbox').hidden; if (on) { unask(); $('tip').hidden = true; } showNightBox(on); }; $('nclose').onclick = () => { showNightBox(false); $('bnight').focus(); };
$('insight').oninput = e => { const was = night.level; setInsight(e.target.value); eyesBox(); const now = night.level, E = BB.night.EYES; if (was < E && now >= E) tellEyes(true); else if (was >= E && now < E) hush(); }; $('insight').onchange = () => save('atlas-insight', night.level);
$('fog').onchange = e => { save('atlas-fog', e.target.checked); night.fog(e.target.checked, true); fogSay(); };
setInsight(load('atlas-insight', 0)); $('fog').checked = load('atlas-fog', false) === true; night.fog($('fog').checked); fogSay();
$('bfull').hidden = !document.fullscreenEnabled || !matchMedia('(pointer:coarse)').matches; $('bfull').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); document.addEventListener('fullscreenchange', () => $('bfull').setAttribute('aria-pressed', !!document.fullscreenElement));
$('btonight').onclick = nightHunt; $('brun').onclick = () => { showNightBox(false); run(''); }; $('bcard').onclick = () => { showNightBox(false); openCard(); };
// The card without its name is drawn once; every letter typed then only redraws the name.
let card = null, cardFile = null, cardTurn = 0, cardWait = 0; const cardReady = on => $('cardsave').disabled = $('cardshare').disabled = !on;
function typeCard() { const mine = ++cardTurn; cardFile = null; cardReady(false); card?.name($('cardname').value.trim()); clearTimeout(cardWait); if (card) cardWait = setTimeout(async () => { try { const b = await card.file(); if (mine !== cardTurn) return; cardFile = new File([b], 'hunters-card.png', { type: 'image/png' }); $('cardshare').hidden = !navigator.canShare?.({ files: [cardFile] }); cardReady(true); } catch (x) { console.error(x); } }, 300); }
async function openCard() {
  $('cardname').value = String(load('atlas-hunter', '') || '').slice(0, 24); card = null; typeCard(); $('card').showModal();
  const order = BB.hunts.PARTS.flatMap(p => p.ids).filter(i => found.has(i)), web = location.protocol === 'https:' && !/^[\d.:[\]]+$/.test(location.hostname), mine = openCard.turn = (openCard.turn || 0) + 1;
  try { const c = await BB.card({ canvas: $('cardimg'), items, found, order, site: web ? location.host : '' }); if (mine === openCard.turn) { card = c; typeCard(); } } catch (x) { console.error(x); }
}
$('cardname').oninput = () => { save('atlas-hunter', $('cardname').value.trim()); typeCard(); };
$('cardx').onclick = () => $('card').close(); let pressedOut = false; const outside = e => { const b = $('card').getBoundingClientRect(); return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom; }; $('card').onpointerdown = e => pressedOut = outside(e); $('card').onclick = e => { if (e.target === $('card') && pressedOut && outside(e)) $('card').close(); };
$('cardsave').onclick = () => { if (!cardFile) return; const a = document.createElement('a'), u = URL.createObjectURL(cardFile); a.href = u; a.download = cardFile.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
$('cardshare').onclick = () => cardFile && navigator.share({ files: [cardFile], title: "Hunter's card" }).catch(() => {});
// ---------- save, load and reset ----------
// A reset always leaves a copy behind, and loading only ever adds, so no button here can lose a playthrough.
const ticks = n => n === 1 ? '1 thing ticked' : `${n} things ticked`, day = t => new Date(t).toLocaleString('en', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
function saveBox(say = '') {
  const n = found.size, old = BB.store.copies(), any = n || BB.store.place || prey.length;
  $('savebody').innerHTML = (say ? `<p class="said" role="status">${esc(say)}</p>` : '') + `<p>${n ? `${ticks(n)}, out of ${items.length}.` : 'Nothing is ticked yet.'} ${BB.store.saving ? 'It is saved in this browser on this device only.' : ''}</p>${BB.store.saving ? '' : '<p class="warn">This browser is not saving your progress. Save a file before you leave.</p>'}
    <div class="act"><button id="sfile"${any ? '' : ' disabled'}>Save to a file</button><small>Keeps it safe, or moves it to another device.</small></div><div class="act"><button id="sload">Load from a file</button><small>Adds to what is ticked here. Nothing is removed.</small></div>`
    + (old.length ? `<h3>Before a reset</h3>${old.map((c, i) => `<div class="act"><button data-back="${i}">Bring back</button><small>${ticks(c.ticks.length)}, ${esc(day(c.at))}</small></div>`).join('')}` : '')
    + `<h3>Your place in the game</h3><div class="act"><button id="swhere">Where am I?</button><small>Tick the bosses you have beaten. The rest follows.</small></div>`
    + `<h3>Start again</h3><div class="act"><button id="sreset"${any ? '' : ' disabled'}>Reset progress</button><small>Clears the ticks. You can bring them back.</small></div>`;
}
function askReset() {
  const more = [BB.store.place && 'your place in the journey', prey.length && "tonight's hunt"].filter(Boolean).join(' and ');
  $('savebody').innerHTML = `<p class="ask">${found.size ? `Clear ${found.size === 1 ? 'the 1 thing' : `all ${found.size} things`} you have ticked?` : 'Start again?'}</p><p>${more ? `This also clears ${more}. ` : ''}A copy stays on this device, and you can bring it back from here.</p><div class="links"><button id="sno">Keep my progress</button><button id="syes">Reset progress</button></div>`; $('sno').focus();
}
function calmly() { hush(); clearTimeout(omenWait); $('omen').hidden = true; }
const setPrey = a => { prey = a.filter(i => byId[i]?.type === 'boss'); save('atlas-tonight', prey); };
function doReset() {
  if (!BB.store.reset({ tonight: prey })) return saveBox('Nothing was cleared, because this browser cannot keep a copy. Save to a file first.');
  setPrey([]); save('atlas-step', 0); ji = 0; mode(''); $('save').close(); calmly(); whole = true; if (location.hash.length > 1) go(''); else route();
  notice('<b>Progress cleared</b><p>Changed your mind? You can also bring it back later, under Save or reset progress.</p><div class="links"><button data-undo>Bring it back</button><button data-hush>Close</button></div>', 20000);
}
function bringBack(c) {
  if (!c) return; const n = found.size; BB.store.restore({ ...c, ticks: c.ticks.filter(i => byId[i]) }); if (Array.isArray(c.tonight) && !prey.length) setPrey(c.tonight); calmly(); if (!location.hash.slice(1)) route(); return found.size - n;
}
async function loadFile(f) {
  let c = null; try { if (f.size < 1e6) c = JSON.parse(await f.text()); } catch {}
  if (!c || c.app !== 'yharnam-night-atlas' || !Array.isArray(c.ticks)) return saveBox('That file is not a saved progress from this site. Nothing was changed.');
  const n = bringBack({ ticks: c.ticks, place: J.some(s => s.id === c.place) ? c.place : null, tonight: c.tonight }); saveBox(n ? `Loaded. ${n === 1 ? '1 new tick was' : `${n} new ticks were`} added.` : 'Loaded. Everything in that file was already ticked.');
}
$('bsave').onclick = () => { saveBox(); $('save').showModal(); $('savetitle').focus(); }; $('savex').onclick = () => $('save').close();
$('savebody').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const id = b.id;
  if (id === 'sfile') { const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'yharnam-night-atlas', ...BB.store.pack({ tonight: prey }) })], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `night-atlas-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); saveBox('The file is in your downloads.'); }
  else if (id === 'swhere') { $('save').close(); whereBox(); } else if (id === 'sload') $('savefile').click(); else if (id === 'sreset') askReset(); else if (id === 'sno') saveBox(); else if (id === 'syes') doReset();
  else if (b.dataset.back) { bringBack(BB.store.copies()[+b.dataset.back]); saveBox('Your progress is back.'); }
  if (!$('savebody').contains(document.activeElement) && $('save').open) $('savetitle').focus();
};
$('savefile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) loadFile(f); };
// ---------- the spoiler shield ----------
// Everything that shows names follows it: pins, names on the map, lists, texts, the route finder and the mist.
function veil() {
  shield.refresh(); for (const p of pins) p.classList.toggle('veiled', shield.hides(p.dataset.id)); for (const t of texts) if (t.kind === 'mark') t.el.classList.toggle('veiled', shield.hidesZone(t.el.dataset.in)); for (const w of document.querySelectorAll('.watcher')) w.classList.toggle('veiled', shield.hidesZone(w.dataset.in));
  const key = BB.zones.map(z => +shield.hidesZone(z.id)).join(''); if (key !== veil.key) { veil.key = key; for (const s of [$('rfrom'), $('rto')]) { const v = s.value; s.innerHTML = opts(); s.value = v; } }
  $('brun').hidden = $('bjourney').hidden = help !== 'all'; $('bstuck').hidden = help === 'all'; $('help-' + help).checked = true; $('helpsay').textContent = HELP[help]; night.sync(); namesSoon(); V3?.sync();
}
shield.watch(panel, $('side'), $('hits'), $('word'), $('tip'), $('which'), $('guide'), $('router'), $('omen'), $('nightbox'), ...texts.map(t => t.el)); // Until the first question is answered nothing is given away, not even behind it.
const fresh = !load('atlas-met', false) && !found.size && !BB.store.place; help = fresh ? 'explorer' : HELP[load('atlas-help', '')] ? load('atlas-help', '') : load('atlas-shield', false) === true ? 'explorer' : 'all'; // atlas-shield: the switch before this one
 shield.set(help === 'explorer');
function setHelp(h) { save('atlas-help', h); if (h !== 'all' && (running || !$('guide').hidden)) mode(''); help = h; shield.set(h === 'explorer'); veil(); apply(); fogSay(); }
const pose = (title, body) => { const h = $('hello'); h.innerHTML = `<h2 id="hellotitle" tabindex="-1">${title}</h2>${body}`; if (!h.open) h.showModal(); return h; };
// Going back to Explorer is harmless. Leaving it cannot be unseen, so that is asked first.
let wish = 'all';
$('help').onchange = e => {
  const h = e.target.value; if (!shield.on || h === 'explorer') { setHelp(h); return route(); } wish = h; $('help-explorer').checked = true;
  pose('Show what lies ahead?', `<p>You will see the names of every place and boss, also those you have not reached.${h === 'all' ? ' The journey and the speedrun path appear too.' : ''}</p><div class="links"><button id="hkeep">Keep exploring</button><button id="hall">Show it</button></div>`); $('hkeep').focus();
};
// One tap to catch up. Only what cannot have been skipped is ticked. Everything else stays bright, open and not ticked.
let lastTicked = [];
const only = a => [...new Set(a)].filter(i => byId[i] && !found.has(i));
function caught(ids, title) {
  lastTicked = ids; if (ids.length) BB.store.mark(ids, true); calmly(); route();
  notice(`<b>${esc(title)}</b><p>${ids.length ? `${things(ids.length)} ticked, because there is no way around ${ids.length === 1 ? 'it' : 'them'}. Whatever you may have skipped stays open.` : 'Nothing had to be ticked.'}</p><div class="links">${ids.length ? '<button data-untick>Undo</button>' : ''}<button data-hush>Close</button></div>`, 12000);
}
function beenTo(id) {
  const e = byId[id], need = e ? [id] : (BB.when.zones[id] || '').split(' ').filter(Boolean).map(s => s.split('|')[0]); caught(only(BB.tracker(new Set(need)).must()), e ? e.name : `${zone[id].name} is open`);
}
function gotAll(zid) { const p = track.zone(zid), ids = [...p.now, ...p.lost].filter(e => e.type !== 'boss').map(e => e.id); lastTicked = ids; BB.store.mark(ids, true); calmly(); showTodo(); notice(`<b>${things(ids.length)} ticked</b><p>Everything you can find in ${esc(zone[zid].name)} for now. Bosses are left for you to tick.</p><div class="links"><button data-untick>Undo</button><button data-hush>Close</button></div>`, 12000); }
// ---------- "I'm stuck" ----------
// One hint at a time: a nudge, a direction, and only then the place itself.
function stuck(n = 0) {
  const done = new Set(track.must()), id = Object.keys(BB.hints).find(i => !done.has(i)), e = byId[id], last = [...Object.keys(BB.hints)].filter(i => done.has(i)).at(-1); mode(''); callBoss(null); sel = null; apply(); dropSheet(); panel.classList.remove('home');
  const h = BB.hints[id], names = ['A nudge', 'A direction'], more = ['Show a clearer hint', 'Tell me exactly'];
  panel.innerHTML = top('', "I'm stuck", 'The main story, one hint at a time', '#3a2f1c') + (!e ? '<p style="margin-top:14px">You have finished the main story. Whatever is left is yours to find.</p>' : `<p class="wait" style="margin-top:14px">${last ? `The last main boss you ticked is ${esc(byId[last].name)}.` : 'No main boss is ticked yet.'}</p><div class="links"><button data-where>I am further than that</button></div>`
    + h.slice(0, n + 1).map((t, i) => `<h3>${names[i]}</h3><p class="hintline">${esc(t)}</p>`).join('') + (n < 2 ? `<button class="hunt" data-stuck="${n + 1}"><b>${more[n]}</b><small>Or close this and try again first</small></button>` : `<h3>The place</h3><p>${esc(e.name)}, in ${esc(zone[e.zone].name)}.</p><button class="hunt" data-hunt="${esc(id)}"><b>Show the way</b><small>Draws it on the map</small></button>`));
  panel.scrollTop = 0; keepIn(); $('side').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); if (e && n > 1) flyZone(zone[e.zone]);
  if (n) { const h = [...panel.querySelectorAll('h3')].at(-1); if (h) panel.scrollTop += h.getBoundingClientRect().top - panel.getBoundingClientRect().top - 12; }
}
$('bstuck').onclick = () => stuck(0);
function showHidden(o) {
  const z = o.type ? zone[o.zone] : o, place = !o.type || shield.hidesZone(z.id), typed = o.type && $('q').value.trim().length > 2 && shield.known($('q').value.trim().toLowerCase()).includes(o);
  const say = !o.type || !typed && place ? ['been', z.id, 'I have been here'] : ['been', o.id, { boss: 'I have beaten this', npc: 'I have met them', lamp: 'I have lit this', item: 'I have this' }[o.type]];
  panel.innerHTML = top('', place ? 'A place in the mist' : 'Still hidden', 'Not reached yet', '#2c2a33') + `<p style="margin-top:14px">Its name and what waits there stay hidden, so you can find it yourself.</p><button class="hunt" data-been="${esc(say[1])}"><b>${say[2]}</b><small>Opens it, and ticks only what must have come before. Nothing else is assumed.</small></button><div class="links"><button data-where>Choose the bosses I have beaten</button><button data-stuck="0">I'm stuck</button><button data-peek="${esc(place ? z.id : o.id)}">Just show it</button></div>`;
}
// ---------- the first visit ----------
function welcome() {
  pose('Welcome, hunter', `<p>This map shows where everything in Bloodborne is, and what to do next. How well do you know the game?</p><button class="pick" id="hnew"><b>It is my first time</b><small>Explore on your own. Places you have not reached stay in the mist.</small></button><button class="pick" id="hmid"><b>I am in the middle of it</b><small>Tick the bosses you have beaten. The rest ahead stays in the mist.</small></button><button class="pick" id="hold"><b>I know the game</b><small>Shows everything, spoilers included.</small></button><p class="fine">You can change this at the top of the menu at any time.</p>`); $('hellotitle').focus();
}
const met = () => { save('atlas-met', true); $('hello').close(); };
function firstTime() { met(); setHelp('explorer'); if (location.hash.length > 1) route(); else go('central-yharnam'); }
// The list grows as bosses are ticked, so it never names one that is still ahead.
const bossesBefore = id => BB.tracker(new Set([id])).must().filter(i => i !== id && byId[i]?.type === 'boss'), ahead = new Map(); let beaten = new Set();
function whereBox(first) {
  beaten = new Set([...found].filter(i => byId[i]?.type === 'boss'));
  const h = pose('Which bosses have you beaten?', `<p>New ones appear as you tick. Only what cannot be skipped on the way is ticked for you. Items and characters you may have missed stay open.</p><ul class="todo" id="hlist"></ul><div class="links"><button id="hback">${first === true ? 'Back' : 'Cancel'}</button><button id="hdone">Show my map</button></div>`); $('hback').dataset.first = first === true ? 1 : ''; whereList(); $('hellotitle').focus(); h.scrollTop = 0;
}
function whereList() {
  const all = BB.hunts.PARTS.flatMap(p => p.ids).filter(i => byId[i] && byId[i].zone !== 'chalice-dungeons'), was = document.activeElement?.dataset?.beat; for (const i of all) if (!ahead.has(i)) ahead.set(i, bossesBefore(i));
  $('hlist').innerHTML = all.filter(i => beaten.has(i) || ahead.get(i).every(b => beaten.has(b))).map(i => `<li><label class="check"><input type="checkbox" data-beat="${i}"${beaten.has(i) ? ' checked' : ''}${found.has(i) ? ' disabled' : ''}><span>${esc(byId[i].name)}</span></label></li>`).join(''); if (was) $('hlist').querySelector(`[data-beat="${was}"]`)?.focus();
}
function caughtUp() {
  const first = $('hback').dataset.first, ids = BB.tracker(new Set(beaten)).must().filter(i => byId[i] && !found.has(i)); met(); if (ids.length) BB.store.mark(ids, true); calmly(); if (first) setHelp('explorer'); lastTicked = ids;
  const main = BB.hunts.PARTS.flatMap(p => p.ids).find(i => byId[i] && !byId[i].optional && !found.has(i)), next = main && track.of(main).is === 'later' ? track.towards(main).id : main, z = byId[next]?.zone || 'hunters-dream'; if (location.hash.slice(1) === z) route(); else go(z);
  notice(`<b>${ids.length ? `${things(ids.length)} ticked` : 'Your map is ready'}</b><p>${next ? `You go on in ${esc(zone[z].name)}.` : 'You have finished the main story.'} Items and characters you may have skipped stay open.</p><div class="links">${ids.length ? '<button data-untick>Undo</button>' : ''}<button data-hush>Close</button></div>`, 12000);
}
$('hello').onchange = e => { const i = e.target.dataset.beat; if (!i) return; if (e.target.checked) beaten.add(i); else { beaten.delete(i); for (const b of [...beaten]) if (ahead.get(b)?.includes(i) && !found.has(b)) beaten.delete(b); } whereList(); };
$('hello').oncancel = e => { if ($('hnew')) { e.preventDefault(); firstTime(); } else if ($('hback')?.dataset.first) { e.preventDefault(); welcome(); } };
$('hello').onclick = e => { const id = e.target.closest('button')?.id; if (id === 'hnew') firstTime(); else if (id === 'hmid') whereBox(true); else if (id === 'hold') { met(); setHelp('all'); route(); } else if (id === 'hback') { if ($('hback').dataset.first) welcome(); else $('hello').close(); } else if (id === 'hdone') caughtUp(); else if (id === 'hkeep') $('hello').close(); else if (id === 'hall') { $('hello').close(); setHelp(wish); route(); } };
// ---------- sweeping a zone ----------
// One walk past everything that can be done in a zone now, from the nearest lit lamp there. Whatever ends another thing's chance comes last.
function sweep(zid) {
  const todo = track.zone(zid).now, late = todo.filter(e => track.loses(e.id).some(x => todo.includes(x))), first = todo.filter(e => !late.includes(e)), lamps = LAMPS.filter(l => l.zone === zid), start = lampNode(lamps.find(l => found.has(l.id)) || lamps[0] || todo[0]);
  const cost = (a, b) => a === b ? 0 : wayTo(a, b)?.cost ?? 9e4, line = (keys, from) => {
    const o = [], rest = new Set(keys); let at = from; while (rest.size) { const n = [...rest].reduce((a, b) => cost(at, b) < cost(at, a) ? b : a); rest.delete(n); o.push(n); at = n; }
    // Turning a stretch around often removes a detour.
    const len = a => a.reduce((s, k, i) => s + cost(i ? a[i - 1] : from, k), 0); let best = len(o), better = true; for (let r = 0; better && r < 6; r++) { better = false; for (let i = 0; i < o.length - 1; i++) for (let j = i + 1; j < o.length; j++) { const t = [...o.slice(0, i), ...o.slice(i, j + 1).reverse(), ...o.slice(j + 1)], l = len(t); if (l < best - 1) { o.splice(0, o.length, ...t); best = l; better = true; } } } return o; };
  const keysOf = a => [...new Set(a.map(e => lampNode(e).key))], a = line(keysOf(first), start.key), b = line(keysOf(late), a.at(-1) || start.key), stops = [...a.map(k => [k, first]), ...b.map(k => [k, late])].map(([k, from]) => ({ n: G.nodes[k], here: from.filter(e => lampNode(e).key === k) }));
  let at = start; const legs = stops.flatMap(s => { const w = at === s.n ? [] : wayTo(at.key, s.n.key)?.legs || [hop(at, s.n)]; s.needs = [...new Set(w.map(l => l.e.needs).filter(Boolean))]; at = s.n; return w; });
  mode(''); callBoss(null); sel = null; apply(); panel.classList.remove('home');
  panel.innerHTML = top('', `Sweep ${zone[zid].name}`, `${things(todo.length)}, starting at ${esc(start.name)}`, zone[zid].pal[1]) + `<div id="sweep" data-z="${esc(zid)}"><p id="sweptall" class="said" hidden></p>${stops.map((s, i) => `<h3>${i + 1}. ${esc(s.n.name)}</h3>${s.needs.length ? `<p class="wait">On the way you need: ${esc(s.needs.join('. '))}</p>` : ''}${rows(s.here, e => esc(e.type === 'item' ? e.where || e.short : e.short))}`).join('')}</div><div class="links" style="margin-top:18px"><button data-go="${esc(zid)}">Back to ${esc(zone[zid].name)}</button></div>`;
  panel.scrollTop = 0; keepIn(); drawTrace(legs, false, false); if (in3d()) { flyZone(zone[zid]); V3.trace([legs]); } else flyZone(zone[zid]); swept();
}
function swept() {
  const box = $('sweep'); if (!box) return; let left = 0; for (const l of box.querySelectorAll('li')) { const f = found.has(l.dataset.id); l.classList.toggle('done', f); l.querySelector('input').checked = f; if (!f) left++; }
  const n = track.zone(box.dataset.z).now.length, s = $('sweptall'); s.hidden = left > 0; s.innerHTML = left ? '' : n ? `All swept, and ${things(n)} opened up here meanwhile. <button data-sweep="${esc(box.dataset.z)}">Sweep again</button>` : 'All swept. Nothing more can be done here for now.';
}
// ---------- the speedrun path ----------
// [place, note] is a warp: there is no road for it on the map.
const runAt = w => G.nodes[Array.isArray(w) ? w[0] : w], runHop = (a, b, note) => { const l = hop(a, b); return { ...l, to: b.key, e: { ...l.e, kind: 'warp', note } }; };
const runLegs = s => s.way.slice(1).flatMap((w, i) => Array.isArray(w) ? [runHop(runAt(s.way[i]), runAt(w), w[1])] : G.find(runAt(s.way[i]).key, w));
function run(i) {
  if (help !== 'all') return; const R = BB.run, s = R[i]; mode(''); callBoss(null); sel = s?.boss || null; running = true; const fights = R.filter(s => s.boss), pays = n => n.toLocaleString('en') + ' Blood Echoes'; badge(s ? [] : fights.map(s => s.boss), fights.map(s => R.indexOf(s) + 1)); apply(); panel.classList.remove('home');
  if (!s) {
    const all = R.flatMap(runLegs); runPath = R.map(runLegs); panel.innerHTML = top('', 'Speedrun path', 'The fastest way to an ending', '#5a1712') + `<p style="margin-top:14px">${R.filter(s => s.boss).length} bosses, without glitches or skips. The best speedrunners take this route and finish in about half an hour.</p><button class="hunt" data-run="0"><b>Walk the path</b><small>Step by step, from the clinic</small></button><ol class="stops">${R.map((s, i) => `<li><button data-run="${i}"><i>${i + 1}</i>${s.boss ? preyPic(s.boss) : ''}<span>${esc(s.title)}<small>${esc(runAt(s.way.at(-1)).zone.name)}${s.boss ? `<br>Drops ${pays(byId[s.boss].echoes)}` : ''}</small></span></button></li>`).join('')}</ol>` + sec('What makes it fast', list(['Run past ordinary enemies. Only the bosses open the way.', 'Upgrade one weapon, on two short visits to the Dream, and leave the others alone.', 'Skip Old Yharnam, Hemwick, Cainhurst, the chalices and The Old Hunters.', "Finish by accepting Gehrman's offer. There is no last fight."]));
    drawTrace(all, true, false); panel.scrollTop = 0; keepIn(); overview(); if (in3d()) trace3d(); return;
  }
  i = +i; const legs = runLegs(s); runPath = [legs]; const end = runAt(s.way.at(-1)), needs = [...new Set(legs.map(l => l.e.needs).filter(Boolean))], b = byId[s.boss];
  panel.innerHTML = top(b ? icon('boss') : '', s.title, `Speedrun, step ${i + 1} of ${R.length}`, '#5a1712', b ? tickFor(b) : '') + `<div class="links stopbar"><button data-run="${i - 1}"${i ? '' : ' disabled'}>Back</button><button data-run="${i + 1}"${R[i + 1] ? '' : ' disabled'}>Next</button><button data-run="">Whole path</button></div>` + (b ? picture(BB.plate(b, zone[b.zone].pal), b.name, b.id) : '') + `<p style="margin-top:14px">${esc(s.text)}</p>` + (b ? facts({ Drops: pays(b.echoes), 'Weak to': b.weak, Health: b.hp }) : '') + sec('The way', steps(legs)) + (b ? `<div class="links"><button data-go="${esc(b.id)}">All about ${esc(b.name)}</button></div>` : '');
  if (b) { bossPicture(b.id); wireTick(b); quarry = b; }
  panel.scrollTop = 0; keepIn(); travel(legs, end, 1.1, b ? () => { if (quarry === b) { rise(); aimBoss(b); } } : null, true);
}
let size = 0, screenWas = ''; const ro = new ResizeObserver(() => { const s = stage.clientWidth, now = innerWidth + 'x' + innerHeight, same = now === screenWas; screenWas = now; if (!size) { size = s; return; } sizeUp();
  // Only the panel beside the map opened or closed, and whoever opened it already moves the map.
  if (same && s !== size) { size = s; base = null; if (!in3d()) paint(); return; }
  if (s === size) { if (board) { base = null; paint(); } return; } if (s !== size) { const was = size; size = s; base = null; unask(); rise(); const z = zone[location.hash.slice(1)];
  // Turning a phone keeps what is chosen in the middle.
  if (in3d()) return; if (sel || z) { view.x += (s - was) / 2; paint(); if (called) aimBoss(called); else if (sel) fly(...at(byId[sel]), view.k); else flyZone(z); } else fit(); } }); ro.observe(stage);
// A reload shows the whole map again. Links to a boss or a place still open it.
if (performance.getEntriesByType?.('navigation')[0]?.type === 'reload' && location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; }
veil(); fit(); if ((small() || short()) && !location.hash.slice(1)) { const k = Math.max(view.k, .3); view = { k, x: stage.clientWidth / 2 - 900 * k, y: stage.clientHeight / 2 - 930 * k }; paint(); }
route(); addEventListener('hashchange', route); warm(); if (fresh) welcome();
// Start loading as soon as a boss is pressed or pointed at, in case it is not ready yet.
for (const t of ['pointerover', 'pointerdown']) document.addEventListener(t, e => { const b = e.target.closest?.('.pin,.zone,[data-go],[data-z]'), i = b && (b.dataset.id || b.dataset.go || b.dataset.zone || b.dataset.z); if (byId[i]?.type === 'boss') shot(i); else if (zone[i]) placeShot(i); }, { passive: true });
}
