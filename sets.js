// The scenes. All of them are original designs that explain an idea; none copies a film set.
const G = (...m) => { const g = new T.Group(); m.forEach(x => x && g.add(x)); return g; };
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
const pal = a => a[Math.floor(rnd() * a.length)];

// ---------- worlds made of cubes ----------
const WORLD = {
  w616: { sea: 0x2f7fd0, land: [0x58b368, 0x4a9e5c, 0x7cc46a], top: 0xeaf4f2 },
  w828: { sea: 0x1f9aa8, land: [0xf0c987, 0xe59a5b, 0xf6e0ae], top: 0xffffff },
  w10005: { sea: 0x4b4660, land: [0x9c5a4a, 0x7f4b47, 0xb77a58], top: 0x8d8a99 },
  grey: { sea: 0x47505f, land: [0x5b6473, 0x687182], top: 0x7a8494 },
};
const wave = (x, y, z, k) => Math.sin(x * k + 1.3) + Math.sin(y * k * 1.2 + 2.1) + Math.sin(z * k * .9 + .7) + Math.sin((x + z) * k * .6);
function ball(v, r, p, cx = 0, cy = 0, cz = 0, s = 1) {
  const R = r / s; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
    const d = Math.hypot(x, y, z); if (d > R || d < R - 1.7) continue;
    const l = wave(x, y, z, 3.1 / R) > .35, c = Math.abs(y) > R * .82 ? p.top : l ? pal(p.land) : mixHex(p.sea, 0xffffff, rnd() * .07), k = l ? 1.12 : 1;
    v.box(cx + x * s * k, cy + (y - .5) * s * k, cz + z * s * k, s * 1.02, s * 1.02, s * 1.02, c);
  } return v;
}

