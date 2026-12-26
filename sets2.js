// More scenes, same rules: own designs, plain markers.
const ground = (v, w, d, c1, c2, r = .5) => { for (let x = -w / 2 + .5; x < w / 2; x++) for (let z = -d / 2 + .5; z < d / 2; z++) { const e = Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2)), q = Math.hypot(x / (w / 2), z / (d / 2)); if (q > 1.18 + rnd() * .08) continue; const h = 1 + (1.2 - q) * 2.2 + rnd() * .6; v.box(x, -h, z, 1, h, 1, mixHex(c1, c2, rnd())); if (rnd() < .3) v.box(x, -h - .8, z, .7, .8, .7, shade(c1, .45)); } };
const treeAt = (v, x, z, h, c) => { v.box(x, 0, z, .3, h, .3, 0x6a452e); v.box(x, h, z, 1.5, 1, 1.5, c).box(x, h + 1, z, 1, .8, 1, mixHex(c, 0xffffff, .12)); };
const people = (v, who) => { for (const k in who) pawn(v, ...who[k]); };

// A quiet house. gate = a door of light opens, with office workers arriving
function setHouse(gate) {
  const v = new Vox(), g = new Vox(); ground(v, 17, 15, 0x6fae62, 0x86c072);
  for (let z = -1; z < 7; z++) v.box(1.2, 0, z, 1.6, .08, .9, z % 2 ? 0xe6d9c3 : 0xd8c8ad);
  v.slab(0, 0, -3.4, 8, 3.2, 5, 0xf6ead2, 0xefdfc2, 1).box(0, 3.2, -3.4, 9, .4, 6, 0xc8553d); for (let i = 1; i < 6; i++) v.box(0, 3.2 + i * .45, -3.4, 9 - i * .15, .45, 6 - i * 1.1, i % 2 ? 0xb84a35 : 0xc8553d);
  v.box(2.8, 4.2, -4.4, .9, 2.4, .9, 0xa8765a).box(1.2, 0, -.86, 1.3, 2.3, .2, 0x2f7f8f); [[-2.6], [-.7], [3]].forEach(([x]) => { g.box(x, 1.2, -.86, 1.1, 1.1, .16, 0xffd978); v.box(x, 1, -.8, 1.4, .16, .3, 0xffffff); });
  g.box(4.06, 1.2, -3.2, .16, 1.1, 1.2, 0xffd978); for (let i = 0; i < 9; i++) { v.box(-7 + i * .8, 0, 5.6, .2, .8, .2, 0xfaf5ea); } v.box(-3.8, .4, 5.6, 6.6, .16, .12, 0xfaf5ea);
  treeAt(v, -6, -1, 2.4, 0x4c9a5a); treeAt(v, 6.4, -4, 3, 0x5aa866); treeAt(v, -5.6, 3.4, 1.6, 0x6cb56a);
  const who = gate ? { 'Steve': [-1.2, 0, 1.6, 'hero'], 'Peggy': [-2.6, 0, 2.2, 'family'], 'Loki': [1.4, 0, 2.2, 'keeper'], 'TVA workers': [6.7, 0, 4.8, 'office'] } : { 'Steve': [.6, 0, 2.2, 'hero'], 'Peggy': [2.1, 0, 2, 'family'] };
  people(v, who); if (gate) { pawn(v, 7.7, 0, 3.4, 'office', .9); pawn(v, 5.4, 0, 6, 'office', .9); for (let i = 0; i < 2; i++) v.box(-5.4 + i * 2.6, 0, 4.4, .4, 3.6, .4, 0xfff7dd); v.box(-4.1, 3.6, 4.4, 3, .4, .4, 0xfff7dd); g.box(-4.1, 0, 4.4, 2.2, 3.6, .12, 0x8ff0e0); }
  const grp = G(v.mesh(), g.mesh({ glow: 1 }), at(halo(0xffc56b, 9, .55), 0, 1.8, 0)); let f; if (gate) { grp.add(at(halo(0x7ff3e0, 8, .9), -4.1, 1.8, 4.4)); f = new Flow([[[-1.2, 1, 1.6], [-2.6, 1.4, 3], [-4.1, 1.6, 4.4]]], 0xc9fff4, 5, .22, .25); grp.add(f.mesh); }
  return { group: grp, who: gate ? { ...who, 'Door to Earth-828': [-4.1, 2.2, 4.4] } : who, cam: { wide: 21, tall: 18, at: [0, 1.2, 0], pitch: .5 }, sky: [0x3b3f7a, 0xf2976b], light: { amb: .55, pow: .62, sun: 0xffc9a0, p: [0, 2, 1], pc: 0xffc56b, pi: .6 }, stars: .5, tick: t => f && f.tick(t) };
}

