import { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, breathe, dust, puff, unwarp, look, shake, blinkAt, start, mund } from '/engine/kit.js';
const PI = Math.PI, S = TL.S, G = () => new THREE.Group();
const cap = (x, n = 0) => TL.caps.filter(c => c.text === x)[n].t0;
const torus = (r, d, mat, a = PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, d, 10, 30, a), typeof mat === 'number' ? M(mat) : mat); m.castShadow = true; return m; };
scene.background = new THREE.Color(0x07070a);

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
// kahle Stelle an Kubis Hinterkopf
const glatze = G(); K.neck.add(glatze);
const platte = cyl(.35, .35, .04, new THREE.MeshBasicMaterial({ color: 0xdadada }), 0, .8, -.612); platte.rotation.x = PI / 2; platte.scale.z = .76; platte.castShadow = false; glatze.add(platte);
for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, q = box(.11 + rnd(i) * .08, .1 + rnd(i + 9) * .08, .04, 0x18b7a6, Math.cos(a) * .33, .8 + Math.sin(a) * .25, -.625, .02); q.castShadow = false; q.rotation.z = a + rnd(i) * .7; glatze.add(q); }
glatze.add(box(.14, .07, .02, new THREE.MeshBasicMaterial({ color: 0xffffff }), .16, .93, -.645, .02)); for (const x of [-.05, .02, .09]) { const haar = box(.025, .2, .025, 0x18b7a6, x, .8, -.68, .01); haar.rotation.set(-.6, 0, (x - .02) * 5); haar.castShadow = false; glatze.add(haar); }
// Heiligenschein und Fluegel fuer Kubis Fassung
const schein = torus(.5, .07, new THREE.MeshBasicMaterial({ color: 0xffe14d })); schein.rotation.x = PI / 2 - .25; schein.position.y = 1.85; K.neck.add(schein);
const fluegel = G(); K.tor.add(fluegel);
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = box(.8 - i * .13, .2, .1, 0xffffff, s * (.95 - i * .06), .85 - i * .2, -.32, .06); q.rotation.z = s * (.35 - i * .12); fluegel.add(q); }
// Kommissar: Mantel, Hut, Bart in zwei Fassungen
O.root.traverse(o => { if (!o.isMesh || !o.material.color) return; const h = o.material.color.getHex(); if (h === 0x7b4be0) o.material.color.set(0x8a857c); if (h === 0x5a32b4) o.material.color.set(0x55514b); if ([0xff4d4d, 0xffd23f, 0x40c4ff].includes(h)) o.material.color.set(0x3b3835); if (h === 0xff7a2f) o.material.color.set(0x222222); });
const hut = G(); hut.add(cyl(.98, .98, .07, 0x4a4742, 0, 1.2, 0), box(1.12, .46, 1.02, 0x4a4742, 0, 1.44, 0, .14), box(1.15, .13, 1.05, 0x1c1b1a, 0, 1.28, 0, .03)); hut.children[0].scale.z = 1.05; hut.rotation.x = -.05; O.neck.add(hut);
const tufts = O.neck.children.slice(7, 9), bart = O.neck.children.slice(9, 13);
const locke = (i, x, y, z, k = 1, c) => { const q = box((.15 + rnd(i + 3) * .07) * k, (.13 + rnd(i + 5) * .05) * k, .13 * k, c ?? [0xf6f7fb, 0xe4e6ee, 0xd3d6e0][i % 3], x, y, z, .055); q.rotation.set(rnd(i + 1) * 3, rnd(i + 2) * 3, rnd(i + 4) * 3); return q; };
const haelfte = s => { const g = G(); let n = s > 0 ? 200 : 0; const p = (x, y, z) => g.add(locke(n, s * x + (rnd(n + 40) - .5) * .05, y + (rnd(n + 41) - .5) * .05, z, 1.12)), q = () => n++;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6 - Math.max(0, y - 1); x++) { p(.05 + x * .105, .2 - y * .13, .57 - x * .012); q(); }
  for (let y = 0; y < 4; y++) { p(.58, .24 + y * .12, .5); q(); p(.63, .22 + y * .12, .36); q(); } for (let x = 0; x < 4; x++) { p(.08 + x * .09, .43 - x * .02, .58); q(); } return g; };
