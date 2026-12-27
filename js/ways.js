// How zones join. Every way between two zones is drawn as what it is in the game: a bridge, a road, stairs,
// a cave, a lift, a door in a dream, or a portal. This file has the kinds and the flat drawings; ways3d.js raises them.
{
const G = BB.graph, f = v => v.toFixed(1), sm = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const KIND = {
  "central-yharnam/Tomb of Oedon>cathedral-ward/Oedon Chapel": 'stairs', 'cathedral-ward/Lower chapel>old-yharnam/Old Yharnam lamp': 'stairs', 'cathedral-ward/Side church>yahargul/Village entrance': 'stairs',
  'cathedral-ward/Oedon Chapel>healing-church-workshop/Workshop lamp': 'lift', 'healing-church-workshop/Tower floor>cathedral-ward/Cathedral stairs': 'lift', 'healing-church-workshop/Tower top>upper-cathedral/Upper Ward lamp': 'lift', 'hunters-nightmare/Recovery room>research-hall/Research Hall lamp': 'lift',
  'cathedral-ward/Road to Hemwick>hemwick/Hemwick lamp': 'road', 'cathedral-ward/Road to the woods>forbidden-woods/Woods lamp': 'road', 'forbidden-woods/Graveyard to Byrgenwerth>byrgenwerth/Byrgenwerth lamp': 'grove',
  "forbidden-woods/Cave to the clinic>central-yharnam/Iosefka's Clinic": 'cave', 'yahargul/Hypogean Gaol>old-yharnam/Darkbeast graveyard': 'cave',
  'hemwick/Crossroads obelisk>cainhurst/Castle gate lamp': 'bridge', 'research-hall/First floor balcony>hunters-nightmare/Recovery room': 'fall',
  'lecture-building/Door to the Frontier>nightmare-frontier/Frontier lamp': 'door', 'lecture-building/Second floor lamp>nightmare-mensis/Mensis lamp': 'door', 'research-hall/Astral Clocktower>fishing-hamlet/Hamlet lamp': 'clock',
  'byrgenwerth/Moonside Lake>cathedral-ward/Side church': 'moon', 'cathedral-ward/Lower plaza>yahargul/Hypogean Gaol': 'sack', 'cathedral-ward/Side church>lecture-building/First floor lamp': 'hand', 'cathedral-ward/Chapel well>hunters-nightmare/Nightmare lamp': 'hand', 'yahargul/Advent Plaza>lecture-building/Second floor lamp': 'mummy'
};
const NAME = { stairs: 'Stairs', lift: 'Lift', road: 'Road', grove: 'Wooded tunnel', cave: 'Cave', bridge: 'Bridge', fall: 'Drop', door: 'Dream door', clock: 'Clock face', moon: 'Blood moon', sack: 'Taken by a Snatcher', hand: "Amygdala's grasp", mummy: 'Mummy', lamp: 'Lamp warp', chalice: 'Chalice rite' };
// Colour and emblem of each kind of teleport.
const PORTAL = { lamp: ['#9fb6ff', BB.kinds.lamp[2]], chalice: ['#e0b75a', BB.kinds.chalice[2]], moon: ['#ff6a5e', 'M15 3a9.500 9.500 0 1 0 6 14a8.500 8.500 0 1 1-6-14z'], hand: ['#c79bff', 'M11 22l-5-7-4-9 5 5-2-9 5 8 1-9 2 9 5-8-2 9 6-5-5 9-3 7z'], sack: ['#c9a27c', 'M8 2h8l-2 5q7 4 6 10-1 5-8 5t-8-5q-1-6 6-10z'], mummy: ['#9be0c0', 'M12 1q7 0 7 8l-3 14h-8l-3-14q0-8 7-8zM8 8v3h3v-3zM13 8v3h3v-3z'] };
for (const e of G.edges) if (!e.inside) { e.way = KIND[e.from + '>' + e.to] || (e.rite ? 'chalice' : e.kind === 'warp' ? 'lamp' : 'road'); e.portal = !e.walk && PORTAL[e.way]; }

// Points every few units along a way, each with its side direction.
function line(e, gap = 5) {
  const N = 240, raw = Array.from({ length: N + 1 }, (_, i) => e.at(i / N)), out = []; let d = 0, next = 0;
  raw.forEach((p, i) => { const a = raw[Math.max(0, i - 1)], b = raw[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) d += Math.hypot(p[0] - a[0], p[1] - a[1]); if (d >= next || i === N) { next = d + gap; out.push({ x: p[0], y: p[1], nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, t: i / N, d }); } });
  return out;
}
// 0 on land and 1 in the open. Widths follow it, so a way swells out of the street it starts from.
const open = (e, t) => sm(e.span[0] - .06, e.span[0] + .07, t) * (1 - sm(e.span[1] - .07, e.span[1] + .06, t));
const strip = (p, w) => { const L = [], R = []; p.forEach((q, i) => { const h = w(q, i) / 2; L.push(f(q.x + q.nx * h) + ' ' + f(q.y + q.ny * h)); R.unshift(f(q.x - q.nx * h) + ' ' + f(q.y - q.ny * h)); }); return p.length > 1 ? 'M' + L.concat(R).join('L') + 'z' : ''; };
const rail = (p, w, s) => 'M' + p.map((q, i) => { const h = w(q, i) / 2 * s; return f(q.x + q.nx * h) + ' ' + f(q.y + q.ny * h); }).join('L');
const bars = (p, w, every = 1) => p.map((q, i) => { if (i % every) return ''; const h = w(q, i) / 2; return `M${f(q.x + q.nx * h)} ${f(q.y + q.ny * h)}L${f(q.x - q.nx * h)} ${f(q.y - q.ny * h)}`; }).join('');
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0-${f(2 * r)} 0z`;
const blob = (x, y, r, R, n = 7) => 'M' + Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (.72 + R() * .5); return f(x + Math.cos(a) * q) + ' ' + f(y + Math.sin(a) * q); }).join('L') + 'z';
const put = (d, fill, o = 1, x = '') => d ? `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''} ${x}/>` : '', ink = (d, c, w, o = 1, x = '') => d ? `<path d="${d}" class="ln" stroke="${c}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''} ${x}/>` : '';
const place = (q, s, body) => `<g transform="translate(${f(q.x)} ${f(q.y)}) rotate(${f(q.a)}) scale(${s})">${body}</g>`;
const mid = (p, t) => p.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), half = e => (e.span[0] + e.span[1]) / 2;
const lights = (p, w, every) => { let d = ''; p.forEach((q, i) => { if (i % every === every >> 1) for (const s of [-1, 1]) d += dot(q.x + q.nx * w(q) / 2 * s, q.y + q.ny * w(q) / 2 * s, 2.6); }); return ink(d, '#ffb45e', 9, .16) + put(d, '#ffd08a'); };
const shadow = (p, w, o = .5) => put(strip(p, w), '#000', o, 'transform="translate(6 13)"');
const gate = q => place(q, 1, '<path d="M-7-23h14v10h-14zM-7 13h14v10h-14z" fill="#8e8272" stroke="#15110f" stroke-width="2.5"/><path d="M-3-13h6v26h-6z" fill="#15110f" opacity=".55"/>');
const rough = (p, amp, R) => { const n = p.map(() => R()); return i => amp * ((n[i] + (n[i - 1] ?? n[i]) + (n[i + 1] ?? n[i])) / 3 - .5) * 2; };

