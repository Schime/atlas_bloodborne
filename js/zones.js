// Progress in each zone: what can be done now, what has to wait and for what, and what is about to be lost.
{
const W = BB.when, by = Object.fromEntries(BB.entries.map(e => [e.id, e]));
// Every entry's conditions, as lists of alternatives. A boss also waits for the boss before it.
const needs = {}; for (const e of BB.entries) needs[e.id] = [W.early[e.id] ?? W.zones[e.zone], W.after[e.id], BB.hunts.FIRST[e.id]].filter(Boolean).flatMap(s => s.split(' ')).map(s => s.split('|'));
BB.tracker = found => {
  let done, state;
  // Whoever has beaten Rom has also beaten what comes before, ticked or not.
  function read() {
    done = new Set(); const add = id => { if (done.has(id)) return; done.add(id); for (const a of needs[id] || []) if (a.length === 1) add(a[0]); }; for (const id of found) if (by[id]) add(id);
    state = {}; for (const e of BB.entries) look(e.id);
  }
  // found, now, later (why: what is missing), or lost (its chance has passed)
  function look(id) {
    if (state[id]) return state[id]; const s = state[id] = { is: 'later', why: null }; if (found.has(id)) { s.is = 'found'; return s; }
    const end = W.before[id]; if (end && done.has(end)) { s.is = 'lost'; s.why = end; return s; }
    for (const a of needs[id]) { if (a.some(i => done.has(i))) continue; const open = a.filter(i => look(i).is !== 'lost'); if (!open.length) { s.is = 'lost'; s.why = a[0]; return s; } s.why ||= open.find(i => look(i).is === 'now') || open[0]; }
    if (!s.why) { s.is = 'now'; s.ends = end || null; } return s;
  }
  read();
  const of = id => state[id], inZone = z => BB.entries.filter(e => e.zone === z);
  return {
    read, of,
    zone(z) { const g = { found: [], now: [], later: [], lost: [] }; for (const e of inZone(z)) g[state[e.id].is].push(e); const all = inZone(z).length, left = g.now.length + g.later.length; return { ...g, all, left, share: g.found.length / all, complete: !left && g.found.length > 0 }; },
    // The first thing to do towards an entry that has to wait, and how many things lie between.
    towards(id) { const path = []; for (let i = id; i && state[i].is === 'later' && path.length < 40; i = state[i].why) path.push(state[i].why); return { id: path.at(-1), steps: path.length }; },
    // Everything that can still be had, but not after this.
    loses(id) { if (found.has(id)) return []; const was = state, t = BB.tracker(new Set([...found, id])); return BB.entries.filter(e => e.id !== id && was[e.id].is !== 'found' && was[e.id].is !== 'lost' && t.of(e.id).is === 'lost'); },
    // Everything ticked, and everything that must have come before it.
    must: () => [...done],
    // Not ticked, although something ticked could not have been done without it.
    behind: z => inZone(z).filter(e => done.has(e.id) && !found.has(e.id)),
    snapshot: () => Object.fromEntries(Object.entries(state).map(([k, s]) => [k, s.is]))
  };
};
BB.tracker.needs = needs;
}
