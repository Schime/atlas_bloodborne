// The layered 3D atlas. An original gothic city raised from the same rooms, streets and roofs as the flat map.
// World axes: x east, z south (map y), y up. The whole world is squashed flat at first, then rises.
BB.make3d = (host, hooks) => {
const T = THREE, G = BB.graph, [W, H] = BB.world, V = (x, y, z) => new T.Vector3(x, y, z), rnd = BB.art.rng;
const LV = BB.heights, up = id => LV[id] ?? 0, X = x => x - W / 2, Z = y => y - H / 2;
const el = document.createElement('canvas'); el.id = 'gl'; el.tabIndex = 0; el.setAttribute('aria-label', 'Layered 3D map. Drag to turn, right-drag to move, scroll to zoom. On a touch screen one finger moves, two turn and zoom.'); host.prepend(el);
const ren = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: BB.lite ? 'default' : 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.75;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 8, 16000), world = new T.Group(), marks = new T.Group(); scene.add(world, marks);
scene.background = new T.Color('#1a212c'); scene.fog = new T.FogExp2('#232c39', .00017);

// ---------- light ----------
const sky = new T.HemisphereLight('#a9b8d2', '#4a4442', 2.1); scene.add(sky);
const moonlight = new T.DirectionalLight('#dfe7fb', 3.6); moonlight.position.set(-1500, 2600, -1300); moonlight.castShadow = true; moonlight.shadow.mapSize.set(BB.lite ? 2048 : 4096, BB.lite ? 2048 : 4096); moonlight.shadow.bias = -.0006; moonlight.shadow.normalBias = 1.5;
Object.assign(moonlight.shadow.camera, { left: -2100, right: 2100, top: 1900, bottom: -1900, near: 100, far: 6500 }); scene.add(moonlight);
const ember = new T.DirectionalLight('#d8a888', .5); ember.position.set(1800, 500, 1400); scene.add(ember);

// ---------- textures, painted here ----------
const paint = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
const grit = (g, w, h, r, n, lo, hi, a, s = 2) => { for (let i = 0; i < n; i++) { const v = lo + r() * (hi - lo) | 0; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(r() * w, r() * h, 1 + r() * s, 1 + r() * s); } };
const stains = (g, w, h, r, n) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, q = 20 + r() * w / 4, d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, r() < .6 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.1)'); d.addColorStop(1, 'transparent'); g.fillStyle = d; g.fillRect(0, 0, w, h); } };
const stone = paint(512, 512, (g, w, h) => { const r = rnd('stone'); g.fillStyle = '#8d8a86'; g.fillRect(0, 0, w, h); stains(g, w, h, r, 40); grit(g, w, h, r, 26000, 40, 210, .16, 3); }, .012);
const cobble = paint(256, 256, (g, w, h) => { const r = rnd('cob'); g.fillStyle = '#3a3836'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 105 + r() * 70 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x * 16 + (y % 2) * 8 + 1, y * 16 + 1, 14, 14); } grit(g, w, h, r, 7000, 20, 200, .18); }, 1);
const facade = (seed, cols, rows, lit) => { const wins = [], r = rnd(seed), w = 256, h = 256, cw = w / cols, ch = h / rows; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) wins.push([x * cw + cw * .32, y * ch + ch * .22, cw * .36, ch * .56, r() < lit]);
  const arch = (g, [x, y, a, b]) => { g.beginPath(); g.moveTo(x, y + b); g.lineTo(x, y + b * .35); g.quadraticCurveTo(x, y + b * .1, x + a / 2, y); g.quadraticCurveTo(x + a, y + b * .1, x + a, y + b * .35); g.lineTo(x + a, y + b); g.closePath(); g.fill(); };
  const map = paint(w, h, g => { const q = rnd(seed + 'w'); g.fillStyle = '#827c76'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 9) for (let x = -(y / 9 % 2) * 9; x < w; x += 18) { const v = 95 + q() * 60 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x + 1, y + 1, 16, 7); } stains(g, w, h, q, 16); const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(0,0,0,.1)'); d.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = d; g.fillRect(0, 0, w, h); for (const n of wins) { g.fillStyle = '#b0a89c'; arch(g, [n[0] - 4, n[1] - 5, n[2] + 8, n[3] + 8]); g.fillStyle = '#0c0c10'; arch(g, n); g.fillStyle = '#55504a'; g.fillRect(n[0] + n[2] / 2 - 1, n[1], 2, n[3]); } });
  const glow = paint(w, h, g => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const n of wins) if (n[4]) { g.fillStyle = '#ff9d45'; arch(g, n); g.fillStyle = '#000'; g.fillRect(n[0] + n[2] / 2 - 1, n[1], 2, n[3]); g.fillRect(n[0], n[1] + n[3] / 2, n[2], 2); } }); return [map, glow]; };