const halb = haelfte(-1), rest = haelfte(1); O.neck.add(halb, rest);
const bartAn = k => { bart.forEach(b => b.visible = false); rest.visible = k === 1; };
// Papagei, schaut nach +z
function makePapagei() {
  const root = G(), body = G(), neck = G(), rot = 0xf0202c, gelb = 0xffcf1a, blau = 0x1a6bff; root.add(body); body.add(neck);
  body.add(box(.52, .62, .46, rot, 0, .36, 0, .14), box(.36, .42, .08, gelb, 0, .32, .22, .05), box(.24, .7, .1, blau, 0, -.02, -.32, .04), box(.13, .8, .08, gelb, 0, -.12, -.38, .03)); body.children[2].rotation.x = body.children[3].rotation.x = .45;
  const wings = [-1, 1].map(s => { const p = G(); p.position.set(s * .28, .56, 0); p.add(box(.12, .26, .42, rot, s * .05, -.06, 0, .05), box(.12, .2, .4, gelb, s * .05, -.26, -.02, .04), box(.1, .24, .34, blau, s * .05, -.45, -.05, .04)); body.add(p); return p; });
  neck.position.y = .66; neck.add(box(.56, .52, .5, rot, 0, .26, 0, .14));
  const eyes = [-1, 1].map(s => { const e = G(); e.position.set(s * .165, .33, .245); e.add(box(.21, .23, .05, 0xffffff, 0, 0, 0, .04)); const p = box(.1, .13, .03, 0x15101c, 0, 0, .03, .02), l = box(.215, .12, .035, 0xb5121c, 0, .07, .025, .02); e.add(p, l); e.p = p; e.l = l; neck.add(e); return e; });
  const ob = G(); ob.position.set(0, .2, .24); ob.add(box(.24, .16, .26, 0xffbe1a, 0, 0, .1, .05), box(.17, .2, .13, 0xffbe1a, 0, -.07, .22, .04)); neck.add(ob);
  const ub = G(); ub.position.set(0, .1, .22); ub.add(box(.17, .08, .2, 0xe89a10, 0, -.03, .08, .03), box(.09, .04, .14, 0xff6b7d, 0, .015, .08, .02)); neck.add(ub);
  const kamm = [0, 1, 2].map(i => { const q = G(); q.position.set(0, .5, .08 - i * .13); q.add(box(.1, .3, .09, i % 2 ? gelb : rot, 0, .12, 0, .03)); neck.add(q); return q; });
  const fuss = [-1, 1].map(s => { const f = box(.14, .07, .22, 0x3a3642, s * .13, .02, .1, .03); root.add(f); return f; });
  const P = { root, body, neck, wings, ub, eyes, kamm, fuss };
  P.set = ({ mouth = 0, lx = 0, ly = 0, lid = 0, wide = 0, wing = 0, crest = 0, flap = 0 } = {}) => {
    ub.rotation.x = mouth * .85; ob.rotation.x = -mouth * .22;
    eyes.forEach(e => { e.p.position.set(lx * .05, ly * .05, .03); e.scale.setScalar(1 + wide * .25); e.p.scale.setScalar(1 - wide * .35); e.l.visible = lid > .02; e.l.scale.y = lid * 1.7 + .01; e.l.position.y = .115 - lid * .1; });
    wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (wing * 1.9 + flap); });
    kamm.forEach((q, i) => q.rotation.x = -.75 + crest * .8 - i * .25);
  };
  P.reset = () => { root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(.92); body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); neck.rotation.set(0, 0, 0); root.visible = true; fuss.forEach(f => f.visible = true); };
  return P;
}
const P = makePapagei(); scene.add(P.root);
// Nest aus Bart, auf einer Seite (+x) Tuerkises
const nest = G(); scene.add(nest); const tuerkis = [];
for (let i = 0; i < 170; i++) { const a = i * 2.4, l = i % 4, q = box(.15 + rnd(i + 3) * .08, .12 + rnd(i + 5) * .05, .13, [0xf6f7fb, 0xe4e6ee, 0xd3d6e0][i % 3], Math.cos(a) * (.55 - l * .035 + rnd(i + 50) * .07), .05 + l * .085 + rnd(i + 7) * .05, Math.sin(a) * (.52 - l * .035 + rnd(i + 51) * .07), .055); q.rotation.set(rnd(i + 1) * 3, rnd(i + 2) * 3, rnd(i + 4) * 3); nest.add(q); }
nest.add(cyl(.46, .4, .16, 0xc3c6d0, 0, .1, 0));
for (let i = 0; i < 26; i++) { const a = -.6 + rnd(i) * 1.2, q = box(.17, .15, .14, 0x18b7a6, Math.cos(a) * .63, .1 + (i % 4) * .085, Math.sin(a) * .6, .055); q.rotation.set(rnd(i + 1) * 3, rnd(i + 2) * 3, rnd(i + 4) * 3); tuerkis.push(q); nest.add(q); }
// Schere
const schere = G(), klinge = [-1, 1].map(s => { const g = G(); g.add(box(.13, .95, .05, 0xdfe4ee, 0, .5, s * .03, .03)); const t = torus(.17, .055, 0xff2a3a); t.position.set(-s * .12, -.3, s * .03); g.add(t, box(.09, .3, .05, 0xdfe4ee, -s * .03, -.05, s * .03, .02)); schere.add(g); return g; });
schere.add(cyl(.06, .06, .14, 0x555a66, 0, .05, 0)); schere.children[2].rotation.x = PI / 2; const schnipp = a => { klinge[0].rotation.z = a; klinge[1].rotation.z = -a; }; scene.add(schere);
// Bartflusen
const fluff = []; for (let i = 0; i < 26; i++) { const q = locke(i, 0, 0, 0, 1, i === 22 ? 0x18b7a6 : undefined); scene.add(q); fluff.push(q); }

