// Tonight's hunt: which bosses can be hunted in which part of the night, and the shortest order for the chosen ones.
{
// The night goes through these parts in order. Inside a part the way decides who comes first.
const PARTS = [
  ['Evening', ['cleric-beast', 'father-gascoigne', 'blood-starved-beast', 'darkbeast-paarl', 'witch-of-hemwick', 'vicar-amelia']],
  ['The labyrinth', ['undead-giant', 'merciless-watcher', 'watchdog-of-the-old-lords', 'keeper-of-the-old-lords', 'pthumerian-descendant', 'beast-possessed-soul', 'bloodletting-beast', 'pthumerian-elder', 'forgotten-madman', 'brainsucker', 'maneater-boar']],
  ['Night', ['martyr-logarius', 'shadow-of-yharnam', 'rom-the-vacuous-spider']],
  ['Blood moon', ['celestial-emissary', 'ebrietas-daughter-of-the-cosmos', 'amygdala']],
  ['The deep labyrinth', ['loran-silverbeast', 'abhorrent-beast', 'loran-darkbeast', 'yharnam-pthumerian-queen']],
  ['The Old Hunters', ['ludwig-the-holy-blade', 'laurence-the-first-vicar', 'living-failures', 'lady-maria-of-the-astral-clocktower', 'orphan-of-kos']],
  ["Yahar'gul", ['the-one-reborn']],
  ['Nightmare', ['micolash-host-of-the-nightmare', 'mergos-wet-nurse']],
  ['The last of the Dream', ['gehrman-the-first-hunter', 'moon-presence']]
].map(([name, a]) => ({ name, ids: a.map(s => 'boss-' + s) }));
// Who has to fall before this one can be reached.
const FIRST = Object.fromEntries(Object.entries({
  'blood-starved-beast': 'father-gascoigne', 'darkbeast-paarl': 'blood-starved-beast', 'witch-of-hemwick': 'father-gascoigne', 'vicar-amelia': 'father-gascoigne', 'martyr-logarius': 'vicar-amelia', 'shadow-of-yharnam': 'vicar-amelia', 'rom-the-vacuous-spider': 'shadow-of-yharnam',
  'celestial-emissary': 'rom-the-vacuous-spider', 'ebrietas-daughter-of-the-cosmos': 'celestial-emissary', amygdala: 'rom-the-vacuous-spider', 'the-one-reborn': 'rom-the-vacuous-spider', 'micolash-host-of-the-nightmare': 'the-one-reborn', 'mergos-wet-nurse': 'micolash-host-of-the-nightmare', 'gehrman-the-first-hunter': 'mergos-wet-nurse', 'moon-presence': 'gehrman-the-first-hunter',
  'ludwig-the-holy-blade': 'vicar-amelia', 'laurence-the-first-vicar': 'ludwig-the-holy-blade', 'living-failures': 'ludwig-the-holy-blade', 'lady-maria-of-the-astral-clocktower': 'living-failures', 'orphan-of-kos': 'lady-maria-of-the-astral-clocktower',
  ...Object.fromEntries(PARTS[1].ids.map(i => [i.slice(5), 'blood-starved-beast'])), 'loran-silverbeast': 'amygdala', 'abhorrent-beast': 'amygdala', 'loran-darkbeast': 'amygdala', 'yharnam-pthumerian-queen': 'bloodletting-beast'
}).map(([a, b]) => ['boss-' + a, 'boss-' + b]));

// The cheapest order. cost(a, b) is the way from boss a to boss b; a is null for the first one.
function order(ids, way) {
  const costs = new Map(), cost = (a, b) => { const k = a + '>' + b; let c = costs.get(k); if (c === undefined) costs.set(k, c = way(a, b)); return c; };
  const want = new Set(ids); let ends = new Map([[null, { cost: 0 }]]);
  for (const p of PARTS) {
    const a = p.ids.filter(i => want.has(i)), n = a.length; if (!n) continue;
    const need = a.map(i => { let f = FIRST[i]; while (f && !a.includes(f)) f = FIRST[f]; return a.indexOf(f); }), best = Array.from({ length: 1 << n }, () => []);
    a.forEach((id, i) => { if (need[i] < 0) for (const [was, e] of ends) { const c = e.cost + cost(was, id), o = best[1 << i][i]; if (!o || c < o.cost) best[1 << i][i] = { cost: c, last: e, id }; } });
    for (let m = 1; m < 1 << n; m++) for (let i = 0; i < n; i++) { const e = best[m][i]; if (!e) continue;
      for (let j = 0; j < n; j++) { if (m >> j & 1 || need[j] >= 0 && !(m >> need[j] & 1)) continue; const c = e.cost + cost(a[i], a[j]), t = m | 1 << j, o = best[t][j]; if (!o || c < o.cost) best[t][j] = { cost: c, last: e, id: a[j] }; } }
    ends = new Map(a.map((id, i) => [id, best[(1 << n) - 1][i]]).filter(e => e[1]));
  }
  const path = []; for (let e = [...ends.values()].reduce((x, y) => y.cost < x.cost ? y : x); e?.id; e = e.last) path.unshift(e.id); return path;
}
// Everyone who has to fall before these, earliest first, up to those already done.
function before(ids, done) { const out = new Set(); for (const id of ids) for (let f = FIRST[id]; f && !done(f); f = FIRST[f]) out.add(f); const all = PARTS.flatMap(p => p.ids); return all.filter(i => out.has(i) && !ids.includes(i)); }
BB.hunts = { PARTS, FIRST, order, before };
}
