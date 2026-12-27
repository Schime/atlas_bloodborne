// Shared by the flat map and the 3D one: which names fit, which pin a tap means, double taps, and gliding after a swipe.
{
const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// Names are placed in order of importance. Each tries its spots in turn and stays hidden when none is free.
// name: { w, h, spots: [[x, y centre]...] }. blocks: boxes to keep clear. dots: pins as [x, y, r, important].
BB.tidy = (names, { view, blocks = [], dots = [], slack = 1 }) => {
  const taken = [...blocks];
  return names.map(n => {
    let best = null, least = slack + 1;
    for (const [x, y] of n.spots) {
      const b = [x - n.w / 2, y - n.h / 2, x + n.w / 2, y + n.h / 2], out = !hits(b, view);
      if (!out && (b[0] < view[0] || b[1] < view[1] || b[2] > view[2] || b[3] > view[3]) || taken.some(t => hits(b, t))) continue;
      let cost = 0; if (!n.top) for (const d of dots) if (d[0] + d[2] > b[0] && d[0] - d[2] < b[2] && d[1] + d[2] > b[1] && d[1] - d[2] < b[3]) { cost += d[3] ? 9 : 1; if (cost >= least) break; }
      if (cost < least) { least = cost; best = [x, y, b]; if (!cost) break; }
    }
    if (best) taken.push(best[2]); return best;
  });
};
// Pins a tap at p could mean, nearest first. More than one only when they lie too close together to tell apart.
BB.near = (pins, p, touch) => {
  const a = pins.map(q => ({ ...q, d: Math.hypot(q.x - p[0], q.y - p[1]) })).filter(q => q.d <= (touch ? Math.max(q.r + 8, 18) : q.r + 2)).sort((x, y) => x.d - y.d);
  return a.filter(q => q.d <= a[0].d + (touch ? 8 : 3)).slice(0, 8);
};
// A tap on open ground waits a moment, in case a second one makes it a double tap.
BB.taps = () => { let last = null, wait = 0; const cancel = () => { clearTimeout(wait); last = null; };
  return { cancel, hold() { clearTimeout(wait); }, tap(p, now, one, two) { const twice = last && now - last.t < 320 && Math.hypot(p[0] - last.p[0], p[1] - last.p[1]) < 32; cancel(); if (twice) return two(); last = { t: now, p }; wait = setTimeout(() => { last = null; one(); }, 270); } }; };
// Speed of a swipe over its last moments, in pixels per millisecond.
BB.swipe = () => { let a = [];
  return { start() { a = []; }, add(x, y, t) { a.push([x, y, t]); if (a.length > 12) a.shift(); }, speed(t) { a = a.filter(q => t - q[2] < 100); if (a.length < 2 || t - a.at(-1)[2] > 60 || matchMedia('(prefers-reduced-motion:reduce)').matches) return null; const [f, l] = [a[0], a.at(-1)], d = Math.max(8, l[2] - f[2]), v = [(l[0] - f[0]) / d, (l[1] - f[1]) / d], s = Math.hypot(...v); return s < .15 ? null : v.map(q => q * Math.min(1, 3 / s)); } }; };
}