// ---------- Verhoerraum ----------
const ROOM = G(); scene.add(ROOM);
const putz = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#77736d'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { g.fillStyle = `rgba(${rnd(x + y * 9) > .5 ? '0,0,0' : '255,255,255'},${.03 + rnd(x * 7 + y) * .07})`; g.fillRect((x + (y % 2) / 2 - .5) * 230 + 4, y * 128 + 4, 222, 120); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y * 128, w, 5); } });
putz.wrapS = putz.wrapT = THREE.RepeatWrapping; putz.repeat.set(2, 1);
const wand = (x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 7), M(0xffffff, { map: putz })); m.position.set(x, 3.5, z); m.rotation.y = r; m.receiveShadow = true; ROOM.add(m); };
wand(0, -4.6, 0); wand(0, 5.6, PI); wand(-5.2, 0, PI / 2); wand(5.2, 0, -PI / 2);
const boden = box(14, .1, 14, 0x4a4744, 0, -.05, 0, 0); ROOM.add(boden);
// Jalousielicht an zwei Waenden
const jal = canvasTex(512, 700, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(20, 20 + i * 74, w - 40, 40); } g.clearRect(w / 2 - 9, 0, 18, h); });
[[-5.15, .7, PI / 2], [1.3, -4.55, 0], [5.15, 1.2, -PI / 2]].forEach(([x, z, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.4), new THREE.MeshBasicMaterial({ map: jal, transparent: true, opacity: .4, depthWrite: false })); m.position.set(x, 3.1, z); m.rotation.y = r; m.geometry.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, .22, 0, 0, 0)); ROOM.add(m); });
const TY = 1.1; ROOM.add(box(2.1, .12, 1.9, 0x6b6660, 0, TY - .06, 0, .03)); for (const x of [-.9, .9]) for (const z of [-.8, .8]) ROOM.add(box(.12, TY - .1, .12, 0x3a3835, x, (TY - .1) / 2, z, .02));
const akte = G(); akte.add(box(.5, .04, .66, 0xb9b1a0, 0, .02, 0, .01), box(.44, .02, .6, 0xf4f1ea, .03, .045, .02, .005)); akte.position.set(.72, TY, .58); akte.rotation.y = .4; ROOM.add(akte);
const tasse = G(); tasse.add(cyl(.11, .1, .22, 0xf0eee8, 0, .11, 0)); tasse.position.set(.75, TY, -.66); ROOM.add(tasse);
const lampe = G(); lampe.position.set(0, 7.2, 0); ROOM.add(lampe); lampe.add(cyl(.03, .03, 3.6, 0x222222, 0, -1.8, 0), cyl(.16, .72, .46, new THREE.MeshLambertMaterial({ color: 0x35332f, side: 2 }), 0, -3.75, 0));
const birne = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); birne.position.y = -3.92; lampe.add(birne);
const kegel = new THREE.Mesh(new THREE.CylinderGeometry(.62, 2.5, 3.4, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .035, side: 2, depthWrite: false, blending: THREE.AdditiveBlending })); kegel.position.y = -5.65; lampe.add(kegel);
const spot = new THREE.SpotLight(0xffffff, 95, 0, .78, .55, 1.7); spot.castShadow = true; spot.shadow.mapSize.set(1536, 1536); spot.shadow.bias = -.0012; spot.shadow.camera.near = .3; scene.add(spot, spot.target);
const amb = new THREE.HemisphereLight(0xffffff, 0x555555, .5), front = new THREE.DirectionalLight(0xffffff, .8), kante = new THREE.DirectionalLight(0xffffff, 1.2); scene.add(amb, front, front.target, kante, kante.target);

// ---------- Schlafzimmer (fuer alle drei Fassungen) ----------
const BETT = G(); scene.add(BETT);
BETT.add(box(12, .1, 12, 0x8a6a4a, 0, -.05, 0, 0), box(12, 9, .1, 0x9aa6c8, 0, 4.5, -4.4, 0));
BETT.add(box(2.9, 1.9, .2, 0x7a4a2a, 0, .95, -2.2, .08), box(2.7, .5, 4, 0x7a4a2a, 0, .3, -.2, .06), box(2.5, .4, 3.9, 0xf4f4fa, 0, .72, -.2, .12), box(1.7, .3, .85, 0xffffff, 0, 1.08, -1.6, .13));
const decke = box(2.6, .5, 2.3, 0x4f7fd8, 0, 1.12, .75, .2); BETT.add(decke, box(2.62, .16, .4, 0xffffff, 0, 1.32, -.3, .07));
BETT.add(box(1.5, 1.7, .08, 0xffffff, 1.7, 4.2, -4.33, .03)); const himmel = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ color: 0x1b2550 })); himmel.position.set(1.7, 4.2, -4.27); const mond = new THREE.Mesh(new THREE.CircleGeometry(.36, 30), new THREE.MeshBasicMaterial({ color: 0xfff6cf })); mond.position.set(1.8, 4.35, -4.26); BETT.add(himmel, mond, box(.07, 1.5, .05, 0xffffff, 1.7, 4.2, -4.24, .01), box(1.3, .07, .05, 0xffffff, 1.7, 4.2, -4.24, .01));
const wolken = G(); BETT.add(wolken); for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, q = box(.9 + rnd(i) * .5, .5, .6, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a8a99 }), s * (.55 + rnd(i + 2) * 1.6), .3 + rnd(i + 5) * .7 + (i % 5) * .12, 1.7 + rnd(i + 9) * .9, .2); q.castShadow = false; wolken.add(q); }
const sterne = G(); BETT.add(sterne); for (let i = 0; i < 9; i++) { const q = box(.13, .13, .05, new THREE.MeshBasicMaterial({ color: 0xffe14d }), (i % 2 ? 1 : -1) * (.9 + rnd(i) * .8), 2 + rnd(i + 3) * 3, -1 + rnd(i + 5), .03); q.rotation.z = PI / 4; sterne.add(q); }