const slate = paint(256, 256, (g, w, h) => { const r = rnd('slate'); for (let y = 0; y < 26; y++) for (let x = 0; x < 20; x++) { const v = 62 + r() * 60 | 0; g.fillStyle = `rgb(${v},${v + 2},${v + 8})`; g.fillRect(x * 13 + (y % 2) * 6, y * 10, 12, 9); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x * 13 + (y % 2) * 6, y * 10 + 8, 13, 2); } stains(g, w, h, r, 14); }, 1);
const puff = paint(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.35, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
const std = o => new T.MeshStandardMaterial({ roughness: .92, metalness: 0, ...o }), face = (s, c, r, l) => { const [map, em] = facade(s, c, r, l); return std({ map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: .95, bumpMap: map, bumpScale: 1.2 }); };
const MAT = { houseA: face('a', 6, 4, .13), houseB: face('b', 5, 5, .09), dark: face('c', 5, 5, .015), tall: face('d', 3, 8, .08), nave: face('e', 9, 2, .4), slate: std({ map: slate, bumpMap: slate, bumpScale: 1.5, roughness: .7, side: 2 }), stone: std({ map: paint(256, 256, (g, w, h) => { const r = rnd('st'); g.fillStyle = '#8b8781'; g.fillRect(0, 0, w, h); stains(g, w, h, r, 18); grit(g, w, h, r, 9000, 40, 210, .2, 3); }) }), rock: std({ map: stone, bumpMap: stone, bumpScale: 5, flatShading: true }), bark: std({ color: '#2b241f' }), leaf: std({ color: '#ffffff', roughness: 1, flatShading: true }), glow: new T.MeshBasicMaterial({ color: '#ffb45e' }), pale: std({ color: '#e8e6f2', emissive: '#5a5c74' }), water: new T.MeshPhysicalMaterial({ color: '#0d1b24', roughness: .12, metalness: .55, clearcoat: 1 }), blood: new T.MeshPhysicalMaterial({ color: '#3a0705', roughness: .15, metalness: .4, clearcoat: 1 }) };

if (BB.lite) for (const m of Object.values(MAT)) if (m.bumpMap) m.bumpMap = null;

// ---------- geometry ----------
const lift = (g, y = .5) => g.translate(0, y, 0);
const gable = () => { const p = [[-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0], [.5, 0, -.5], [-.5, 0, -.5]], q = [[0, 1, 2, 3], [4, 5, 3, 2]], pos = [], uv = []; for (const [a, b, c, d] of q) { for (const i of [a, b, c, a, c, d]) pos.push(...p[i]); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); } for (const t of [[1, 4, 2], [5, 0, 3]]) { for (const i of t) pos.push(...p[i]); uv.push(0, 0, 1, 0, .5, 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const crag = () => { const g = new T.IcosahedronGeometry(.6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 9 + y * 5) * .16 + Math.sin(z * 11 + x * 4) * .14; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; };
const bare = () => { const v = [], r = rnd('bare'), limb = (a, d, l, w, n) => { const b = a.clone().addScaledVector(d, l), s = V(-d.z, 0, d.x).normalize().multiplyScalar(w); if (!s.lengthSq()) s.set(w, 0, 0); const s2 = V(s.z, 0, -s.x); for (const q of [s, s2]) { const p = [a.clone().add(q), a.clone().sub(q), b.clone().sub(q.clone().multiplyScalar(.5)), b.clone().add(q.clone().multiplyScalar(.5))]; for (const i of [0, 1, 2, 0, 2, 3]) v.push(p[i].x, p[i].y, p[i].z); } if (n) for (let i = 0; i < 3; i++) limb(b, d.clone().add(V((r() - .5) * 1.7, r() * .5, (r() - .5) * 1.7)).normalize(), l * .62, w * .55, n - 1); }; limb(V(0, 0, 0), V(.05, 1, .03).normalize(), .4, .035, 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
const GEO = { box: lift(new T.BoxGeometry(1, 1, 1)), gable: gable(), pyr: lift(new T.ConeGeometry(.7071, 1, 4, 1).rotateY(Math.PI / 4)), cone: lift(new T.ConeGeometry(.5, 1, 7, 2)), cyl: lift(new T.CylinderGeometry(.5, .5, 1, 10)), oct: lift(new T.CylinderGeometry(.5, .54, 1, 8)), spire: lift(new T.ConeGeometry(.5, 1, 8)), rock: crag(), bare: bare(), disc: new T.CircleGeometry(.5, 40).rotateX(-Math.PI / 2), ball: new T.SphereGeometry(.5, 8, 6), arch: new T.TorusGeometry(.5, .1, 6, 14, Math.PI) };
MAT.bark.side = 2;
const M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = V(0, 1, 0);
class Kit { // collects parts, then makes one instanced mesh per shape and material
  constructor() { this.m = new Map(); }
  at(x, z, t = 0, s = 1) { this.o = [x, z, t, s]; return this; }
  add(geo, mat, x, y, z, w, h, d, turn = 0, col) { const [ox, oz, t, s] = this.o, c = Math.cos(t), q = Math.sin(t), k = geo + '|' + mat; if (!this.m.has(k)) this.m.set(k, []); this.m.get(k).push([ox + (x * c - z * q) * s, y * s, oz + (x * q + z * c) * s, w * s, h * s, d * s, -t - turn, col || this.col]); return this; }
  build(to) { for (const [k, a] of this.m) { const [g, m] = k.split('|'), im = new T.InstancedMesh(GEO[g], MAT[m], a.length); a.forEach((p, i) => { im.setMatrixAt(i, M4.compose(V(p[0], p[1], p[2]), Q.setFromAxisAngle(UP, p[6]), V(p[3], p[4], p[5]))); if (p[7]) im.setColorAt(i, p[7]); }); im.castShadow = m !== 'glow'; im.receiveShadow = true; im.frustumCulled = false; to.add(im); } }
}
const tower = (k, x, z, w, h, r) => k.add('box', 'tall', x, 0, z, w, h, w).add('box', 'stone', x, h, z, w * 1.14, 3, w * 1.14).add('spire', 'slate', x, h + 3, z, w * .95, h * .75, w * .95).add('box', 'stone', x, h * 1.7, z, .9, 9, .9) && [-1, 1].forEach(a => [-1, 1].forEach(b => k.add('pyr', 'stone', x + a * w * .5, h + 3, z + b * w * .5, w * .2, w * .75, w * .2)));
const house = (k, a, b, h, r) => { const m = r() < .5 ? 'houseA' : 'houseB', w = a * 1.75, d = b * 1.75; k.add('box', m, 0, 0, 0, w, h, d).add('gable', 'slate', 0, h, 0, w * 1.08, d * (.75 + r() * .4), d * 1.12); if (r() < .7) k.add('box', 'stone', w * .3, h, -d * .2, 3, d * .8 + 5, 3); if (r() < .3) k.add('box', m, w * .28, 0, d * .5, w * .32, h * 1.25, w * .3).add('pyr', 'slate', w * .28, h * 1.25, d * .5, w * .36, h * .7, w * .34); };
const PROP = {
  roof(k, r, R, z) { const tall = z.motif === 'spires' ? 1.5 : 1; house(k, r, r * .62, (16 + r * (1 + R() * .9)) * tall, R); },
  pinnacle(k, r, R) { tower(k, 0, 0, r * .85, r * 3 + R() * 22, R); },
  canopy(k, r, R, z) { const h = r * (2.6 + R() * 1.6); if (z.motif !== 'trees' || R() < .3) return k.add('bare', 'bark', 0, 0, 0, h * .9, h * 1.1, h * .9, R() * 6); k.add('cyl', 'bark', 0, 0, 0, r * .16, h * .5, r * .16); for (let i = 0; i < 4; i++) k.add('cone', 'leaf', (R() - .5) * 2, h * (.18 + i * .19), (R() - .5) * 2, r * (1.7 - i * .36), h * .42, r * (1.7 - i * .36), R() * 6, k.dark); },
  crag(k, r, R) { k.add('rock', 'rock', 0, r * .25, 0, r * 1.9, r * (1.4 + R() * 2.2), r * 1.7, R() * 6); },
  slab(k, r, R) { k.add('box', 'stone', 0, 0, 0, 5, 9 + R() * 6, 1.8, R() * .4).add('box', 'stone', 0, 0, 5, 6, 1.2, 10); if (R() < .12) k.add('bare', 'bark', 5, 0, 0, 34, 42, 34, R() * 6); },
  wreck(k, r, R) { const a = r * .85, b = r * .6; for (const [x, z, w, d] of [[0, -b, a * 2, 3], [0, b, a * 2, 3], [-a, 0, 3, b * 2], [a, 0, 3, b * 2]]) for (let i = 0; i < 3; i++) { const h = 6 + R() * R() * 46, f = (i - 1) / 3, long = w > d; k.add('box', 'dark', x + (long ? f * w : 0), 0, z + (long ? 0 : f * d), long ? w / 3 : w, h, long ? d : d / 3); } if (R() < .35) k.add('ball', 'glow', 0, 1, 0, 5, 3, 5); },
  wall(k, r, R) { k.add('box', 'dark', 0, 0, 0, r * 2, 18 + R() * 14, 6); if (R() < .3) k.add('oct', 'stone', r, 0, 0, 7, 40, 7); },
  flower(k, r, R) { for (let i = 0; i < 7; i++) k.add('ball', 'pale', (R() - .5) * 26, 2 + R() * 2, (R() - .5) * 26, 2.4, 2, 2.4); if (R() < .1) k.add('box', 'stone', 0, 0, 0, 5, 11, 2); }, reed(k, r, R) { k.add('bare', 'bark', 0, 0, 0, 12, 18, 12, R() * 6); }
};
const ROOM = {
  church(k, R) { k.add('box', 'nave', 0, 0, 4, 30, 44, 74).add('gable', 'slate', 0, 44, 4, 78, 30, 34, Math.PI / 2).add('box', 'nave', 0, 0, -8, 70, 38, 20).add('gable', 'slate', 0, 38, -8, 74, 22, 24).add('oct', 'nave', 0, 0, -36, 30, 40, 30).add('spire', 'slate', 0, 40, -36, 32, 24, 32); tower(k, -17, 42, 15, 72, R); tower(k, 17, 42, 15, 72, R); tower(k, 0, -8, 14, 88, R); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add('box', 'stone', s * 21, 0, 2 + i * 10, 3, 30, 3).add('pyr', 'stone', s * 21, 30, 2 + i * 10, 4, 12, 4); k.add('box', 'glow', 0, 14, 41.6, 7, 13, .6); },
  tower(k, R) { k.add('box', 'stone', 0, 0, 0, 52, 10, 52); tower(k, 0, 0, 30, 118, R); for (const a of [-1, 1]) for (const b of [-1, 1]) tower(k, a * 21, b * 21, 9, 52, R); },
  hall(k, R) { k.add('box', 'nave', 0, 0, 0, 72, 34, 38).add('gable', 'slate', 0, 34, 0, 77, 30, 43); for (const x of [-26, 0, 26]) k.add('box', 'stone', x, 34, -12, 4, 34, 4); tower(k, -36, 14, 13, 50, R); k.add('box', 'houseA', 22, 0, 22, 20, 26, 14).add('gable', 'slate', 22, 26, 22, 22, 13, 17); },
  cells(k, R) { for (const z of [-15, 15]) k.add('box', 'houseB', 0, 0, z, 78, 24, 16).add('gable', 'slate', 0, 24, z, 82, 14, 19); for (const x of [-36, 36]) k.add('box', 'stone', x, 0, 0, 5, 20, 24); },
  stairs(k) { k.add('oct', 'stone', 0, 0, 0, 15, 96, 15).add('spire', 'slate', 0, 96, 0, 20, 34, 20); for (let i = 0; i < 34; i++) { const a = i * .37; k.add('box', 'stone', Math.cos(a) * 19, i * 2.7, Math.sin(a) * 19, 22, 2.6, 8, a); } },
  plaza(k, R) { k.add('oct', 'stone', 0, 0, 0, 15, 4, 15).add('box', 'stone', 0, 4, 0, 5, 26, 5).add('pyr', 'stone', 0, 30, 0, 6, 10, 6); for (const [x, z] of [[-28, -18], [28, 16], [-24, 20], [26, -17]]) k.add('cyl', 'bark', x, 0, z, 1.3, 15, 1.3).add('ball', 'glow', x, 16, z, 3, 4, 3); },
  lamp(k) { k.add('cyl', 'bark', 0, 0, 0, 1.6, 17, 1.6).add('ball', 'glow', 0, 19, 0, 4.4, 6, 4.4).add('pyr', 'bark', 0, 21, 0, 6, 4, 6); },
  bridge(k, R) { k.add('box', 'stone', 0, 5, 0, 104, 6, 26); for (const z of [-13, 13]) { k.add('box', 'stone', 0, 11, z, 104, 5, 2.4); for (let x = -48; x <= 48; x += 16) k.add('box', 'stone', x, 11, z, 4, 11, 4).add('pyr', 'stone', x, 22, z, 5, 11, 5); } tower(k, -52, 0, 17, 50, R); tower(k, 52, 0, 17, 50, R); },
  graves(k, R) { for (let i = 0; i < 30; i++) k.add('box', 'stone', (R() - .5) * 74, 0, (R() - .5) * 52, 4, 7 + R() * 8, 1.6, (R() - .5) * .6); k.add('bare', 'bark', -20, 0, -8, 60, 66, 60).add('bare', 'bark', 24, 0, 12, 46, 52, 46, 2); },
  garden(k, R) { for (let i = 0; i < 26; i++) k.add('ball', 'pale', (R() - .5) * 70, 2, (R() - .5) * 48, 3, 3, 3); k.add('bare', 'bark', 0, 0, 0, 84, 92, 84); },
  cave(k, R) { for (let i = 0; i < 11; i++) { const a = i / 11 * 5; k.add('rock', 'rock', Math.cos(a) * 38, 4, Math.sin(a) * 28, 26 + R() * 16, 28 + R() * 42, 24 + R() * 14, R() * 6); } },
  lake(k, R, z) { k.add('disc', z.id === 'hunters-nightmare' ? 'blood' : 'water', 0, 1.6, 0, 104, 1, 74); for (let i = 0; i < 9; i++) { const a = i * .7; k.add('rock', 'rock', Math.cos(a) * 52, 1, Math.sin(a) * 37, 12, 9, 12, a); } },
  maze(k, R) { for (const [x, z, w, d] of [[0, -26, 72, 5], [0, 26, 72, 5], [-36, 0, 5, 52], [36, -10, 5, 34], [-10, 6, 34, 4]]) k.add('box', 'dark', x, 0, z, w, 26, d); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add('oct', 'stone', a * 22, 0, b * 14, 6, 42, 6); k.add('ball', 'glow', 0, 3, 14, 5, 5, 5); }
};

// ---------- ribbons for streets and causeways ----------
const quad = (a, c, b, t) => [(1 - t) ** 2 * a.x + 2 * t * (1 - t) * c[0] + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * c[1] + t * t * b.y];
function course(e) { // 3D points along a route
  const a = e.a?.zone ? e.a : G.nodes[e.from], b = e.b?.zone ? e.b : G.nodes[e.to], ya = up(a.zone.id), yb = up(b.zone.id), p = [], N = e.inside ? 14 : 60, c = e.c || [(a.x + b.x) / 2, Math.min(a.y, b.y) - 160], arc = !e.inside && (e.kind === 'warp' || !e.kind || e.rite);
  let [t1, t2] = e.span || [.2, .8]; if (e.way === 'lift') { const m = (t1 + t2) / 2; t1 = m - .006; t2 = m + .006; } // a lift climbs all at once
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = quad(a, c, b, t); let q = Math.max(0, Math.min(1, (t - t1) / (t2 - t1))); q = q * q * (3 - 2 * q); p.push(V(X(x), arc ? ya + (yb - ya) * t + Math.sin(t * Math.PI) * 190 + 6 : ya + (yb - ya) * q + 2.2, Z(y))); }
  return p;
}
function ribbon(p, w, mat, dy = 0) { const pos = [], uv = [], ix = []; let d = 0; p.forEach((q, i) => { const n = p[Math.min(i + 1, p.length - 1)].clone().sub(p[Math.max(i - 1, 0)]).setY(0).normalize(); if (i) d += q.distanceTo(p[i - 1]); pos.push(q.x - n.z * w / 2, q.y + dy, q.z + n.x * w / 2, q.x + n.z * w / 2, q.y + dy, q.z - n.x * w / 2); uv.push(0, d / 24, w / 24, d / 24); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = true; return m; }
const road = std({ map: cobble, bumpMap: cobble, bumpScale: 2, color: '#fff3dc', emissive: '#4a3d2c', side: 2, polygonOffset: true, polygonOffsetFactor: -2 }), under = std({ map: MAT.stone.map, side: 2, color: '#6d675f' });

// ---------- zones ----------
const zones = {}, tint = (c, n) => { const a = new T.Color(c), h = {}; a.getHSL(h); return new T.Color().setHSL(h.h, h.s * n, Math.min(.72, h.l * .75 + .3)); };
for (const z of BB.zones) {
  const g = zones[z.id] = new T.Group(), R = rnd(z.id + '3d'), loops = BB.art.loops(z).sort((a, b) => b.length - a.length); g.userData.z = z; world.add(g); g.position.y = up(z.id);
  const col = tint(z.pal[1], .55), inside = (p, l) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };
  const outer = loops.filter((l, i) => !loops.some((o, j) => j < i && inside(l[0], o))), rock = std({ map: stone, bumpMap: stone, bumpScale: 6, color: tint(z.pal[1], .4) }), earth = std({ map: stone, bumpMap: stone, bumpScale: 4, color: tint(z.pal[0], .6) });
  for (const l of outer) {
    const sh = new T.Shape(l.map(p => new T.Vector2(X(p[0]), -Z(p[1])))); loops.filter(o => o !== l && inside(o[0], l)).forEach(o => sh.holes.push(new T.Path(o.map(p => new T.Vector2(X(p[0]), -Z(p[1]))))));
    const topg = new T.ShapeGeometry(sh).rotateX(-Math.PI / 2), top = new T.Mesh(topg, earth); top.receiveShadow = true; g.add(top);
    const cx = l.reduce((s, p) => s + X(p[0]), 0) / l.length, cz = l.reduce((s, p) => s + Z(p[1]), 0) / l.length, n = l.length, rings = 9, pos = [], uv = [], ix = [], deep = 90 + Math.sqrt(z.box[2] * z.box[3]) * .22;
    for (let k = 0; k <= rings; k++) l.forEach((p, i) => { const f = k / rings, s = 1 - f ** 1.6 * .62 + (k ? (Math.sin(i * 1.7 + k * 2.1) + Math.sin(i * .43 + k)) * .018 : 0), y = -f * deep * (k ? .85 + Math.sin(i * .9) * .15 + Math.sin(i * .21) * .2 : 1); pos.push(cx + (X(p[0]) - cx) * s, y, cz + (Z(p[1]) - cz) * s); uv.push(i * 11, y); if (k) { const a = (k - 1) * n + i, b = (k - 1) * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } });
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(ix); sg.computeVertexNormals(); rock.side = 2; const sm = new T.Mesh(sg, rock); sm.castShadow = sm.receiveShadow = true; g.add(sm);
  }
  const k = new Kit(); k.dark = tint(z.pal[1], .8).multiplyScalar(.32);
  for (const s of BB.art.scenery(z)) { if (BB.lite && s.r < 9) continue; k.col = col.clone().multiplyScalar(.75 + R() * .5); k.at(X(s.x), Z(s.y), s.a); PROP[s.kind](k, s.r, R, z); }
  for (const n of Object.values(G.nodes)) if (n.zone === z) { k.col = col.clone().multiplyScalar(1.15); k.at(X(n.x), Z(n.y), BB.plans.turn(n) * Math.PI / 180, .92); ROOM[BB.plans.kind(n.name)]?.(k, R, z); }
  k.build(g);
  for (const e of G.edges) if (e.inside && G.nodes[e.from].zone === z) { const p = course(e); p.forEach(q => q.y -= up(z.id)); g.add(ribbon(p, e.kind === 'path' ? 15 : 9, road)); }
  const mist = new T.Mesh(new T.PlaneGeometry(z.box[2] * 1.9, z.box[3] * 1.9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: puff, color: tint(z.pal[1], .5), transparent: true, opacity: .2, depthWrite: false, side: 2 })); mist.position.set(X(z.box[0] + z.box[2] / 2), -75, Z(z.box[1] + z.box[3] / 2)); g.add(mist);
}

// ---------- ways between zones, built in ways3d.js ----------
const built = BB.ways3d({ T, V, X, Z, up, Kit, MAT, GEO, course, ribbon, road, under, std, paint, puff, rnd, stone }), ways = built.groups; for (const g of ways) world.add(g);

// ---------- sky ----------
const sprite = (map, o = {}) => new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, ...o }));
const moonTex = paint(512, 512, (g, w) => { const r = rnd('moon'); let d = g.createRadialGradient(256, 256, 90, 256, 256, 256); d.addColorStop(0, 'rgba(230,210,180,.55)'); d.addColorStop(.35, 'rgba(170,130,110,.16)'); d.addColorStop(1, 'transparent'); g.fillStyle = d; g.fillRect(0, 0, w, w); g.beginPath(); g.arc(256, 256, 104, 0, 7); g.clip(); g.fillStyle = '#e9dcc3'; g.fillRect(0, 0, w, w); for (let i = 0; i < 46; i++) { const x = 150 + r() * 212, y = 150 + r() * 212, q = 5 + r() * 34; d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(120,100,84,.3)'); d.addColorStop(1, 'transparent'); g.fillStyle = d; g.fillRect(0, 0, w, w); } });
const moon = sprite(moonTex); moon.scale.set(2600, 2600, 1); moon.position.set(-2600, 2100, -6200); scene.add(moon);
const banks = []; { const r = rnd('cloud'); for (let i = 0; i < 26; i++) { const c = sprite(puff, { color: i % 3 ? '#27303f' : '#3a2f38', opacity: .34 }); c.scale.set(2600 + r() * 2600, 700 + r() * 800, 1); const a = r() * 6.28; c.position.set(Math.cos(a) * 7000, -900 + r() * 3000, Math.sin(a) * 7000); scene.add(c); banks.push(c); } }

// ---------- the night: Insight and the fog of the hunt ----------
// The fog is the flat map's picture, laid over each zone in a few sheets so that towers rise out of it.
const watchers = [], eyes = new Image(); eyes.onload = () => { const t = new T.Texture(eyes); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; for (const [id, x, y, w, turned, high] of BB.night.WATCHERS) { let map = t; if (turned) { map = t.clone(); map.wrapS = T.RepeatWrapping; map.repeat.x = -1; map.offset.x = 1; map.needsUpdate = true; } const s = sprite(map, { fog: true, color: '#b9b0bd', alphaTest: .05 }); s.center.set(.5, .1); s.scale.set(w * 1.25, w * .97, 1); s.position.set(X(x), high, Z(y)); s.raycast = () => {}; s.visible = false; s.userData = { zid: id }; zones[id].add(s); watchers.push(s); } night(); }; eyes.src = BB.watcher;
const [FX, FY, FW, FH] = BB.night.area, fogTex = new T.CanvasTexture(Object.assign(document.createElement('canvas'), { width: FW / 4, height: FH / 4 })), fogs = []; fogTex.colorSpace = T.SRGBColorSpace; let fogNow = null;
{ const levels = BB.lite ? [22, 58] : [16, 40, 68], mat = new T.MeshBasicMaterial({ map: fogTex, transparent: true, color: '#8b909c', opacity: BB.lite ? .7 : .57, depthWrite: false });
  for (const z of BB.zones) { const [a, b, w, h] = z.box, x = a - 42, y = b - 42, ww = w + 84, hh = h + 84; for (const l of levels) { const g = new T.PlaneGeometry(ww, hh).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * ww - FX) / FW, 1 - (y + (1 - u.getY(i)) * hh - FY) / FH); const m = new T.Mesh(g, mat); m.position.set(X(x + ww / 2), l, Z(y + hh / 2)); m.renderOrder = 1 + l / 100; m.visible = false; m.raycast = () => {}; zones[z.id].add(m); fogs.push(m); } } }
const dusk = [[sky.color, '#a9b8d2', '#e08a88'], [sky.groundColor, '#4a4442', '#4e2f30'], [moonlight.color, '#dfe7fb', '#ff9c84'], [scene.background, '#1a212c', '#2b0f16'], [scene.fog.color, '#232c39', '#3c141c'], [moon.material.color, '#ffffff', '#ff5a40'], ...banks.map((c, i) => [c.material.color, i % 3 ? '#27303f' : '#3a2f38', i % 3 ? '#45202a' : '#54232a'])].map(([c, a, b]) => [c, new T.Color(a), new T.Color(b)]);
function night() { const n = hooks.night(); for (const [c, a, b] of dusk) c.lerpColors(a, b, n.red); for (const s of watchers) s.visible = n.eyes && !hooks.hidden(s.userData.zid); if (n.fog !== fogNow || n.moving) { fogNow = n.fog; if (n.fog) { fogTex.image = n.fog; fogTex.needsUpdate = true; } for (const m of fogs) m.visible = !!n.fog; } dirty = true; }

// ---------- pins and names ----------
const pinTex = {}, disc = (k, big) => pinTex[k] ||= paint(96, 96, g => { g.translate(48, 48); g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fillStyle = big ? '#4a120e' : '#14110f'; g.fill(); g.lineWidth = 5; g.strokeStyle = BB.kinds[k][1]; g.stroke(); g.scale(2.5, 2.5); g.translate(-12, -12); g.fillStyle = big ? '#ffe2d2' : BB.kinds[k][1]; g.fill(new Path2D(BB.kinds[k][2]), 'evenodd'); });
const slain = paint(96, 96, g => { g.drawImage(disc('boss', true).image, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#777'; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.translate(48, 48); g.scale(2.5, 2.5); g.fillStyle = '#c3202a'; g.fill(new Path2D('M-15 11Q-3 1 16-13Q4 5-15 11zM-9 15Q3 7 15-3Q6 9-9 15z')); });
const counted = {}, numbered = (n, dead) => counted[n + '|' + dead] ||= paint(96, 96, g => { g.drawImage((dead ? slain : disc('boss', true)).image, 4, 14, 80, 80); g.beginPath(); g.arc(72, 24, 22, 0, 7); g.fillStyle = dead ? '#6b625c' : '#f3dcb4'; g.fill(); g.fillStyle = '#1a0f0c'; g.font = `700 ${n > 9 ? 26 : 32}px 'Alegreya Sans',sans-serif`; g.textAlign = 'center'; g.fillText(n, 72, 34); });
const words = (s, col, px) => { const c = document.createElement('canvas').getContext('2d'), f = `${px}px "IM Fell English", Georgia, serif`; c.font = f; const w = Math.ceil(c.measureText(s).width) + 24, h = px * 1.5; const t = paint(w, h, g => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = px / 6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,8,10,.85)'; g.strokeText(s, w / 2, h / 2); g.fillStyle = col; g.fillText(s, w / 2, h / 2); }); return [t, w / h]; };
const pins = [], names = [], put = (s, x, y, zid, h) => { s.userData.p = [X(x), up(zid) + h, Z(y)]; s.userData.zid = zid; marks.add(s); return s; };
for (const e of BB.entries) { const k = BB.kindOf(e), z = zones[e.zone]?.userData.z; if (!z) continue; const s = sprite(disc(k, e.type === 'boss'), { sizeAttenuation: false, depthTest: e.type === 'item' || e.type === 'lamp' }), q = e.type === 'boss' ? .036 : e.type === 'npc' ? .027 : .021; s.scale.set(q, q, 1); s.userData = { id: e.id, q, e }; s.renderOrder = e.type === 'boss' ? 6 : 5; pins.push(put(s, z.box[0] + e.x / 100 * z.box[2], z.box[1] + e.y / 100 * z.box[3], z.id, e.type === 'boss' ? 74 : e.type === 'npc' ? 46 : 26)); }
for (const z of BB.zones) { const [t, r] = words(z.name, z.pal[2], 72), s = sprite(t, { sizeAttenuation: false, depthTest: false }); const [t2, r2] = words('?????', z.pal[2], 72); s.scale.set(.034 * r, .034, 1); s.renderOrder = 8; s.userData = { zone: z.id, s: [.034 * r, .034], veil: [[t, r], [t2, r2]] }; names.push(put(s, z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2, z.id, 190)); }
for (const n of Object.values(G.nodes)) { const [t, r] = words(n.name, '#efe6d8', 40), s = sprite(t, { sizeAttenuation: false, depthTest: false }); s.scale.set(.02 * r, .02, 1); s.renderOrder = 7; s.userData = { node: n.key, s: [.02 * r, .02] }; names.push(put(s, n.x, n.y, n.zone.id, 12)); }

// ---------- camera ----------
const st = { x: 0, y: 0, z: 0, d: 3600, az: 0, po: .0001, rise: .002 }; const frus = new T.Frustum(), ball = new T.Sphere(); let ratio = Math.min(devicePixelRatio, BB.lite ? 1.5 : 2), slow = 0, lastT = 0, shift = 0, locked = false, dirty = true, on = false, tween = null, only = null, sel = null;
const HOME = { get x() { return cam.aspect < .8 ? -420 : 0; }, y: 150, z: 60, get d() { return Math.min(6400, Math.max(3500, 5000 / cam.aspect)); }, az: -.3, po: .98 };
function layout() {
  world.scale.y = st.rise; const s = Math.sin(st.po); cam.position.set(st.x + st.d * s * Math.sin(st.az), st.y * st.rise + st.d * Math.cos(st.po), st.z + st.d * s * Math.cos(st.az)); cam.up.set(0, 1, 0); if (st.po < .02) cam.up.set(-Math.sin(st.az), 0, -Math.cos(st.az)); cam.lookAt(st.x, st.y * st.rise, st.z);
  scene.fog.density = .00017 * Math.min(1, 3400 / st.d);
  cam.updateMatrixWorld(); frus.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const k in zones) { const b = zones[k].userData.z.box; ball.center.set(X(b[0] + b[2] / 2), up(k) * st.rise, Z(b[1] + b[3] / 2)); ball.radius = Math.hypot(b[2], b[3]) / 2 + 220; zones[k].visible = (!only || only.has(k)) && (ren.shadowMap.needsUpdate || frus.intersectsSphere(ball)); }
  const slim = host.clientWidth <= 720, inset = hooks.inset(); if (inset !== shift) { shift = inset; const w = host.clientWidth, h = host.clientHeight; inset ? cam.setViewOffset(w, h, 0, inset / 2, w, h) : cam.clearViewOffset(); }
  // Marks are measured against the height of the view, so on a phone on its side they are drawn larger to stay readable.
  const grow = Math.max(1, Math.min(2.6, 560 / host.clientHeight)), near = markSize = Math.max(slim ? .42 : .62, Math.min(1, 1500 / st.d)) * grow;
  const picking = hooks.picking(); for (const m of marks.children) { const u = m.userData; if (!u.p) continue; m.position.set(u.p[0], u.p[1] * st.rise, u.p[2]); const d = m.position.distanceTo(cam.position), show = !only || only.has(u.zid); m.visible = show && (u.zone ? true : u.node ? !u.off && d < 1150 : !u.off && (picking || u.n || u.e.type === 'boss' && !(slim && st.d > 3000) || u.id === sel || (u.e.type === 'item' ? d < 1250 : d < 2900))); if (u.q) { const q = u.q * (u.id === sel ? u.found ? 1.2 : 1.6 : 1); m.scale.set(q * near, q * near, 1); } else if (u.zone) m.scale.set(u.s[0] * near, u.s[1] * near, 1); else if (u.node) m.scale.set(u.s[0] * grow, u.s[1] * grow, 1); }
  sortNames(near);
  const b = pins.find(p => p.userData.id === sel); if (b && b.userData.e.type === 'boss') { const p = b.position.clone().project(cam), h = host.clientHeight; hooks.stand((p.x + 1) / 2 * host.clientWidth, (1 - p.y) / 2 * h - 12, near2d(st.d), b.visible && p.z < 1); }
}
// Names make room for each other and for the boss, and fade instead of blinking while the camera turns.
let markSize = 1; const at2 = m => { V2.copy(m.position).project(cam); return [(V2.x + 1) / 2 * host.clientWidth, (1 - V2.y) / 2 * host.clientHeight, V2.z < 1]; }, V2 = V(0, 0, 0);
function sortNames(near) {
  const w = host.clientWidth, h = host.clientHeight, unit = h / (2 * tan()), list = [], blocks = [], dots = [];
  for (const p of pins) if (p.visible) { const [x, y, ok] = at2(p); if (!ok) continue; const boss = p.userData.e.type === 'boss', r = p.scale.y * unit / 2; if (p.userData.id === sel && boss && !p.userData.found) { const g = Math.max(.3, Math.min(1.25, near2d(st.d))) * Math.min(w <= 720 ? 170 : 250, h * .3); blocks.push([x - g * .5, y - g, x + g * .5, y]); } dots.push([x, y, r, boss]); }
  for (const m of names) { const u = m.userData; if (!m.visible) { u.seen = false; m.material.opacity = 0; continue; } const [x, y, ok] = at2(m), H = m.scale.y * unit, W = m.scale.x * unit; if (!ok) { m.visible = u.seen = false; continue; } list.push({ m, u, x, y, w: W * .92, h: H * .74, H, top: !!u.zone, far: m.position.distanceTo(cam.position) * (u.seen ? .8 : 1) + (u.zone ? 0 : 1e5), spots: [[x, y], [x, y - H * .95], [x, y + H * .95]] }); }
  list.sort((a, b) => a.far - b.far); const out = BB.tidy(list, { view: [-1e4, -1e4, 2e4, 2e4], blocks, dots, slack: 2 });
  list.forEach((t, i) => { const p = out[i], o = t.m.material; t.u.seen = !!p; if (p) t.m.center.y = .5 + (p[1] - t.y) / t.H; const goal = p ? 1 : 0; if (o.opacity !== goal) { const d = goal - o.opacity; o.opacity = Math.abs(d) < .2 ? goal : o.opacity + Math.sign(d) * .2; again = true; } t.m.visible = o.opacity > .01; });
}
let fade = null, lastTick = 0, again = false, drift = null; const tan = () => Math.tan(cam.fov * Math.PI / 360), near2d = d => (host.clientHeight / d / (2 * tan()) / 2) ** .7;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
function to(goal, ms, done) { const from = { ...st }, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) ms = 1; tween = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)), q = ease(p); for (const k in goal) st[k] = from[k] + (goal[k] - from[k]) * q; dirty = true; if (goal.rise !== undefined) ren.shadowMap.needsUpdate = true; if (p >= 1) { tween = null; done?.(); } }; }
function frame(t) { if (!on) return; fade?.(t); if (!on) return; tween?.(t); trip?.(t); drift?.(t); if (t - lastTick > (BB.lite ? 60 : 30) && !still()) { lastTick = t; built.tick(t); dirty = true; } if (dirty) { again = false; layout(); ren.render(scene, cam); dirty = again; const dt = t - lastT; slow = dt > 30 && dt < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; size(); } } lastT = t; requestAnimationFrame(frame); }
const size = () => { shift = -1; const w = host.clientWidth, h = host.clientHeight; ren.setPixelRatio(ratio); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
// Drawn at once, because a canvas goes blank when its size changes.
const rs = new ResizeObserver(() => { if (!on) return; size(); layout(); ren.render(scene, cam); }); rs.observe(host);
const elev = (x, y) => { let b = null, m = 1e9; for (const z of BB.zones) { const [a, c, w, h] = z.box, d = Math.hypot(Math.max(a - x, 0, x - a - w), Math.max(c - y, 0, y - c - h)); if (d < m) { m = d; b = z; } } return up(b.id); };

// ---------- pointer ----------
const taps = BB.taps(), swipe = BB.swipe(), pt = new Map(); let moved = 0, gap = 0, btn = 0; const loc = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
// The ground follows the finger, whatever the size of the view.
const reach = () => st.d * 2 * tan() / host.clientHeight;
const pan = (dx, dy) => { dy *= Math.min(2, 1 / Math.max(.1, Math.cos(st.po))); const k = reach(), c = Math.cos(st.az), s = Math.sin(st.az); st.x -= (dx * c + dy * s) * k; st.z -= (dy * c - dx * s) * k; st.x = Math.max(-1900, Math.min(1900, st.x)); st.z = Math.max(-1300, Math.min(1300, st.z)); dirty = true; };
const spin = (dx, dy) => { st.az -= dx * .005; st.po = Math.max(.05, Math.min(1.5, st.po - dy * .004)); dirty = true; }, zoom = f => { st.d = Math.max(170, Math.min(6500, st.d * f)); dirty = true; };
const span = () => { const [a, b] = [...pt.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
// One finger moves the map like the flat one. Two turn, tilt and zoom it.
let lean = 0; const angle = () => { const [a, b] = [...pt.values()]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const ray = new T.Raycaster(), pick = p => { ray.setFromCamera(new T.Vector2(p[0] / el.clientWidth * 2 - 1, 1 - p[1] / el.clientHeight * 2), cam); return ray.intersectObjects(marks.children.filter(m => m.visible && m.userData.p && m.userData.seen !== false)).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0]?.object.userData; };
el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; hooks.lost(); });
el.addEventListener('pointerdown', e => { if (locked) return; tween = null; trip = null; drift = null; hooks.unask(); hooks.touch(); if (!pt.size) { moved = 0; swipe.start(); taps.hold(); btn = e.pointerType !== 'mouse' || e.shiftKey ? 2 : e.button; } pt.set(e.pointerId, loc(e)); el.setPointerCapture(e.pointerId); if (pt.size === 2) { gap = span(); lean = angle(); moved = 99; taps.cancel(); } });
el.addEventListener('pointermove', e => { const p = loc(e), o = pt.get(e.pointerId); if (!o) { const u = pick(p); el.style.cursor = u ? 'pointer' : 'grab'; return hooks.tip(u?.e ? [u.e.name, u.e.short] : u?.node ? [G.nodes[u.node].name, 'Click for ways on from here'] : null, p, u?.e?.id); } const dx = p[0] - o[0], dy = p[1] - o[1]; moved += Math.hypot(dx, dy); pt.set(e.pointerId, p); swipe.add(...p, e.timeStamp); if (moved < 5) return; taps.cancel(); hooks.tip(null); if (pt.size === 2) { const g = span(); const a = angle(); zoom(gap / g); gap = g; st.az += Math.atan2(Math.sin(a - lean), Math.cos(a - lean)); lean = a; spin(dx / 2, dy / 2); swipe.start(); } else btn ? pan(dx, dy) : spin(dx, dy); });
const end = e => {
  if (!pt.delete(e.pointerId) || pt.size || e.type === 'pointercancel' || locked) return;
  if (moved > 5) { let v = swipe.speed(e.timeStamp), last = performance.now(); const push = btn ? pan : spin; if (v) drift = t => { const d = Math.max(0, Math.min(50, t - last)), f = Math.exp(-d / 240); last = t; push(v[0] * d, v[1] * d); v = [v[0] * f, v[1] * f]; if (Math.hypot(...v) < .02) drift = null; }; return; }
  const p = loc(e), u = pick(p), unit = host.clientHeight / (2 * tan()), near = u?.node ? [] : BB.near(pins.filter(m => m.visible).map(m => { const [x, y, ok] = at2(m); return { id: m.userData.id, x: ok ? x : -1e4, y, r: m.scale.y * unit / 2 }; }), p, e.pointerType !== 'mouse');
  if (near.length) { taps.cancel(); hooks.choose(near, p); } else if (u && !u.zone) { taps.cancel(); hooks.open(u.id, u.node); }
  else if (creature(p)) { taps.cancel(); hooks.creature(); }
  else taps.tap(p, e.timeStamp, () => hooks.away(u?.zone), () => { if (locked) return; const k = reach() * .45, c = Math.cos(st.az), s = Math.sin(st.az), dx = p[0] - host.clientWidth / 2, dy = p[1] - (host.clientHeight - hooks.inset()) / 2; to({ d: Math.max(170, st.d * .55), x: Math.max(-1900, Math.min(1900, st.x + (dx * c + dy * s) * k)), z: Math.max(-1300, Math.min(1300, st.z + (dy * c - dx * s) * k)) }, 420); });
};
// Is a lesser Amygdala under the finger? Their pictures do not take part in ordinary picking.
function creature(p) {
  const unit = host.clientHeight / (2 * tan()), v = new T.Vector3(); return watchers.some(s => { if (!s.visible || !zones[s.userData.zid].visible) return false; s.getWorldPosition(v); const d = v.distanceTo(cam.position), h = s.scale.y * unit / d, w = s.scale.x * unit / d; v.project(cam); const x = (v.x + 1) / 2 * host.clientWidth, y = (1 - v.y) / 2 * host.clientHeight; return v.z < 1 && Math.abs(p[0] - x) < w * .4 && p[1] < y && p[1] > y - h * .8; });
}
el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
el.addEventListener('wheel', e => { e.preventDefault(); if (locked) return; tween = null; drift = null; hooks.unask(); taps.cancel(); zoom(Math.exp(e.deltaY * (e.deltaMode ? .04 : .0012))); }, { passive: false });
el.addEventListener('keydown', e => { if (locked) return; const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (m) { e.preventDefault(); e.shiftKey ? spin(m[0] / 2, m[1] / 2) : pan(...m); } else if (e.key === '+' || e.key === '=') zoom(.8); else if (e.key === '-') zoom(1.25); });

// ---------- lantern walk ----------
let trip = null; const lantern = new T.Group(), flame = sprite(puff, { color: '#ffc46b', blending: T.AdditiveBlending, depthTest: false }), lamp = new T.PointLight('#ffb45e', 60000, 420); flame.scale.set(70, 70, 1); flame.renderOrder = 9; lantern.add(flame, lamp); lantern.visible = false; world.add(lantern); let line = null, lines = [];
// A walk asked for while the city is still rising. It starts as soon as that is done.
let waiting = null;
const wipe = () => { waiting = null; for (const l of lines) { world.remove(l); l.geometry.dispose(); l.material.dispose(); } lines = []; line = null; lantern.visible = false; trip = null; dirty = true; };
// Draws a route and gives its curve.
function lay(legs, endNode, blood, thick = 2.3) {
  let p = legs.flatMap(l => { const c = course(l.e); return l.fwd ? c : c.reverse(); }); if (p.length < 2) { p = [V(X(endNode.x), up(endNode.zone.id), Z(endNode.y))]; p.push(p[0].clone().add(V(.5, 0, 0))); }
  p = p.filter((q, i) => !i || q.distanceTo(p[i - 1]) > .4); if (p.length < 2) p.push(p[0].clone().add(V(.5, 0, 0)));
  const c = new T.CatmullRomCurve3(p.map(q => q.clone().setY(q.y + 7)), false, 'centripetal'); line = new T.Mesh(new T.TubeGeometry(c, Math.min(900, p.length * 5), thick, 6), new T.MeshBasicMaterial({ color: blood ? '#e8402f' : '#ffc46b', depthTest: false, transparent: true, opacity: .85 })); line.renderOrder = 4; world.add(line); lines.push(line); return c;
}
// Several routes at once, without walking them.
function trace(routes) { wipe(); for (const legs of routes) if (legs.length) lay(legs, null, true, 7); dirty = true; }
function travel(legs, endNode, done, blood) {
  if (locked) { waiting = [legs, endNode, done, blood]; return; } wipe(); const c = lay(legs, endNode, blood), L = c.getLength(); lantern.visible = true;
  const f = { ...st }, t0 = performance.now(), ms = Math.min(7500, 1100 + L * 3), still = matchMedia('(prefers-reduced-motion:reduce)').matches; tween = null;
  trip = t => { const q = still ? 1 : Math.min(1, Math.max(0, (t - t0) / ms)), b = Math.min(1, q * 3.5), w = b * b * (3 - 2 * b), a = c.getPointAt(ease(q)); lantern.position.copy(a).setY(a.y + 9); st.x = f.x + (a.x - f.x) * w; st.y = f.y + (a.y - f.y) * w; st.z = f.z + (a.z - f.z) * w; st.d = f.d + (780 - f.d) * w; st.po = f.po + (.98 - f.po) * w; dirty = true; if (q >= 1) { trip = null; done?.(); } };
}
const views = new Map();
const matchD = k => host.clientHeight / k / (2 * tan());
// The camera that shows exactly what the flat map shows.
const spot = v => ({ x: X((host.clientWidth / 2 - v.x) / v.k), z: Z(((host.clientHeight - hooks.inset()) / 2 - v.y) / v.k), d: matchD(v.k) }), flat = v => Object.assign(st, { ...spot(v), y: 0, az: 0, po: .0001, rise: .002 });
const goal = (x, y, k, lift = 0) => { const d = Math.max(420, Math.min(2600, matchD(k) * .85)); return { x: X(x), z: Z(y), y: elev(x, y) + (lift ? 74 + lift * Math.min(1.25, near2d(d)) * .5 / host.clientHeight * 2 * d * tan() / .8 : 0), d, po: Math.max(.75, Math.min(1.12, st.po < .7 ? .98 : st.po)) }; };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function blend(a, b, ms, done) { let t0 = 0; if (still()) ms = 1; hooks.fade(a); fade = t => { t0 ||= t; const p = Math.min(1, (t - t0) / ms); hooks.fade(a + (b - a) * p * p * (3 - 2 * p)); if (p >= 1) { fade = null; done?.(); } }; }
return {
  get on() { return on; },
  // Both views are lined up exactly while one fades into the other, so neither switch has a visible cut.
  enter(v, aim, fin) {
    on = locked = true; el.hidden = false; size(); flat(v); night(); this.sync(); ren.shadowMap.needsUpdate = true; layout(); ren.render(scene, cam);
    requestAnimationFrame(() => requestAnimationFrame(() => { requestAnimationFrame(frame);
      blend(1, 0, 1300, null); const near = v.k > .5;
      setTimeout(() => to({ ...(aim ? goal(...aim) : near ? { y: elev(st.x + W / 2, st.z + H / 2), d: Math.max(760, st.d * .9), po: .98 } : HOME), az: aim || near ? -.38 : HOME.az, rise: 1 }, 3400, () => { locked = false; const w = waiting; fin(); if (w) travel(...w); }), still() ? 0 : 450);
    }));
  },
  leave(done) {
    locked = true; drift = null; taps.cancel(); wipe(); only = null; this.layer(null); const k = host.clientHeight / st.d / (2 * tan()), h = host.clientHeight - hooks.inset();
    const v = hooks.land({ k, x: host.clientWidth / 2 - (st.x + W / 2) * k, y: h / 2 - (st.z + H / 2) * k });
    st.az = Math.atan2(Math.sin(st.az), Math.cos(st.az)); setTimeout(() => blend(0, 1, 1100, () => { on = locked = false; el.hidden = true; done(v); }), still() ? 60 : 2150);
    to({ az: 0, po: .0001, rise: .002, y: 0, ...spot(v) }, 2600);
  },
  fly(x, y, k, lift = 0) { if (locked) return; trip = drift = null; to({ ...goal(x, y, k, lift), ...(st.rise < 1 ? { rise: 1 } : {}) }, 1300); },
  // Looks at a way between zones from the side, from the first angle that no building or cliff blocks.
  look(e) {
    if (locked) return; trip = drift = null; const p = course(e), s = e.walk && e.span || [.42, .58], pt3 = f => p[Math.round((s[0] + (s[1] - s[0]) * f) * 60)], m = pt3(.5), a = pt3(.2), b = pt3(.8), turn = Math.atan2(b.x - a.x, b.z - a.z), d = e.walk ? Math.max(380, Math.min(820, a.distanceTo(b) * 1.9)) : 1100;
    if (!views.has(e.i)) {
      let best = null; const cast = new T.Raycaster();
      for (const po of [1.05, .8, .55]) for (const o of e.way === 'door' || e.way === 'clock' ? [.5, -.5, 2.64, -2.64, .85, -.85] : [1.35, -1.35, .9, -.9, 1.8, -1.8]) { // doors and the clock are faced
        const az = turn + o, c = V(m.x + d * Math.sin(po) * Math.sin(az), m.y + d * Math.cos(po), m.z + d * Math.sin(po) * Math.cos(az)); let bad = 0;
        for (const f of [.12, .32, .5, .68, .88]) { const t = pt3(f).clone(); t.y += 12; const far = t.distanceTo(c); cast.set(c, t.sub(c).normalize()); cast.far = far - 14; for (const k in zones) { const z = zones[k].userData.z.box; ball.center.set(X(z[0] + z[2] / 2), up(k), Z(z[1] + z[3] / 2)); ball.radius = Math.hypot(z[2], z[3]) / 2 + 160; if (!cast.ray.intersectsSphere(ball)) continue; if (cast.intersectObject(zones[k], true).length) { bad++; break; } } }
        const cost = bad + (1.05 - po) * .8; if (!best || cost < best.cost) best = { cost, az, po }; if (!bad) break;
      }
      views.set(e.i, best);
    }
    const w = views.get(e.i), az = st.az + Math.atan2(Math.sin(w.az - st.az), Math.cos(w.az - st.az)); to({ x: m.x, y: m.y, z: m.z, d, az, po: w.po, ...(st.rise < 1 ? { rise: 1 } : {}) }, 1500);
  },
  home() { if (locked) return; trip = drift = null; this.layer(null); to({ ...HOME, rise: 1 }, 1300); }, zoom(f) { if (!locked) to({ d: Math.max(170, Math.min(6500, st.d / f)) }, 260); }, travel, trace, wipe, night, stop() { trip = null; },
  sync() { night(); for (const m of names) { const u = m.userData, h = hooks.hidden(u.zid); if (u.node) u.off = h; else { const [t, r] = u.veil[+h]; m.material.map = t; u.s = [.034 * r, .034]; } } for (const p of pins) { const r = hooks.state(p.userData.id); p.userData.off = r.off; p.userData.found = r.found; p.userData.n = r.n; const boss = p.userData.e.type === 'boss'; p.material.opacity = r.found ? boss ? .7 : .4 : 1; if (boss) p.material.map = r.n ? numbered(r.n, r.found) : r.found ? slain : disc('boss', true); } sel = hooks.sel(); const w = hooks.warps(), r = hooks.roads(); for (const g of ways) g.visible = (g.userData.warp ? w : r) && (!only || only.has(g.userData.a) && only.has(g.userData.b)); dirty = true; },
  layer(ids) { only = ids && new Set(ids); for (const k in zones) zones[k].visible = !only || only.has(k); ren.shadowMap.needsUpdate = true; if (on) this.sync(); if (ids && !locked) { const b = ids.map(i => zones[i].userData.z.box), a = Math.min(...b.map(q => q[0])), c = Math.max(...b.map(q => q[0] + q[2])), d = Math.min(...b.map(q => q[1])), e = Math.max(...b.map(q => q[1] + q[3])); to({ x: X((a + c) / 2), z: Z((d + e) / 2), y: ids.reduce((s, i) => s + up(i), 0) / ids.length, d: Math.max(900, Math.max(c - a, (e - d) * 1.4) * 1.45), po: 1.02 }, 1300); } }
};
};
