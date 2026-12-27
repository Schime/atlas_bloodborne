// The spoiler shield: hides whatever the player cannot have reached yet. It follows the ticks (js/zones.js).
// A thing is hidden while it still has to wait for something else, and a place while nothing in it can be done.
// Texts are looked through as well, because one entry often names another. Their real wording is kept and comes back.
BB.shield = (items, track) => {
  const zone = Object.fromEntries(BB.zones.map(z => [z.id, z])), by = Object.fromEntries(items.map(e => [e.id, e])), peeked = new Set(), kept = new WeakMap(); let on = false, re = null;
  // What bosses and a few items are called when a text does not use the full name.
  const SHORT = { 'boss-vicar-amelia': ['Vicar Amelia', 'Amelia'], 'boss-shadow-of-yharnam': ['Shadows of Yharnam', 'the Shadows', 'The Shadows'], 'boss-rom-the-vacuous-spider': ['Vacuous Spider', 'Rom'], 'boss-the-one-reborn': ['One Reborn'], 'boss-micolash-host-of-the-nightmare': ['Micolash'], 'boss-mergos-wet-nurse': ['Wet Nurse', "Mergo's", 'Mergo'], 'boss-moon-presence': ['Moon Presence'], 'boss-ebrietas-daughter-of-the-cosmos': ['Ebrietas'], 'boss-martyr-logarius': ['Logarius'], 'boss-ludwig-the-holy-blade': ['Ludwig'], 'boss-laurence-the-first-vicar': ['Laurence'], 'boss-lady-maria-of-the-astral-clocktower': ['Lady Maria', 'Maria'], 'boss-orphan-of-kos': ['Orphan', 'Kos'], 'boss-amygdala': ['Amygdalas', 'Amygdala'], 'boss-darkbeast-paarl': ['Paarl'], 'boss-blood-starved-beast': ['Blood-starved Beast'], 'boss-witch-of-hemwick': ['Hemwick'], 'item-tiny-music-box': ['music box'] };
  const PLACE = { cainhurst: ['Cainhurst'], yahargul: ["Yahar'gul", 'Yahargul', 'Unseen Village'], hemwick: ['Hemwick'], 'nightmare-mensis': ['Mensis', "Mergo's Loft"], 'nightmare-frontier': ['the Frontier'], byrgenwerth: ['Byrgenwerth'], 'forbidden-woods': ['Forbidden Woods'], 'research-hall': ['Astral Clocktower'], 'cathedral-ward': ['Oedon Chapel', 'Grand Cathedral'] };
  const hidesZone = z => on && !peeked.has(z) && !items.some(e => e.zone === z && ['found', 'now'].includes(track.of(e.id).is));
  const hides = id => { if (!on || !by[id] || peeked.has(id) || peeked.has(by[id].zone)) return false; const s = track.of(id).is; return s === 'later' || s === 'lost' && hidesZone(by[id].zone); };
  const quote = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function read() {
    re = null; if (!on) return; const no = new Set(), yes = []; const add = (n, items) => { if (n && (!items || /\S\s+\S/.test(n))) no.add(n); };
    for (const e of items) if (hides(e.id)) { add(e.name, e.type !== 'boss'); if (e.type === 'boss') add(e.name.split(',')[0]); (SHORT[e.id] || []).forEach(n => add(n)); } else yes.push(e.name);
    for (const z of BB.zones) if (hidesZone(z.id)) { add(z.name); (PLACE[z.id] || []).forEach(n => add(n)); Object.keys(z.landmarks).forEach(n => add(n, true)); } else yes.push(z.name, ...Object.keys(z.landmarks));
    // A name that is part of something already known stays.
    const open = yes.join('\n'), words = [...no].filter(n => !new RegExp(`(^|[^\\w])${quote(n)}($|[^\\w])`, 'm').test(open)).sort((a, b) => b.length - a.length);
    if (words.length) re = new RegExp(`(?<![\\w'])(?:${words.map(quote).join('|')})(?!\\w)`, 'g');
  }
  function cover(node) {
    const now = node.nodeValue, was = kept.get(node), raw = was && was.out === now ? was.raw : now, out = re ? raw.replace(re, '?????') : raw;
    if (out !== raw) kept.set(node, { raw, out }); else kept.delete(node); if (out !== now) node.nodeValue = out;
  }
  function look(root) { if (root.nodeType === 3) return cover(root); if (root.nodeType !== 1) return; const w = document.createTreeWalker(root, 4); while (w.nextNode()) cover(w.currentNode); }
  const seen = [], eye = new MutationObserver(l => { if (!on) return; for (const m of l) if (m.type === 'characterData') cover(m.target); else m.addedNodes.forEach(look); });
  const KIND = { boss: 'a boss you have not met yet', npc: 'someone you have not met yet', lamp: 'a lamp further on', item: 'something you have not found yet' };
  return {
    get on() { return on; }, set(v) { on = !!v; peeked.clear(); read(); }, hides, hidesZone,
    peek(id) { peeked.add(id); read(); },
    name: e => hides(e.id) ? KIND[e.type] : e.name,
    // Hidden things whose name, or a full word of it, was typed: whoever types that knows it already.
    known: q => !on ? [] : items.filter(e => hides(e.id) && [e.name, e.name.split(',')[0], ...(SHORT[e.id] || [])].some(n => n.toLowerCase().replace(/^the /, '') === q.replace(/^the /, ''))),
    // Panels to look through, now and whenever they change.
    watch(...a) { for (const r of a) { seen.push(r); eye.observe(r, { childList: true, characterData: true, subtree: true }); } },
    refresh() { read(); seen.forEach(look); }
  };
};
