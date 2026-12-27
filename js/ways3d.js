// The same ways as ways.js, raised in 3D: arches, land bridges, tunnels, lift shafts, dream doors and portals.
BB.ways3d = ({ T, V, X, Z, up, Kit, MAT, GEO, course, ribbon, road, under, std, paint, puff, rnd, stone }) => {
const G = BB.graph, W = BB.ways, lite = BB.lite, ticks = [], groups = [];
const basic = o => new T.MeshBasicMaterial({ toneMapped: false, ...o }), glowy = (c, o = 1) => basic({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: 2 });
Object.assign(MAT, { iron: std({ color: '#5b554e', roughness: .55, metalness: .5 }), wood: std({ color: '#5e452f' }), snow: std({ color: '#e8eef6', emissive: '#39424e' }), crystal: basic({ color: '#8fe0ff' }), glass: std({ color: '#cdeefa', emissive: '#4f7f92', roughness: .15, transparent: true, opacity: .8 }), slab: std({ color: '#9a90a8', map: MAT.stone.map }) });
const dirt = std({ map: paint(256, 256, (g, w, h) => { const r = rnd('dirt'); g.fillStyle = '#7d6547'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = r(); g.fillStyle = v < .5 ? 'rgba(40,28,16,.22)' : 'rgba(190,160,120,.18)'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); } g.fillStyle = 'rgba(45,32,20,.5)'; for (const x of [70, 170]) g.fillRect(x, 0, 16, h); }, 1), side: 2, color: '#a3978a', emissive: '#15110c', polygonOffset: true, polygonOffsetFactor: -3 });
const arch = std({ map: MAT.stone.map, side: 2, color: '#9a9184', emissive: '#1b1917' }), fadeUp = paint(4, 64, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#000'); d.addColorStop(1, '#fff'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
const turf = c => std({ map: stone, color: c, side: 2 }), black = basic({ color: '#050407', side: 2 }), sm = W.sm;
// Even steps along a route, with the direction and how far out in the open each point is.
function walk(e, gap) {
  const c = new T.CatmullRomCurve3(course(e), false, 'centripetal'), n = Math.max(12, Math.round(c.getLength() / gap)), P = c.getSpacedPoints(n), A = G.nodes[e.from], B = G.nodes[e.to];
  let t = 0; return P.map((q, i) => { let best = 1e9; for (let k = t; k <= 1; k += .004) { const [x, y] = e.at(k), d = Math.hypot(X(x) - q.x, Z(y) - q.z); if (d < best) { best = d; t = k; } else if (d > best + 6) break; } const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)]; const v = b.clone().sub(a), l = Math.hypot(v.x, v.z) || 1; return { p: q, t, o: W.open(e, t), a: Math.atan2(v.z, v.x), sx: -v.z / l, sz: v.x / l, l: i ? q.distanceTo(P[i - 1]) : 0, h: Math.hypot(v.x, v.z) / 2 }; });
}
const mesh = (pos, ix, mat, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
// A solid that follows the way. Each point gives a ring of [side, height] pairs.
function hull(q, ring, mat) {
  const pos = [], ix = [], uv = []; let n = 0, d = 0; q.forEach((s, i) => { const r = ring(s, i); n = r.length; d += s.l; r.forEach(([a, y], j) => { pos.push(s.p.x + s.sx * a, s.p.y + y, s.p.z + s.sz * a); uv.push(d, j % 2 ? y : a + y); }); if (i) for (let j = 0; j < n - 1; j++) { const a = (i - 1) * n + j, b = i * n + j; ix.push(a, b, a + 1, a + 1, b, b + 1); } });
  return q.length > 1 ? mesh(pos, ix, mat, uv.map(v => v / 60)) : new T.Group();
}
// Arches: the underside rises between piers, the piers run down and end in broken stone.
function viaduct(q, w, bay, drop, R) {
  let d = 0; const deep = []; const low = s => { d += s.l; const n = Math.floor(d / bay), u = d % bay / bay * 2 - 1; deep[n] ??= drop * (.65 + R() * .6); return Math.abs(u) > .74 ? -deep[n + (u > 0 ? 1 : 0)] || -drop * .8 : -11 - bay * .55 * (1 - Math.sqrt(1 - (u / .74) ** 2 * .98)); };
  const ys = q.map(s => low(s) * (.12 + .88 * s.o));
  return hull(q, (s, i) => { const h = w(s) / 2, y = Math.min(-6, ys[i]); return [[-h, 0], [-h, y], [h * .98, y], [h, 0]]; }, arch);
}
const sprite = (c, s, o = 1, map = puff) => { const m = new T.Sprite(new T.SpriteMaterial({ map, color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: map === puff ? T.AdditiveBlending : T.NormalBlending, fog: false })); m.scale.set(s, s, 1); return m; };
const rails = (k, q, w, R, lamps = true) => { let d = 0; q.forEach((s, i) => { if (!i || s.o < .12) return; k.at(s.p.x, s.p.z, s.a); d += s.l; for (const a of [-1, 1]) k.add('box', 'stone', 0, s.p.y - 3, a * w(s) / 2, s.h + 2.5, 8, 2); if (d > 34) { d = 0; for (const a of [-1, 1]) k.add('box', 'stone', 0, s.p.y - 3, a * w(s) / 2, 4, 15, 4).add('pyr', 'stone', 0, s.p.y + 12, a * w(s) / 2, 5, 8, 5); if (lamps) k.add('ball', 'glow', 0, s.p.y + 22, w(s) / 2, 2.8, 4, 2.8); } }); };
const gate = (k, s, w) => { k.at(s.p.x, s.p.z, s.a); for (const a of [-1, 1]) k.add('box', 'stone', 0, s.p.y - 8, a * (w / 2 + 4), 10, 42, 8).add('pyr', 'stone', 0, s.p.y + 34, a * (w / 2 + 4), 11, 16, 9); k.add('box', 'stone', 0, s.p.y + 27, 0, 8, 6, w + 6); };
const near = (q, t) => q.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
const tree = (k, x, y, z, r, R, dark) => { if (!dark || R() < .3) return k.add('bare', 'bark', x, y, z, r * 3.2, r * 4, r * 3.2, R() * 6); const h = r * (3 + R() * 1.4); k.add('cyl', 'bark', x, y, z, r * .2, h * .5, r * .2); for (let i = 0; i < 3; i++) k.add('cone', 'leaf', x, y + h * (.2 + i * .24), z, r * (1.7 - i * .42), h * .46, r * (1.7 - i * .42), R() * 6, k.dark); };
const isle = (q, w, deep, mat, R) => { const n = q.map(() => R()); return hull(q, (s, i) => { const h = w(s, i) / 2, d = deep * (.12 + .88 * s.o) * (.75 + n[i] * .5); return [[-h, -1], [-h * .72, -d * .45], [-h * .18, -d], [h * .3, -d * .9], [h * .78, -d * .4], [h, -1], [0, -.4], [-h, -1]]; }, mat); };

const BUILD = {
  stairs(e, g, k, R) {
    const q = walk(e, 5), w = s => 14 + 14 * s.o; g.add(viaduct(q, w, 50, 120, R));
    let y = null; q.forEach((s, i) => { if (s.o < .1) return; k.at(s.p.x, s.p.z, s.a); y = Math.round(s.p.y / 3.2) * 3.2; k.add('box', 'stone', 0, y - 5, 0, 5.6, 6.4, w(s) - 2); }); rails(k, q, w, R); gate(k, near(q, e.span[0]), 30); gate(k, near(q, e.span[1]), 30);
    g.add(ribbon(q.filter(s => s.o < .3 && s.t < .5).map(s => s.p), 14, road, .6), ribbon(q.filter(s => s.o < .3 && s.t > .5).map(s => s.p), 14, road, .6));
  },
  bridge(e, g, k, R) {
    const q = walk(e, 4), w = s => 16 + 16 * s.o, a = e.span[0] + (e.span[1] - e.span[0]) * .52, b = a + .085, one = q.filter(s => s.t <= a), two = q.filter(s => s.t >= b);
    for (const h of [one, two]) { if (h.length < 3) continue; g.add(viaduct(h, w, 46, 105, R), ribbon(h.map(s => s.p), 24, road, .7)); rails(k, h, w, R, h === one); }
    for (const s of q) { k.at(s.p.x, s.p.z, s.a); if (s.t > a && s.t < b) for (let i = 0; i < 2; i++) k.add('rock', 'rock', (R() - .5) * 14, s.p.y - 8 - R() * 60, (R() - .5) * 34, 5 + R() * 9, 4 + R() * 8, 5 + R() * 9, R() * 6); else if (s.o > .2 && R() < s.t * 1.2 - .1) k.add('ball', 'snow', (R() - .5) * 5, s.p.y + .6, (R() - .5) * w(s) * .85, 6 + R() * 12, 1.6 + R() * 2, 5 + R() * 8); }
    gate(k, near(q, e.span[1]), 34);
    // The carriage that fetches the invited, still making its run.
    const c = new T.Group(), ghost = glowy('#a9d2ff', .55), part = (geo, x, y, z, a1, b1, c1) => { const m = new T.Mesh(GEO[geo], ghost); m.position.set(x, y, z); m.scale.set(a1, b1, c1); c.add(m); };
    part('box', -9, 5, 0, 17, 13, 10); part('gable', -9, 18, 0, 18, 5, 11); for (const s of [-1, 1]) { part('box', 11, 6, s * 4, 11, 6, 3.4); part('box', 17.5, 10, s * 4, 4, 6, 2.6); for (const x of [7, 15]) part('box', x, 0, s * 4, 1.4, 6, 1.4); for (const x of [-15, -3]) { const m = new T.Mesh(new T.TorusGeometry(4, .6, 5, 14), ghost); m.position.set(x, 4, s * 6); c.add(m); } } c.add(sprite('#8fc0ff', 60, .35)); g.add(c);
    const run = q.filter(s => s.t >= e.span[0] - .02 && s.t <= e.span[1] + .02); ticks.push(t => { const u = t / 11000 % 1, x = u * (run.length - 1), i = Math.floor(x), m = run[i], n = run[Math.min(i + 1, run.length - 1)]; c.position.copy(m.p).lerp(n.p, x - i); c.position.y += 1 + Math.sin(t / 130) * .5; const v = n.p.clone().sub(m.p); if (v.lengthSq()) c.rotation.set(0, -Math.atan2(v.z, v.x), Math.atan2(v.y, Math.hypot(v.x, v.z)), 'YXZ'); ghost.opacity = .6 * Math.min(1, u * 7, (1 - u) * 7); });
  },
  road(e, g, k, R, dense) {
    const q = walk(e, 6), hem = !dense && e.to.startsWith('hemwick'), n = q.map(() => R()), w = (s, i) => 14 + ((dense ? 84 : 62) + n[i] * 14) * s.o; k.dark = new T.Color(dense ? '#33492f' : '#454c34'); g.add(isle(q, w, 74, turf(dense ? '#5d6f52' : '#79745a'), R), ribbon(q.map(s => s.p), 17, dirt, .8));
    q.forEach((s, i) => { if (s.o < .35) return; k.at(s.p.x, s.p.z, s.a); for (const a of [-1, 1]) { const off = (dense ? 17 + R() * 18 : 18 + R() * 12) * a, y = s.p.y - 1; if (R() < (dense ? .75 : .2)) tree(k, 0, y, off, dense ? 7 + R() * 5 : 6 + R() * 5, R, dense || !hem); else if (hem && R() < .4) k.add('box', 'stone', 0, y, off, 1.8, 7 + R() * 6, 4.4, (R() - .5) * .6); if (!dense && !hem && i % 2 && s.h > 5) k.add('box', 'wood', 0, y, a * 13, 1.4, 8, 1.4).add('box', 'wood', 3, y + 5.5, a * 13, 13, 1, .8); if (R() < .16) k.add('rock', 'rock', 0, y, off * .8, 5, 4, 5, R() * 6); } if (i % 11 === 5) k.add('cyl', 'bark', 0, s.p.y, 12, 1.2, 14, 1.2).add('ball', 'glow', 0, s.p.y + 15, 12, 3, 4, 3); });
  },
  grove(e, g, k, R) { BUILD.road(e, g, k, R, true); },
  cave(e, g, k, R) {
    k.col = new T.Color('#5d564f'); const q = walk(e, 7), n = q.map(() => R()), w = (s, i) => 14 + (66 + n[i] * 14) * s.o; g.add(isle(q, w, 84, turf('#77706a'), R), ribbon(q.map(s => s.p), 20, black, .9));
    // The near side of the roof is left off in places, so the inside can be seen.
    q.forEach((s, i) => { if (s.o < .25) return; k.at(s.p.x, s.p.z, s.a); for (const a of [-1, 1]) { k.add('rock', 'rock', 0, s.p.y + 7, a * (23 + R() * 4), 15 + R() * 6, 15 + R() * 13, 14 + R() * 6, R() * 6); if (R() < .5) k.add('pyr', 'rock', 0, s.p.y, a * 12, 3.5, 6 + R() * 10, 3.5); if (R() < .55) k.add('cone', 'crystal', R() * 5, s.p.y, a * (9 + R() * 4), 1.8, 5 + R() * 6, 1.8, R() * 6); } if (i % 9 < 3) for (const z of [-13, 0, 13]) k.add('rock', 'rock', 0, s.p.y + 27 - Math.abs(z) * .25, z, 15 + R() * 5, 12 + R() * 5, 17, R() * 6); if (i % 9 > 3 && i % 2) { const m = sprite('#6fd0ff', 52, .55); m.position.copy(s.p).setY(s.p.y + 9); g.add(m); } });
    for (const t of e.span) { const s = near(q, t); k.at(s.p.x, s.p.z, s.a); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; k.add('rock', 'rock', 0, s.p.y + Math.sin(a) * 27, Math.cos(a) * 21, 14 + R() * 4, 14 + R() * 4, 14 + R() * 4, R() * 6); } }
  },
  lift(e, g, k, R) {
    const q = walk(e, 5), h = W.half(e), w = s => 13 + 6 * s.o, flat = s => s.l < 1 || Math.abs(s.t - h) > .012, A = q.filter(s => s.t < h - .012), B = q.filter(s => s.t > h + .012), m = near(q, h), ya = up(G.nodes[e.from].zone.id), yb = up(G.nodes[e.to].zone.id), lo = Math.min(ya, yb), hi = Math.max(ya, yb);
    for (const s of [A, B]) if (s.length > 2) { g.add(viaduct(s, w, 40, 70, R), ribbon(s.map(p => p.p), 13, road, .7)); s.forEach((p, i) => { if (p.o < .15) return; k.at(p.p.x, p.p.z, p.a); for (const a of [-1, 1]) { k.add('box', 'iron', 0, p.p.y + 7, a * w(p) / 2, p.h + 2, 1, 1); if (i % 3 === 0) k.add('box', 'iron', 0, p.p.y - 2, a * w(p) / 2, 1.3, 10, 1.3); } }); }
    k.at(m.p.x, m.p.z, m.a); const H = hi - lo; for (const x of [-15, 15]) for (const z of [-15, 15]) k.add('box', 'iron', x, lo - 26, z, 2.8, H + 78, 2.8).add('pyr', 'iron', x, hi + 52, z, 4, 9, 4);
    for (let y = lo - 20; y <= hi + 50; y += 23) for (const s of [-15, 15]) k.add('box', 'iron', 0, y, s, 30, 1.8, 1.8).add('box', 'iron', s, y, 0, 1.8, 1.8, 30); for (const x of [-9, 9]) k.add('cyl', 'iron', x, lo - 16, 0, 1.1, H + 66, 1.1); k.add('box', 'stone', 0, lo - 34, 0, 40, 10, 40).add('pyr', 'slate', 0, hi + 52, 0, 40, 26, 40);
    const cage = new T.Group(), add = (geo, mat, y, a, b) => { const o = new T.Mesh(GEO[geo], MAT[mat]); o.position.y = y; o.scale.set(a, b, a); o.castShadow = false; cage.add(o); }; add('oct', 'stone', -3, 26, 3.5); add('cyl', 'iron', 1, 5, 2); add('ball', 'glow', 8, 3.5, 4.5); cage.add(sprite('#ffb45e', 54, .5)); cage.position.set(m.p.x, lo + 2, m.p.z); g.add(cage);
    const wheel = new T.Mesh(new T.TorusGeometry(9, 1.5, 6, 18), MAT.iron); wheel.position.set(m.p.x, hi + 44, m.p.z); wheel.rotation.y = -m.a; g.add(wheel);
    ticks.push(t => { const c = t / 9000 % 2, u = c < 1 ? c : 2 - c, v = sm(.14, .86, u); cage.position.y = lo + 2 + H * v; wheel.rotation.z = v * H / 9; });
  },
  slabs(e, g, k, R, mat, shard) {
    const q = walk(e, 6), hum = []; q.forEach((s, i) => { if (s.o < .06) return; k.at(s.p.x, s.p.z, s.a); if (i % 3 === 0) k.add(R() < .5 ? 'oct' : 'box', mat, (R() - .5) * 6, s.p.y - 5 + (R() - .5) * 5, (R() - .5) * 9, 15 + R() * 8, 4.5, 17 + R() * 8, R() * 2); if (R() < .7) k.add(shard ? 'cone' : 'rock', shard ? 'glass' : 'rock', 0, s.p.y - 20 + R() * 44, (R() - .5) * 80, shard ? 3 : 3 + R() * 6, shard ? 9 + R() * 8 : 3 + R() * 7, shard ? 1.5 : 3 + R() * 6, R() * 6); if (i % 6 === 0) { const m = sprite(shard ? '#7fb4c8' : e.way === 'clock' ? '#8fd6cf' : '#a88be0', 110, .13); m.position.copy(s.p).setY(s.p.y - 8); g.add(m); } });
    for (const f of [s => s.t < e.span[0] + .02, s => s.t > e.span[1] - .02]) { const p = q.filter(f).map(s => s.p); if (p.length > 1) g.add(ribbon(p, 13, road, .6)); } return near(q, shard ? e.span[0] + .05 : W.half(e));
  },
  door(e, g, k, R) {
    const m = BUILD.slabs(e, g, k, R, 'slab'); k.at(m.p.x, m.p.z, m.a); k.add('box', 'slab', 0, m.p.y - 5, 0, 26, 6, 58); for (const s of [-1, 1]) k.add('oct', 'slab', 0, m.p.y, s * 20, 8, 52, 8).add('pyr', 'slab', 0, m.p.y + 52, s * 20, 10, 20, 10).add('box', 'wood', -9, m.p.y, s * 21, 16, 44, 2, s * -.5); k.add('box', 'slab', 0, m.p.y + 50, 0, 7, 7, 40).add('pyr', 'slab', 0, m.p.y + 57, 0, 10, 24, 10);
    const pane = new T.Mesh(new T.PlaneGeometry(34, 50), glowy('#d9beff', .75)); pane.position.copy(m.p).setY(m.p.y + 25); pane.rotation.y = Math.PI / 2 - m.a; const halo = sprite('#b48cff', 150, .5); halo.position.copy(pane.position); g.add(pane, halo); ticks.push(t => { pane.material.opacity = .62 + Math.sin(t / 700) * .16; halo.material.opacity = .42 + Math.sin(t / 900) * .14; });
  },
  clock(e, g, k, R) {
    const m = BUILD.slabs(e, g, k, R, 'slab'), c = new T.Group(); c.position.copy(m.p).setY(m.p.y + 36); c.rotation.y = Math.PI / 2 - m.a;
    const dial = paint(512, 512, x => { x.translate(256, 256); x.fillStyle = '#6e5634'; x.beginPath(); x.arc(0, 0, 254, 0, 7); x.fill(); x.fillStyle = '#f1e2bb'; x.beginPath(); x.arc(0, 0, 222, 0, 7); x.fill(); x.fillStyle = '#2b2118'; x.font = '46px "IM Fell English", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { x.save(); x.rotate(i * Math.PI / 6); x.translate(0, -184); x.fillText(s, 0, 0); x.restore(); }); x.strokeStyle = '#a78c5a'; x.lineWidth = 5; for (const r of [148, 96]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } });
    const face = new T.Mesh(new T.CircleGeometry(38, 48), std({ map: dial, emissiveMap: dial, emissive: '#ffffff', emissiveIntensity: .22, side: 2 })), rim = new T.Mesh(new T.TorusGeometry(39, 3.4, 8, 48), MAT.iron), hand = (l, w) => { const o = new T.Group(), b = new T.Mesh(new T.BoxGeometry(w, l, 1.4).translate(0, l / 2, 0), MAT.bark); o.add(b); c.add(o); return o; }, big = hand(30, 2.2), small = hand(20, 3.2), halo = sprite('#ffdf9a', 170, .3); c.add(face, rim, halo); g.add(c); big.position.z = small.position.z = 1.4; ticks.push(t => { big.rotation.z = -t / 6000; small.rotation.z = -t / 72000 - 1; }); k.at(m.p.x, m.p.z, m.a).add('box', 'slab', 0, m.p.y - 6, 0, 24, 6, 60);
  },
  fall(e, g, k, R) { const m = BUILD.slabs(e, g, k, R, 'stone', true); k.at(m.p.x, m.p.z, m.a); for (const s of [-1, 1]) k.add('box', 'stone', 0, m.p.y - 4, s * 16, 6, 46, 6); k.add('box', 'stone', 0, m.p.y + 40, 0, 6, 5, 38); for (let i = 0; i < 7; i++) k.add('cone', 'glass', 0, m.p.y - 2, -12 + i * 4, 1.5, 12 + R() * 22, 5); }
};

// Teleports: a standing ring at both ends, its emblem, and lights that travel the way you would.
const seals = {}, sealTex = way => seals[way] ||= paint(128, 128, x => { const [c, d] = W.PORTAL[way]; x.translate(64, 64); x.fillStyle = 'rgba(16,13,22,.85)'; x.strokeStyle = c; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 56, 0, 7); x.fill(); x.stroke(); x.scale(3.3, 3.3); x.translate(-12, -12); x.fillStyle = c; x.fill(new Path2D(d), 'evenodd'); });
function teleport(e, g) {
  const col = e.portal[0], curve = new T.CatmullRomCurve3(course(e)), N = lite ? 110 : 200, path = curve.getSpacedPoints(N), n = e.rite ? 26 : lite ? 34 : 60, pos = new Float32Array(n * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const dots = new T.Points(geo, new T.PointsMaterial({ map: puff, color: col, size: e.rite ? 15 : 21, transparent: true, opacity: e.rite ? .5 : 1, toneMapped: false, depthWrite: false, blending: T.AdditiveBlending })); dots.frustumCulled = false; g.add(dots, new T.Line(new T.BufferGeometry().setFromPoints(path), new T.LineBasicMaterial({ color: col, transparent: true, opacity: e.rite ? .08 : .22, toneMapped: false, blending: T.AdditiveBlending, depthWrite: false })));
  const move = t => { const s = t / (e.rite ? 26000 : 17000); for (let i = 0; i < n; i++) { const x = ((i + (i % 3) * .22) / n + s) % 1 * N, j = Math.floor(x), a = path[j], b = path[Math.min(N, j + 1)], q = x - j; pos[i * 3] = a.x + (b.x - a.x) * q; pos[i * 3 + 1] = a.y + (b.y - a.y) * q; pos[i * 3 + 2] = a.z + (b.z - a.z) * q; } geo.attributes.position.needsUpdate = true; }; move(0); ticks.push(move);
  const S = W.ends(e); S.forEach(t => { const [x, y] = e.at(t), first = t < .5, zid = G.nodes[first ? e.from : e.to].zone.id, c = new T.Group(), a = new T.Mesh(new T.TorusGeometry(17, 1.1, 6, 40), glowy(col, .9)), b = new T.Mesh(new T.TorusGeometry(21, .5, 5, 40), glowy(col, .7)), beam = new T.Mesh(new T.CylinderGeometry(15, 19, 90, 20, 1, true), glowy(col, .09)), pad = new T.Mesh(new T.RingGeometry(12, 24, 40).rotateX(-Math.PI / 2), glowy(col, .2)); c.position.set(X(x), up(zid) + 3, Z(y)); a.position.y = b.position.y = 26; beam.position.y = 45; beam.material.map = fadeUp; const mark = sprite('#ffffff', 21, 1, sealTex(e.way)); mark.position.y = 26; mark.renderOrder = 3; const halo = sprite(col, 74, .28); halo.position.y = 26; c.add(a, b, beam, pad, halo, mark); g.add(c); ticks.push(t => { a.rotation.y = t / 2600; b.rotation.set(t / 3400, t / 4100, 0); beam.material.opacity = .08 + Math.sin(t / 800 + x) * .035; }); });
}
for (const e of G.edges) if (!e.inside) {
  const g = new T.Group(); g.userData = { e, a: G.nodes[e.from].zone.id, b: G.nodes[e.to].zone.id, warp: !e.walk };
  if (e.portal) teleport(e, g); else { const k = new Kit(); k.col = new T.Color('#a49c90'); BUILD[e.way](e, g, k, rnd('w3' + e.from + e.to)); k.build(g); }
  groups.push(g);
}
return { groups, tick: t => { for (const f of ticks) f(t); } };
};