// Time as a railway. mode: 'fork' = one side track, 'burst' = tower at the end, many tracks
function setRail(mode) {
  const v = new Vox(), g = new Vox(), P = [], run = (a, b, c, col, n = 26) => { const q = new T.QuadraticBezierCurve3(new T.Vector3(...a), new T.Vector3(...b), new T.Vector3(...c)), pts = q.getPoints(n); pts.forEach((p, i) => { if (!i) return; const o = pts[i - 1], an = -Math.atan2(p.z - o.z, p.x - o.x), L = Math.hypot(p.x - o.x, p.z - o.z) + .05, mx = (p.x + o.x) / 2, mz = (p.z + o.z) / 2, y = (p.y + o.y) / 2; v.box(mx, y - .18, mz, .3, .18, 1.7, 0x8a6a4f, an); for (const s of [-.5, .5]) g.box(mx - Math.sin(-an) * s, y, mz + Math.cos(-an) * s, L, .16, .14, col, an); }); P.push(pts.filter((_, i) => i % 5 === 0 || i === n).map(p => [p.x, p.y + .5, p.z])); };
  let who, sky, cam;
  if (mode === 'fork') {
    ground(v, 21, 15, 0x4d7f86, 0x5b9298); run([-11, .2, 3], [0, .2, 3], [11, .2, 3], 0xffe7a0, 30); run([-4, .2, 3], [2, .2, 2.4], [7, 1.6, -6.4], 0x7ff0cf, 22);
    v.box(-4, 0, 4.6, .8, .5, .8, 0x394b54).box(-4, .5, 4.6, .2, 1.8, .2, 0xe8785a).box(-3.7, 2.1, 4.6, .9, .5, .3, 0xff5d4a); // the switch
    for (const [x, c] of [[-8, 0xf2b95f], [1.6, 0xf2b95f], [6.5, 0xf2b95f]]) v.box(x, 0, 5.2, .2, 1.8, .2, 0x6a5a50).box(x, 1.7, 5.2, 1.8, .8, .2, c); treeAt(v, -7, -3, 2, 0x3f8f7c); treeAt(v, -2.4, -4.6, 2.6, 0x4fa18a); treeAt(v, 8.4, -.6, 1.6, 0x3f8f7c);
    who = { 'Loki escapes': [1.6, .5, -.2, 'keeper'] }; people(v, { a: who['Loki escapes'] }); who['Main timeline'] = [7.4, .4, 3]; who['A new branch'] = [5.4, 1.1, -4]; sky = [0x17454f, 0x4fa3a0]; cam = { wide: 25, tall: 17, at: [0, .4, 0], pitch: .56 };
  } else {
    ground(v, 9, 9, 0x4a4258, 0x5a5069); for (let y = 0; y < 9; y++) { const w = 3.4 - y * .2; v.box(0, y, 0, w, 1.02, w, y % 2 ? 0x6d6480 : 0x7d7392); if (y % 2) g.box(w / 2, y + .3, .3, .1, .5, .5, 0xffd27a).box(.3, y + .3, w / 2, .5, .5, .1, 0xffd27a); } v.box(0, 9, 0, 3, .5, 3, 0xe9b45d).box(0, 9.5, 0, .6, 1, .6, 0xe9b45d); g.box(0, 10.5, 0, .9, .9, .9, 0xffe9a8);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .2, r = 13; run([Math.cos(a) * 3, .3, Math.sin(a) * 3], [Math.cos(a + .3) * 7, 1, Math.sin(a + .3) * 7], [Math.cos(a) * r, 2 + (i % 4) * 1.5 - 2, Math.sin(a) * r], [0x7ff0cf, 0xffe7a0, 0xff9a7a, 0x9ec9ff][i % 4], 16); }
    who = { 'He Who Remains': [2.6, 0, 1, 'threat'], 'Sylvie': [.6, 0, 3, 'keeper'] }; people(v, who); sky = [0x1b1430, 0x6a3a5a]; cam = { wide: 26, tall: 22, at: [0, 2.6, 0], pitch: .5 };
  }
  const f = new Flow(P, 0xffffff, 4, .3, .1), grp = G(v.mesh(), g.mesh({ glow: 1 }), f.mesh); if (mode !== 'fork') grp.add(at(halo(0xffd98a, 9, .8), 0, 10.6, 0));
  return { group: grp, who, sky, cam, light: { amb: .58, pow: .66 }, tick: t => f.tick(t) };
}

