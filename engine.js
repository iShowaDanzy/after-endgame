// Small 3D pixel engine: boxes merged into one mesh, drawn at low resolution, then outlined and dithered.
const T = THREE;
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(4242);
const mixHex = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t).getHex();
const shade = (c, k) => { const q = new T.Color(c); q.multiplyScalar(k); return q.getHex(); };

const LIT = new T.MeshLambertMaterial({ vertexColors: true });
const UNIT = (() => { const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(); return { p: g.attributes.position.array, n: g.attributes.normal.array }; })();

// Collects boxes, then bakes them into a single mesh.
class Vox {
  constructor() { this.b = []; }
  // x,z = centre, y = bottom, w,h,d = size, c = colour, r = turn around y
  box(x, y, z, w, h, d, c, r = 0) { this.b.push([x, y + h / 2, z, w, h, d, c, r]); return this; }
  // a slab made of tiles with small colour changes, so that big areas have texture
  slab(x, y, z, w, h, d, c1, c2 = c1, s = 1, pick = null) {
    const nx = Math.max(1, Math.round(w / s)), nz = Math.max(1, Math.round(d / s)), tw = w / nx, td = d / nz;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const px = x - w / 2 + tw * (i + .5), pz = z - d / 2 + td * (k + .5);
      const c = pick ? pick(i, k, px, pz) : mixHex(c1, c2, rnd());
      if (c != null) this.box(px, y, pz, tw, h, td, c);
    }
    return this;
  }
  mesh(opt = {}) {
    const n = this.b.length, P = new Float32Array(n * 108), N = new Float32Array(n * 108), C = new Float32Array(n * 108), col = new T.Color();
    this.b.forEach(([x, y, z, w, h, d, c, r], i) => {
      const s = Math.sin(r), k = Math.cos(r); col.setHex(c);
      for (let v = 0; v < 36; v++) {
        const o = i * 108 + v * 3, a = UNIT.p[v * 3] * w, b = UNIT.p[v * 3 + 2] * d, na = UNIT.n[v * 3], nb = UNIT.n[v * 3 + 2];
        P[o] = x + a * k + b * s; P[o + 1] = y + UNIT.p[v * 3 + 1] * h; P[o + 2] = z - a * s + b * k;
        N[o] = na * k + nb * s; N[o + 1] = UNIT.n[v * 3 + 1]; N[o + 2] = -na * s + nb * k;
        C[o] = col.r; C[o + 1] = col.g; C[o + 2] = col.b;
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
    const m = new T.Mesh(g, opt.glow ? new T.MeshBasicMaterial({ vertexColors: true }) : LIT);
    m.castShadow = !opt.glow && !opt.flat; m.receiveShadow = !opt.glow;
    return m;
  }
}

const haloTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c);
})();
function halo(color, size, power = .6) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color, blending: T.AdditiveBlending, transparent: true, opacity: power, depthWrite: false, depthTest: false }));
  s.scale.set(size, size, 1); s.userData.halo = 1; return s;
}