// ---------- Farbfassungen (Schwarz-Weiss mit Farbtupfern, Traum, Rot, Nachtblau) ----------
const RT = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const film = new THREE.ShaderMaterial({ uniforms: { t: { value: RT.texture }, m: { value: 0 }, z: { value: 0 }, b: { value: 0 } }, depthTest: false,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D t;uniform int m;uniform float z,b;
  vec3 hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-5)),d/(q.x+1e-5),q.x);}
  float band(float h,float a,float c){return smoothstep(a-.012,a+.012,h)*(1.-smoothstep(c-.012,c+.012,h));}
  void main(){vec3 l=max(texture2D(t,u).rgb,0.);vec3 c=pow(min(l,1.),vec3(1./2.2));vec3 h=hsv(c);float g=dot(c,vec3(.3,.59,.11));
  float k=(band(h.x,.42,.54)+band(h.x,.56,.62)*step(.6,h.y)+band(h.x,.70,.80)+band(h.x,.105,.17)*smoothstep(.45,.6,h.y)+(1.-smoothstep(.018,.034,h.x)+smoothstep(.93,.95,h.x))*smoothstep(.45,.6,h.y))*smoothstep(.2,.38,h.y);k=clamp(k,0.,1.);
  vec2 e=u-vec2(.5,.52);float v=1.-smoothstep(.28,.78,length(e*vec2(.85,1.)));float n=fract(sin(dot(floor(u*vec2(540.,960.))+z,vec2(12.9898,78.233)))*43758.5453)-.5;
  vec3 o;float s=smoothstep(.02,.98,g);
  if(m==0){o=mix(vec3(mix(g,s,.75)),mix(c,c*c*(3.-2.*c),.35),k);o*=mix(.35,1.06,v);o+=n*.03;}
  else if(m==1){o=mix(c,vec3(1.,.86,.93),.16);o=pow(o,vec3(.8));o=mix(vec3(1.,.95,.98),o,mix(.12,1.,v));}
  else if(m==2){o=mix(vec3(.05,0.,.02),vec3(1.,.13,.08),smoothstep(.03,.62,g));o=mix(o,vec3(1.,.93,.75),smoothstep(.62,.95,g));o=mix(o,vec3(1.,.9,.9),b);o*=mix(.3,1.05,v);}
  else{o=mix(vec3(.02,.04,.12),vec3(.62,.8,1.),s);o=mix(o,c*1.05,k*.9);o*=mix(.4,1.05,v);o+=n*.03;}
  gl_FragColor=vec4(o,1.);}` });
film.toneMapped = false; qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), film));
const bild = t => { film.uniforms.z.value = Math.floor(t * 15) % 97; R.setRenderTarget(RT); R.render(scene, cam); R.setRenderTarget(null); R.render(qs, qc); return true; };

// ---------- Regie ----------
const ruhig = { smile: 0 }, roll = a => cam.rotateZ(a);
const zoom = (u, d, a, b) => mix(a, b, E.out(clamp(u / d)));
function zimmer(noir) { ROOM.visible = noir; BETT.visible = !noir; nest.visible = noir; wolken.visible = sterne.visible = schein.visible = fluegel.visible = false; schere.visible = false; fluff.forEach(q => q.visible = false); scene.background.set(noir ? 0x07070a : 0x9aa6c8); }
function licht(t, sw = .16) {
  lampe.rotation.z = Math.sin(t * 2.6) * sw; lampe.rotation.x = Math.sin(t * 1.9 + 1) * sw * .5; lampe.updateMatrixWorld(true);
  const a = new THREE.Vector3(0, -4.0, 0).applyMatrix4(lampe.matrixWorld), b = new THREE.Vector3(0, -7.2, 0).applyMatrix4(lampe.matrixWorld); spot.position.copy(a); spot.target.position.copy(b); spot.intensity = 20; spot.angle = 1.0;
  amb.intensity = .5; amb.color.set(0xffffff); front.color.set(0xffffff); front.intensity = 1.55; kante.intensity = .9; kante.position.set(-3, 5, -4); kante.target.position.set(0, 1.5, 0);
}
const vorn = (x, y, z, tx, ty, tz) => { front.position.set(x, y, z); front.target.position.set(tx, ty, tz); };
// feste Plaetze: Kubi links (schaut nach +x), Kommissar rechts, Nest auf dem Tisch
function plaetze(t) {
  K.root.position.set(-1.62, 0, .1); K.root.rotation.y = PI / 2; O.root.position.set(1.75, 0, .1); O.root.rotation.y = -PI / 2;
  nest.position.set(0, TY, -.25); nest.rotation.set(0, PI / 2, 0); nest.scale.setScalar(1); P.root.position.set(0, TY + .24, -.25); P.fuss.forEach(f => f.visible = false);
  P.body.position.y = Math.sin(t * 4) * .012;
}
const faust = (c, u, t0, w = 1) => { const k = u - t0, a = k < 0 ? mix(-1.25, -2.5, seg(k, -.22, -.05)) : mix(-2.5, -1.2, seg(k, 0, .07, E.in)); c.arms.forEach((x, i) => { x.rotation.x = a * w + (1 - w) * -1.2; x.rotation.z = i ? -.12 : .12; }); };
function schlaeger(u, t, m, hits) { const h = [...hits].reverse().find(x => u > x - .22) ?? hits[0]; faust(K, u, h); K.tor.rotation.x = .3 + m * .05; K.neck.rotation.x = -.22 + m * .06; K.neck.rotation.z = Math.sin(t * 17) * .035; const s = hits.map(x => u - x).filter(x => x > 0 && x < .3)[0]; if (s !== undefined) { const j = Math.abs(Math.sin(s * 21)) * .12 * (1 - s / .3); nest.position.y += j; P.root.position.y += j * 1.5; tasse.position.y = TY + j; } else tasse.position.y = TY; }
const streu = (u, x, y, z, w = 1, n = 26) => fluff.forEach((q, i) => { if (i >= n) return; q.visible = u > 0; const a = rnd(i) * 6.283, r = E.out(clamp(u / .8)) * (.5 + rnd(i + 4) * 1.1) * w; q.position.set(x + Math.cos(a) * r, y + E.out(clamp(u / .5)) * (.5 + rnd(i + 8) * .9) * w - Math.max(0, u - .35) ** 1.5 * .42, z + Math.sin(a) * r * .8 + .1); q.rotation.set(u * 2 + i, u * 1.5 * (rnd(i) - .5), u * 2 * (rnd(i + 3) - .5) + i); });
function schlaefer(c, y = 1.02) { c.root.rotation.set(-1.12, 0, 0); c.root.position.set(0, y, .55); c.neck.rotation.x = .22; [...c.arms, ...c.legs].forEach(a => a.visible = false); c.neck.rotation.x = .5; }

const wo = t => { let j = 0; while (j < S.length - 2 && t >= S[j + 1] - 1e-4) j++; return { i: j < 3 ? j : j === 3 ? 19 : j - 1, u: t - S[j], d: S[j + 1] - S[j], a: S[j], b: S[j + 1] }; };
function pose(t, T) {
  const { i, u, d, a: A, b: Z } = wo(t);
  const mk = mund('k', T), mo = mund('o', T), mp = mund('p', T);
  reset(K); reset(O); [...O.arms, ...O.legs].forEach(a => a.visible = true); P.reset(); P.set({ crest: .3 }); bartAn(.5); tufts.forEach(q => q.visible = false); hut.visible = true; dust.visible = false; K.root.visible = O.root.visible = true; schere.scale.setScalar(1); schere.rotation.set(0, 0, 0);
  const noir = ![3, 4, 13].includes(i); zimmer(noir); lampe.visible = true; film.uniforms.m.value = noir ? 0 : i === 3 ? 1 : i === 4 ? 2 : 3; film.uniforms.b.value = 0;
  const kopf = i === 3 || (i === 4); glatze.visible = !kopf;
  if (noir) { licht(t); plaetze(t); } breathe(K, t); breathe(O, t);
  const bl = blinkAt(t, [2.1, 5.5, 9.3, 14, 17.2, 20.4, 24.1, 27]);
  if (i === 0 || i === 18) { // Kubi tobt, Papagei im Vordergrund
    const hits = i === 0 ? [.12, cap('HAT MICH VERRATEN!') - S[0]] : [.1, cap('ER LÜGT!', 1) - A + .02];
    schlaeger(u, t, mk, hits); K.face({ open: .25 + mk * .75, brow: 1, wide: .25, lx: .3 * Math.sin(t * 3) + .25 });
    O.root.visible = false; nest.position.z = P.root.position.z = -.58; P.root.rotation.y = PI / 2 - .5; P.neck.rotation.y = i === 0 ? -.2 : .15; P.set({ lid: .45, lx: -.5, crest: .15 });
    const k = i === 0 ? zoom(u, d, 0, 1) : zoom(u, d, 1, .1); vorn(3, 3, 2, -1.5, 1.6, 0); look(mix(3.7, 3.3, k), 1.95, 1.0, -1.5, 1.55, .0, 48); roll(-.07); hits.forEach(h => shake(u, h, .1));
  } else if (i === 1) { // Nase an Schnabel
    K.root.position.x = -1.5; K.tor.rotation.x = .42; K.neck.rotation.x = -.38 + mk * .05; K.arms.forEach((a, j) => a.rotation.set(-1.0, 0, j ? -.1 : .1)); K.face({ open: mk, brow: 1, lx: .2, lid: .2 });
    P.root.rotation.y = -PI / 2; P.neck.rotation.z = .25 * seg(u, .3, .6); P.set({ lid: 0, wide: .3, crest: .5 }); O.root.visible = false;
    vorn(1, 3, 6, -.4, 1.5, 0); look(-.55, 1.9, zoom(u, d, 5.4, 5.0), -.55, 1.6, 0, 44); roll(.05);
  } else if (i === 2) { // Kommissar zeigt erst die gute Seite, dann die kahle
    const w = seg(t, cap('DEN HALBEN BART') - .12, cap('DEN HALBEN BART') + .2, E.back); K.root.visible = false; P.root.visible = nest.visible = false;
    O.root.position.set(1.4, 0, 0); O.tor.rotation.x = .2; O.neck.rotation.y = mix(1.02, -.62, w); O.neck.rotation.x = -.1 + mo * .05; O.arms.forEach((a, j) => a.rotation.set(-1.1, 0, j ? -.1 : .1));
    O.arms[1].rotation.set(mix(-1.1, -2.35, w), 0, mix(-.1, -.35, w)); O.face({ open: mo * .8, brow: .8, lid: .3, smile: -.4, lx: mix(-.8, .5, w) });
    vorn(-3, 2.6, 1, 1.4, 1.8, 0); look(zoom(u, d, -3.3, -2.8), 1.8, .1, 1.4, 1.5, 0, 45); roll(.06);
  } else if (i === 19) { // Haende hoch: "Ich nicht!"
    O.root.visible = P.root.visible = nest.visible = false; const w = E.back(seg(u, 0, .16, E.lin)); K.root.position.x = -1.5; K.tor.rotation.x = -.08; K.neck.rotation.y = Math.sin(t * 15) * .16; K.arms.forEach((a, q) => a.rotation.set(-1.9 * w, 0, (q ? 1 : -1) * .75)); K.face({ open: .2 + mk * .8, wide: .8, browY: .7, brow: -.3 });
    vorn(3, 3, 1.5, -1.5, 1.7, 0); look(2.7, 1.7, -.3, -1.5, 1.55, .1, 48); roll(.05);
  } else if (i === 3) { // Kubis Fassung: Engel
    O.root.visible = P.root.visible = false; wolken.visible = sterne.visible = schein.visible = fluegel.visible = true; const y = 1.15 + seg(u, .1, d + .6) * .75;
    K.root.rotation.set(-.5, 0, 0); K.root.position.set(0, y, .1); K.body.rotation.z = Math.sin(t * 2.2) * .05; K.arms.forEach((a, j) => a.rotation.set(-1.25, 0, j ? -.75 : .75)); K.neck.rotation.z = .16; K.neck.rotation.x = .25;
    K.face({ blink: 1, smile: 1.1, browY: .4 }); fluegel.children.forEach((q, j) => q.rotation.z = (j < 4 ? -1 : 1) * (.35 - j % 4 * .12 + Math.sin(t * 6) * .16)); wolken.children.forEach((q, j) => q.position.y = .5 + rnd(j + 5) * .8 + Math.sin(t * 1.5 + j) * .08); sterne.children.forEach((q, j) => q.scale.setScalar(.7 + .6 * Math.abs(Math.sin(t * 3 + j))));
    amb.intensity = 1.7; spot.intensity = 0; front.intensity = 1.6; front.color.set(0xfff0e0); vorn(1, 5, 6, 0, 2, 0); kante.intensity = .6; look(0, 3.0, 6.6, 0, zoom(u, d, 2.55, 2.75), -.4, 42);
  } else if (i === 4) { // Fassung des Papageis: Boesewicht mit Schere
    P.root.visible = false; bartAn(1); hut.visible = false; schlaefer(O); O.face({ blink: 1, open: .25 + .2 * Math.sin(t * 5), smile: 0 });
    const h = .5 + .5 * Math.sin(t * 12), auf = seg(u, 0, .35, E.back); K.root.position.set(-.15, mix(-.4, 1.55, auf), -2.95); K.root.scale.setScalar(1.1); K.tor.rotation.x = .2; K.root.rotation.y = 0; K.tor.rotation.x = .12; K.neck.rotation.x = .12 + mp * .06; K.neck.rotation.z = Math.sin(t * 9) * .05;
    K.arms[1].rotation.set(-2.6, 0, -.35); K.arms[0].rotation.set(-1.9, 0, .55 + Math.sin(t * 8) * .12); K.face({ open: .3 + mp * .7, brow: 1.4, smile: 1, lx: .3, ly: .35, wide: .2 });
    schere.visible = true; schere.position.set(.95, mix(2.3, 3.95, auf) + Math.sin(t * 8) * .06, -2.5); schere.scale.setScalar(1.15); schere.rotation.z = -.25; schnipp(.12 + h * .32);
    amb.intensity = .22; spot.intensity = 0; front.intensity = 2.6; vorn(.6, .4, 4.5, -.4, 2.2, -1); kante.intensity = .5; const f = [.05, .6, d - .5].some(x => u > x && u < x + .1) ? 1 : 0; film.uniforms.b.value = f * .55;
    look(0, 3.3, zoom(u, d, 5.9, 5.0), .08, 2.62, -1.5, 46); roll(-.12); shake(u, .1, .08);
  } else if (i === 5) { // Kubi empoert, ueber die Schulter des Papageis
    K.tor.rotation.x = .22; K.neck.rotation.x = -.15 + mk * .06; K.arms[0].rotation.set(-1.5, 0, .5); K.arms[1].rotation.set(-1.9 + Math.sin(t * 16) * .15, 0, -.35); K.face({ open: .2 + mk * .8, brow: .9, wide: .5, lx: .3 }); O.root.visible = false;
    P.root.rotation.y = -PI / 2; vorn(3, 3, 1.5, -1.5, 1.6, 0); look(zoom(u, d, 3.2, 2.7), 2.1, 1.0, -1.5, 1.55, .05, 48); roll(.08);
  } else if (i === 6) { // Papagei aefft ihn nach
    K.root.visible = false; O.root.visible = false; P.root.rotation.y = -PI / 2 + .15; P.body.rotation.x = .12; P.neck.rotation.z = Math.sin(t * 11) * .14; P.neck.rotation.x = -.1 - mp * .1; P.set({ mouth: mp, wide: .5, wing: .55 + Math.sin(t * 16) * .12, crest: 1 });
    vorn(-3, 3, 1.5, 0, 1.6, 0); look(zoom(u, d, -3.6, -3.1), 1.95, .35, 0, 1.68, -.2, 40); roll(-.08);
  } else if (i === 7) { // Kommissar notiert
    P.root.visible = false; nest.visible = false; K.root.visible = false; O.tor.rotation.x = .12; O.neck.rotation.set(.1 + mo * .05, -.35, 0); O.arms[0].rotation.set(-1.35, 0, .45); O.arms[1].rotation.set(-1.3, Math.sin(t * 22) * .16, -.42); O.face({ open: mo * .7, lid: .45, brow: .2, smile: -.2, lx: .1, ly: .5 * seg(u, d - .5, d - .3) });
    akte.visible = true; vorn(-3, 2.6, 1.4, 1.7, 1.8, 0); look(-2.7, 1.5, zoom(u, d, -.7, -.4), 1.6, 1.55, .1, 46); roll(.05);
  } else if (i === 8) { // Duell von der Seite
    O.root.visible = false; const b = t > cap('KUBI IST DUMM!') - .06; K.root.position.x = -1.5; K.tor.rotation.x = b ? mix(.4, .02, seg(t, cap('KUBI IST DUMM!'), cap('KUBI IST DUMM!') + .2)) : .4; K.neck.rotation.x = b ? .05 : -.35 + mk * .08; K.arms.forEach((a, j) => a.rotation.set(-1, 0, j ? -.1 : .1)); K.face(b ? { open: .35, wide: .8, browY: .5, lx: .1 } : { open: mk, brow: 1.1, lx: .2 });
    P.root.rotation.y = -PI / 2; P.body.rotation.x = b ? .4 : -.12; P.neck.rotation.x = b ? -.25 - mp * .1 : .05; P.set({ mouth: mp, wing: b ? .4 + mp * .4 : 0, crest: b ? 1 : .1, wide: b ? .4 : 0, lid: b ? 0 : .3 });
    vorn(1, 3, 6, -.4, 1.5, 0); look(b ? -.45 : -.6, 1.85, b ? 4.8 : 5.1, b ? -.45 : -.6, 1.6, 0, 44); roll(b ? -.09 : .07);
  } else if (i === 9) { // Kommissar trocken
    P.root.visible = nest.visible = K.root.visible = false; O.tor.rotation.x = .16; O.neck.rotation.y = -.1; O.neck.rotation.x = mo * .06 + .04; O.arms[1].rotation.set(-1.2, 0, -.15); O.arms[0].rotation.set(-2.05, 0, .28); O.face({ open: mo * .6, lid: .35, smile: .3, browY: .5, brow: -.2 });
    vorn(-3, 2.6, 1.4, 1.7, 1.8, 0); look(zoom(u, d, -2.9, -2.4), 1.8, -.15, 1.65, 1.6, .08, 42); roll(-.05);
  } else if (i === 10) { // Papagei schuettelt sich, Flusen fliegen auf Kubi
    O.root.visible = false; const w = seg(u, .02, .15) * (1 - seg(u, .5, .7)); P.root.rotation.y = -PI / 2 + .6; P.body.rotation.y = Math.sin(t * 42) * .28 * w; P.root.position.y += .1 * w; P.set({ wing: .35 * w, flap: Math.sin(t * 45) * .2 * w, lid: .9 * w, crest: w }); nest.rotation.y = PI / 2 + Math.sin(t * 42) * .06 * w;
    streu(u - .05, -.15, 1.4, -.2, .85); const h = seg(t, cap('MOMENT MAL.') - .35, cap('MOMENT MAL.')); K.root.position.x = -1.55; K.tor.rotation.x = .1 + h * .12; K.neck.rotation.x = .02; K.arms[1].rotation.set(-1.0 - h * .9, 0, -.2); K.face({ open: mk * .7, wide: h * .6, lx: .25, ly: -.35 + .75 * h, smile: -.1, brow: .1, lid: (1 - h) * .3, blink: bl });
    const n = fluff[3]; n.position.set(-.98 + .02 * Math.sin(t * 3), mix(3.1, 2.02, seg(u, .15, .75)), .12); n.rotation.set(0, PI / 2, .3); vorn(1.5, 3, 5, -.6, 1.5, 0); look(.4, 2.1, zoom(u, d, 5.3, 4.8), -.66, 1.65, 0, 44); roll(.05);
  } else if (i === 11) { // Fahrt auf das Nest
    const z = E.io(clamp(u / (d - .15))); K.root.visible = false; O.root.visible = false; P.root.rotation.y = -.25; P.neck.rotation.y = Math.sin(u * 3) * .12; P.set({ lid: 0, lx: .9 * Math.sin(t * 5), ly: -.7, wide: .35 * z, crest: .1 }); P.root.position.y += .06 * seg(u, d * .5, d);
    vorn(-1, 4, 5, 0, 1.4, 0); look(mix(-.75, -.45, z), mix(2.75, 2.1, z), mix(3.4, 1.75, z), 0, mix(1.72, 1.42, z), -.2, 44); roll(-.06 * z);
  } else if (i === 12) { // Kommissar haelt den Bueschel an die kahle Seite: passt
    P.root.visible = nest.visible = K.root.visible = false; const h = E.back(seg(u, .05, .4, E.lin)); O.tor.rotation.x = .16; O.neck.rotation.y = -.35; O.neck.rotation.x = -.04 + mo * .06; O.arms[1].rotation.set(mix(-1.1, -2.2, h), 0, mix(0, -.3, h)); O.arms[0].rotation.set(-1.1, 0, .1);
    const q = seg(u, .05, .4), a = Math.sin(t * 20) * .02; fluff.slice(0, 16).forEach((f, j) => { f.visible = true; O.neck.updateWorldMatrix(true, false); const v = new THREE.Vector3(.1 + (j % 5) * .11, mix(-1.2, .16 - Math.floor(j / 5) * .12, q) + a, .62 + (j % 2) * .03).applyMatrix4(O.neck.matrixWorld); f.position.copy(v); f.rotation.set(j, j * 2, j * 3); });
    O.face({ open: .15 + mo * .85, wide: .9, browY: .8, lx: .2, ly: .2 }); vorn(-3, 2.6, 1.4, 1.7, 1.8, 0); look(zoom(u, d, -2.8, -2.2), 1.8, -.1, 1.65, 1.52, .08, 45); roll(.06);
  } else if (i === 13) { // die Wahrheit: der Papagei schneidet
    K.root.visible = false; hut.visible = false; schlaefer(O); O.face({ blink: 1, open: .2 + .2 * Math.sin(t * 5), smile: .2 }); const c = d - .62, kom = u > c; bartAn(u < .5 ? 1 : .5);
    P.root.position.set(1.0, 1.2, .1); P.root.rotation.y = kom ? -.5 : -PI / 2 + .12; P.neck.rotation.z = kom ? 0 : Math.sin(t * 9) * .08; P.set({ wide: kom ? 1 : 0, lid: kom ? 0 : .3, crest: kom ? 1.1 : .3, ly: 0, mouth: .12 }); P.root.position.y += kom ? .12 * Math.sin(clamp((u - c) / .2) * PI) : Math.abs(Math.sin(t * 9)) * .04;
    schere.visible = true; P.neck.updateWorldMatrix(true, false); const v = new THREE.Vector3(0, .12, .5).applyMatrix4(P.neck.matrixWorld); schere.position.copy(v); schere.scale.setScalar(.8); if (kom) schere.position.x += .25; schere.rotation.set(0, 0, kom ? PI / 2 - .1 : PI / 2 + .18 + Math.sin(t * 9) * .08); schnipp(kom ? .3 : .06 + .34 * Math.abs(Math.sin(t * 14)));
    if (u > .25) streu(u - .25, .05, 1.65, -.1, .8, 20); amb.intensity = .55; spot.intensity = 0; front.intensity = 1.5; vorn(3, 5, 4, 0, 1.5, 0); kante.intensity = .5; look(zoom(u, d, .1, .3), 2.9, zoom(u, d, 5.0, 4.5), .32, 1.72, -.4, 44); roll(.05); shake(u, c, .05, .2);
  } else if (i === 14) { lampe.visible = false; spot.intensity = 8; // Triumph auf dem Tisch, dabei dreht er sich um
    O.root.visible = false; P.root.visible = nest.visible = false; const w = seg(t, cap('ICH HATTE RECHT!') + .28, Z - .5, E.io), j = Math.abs(Math.sin(u * 7)) * .22 * (1 - seg(u, d - .5, d - .3)); K.root.position.set(-1.0, .35 + j, .1); K.root.rotation.y = PI / 2 - PI * w; K.arms.forEach((a, q) => a.rotation.set(0, 0, (q ? 1 : -1) * (2.65 + Math.sin(t * 18) * .15)));
    K.neck.rotation.x = -.05; K.face({ open: .4 + mk * .6, smile: 1, browY: .6 }); vorn(3, 3, 1.5, -1, 2, 0); look(4.4, 2.1, .5, -1, 2.0, .1, 46 - 12 * seg(u, d - .55, d - .1)); roll(.06);
  } else if (i === 15) { // Tuerkises im Nest, Kommissar dahinter
    K.root.visible = false; nest.position.set(0, TY, -.02); nest.rotation.y = PI; P.root.position.set(0, TY + .24, 0); P.root.rotation.y = -PI / 2 - .5; P.neck.rotation.y = .55; P.set({ lx: .8 * Math.sin(t * 4), ly: -.3, crest: .1, lid: .2 }); P.root.position.z = -.16;
    O.root.position.set(1.4, .05, .84); O.tor.rotation.x = .5; O.neck.rotation.set(-.3 + mo * .05, -.28, .12); O.face({ open: mo * .8, lid: .1, wide: .3, lx: -.35, ly: .75, browY: .5 }); O.arms[1].rotation.set(-1.2, 0, 0); O.arms[0].rotation.set(-1.35 + Math.sin(u * 14) * .06, 0, .35);
    vorn(-3, 3, 1.5, .5, 1.4, 0); look(zoom(u, d, -3.7, -3.1), 2.1, .5, .5, 1.36, .24, 46); roll(-.05);
  } else if (i === 16) { // Kubi tastet, dann Panik
    O.root.visible = P.root.visible = nest.visible = false; const w = seg(u, .22, .42, E.back); K.root.position.x = -1.5; K.root.rotation.y = mix(-PI / 2, PI / 2, w); K.arms.forEach((a, q) => a.rotation.set(-2.75, 0, (q ? -1 : 1) * .62)); K.tor.rotation.x = .12 * w; K.neck.rotation.x = -.06 + mk * .06; K.neck.rotation.z = w * Math.sin(t * 19) * .07;
    K.face({ open: .25 + mk * .75, wide: 1, brow: -.6, browY: .5, sweat: clamp(u % 1), lx: .3 * Math.sin(t * 9) }); vorn(3, 3, 1.5, -1.5, 1.8, 0); look(zoom(u, d, 3.2, 2.6), 1.8, .4, -1.5, 1.58, .1, 46); roll(.09);
  } else if (i === 17) { // Papagei triumphiert
    K.root.visible = O.root.visible = false; P.root.rotation.y = 0.12; P.root.position.y += Math.abs(Math.sin(t * 12)) * .07; P.neck.rotation.x = -.12 - mp * .1; P.neck.rotation.z = Math.sin(t * 12) * .12; P.set({ mouth: mp, wide: .5, wing: .95, flap: Math.sin(t * 22) * .28, crest: 1.1 });
    vorn(0, 3, 6, 0, 1.6, 0); look(.1, 1.7, zoom(u, d, 4.6, 3.9), 0, 1.7, -.2, 40); roll(-.07);
  }
}
const FARBE = { 3: ['KUBIS VERSION', '#ff5fa2'], 4: ['VERSION DES PAPAGEIS', '#ffffff'], 13: ['DIE WAHRHEIT', '#ffffff'] };
function nach(g, t) {
  const { i, u } = wo(t), f = FARBE[i]; if (!f) return; const k = E.back(clamp(u / .16));
  g.save(); g.translate(W / 2, 300); g.rotate(-.035); g.scale(mix(1.5, 1, k), mix(1.5, 1, k)); g.globalAlpha = clamp(u / .08); g.font = '84px Mark'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(f[0]).width + 80; if (w > 940) g.scale(940 / w, 940 / w);
  g.fillStyle = i === 3 ? 'rgba(255,255,255,.88)' : i === 4 ? 'rgba(20,0,6,.85)' : 'rgba(8,16,48,.85)'; g.beginPath(); g.roundRect(-w / 2, -66, w, 132, 22); g.fill(); g.lineWidth = 8; g.strokeStyle = f[1]; g.stroke(); g.fillStyle = f[1]; g.fillText(f[0], 0, 6); g.restore();
}
start(pose, { bild, nach, blitz: [S[4], S[5], S[6], S[14], S[15]] });
