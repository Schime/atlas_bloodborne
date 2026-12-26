// Walkable graph: landmarks are nodes, trails join them inside a zone, gates join zones.
{
const zone = Object.fromEntries(BB.zones.map(z => [z.id, z]));
for (const [id, l] of Object.entries(BB.extraLandmarks || {})) if (zone[id]) Object.assign(zone[id].landmarks, l);
const key = (z, l) => z + '/' + l, nodes = {}, out = {};
for (const z of BB.zones) for (const [n, p] of Object.entries(z.landmarks)) { const k = key(z.id, n); nodes[k] = { key: k, zone: z, name: n, x: z.box[0] + p[0] / 100 * z.box[2], y: z.box[1] + p[1] / 100 * z.box[3] }; out[k] = []; }
const raw = [...(BB.trails || []).map(t => ({ ...t, from: key(t.zone, t.a), to: key(t.zone, t.b), inside: true })), ...(BB.gates || []).map(g => ({ ...g, from: key(...g.from), to: key(...g.to), inside: false }))];
const edges = raw.filter(e => { const ok = nodes[e.from] && nodes[e.to]; if (!ok) console.warn('Bad route', e.from, e.to); return ok; });
// Hand-set bends keep the roads between zones in the gaps instead of across a third zone.
const BEND = { 'cathedral-ward/Side church>yahargul/Village entrance': [640, 1330], "forbidden-woods/Cave to the clinic>central-yharnam/Iosefka's Clinic": [1000, 1110], 'cathedral-ward/Oedon Chapel>healing-church-workshop/Workshop lamp': [1120, 745], 'forbidden-woods/Graveyard to Byrgenwerth>byrgenwerth/Byrgenwerth lamp': [1480, 690], 'hunters-nightmare/Recovery room>research-hall/Research Hall lamp': [2300, 1057], 'research-hall/First floor balcony>hunters-nightmare/Recovery room': [2231, 1055], 'lecture-building/Second floor lamp>nightmare-mensis/Mensis lamp': [1880, 480] };
// Relative heights for the layered view. Schematic: they show what is above what, not measured distances.
BB.heights = { 'hunters-dream': 820, 'nightmare-mensis': 700, cainhurst: 470, 'upper-cathedral': 560, 'lecture-building': 560, 'nightmare-frontier': 430, 'healing-church-workshop': 350, 'research-hall': 330, 'hunters-nightmare': 190, 'cathedral-ward': 170, hemwick: 130, 'central-yharnam': 0, yahargul: -40, 'forbidden-woods': -30, byrgenwerth: -110, 'fishing-hamlet': -60, 'old-yharnam': -190, 'chalice-dungeons': -560 };
edges.forEach((e, i) => {
  e.i = i; const a = nodes[e.from], b = nodes[e.to], dx = b.x - a.x, dy = b.y - a.y, bend = (i % 2 ? 1 : -1) * (e.kind === 'shortcut' ? .24 : e.inside ? .1 : .13);
  e.c = [(a.x + b.x) / 2 - dy * bend, (a.y + b.y) / 2 + dx * bend];
  if (BEND[e.from + '>' + e.to]) e.c = BEND[e.from + '>' + e.to];
  e.rite = e.from.startsWith('hunters-dream/') && e.to.startsWith('chalice-dungeons/'); e.walk = !e.inside && e.kind !== 'warp' && !e.rite;
  e.at = t => [(1 - t) ** 2 * a.x + 2 * t * (1 - t) * e.c[0] + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * e.c[1] + t * t * b.y];
  e.m = [(a.x + b.x) / 4 + e.c[0] / 2, (a.y + b.y) / 4 + e.c[1] / 2];
  e.d = `M${a.x} ${a.y}Q${e.c} ${b.x} ${b.y}`; e.rd = `M${b.x} ${b.y}Q${e.c} ${a.x} ${a.y}`;
  // Warps cost more so that a walkable way wins when there is one.
  e.cost = e.kind === 'warp' ? 1600 : Math.hypot(dx, dy) + (e.kind === 'secret' ? 60 : 0);
  out[e.from].push({ e, to: e.to, fwd: true }); if (!e.oneway) out[e.to].push({ e, to: e.from, fwd: false });
});
function find(a, b) {
  const dist = { [a]: 0 }, prev = {}, todo = new Set([a]), done = new Set();
  while (todo.size) {
    const u = [...todo].reduce((p, q) => dist[q] < dist[p] ? q : p); todo.delete(u); done.add(u); if (u === b) break;
    for (const s of out[u]) { const d = dist[u] + s.e.cost; if (!done.has(s.to) && d < (dist[s.to] ?? Infinity)) { dist[s.to] = d; prev[s.to] = { ...s, at: u }; todo.add(s.to); } }
  }
  if (a === b) return []; if (!prev[b]) return null;
  const r = []; for (let k = b; k !== a; k = prev[k].at) r.unshift(prev[k]); return r;
}
BB.graph = { nodes, edges, find, key, near(zid, x, y) { let best = null, d = Infinity; for (const n of Object.values(nodes)) if (n.zone.id === zid) { const q = Math.hypot(n.x - x, n.y - y); if (q < d) { d = q; best = n; } } return best; } };
}
