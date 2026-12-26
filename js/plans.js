// Interior floor plans: each landmark becomes a room shaped by what it is, each trail becomes the street or corridor
// between rooms. Schematic and generated from the route data, so the plan always agrees with the paths.
{
const f = n => (+n).toFixed(1);
const KIND = [
  ['stairs', /spiral|stair/i], ['lake', /lake|river|coast|bath|sewer|well\b|poison/i], ['cave', /cave|pit|tunnel|cavern|hintertomb/i],
  ['graves', /tomb of|graveyard|headstone|cemetery|grave/i], ['garden', /garden|tree|woods|field/i],
  ['cells', /gaol|cell|clinic|shed|huts|wards|village|streets/i], ['church', /chapel|cathedral|church|altar|orphanage/i],
  ['tower', /tower|loft|lighthouse|windmill|summit|rooftop|lunarium/i], ['bridge', /bridge/i], ['maze', /pthumeru|loran|isz|labyrinth/i],
  ['hall', /hall|library|theatre|building|abode|workshop|house|chamber|college/i], ['plaza', /plaza|arena|gate|courtyard|lane|road|crossroads|obelisk|window/i]
];
const kind = n => /lamp$/i.test(n) ? 'lamp' : (KIND.find(k => k[1].test(n)) || ['plaza'])[0];
const rect = (x, y, w, h) => `M${f(x - w / 2)} ${f(y - h / 2)}h${f(w)}v${f(h)}h${f(-w)}z`;
const circ = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0z`;
const poly = (x, y, r, n, t = 0) => 'M' + Array.from({ length: n }, (_, i) => { const a = t + i / n * Math.PI * 2; return f(x + Math.cos(a) * r) + ' ' + f(y + Math.sin(a) * r); }).join('L') + 'z';
const blob = (x, y, r, R) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, q = r * (.78 + R() * .42); return [x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * .85]; }); return p.map((q, i) => { const b = p[(i + 1) % 9], m = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; return i ? `Q${q.map(f)} ${m.map(f)}` : `M${m.map(f)}`; }).join('') + `Q${p[0].map(f)} ${f((p[0][0] + p[1][0]) / 2)} ${f((p[0][1] + p[1][1]) / 2)}z`; };
// Returns [floor outline, wall and furniture lines, solid pieces, water]
const ROOM = {
  lamp: (x, y) => [rect(x, y, 30, 26), `M${f(x - 15)} ${f(y - 4)}h30M${f(x - 15)} ${f(y + 5)}h30M${f(x - 5)} ${f(y - 13)}v26M${f(x + 6)} ${f(y - 13)}v26`, '', ''],
  plaza: (x, y, R) => { const q = [[-40, -28], [6, -34], [42, -20], [38, 24], [-4, 33], [-37, 25]].map(p => [x + p[0] * (.85 + R() * .25), y + p[1] * (.85 + R() * .25)]); return ['M' + q.map(p => p.map(f).join(' ')).join('L') + 'z', [-16, -5, 6, 17].map(r => `M${f(x - 30)} ${f(y + r)}h60`).join('') + [-24, -12, 0, 12, 24].map((c, i) => `M${f(x + c)} ${f(y - 16)}v11m5 0v11m-5 0v11`).join(''), rect(x, y, 11, 11) + rect(x - 24, y - 15, 6, 5) + rect(x + 24, y + 14, 6, 5), '']; },
  tower: (x, y) => [rect(x, y, 46, 46) + [-23, 23].flatMap(a => [-23, 23].map(b => rect(x + a, y + b, 15, 15))).join(''), rect(x, y, 30, 30) + `M${f(x - 15)} ${f(y - 15)}l30 30m0-30l-30 30`, rect(x, y, 9, 9), ''],
  stairs: (x, y) => [circ(x, y, 32), circ(x, y, 10) + Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9; return `M${f(x + Math.cos(a) * 10)} ${f(y + Math.sin(a) * 10)}L${f(x + Math.cos(a) * 31)} ${f(y + Math.sin(a) * 31)}`; }).join(''), circ(x, y, 5), ''],
  church: (x, y) => [rect(x, y + 3, 40, 70) + rect(x, y - 6, 66, 22) + `M${f(x - 20)} ${f(y - 32)}a20 14 0 0 1 40 0z`, [8, 15, 22, 29].map(q => `M${f(x - 15)} ${f(y + q)}h10M${f(x + 5)} ${f(y + q)}h10`).join(''), rect(x, y - 30, 14, 5) + [-14, 14].flatMap(a => [-20, 4].map(b => circ(x + a, y + b, 2.4))).join(''), ''],
  hall: (x, y) => [rect(x, y, 74, 44), `M${f(x - 12)} ${f(y - 22)}v14M${f(x - 12)} ${f(y + 22)}v-12M${f(x + 16)} ${f(y - 22)}v26M${f(x + 16)} ${f(y + 22)}v-6` + rect(x + 27, y - 8, 10, 16), [-29, -20].flatMap(a => [-13, 0, 13].map(b => circ(x + a, y + b, 2.2))).join(''), ''],
  cells: (x, y) => [rect(x, y, 78, 46), [-20, 0, 20].map(q => `M${f(x + q)} ${f(y - 23)}v15M${f(x + q)} ${f(y + 23)}v-15`).join('') + `M${f(x - 39)} ${f(y - 8)}h11m9 0h11m9 0h11m9 0h9M${f(x - 39)} ${f(y + 8)}h9m9 0h11m9 0h11m9 0h11`, [-30, -10, 10, 30].map(q => rect(x + q, y - 18, 9, 5) + rect(x + q, y + 18, 9, 5)).join(''), ''],
  graves: (x, y, R) => [blob(x, y, 38, R), '', Array.from({ length: 14 }, (_, i) => `M${f(x - 30 + (i % 5) * 14 + R() * 4)} ${f(y - 18 + (i / 5 | 0) * 15 + R() * 4)}v-6q2.5-3 5 0v6z`).join(''), ''],
  garden: (x, y, R) => [blob(x, y, 38, R), Array.from({ length: 5 }, () => circ(x + (R() - .5) * 52, y + (R() - .5) * 38, 4 + R() * 4)).join(''), Array.from({ length: 9 }, () => circ(x + (R() - .5) * 60, y + (R() - .5) * 42, 2)).join(''), ''],
  cave: (x, y, R) => [blob(x, y, 38, R), blob(x, y, 26, R), Array.from({ length: 6 }, () => poly(x + (R() - .5) * 56, y + (R() - .5) * 38, 3.5, 3, R() * 6)).join(''), ''],
  lake: (x, y, R) => [blob(x, y, 42, R), '', '', blob(x, y, 31, R)],
  bridge: (x, y) => [rect(x, y, 96, 26), [-36, -24, -12, 0, 12, 24, 36].map(q => `M${f(x + q)} ${f(y - 13)}v26`).join(''), [-42, 42].flatMap(a => [-10, 10].map(b => rect(x + a, y + b, 7, 6))).join(''), ''],
  maze: (x, y) => [rect(x, y, 72, 52), rect(x, y, 48, 30) + `M${f(x - 36)} ${f(y)}h12M${f(x + 24)} ${f(y - 6)}h12M${f(x - 8)} ${f(y - 26)}v11M${f(x + 8)} ${f(y + 15)}v11`, rect(x, y, 16, 9) + [-30, 30].flatMap(a => [-20, 20].map(b => circ(x + a, y + b, 2.6))).join(''), '']
};
const REACH = { lamp: 20, tower: 33, plaza: 36, stairs: 38 };
// Rooms line up with the first street that leaves them; churches keep to within a small lean.
function turn(n) { const e = BB.graph.edges.find(e => e.inside && (e.from === n.key || e.to === n.key)); if (!e) return 0; let a = Math.atan2(e.c[1] - n.y, e.c[0] - n.x) * 180 / Math.PI; a = ((a + 45) % 90 + 90) % 90 - 45; return a * .7; }
function plan(z) {
  const R = BB.art.rng(z.id + 'plan'), rooms = Object.values(BB.graph.nodes).filter(n => n.zone === z).map(n => ({ n, k: kind(n.name), s: ROOM[kind(n.name)](0, 0, R), t: `translate(${f(n.x)} ${f(n.y)}) rotate(${f(turn(n))}) scale(1.12)` }));
  const ways = BB.graph.edges.filter(e => e.inside && BB.graph.nodes[e.from].zone === z);
  const ground = z.pal[0], floor = `color-mix(in srgb,${z.pal[2]} 58%,${z.pal[0]})`, lane = `color-mix(in srgb,${z.pal[2]} 40%,${z.pal[0]})`, wall = '#110d0e';
  const w = e => e.kind === 'path' ? 17 : 10, dash = e => ({ drop: '5 6', secret: '13 5' })[e.kind] || '';
  const st = (c, x) => ways.map(e => `<path d="${e.d}" fill="none" stroke="${c}" stroke-width="${w(e) + x}" stroke-linecap="round"${x || !dash(e) ? '' : ` stroke-dasharray="${dash(e)}" style="stroke-linecap:butt"`}/>`).join('');
  const all = (i, a) => rooms.map(r => r.s[i] ? `<path d="${r.s[i]}" transform="${r.t}" ${a}/>` : '').join('');
  return `<g class="plan"><g transform="translate(4 7)" opacity=".45">${st('#000', 12)}${all(0, 'stroke="#000" stroke-width="12"')}</g>${st(wall, 8)}${all(0, `fill="${wall}" stroke="${wall}" stroke-width="8" stroke-linejoin="round"`)}${st(lane, 0)}`
    + ways.map(e => `<path d="${e.d}" fill="none" stroke="${ground}" stroke-width="${w(e)}" stroke-dasharray="1.2 6" opacity=".4"/>`).join('')
    + all(0, `fill="${floor}"`) + all(3, `fill="${z.pal[0]}" stroke="${z.pal[1]}" stroke-width="2"`) + all(1, `fill="none" stroke="${wall}" stroke-width="1.6" opacity=".6"`) + all(2, `fill="${z.pal[0]}" stroke="${wall}" stroke-width="1"`) + '</g>';
}
// Everything built or paved, as [x, y, radius, street angle], for the land and scenery to follow.
function solids(z) {
  const N = BB.graph.nodes, pts = Object.values(N).filter(n => n.zone === z).map(n => [n.x, n.y, REACH[kind(n.name)] || 46, turn(n) * Math.PI / 180]);
  for (const e of BB.graph.edges) if (e.inside && N[e.from].zone === z) { const a = N[e.from], b = N[e.to]; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; pts.push([u * u * a.x + 2 * t * u * e.c[0] + t * t * b.x, u * u * a.y + 2 * t * u * e.c[1] + t * t * b.y, 13, Math.atan2(u * (e.c[1] - a.y) + t * (b.y - e.c[1]), u * (e.c[0] - a.x) + t * (b.x - e.c[0]))]); } }
  for (const e of BB.graph.edges) if (e.walk && (N[e.from].zone === z || N[e.to].zone === z)) for (let i = 0; i <= 60; i++) { const [px, py] = e.at(i / 60), [bx, by, bw, bh] = z.box; if (px > bx - 14 && px < bx + bw + 14 && py > by - 14 && py < by + bh + 14) { const [qx, qy] = e.at(Math.min(1, i / 60 + .01)); pts.push([px, py, 17, Math.atan2(qy - py, qx - px)]); } }
  return pts;
}
BB.plans = { plan, solids, kind, turn };
}