// Small lights that travel along paths. paths: arrays of [x,y,z]
class Flow {
  constructor(paths, color, per = 5, size = .22, speed = .12) {
    this.paths = paths.map(p => { const c = new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))); return c.getPoints(40); });
    this.per = per; this.speed = speed; this.size = size;
    this.mesh = new T.InstancedMesh(new T.BoxGeometry(size, size, size), new T.MeshBasicMaterial({ color }), paths.length * per);
    this.mesh.frustumCulled = false; this.m = new T.Matrix4(); this.tick(0);
  }
  tick(t) {
    let n = 0;
    this.paths.forEach((p, i) => { for (let k = 0; k < this.per; k++) {
      const u = ((t * this.speed + k / this.per + i * .137) % 1 + 1) % 1, f = u * (p.length - 1), a = p[Math.floor(f)], b = p[Math.min(p.length - 1, Math.floor(f) + 1)], q = f % 1;
      this.m.makeTranslation(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, a.z + (b.z - a.z) * q); this.mesh.setMatrixAt(n++, this.m);
    } });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// What each marker colour means. Markers are plain game pawns: colour = part in the story, never a likeness.
const ROLE = { hero: 0x4aa3ff, keeper: 0x35d0a5, office: 0xb79cff, family: 0xffd35c, threat: 0xff5d4a, held: 0xa9b7bd };
function pawn(v, x, y, z, role, s = 1) {
  const c = ROLE[role], d = shade(c, .72), l = mixHex(c, 0xffffff, .35);
  v.box(x, y, z, 1.1 * s, .25 * s, 1.1 * s, d).box(x, y + .25 * s, z, .8 * s, .2 * s, .8 * s, c).box(x, y + .45 * s, z, .5 * s, .6 * s, .5 * s, c)
   .box(x, y + 1.05 * s, z, .75 * s, .15 * s, .75 * s, d).box(x, y + 1.2 * s, z, .62 * s, .6 * s, .62 * s, c).box(x, y + 1.8 * s, z, .36 * s, .14 * s, .36 * s, l);
}

const POST_F = `precision highp float;
uniform sampler2D tC,tD;uniform vec2 res;uniform vec3 top,bot;uniform float fade,time,stars,range;varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bayer(vec2 p){vec2 q=floor(mod(p,4.));float x=q.x,y=q.y;
 float a=mod(x,2.),b=mod(y,2.),c=floor(x/2.),d=floor(y/2.);
 float m=mod(a+b,2.)*2.+b;float n=mod(c+d,2.)*2.+d;return (m*4.+n+.5)/16.;}
void main(){vec2 px=floor(vUv*res);vec2 o=1./res;vec4 c=texture2D(tC,vUv);float d=texture2D(tD,vUv).r;float by=bayer(px);
 float e=0.;for(int i=0;i<4;i++){vec2 s=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);e=max(e,(texture2D(tD,vUv+s*o).r-d)*range);}
 vec3 k=c.rgb;
 if(d>=.9999){float g=clamp(vUv.y+(by-.5)*.22,0.,1.);vec3 b=mix(bot,top,floor(g*7.)/6.);
  float h=hash(px);if(h>.9965&&stars>0.){float tw=.55+.45*sin(time*1.7+h*9e3);b+=vec3(.9,.95,1.)*tw*stars*(h>.9985?1.:.5);}k=b+c.rgb;}
 else{float l=dot(k,vec3(.33));if(e>1.5&&l<.88)k*=.5;}
 k=floor(k*13.+by*.9)/13.;
 if(fade<1.&&by>fade)k=mix(bot,top,.35);
 gl_FragColor=vec4(k,1.);}`;

class Stage {
  constructor(canvas) {
    this.cv = canvas;
    this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
    this.r.setPixelRatio(1); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.BasicShadowMap; this.r.shadowMap.autoUpdate = false;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 160);
    this.scene = new T.Scene();
    this.hemi = new T.HemisphereLight(0xffffff, 0x445566, .62); this.sun = new T.DirectionalLight(0xffffff, .72);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); const s = this.sun.shadow.camera; s.left = s.bottom = -24; s.right = s.top = 24; s.near = 1; s.far = 90; this.sun.shadow.bias = -.002; this.sun.shadow.normalBias = .06;
    this.sun.position.set(14, 30, 8); this.p1 = new T.PointLight(0xffffff, 0, 30, 1.4); this.scene.add(this.hemi, this.sun, this.sun.target, this.p1);
    this.rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: new T.DepthTexture(4, 4) });
    this.rt.depthTexture.type = T.UnsignedIntType;
    this.u = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, res: { value: new T.Vector2(4, 4) }, top: { value: new T.Color() }, bot: { value: new T.Color() }, fade: { value: 1 }, time: { value: 0 }, stars: { value: 1 }, range: { value: 160 } };
    this.post = new T.Scene(); this.post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: POST_F, depthTest: false, depthWrite: false })));
    this.pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.yaw = 0; this.vy = 0; this.t = 0; this.set = null; this.sets = {}; this.v3 = new T.Vector3();
  }
  size(w, h) {
    this.w = w; this.h = h; const px = w < 700 ? 1.75 : w < 1100 ? 2.25 : 2.6; this.lw = Math.max(80, Math.round(w / px)); this.lh = Math.max(80, Math.round(h / px));
    this.r.setSize(this.lw, this.lh, false); this.rt.setSize(this.lw, this.lh); this.u.res.value.set(this.lw, this.lh); this.fit();
  }
  // Fits the set's box (wide, tall) into the part of the screen that is free
  fit() {
    if (!this.set || !this.w) return; const c = this.set.cam, a = this.w / this.h; let hh = Math.max(c.tall / 2, c.wide / 2 / a);
    this.cam.top = hh; this.cam.bottom = -hh; this.cam.right = hh * a; this.cam.left = -hh * a; this.cam.updateProjectionMatrix();
  }
  // A set is {group, cam:{wide,tall,at:[x,y,z],yaw,pitch}, sky:[top,bottom], stars, tick(t,dt), who:{name:[x,y,z]}}
  use(key, make) {
    if (this.set) this.scene.remove(this.set.group);
    if (!this.sets[key]) { this.sets[key] = make(); }
    const keys = Object.keys(this.sets); if (keys.length > 5) { const old = keys.find(k => k !== key); this.sets[old].group.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); }); delete this.sets[old]; }
    const s = this.set = this.sets[key]; this.scene.add(s.group);
    this.u.top.value.setHex(s.sky[0]); this.u.bot.value.setHex(s.sky[1]); this.u.stars.value = s.stars ?? 1;
    const L = s.light || {}; this.hemi.color.setHex(L.sky ?? 0xffffff); this.hemi.groundColor.setHex(L.ground ?? 0x44566a); this.hemi.intensity = L.amb ?? .62; this.sun.color.setHex(L.sun ?? 0xfff3dd); this.sun.intensity = L.pow ?? .72;
    if (L.p) { this.p1.position.set(...L.p); this.p1.color.setHex(L.pc); this.p1.intensity = L.pi ?? 1; } else this.p1.intensity = 0;
    this.yaw = 0; this.vy = 0; this.r.shadowMap.needsUpdate = true; this.fit(); if (s.enter) s.enter(); this.u.fade.value = 0;
  }
  draw(dt, still) {
    const s = this.set; if (!s) return; this.t += dt; const t = this.t;
    this.yaw += this.vy * dt; this.vy *= Math.pow(.04, dt); this.u.fade.value = still ? 1 : Math.min(1, this.u.fade.value + dt * 2.6); this.u.time.value = t;
    if (s.tick) s.tick(t, dt);
    const c = s.cam, y = (c.yaw ?? .78) + this.yaw + (still ? 0 : Math.sin(t * .25) * .06), p = c.pitch ?? .55, R = 70;
    this.cam.position.set(c.at[0] + Math.sin(y) * Math.cos(p) * R, c.at[1] + Math.sin(p) * R, c.at[2] + Math.cos(y) * Math.cos(p) * R); this.cam.lookAt(...c.at);
    this.r.setRenderTarget(this.rt); this.r.setClearColor(0, 1); this.r.clear(); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.post, this.pc);
  }
  where(p) { this.v3.set(...p).project(this.cam); return [(this.v3.x + 1) / 2 * this.w, (1 - this.v3.y) / 2 * this.h]; }
}