const DRAW = {
  stairs(e, p, R) {
    const w = q => 13 + 19 * open(e, q.t), out = p.filter(q => open(e, q.t) > .05), i = q => w(q) - 7;
    return shadow(p, w) + put(strip(p, w), '#17120f') + put(strip(p, q => w(q) - 3), '#8b7f70') + put(strip(p, i), '#5d544a') + ink(bars(p, i), '#201a16', 2.4, .8) + ink(bars(p.map(q => ({ ...q, x: q.x + q.ny * 1.8, y: q.y - q.nx * 1.8 })), i), '#b3a692', 1.1, .7) + ink(rail(out, i, 1) + rail(out, i, -1), '#1d1714', 1.6) + lights(out, q => w(q) - 2, 14) + gate(mid(p, e.span[0])) + gate(mid(p, e.span[1]));
  },
  bridge(e, p, R) {
    const w = q => 14 + 22 * open(e, q.t), g0 = e.span[0] + (e.span[1] - e.span[0]) * .52, g1 = g0 + .085, one = p.filter(q => q.t <= g0), two = p.filter(q => q.t >= g1), n = p.map(() => R());
    const torn = (a, q) => { const s = Math.min(Math.abs(q.t - g0), Math.abs(q.t - g1)); return w(q) * (s < .025 ? .62 + n[Math.round(q.d) % n.length] * .5 : 1); };
    let s = '', piers = '', posts = '', snow = '', rubble = '';
    p.forEach((q, i) => { const o = open(e, q.t); if (o > .6 && i % 9 === 4 && (q.t < g0 || q.t > g1)) piers += strip([q, p[i + 1] || q, p[i + 2] || q], x => w(x) + 15); if (o > .3 && i % 5 === 0 && (q.t < g0 - .01 || q.t > g1 + .01)) for (const k of [-1, 1]) posts += dot(q.x + q.nx * w(q) / 2 * k, q.y + q.ny * w(q) / 2 * k, 2.9); if (R() < q.t * 1.5 - .25 && (q.t < g0 || q.t > g1)) snow += blob(q.x + q.nx * (R() - .5) * w(q) * .9, q.y + q.ny * (R() - .5) * w(q) * .9, 2 + R() * 6 * q.t, R); });
    const gap = mid(p, (g0 + g1) / 2); for (let i = 0; i < 9; i++) rubble += blob(gap.x + (R() - .5) * 40, gap.y + (R() - .5) * 40 + 6, 2 + R() * 4, R, 5);
    for (const a of [one, two]) { const v = q => torn(a, q); s += shadow(a, v, .55) + put(strip(a, v), '#14110f') + put(strip(a, q => v(q) - 3), '#978d80') + put(strip(a, q => v(q) - 9), '#5f5950') + ink(bars(a, q => v(q) - 9, 2), '#2a2521', 1.3, .8) + ink(rail(a, q => v(q) - 9, .36) + rail(a, q => v(q) - 9, -.36), '#2a2521', 1.2, .6); }
    return put(piers, '#14110f', .9, 'transform="translate(3 7)"') + put(piers, '#6d655b') + s + put(rubble, '#57504a', .9) + put(snow, '#e4ebf2', .78) + put(posts, '#c2b7a6', 1, 'stroke="#14110f" stroke-width="1.2"') + gate(mid(p, e.span[1]));
  },
  road(e, p, R, dense) {
    const hem = !dense && e.to.startsWith('hemwick'), z = rough(p, 15, R), y = rough(p, 4, R), land = (q, i) => 12 + (dense ? 82 : 60) * open(e, q.t) + z(i) * open(e, q.t), w = (q, i) => 12 + 9 * open(e, q.t) + y(i);
    let trees = '', tops = '', graves = '', stones = '', fence = '';
    p.forEach((q, i) => { const o = open(e, q.t); if (o < .45) return; for (const s of [-1, 1]) { const side = (dense ? 15 + R() * 20 : 19 + R() * 11) * s, x = q.x + q.nx * side, v = q.y + q.ny * side; if (R() < (dense ? .62 : .17)) { const r = dense ? 9 + R() * 7 : 6 + R() * 6; trees += blob(x, v, r, R, 9); tops += blob(x - r * .25, v - r * .3, r * .5, R, 7); } else if (hem && R() < .34) graves += `M${f(x - 2.500)} ${f(v + 3)}v-6q2.500-4 5 0v6z`; if (!dense && !hem && i % 3 === 0) fence += dot(q.x + q.nx * 15 * s, q.y + q.ny * 15 * s, 1.300); if (R() < .3) stones += dot(q.x + q.nx * (R() - .5) * 18, q.y + q.ny * (R() - .5) * 18, .8 + R() * 1.300); } });
    return shadow(p, land, .55) + put(strip(p, (q, i) => land(q, i) + 5), '#12100d') + put(strip(p, land), dense ? '#2b3527' : '#3a3a2c') + put(strip(p, (q, i) => land(q, i) * .72), dense ? '#36422f' : '#47452f', .8) + put(strip(p, (q, i) => w(q, i) + 4), '#2a2118', .7) + put(strip(p, w), '#857053') + ink(rail(p, w, .42) + rail(p, w, -.42), '#54432f', 2, .8) + put(stones, '#b09b7b', .8) + put(fence, '#241c15') + put(graves, '#a7a49b', 1, 'stroke="#15120f" stroke-width="1.2"') + put(trees, '#000', .4, 'transform="translate(4 7)"') + put(trees, dense ? '#22301f' : '#2c3626', 1, 'stroke="#10140e" stroke-width="1.5"') + put(tops, dense ? '#3f5538' : '#4d5a3f', .85);
  },
  grove(e, p, R) { return DRAW.road(e, p, R, true); },
  cave(e, p, R) {
    const z = rough(p, 16, R), y = rough(p, 7, R), rock = (q, i) => 12 + 62 * open(e, q.t) + z(i) * open(e, q.t), hole = (q, i) => 10 + 23 * open(e, q.t) + y(i) * open(e, q.t); let teeth = '', lit = '', glow = '', boulders = '', cracks = '', eyes = '';
    p.forEach((q, i) => { const o = open(e, q.t); if (o < .35) return; for (const s of [-1, 1]) { const h = hole(q, i) / 2 + 1, l = 4 + R() * 7, c = Math.cos(q.a / 57.300) * 2.600, d = Math.sin(q.a / 57.300) * 2.600, x = q.x + q.nx * h * s, v = q.y + q.ny * h * s; if (R() < .7) teeth += `M${f(x - c)} ${f(v - d)}L${f(x - q.nx * l * s)} ${f(v - q.ny * l * s)}L${f(x + c)} ${f(v + d)}z`; if (R() < .16) { const a = x - q.nx * 3 * s, b = v - q.ny * 3 * s; glow += dot(a, b, 6); lit += dot(a, b, 1.700) + dot(a + 3, b + 2, 1.100); } if (R() < .3) boulders += blob(q.x + q.nx * (rock(q, i) / 2 - 7) * s, q.y + q.ny * (rock(q, i) / 2 - 7) * s, 5 + R() * 6, R); if (R() < .2) cracks += `M${f(x + q.nx * 6 * s)} ${f(v + q.ny * 6 * s)}l${f(q.nx * 9 * s + R() * 6 - 3)} ${f(q.ny * 9 * s + R() * 6 - 3)}`; } if (R() < .045) eyes += dot(q.x - 2, q.y, .9) + dot(q.x + 2, q.y, .9); });
    const mouth = t => { const q = mid(p, t); let d = ''; for (let i = 0; i < 7; i++) { const a = i / 6 * 3.14 - 1.57; d += blob(q.x + q.nx * Math.sin(a) * 25 + (R() - .5) * 5, q.y + q.ny * Math.sin(a) * 25 + (R() - .5) * 5, 6 + Math.abs(Math.sin(a)) * 5, R); } return put(d, '#6f675d', 1, 'stroke="#120f0d" stroke-width="2"'); };
    return shadow(p, rock, .55) + put(strip(p, (q, i) => rock(q, i) + 5), '#100d0c') + put(strip(p, rock), '#4b453f') + put(strip(p, (q, i) => rock(q, i) * .8), '#5b544c', .7) + ink(cracks, '#221d1a', 1.500) + put(boulders, '#6a6259', 1, 'stroke="#221d1a" stroke-width="1.3"') + put(strip(p, (q, i) => hole(q, i) + 6), '#1d1816') + put(strip(p, hole), '#070608') + put(strip(p, (q, i) => hole(q, i) * .4), '#2a2b38', .55) + put(teeth, '#3d3731') + put(glow, '#5fc4e8', .22) + put(lit, '#a8ecff') + put(eyes, '#ffd76a') + mouth(e.span[0]) + mouth(e.span[1]);
  },
  lift(e, p, R) {
    const w = q => 12 + 9 * open(e, q.t), out = p.filter(q => open(e, q.t) > .1), c = mid(p, half(e)), teeth = Array.from({ length: 16 }, (_, i) => `<path d="M-3-31h6v6h-6z" transform="rotate(${i * 22.5})"/>`).join('');
    return shadow(p, w) + put(strip(p, w), '#14100e') + put(strip(p, q => w(q) - 3), '#6b5842') + ink(bars(p, q => w(q) - 3), '#2a2018', 1.600) + ink(rail(out, q => w(q) + 5, 1) + rail(out, q => w(q) + 5, -1), '#12100f', 5) + ink(rail(out, q => w(q) + 5, 1) + rail(out, q => w(q) + 5, -1), '#a9a59d', 2.600, 1, 'stroke-dasharray="5 2.5"')
      + place(c, 1, `<circle cx="5" cy="11" r="33" fill="#000" opacity=".5"/><g fill="#7a7266" stroke="#14100e" stroke-width="1.5">${teeth}</g><circle r="27" fill="#3b342d" stroke="#14100e" stroke-width="2"/><circle r="21" fill="#7d6f5c" stroke="#14100e" stroke-width="1.5"/><path class="ln" d="M-21 0h42M0-21v42M-15-15l30 30M15-15l-30 30" stroke="#3b342d" stroke-width="2.5"/><circle r="8" fill="#2a2420" stroke="#b9ad98" stroke-width="2"/><circle r="3" fill="#ffd08a"/>`);
  },
  slabs(e, p, R, tone, shard) {
    let s = '', sh = '', cr = '', bits = ''; p.forEach((q, i) => { const o = open(e, q.t), a = Math.abs(q.t - half(e)) / (e.span[1] - e.span[0] + .01); if (i % 3 || o < .04) return; const r = (7 + 7 * o) * (.8 + R() * .45), x = q.x + q.nx * (R() - .5) * 11 * o, y = q.y + q.ny * (R() - .5) * 11 * o, b = blob(x, y, r, R, 6); s += b; sh += b; cr += `M${f(x - r * .5)} ${f(y - r * .2)}l${f(r * .6)} ${f(r * .3)}l${f(r * .3)}-${f(r * .3)}`; for (let j = 0; j < 2; j++) if (R() < o) { const u = x + q.nx * (R() - .5) * 58, v = y + q.ny * (R() - .5) * 58; bits += shard ? `M${f(u)} ${f(v)}l${f(2 + R() * 4)}-${f(4 + R() * 7)}l${f(2 + R() * 3)} ${f(5 + R() * 5)}z` : blob(u, v, 1.500 + R() * 3, R, 5); } });
    return put(strip(p.filter(q => q.t < e.span[0] + .02), () => 12), '#5a5148', .8) + put(strip(p.filter(q => q.t > e.span[1] - .02), () => 12), '#5a5148', .8) + put(sh, '#000', .5, 'transform="translate(5 14)"') + put(s, tone, 1, 'stroke="#110e12" stroke-width="2"') + ink(cr, '#1a161b', 1.200, .7) + put(bits, shard ? '#bfe6f5' : tone, .8);
  },
  mist(e, p, c) { let d = ''; p.forEach((q, i) => { if (i % 6 === 0 && open(e, q.t) > .5) d += dot(q.x + q.nx * 8 * (i % 4 - 1.500), q.y + q.ny * 8 * (i % 4 - 1.500), 40); }); return `<path d="${d}" fill="${c}" opacity=".10"/>`; },
  door(e, p, R) { const c = mid(p, half(e)); return DRAW.mist(e, p, '#b79af0') + DRAW.slabs(e, p, R, '#6b6478') + `<g transform="translate(${f(c.x)} ${f(c.y)})"><circle r="46" fill="#c9a8ff" opacity=".10"/><circle r="33" fill="#c9a8ff" opacity=".16"/><path d="M-22 27v-34q0-24 22-32q22 8 22 32v34z" fill="#4c4656" stroke="#110e14" stroke-width="2.5"/><path d="M-15 27v-32q0-17 15-24q15 7 15 24v32z" fill="#efe3ff"/><path d="M-15 27v-32q0-17 15-24z" fill="#5a3f33" transform="translate(-15 0) skewY(14) scale(.55 1) translate(6 3)" stroke="#110e14" stroke-width="2"/><path d="M15 27v-32q0-17-15-24z" fill="#5a3f33" transform="translate(15 0) skewY(-14) scale(.55 1) translate(-6 3)" stroke="#110e14" stroke-width="2"/><path d="M-26 27h52v6h-52z" fill="#7d758c" stroke="#110e14" stroke-width="2"/></g>`; },
  clock(e, p, R) { const c = mid(p, half(e)); let t = ''; for (let i = 0; i < 12; i++) t += `<path class="ln" d="M0-27v${i % 3 ? 5 : 8}" stroke="#2b2118" stroke-width="${i % 3 ? 2 : 3.500}" transform="rotate(${i * 30})"/>`; return DRAW.mist(e, p, '#8fd6cf') + DRAW.slabs(e, p, R, '#5f7272') + `<g transform="translate(${f(c.x)} ${f(c.y)})"><circle r="52" fill="#f6dfa4" opacity=".10"/><circle r="41" fill="#f6dfa4" opacity=".16"/><circle r="35" fill="#6e5634" stroke="#120f0c" stroke-width="2.5"/><circle r="29.5" fill="#f1e2bb" stroke="#120f0c" stroke-width="1.5"/>${t}<circle r="13" fill="none" stroke="#a78c5a" stroke-width="1.5"/><path class="ln" d="M0 3V-22M-2 1L12 9" stroke="#2b2118" stroke-width="3" stroke-linecap="round"/><circle r="3.5" fill="#8f2a20"/></g>`; },
  fall(e, p, R) { const c = mid(p, e.span[0] + .05); return DRAW.slabs(e, p, R, '#5b5560', true) + `<g transform="translate(${f(c.x)} ${f(c.y)})"><path d="M-15 20v-26q0-14 15-20q15 6 15 20v26z" fill="#39434c" stroke="#110e14" stroke-width="3"/><path d="M-15 20l7-19 6 9 3-20 6 17 8-13v26z" fill="#bfe6f5" opacity=".8"/></g>`; }
};

