// Boss plates: original emblem art built from everyday objects and weather, not likenesses. The player's own
// screenshots replace them: from pictures/bosses/<boss id>.jpg, or added in the page and kept in this browser.
{
const O = {
  claws: '<path d="M96 40q26 60 6 128q-2-66-6-128zM136 30q30 70 10 150q-4-78-10-150zM176 34q28 64 12 138q-6-70-12-138zM216 48q18 50 6 104q-4-54-6-104z"/>',
  axe: '<path d="M154 34h12v150h-12z"/><path d="M166 44q50-14 66 32q-28 24-66 14zM154 44q-22-4-34 14q10 22 34 22z"/>',
  candles: [70, 115, 160, 205, 250].map((x, i) => `<path d="M${x - 9} ${120 + i % 2 * 16}h18v64h-18z"/><path class="hot" d="M${x} ${82 + i % 2 * 16}q14 20 0 34q-14-14 0-34z"/>`).join(''),
  eye: '<path d="M60 108q100-92 200 0q-100 92-200 0z"/><circle class="cut" cx="160" cy="108" r="36"/><circle class="hot" cx="160" cy="108" r="17"/>',
  eyes: [[90, 80, 20], [160, 60, 26], [232, 84, 19], [120, 132, 25], [196, 134, 23], [160, 170, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle class="cut" cx="${x}" cy="${y}" r="${r * .55}"/><circle class="hot" cx="${x}" cy="${y}" r="${r * .25}"/>`).join(''),
  bolt: '<path d="M176 22l-56 92h34l-22 80l68-104h-36l32-68z"/><path class="hot" d="M84 60l-22 38h14l-8 34l28-46h-15zM250 72l-18 34h12l-8 32l26-42h-14z"/>',
  bell: '<path d="M160 36q46 4 48 74l18 42h-132l18-42q2-70 48-74z"/><circle class="hot" cx="160" cy="166" r="13"/><path d="M152 24h16v16h-16z"/>',
  wheel: '<path fill-rule="evenodd" d="M160 30a78 78 0 1 0 .1 0zM160 48a60 60 0 1 1-.1 0z"/>' + [0, 45, 90, 135].map(a => `<path transform="rotate(${a} 160 108)" d="M155 44h10v128h-10z"/>`).join('') + '<circle class="hot" cx="160" cy="108" r="14"/>',
  moon: '<circle class="hot" cx="160" cy="98" r="60"/><path d="M40 176q60-34 120-12t120-8v40h-240z"/>',
  flame: '<path d="M160 20q64 62 44 116q-10 44-44 48q-44-4-48-52q0-30 24-48q-2 28 14 34q18-40 10-98z"/><path class="hot" d="M162 112q26 28 12 52q-22 18-32-8q-2-20 20-44z"/>',
  waves: [70, 105, 140, 175].map((y, i) => `<path ${i ? '' : 'class="hot"'} d="M40 ${y}q30-34 60 0t60 0t60 0t60 0v11q-30 30-60 0t-60 0t-60 0t-60 0z"/>`).join(''),
  flowers: [[100, 90], [160, 66], [222, 92], [130, 142], [194, 146]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a} ${x} ${y})" cx="${x}" cy="${y - 17}" rx="8" ry="16"/>`).join('') + `<circle class="hot" cx="${x}" cy="${y}" r="7"/>`).join(''),
  stars: [[160, 100, 46], [82, 66, 20], [240, 70, 24], [96, 156, 16], [232, 158, 18]].map(([x, y, r], i) => `<path ${i ? '' : 'class="hot"'} d="M${x} ${y - r}l${r * .2} ${r * .8}l${r * .8} ${r * .2}l${-r * .8} ${r * .2}l${-r * .2} ${r * .8}l${-r * .2} ${-r * .8}l${-r * .8} ${-r * .2}l${r * .8} ${-r * .2}z"/>`).join(''),
  swords: '<path d="M154 24l6-12l6 12v128h26v10h-26v30h-12v-30h-26v-10h26z"/><path class="hot" d="M96 60l5-10l5 10v90h14v8h-14v22h-10v-22h-14v-8h14zM214 60l5-10l5 10v90h14v8h-14v22h-10v-22h-14v-8h14z"/>',
  scythe: '<path d="M196 30l12 4l-60 160l-12-4z"/><path d="M204 32q-96-24-142 56q62-44 138-34z"/><circle class="hot" cx="240" cy="66" r="20"/>',
  clock: '<path fill-rule="evenodd" d="M160 26a82 82 0 1 0 .1 0zM160 38a70 70 0 1 1-.1 0z"/>' + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<path transform="rotate(${a} 160 108)" d="M157 44h6v14h-6z"/>`).join('') + '<path class="hot" d="M157 58h6v54h-6zM160 104l36 26l-4 6l-36-26z"/>',
  mirror: '<path fill-rule="evenodd" d="M108 30h104v156h-104zM120 42v132h80v-132z"/><path class="hot" d="M128 52l54 0l-54 74zM190 100v66h-46z"/>',
  bones: [40, -40, 0].map(a => `<g transform="rotate(${a} 160 108)"><path d="M70 100h180v16h-180z"/><circle cx="68" cy="98" r="13"/><circle cx="68" cy="118" r="13"/><circle cx="252" cy="98" r="13"/><circle cx="252" cy="118" r="13"/></g>`).join('') + '<circle class="hot" cx="160" cy="108" r="12"/>',
  crown: '<path d="M80 160l-14-94l48 42l46-70l46 70l48-42l-14 94z"/><path class="hot" d="M80 170h160v14h-160z"/>',
  tusks: '<path d="M90 40q-10 100 56 134q-26-56-22-128zM230 40q10 100-56 134q26-56 22-128z"/><circle class="hot" cx="160" cy="80" r="14"/>',
  chain: [60, 110, 160, 210, 260].map((x, i) => `<path ${i === 2 ? 'class="hot"' : ''} fill-rule="evenodd" d="M${x - 32} 108a32 20 0 1 0 64 0a32 20 0 1 0-64 0zM${x - 20} 108a20 9 0 1 1 40 0a20 9 0 1 1-40 0z"/>`).join('')
};
const FOR = [[/cleric/, 'claws'], [/gascoigne/, 'axe'], [/blood-starved|bloodletting/, 'claws'], [/amelia/, 'candles'], [/hemwick/, 'eyes'], [/paarl|darkbeast/, 'bolt'], [/shadow/, 'swords'], [/rom/, 'moon'], [/one-reborn/, 'bell'], [/logarius/, 'wheel'], [/emissary/, 'flowers'], [/ebrietas/, 'stars'], [/amygdala/, 'eyes'], [/micolash/, 'mirror'], [/wet-nurse/, 'swords'], [/gehrman/, 'scythe'], [/moon-presence/, 'moon'], [/ludwig/, 'swords'], [/laurence|watchdog|keeper/, 'flame'], [/failures/, 'flowers'], [/maria/, 'clock'], [/kos/, 'waves'], [/queen/, 'crown'], [/giant|watcher/, 'chain'], [/elder|descendant/, 'scythe'], [/brainsucker/, 'eye'], [/boar/, 'tusks'], [/madman/, 'bones'], [/silverbeast|soul|abhorrent/, 'claws']];
BB.plate = (e, pal) => `<svg class="art" viewBox="0 0 320 216" role="img" aria-label="Emblem for this boss"><defs><radialGradient id="pg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${pal[1]}"/><stop offset="1" stop-color="#0e0a0b"/></radialGradient></defs><rect width="320" height="216" fill="url(#pg)"/><g transform="translate(5 7)" fill="#000" opacity=".5" class="flat">${O[(FOR.find(q => q[0].test(e.id)) || [0, 'claws'])[1]]}</g><g fill="${pal[2]}">${O[(FOR.find(q => q[0].test(e.id)) || [0, 'claws'])[1]]}</g><path d="M8 8h304v200h-304zM14 14h292v188h-292z" fill="none" stroke="${pal[2]}" stroke-opacity=".5" stroke-width="1.5"/></svg>`;
// Pictures the player adds stay in this browser only.
const open = () => new Promise((ok, no) => { const r = indexedDB.open('atlas-pictures', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, fn) => { const db = await open(); return new Promise((ok, no) => { const q = fn(db.transaction('p', m).objectStore('p')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
BB.pics = {
  get: id => tx('readonly', s => s.get(id)).catch(() => null), del: id => tx('readwrite', s => s.delete(id)),
  async put(id, file) { const im = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .85); await tx('readwrite', s => s.put(u, id)); return u; }
};
}
