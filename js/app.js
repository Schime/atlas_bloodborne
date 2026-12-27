{
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const zone = Object.fromEntries(BB.zones.map(z => [z.id, z])), items = BB.entries.filter(e => zone[e.zone]);
const byId = Object.fromEntries(items.map(e => [e.id, e]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const off = new Set(load('atlas-off', [])), found = new Set(load('atlas-found', []));
const svg = $('map'), panel = $('panel'), stage = $('stage'), [W, H] = BB.world;
const at = e => { const [x, y, w, h] = zone[e.zone].box; return [x + e.x / 100 * w, y + e.y / 100 * h]; };
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BB.kinds[k][2]}" fill="${BB.kinds[k][1]}" fill-rule="evenodd"/></svg>`;
// Phones and tablets get lighter drawing.
BB.lite = matchMedia('(pointer:coarse)').matches || innerWidth <= 720;
const small = () => innerWidth <= 720;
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
  const names = BB.zones.map(z => { const [x, y, w, h] = z.box, size = Math.min(34, w / z.name.length * 1.9), far = Math.min(58, w / z.name.length * 2.25); return Object.entries(z.landmarks).map(([n, p]) => `<text class="mark" data-x="${x + p[0] / 100 * w}" data-y="${y + p[1] / 100 * h}">${esc(n)}</text>`).join('')
      + `<text class="zlabel" data-z="${z.id}" data-near="${size}" data-far="${far}" fill="${z.pal[2]}">${esc(z.name)}</text>`; }).join('');
  // The still part of the map: live shapes on computers, picture tiles on phones (js/board.js).
  const shades = `${defs}<pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image width="256" height="256" href="${grain()}"/></pattern><radialGradient id="moon"><stop offset="0" stop-color="#f6e6c4"/><stop offset=".32" stop-color="#e2b98a"/><stop offset=".36" stop-color="#a5553f" stop-opacity=".45"/><stop offset="1" stop-color="#a5553f" stop-opacity="0"/></radialGradient><linearGradient id="sky" x2="1"><stop offset="0" stop-color="#1a1c24"/><stop offset=".58" stop-color="#1d151b"/><stop offset="1" stop-color="#2a1626"/></linearGradient>`;
  const ground = roadsOn => `<path d="M-3000-3000h9000v8000h-9000z" fill="url(#sky)"/><path d="${stars}" fill="#cdbfae" opacity=".35"/><circle cx="1215" cy="430" r="190" fill="url(#moon)"/>${zones}${roadsOn ? `<g id="causeways">${roadsBetween.map(BB.ways.draw).join('')}</g>` : ''}<g id="plans">${BB.zones.map(z => BB.plans.plan(z)).join('')}</g><path d="${BB.zones.map(z => z.d).join('')}" fill="${BB.lite ? 'none' : 'url(#grain)'}" pointer-events="none"/>`;
  const touch = BB.zones.map(z => `<g class="zone" data-zone="${z.id}"><path d="${z.d}"/></g>`).join('');
  still = on => `<defs>${shades}</defs><style>.ln,#causeways .ln{fill:none}#causeways path:not(.ln){stroke-linejoin:round}</style>${ground(on)}`;
  svg.innerHTML = `<defs>${BB.lite ? '' : shades}</defs>
  <g id="world"><g id="ground">${BB.lite ? touch : ground(true)}</g><g id="roads">${G.edges.map(road).join('')}</g><g id="nodes">${Object.values(G.nodes).map(n => `<circle class="node" data-node="${esc(n.key)}" cx="${n.x}" cy="${n.y}" r="7"/>`).join('')}</g><g id="seals">${BB.ways.seals()}</g><g id="pins"></g><g id="signs">${roadsBetween.map(e => sign(e, Math.max(.06, e.span[0] - .05), G.nodes[e.to].zone) + (e.oneway ? '' : sign(e, Math.min(.94, e.span[1] + .05), G.nodes[e.from].zone))).join('')}</g><g id="names">${names}</g></g>`;
  $('pins').innerHTML = [...items].sort((a, b) => (a.type === 'boss') - (b.type === 'boss')).map(e => {
    const k = BB.kindOf(e), col = BB.kinds[k][1], big = e.type === 'boss', s = big ? 17 : e.type === 'npc' ? 13 : 11, [x, y] = at(e), q = s / 17;
    return `<g class="pin ${e.type === 'item' ? 'minor' : ''}" data-id="${esc(e.id)}" data-k="${k}" data-x="${x}" data-y="${y}" tabindex="0" role="button" aria-label="${esc(e.name)}"><g class="s"><circle r="${s}" fill="${big ? '#4a120e' : '#17130f'}"/><circle class="ring" r="${s}" fill="none" stroke="${col}" stroke-width="2"/><path transform="scale(${q}) translate(-12 -12)" d="${BB.kinds[k][2]}" fill="${big ? '#ffe2d2' : col}" fill-rule="evenodd"/>${big ? '<path class="cut" d="M-15 11Q-3 1 16-13Q4 5-15 11zM-9 15Q3 7 15-3Q6 9-9 15z"/>' : ''}</g></g>`;
  }).join('');
}
svg.classList.toggle('lite', BB.lite); draw();
const world = $('world'), pins = [...document.querySelectorAll('.pin')];

// ---------- view ----------
// While a finger or an animation moves the map, phones slide the finished picture and redraw it once it rests.
const over = $('over'); over.innerHTML = `<g id="moving"><g id="flow">${BB.lite ? '' : BB.ways.flow()}</g><g id="trace"></g></g>`;
let base = null, rest = 0, lastK = 0;
const look = () => ({ roads: $('showroads').checked, warps: $('showwarps').checked });
const board = BB.lite ? BB.board({ stage, before: svg, art: still, look, moved: () => board.paint(view), roads: G.edges.filter(e => e.kind !== 'warp' && !e.rite && (e.inside || e.oneway)).map(e => { const a = G.nodes[e.from], b = G.nodes[e.to], [color, dash] = ROAD[e.kind] || ROAD.path; return { d: e.d, inside: e.inside, color, dash: dash.split(' ').filter(Boolean).map(Number), m: String(e.m).split(',').map(Number), arrow: e.oneway && { a: Math.atan2(b.y - a.y, b.x - a.x) } }; }) }) : null;
// If a browser cannot turn the drawing into a picture, the live drawing comes back.
if (board) board.fail = () => { svg.classList.remove('lite'); $('ground').innerHTML = still(true); };
// On phones the live layer is a little larger than the screen, so pins do not pop in at the edges while it slides.
let edge = [0, 0]; const sizeUp = () => { if (!board) return; edge = [stage.clientWidth * .25 | 0, stage.clientHeight * .25 | 0]; svg.style.cssText += `;width:${stage.clientWidth + 2 * edge[0]}px;height:${stage.clientHeight + 2 * edge[1]}px;margin:-${edge[1]}px 0 0 -${edge[0]}px`; }; sizeUp();
// The chosen boss stands over its pin. It is a page element of its own, so it stays smooth while the map moves.
const ghost = $('boss'), ghostImg = ghost.querySelector('img'); let shown = null, called = null, summon = 0;
const tall = () => Math.min(small() ? 170 : 250, stage.clientHeight * .3);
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
  $('moving').setAttribute('transform', `translate(${view.x} ${view.y}) scale(${k})`); placeBoss(); board?.paint(view);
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
function pinsNow() { const { x, y, k } = view, s = pinScale(k), out = [], tiny = k < .2; for (const p of pins) { if (p.style.display === 'none' || k < .62 && p.classList.contains('minor') || tiny && /^(lamp|npc)$/.test(p.dataset.k)) continue; out.push({ id: p.dataset.id, x: x + p.dataset.x * k, y: y + p.dataset.y * k, r: pinR(p) * s }); } return out; }
// Names keep a readable size at every zoom. They move aside for each other, the pins and the boss, or wait until there is room.
const ruler = document.createElement('canvas').getContext('2d'), texts = [...document.querySelectorAll('.zlabel,.sign,.mark')].map(el => ({ el, kind: el.classList[0], z: zone[el.dataset.z], x: +el.dataset.x, y: +el.dataset.y, text: el.textContent, was: '' }));
const measure = () => { for (const t of texts) { ruler.font = t.kind === 'zlabel' ? "20px 'IM Fell English',Georgia,serif" : "italic 20px 'Alegreya Sans',sans-serif"; t.wide = ruler.measureText(t.text).width / 20; } }; measure();
let naming = 0; const namesSoon = () => { naming ||= requestAnimationFrame(() => { naming = 0; sortNames(); }); };
document.fonts?.ready.then(() => { measure(); namesSoon(); });
function sortNames() {
  const { x, y, k } = view, w = stage.clientWidth, h = stage.clientHeight, slim = small();
  const bar = [$('guide'), $('router')].find(b => !b.hidden), box = [4, bar ? bar.offsetTop + bar.offsetHeight + 4 : 4, w - 4, h - sheetH() - 4], show = [], here = byId[sel]?.zone || location.hash.slice(1);
  for (const t of texts) {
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
const settled = () => { taps.cancel(); unask(); if (landing) plain(); };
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
which.onclick = e => { const b = e.target.closest('button'); if (b) { unask(); go(b.dataset.go); } };
const choose = (near, p) => near.length > 1 ? ask(near.map(q => q.id), p) : go(near[0].id);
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
  if (pts.size === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); swipe.add(...p, e.timeStamp); if (moved > 5) { taps.cancel(); view.x += p[0] - o[0]; view.y += p[1] - o[1]; svg.classList.add('drag'); $('tip').hidden = true; paint(); } }
  else if (pts.size === 2) { const [a, b] = [...pts.values()], g = spread(); zoomAt(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = g; swipe.start(); }
});
svg.addEventListener('pointerup', e => {
  if (!pts.delete(e.pointerId)) return; svg.classList.remove('drag');
  if (pts.size) return; if (moved > 5) { const v = swipe.speed(e.timeStamp); if (v) glide(v); return; }
  const p = local(e), pin = downOn.closest('.pin'), z = downOn.closest('.zone'), ed = downOn.closest('.road,.sign,.seal'), nd = downOn.closest('.node');
  const near = BB.near(pinsNow(), p, e.pointerType !== 'mouse'), exact = nd || ed && !ed.matches('.road');
  if (near.length && (pin || !exact || near[0].d <= near[0].r)) { taps.cancel(); choose(near, p); }
  else if (pin || nd || ed) { taps.cancel(); if (pin) go(pin.dataset.id); else if (nd) showNode(G.nodes[nd.dataset.node]); else showEdge(G.edges[ed.dataset.edge]); }
  else taps.tap(p, e.timeStamp, () => { if (called) leaveBoss(); else if (z) go(z.dataset.zone); }, () => zoomTo(2, ...p));
});
svg.addEventListener('pointercancel', e => { pts.delete(e.pointerId); svg.classList.remove('drag'); });
svg.addEventListener('pointerleave', () => $('tip').hidden = true);
svg.addEventListener('wheel', e => { e.preventDefault(); unask(); taps.cancel(); cancelAnimationFrame(anim); zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...local(e)); }, { passive: false });
function hover(e, p) {
  const pin = e.target.closest('.pin'), ed = e.target.closest('.road,.seal'), nd = e.target.closest('.node'), t = $('tip'), g = ed && G.edges[ed.dataset.edge]; t.hidden = !(pin || ed || nd); if (t.hidden) return;
  const d = pin ? byId[pin.dataset.id] : nd ? { name: G.nodes[nd.dataset.node].name, short: 'Click for ways on from here' } : { name: wayName(g), short: `${G.nodes[g.from].name} to ${G.nodes[g.to].name}` }; t.innerHTML = `${esc(d.name)}<small>${esc(d.short)}</small>`;
  t.style.left = Math.max(4, Math.min(p[0] + 16, stage.clientWidth - 270)) + 'px'; t.style.top = Math.min(p[1] + 16, stage.clientHeight - 90) + 'px';
}
svg.addEventListener('keydown', e => {
  const pin = e.target.closest('.pin'), m = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
  if (pin && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(pin.dataset.id); }
  else if (m) { e.preventDefault(); view.x += m[0]; view.y += m[1]; paint(); }
  else if (e.key === '+' || e.key === '=') zoomAt(1.3); else if (e.key === '-') zoomAt(1 / 1.3);
});
$('zin').onclick = () => in3d() ? V3.zoom(1.4) : zoomAt(1.4); $('zout').onclick = () => in3d() ? V3.zoom(1 / 1.4) : zoomAt(1 / 1.4); $('zfit').onclick = fit;

