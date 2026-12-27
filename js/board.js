// The flat map on phones. A phone's graphics memory cannot hold the whole drawing as live shapes: the map went black
// whenever it ran out. So the ground is turned into small picture tiles, drawn only where the screen looks. A coarse
// set covering the whole world always lies underneath, so there is never a hole. Pins and names stay live above it.
{
const X0 = -400, Y0 = -300, WW = BB.world[0] + 800, HH = BB.world[1] + 600, SIZE = 512, KEEP = 44;
// Pixels per map unit of each set of tiles. The first one is the coarse set and is never thrown away.
const LEVELS = [.8, 1.5, 2.6, 4.4, 7];
BB.board = ({ stage, before, art, roads, look, moved }) => {
  const box = document.createElement('div'), cv = document.createElement('canvas'), gl = document.createElement('canvas');
  box.id = 'board'; box.setAttribute('aria-hidden', true); box.append(cv, gl); before.before(box);
  const g = cv.getContext('2d', { alpha: false }), m = gl.getContext('2d'), pad = document.createElement('canvas'), t = pad.getContext('2d', { willReadFrequently: true }); pad.width = pad.height = SIZE;
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), tiles = new Map(), DPR = Math.min(2.5, devicePixelRatio || 1), GDPR = Math.min(1.25, DPR);
  const lines = roads.map(r => ({ ...r, path: new Path2D(r.d) })), tip = new Path2D('M10 0l-16-9l5 9l-5 9z');
  let img = null, turn = 0, view = null, w = 0, h = 0, hidden = false, busy = false, wait = 0, quiet = 0, clock = 0;

  // ---------- tiles ----------
  const lod = k => k < .62 ? 'far' : k < .9 ? 'mid' : 'near';
  const level = k => { const i = LEVELS.findIndex(l => l >= k * DPR * .8); return i < 0 ? LEVELS.length - 1 : i; };
  const name = (l, d, x, y) => `${l}/${l ? d : 'far'}/${x}/${y}`;
  function range(l) {
    const s = SIZE / LEVELS[l], q = view, a = (0 - q.x) / q.k - X0, b = (0 - q.y) / q.k - Y0;
    return { s, x0: Math.max(0, Math.floor(a / s)), y0: Math.max(0, Math.floor(b / s)), x1: Math.min(Math.ceil(WW / s) - 1, Math.floor((a + w / q.k) / s)), y1: Math.min(Math.ceil(HH / s) - 1, Math.floor((b + h / q.k) / s)) };
  }
  function draw(l, d, x, y) {
    const u = LEVELS[l]; t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.clearRect(0, 0, SIZE, SIZE);
    t.drawImage(img, -x * SIZE, -y * SIZE, WW * u, HH * u);
    if (!look().roads) return;
    t.setTransform(u, 0, 0, u, -X0 * u - x * SIZE, -Y0 * u - y * SIZE); t.lineCap = 'round';
    const near = d === 'near' && l, far = !l || d === 'far';
    for (const r of lines) {
      if (r.inside && !far) { t.globalAlpha = near ? .35 : .6; t.setLineDash([]); t.strokeStyle = '#0b090a'; t.lineWidth = near ? 5 : 8; t.stroke(r.path); t.globalAlpha = 1; t.setLineDash(r.dash); t.strokeStyle = r.color; t.lineWidth = near ? 2.5 : 4; t.stroke(r.path); }
      if (r.arrow && !(r.inside && far)) { t.save(); t.globalAlpha = 1; t.translate(...r.m); t.rotate(r.arrow.a); t.fillStyle = r.color; t.fill(tip); t.restore(); }
    }
  }
  // The next missing tile, nearest to the middle of the screen first: the coarse set, then the sharp one.
  function next() {
    const l = level(view.k), d = lod(view.k), find = (l, all) => {
      const r = range(l), cx = (w / 2 - view.x) / view.k - X0, cy = (h / 2 - view.y) / view.k - Y0; let best = null, far = 1e9;
      if (all) { r.x0 = r.y0 = 0; r.x1 = Math.ceil(WW / r.s) - 1; r.y1 = Math.ceil(HH / r.s) - 1; }
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { if (tiles.has(name(l, d, x, y))) continue; const q = Math.hypot((x + .5) * r.s - cx, (y + .5) * r.s - cy); if (q < far) { far = q; best = [l, d, x, y]; } }
      return best;
    };
    return find(0) || (l && performance.now() >= quiet ? find(l) : null) || find(0, true);
  }
  async function work() {
    if (busy || !img || !view || hidden) return; busy = true; const mine = turn, src = img, stale = () => mine !== turn || src !== img;
    try {
      for (let n; !stale() && !hidden && (n = next());) {
        draw(...n); const pic = await createImageBitmap(pad); if (stale()) { pic.close(); break; }
        tiles.set(name(...n), pic); trim(); show(); await new Promise(r => setTimeout(r, 4));
      }
    } catch (e) { console.error(e); } finally { busy = false; }
    if (stale()) work();
  }
  function trim() { let n = 0; for (const k of tiles.keys()) if (k[0] !== '0') n++; for (const [k, p] of tiles) { if (n <= KEEP) break; if (k[0] !== '0') { p.close(); tiles.delete(k); n--; } } }
  const sky = g.createLinearGradient(-3000, 0, 6000, 0); sky.addColorStop(0, '#1a1c24'); sky.addColorStop(.58, '#1d151b'); sky.addColorStop(1, '#2a1626');
  function show() {
    if (!view || !w) return; const q = view, l = level(q.k), d = lod(q.k);
    g.setTransform(q.k * DPR, 0, 0, q.k * DPR, q.x * DPR, q.y * DPR); g.fillStyle = sky; g.fillRect(-q.x / q.k, -q.y / q.k, w / q.k, h / q.k); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i <= l; i++) {
      const r = range(i), px = v => Math.round(((v + X0) * q.k + q.x) * DPR), py = v => Math.round(((v + Y0) * q.k + q.y) * DPR);
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
        const n = name(i, d, x, y), p = tiles.get(n); if (!p) continue; if (i === l && i) { tiles.delete(n); tiles.set(n, p); }
        const a = px(x * r.s), b = py(y * r.s); g.drawImage(p, a, b, px((x + 1) * r.s) - a, py((y + 1) * r.s) - b);
      }
    }
  }

  // ---------- moving lights of the teleports ----------
  const flows = BB.ways.teleports.map(e => ({ rite: e.rite, color: e.portal[0], path: new Path2D(e.d), go: e.i * 7 % 10 / 3, ends: BB.ways.ends(e).map(t => e.at(t)) })), first = flows.find(f => f.rite);
  const coaches = BB.graph.edges.filter(e => e.way === 'bridge'), coach = new Path2D('M-16-5h15v10h-15zM-1-1h6v2h-6zM5-5h11v3.500h-11zM5 1.500h11v3.500h-11zM16-4.500l4 1-4 1zM16 2l4 1-4 1z');
  function lights(now) {
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, gl.width, gl.height); const o = look(); if (!view || !o.roads) return;
    const q = view, d = lod(q.k), s = calm.matches ? 0 : now / 1000, z = GDPR; m.setTransform(q.k * z, 0, 0, q.k * z, q.x * z, q.y * z); m.lineCap = 'round';
    const line = (p, width, alpha, dash, off) => { m.lineWidth = width; m.globalAlpha = alpha; m.setLineDash(dash); m.lineDashOffset = off; m.stroke(p); };
    if (o.warps) for (const f of flows) {
      if (f.rite && f !== first && d !== 'near') continue;
      const a = f.rite ? .28 : d === 'near' ? .5 : .85, run = (s + f.go) * 34.1; m.strokeStyle = f.color;
      line(f.path, 11, f.rite ? .04 : d === 'near' ? .05 : .07, [], 0); line(f.path, d === 'far' ? 7 : 5, a, [.1, 34], -run / 3.4); if (d !== 'far') line(f.path, 2.6, f.rite ? .28 : .6, [.1, 34], 17 - run / 5.1);
      if (d === 'far' || f.rite && d === 'mid') continue;
      for (const [x, y] of f.ends) { const ring = r => { const p = new Path2D(); p.arc(x, y, r, 0, 6.2832); return p; }; line(ring(20), 1.8, .75, [9, 7], -s * 125.7 / 14); line(ring(25), 1, .75, [2, 9], s * 157 / 22); }
    }
    if (!calm.matches) for (const e of coaches) { const p = s / 11 % 1, u = e.span[0] + (e.span[1] - e.span[0]) * p, [x, y] = e.at(u), [a, b] = e.at(u + .01); m.save(); m.translate(x, y); m.rotate(Math.atan2(b - y, a - x)); m.fillStyle = '#d8ecff'; m.globalAlpha = .9 * Math.min(1, p / .15, (1 - p) / .15); m.fill(coach); m.globalAlpha *= .16; m.beginPath(); m.arc(-8, 0, 17, 0, 6.2832); m.fill(); m.restore(); }
  }
  let last = 0; const tick = now => { clock = requestAnimationFrame(tick); if (now - last < 48) return; last = now; lights(now); };
  const run = () => { cancelAnimationFrame(clock); clock = 0; if (!hidden && !calm.matches) clock = requestAnimationFrame(tick); };
  calm.addEventListener('change', run); run();
  cv.addEventListener('contextrestored', () => show());

  const api = {
    // Draws the map for a view. Sharp tiles are made once the map has rested for a moment.
    paint(v) {
      const a = stage.clientWidth, b = stage.clientHeight; if (a !== w || b !== h) { w = a; h = b; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); gl.width = Math.round(w * GDPR); gl.height = Math.round(h * GDPR); }
      view = { ...v }; quiet = performance.now() + 90; show(); lights(performance.now()); clearTimeout(wait); wait = setTimeout(work, 95);
    },
    fade(v) { box.style.visibility = v > 0 ? '' : 'hidden'; box.style.opacity = v < 1 ? v : ''; const was = hidden; hidden = v <= 0; if (hidden === was) return; if (hidden) for (const [k, p] of tiles) if (k[0] !== '0') { p.close(); tiles.delete(k); } run(); if (!hidden) work(); },
    // Reads the drawing again, after the paths were switched on or off.
    load() {
      const mine = ++turn, i = new Image(); i.onload = () => { if (mine !== turn) return; for (const p of tiles.values()) p.close(); tiles.clear(); img = i; moved?.(); work(); };
      i.onerror = () => { if (mine === turn && !img) { cancelAnimationFrame(clock); hidden = true; box.remove(); api.fail(); } };
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${WW}" height="${HH}" viewBox="${X0} ${Y0} ${WW} ${HH}">${art(look().roads)}</svg>`);
    },
    fail() {}, stats: () => ({ tiles: tiles.size, busy, img: !!img })
  };
  return api;
};
}
