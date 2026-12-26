// Original bird's-eye cartography. Land follows the rooms and streets; roofs, trees and rocks are packed around them.
{
const rng = s => { let a = [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const f = n => n.toFixed(1), near = (S, x, y) => { let d = 1e9, a = 0; for (const p of S) { const u = x - p[0], v = y - p[1], q = Math.sqrt(u * u + v * v) - p[2]; if (q < d) { d = q; a = p[3]; } } return [d, a]; };
const field = {};
function shape(z) {
  if (field[z.id]) return field[z.id];
  const [x, y, w, h] = z.box, solid = BB.plans.solids(z), pins = BB.entries.filter(e => e.zone === z.id).map(e => [x + e.x / 100 * w, y + e.y / 100 * h, 0, 0]);
  const r = rng(z.id), p1 = r() * 9, p2 = r() * 9, land = (px, py, d = near(solid, px, py)[0]) => {
    const n = Math.sin(px / 31 + p1) * 7 + Math.sin(py / 27 + p2) * 7 + Math.sin((px + py) / 13) * 3;
    return Math.max(Math.min(d - 48, near(pins, px, py)[0] - 30) + n, Math.max(x - 14 - px, px - x - w - 14, y - 14 - py, py - y - h - 14) + n * .5);
  };
  return field[z.id] = { solid, land };
}
// Marching squares around the land field, chained into closed loops.
const traced = {};
function loops(z) {
  if (traced[z.id]) return traced[z.id];
  const [x, y, w, h] = z.box, { land } = shape(z), s = 11, nx = Math.ceil((w + 80) / s), ny = Math.ceil((h + 80) / s), X = x - 40, Y = y - 40, g = [];
  for (let j = 0; j <= ny; j++) { g.push([]); for (let i = 0; i <= nx; i++) g[j].push(land(X + i * s, Y + j * s)); }
  const next = new Map(), pt = {}, H = (i, j) => { const a = g[j][i], b = g[j][i + 1], k = 'h' + i + ',' + j; pt[k] = [X + (i + a / (a - b)) * s, Y + j * s]; return k; }, V = (i, j) => { const a = g[j][i], b = g[j + 1][i], k = 'v' + i + ',' + j; pt[k] = [X + i * s, Y + (j + a / (a - b)) * s]; return k; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = (g[j][i] < 0) * 8 + (g[j][i + 1] < 0) * 4 + (g[j + 1][i + 1] < 0) * 2 + (g[j + 1][i] < 0) * 1; if (!c || c === 15) continue;
    const T = () => H(i, j), B = () => H(i, j + 1), L = () => V(i, j), R = () => V(i + 1, j);
    ({ 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 5: [[L, T], [R, B]], 6: [[B, T]], 7: [[L, T]], 8: [[T, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]] })[c].forEach(([a, b]) => next.set(a(), b()));
  }
  const loops = []; while (next.size) { const s0 = next.keys().next().value, p = []; let k = s0; while (next.has(k)) { p.push(pt[k]); const n = next.get(k); next.delete(k); k = n; } if (p.length > 12) loops.push(p); }
  return traced[z.id] = loops;
}
function outline(z) {
  return loops(z).map(p => p.map((q, i) => { const b = p[(i + 1) % p.length], m = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; return i ? `Q${q.map(f)} ${m.map(f)}` : `M${m.map(f)}`; }).join('') + 'Z').join('');
}
// Local shape -> world path, rotated by t.
const P = (cx, cy, t, pts) => { const c = Math.cos(t), s = Math.sin(t); return 'M' + pts.map(([a, b]) => f(cx + a * c - b * s) + ' ' + f(cy + a * s + b * c)).join('L') + 'z'; };
const L = (cx, cy, t, a, b, c2, d) => { const c = Math.cos(t), s = Math.sin(t); return `M${f(cx + a * c - b * s)} ${f(cy + a * s + b * c)}L${f(cx + c2 * c - d * s)} ${f(cy + c2 * s + d * c)}`; };
const lump = (x, y, r, R, n = 8, j = .3) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (1 - j / 2 + R() * j); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }); return p.map((q, i) => { const b = p[(i + 1) % n], m = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; return i ? `Q${q.map(f)} ${m.map(f)}` : `M${m.map(f)}`; }).join('') + `Q${p[0].map(f)} ${f((p[0][0] + p[1][0]) / 2)} ${f((p[0][1] + p[1][1]) / 2)}z`; };
// Each maker adds to layers: 0 shadow, 1 dark face, 2 mid face, 3 light face, 4 ink line, 5 glow.
const roof = (o, x, y, r, t, R) => {
  const a = r * (.85 + R() * .25), b = r * (.5 + R() * .2), v = R(); o[0] += P(x + 4, y + 6, t, [[-a, -b], [a, -b], [a, b], [-a, b]]);
  const lit = Math.cos(t) >= 0 ? [3, 1] : [1, 3];
  if (v < .55) { o[lit[0]] += P(x, y, t, [[-a, -b], [a, -b], [a, 0], [-a, 0]]); o[lit[1]] += P(x, y, t, [[-a, 0], [a, 0], [a, b], [-a, b]]); o[4] += L(x, y, t, -a, 0, a, 0); for (let i = 1; i < 5; i++) o[4] += L(x, y, t, -a + i * a * .4, -b, -a + i * a * .4, b); }
  else { const q = a - b; o[lit[0]] += P(x, y, t, [[-a, -b], [a, -b], [q, 0], [-q, 0]]); o[lit[1]] += P(x, y, t, [[-a, b], [a, b], [q, 0], [-q, 0]]); o[2] += P(x, y, t, [[-a, -b], [-q, 0], [-a, b]]) + P(x, y, t, [[a, -b], [q, 0], [a, b]]); o[4] += L(x, y, t, -q, 0, q, 0); }
  if (R() < .5) { o[1] += P(x, y, t, [[a * .4, -b * .7], [a * .4 + 4, -b * .7], [a * .4 + 4, -b * .7 + 4], [a * .4, -b * .7 + 4]]); }
  if (R() < .16) o[5] += P(x, y, t, [[-a * .5, b * .3], [-a * .5 + 3, b * .3], [-a * .5 + 3, b * .3 + 4], [-a * .5, b * .3 + 4]]);
};
const pinnacle = (o, x, y, r, t) => { const a = r * .55; o[0] += P(x + 6, y + 9, t, [[-a, -a], [a, -a], [a, a], [-a, a]]); o[3] += P(x, y, t, [[-a, -a], [a, -a], [0, 0]]); o[2] += P(x, y, t, [[a, -a], [a, a], [0, 0]]) + P(x, y, t, [[-a, -a], [-a, a], [0, 0]]); o[1] += P(x, y, t, [[a, a], [-a, a], [0, 0]]); };
const canopy = (o, x, y, r, t, R) => { o[0] += lump(x + 4, y + 6, r, R); o[1] += lump(x, y, r, R, 9, .35); o[2] += lump(x - r * .14, y - r * .16, r * .72, R, 8, .4); o[3] += lump(x - r * .28, y - r * .3, r * .34, R, 7, .4); };
const slab = (o, x, y, r, t, R) => { const q = t + (R() - .5) * .5; o[0] += P(x + 2, y + 3, q, [[-3, -5], [3, -5], [3, 5], [-3, 5]]); o[3] += P(x, y, q, [[-3, -5], [3, -5], [3, 5], [-3, 5]]); o[4] += L(x, y, q, 0, -3, 0, 3); };
const crag = (o, x, y, r, t, R) => { const n = 7, p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (.7 + R() * .4); return [Math.cos(a) * q, Math.sin(a) * q]; }), c = [-r * .15, -r * .2]; o[0] += P(x + 5, y + 8, 0, p); p.forEach((a, i) => { const b = p[(i + 1) % n], m = (a[0] + b[0] + (a[1] + b[1]) * 1.4) / r; o[m < -1 ? 3 : m < .8 ? 2 : 1] += P(x, y, 0, [a, b, c]); }); };
const wreck = (o, x, y, r, t, R) => { const a = r * .9, b = r * .62; o[1] += P(x, y, t, [[-a, -b], [a, -b], [a, b], [-a, b]]); const seg = (p, q, u, v) => { if (R() < .75) { const s = 3; o[3] += P(x, y, t, u === p ? [[p, q], [p + s, q], [p + s, v], [p, v]] : [[p, q], [u, q], [u, q + s], [p, q + s]]); } }; seg(-a, -b, a * (R() * .8), -b); seg(-a, b - 3, a, b - 3); seg(-a, -b, -a, b); seg(a - 3, -b * R(), a - 3, b); if (R() < .3) o[5] += lump(x, y, 4, R, 6, .6); };
const wall = (o, x, y, r) => { const t = Math.round(Math.sin(x * 9 + y) * 2) * Math.PI / 2; o[0] += P(x + 3, y + 4, t, [[-r, -3], [r, -3], [r, 3], [-r, 3]]); o[2] += P(x, y, t, [[-r, -3], [r, -3], [r, 3], [-r, 3]]) + P(x, y, t, [[r - 6, 0], [r, 0], [r, r], [r - 6, r]]); };
const flower = (o, x, y, r, t, R) => { for (let i = 0; i < 6; i++) o[i % 3 ? 3 : 5] += lump(x + (R() - .5) * 22, y + (R() - .5) * 22, 1.8, R, 5, .5); };
const reed = (o, x, y, r, t, R) => { o[4] += `M${f(x - r)} ${f(y)}q${f(r / 2)}-5 ${f(r)} 0t${f(r)} 0`; if (R() < .25) crag(o, x, y, r * .5, t, R); };
const NAME = new Map([[roof, 'roof'], [pinnacle, 'pinnacle'], [canopy, 'canopy'], [slab, 'slab'], [crag, 'crag'], [wreck, 'wreck'], [wall, 'wall'], [flower, 'flower'], [reed, 'reed']]);
const MIX = {
  town: (v) => v < .93 ? roof : canopy, spires: v => v < .68 ? roof : pinnacle, ruins: v => v < .78 ? wreck : roof, graves: v => v < .72 ? slab : v < .85 ? canopy : roof,
  trees: v => v < .92 ? canopy : crag, water: v => v < .3 ? reed : v < .62 ? canopy : roof, snow: v => v < .45 ? crag : v < .8 ? pinnacle : canopy, rocks: v => v < .8 ? crag : slab,
  flowers: v => v < .7 ? flower : slab, planks: () => roof, maze: () => wall
};
const placed = {};
function scenery(z) {
  if (placed[z.id]) return placed[z.id];
  const { solid, land } = shape(z), R = rng(z.id + 'top'), [x, y, w, h] = z.box, put = [], small = /graves|flowers/.test(z.motif), items = [];
  const cell = new Map(), hit = (px, py, r) => { const i = px / 40 | 0, j = py / 40 | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of cell.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(px - q[0], py - q[1]) < (r + q[2]) * .84) return true; return false; };
  for (const r of small ? [15, 9, 7] : [23, 18, 14, 10, 7]) for (let n = 0, m = w * h / (r * r) * 1.5; n < m; n++) {
    const px = x - 14 + R() * (w + 28), py = y - 14 + R() * (h + 28); if (hit(px, py, r)) continue; // cheapest test first
    const [d, a] = near(solid, px, py); if (d < r * .82 || land(px, py, d) > -r * .5) continue;
    const k = (px / 40 | 0) + ',' + (py / 40 | 0); if (!cell.has(k)) cell.set(k, []); cell.get(k).push([px, py, r]); items.push([px, py, r, a]);
  }
  const pick = MIX[z.motif];
  return placed[z.id] = items.sort((a, b) => a[1] - b[1]).map(([x, y, r, a]) => { const fn = pick(R()); return { x, y, r, a, fn, kind: NAME.get(fn) }; });
}
function fill(z) {
  const R = rng(z.id + 'fill'), o = ['', '', '', '', '', ''];
  for (const s of scenery(z)) s.fn(o, s.x, s.y, s.r, s.a, R);
  const [a, b, c] = z.pal, mix = (p, q, n) => `color-mix(in srgb,${p} ${n}%,${q})`;
  return `<path d="${o[0]}" fill="#000" opacity=".38"/><path d="${o[1]}" fill="${mix(a, '#000', 82)}"/><path d="${o[2]}" fill="${mix(b, a, 45)}"/><path d="${o[3]}" fill="${mix(b, a, 88)}"/><path d="${o[4]}" fill="none" stroke="${mix(c, a, 40)}" stroke-width="1" opacity=".6"/><path d="${o[5]}" fill="${c}"/>`;
}
BB.art = { outline, loops, scenery, fill, rng };
// Original pin glyphs, drawn in a 24 x 24 box.
BB.kinds = {
  boss: ['Bosses', '#d8483a', 'M12 3l3 5l5-4l-1 9l-4 3l-1 5h-4l-1-5l-4-3l-1-9l5 4zM8 11l3 2v-1zM16 11l-3 2v-1z'],
  npc: ['Characters', '#7fb0c9', 'M12 3a4 4 0 0 1 4 5a4 4 0 0 1-8 0a4 4 0 0 1 4-5zM5 21q0-8 7-8t7 8z'],
  lamp: ['Lamps', '#c7a3f0', 'M11 2h2v3l4 3l-1 8h-8l-1-8l4-3zM11 16h2v4h3v2h-8v-2h3z'],
  'trick weapon': ['Trick weapons', '#e6d2ab', 'M4 3l12 11l3-2l1 1l-3 3l3 4l-2 2l-4-3l-3 3l-1-1l2-3l-10-11z'],
  firearm: ['Firearms and shields', '#c49a6c', 'M2 7h19v4h-10l-1 3h-3l-2 6h-4l3-9h-2z'],
  attire: ['Attire', '#a99bb5', 'M9 3h6l6 5l-3 4l-2-1v10h-8v-10l-2 1l-3-4z'],
  'key item': ['Key items', '#f0c14b', 'M8 3a5 5 0 0 1 4 8l8 8l-2 2l-2-2l-2 2l-2-2l2-2l-4-4a5 5 0 1 1-2-10zM8 6a2 2 0 1 0 .1 0z'],
  rune: ['Caryll runes', '#ff9a6b', 'M11 2h2v7l6-4l1 2l-6 5l6 5l-1 2l-6-4v7h-2v-7l-6 4l-1-2l6-5l-6-5l1-2l6 4z'],
  tool: ['Hunter tools', '#8fd0b5', 'M12 2l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z'],
  upgrade: ['Upgrade materials', '#e06a8a', 'M12 2l7 8l-7 12l-7-12z'],
  consumable: ['Consumables', '#b9c77a', 'M9 2h6v3h-1v4l4 5v8h-12v-8l4-5v-4h-1z'],
  chalice: ['Chalices', '#d3c48b', 'M5 3h14q0 9-6 10v5h4v3h-10v-3h4v-5q-6-1-6-10z']
};
BB.kindOf = e => e.type === 'item' ? (BB.kinds[e.cat] ? e.cat : 'consumable') : e.type;
}
