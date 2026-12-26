// Joins ids that name the same thing in different data files, and nudges pins that landed on top of each other.
{
const ids = new Set(BB.entries.map(e => e.id)), all = [...ids];
const alias = { 'npc-annalise-queen-of-the-vilebloods': 'npc-annalise', 'npc-plain-doll': 'npc-the-plain-doll', 'npc-saint-adeline': 'npc-adeline', 'boss-ludwig': 'boss-ludwig-the-holy-blade', 'boss-ludwig-the-accursed': 'boss-ludwig-the-holy-blade', 'boss-the-witch-of-hemwick': 'boss-witch-of-hemwick', 'item-one-third-of-umbilical-cord': 'item-umbilical-cord-1' };
const fix = i => { if (ids.has(i)) return i; if (ids.has(alias[i])) return alias[i]; const m = all.filter(x => x.startsWith(i + '-') || i.startsWith(x + '-')); return m.length === 1 ? m[0] : null; };
BB.fixId = fix;
for (const e of BB.entries) e.related = [...new Set((e.related || []).map(fix).filter(i => i && i !== e.id))];
for (const s of BB.journey || []) s.entries = [...new Set((s.entries || []).map(fix).filter(Boolean))];
for (const z of BB.zones) {
  const p = BB.entries.filter(e => e.zone === z.id), sx = z.box[2] / 100, sy = z.box[3] / 100, gap = 27, marks = Object.values({ ...z.landmarks, ...(BB.extraLandmarks || {})[z.id] });
  const push = (a, bx, by, w) => { let dx = (a.x - bx) * sx, dy = (a.y - by) * sy, d = Math.hypot(dx, dy); if (d >= gap) return 0; if (!d) { dx = 1; dy = .6; d = 1.2; } const m = (gap - d) * w / d; return [dx * m / sx, dy * m / sy]; };
  const mv = (a, v) => { a.x = Math.max(11, Math.min(89, a.x + v[0])); a.y = Math.max(11, Math.min(89, a.y + v[1])); };
  for (let n = 0; n < 60; n++) for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < i; j++) { const v = push(p[i], p[j].x, p[j].y, .5); if (v) { mv(p[i], v); mv(p[j], [-v[0], -v[1]]); } }
    for (const m of marks) { const v = push(p[i], m[0], m[1], .5); if (v) mv(p[i], v); }
  }
}
}