// Worlds in space. kind: 'meet' two worlds too close; 'three' the last three, with cannons
function setWorlds(kind) {
  const grp = new T.Group(), who = {}, B = [], add = (n, p, r, x, y, z) => { const m = at(ball(new Vox(), r, p).mesh(), x, y, z); grp.add(m); B.push(m); who[n] = [x, y - r - 1.6, z]; return m; }; let f, cam, sky, hs = [];
  if (kind === 'meet') { add('Our Earth', WORLD.w616, 5, 4.4, 0, -4.4); add('Another Earth', WORLD.w10005, 5, -4.4, .8, 4.4); hs = [at(halo(0xff6a4a, 13, .95), 0, .4, 0)]; const p = []; for (let i = 0; i < 12; i++) { const a = i * .52; p.push([[0, .4, 0], [Math.cos(a) * 3, .4 + Math.sin(a) * 4, -Math.cos(a) * 1], [Math.cos(a) * 6, Math.sin(a) * 9, Math.sin(a * 2) * 2]]); } f = new Flow(p, 0xffb08a, 3, .34, .22); cam = { wide: 25, tall: 18, at: [0, -.6, 0], pitch: .3 }; sky = [0x1d1230, 0x8a3038]; }
  else { add('Earth-616', WORLD.w616, 3.6, 7, -1, -5.4); add('Earth-828', WORLD.w828, 3.6, -5.4, -1, 7); add('Earth-10005', WORLD.w10005, 3.6, -2.4, 7.2, -2.4); who['Earth-10005'] = [-2.4, 11.6, -2.4]; const v = new Vox(); [[4.4, 1.5, -2.6], [-2.6, 1.5, 4.4], [-1, 4.4, -1]].forEach(([x, y, z]) => v.box(x, y, z, 1.2, .6, 1.2, 0x37474f, .78).box(x, y + .6, z, .6, 1, .6, 0xe8785a, .78)); grp.add(v.mesh()); const c = [1.2, 2.6, 1.2]; f = new Flow([[[4.4, 2.6, -2.6], [2.8, 2.6, -.6], c], [[-2.6, 2.6, 4.4], [-.6, 2.6, 2.8], c], [[-1, 5.4, -1], [.2, 4, .2], c]], 0x9dfff0, 9, .34, .3); hs = [at(halo(0x7ff3e0, 7, .95), ...c)]; who['Three cannons push'] = [1.2, 3, 1.2]; cam = { wide: 28, tall: 23, at: [0, 2.4, 0], pitch: .34 }; sky = [0x101a30, 0x3a3f7a]; }
  hs.forEach(h => grp.add(h)); grp.add(f.mesh); return { group: grp, who, cam, sky, stars: 1, light: { amb: .5, pow: .8 }, tick: t => { f.tick(t); B.forEach((b, i) => { b.rotation.y = t * .08 * (i % 2 ? -1 : 1); }); hs.forEach(h => { const k = 1 + .12 * Math.sin(t * 4); h.scale.set((kind === 'meet' ? 13 : 7) * k, (kind === 'meet' ? 13 : 7) * k, 1); }); } };
}

// Many islands, one hourglass each: the same person in many timelines
function setGlasses() {
  const v = new Vox(), g = new Vox(), glass = (x, y, z, s) => { v.box(x, y, z, 2.2 * s, .3 * s, 2.2 * s, 0xb8863f).box(x, y + 3.4 * s, z, 2.2 * s, .3 * s, 2.2 * s, 0xb8863f); [[1.7, .3], [1.3, .8], [.7, 1.3], [.7, 1.9], [1.3, 2.4], [1.7, 2.9]].forEach(([w, h], i) => (i === 0 || i === 1 || i === 4 ? g : v).box(x, y + h * s, z, w * s, .5 * s, w * s, i < 2 ? 0xffb347 : i === 4 ? 0xffd27a : 0xbfe3ea)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) v.box(x + a * .95 * s, y, z + b * .95 * s, .18 * s, 3.6 * s, .18 * s, 0x8a6230); };
  for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) { if (((i + k) % 2 && Math.abs(i) + Math.abs(k) > 1) || Math.abs(i - k) > 3) continue; const x = i * 4.6, z = k * 4.6, y = Math.sin(i * 1.7 + k) * 1.3, main = !i && !k; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.box(x + a, y - 1 - rnd() * 1.4 - (a || b ? 0 : 1), z + b, 1, 1.4 + rnd() + (a || b ? 0 : 1), 1, mixHex(0x5a4a72, 0x6d5a86, rnd())); glass(x - .3, y + .3, z - .3, main ? 1.15 : .72); pawn(v, x + 1.2, y + .3, z + 1.2, 'threat', main ? .9 : .7); }
  const grp = G(v.mesh(), g.mesh({ glow: 1 })); return { group: grp, who: { 'Kang': [1.2, .3, 1.2, 'threat'], 'Other versions of Kang': [5.8, 0, 5.8] }, cam: { wide: 25, tall: 21, at: [0, 0, 0], pitch: .5 }, sky: [0x2a1a4a, 0xa0506a], light: { amb: .58, pow: .66 } };
}