// A small round seal near each end of a teleport, with the emblem of whatever takes you.
const seal = (e, t) => { const [c, d] = e.portal, [x, y] = e.at(t); return `<g class="seal ${e.rite ? 'rite' : 'warp'}" data-edge="${e.i}" transform="translate(${f(x)} ${f(y)})"><circle r="30" fill="${c}" opacity=".10"/><circle r="21" fill="${c}" opacity=".16"/><circle r="15" fill="#120f16" stroke="${c}" stroke-width="2"/><path transform="scale(.8) translate(-12 -12)" d="${d}" fill="${c}" fill-rule="evenodd"/></g>`; };
const long = e => { const a = G.nodes[e.from], b = G.nodes[e.to]; return Math.hypot(a.x - b.x, a.y - b.y); };
const teleports = G.edges.filter(e => e.portal), firstRite = teleports.find(e => e.rite), ends = e => [...(e.rite && e !== firstRite ? [] : [Math.min(.3, (e.rite ? 74 : 62) / long(e))]), 1 - Math.min(.3, 46 / long(e))];
BB.ways = {
  NAME, PORTAL, line, open, half, ends, teleports, sm,
  draw(e) { const p = line(e, e.way === 'stairs' ? 6 : 5); return `<g class="way-${e.way}">${DRAW[e.way](e, p, BB.art.rng('way' + e.from + e.to))}</g>`; },
  seals: () => teleports.map(e => ends(e).map(t => seal(e, t)).join('')).join(''),
  // The moving part lives in the light layer above the map, so the map itself never has to be redrawn for it.
  flow: () => teleports.map(e => `<g class="flow ${e.rite ? 'rite' : 'warp'}" stroke="${e.portal[0]}" style="--go:${-(e.i * 7 % 10) / 3}s"><path class="haze" d="${e.d}"/><path class="motes" d="${e.d}"/><path class="motes slow" d="${e.d}"/>${ends(e).map(t => { const [x, y] = e.at(t); return `<g transform="translate(${f(x)} ${f(y)})"><circle class="spin" r="20"/><circle class="spin back" r="25"/></g>`; }).join('')}</g>`).join('')
    + G.edges.filter(e => e.way === 'bridge').map(e => `<g class="coach"><g><path d="M-16-5h15v10h-15zM-1-1h6v2h-6zM5-5h11v3.500h-11zM5 1.500h11v3.500h-11zM16-4.500l4 1-4 1zM16 2l4 1-4 1z"/><circle cx="-8" r="17" opacity=".16"/><animateMotion dur="11s" repeatCount="indefinite" rotate="auto" path="${e.d}" keyPoints="${f(e.span[0])};${f(e.span[1])}" keyTimes="0;1" calcMode="linear"/><animate attributeName="opacity" dur="11s" repeatCount="indefinite" values="0;.9;.9;0" keyTimes="0;.15;.85;1"/></g></g>`).join('')
};
}