// ---------- the sorting office outside time (stands in for the TVA) ----------
function setOffice(broken) {
  const v = new Vox(), g = new Vox(), wall = [0xe9e2cf, 0xd8cdb4], dr = broken ? [0x5d6a70, 0x6c767a, 0x4d585f] : [0x2f9c95, 0x3fb3a6, 0xf2b95f, 0xe8785a, 0x2f7f8f];
  v.slab(0, -.6, 0, 20, .6, 14, broken ? 0x59636b : 0x8a5f4a, broken ? 0x49525b : 0xa0714f, 1, (i, k) => broken && ((i * 7 + k * 3) % 23 === 0 || (i > 16 && k > 9)) ? null : (i + k) % 2 ? (broken ? 0x555f68 : 0x93664c) : (broken ? 0x4a545d : 0xa87855));
  for (let i = 0; i < 26; i++) { const h = 1 + rnd() * 2.6; v.box(-9 + rnd() * 18, -.6 - h, -6 + rnd() * 12, 1.4, h, 1.4, shade(0x4a5560, .7 + rnd() * .4)); }
  // drawer walls
  const wallAt = (len, put) => { for (let i = 0; i < len; i++) for (let j = 0; j < 7; j++) { if (broken && rnd() < .2 + j * .05) continue; put(i, j, pal(dr), broken && rnd() < .2 ? .6 : 0); } };
  wallAt(18, (i, j, c, out) => { const x = -8.5 + i; if (j > 1 && j < 6 && i > 6 && i < 12) return; v.box(x, j, -6.8, 1, 1, .6, shade(wall[(i + j) % 2], broken ? .55 : 1)).box(x, j + .14, -6.45 + out, .8, .72, .3 + out, c).box(x, j + .42, -6.25 + out * 1.5, .26, .16, .16, 0xfff1c9); });
  wallAt(13, (i, j, c, out) => { const z = -6 + i; if (j > 0 && j < 5 && i > 7 && i < 11) return; v.box(-9.6, j, z, .6, 1, 1, shade(wall[(i + j) % 2], broken ? .5 : .96)).box(-9.25 + out, j + .14, z, .3 + out, .72, .8, c).box(-9.05 + out * 1.5, j + .42, z, .16, .16, .26, 0xfff1c9); });
  // the open window with the line of time passing outside
  const beam = broken ? 0x55606a : 0xffe9a3; (broken ? v : g).box(0, 3.7, -9, 34, .35, .35, beam); if (!broken) { g.box(0, 3.2, -9.3, 34, .12, .12, 0xffb347); g.box(0, 4.4, -9.3, 34, .12, .12, 0xffb347); }
  v.box(.4, 1.9, -6.8, 5.4, .3, .9, 0xc79a5b).box(.4, 6, -6.8, 5.4, .3, .9, 0xc79a5b);
  // desks with lamps
  const desk = (x, z, r) => { v.box(x, 1, z, 2.6, .22, 1.5, broken ? 0x6b5a4e : 0xc98a55, r).box(x - .9, 0, z, .3, 1, 1.1, 0x6e4a3a, r).box(x + .9, 0, z, .3, 1, 1.1, 0x6e4a3a, r); for (let i = 0; i < 3; i++) v.box(x - .7 + i * .25, 1.22 + i * .02, z + .2, .6, .12 + rnd() * .5, .5, 0xfff7e3, rnd()); v.box(x + .9, 1.22, z - .3, .14, .8, .14, 0x34424b); (broken ? v : g).box(x + .9, 1.95, z - .3, .6, .28, .6, broken ? 0x48535c : 0xffe08a); };
  desk(-5.4, -2.6, 0); desk(4.8, -2.8, 0); desk(5.6, 2.2, broken ? .5 : 0); if (!broken) desk(-1.6, -3.2, 0); else v.box(-2, 0, -2.6, 2.6, .22, 1.5, 0x6b5a4e, .7);
  // conveyor carrying cards, one card for each moment
  v.box(-1.5, .7, 4.8, 15, .22, 1.3, broken ? 0x3e474e : 0x37474f).box(-1.5, 0, 4.8, 14.4, .7, .3, 0x27343b); for (let i = 0; i < 15; i++) v.box(-8.5 + i, .9, 4.8, .12, .06, 1.2, 0x6d7f88);
  if (broken) { for (let i = 0; i < 46; i++) v.box(-8 + rnd() * 16, .02 + rnd() * .06, -5 + rnd() * 11, .55, .06, .4, pal([0xfff7e3, 0xe3d6b8, 0xd0c4a5]), rnd() * 3); for (let i = 0; i < 9; i++) v.box(-8 + rnd() * 17, 0, -5 + rnd() * 9, .8 + rnd(), .5 + rnd(), .8 + rnd(), pal([0x58636c, 0x6f7a82, 0x8d8270]), rnd() * 3); }
  // the inspection gate at the belt's end, and a stair to the gallery
  v.box(6.7, 0, 4.1, .4, 2.6, .4, 0xe8785a).box(6.7, 0, 5.5, .4, 2.6, .4, 0xe8785a).box(6.7, 2.6, 4.8, .5, .5, 1.9, 0xe8785a);
  for (let i = 0; i < 6; i++) v.box(-8.2, i * .5, 3.2 - i * .7, 1.6, .5, .7, broken ? 0x5e676d : 0x8fb7b4); 
  const who = broken ? { 'Thor': [2.2, 0, 1.2, 'hero'], 'Steve': [-4.6, 0, 1.4, 'hero'], 'Fake Mobius': [4.4, 0, .4, 'threat'] } : { 'TVA workers': [-4.4, 0, -.6, 'office'], 'Mobius': [3.4, 0, .2, 'office'], 'Loki': [.6, 0, 1.6, 'keeper'] };
  for (const k in who) pawn(v, ...who[k].slice(0, 4)); if (!broken) { pawn(v, 6.4, 0, -.8, 'office', .9); pawn(v, -6.6, 0, -.8, 'office', .9); }
  const grp = G(v.mesh(), g.mesh({ glow: 1 })), cards = new Flow([[[-9, 1.15, 4.8], [-2, 1.15, 4.8], [6, 1.15, 4.8]]], 0xfff3c4, 7, .42, broken ? 0 : .06), line = new Flow([[[-17, 3.9, -9], [0, 3.9, -9], [17, 3.9, -9]]], 0xffffff, 10, .4, .07);
  if (!broken) { grp.add(cards.mesh, line.mesh, at(halo(0xffc46b, 13, .5), 0, 4, -8.6)); [[-4.5, -2.9], [5.7, -3.1], [6.5, 1.9], [-.7, -3.5]].forEach(([x, z]) => grp.add(at(halo(0xffcf7a, 4, .55), x, 2, z))); }
  return { group: grp, who, cam: { wide: 25, tall: 21, at: [-.6, 1.7, -.4], pitch: .58 }, sky: broken ? [0x101a26, 0x33283d] : [0x0f4a5a, 0x2b8f8c], stars: broken ? .5 : .9, light: broken ? { amb: .5, pow: .5, sun: 0xb9c7ff } : { p: [0, 5, 2], pc: 0xffc37a, pi: .5 }, tick: t => { if (!broken) { cards.tick(t); line.tick(t); } } };
}