// Three towns on three islands: who lives where before the film
function setTowns() {
  const v = new Vox(), g = new Vox(), isl = (cx, cz, c1, c2, fn) => { const q = new Vox(); ground(q, 9, 9, c1, c2); q.b.forEach(b => v.box(b[0] + cx, b[1] - b[4] / 2, b[2] + cz, b[3], b[4], b[5], b[6])); fn((x, y, z, w, h, d, c, r) => v.box(cx + x, y, cz + z, w, h, d, c, r), (x, y, z, w, h, d, c) => g.box(cx + x, y, cz + z, w, h, d, c)); };
  isl(5.4, -5.4, 0x7a8a96, 0x8c9ba6, (b, l) => { [[-2, -2, 5], [0, -2.4, 7.4], [2, -1.8, 4], [-2.6, .4, 3], [2.6, .6, 3]].forEach(([x, z, h], i) => { b(x, 0, z, 1.6, h, 1.6, [0x5a88b0, 0x4a7296, 0x6f9cc0][i % 3]); for (let y = .6; y < h - .5; y += .9) l(x + .82, y, z + .2, .05, .4, .5, 0xffe08a); }); });
  isl(-5.4, 5.4, 0xe0c890, 0xecd9a8, (b, l) => { b(0, 0, -1.6, 2.6, 1, 2.6, 0xffffff); b(0, 1, -1.6, 1.4, 4.4, 1.4, 0x1f9aa8); b(0, 5.4, -1.6, 3.6, .6, 3.6, 0xffffff); b(0, 6, -1.6, 2, .5, 2, 0xe8785a); b(-2.6, 0, .4, 1.8, 1.4, 1.8, 0xe8785a); b(-2.6, 1.4, .4, 1.2, .5, 1.2, 0xffffff); b(2.6, 0, .2, 1.6, 2.2, 1.6, 0x35b0b8); l(0, 5.55, .25, 3, .25, .05, 0xffe08a); });
  isl(-6.6, -6.6, 0x7d5a50, 0x8c6a5a, (b) => { b(0, 0, -1, 5, 2.6, 2.4, 0x9c8a80); b(-1.6, 2.6, -1, 1, 1.6, 1.4, 0x8a786e); b(1.4, 2.6, -1, .8, .8, 1.4, 0x8a786e); for (let i = 0; i < 9; i++) b(-3 + rnd() * 6, 0, 1 + rnd() * 2.4, .7, .4 + rnd() * .6, .7, 0x6d5148, rnd()); });
  const who = { 'New Avengers + Sam': [5.6, 0, -2.6, 'hero'], 'Fantastic Four': [-3.2, 0, 7.4, 'hero'], 'Doom': [-7.6, 0, 8, 'threat'], 'Old X-Men': [-5.6, 0, -4, 'hero'] }; people(v, who);
  const grp = G(v.mesh(), g.mesh({ glow: 1 })); return { group: grp, who, cam: { wide: 27, tall: 21, at: [-1.4, .8, -1.4], pitch: .55 }, sky: [0x1c4f7a, 0x8fc7c4], stars: .3 };
}

