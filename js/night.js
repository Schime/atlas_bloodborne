// What the night looks like: the colours that Insight brings, the lesser Amygdalas, and the fog of the hunt.
// The fog is one small picture of the whole world, redrawn only when progress changes. It moves only while it rolls in or out.
{
const X0 = -100, Y0 = -100, WW = BB.world[0] + 200, HH = BB.world[1] + 200, Q = .25, NS = 'http://www.w3.org/2000/svg', MOON = [1215, 430];
const LEVELS = [
  [0, 'A plain night. The city looks the way everyone sees it.'],
  [1, 'The Doll wakes in the Dream, and you can level up.'],
  [15, "Church servants in Cathedral Ward gain fire and frenzy. Mad Ones haunt Hemwick."],
  [30, 'You can hear the Winter Lanterns singing from afar.'],
  [40, 'In the game, lesser Amygdalas now show themselves on the buildings.'],
  [50, 'The music of the Dream changes.'],
  [60, 'Somewhere, a baby is crying.']
];
// Where the lesser Amygdalas cling: x, y of their feet on the map, width, mirrored, and height above the zone in 3D.
const EYES = 40, WATCHERS = [['cathedral-ward', 826, 962, 118, 0, 96], ['cathedral-ward', 812, 815, 104, 1, 100], ['yahargul', 392, 1530, 112, 1, 70], ['yahargul', 232, 1558, 100, 0, 70]];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// A cloud picture that repeats without seams.
let cloud = null;
function clouds() {
  if (cloud) return cloud; const S = 256, c = sheet(S, S), g = c.getContext('2d'), d = g.createImageData(S, S), r = BB.art.rng('fog'), v = new Float32Array(S * S); let amp = .5;
  for (const n of [4, 8, 16, 32]) {
    const p = Float32Array.from({ length: n * n }, r), s = S / n;
    for (let y = 0; y < S; y++) { const j = y / s | 0, b = y / s - j, v1 = b * b * (3 - 2 * b), k = (j + 1) % n; for (let x = 0; x < S; x++) { const i = x / s | 0, a = x / s - i, u = a * a * (3 - 2 * a), l = (i + 1) % n; v[y * S + x] += amp * ((p[j * n + i] * (1 - u) + p[j * n + l] * u) * (1 - v1) + (p[k * n + i] * (1 - u) + p[k * n + l] * u) * v1); } }
    amp /= 2;
  }
  for (let i = 0; i < v.length; i++) { const t = Math.min(1, Math.max(0, (v[i] - .3) / .34)); d.data[i * 4] = 48 + t * 84; d.data[i * 4 + 1] = 52 + t * 86; d.data[i * 4 + 2] = 64 + t * 88; d.data[i * 4 + 3] = 196 + t * 54; }
  g.putImageData(d, 0, 0); return cloud = c;
}

BB.night = ({ svg, over, host, items, at, found, whole, hid = () => false, changed }) => {
  const veil = svg.querySelector('#veil'); let level = 0, fogOn = false, fog = null, mark = '', view = null, box = null, moon = null, flatTint = null;
  veil.innerHTML = `<g id="fogs"></g><rect id="tint" x="-3000" y="-3000" width="9000" height="8000" fill="#4a0418" opacity="0"/><g id="watchers">${WATCHERS.map(([z, x, y, w, m]) => `<image class="watcher" data-in="${z}" href="${BB.watcher}" width="${w}" height="${w * .774}" transform="translate(${x} ${y})${m ? ' scale(-1 1)' : ''} translate(${-w / 2} ${-w * .774})"/>`).join('')}</g>`;
  const red = () => Math.max(0, (level - 15) / 84);

  // ---------- on phones ----------
  // Three still layers over the ground tiles, moved by the graphics chip alone.
  if (host) {
    box = document.createElement('div'); box.id = 'veils'; flatTint = document.createElement('i'); moon = sheet(150, 150); const g = moon.getContext('2d'), S = 150 / 600; g.setTransform(S, 0, 0, S, (300 - MOON[0]) * S, (300 - MOON[1]) * S);
    const d = g.createRadialGradient(...MOON, 0, ...MOON, 300); for (const [o, c] of [[0, '#ff9468'], [.2, '#dc3a24'], [.225, '#c01a1890'], [1, '#c01a1800']]) d.addColorStop(o, c); g.fillStyle = d; g.fillRect(MOON[0] - 300, MOON[1] - 300, 600, 600);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const z of BB.zones) g.fill(new Path2D(z.d)); // the moon hangs behind the land
    box.append(moon, flatTint); host.append(box);
  }
  const place = (c, x, y, s) => { if (view) c.style.transform = `translate(${view.x + x * view.k}px,${view.y + y * view.k}px) scale(${view.k / s})`; };
  function paint(v) { view = v; if (roll) place(roll.c, X0, Y0, Q); if (!box) return; place(moon, MOON[0] - 300, MOON[1] - 300, .25); for (const c of box.querySelectorAll('.fog')) place(c, X0, Y0, Q); }

  // ---------- fog ----------
  const own = BB.zones.map(z => ({ z, here: items.filter(e => e.zone === z.id) }));
  // The Dream is home and never lies in the mist. Any other place is free once nothing is left to do there.
  const clear = o => o.z.id === 'hunters-dream' || whole(o.z.id);
  function drawFog() {
    const c = sheet(WW * Q, HH * Q), g = c.getContext('2d'), m = sheet(c.width / 4, c.height / 4), t = m.getContext('2d'); // the small one, enlarged, gives soft edges
    t.setTransform(Q / 4, 0, 0, Q / 4, -X0 * Q / 4, -Y0 * Q / 4); t.lineWidth = 26; t.lineJoin = 'round'; for (const o of own) if (fogOn && !clear(o) || hid(o.z.id)) { const p = new Path2D(o.z.d); t.fill(p); t.stroke(p); }
    g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; const p = g.createPattern(clouds(), 'repeat'); p.setTransform(new DOMMatrix([1.3, 0, 0, .8, 40, 20])); g.fillStyle = p; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-out'; g.setTransform(Q, 0, 0, Q, -X0 * Q, -Y0 * Q);
    const hole = (x, y, r, r0) => { for (let i = 0; i < 5; i++) { const a = i * 2.4 + x, q = i ? r * .42 : 0, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q, s = r * (i ? .62 : 1), d = g.createRadialGradient(u, v, 0, u, v, s); d.addColorStop(0, '#000'); d.addColorStop(r0, '#000c'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(u - s, v - s, 2 * s, 2 * s); } };
    const clinic = items.find(e => e.id === 'lamp-1st-floor-sickroom'); if (clinic && fogOn) hole(...at(clinic), 120, .5);
    for (const o of own) for (const e of o.here) if (found.has(e.id)) hole(...at(e), { lamp: 125, boss: 135, npc: 55, item: 50 }[e.type], .5);
    return c;
  }
  // Rolling in and out: puffs of mist grow one after another across the world and uncover the finished picture, which drifts
  // into place behind them. It runs on a canvas of its own, over the flat map or into the 3D fog.
  let roll = null; const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const puffs = (() => { const r = BB.art.rng('puffs'), a = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) { const u = (x + .2 + r() * .6) / 9, v = (y + .2 + r() * .6) / 6; a.push([u * WW * Q, v * HH * Q, (u * .55 + (1 - v) * .2 + r() * .25) * .62, 95 + r() * 40]); } return a; })();
  const puff = sheet(64, 64); { const g = puff.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#000'); d.addColorStop(.55, '#000c'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  function drawRoll() {
    const { c, mask, p } = roll, g = c.getContext('2d'), m = mask.getContext('2d'), w = c.width, h = c.height; m.clearRect(0, 0, w / 2, h / 2);
    for (const [x, y, t, r] of puffs) { const q = Math.min(1, Math.max(0, (p - t) / .38)); if (!q) continue; const s = r * (1 - (1 - q) ** 2) * 1.5, away = (1 - q) * 46; m.globalAlpha = Math.min(1, q * 1.6); m.drawImage(puff, (x - away - s) / 2, (y + away * .3 - s) / 2, s, s); }
    g.globalCompositeOperation = 'copy'; g.drawImage(roll.pic, -(1 - p) * 34, (1 - p) * 8); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(mask, 0, 0, w, h);
    // At the very end everything is covered, also between the puffs.
    if (p > .85) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = (p - .85) / .15; g.drawImage(roll.pic, -(1 - p) * 34, (1 - p) * 8); g.globalAlpha = 1; }
  }
  function endRoll() {
    if (!roll) return; const { c, on } = roll; cancelAnimationFrame(roll.clock); roll = null; if (!on) fog = any() ? drawFog() : null; show(fog, true);
    if (on && !box) { c.classList.add('gone'); setTimeout(() => c.remove(), 900); if (view) place(c, X0, Y0, Q); } else c.remove(); changed();
  }
  function startRoll(on) {
    if (roll) { roll.on = on; if (on) roll.pic = fog = drawFog(); return; }
    const pic = on ? drawFog() : fog; if (!pic) return; fog = pic; const c = sheet(pic.width, pic.height), stays = on ? [] : [...document.querySelectorAll('#stage .fog')]; c.id = 'roll'; roll = { c, on, pic, p: on ? 0 : 1, mask: sheet(c.width / 2, c.height / 2), last: 0, clock: 0 };
    drawRoll(); (box ? moon : over).after(c); c.hidden = !box && svg.style.visibility === 'hidden'; if (view) place(c, X0, Y0, Q);
    // On computers the mist passes over the pins, so it comes up softly before the lasting picture leaves.
    if (!on && !box) { c.classList.add('soft'); setTimeout(() => stays.forEach(f => f.remove()), 260); } else stays.forEach(f => f.remove());
    const tick = t => { const d = Math.min(60, t - (roll.last || t)); roll.last = t; roll.p = Math.max(0, Math.min(1, roll.p + (roll.on ? d / 3200 : -d / 2200))); drawRoll(); changed(); if (roll.p === (roll.on ? 1 : 0)) return endRoll(); roll.clock = requestAnimationFrame(tick); }; roll.clock = requestAnimationFrame(tick);
  }
  function show(c, now) {
    const old = box ? [...box.querySelectorAll('.fog')] : [...veil.querySelectorAll('.fog')]; for (const o of old) { o.classList.remove('in'); setTimeout(() => o.remove(), 1000); } const enter = el => { if (now) { el.style.transition = 'none'; el.classList.add('in'); void el.getBoundingClientRect(); el.style.transition = ''; } else { void el.getBoundingClientRect(); el.classList.add('in'); } };
    if (!c) return;
    if (box) { c.className = 'fog'; moon.after(c); if (view) paint(view); enter(c); return; }
    const im = document.createElementNS(NS, 'image'); im.setAttribute('class', 'fog'); for (const [k, v] of Object.entries({ x: X0, y: Y0, width: WW, height: HH, preserveAspectRatio: 'none', href: c.toDataURL() })) im.setAttribute(k, v);
    veil.querySelector('#fogs').append(im); enter(im);
  }
  const stamp = () => own.map(o => o.here.filter(e => found.has(e.id)).map(e => e.id) + (hid(o.z.id) ? '?' : '')).join();
  // The spoiler shield keeps places in the mist even when the fog of the hunt is off.
  const veiled = () => own.filter(o => hid(o.z.id)).map(o => o.z.id).join(), any = () => fogOn || !!veiled(), markNow = () => fogOn ? stamp() : 'off' + veiled();
  function sync() { const now = markNow(); if (now === mark) return; mark = now; if (roll) { if (fogOn) roll.pic = fog = drawFog(); return; } show(fog = any() ? drawFog() : null); changed(); }

  // ---------- insight ----------
  function tint() {
    const r = red(), m = svg.querySelector('#moon'); (flatTint || veil.querySelector('#tint')).style.opacity = r * .34; if (box) { moon.style.opacity = r; veil.querySelector('#tint').style.display = 'none'; }
    if (m) [['#f6e6c4', '#ffa070'], ['#e2b98a', '#d8301f'], ['#a5553f', '#c41a18'], ['#a5553f', '#c41a18']].forEach(([a, b], i) => { m.children[i].setAttribute('stop-color', mix(a, b, r)); if (i === 2) m.children[i].setAttribute('stop-opacity', .45 + r * .3); });
    veil.querySelector('#watchers').classList.toggle('in', level >= EYES);
  }
  return {
    paint, sync, get fogged() { return fogOn; }, get level() { return level; },
    insight(v) { level = Math.max(0, Math.min(99, Math.round(+v) || 0)); tint(); changed(); return LEVELS.findLast(l => level >= l[0])[1]; },
    // rolling: the player switched it, so it is worth watching.
    fog(on, rolling) { if (fogOn === !!on) return; fogOn = !!on; if (!rolling || calm.matches) { endRoll(); return sync(); } mark = markNow(); startRoll(fogOn); },
    // Finishes at once, before the view changes between 2D and 3D.
    settle: endRoll,
    left: () => own.filter(o => !clear(o)).length,
    // The live drawing took over from the tiles, so the layers go into it as well.
    unlite() { endRoll(); box?.remove(); box = moon = flatTint = null; veil.querySelector('#tint').style.display = ''; tint(); show(fog); },
    // For the 3D view.
    now: () => ({ red: red(), eyes: level >= EYES, fog: roll ? roll.c : fog, moving: !!roll })
  };
};
Object.assign(BB.night, { LEVELS, WATCHERS, EYES, area: [X0, Y0, WW, HH] });
}