// ---------- the lantern tree (stands in for the tree of timelines) ----------
function setTree(dead) {
  const v = new Vox(), glow = [new Vox(), new Vox(), new Vox()], bark = dead ? [0x59606b, 0x4a515c, 0x6b7280] : [0x7a5236, 0x8f6440, 0x6a452e], leaf = dead ? null : [0xffd166, 0x9be38f, 0x5fd6a8, 0xffb35c, 0xe6f58a];
  // floating rock
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z) + Math.sin(x * 1.3) * .5; if (d > 7.2) continue; const dep = 1 + (7.2 - d) * .75 + rnd(); v.box(x, -dep, z, 1, dep, 1, d > 6 ? (dead ? 0x4c5661 : 0x57765f) : pal(dead ? [0x57616c, 0x4f5964] : [0x5f9a62, 0x6cab68, 0x558b5b])); v.box(x, -dep - 1.2 * rnd(), z, .8, 1.2, .8, 0x4a4450); }
  // trunk, with a hollow in the front
  for (let y = 0; y < 9; y++) { const r = 2.5 - y * .13 + (y < 2 ? (2 - y) * .55 : 0); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z); if (d > r || d < r - 1.6) continue; if (y > 0 && y < 5 && x + z > 1.6 && Math.abs(x - z) < 2.6) continue; v.box(x * .98, y, z * .98, 1, 1.02, 1, pal(bark)); } }
  const tips = [], limb = (x, y, z, a, el, len, w, n) => { const st = Math.ceil(len / .7); for (let i = 0; i < st; i++) { x += Math.cos(a) * Math.cos(el) * .7; z += Math.sin(a) * Math.cos(el) * .7; y += Math.sin(el) * .7; el += .02; v.box(x, y, z, w, w, w, pal(bark), a); } if (n) for (const s of [-1, 1]) limb(x, y, z, a + s * (.45 + rnd() * .3), el * .7 + rnd() * .3, len * .72, w * .72, n - 1); else tips.push([x, y, z]); };
  for (let i = 0; i < 6; i++) limb(0, 7.6 + (i % 2) * .9, 0, i * 1.047 + .3, .5 + (i % 3) * .2, 3.4, 1.15, 2);
  if (!dead) tips.forEach(([x, y, z], i) => { for (let k = 0; k < 16; k++) { const a = rnd() * 6.3, r = rnd() * 1.9; glow[(i + k) % 3].box(x + Math.cos(a) * r, y + (rnd() - .3) * 1.9, z + Math.sin(a) * r, .5 + rnd() * .5, .5 + rnd() * .4, .5 + rnd() * .5, pal(leaf)); } });
  else for (let i = 0; i < 60; i++) { const a = rnd() * 6.3, r = 2.6 + rnd() * 4.2; v.box(Math.cos(a) * r, .02, Math.sin(a) * r, .5, .1, .5, pal([0x7a8391, 0x68717e]), a); }
  // each lantern is one world
  const paths = [], names = {}, hang = (x, y, z, r, p, on) => { v.box(x, y + r, z, .1, 2.4, .1, dead && !on ? 0x5d6672 : 0xe8d9a0); ball(v, r, p, x, y, z, r / 3); };
  const pick = tips.filter((q, i) => i % 3 === 0 && Math.hypot(q[0], q[2]) > 4.6).slice(0, 9), three = [WORLD.w616, WORLD.w828, WORLD.w10005];
  pick.forEach(([x, y, z], i) => { const on = !dead; hang(x, y - 3.2, z, .95, on ? [WORLD.w616, WORLD.w828, WORLD.w10005, WORLD.grey][i % 4 === 3 ? i % 3 : i % 4] : WORLD.grey, on); paths.push([[1.3, 2.4, 1.3], [.4, 7.4, .4], [x * .55, y - 1.4, z * .55], [x, y, z], [x, y - 2, z]]); });
  if (dead) [[7.4, 3.6, -2], [7.4, 9.4, -1.6], [-2, 5, 7.4]].forEach(([x, y, z], i) => { ball(v, 1.15, three[i], x, y, z, .4); names[['Earth-616', 'Earth-828', 'Earth-10005'][i]] = [x, y - 1.2, z]; paths.push([[1.4, 2.4, 1.4], [x * .5, y + 1.6, z * .5], [x, y + .9, z]]); });
  const grp = G(v.mesh()), gm = glow.filter(q => q.b.length).map(q => q.mesh({ glow: 1 })); gm.forEach(m => grp.add(m));
  const f = new Flow(paths, dead ? 0xff9a7a : 0xfff6cf, dead ? 6 : 5, dead ? .16 : .26, dead ? .05 : .1); grp.add(f.mesh);
  const pv = new Vox(); if (!dead) pawn(pv, 1.5, 0, 1.5, 'keeper', 1.15); else pv.box(1.4, 0, 1.4, 1.2, .3, .8, 0x7d8894, .6).box(2, 0, .9, .7, .5, .6, 0x8a95a1, .3); grp.add(pv.mesh());
  const heart = new Vox(); heart.box(0, -.4, 0, .8, .8, .8, dead ? 0x39424c : 0xff6a55); const hm = at(heart.mesh({ glow: !dead }), 1.5, dead ? 1.6 : 4.1, 1.5); hm.rotation.set(.6, .7, 0); grp.add(hm);
  if (!dead) grp.add(at(halo(0xffd98a, 20, .35), 0, 11, 0), at(halo(0xff8a6a, 5, .8), 1.7, 4, 1.7)); else { const p = new Vox(); pawn(p, 4.4, 0, 2.4, 'hero'); pawn(p, 2.6, 0, 4.4, 'hero'); grp.add(p.mesh()); names['Thor and Steve'] = [4.4, 0, 2.4]; }
  return { group: grp, who: dead ? { ...names, 'Empty heart': [1.5, 2, 1.5] } : { 'Loki': [1.5, -2, 1.5], 'World Heart (named in 2026)': [1.5, 3.2, 1.5], 'One lantern = one world': pick[2] ? [pick[2][0], pick[2][1] - 4.4, pick[2][2]] : [5, 5, 0] }, cam: { wide: 23, tall: 26, at: [0, 5.6, 0], pitch: .36 }, sky: dead ? [0x141827, 0x4a2a38] : [0x0d3b3f, 0x2a7f6b], light: dead ? { amb: .5, pow: .55, sun: 0xffc1ad, p: [2, 2, 2], pc: 0xff6a4a, pi: .5 } : { amb: .6, pow: .6, sun: 0xfff0c9, p: [2.4, 4, 2.4], pc: 0xffa066, pi: 1.1 },
    tick: t => { f.tick(t); gm.forEach((m, i) => { const k = .84 + .16 * Math.sin(t * 1.4 + i * 2.1); m.material.color.setRGB(k, k, k); }); if (!dead) { const k = 1 + .14 * Math.sin(t * 3); hm.scale.set(k, k, k); hm.rotation.y = t * .8; } } };
}