// A workshop where an experiment goes wrong
function setLab() {
  const v = new Vox(), g = new Vox(); v.slab(0, -.6, 0, 16, .6, 13, 0x4a5560, 0x56636f, 1); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) if (!(j > 1 && j < 5 && i > 9 && i < 13)) v.box(-7.5 + i, j, -6.3, 1, 1, .6, (i + j) % 2 ? 0x66737f : 0x5a6772); for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) v.box(-8, j, -5.5 + i, .6, 1, 1, (i + j) % 2 ? 0x5f6c78 : 0x54616c);
  v.box(-7.6, 2, -.6, .2, 2.4, 4.4, 0x23443a); for (let i = 0; i < 9; i++) g.box(-7.45, 2.4 + rnd() * 1.6, -2.4 + i * .42, .05, .12, .3, 0xeaf7ee); // board with sums
  v.box(-1.6, 0, -2.4, 4.2, .6, 4.2, 0x39444d).box(-1.6, .6, -2.4, 3.2, .4, 3.2, 0xb98a4b); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; v.box(-1.6 + Math.cos(a) * 1.7, .6, -2.4 + Math.sin(a) * 1.7, .5, 4, .5, 0xb98a4b); } v.box(-1.6, 4.6, -2.4, 3.6, .4, 3.6, 0xb98a4b); for (let i = 0; i < 4; i++) g.box(-1.6, 1.2 + i * .85, -2.4, 1.9 - i % 2 * .5, .5, 1.9 - i % 2 * .5, i % 2 ? 0xff8a5a : 0xffd27a);
  v.box(3.4, 0, -4.6, 3.4, 1.1, 1.3, 0x8a6a4f).box(2.6, 1.1, -4.6, .7, .7, .5, 0x9fd0d8).box(4.2, 1.1, -4.6, .5, 1.1, .5, 0xe8785a);
  const who = { 'Victor von Doom': [2, 0, -1, 'threat'], 'His wife and son': [1.2, 0, 2, 'family'] }; people(v, who); pawn(v, 2.4, 0, 2.4, 'family', .7);
  const q = new Vox(); ground(q, 5, 5, 0x6fae62, 0x86c072); q.b.forEach(b => v.box(b[0] + 9.6, b[1] - b[4] / 2 + 1, b[2] + 6.6, b[3], b[4], b[5], b[6])); v.box(8.2, 1, 5.6, .3, 3, .3, 0xfff7dd).box(10.4, 1, 5.6, .3, 3, .3, 0xfff7dd).box(9.3, 4, 5.6, 2.5, .3, .3, 0xfff7dd); g.box(9.3, 1, 5.6, 1.9, 3, .1, 0x8ff0e0); who['Steve and Peggy arrive'] = [9.8, 1, 7.4, 'hero']; pawn(v, 9.6, 1, 7.6, 'hero', .9); pawn(v, 10.8, 1, 7, 'family', .9);
  const f = new Flow([0, 1, 2, 3].map(i => [[9.3, 2.2 + i * .4, 5.6], [6, 4.4 + i * .5, 3 + i * .4], [2, 4 - i * .3, 0], [-1.6, 2.4, -2.4]]), 0x7fd0ff, 9, .3, .22), h = at(halo(0xff9a5a, 9, .9), -1.6, 2.6, -2.4), grp = G(v.mesh(), g.mesh({ glow: 1 }), f.mesh, h, at(halo(0x7ff3e0, 6, .8), 9.3, 2.6, 5.6));
  return { group: grp, who, cam: { wide: 27, tall: 21, at: [1.2, 1.3, 1], pitch: .55 }, sky: [0x142a35, 0x3f7a6a], stars: .5, light: { amb: .5, pow: .6, p: [-1.6, 3, -1], pc: 0xff9a5a, pi: .9 }, tick: t => { f.tick(t); const k = 9 + Math.sin(t * 7) * 1.2; h.scale.set(k, k, 1); } };
}

