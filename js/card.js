// The Hunter's card: one picture of the player's progress, drawn on this device. It is only shared if the player shares it.
{
const W = 1080, H = 1350, SERIF = "'IM Fell English',Georgia,serif", SANS = "'Alegreya Sans','Segoe UI',sans-serif";
const RANKS = [[0, 'An outsider in Yharnam'], [1, 'Hunter of beasts'], [4, 'Hunter of the Church'], [8, 'Hunter of Hunters'], [13, 'Kin of the cosmos'], [20, 'Slayer of nightmares'], [30, 'Terror of the Old Blood'], [37, 'The hunt itself']];
const grab = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function writer(g) { return (s, x, y, font, color, wide, align = 'left') => { g.font = font; g.textAlign = align; g.fillStyle = color; let size = +font.match(/(\d+)px/)[1]; while (wide && g.measureText(s).width > wide && size > 18) g.font = font.replace(/\d+px/, --size + 'px'); g.fillText(s, x, y); }; }
function draw({ items, found, order, site }, art) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), r = BB.art.rng('card'); c.width = W; c.height = H;
  const count = t => { const a = items.filter(e => e.type === t); return [a.filter(e => found.has(e.id)).length, a.length]; }, slain = count('boss')[0];
  let d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#231a26'); d.addColorStop(.5, '#17131a'); d.addColorStop(1, '#0d0b0c'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(230,215,195,${.1 + r() * .35})`; g.fillRect(r() * W, r() * 620, 1 + r() * 2, 1 + r() * 2); }
  const mx = 838, my = 236; d = g.createRadialGradient(mx, my, 60, mx, my, 430); d.addColorStop(0, '#c4503ab0'); d.addColorStop(.35, '#7a1f1c55'); d.addColorStop(1, '#7a1f1c00'); g.fillStyle = d; g.fillRect(0, 0, W, 720);
  g.save(); g.beginPath(); g.arc(mx, my, 118, 0, 7); g.clip(); d = g.createRadialGradient(mx - 30, my - 40, 10, mx, my, 130); d.addColorStop(0, '#f8dcb4'); d.addColorStop(1, '#c46a4a'); g.fillStyle = d; g.fillRect(mx - 120, my - 120, 240, 240); for (let i = 0; i < 26; i++) { const x = mx - 110 + r() * 220, y = my - 110 + r() * 220, q = 6 + r() * 30; d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, '#7a3a2a55'); d.addColorStop(1, '#7a3a2a00'); g.fillStyle = d; g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.restore();
  const text = writer(g);
  g.shadowColor = '#000c'; g.shadowBlur = 14; text('Yharnam night atlas', 70, 104, `30px ${SERIF}`, '#c9b79c'); text(RANKS.findLast(q => slain >= q[0])[1], 70, 272, `italic 40px ${SERIF}`, '#e0685a', 590); g.shadowBlur = 0;
  // The map: a place glows once something in it is done.
  g.save(); const k = 940 / BB.world[0]; g.translate(70, 352); g.scale(k, k);
  for (const z of BB.zones) { const a = items.filter(e => e.zone === z.id && (e.type === 'boss' || e.type === 'lamp')), part = a.length ? a.filter(e => found.has(e.id)).length / a.length : 0, p = new Path2D(z.d); g.save(); g.translate(5, 14); g.fillStyle = '#0009'; g.fill(p); g.restore(); g.fillStyle = z.pal[0]; g.fill(p); g.globalAlpha = .12 + part * .75; g.fillStyle = z.pal[1]; g.fill(p); g.globalAlpha = .3 + part * .7; g.lineWidth = 4; g.strokeStyle = z.pal[2]; g.stroke(p); g.globalAlpha = 1; }
  for (const e of items) if (found.has(e.id) && (e.type === 'boss' || e.type === 'lamp')) { const [a, b, w, h] = BB.zones.find(z => z.id === e.zone).box; g.beginPath(); g.arc(a + e.x / 100 * w, b + e.y / 100 * h, e.type === 'boss' ? 15 : 9, 0, 7); g.fillStyle = e.type === 'boss' ? '#e2483a' : '#b9c6ff'; g.fill(); }
  g.restore();
  // The fallen, the hardest won in front.
  const fallen = order.filter(i => art.get(i)).slice(-9), n = fallen.length, base = 1118;
  if (n) { const step = Math.min(150, 760 / n), x0 = W / 2 - step * (n - 1) / 2; fallen.map((id, i) => [id, i]).sort((a, b) => Math.abs(b[1] - (n - 1) / 2) - Math.abs(a[1] - (n - 1) / 2)).forEach(([id, i]) => { const m = art.get(id), s = Math.min(220 / m.height, 250 / m.width), w = m.width * s, h = m.height * s, x = x0 + i * step; g.save(); g.shadowColor = '#c2382b'; g.shadowBlur = 16; g.drawImage(m, x - w / 2, base - h, w, h); g.restore(); }); }
  d = g.createLinearGradient(0, base - 70, 0, base + 30); d.addColorStop(0, '#0f0c0d00'); d.addColorStop(1, '#0f0c0d'); g.fillStyle = d; g.fillRect(0, base - 70, W, 100); g.fillStyle = '#0f0c0d'; g.fillRect(0, base + 29, W, H);
  [['boss', 'Prey slaughtered', '#e2483a'], ['lamp', 'Lamps lit', '#b9c6ff'], ['npc', 'Souls met', '#e6d2ab'], ['item', 'Things found', '#9fc7a0']].forEach(([t, label, color], i) => { const [a, b] = count(t), x = 70 + i * 240; text(String(a), x, 1204, `66px ${SERIF}`, '#f4e8d6'); const w = g.measureText(a).width; text(`of ${b}`, x + w + 10, 1204, `26px ${SANS}`, '#a89a88'); text(label, x, 1240, `24px ${SANS}`, '#c9b79c'); g.fillStyle = '#322a27'; g.fillRect(x, 1258, 210, 6); g.fillStyle = color; g.fillRect(x, 1258, 210 * a / b, 6); });
  text(site || 'An unofficial Bloodborne fan guide', 70, 1312, `22px ${SANS}`, '#8f8272'); if (site) text('Unofficial fan guide', W - 70, 1312, `22px ${SANS}`, '#8f8272', 0, 'right');
  g.strokeStyle = '#5a4a3c'; g.lineWidth = 2; g.strokeRect(26, 26, W - 52, H - 52); g.strokeStyle = '#5a4a3c66'; g.strokeRect(36, 36, W - 72, H - 72);
  return c;
}
const file = c => new Promise((ok, no) => { try { c.toBlob(b => b ? ok(b) : no(new Error('No picture')), 'image/png'); } catch (e) { no(e); } });
// Fills the canvas and gives { name(text), file() }. Opened straight from a folder, the browser does not let pictures be
// exported, so the card is then made without them.
BB.card = async o => {
  await Promise.all([`40px 'IM Fell English'`, `italic 40px 'IM Fell English'`, `24px 'Alegreya Sans'`].map(f => document.fonts?.load(f))).catch(() => {});
  const art = new Map(await Promise.all(o.order.slice(-9).map(async i => [i, await grab(`photos/pins-web/${i}.webp`)])));
  let base = draw(o, art); try { base.getContext('2d').getImageData(0, 0, 1, 1); } catch { base = draw(o, new Map()); }
  const g = o.canvas.getContext('2d'); o.canvas.width = W; o.canvas.height = H;
  return {
    name(n) { g.shadowBlur = 0; g.drawImage(base, 0, 0); g.shadowColor = '#000c'; g.shadowBlur = 14; writer(g)(n || 'A nameless hunter', 66, 214, `92px ${SERIF}`, n ? '#f4e8d6' : '#a99c8b', 590); },
    file: () => file(o.canvas)
  };
};
}