// ---------- Battleworld: two worlds meet, pieces fly together ----------
const REGION = [
  { n: 'Doomstadt', c: [0xf6f1e2, 0xe9dcb8, 0xffffff], f: 'castle' }, { n: 'Savage Land', c: [0x3f8f4e, 0x57a653, 0x2f7a45], f: 'tree' }, { n: 'Helios', c: [0xe9b45d, 0xf2c878, 0xd89a48], f: 'pit' }, { n: 'Avalon', c: [0x7fae62, 0x92bd70, 0x6c9a58], f: 'keep' },
  { n: 'City of machines', c: [0x4e6d8c, 0x5f81a3, 0x3f5b78], f: 'tower' }, { n: '', c: [0xdfeaf2, 0xc9dbe8], f: 'ice' }, { n: '', c: [0xa3473a, 0xc05a41, 0x7f3a35], f: 'lava' }, { n: '', c: [0x2f7fd0, 0x3a8bdc], f: '' }, { n: '', c: [0x8a6bb0, 0x9d7fc2], f: 'tree2' }, { n: '', c: [0x2f9aa0, 0x3cb0b2], f: '' }, { n: '', c: [0xb98c66, 0xa67a57], f: 'rock' }, { n: '', c: [0x6f7a86, 0x838e99], f: 'tower' },
];
function setBattle(open) {
  const R = 8, dirs = [[.62, .62, .5], [-.25, .3, .95], [.97, .02, .28], [.35, -.55, .78], [-.55, .82, .3], [.45, .75, -.55], [-.95, .05, .3], [.1, -.98, .1], [-.4, .3, -.9], [.7, -.45, -.6], [-.7, -.6, .4], [-.6, -.4, -.75]].map(d => new T.Vector3(...d).normalize());
  const vs = REGION.map(() => new Vox()), q = new T.Vector3();
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
    const d = Math.hypot(x, y, z); if (d > R + .2 || d < R - 1.6) continue; q.set(x, y, z).normalize(); let b = 0, bd = -2, s2 = -2; dirs.forEach((k, i) => { const e = q.dot(k); if (e > bd) { s2 = bd; bd = e; b = i; } else if (e > s2) s2 = e; });
    const rim = bd - s2 < .045; vs[b].box(x, y - .5, z, 1.02, 1.02, 1.02, rim ? shade(REGION[b].c[0], .6) : pal(REGION[b].c));
  }
  // small landmarks standing on each region
  const parts = vs.map((v, i) => {
    const m = v.mesh(), g = G(m), f = new Vox(), k = REGION[i].f;
    if (k === 'castle') { f.box(0, 0, 0, 3.4, .5, 3.4, 0xe9dcb8).box(0, .5, 0, 1.6, 2.6, 1.6, 0xffffff).box(0, 3.1, 0, .9, 1.8, .9, 0xf0c766); for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) f.box(a, .5, b, .7, 1.9, .7, 0xfaf4e4).box(a, 2.4, b, .4, .8, .4, 0xf0c766); }
    if (k === 'tree' || k === 'tree2') for (let j = 0; j < 9; j++) { const a = rnd() * 6.3, r = .4 + rnd() * 2.3, h = .8 + rnd(); f.box(Math.cos(a) * r, 0, Math.sin(a) * r, .24, h, .24, 0x6a452e).box(Math.cos(a) * r, h, Math.sin(a) * r, .9, .8, .9, k === 'tree' ? 0x2f7a45 : 0xd59be0); }
    if (k === 'pit') { for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283; f.box(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9, .8, 1.1, .8, j % 2 ? 0xc98645 : 0xe2a862, -a); } f.box(0, -.1, 0, 3, .25, 3, 0xf7dda5); pawn(f, 0, .15, 0, 'hero', .75); }
    if (k === 'keep') f.box(0, 0, 0, 1.6, 1.3, 1.6, 0x9aa0a6).box(.6, 1.3, .6, .6, .9, .6, 0x868d94).box(.6, 2.2, .6, .3, .5, .3, 0xd9534f);
    if (k === 'tower') for (let j = 0; j < 8; j++) f.box(-1.6 + (j % 3) * 1.4, 0, -1.4 + Math.floor(j / 3) * 1.4, .8, 1 + rnd() * 2.4, .8, pal([0x7fa8c9, 0x56799a, 0xb6d4e6]));
    if (k === 'ice' || k === 'rock') for (let j = 0; j < 6; j++) f.box(-1.4 + rnd() * 2.8, 0, -1.4 + rnd() * 2.8, .8, .6 + rnd() * 1.6, .8, pal(k === 'ice' ? [0xffffff, 0xbcd8ea] : [0xa67a57, 0x8c6446]), rnd());
    if (k === 'lava') for (let j = 0; j < 6; j++) f.box(-1.5 + rnd() * 3, 0, -1.5 + rnd() * 3, .9, .3 + rnd(), .9, pal([0xff8a3c, 0x5b2b2b]), rnd());
    if (f.b.length) { const fm = f.mesh(); fm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dirs[i]); fm.position.copy(dirs[i]).multiplyScalar(R - .3); fm.scale.setScalar(k === 'castle' ? 1.35 : 1.2); g.add(fm); } return g;
  });
  const planet = G(...parts), A = G(ball(new Vox(), 5, WORLD.w616).mesh()), B = G(ball(new Vox(), 5, WORLD.w828).mesh()), seed = at(halo(0x8dffb0, 10, .9), 0, 0, 0), flash = at(halo(0xffffff, 34, 0), 0, 0, 0), sparks = new Flow([], 0xffffff, 0);
  const sv = new Vox(); sv.box(0, -.6, 0, 1.2, 1.2, 1.2, 0x7dffa8); const core = sv.mesh({ glow: 1 });
  const grp = G(planet, A, B, seed, core, flash); const st = { f: open ? 1 : 0 };
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const s = { group: grp, slider: 1, who: open ? {} : { 'Earth-616': [-11, -6.6, 0], 'Earth-828': [11, -6.6, 0] }, cam: { wide: open ? 22 : 30, tall: open ? 22 : 25, at: [0, open ? .4 : 0, 0], yaw: .62, pitch: .42 }, sky: open ? [0x10343a, 0x8a5a4a] : [0x1a1530, 0x7a2f3a], light: { amb: .58, pow: .72 },
    f: 0, setF(f) { this.f = f; const meet = ease(f / .38), away = 1 - ease((f - .42) / .58), on = f > .37; A.visible = B.visible = !on; planet.visible = on; const d = 9.6 - meet * 4.8; const cy = Math.cos(.62), sy = Math.sin(.62); A.position.set(-d * cy, 0, d * sy); B.position.set(d * cy, 0, -d * sy);
      parts.forEach((p, i) => { p.position.copy(dirs[i]).multiplyScalar(away * (6.5 + i % 3 * 1.5)); p.rotation.set(away * (i % 2 ? 2 : -2.4), away * 3, away * (i % 3 - 1)); });
      const near = Math.max(0, 1 - Math.abs(f - .38) / .12); flash.material.opacity = near * .95; core.visible = seed.visible = f > .28 && f < .98; seed.material.opacity = .9 * (1 - ease((f - .7) / .28));
      this.who = f < .3 ? { 'Earth-616': [A.position.x, -6.8, A.position.z], 'Earth-828': [B.position.x, -6.8, B.position.z] } : f < .93 ? { 'World Heart': [0, .6, 0] } : Object.fromEntries(REGION.map((r, i) => [r.n, dirs[i].clone().multiplyScalar(R + 1.6).toArray()]).filter(r => r[0]).slice(0, open ? 5 : 3)); },
    tick(t) { planet.rotation.y = open ? Math.sin(t * .12) * .12 : 0; core.rotation.set(t, t * 1.3, 0); A.rotation.y = t * .1; B.rotation.y = -t * .12; } };
  s.setF(open ? 1 : 0); return s;
}
