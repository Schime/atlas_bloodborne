// The player's progress: what is defeated, met, lit or collected, and the journey step. Everything that must survive goes
// through here, so a database only has to be connected in this one file. Saved in the browser as
//   { v: 1, marks: { "<entry id>": { on, at } }, place: { id, at } }     at = when it was changed, in milliseconds
// Unticked entries stay as on: false, so that merging with another tab or device does not bring an old tick back.
// To connect accounts: merge(what the server has) after signing in, then send dump() whenever watch() calls.
BB.store = (() => {
  const KEY = 'atlas-progress', found = new Set(), watchers = new Set(), blank = () => ({ v: 1, marks: {}, place: null });
  let data = blank();
  const time = t => Number.isFinite(t) && t >= 0 ? Math.min(t, Date.now() + 6e4) : 0;
  // Never trust what was saved: a damaged or strange record keeps its good parts.
  const clean = d => { const r = blank(); if (!d || typeof d !== 'object') return r;
    for (const [id, m] of Object.entries(d.marks && typeof d.marks === 'object' ? d.marks : {})) if (/^[a-z]+-[\w-]{1,80}$/.test(id) && m && typeof m === 'object') r.marks[id] = { on: m.on === true, at: time(m.at) };
    if (d.place && typeof d.place.id === 'string') r.place = { id: d.place.id, at: time(d.place.at) }; return r; };
  // The newer change wins. At the same moment, a tick wins over no tick.
  const join = (a, b) => { const r = { v: 1, marks: { ...a.marks }, place: a.place };
    for (const [id, m] of Object.entries(b.marks)) { const o = r.marks[id]; if (!o || m.at > o.at || m.at === o.at && m.on) r.marks[id] = m; }
    if (b.place && (!a.place || b.place.at > a.place.at)) r.place = b.place; return r; };
  const read = () => { let raw = null; try { raw = localStorage.getItem(KEY); return raw ? clean(JSON.parse(raw)) : null; } catch { try { if (raw) localStorage.setItem(KEY + '-damaged', raw); } catch {} return null; } };
  let saving = true; const write = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return saving = true; } catch { return saving = false; } };
  try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); } catch { saving = false; }
  const fill = () => { found.clear(); for (const [id, m] of Object.entries(data.marks)) if (m.on) found.add(id); };
  const take = d => { const was = JSON.stringify(data); data = join(data, d); fill(); return JSON.stringify(data) !== was; };
  const tell = mine => { for (const f of watchers) f(mine); };
  // Another tab may have saved in the meantime, so its changes are read before writing.
  const commit = change => { const d = read(); if (d) take(d); change(); fill(); write(); tell(true); };
  const saved = read();
  if (saved) data = saved; else { // progress from before this file existed
    try { const old = JSON.parse(localStorage.getItem('atlas-found')); if (Array.isArray(old)) data = clean({ marks: Object.fromEntries(old.map(id => [id, { on: true, at: 1 }])) }); if (Object.keys(data.marks).length) write(); } catch {}
  }
  fill();
  addEventListener('storage', e => { if (e.key !== KEY) return; const d = read(); if (d && take(d)) tell(false); });
  // Copies made before a reset. Three are kept: the newest, and the two fullest of the others, so that a few test ticks never push out a real playthrough.
  const COPIES = KEY + '-copies', goodCopy = c => c && Array.isArray(c.ticks) && Number.isFinite(c.at);
  const copies = () => { try { const a = JSON.parse(localStorage.getItem(COPIES)); return Array.isArray(a) ? a.filter(goodCopy) : []; } catch { return []; } };
  const keep = a => { try { localStorage.setItem(COPIES, JSON.stringify(a)); return true; } catch { return false; } };
  // Later than anything known, even when the clock was set back.
  const now = at => Math.max(Date.now(), (at || 0) + 1);
  return {
    found, get place() { return data.place?.id ?? null; },
    // One id or a list of them.
    mark(ids, on) { commit(() => { for (const id of [].concat(ids)) data.marks[id] = { on: !!on, at: now(data.marks[id]?.at) }; }); },
    setPlace(id) { commit(() => data.place = { id, at: now(data.place?.at) }); },
    // false when the browser refuses to save, for example with storage blocked.
    get saving() { return saving; },
    copies,
    // What a copy or a saved file holds. extra: anything else the page wants back.
    pack: extra => ({ v: 1, at: Date.now(), ticks: [...found], place: data.place?.id || null, ...extra }),
    // Clears the ticks and the journey step, but only once a copy is safely kept.
    reset(extra) {
      const d = read(); if (d) take(d); const c = this.pack(extra), old = copies().sort((a, b) => b.ticks.length - a.ticks.length).slice(0, 2);
      if (!keep([c, ...old.sort((a, b) => b.at - a.at)])) return null;
      commit(() => { for (const [id, m] of Object.entries(data.marks)) if (m.on) data.marks[id] = { on: false, at: now(m.at) }; data.place = { id: '', at: now(data.place?.at) }; }); return c;
    },
    // Adds a copy to the progress. It only ever adds, so it cannot lose anything.
    restore(c) { commit(() => { for (const id of c.ticks) if (!found.has(id)) data.marks[id] = { on: true, at: now(data.marks[id]?.at) }; if (!data.place?.id && c.place) data.place = { id: c.place, at: now(data.place?.at) }; }); if (saving) keep(copies().filter(o => o.at !== c.at)); },
    dump: () => JSON.parse(JSON.stringify(data)),
    merge(d) { const changed = take(clean(d)); if (changed) { write(); tell(false); } return changed; },
    // f(mine) runs after every change; mine is false when it came from another tab or device.
    watch(f) { watchers.add(f); return () => watchers.delete(f); }
  };
})();