// ---------- details ----------
const sec = (t, b) => b ? `<h3>${t}</h3>${b}` : '', para = t => t ? String(t).split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('') : '';
const list = (a, tag = 'ul') => a?.length ? `<${tag}>${a.map(s => `<li>${esc(s)}</li>`).join('')}</${tag}>` : '';
const facts = o => { const r = Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)); return r.length ? `<dl>${r.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : typeof v === 'number' ? v.toLocaleString('en') : v)}</dd>`).join('')}</dl>` : ''; };
const btns = a => a.length ? `<div class="links">${a.map(e => `<button data-go="${esc(e.id)}"${e.type === 'boss' && found.has(e.id) ? ' class="done"' : ''}>${esc(e.name)}</button>`).join('')}</div>` : '';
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
function showEntry(e) {
  const k = BB.kindOf(e), z = zone[e.zone], tick = `<label class="check tick"><input type="checkbox" id="tick" ${found.has(e.id) ? 'checked' : ''}> ${{ boss: 'Defeated', npc: 'Met', lamp: 'Lit', item: 'Collected' }[e.type]}</label>`;
  let b = `<p style="margin-top:14px">${esc(e.short)}</p>`;
  if (e.type === 'boss') b = picture(BB.plate(e, z.pal), e.name, e.id) + b;
  if (e.type === 'boss') b += facts({ Status: e.optional ? 'Optional' : 'Required', Health: e.hp, 'Blood echoes': e.echoes, 'Weak to': e.weak, Drops: e.drops }) + sec('Lore', para(e.lore)) + sec('Encounter', para(e.encounter)) + sec('Phases', (e.phases || []).map(p => `<p><b>${esc(p.name)}.</b> ${esc(p.text)}</p>`).join('')) + sec('How to win', list(e.tips)) + sec('What it says', speech(e));
  else if (e.type === 'npc') b += facts({ Role: e.role }) + sec('Lore', para(e.lore)) + sec('Where to meet', para(e.encounter)) + sec('Quest steps', list(e.quest, 'ol')) + sec('Rewards', list(e.rewards)) + sec('How it ends', para(e.outcome)) + sec('What they say', speech(e));
  else if (e.type === 'item') b += (e.missable ? '<p class="warn">Can be missed.</p>' : '') + sec('What it does', para(e.effect)) + sec('Description', para(e.desc)) + sec('Where to find it', para(e.where)) + sec('Stats', facts(e.stats || {}));
  else b += para(e.desc);
  b += sec('Related', btns((e.related || []).map(i => byId[i]).filter(Boolean))) + `<div class="links" style="margin-top:18px"><button data-to="${esc(G.near(e.zone, ...at(e)).key)}">Route to here</button></div>` + sec('Zone', btns([z]));
  panel.innerHTML = top(icon(k), e.name, `${esc(e.type === 'item' ? e.cat[0].toUpperCase() + e.cat.slice(1) : { boss: 'Boss', npc: 'Character', lamp: 'Lamp' }[e.type])}, ${esc(z.name)}`, z.pal[1], tick) + b;
  if (e.type === 'boss') bossPicture(e.id);
  $('tick').onchange = ev => { ev.target.checked ? found.add(e.id) : found.delete(e.id); save('atlas-found', [...found]); apply(); if (e.type === 'boss') slay(e, ev.target.checked); };
  if (e.type === 'boss') $('pic').classList.toggle('dead', found.has(e.id));
}
function showZone(z) {
  const here = items.filter(e => e.zone === z.id), of = t => here.filter(e => e.type === t);
  panel.innerHTML = top('', z.name, esc(z.stage), z.pal[1]) + `<figure id="place"><img alt="${esc(z.name)}" decoding="sync" hidden></figure>` + `<p style="margin-top:14px">${esc(z.blurb)}</p>` + sec('Lore', para(z.lore)) + sec('Bosses', btns(of('boss'))) + sec('Characters', btns(of('npc'))) + sec('Lamps', btns(of('lamp'))) + sec('Enemies', list(z.enemies)) + sec('Ways in and out', ways(G.edges.filter(g => !g.inside && (G.nodes[g.from].zone === z || G.nodes[g.to].zone === z)), z)) + sec('Shortcuts and hidden ways', ways(G.edges.filter(g => g.inside && g.kind !== 'path' && G.nodes[g.from].zone === z))) + sec('Items', btns(of('item')));
  placePicture(z);
}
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
  settled();
  const near = items.filter(e => e.zone === n.zone.id && G.near(e.zone, ...at(e)) === n); panel.classList.remove('home');
  panel.innerHTML = top('', n.name, esc(n.zone.name), n.zone.pal[1]) + `<div class="links" style="margin-top:14px"><button data-from="${esc(n.key)}">Route from here</button><button data-to="${esc(n.key)}">Route to here</button></div>` + sec('Ways on', ways(G.edges.filter(g => g.from === n.key || g.to === n.key))) + sec('Around here', btns(near)) + sec('Zone', btns([n.zone]));
  panel.scrollTop = 0; fly(n.x, n.y, Math.max(view.k, 1.25));
}
function home() {
  dropSheet();
  panel.classList.add('home');
  panel.innerHTML = `<div class="top"><h2>Choose a pin</h2><small>Lore, encounters and locations open here.</small></div><p style="margin-top:14px">Drag to move and scroll to zoom. Item pins appear as you get closer, and clicking open ground describes the zone. This guide contains full story spoilers.</p>` + sec('Main road through the night', btns(['cleric-beast', 'father-gascoigne', 'vicar-amelia', 'shadow-of-yharnam', 'rom', 'one-reborn', 'micolash', 'mergos-wet-nurse', 'gehrman'].map(s => items.find(e => e.type === 'boss' && e.id.includes(s))).filter(Boolean))) + sec('Reading the paths', `<ul class="key">${Object.entries(ROAD).map(([k, [c, d]]) => `<li><svg viewBox="0 0 60 10"><path d="M3 5h54" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${d}"/></svg>${LABEL[k]}</li>`).join('')}</ul><p>Arrows mark one-way routes. Click any line or junction for details.</p>`) + sec('Ways between zones', `<p>Bridges, roads, stairs, caves, lifts and dream doors are drawn as what they are. Moving lights are teleports, and each kind has its own seal.</p><ul class="key">${Object.entries(BB.ways.PORTAL).map(([k, [c, d]]) => `<li><svg class="sealkey" viewBox="-16 -16 32 32"><circle r="14" fill="#120f16" stroke="${c}" stroke-width="2"/><path transform="scale(.8) translate(-12 -12)" d="${d}" fill="${c}" fill-rule="evenodd"/></svg>${BB.ways.NAME[k]}</li>`).join('')}</ul>`);
}
const go = id => { if (location.hash.slice(1) === id) route(); else location.hash = id; };
const bossZoom = () => Math.max(view.k, small() ? 1.6 : 2);
const aimBoss = e => { const k = bossZoom(), [x, y] = at(e); fly(x, in3d() ? y : y - tall() * .45 / k, k, 1000, tall()); };
function route() {
  settled();
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
  const e = byId[id], z = zone[id]; sel = e ? id : null; panel.classList.remove('home');
  if (e) showEntry(e); else if (z) showZone(z); else home(); callBoss(e);
  panel.scrollTop = 0; $('side').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); apply();
  if (e?.type === 'boss') aimBoss(e);
  else if (e) fly(...at(e), Math.max(view.k, 1.25)); else if (z) flyZone(z); else if (whole) pullBack();
  whole = false;
}
panel.addEventListener('click', e => { const b = e.target.closest('[data-go]'), d = e.target.closest('button')?.dataset || {}; if (b) go(b.dataset.go); else if (d.edge) showEdge(G.edges[d.edge]); else if (d.node) showNode(G.nodes[d.node]); else if (d.from) openRouter(d.from); else if (d.to) openRouter(null, d.to); else if (d.step) step(+d.step); else if (e.target.closest('#close')) go(''); else if (e.target.closest('#grow')) settle(!panel.classList.contains('tall')); });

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
  landing = setTimeout(() => { landing = 0; if (gone) return go(''); const at = panel.scrollTop; panel.classList.toggle('tall', up); plain(); panel.scrollTop = at; $('grow')?.setAttribute('aria-expanded', up); }, 290);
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
  for (const p of pins) { const i = p.dataset.id, s = i === sel; p.classList.toggle('sel', s); p.classList.toggle('minor', !s && byId[i].type === 'item'); p.classList.toggle('found', found.has(i)); p.style.display = !s && (off.has(p.dataset.k) || $('hidefound').checked && found.has(i)) ? 'none' : ''; }
  $('filters').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !off.has(b.dataset.k)));
  const n = t => items.filter(e => e.type === t), d = t => n(t).filter(e => found.has(e.id)).length;
  $('progress').textContent = `${d('boss')} of ${n('boss').length} bosses defeated, ${d('item')} of ${n('item').length} items collected`; namesSoon(); V3?.sync();
}
$('filters').innerHTML = Object.entries(BB.kinds).map(([k, v]) => `<button data-k="${k}">${icon(k)}<span>${v[0]}</span><span>${items.filter(e => BB.kindOf(e) === k).length}</span></button>`).join('');
$('filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; off.has(k) ? off.delete(k) : off.add(k); save('atlas-off', [...off]); apply(); };
$('hidefound').checked = load('atlas-hide', false); $('hidefound').onchange = e => { save('atlas-hide', e.target.checked); apply(); };
$('zones').innerHTML = [['dream', 'The Dream'], ['waking', 'Waking world'], ['nightmare', 'Nightmares'], ['dlc', 'The Old Hunters'], ['depths', 'Below']].map(([r, t]) => `<h3>${t}</h3>` + BB.zones.filter(z => z.realm === r).map(z => `<button data-z="${z.id}"><i style="background:linear-gradient(135deg,${z.pal[2]},${z.pal[1]} 45%,${z.pal[0]})"></i>${esc(z.name)}</button>`).join('')).join('');
$('zones').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.z); };
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('side').classList.toggle('open'));
const pool = [...BB.zones.map(z => ({ id: z.id, name: z.name, sub: 'Zone', text: (z.blurb + Object.keys(z.landmarks)).toLowerCase() })), ...items.map(e => ({ id: e.id, name: e.name, sub: `${BB.kinds[BB.kindOf(e)][0]}, ${zone[e.zone].name}`, text: [e.short, e.effect, e.where, e.drops, e.rewards].join(' ').toLowerCase() }))];
let hi = 0;
function search() {
  const q = $('q').value.trim().toLowerCase(), box = $('hits'); hi = 0; box.hidden = !q; if (!q) return;
  const res = pool.map(p => { const n = p.name.toLowerCase(), i = n.indexOf(q); return [i === 0 ? 0 : i > 0 ? 1 : p.text.includes(q) ? 2 : 9, p]; }).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 24);
  box.innerHTML = res.length ? res.map(([, p], i) => `<button role="option" class="${i ? '' : 'on'}" data-id="${esc(p.id)}">${esc(p.name)}<small>${esc(p.sub)}</small></button>`).join('') : '<p>Nothing matches. Try a shorter word.</p>';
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
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || document.activeElement === $('q')) return; if (!which.hidden) unask(); else if (location.hash.length > 1) go(''); });
// ---------- journey and route finder ----------
const J = (BB.journey || []).filter(s => G.nodes[G.key(s.zone, s.landmark)]); let ji = Math.min(load('atlas-step', 0), Math.max(0, J.length - 1)), playing = 0, walk = 0;
const trace = $('trace'), LANTERN = '<g id="lantern"><circle r="26" fill="#ffd27a" opacity=".25"/><circle r="11" fill="#1a120a" stroke="#ffd27a" stroke-width="3"/><path d="M0-6q5 5 0 11q-5-6 0-11z" fill="#ffd27a"/></g>';
const hop = (a, b) => ({ fwd: true, warp: true, e: { a, b, d: `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 160} ${b.x} ${b.y}` } });
function drawTrace(legs) { trace.innerHTML = legs.map(l => `<path d="${l.fwd ? l.e.d : l.e.rd}" class="leg ${l.warp || l.e.kind === 'warp' ? 'hop' : ''}"/>`).join('') + LANTERN; }
function lantern(x, y) { $('lantern')?.setAttribute('transform', `translate(${x} ${y}) scale(${Math.min(2.4, .9 / view.k ** .7)})`); }
// Moves the lantern along a route, the camera with it, then calls done.
function travel(legs, end, k, done) {
  cancelAnimationFrame(walk); cancelAnimationFrame(anim); drawTrace(legs); if (in3d()) return V3.travel(legs, end, done);
  const ps = [...trace.querySelectorAll('.leg')], len = ps.map(p => p.getTotalLength()), sum = len.reduce((a, b) => a + b, 0), from = { ...view }, t0 = performance.now(), ms = Math.min(5200, 700 + sum * 3.2);
  const cw = stage.clientWidth / 2, sheet = sheetH(), ch = (stage.clientHeight - sheet) / 2 + 40, fx = (cw - from.x) / from.k, fy = (ch - from.y) / from.k;
  const place = p => { let d = p * sum, i = 0; while (i < ps.length - 1 && d > len[i]) d -= len[i++]; const q = ps.length ? ps[i].getPointAtLength(d) : end; const b = Math.min(1, p * 4), cx = fx + (q.x - fx) * b, cy = fy + (q.y - fy) * b; view.k = from.k + (k - from.k) * b; view.x = cw - cx * view.k; view.y = ch - cy * view.k; paint(); lantern(q.x, q.y); };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { place(1); return done?.(); }
  const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); place(p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); if (p < 1) walk = requestAnimationFrame(tick); else done?.(); }; walk = requestAnimationFrame(tick);
}
const stop = () => { clearTimeout(playing); playing = 0; $('gplay').textContent = 'Play'; };
const nextOf = (i, d) => { do i += d; while (J[i] && $('gopt').checked && J[i].optional); return J[i] ? i : -1; };
function step(i, auto) {
  if (!J[i]) return; settled(); if (!auto) stop(); callBoss(null);
  const s = J[i], n = G.nodes[G.key(s.zone, s.landmark)], was = J[ji], legs = i === ji || !was ? [] : G.find(G.key(was.zone, was.landmark), n.key);
  ji = i; save('atlas-step', i); panel.classList.remove('home');
  $('gtitle').textContent = `${s.phase}, step ${i + 1} of ${J.length}: ${s.title}`; $('gbar').firstChild.style.width = (i + 1) / J.length * 100 + '%';
  $('gprev').disabled = nextOf(i, -1) < 0; $('gnext').disabled = nextOf(i, 1) < 0;
  const up = J.map((q, m) => [q, m]).filter(([, m]) => m > i).slice(0, 6);
  panel.innerHTML = top('', s.title, `${esc(s.phase)}, ${esc(n.name)}, ${esc(n.zone.name)}${s.optional ? ' (optional)' : ''}`, n.zone.pal[1]) + `<div style="margin-top:14px">${para(s.text)}</div>` + (s.missable ? `<p class="warn"><b>Before you go on:</b> ${esc(s.missable)}</p>` : '') + sec('How you get here', legs ? legs.map(l => wayBtn(l.e)).join('') : `<p>Return to the Hunter's Dream from any lamp, then warp to the lamp nearest ${esc(n.name)}.</p>`) + sec('At this step', btns((s.entries || []).map(x => byId[x]).filter(Boolean))) + sec('Coming up', `<div class="links">${up.map(([q, m]) => `<button data-step="${m}">${esc(q.title)}</button>`).join('')}</div>`);
  panel.scrollTop = 0;
  travel(legs || [hop(G.nodes[G.key(was.zone, was.landmark)], n)], n, 1.25, () => { if (auto && playing) { const m = nextOf(i, 1); if (m < 0) stop(); else playing = setTimeout(() => step(m, true), 6500); } });
}
function mode(m) {
  settled();
  stop(); cancelAnimationFrame(walk); trace.innerHTML = ''; V3?.wipe(); $('guide').hidden = m !== 'j'; $('router').hidden = m !== 'r';
  $('bjourney').setAttribute('aria-pressed', m === 'j'); $('broute').setAttribute('aria-pressed', m === 'r'); namesSoon();
}
$('bjourney').onclick = () => { if (!$('guide').hidden) return mode(''); mode('j'); step(ji); };
$('gclose').onclick = () => mode(''); $('gprev').onclick = () => step(nextOf(ji, -1)); $('gnext').onclick = () => step(nextOf(ji, 1));
$('gopt').onchange = () => { $('gprev').disabled = nextOf(ji, -1) < 0; $('gnext').disabled = nextOf(ji, 1) < 0; };
$('gplay').onclick = () => { if (playing) return stop(); $('gplay').textContent = 'Pause'; playing = 1; const m = nextOf(ji, 1); step(m < 0 ? 0 : m, true); };
const opts = BB.zones.map(z => `<optgroup label="${esc(z.name)}">${Object.keys(z.landmarks).map(l => `<option value="${esc(G.key(z.id, l))}">${esc(l)}</option>`).join('')}</optgroup>`).join('');
$('rfrom').innerHTML = $('rto').innerHTML = opts; $('rfrom').value = G.key('central-yharnam', 'Central Yharnam lamp'); $('rto').value = G.key('byrgenwerth', 'Moonside Lake');
function openRouter(a, b) { mode('r'); if (a) $('rfrom').value = a; if (b) $('rto').value = b; plan(); }
function plan() {
  settled();
  const a = G.nodes[$('rfrom').value], b = G.nodes[$('rto').value], legs = G.find(a.key, b.key); callBoss(null); panel.classList.remove('home');
  const needs = [...new Set((legs || []).map(l => l.e.needs).filter(Boolean))];
  panel.innerHTML = top('', `To ${b.name}`, `From ${esc(a.name)}, ${esc(a.zone.name)}`, b.zone.pal[1]) + (legs === null ? '<p style="margin-top:14px">There is no way on foot in this direction. Return to the Dream and warp to a lamp.</p>' : !legs.length ? '<p style="margin-top:14px">You are already there.</p>' : sec('You will need', list(needs)) + sec('Directions', `<ol>${legs.map(l => { const n = G.nodes[l.to]; return `<li><b>${esc(n.name)}</b>${l.e.inside ? '' : `, ${esc(n.zone.name)}`} <small>${LABEL[l.e.kind]}. ${esc(l.e.note)}</small></li>`; }).join('')}</ol>`));
  panel.scrollTop = 0; if (legs) travel(legs, b, legs.length > 6 ? .8 : 1.1);
}
$('broute').onclick = () => $('router').hidden ? openRouter() : mode(''); $('rclose').onclick = () => mode(''); $('rfrom').onchange = $('rto').onchange = plan; $('router').onsubmit = e => e.preventDefault();
$('rswap').onclick = () => { const v = $('rfrom').value; $('rfrom').value = $('rto').value; $('rto').value = v; plan(); };
$('showroads').checked = load('atlas-roads', true); const roads = () => { for (const m of [svg, over]) { m.classList.toggle('noroads', !$('showroads').checked); m.classList.toggle('nowarps', !$('showwarps').checked); } namesSoon(); V3?.sync(); }; $('showwarps').checked = load('atlas-warps', true); $('showwarps').onchange = e => { save('atlas-warps', e.target.checked); roads(); board?.paint(view); }; $('showroads').onchange = e => { save('atlas-roads', e.target.checked); roads(); board?.load(); }; roads(); board?.load();
svg.addEventListener('pointerdown', () => { cancelAnimationFrame(walk); if (playing) stop(); }); svg.addEventListener('wheel', () => cancelAnimationFrame(walk), { passive: true });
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
  if (busy) return; taps.cancel(); busy = true; stop(); cancelAnimationFrame(anim); cancelAnimationFrame(walk);
  if (in3d()) { $('layers').hidden = true; $('b3d').setAttribute('aria-pressed', false); return V3.leave(v => { view = v; fade2d(1); ghost.style.visibility = ''; paint(); busy = false; }); }
  if (!V3) { $('raise').hidden = false; await new Promise(r => setTimeout(r, 60)); try { if (!window.THREE) await script('vendor/three.min.js'); if (!BB.ways3d) await script('js/ways3d.js'); if (!BB.make3d) await script('js/world3d.js'); await document.fonts?.ready; V3 = BB.make3d(stage, { open: (id, node) => node ? showNode(G.nodes[node]) : go(id), touch: () => { if (playing) stop(); }, fade: fade2d, land, away: zid => { if (called) leaveBoss(); else if (zid) go(zid); }, choose, unask, state: i => { const p = seen(i); return { off: p.style.display === 'none', found: found.has(i) }; }, sel: () => sel, stand: (x, y, near, seen) => { if (!shown || !in3d()) return; ghost.style.visibility = seen ? '' : 'hidden'; standBoss(x, y, near); }, inset: sheetH, warps: () => $('showwarps').checked, roads: () => $('showroads').checked, lost: () => { V3 = null; busy = false; $('gl')?.remove(); fade2d(1); ghost.style.visibility = ''; $('layers').hidden = true; $('b3d').setAttribute('aria-pressed', false); fit(); $('raise').textContent = 'This device ran out of graphics memory, so the map went back to 2D.'; $('raise').hidden = false; setTimeout(() => $('raise').hidden = true, 5000); }, tip: (t, p) => { const b = $('tip'); b.hidden = !t; if (!t) return; b.innerHTML = `${esc(t[0])}<small>${esc(t[1])}</small>`; b.style.left = Math.max(4, Math.min(p[0] + 16, stage.clientWidth - 270)) + 'px'; b.style.top = Math.min(p[1] + 16, stage.clientHeight - 90) + 'px'; } }); } catch (x) { console.error(x); $('raise').textContent = 'The 3D view could not start. It needs WebGL, which this browser may have turned off.'; setTimeout(() => $('raise').hidden = true, 6000); V3 = null; document.getElementById('gl')?.remove(); busy = false; return; } $('raise').hidden = true; }
  $('b3d').setAttribute('aria-pressed', true); $('layers').hidden = false; press(0); V3.layer(null); const first = called; V3.enter(view, first && [...at(first), bossZoom(), tall()], () => { busy = false; if (called && called !== first) aimBoss(called); });
};
let size = 0; const ro = new ResizeObserver(() => { const s = stage.clientWidth; if (!size) { size = s; return; } sizeUp(); if (s === size) { if (board) { base = null; paint(); } return; } if (s !== size) { const was = size; size = s; base = null; unask(); const z = zone[location.hash.slice(1)];
  // Turning a phone keeps what is chosen in the middle.
  if (in3d()) return; if (sel || z) { view.x += (s - was) / 2; paint(); if (called) aimBoss(called); else if (sel) fly(...at(byId[sel]), view.k); else flyZone(z); } else fit(); } }); ro.observe(stage);
fit(); if (small() && !location.hash.slice(1)) { const k = Math.max(view.k, .3); view = { k, x: stage.clientWidth / 2 - 900 * k, y: stage.clientHeight / 2 - 930 * k }; paint(); }
route(); addEventListener('hashchange', route); warm();
// Start loading as soon as a boss is pressed or pointed at, in case it is not ready yet.
for (const t of ['pointerover', 'pointerdown']) document.addEventListener(t, e => { const b = e.target.closest?.('.pin,.zone,[data-go],[data-z]'), i = b && (b.dataset.id || b.dataset.go || b.dataset.zone || b.dataset.z); if (byId[i]?.type === 'boss') shot(i); else if (zone[i]) placeShot(i); }, { passive: true });
}