// The collection: crystals with someone inside each
function setVault() {
  const v = new Vox(), g = new Vox(); v.slab(0, -.6, 0, 20, .6, 15, 0x2f4a45, 0x37564f, 1); for (let i = 0; i < 20; i++) for (let j = 0; j < 7; j++) if (j < 6 || i % 2) v.box(-9.5 + i, j, -7.2, 1, 1, .6, (i + j) % 2 ? 0x3d5c55 : 0x34504a); for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) if (j < 6 || i % 2) v.box(-10, j, -6.5 + i, .6, 1, 1, (i + j) % 2 ? 0x395750 : 0x304b45);
  const spots = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) spots.push([-7 + i * 3.4, -4.6 + r * 3.5]); const cr = new Vox();
  spots.forEach(([x, z], i) => { v.box(x, 0, z, 2, .35, 2, 0x22332f); pawn(v, x, .35, z, 'held', .85); cr.box(x, .35, z, 1.5, 2.3, 1.5, 0x8fe8d0).box(x, 2.65, z, .9, .4, .9, 0xb9fff0); });
  const cm = cr.mesh(); cm.material = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .42, depthWrite: false }); cm.castShadow = false;
  // the trophy shelf: a broken hourglass
  v.box(8.2, 0, 2.6, 2.2, 1.6, 2.2, 0x6a5a50); v.box(8.2, 1.6, 2.6, 1.6, .25, 1.6, 0xb8863f).box(8, 1.85, 2.5, 1, .5, 1, 0xbfe3ea, .4).box(8.7, 1.9, 3, .4, .6, .3, 0xbfe3ea, .9).box(7.6, 1.85, 3.2, .3, .9, .3, 0x8a6230, .3).box(9, 1.85, 2, .2, 1.3, .2, 0x8a6230); g.box(8.1, 1.86, 3.3, .7, .12, .4, 0xffb347);
  pawn(v, 5.2, 0, 5.6, 'threat', 1.3); const who = { 'Doom': [5.2, .6, 5.6, 'threat'], 'Smashed Kang trophy': [8.2, 1.8, 2.6], 'Wanda': [-7, .3, 2.4, 'held'], 'Doctor Strange': [-3.6, .3, 2.4, 'held'], 'Spider-Man': [3.2, .3, -4.6, 'held'], 'Hulk': [-3.6, .3, -4.6, 'held'] };
  const grp = G(v.mesh(), g.mesh({ glow: 1 }), cm); return { group: grp, who, cam: { wide: 27, tall: 20, at: [-.4, 1.4, -.2], pitch: .56 }, sky: [0x0d1f22, 0x2b5a4a], stars: .3, light: { amb: .5, pow: .55, sun: 0xd5ffe9, p: [4, 4, 4], pc: 0x7fffc0, pi: .5 } };
}

// A tower roof in a storm
function setRoof() {
  const v = new Vox(), g = new Vox(); v.slab(0, -.6, 0, 13, .6, 13, 0x566470, 0x63727f, 1); for (let y = 1; y < 9; y++) v.box(0, -.6 - y * 1.2, 0, 11.6 - y * .25, 1.2, 11.6 - y * .25, y % 2 ? 0x46535e : 0x3d4953); for (let i = 0; i < 13; i += 2) { v.box(-6 + i, 0, -6.2, 1, 1.2, .7, 0x738390).box(-6.2, 0, -6 + i, .7, 1.2, 1, 0x738390); }
  for (let y = 1; y < 8; y += 2) for (let i = -1; i < 2; i++) g.box(i * 3, -1.6 - y * 1.2, 5.78, .9, 1, .1, 0x7dffa8).box(5.78, -1.6 - y * 1.2, i * 3, .1, 1, .9, 0x7dffa8);
  v.box(-3.6, 0, -3.6, 3, .5, 3, 0x7d8d99).box(-3.6, .5, -3.6, .8, 3.4, .8, 0xa9b7bd); [[2, 6, 9.8], [.8, 3.4, 6], [1.8, 1.5, 3.6]].forEach(([x, y, h], i) => g.box(1.2 + x * .3, y, -1.4, .5, h * .42, .5, 0xffe58a));
  const who = { 'Thor': [2.6, 0, -.6, 'hero'], 'Doom': [-.8, 0, 2.4, 'threat'] }; people(v, who); v.box(.2, .02, 4, .9, .16, .7, 0xc4ced3, .5); who['The mask comes off'] = [.4, -1.3, 4.4];
  const p = []; for (let i = 0; i < 16; i++) { const x = -9 + rnd() * 18, z = -9 + rnd() * 18; p.push([[x, 13, z], [x - .6, 4, z], [x - 1.2, -9, z]]); } const f = new Flow(p, 0x9fc4d6, 3, .16, .7), h = at(halo(0xffe58a, 12, .6), 1.6, 5, -1.4); const grp = G(v.mesh(), g.mesh({ glow: 1 }), f.mesh, h);
  return { group: grp, who, cam: { wide: 21, tall: 21, at: [0, .4, 0], pitch: .48 }, sky: [0x141c2a, 0x3f5a5f], stars: 0, light: { amb: .5, pow: .5, sun: 0xcfe2ff, p: [2, 6, 0], pc: 0xffe58a, pi: .7 }, tick: t => { f.tick(t); h.material.opacity = Math.sin(t * 2.3) > .7 ? .95 : .4; } };
}
