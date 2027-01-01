import { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, breathe, sit, dust, puff, look, shake, blinkAt, start, mund } from '/engine/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Zwei Welten: EIN = was Kubi sich einbildet (Rutsche ueber den Wolken), ECHT = Babybecken im Freibad. Rutschenanfang liegt in beiden bei (0, Hoehe, 0), sie geht nach +z.
const PI = Math.PI, S = TL.S, G = () => new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
const cap = (x, n = 0) => TL.caps.filter(c => c.text === x)[n].t0;
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const torus = (r, d, mat, a = PI * 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, d, 12, 40, a), typeof mat === 'number' ? M(mat) : mat); m.castShadow = m.receiveShadow = true; return m; };
cam.far = 400; const EIN = G(), ECHT = G(); scene.add(EIN, ECHT);

// ---------- Figuren ----------
const faerben = (c, o) => c.root.traverse(q => { if (q.isMesh && q.material.color && !q.material.map) { const h = q.material.color.getHex(); if (h in o) q.material.color.set(o[h]); } });
const SKIN = 0xe9a877, K = makeKubi(false), O = makeKubi(true), C = makeKubi(false); scene.add(K.root, O.root, C.root);
// Kubis Schwimmring: Ente
const ente = (s = 1) => { const g = G(); g.add(box(.42, .4, .4, 0xffd21f, 0, .2, 0, .14), box(.26, .1, .22, 0xff8a1f, 0, .14, .27, .04)); for (const x of [-1, 1]) g.add(box(.07, .1, .05, 0x22182e, x * .13, .27, .19, .02)); g.scale.setScalar(s); return g; };
const ring = G(), rt = torus(.68, .2, 0xffd21f); rt.rotation.x = PI / 2; ring.add(rt); const ek = ente(); ek.position.set(0, .1, .78); ring.add(ek); ring.position.y = .12; K.tor.add(ring);
// Bademeister: rotes Hemd, weisse Hose, Kappe, Pfeife
faerben(O, { 0x7b4be0: 0xe5342f, 0x5a32b4: 0xb81f1f, 0x2b3558: 0xf4f4f4, 0xff7a2f: 0x2f7fe0 }); O.tor.children.slice(2, 8).forEach(q => q.visible = false);
const kappe = G(); kappe.add(box(1.34, .34, 1.22, 0xffffff, 0, 1.3, -.02, .12), box(1.1, .09, .6, 0xe5342f, 0, 1.19, .72, .04), box(.3, .2, .06, 0xe5342f, 0, 1.33, .6, .03)); O.neck.add(kappe); O.neck.children.slice(7, 9).forEach(q => q.visible = false);
const pfeife = G(); pfeife.add(box(.05, .36, .04, 0x222222, -.08, .58, .29, .01), box(.05, .36, .04, 0x222222, .08, .58, .29, .01), box(.2, .14, .12, 0xffd21f, 0, .36, .33, .04)); O.tor.add(pfeife);
const mega = G(); const mc = cyl(.11, .34, .62, new THREE.MeshLambertMaterial({ color: 0xffffff, side: 2 })); mega.add(mc, cyl(.13, .11, .12, 0xe5342f, 0, .36, 0), cyl(.35, .35, .07, 0xe5342f, 0, -.3, 0)); mega.position.set(0, -.62, .2); O.arms[1].add(mega);
// Kind: Zoepfe, rosa Badeanzug, Schwimmfluegel, Eis
faerben(C, { 0x7b4be0: 0xff4f8f, 0x5a32b4: 0xffd1e0, 0x2b3558: SKIN, 0xff7a2f: 0x35c2ff, 0x18b7a6: 0x8a4420 }); C.tor.children.slice(2, 4).forEach(q => q.visible = false); C.neck.children.slice(7, 10).forEach(q => q.visible = false);
C.arms.forEach(a => { a.children[0].material.color.set(SKIN); a.add(box(.48, .34, .5, 0xff8a1f, 0, -.16, 0, .13)); });
for (const s of [-1, 1]) { const z = G(); z.position.set(s * .7, 1.02, -.15); z.add(box(.16, .16, .16, 0xffd21f, 0, 0, 0, .05), box(.3, .5, .3, 0x8a4420, s * .16, -.2, 0, .1)); z.children[1].rotation.z = s * .35; C.neck.add(z); }
C.neck.add(box(1.3, .13, 1.18, 0x35c2ff, 0, 1.0, 0, .04), box(.42, .26, .1, 0x1b5fb0, -.26, 1.04, .6, .07), box(.42, .26, .1, 0x1b5fb0, .26, 1.04, .6, .07));
const eis = G(); eis.add(cyl(.15, .03, .42, 0xd99a4e, 0, 0, 0, 16)); const kugel = (c, y, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), M(c)); m.position.y = y; m.castShadow = true; eis.add(m); }; kugel(0xff9ad5, .3, .2); kugel(0xfff3d0, .55, .18); eis.position.set(0, -.62, .22); eis.rotation.x = 1.5; C.arms[1].add(eis);
const schneehaar = G(); C.neck.add(schneehaar); for (let i = 0; i < 26; i++) { const q = box(.2 + rnd(i) * .16, .12 + rnd(i + 4) * .1, .2 + rnd(i + 8) * .16, 0xffffff, (rnd(i + 1) - .5) * 1.25, 1.24 + rnd(i + 2) * .08, (rnd(i + 3) - .5) * 1.05, .05); schneehaar.add(q); }
for (const x of [-.42, -.2, .05, .3, .47]) schneehaar.add(cyl(.05, .005, .26 + rnd(x * 9) * .16, 0xcfeeff, x, 1.0, .64, 8));
// Adler, schaut nach +z
const adler = G(); scene.add(adler); const AF = [], AK = G(); { const br = 0x5a3a20; adler.add(box(.62, .56, 1.1, br, 0, 0, 0, .2), box(.5, .12, .6, 0xf2f2f2, 0, .02, -.75, .05)); AK.position.set(0, .22, .55); AK.add(box(.5, .46, .5, 0xffffff, 0, .1, .05, .14), box(.2, .17, .3, 0xffb81f, 0, .04, .4, .05), box(.14, .16, .1, 0xffb81f, 0, -.07, .52, .03));
  for (const s of [-1, 1]) { const e = box(.05, .13, .13, basic(0x1a1010), s * .25, .14, .16, .02), w = box(.07, .2, .2, basic(0xffe14d), s * .235, .14, .15, .04), b = box(.1, .07, .28, 0x3a2412, s * .25, .25, .18, .02); b.rotation.x = .35; AK.add(w, e, b);
    const w3 = box(.19, .18, .04, basic(0xffe14d), s * .15, .17, .3, .03), e2 = box(.09, .11, .04, basic(0x1a1010), s * .13, .16, .32, .02), b2 = box(.24, .07, .08, 0x3a2412, s * .15, .28, .32, .02); b2.rotation.z = s * .35; AK.add(w3, e2, b2);
    const f = G(), f2 = G(); f.position.set(s * .28, .14, .05); f.add(box(1.0, .1, .72, br, s * .5, 0, 0, .04)); f2.position.x = s * 1.0; f2.add(box(.9, .08, .6, 0x3a2412, s * .42, 0, -.06, .03)); for (let i = 0; i < 3; i++) { const q = box(.5, .06, .14, 0x2a180b, s * .95, 0, .14 - i * .2, .02); q.rotation.y = s * (.1 + i * .15); f2.add(q); } f.add(f2); adler.add(f); AF.push([f, f2, s]); }
  for (const s of [-1, 1]) for (const d of [-.09, 0, .09]) adler.add(box(.06, .22, .12, 0xffb81f, s * .16 + d, -.36, .12, .02)); adler.add(AK); }
const fluegel = (w, w2) => AF.forEach(([f, f2, s]) => { f.rotation.z = s * w; f2.rotation.z = s * w2; f.rotation.y = f2.rotation.y = 0; });

// ---------- Rutsche ----------
function rinne(pts, w, h, n, fog = true) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), g = G(), P = [], Cc = [], rim = [[], []], o = { side: 2, vertexColors: true }; let prev;
  const hell = new THREE.Color(0xffd027), dkl = new THREE.Color(0xffb512), wall = new THREE.Color(0xf7a90a);
  for (let i = 0; i <= n; i++) { const f = rahmen(cu, i / n), a = (s, y) => f.p.clone().addScaledVector(f.s, s * w / 2).addScaledVector(f.u, y), q = [a(-1, h), a(-1, 0), a(1, 0), a(1, h)]; rim[0].push(q[0]); rim[1].push(q[3]);
    if (prev) for (let k = 0; k < 3; k++) { const c = k === 1 ? (Math.floor(i / 3) % 2 ? hell : dkl) : wall; for (const v of [prev[k], q[k], prev[k + 1], q[k], q[k + 1], prev[k + 1]]) { P.push(v.x, v.y, v.z); Cc.push(c.r, c.g, c.b); } } prev = q; }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial(o)); m.castShadow = m.receiveShadow = true; g.add(m);
  rim.forEach(r => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r), n * 2, .1, 8), M(0xe8362e)); t.castShadow = true; g.add(t); }); g.cu = cu; return g;
}
function rahmen(cu, k) { const p = cu.getPointAt(clamp(k)), T = cu.getTangentAt(clamp(k)), s = V(0, 1, 0).cross(T).normalize(), u = T.clone().cross(s).normalize(); return { p, T, s, u }; }
const BR = 1.7, RH = .34;
const weit = rinne([[0, 0, -.3], [0, -.05, .5], [0, -.5, 1.7], [0, -2.6, 3.6], [0, -6, 6], [1.5, -10, 9.5], [6, -13, 13], [9, -16, 19], [5, -19, 25], [-4, -22, 25], [-10, -25, 19], [-9, -28, 11], [-1, -32, 7], [9, -36, 11], [11, -42, 20], [0, -50, 26]], BR, RH, 300); EIN.add(weit);
const HY = 1.6, kurz = rinne([[0, HY, -.3], [0, HY - .03, .3], [0, HY - .35, 1.0], [0, .75, 2.1], [0, .36, 3.0], [0, .3, 3.5]], BR, RH, 40); ECHT.add(kurz);

// ---------- Einbildung: Turm ueber den Wolken ----------
EIN.add(box(2.5, .34, 3.1, 0x7fa0c4, 0, -.2, -1.7, .08)); for (const x of [-1.05, 1.05]) for (const z of [-3.0, -.4]) EIN.add(box(.26, 60, .26, 0xd6dce8, x, -30.3, z, 0)); 
for (let i = 0; i < 15; i++) { const y = -2 - i * 3.4; for (const z of [-3, -.4]) { const q = box(.14, 4.0, .14, 0xa9b4c8, 0, y, z, 0); q.rotation.z = i % 2 ? .62 : -.62; EIN.add(q); } for (const x of [-1.05, 1.05]) EIN.add(box(.14, .14, 2.6, 0xa9b4c8, x, y - 1.6, -1.7, 0)); }
for (const x of [-1.15, 1.15]) { EIN.add(box(.12, .12, 2.6, 0xe8362e, x, 1.15, -1.9, .04)); for (const z of [-3.1, -1.9, -.7]) EIN.add(box(.12, 1.2, .12, 0xe8362e, x, .55, z, .04)); }
const himmel = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 24), new THREE.ShaderMaterial({ side: 2, depthWrite: false, uniforms: {}, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){vec3 c=mix(vec3(.80,.90,.98),vec3(.20,.42,.78),smoothstep(-.12,.28,h));c=mix(c,vec3(.03,.07,.26),smoothstep(.25,.9,h));gl_FragColor=vec4(c,1.);}' })); EIN.add(himmel);
const wg = new RoundedBoxGeometry(1, 1, 1, 4, .42), wn = 620, wolken = new THREE.InstancedMesh(wg, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3c4a66 }), wn), dm4 = new THREE.Object3D(); EIN.add(wolken);
for (let i = 0; i < wn; i++) { const c = Math.floor(i / 5), a = c * 2.4, r = 3 + Math.sqrt(c) * 5.6, hoch = c % 9 === 4, k = hoch ? .5 : 1; dm4.position.set(Math.cos(a) * r + (rnd(i) - .5) * 8 * k, (hoch ? -9 - rnd(c) * 5 : -25) + rnd(i + 2) * 2.6 * k, 9 + Math.sin(a) * r + (rnd(i + 1) - .5) * 7 * k); if (hoch && Math.hypot(dm4.position.x, dm4.position.z) < 9) dm4.position.x += dm4.position.x > 0 ? 9 : -9; dm4.scale.set((4 + rnd(i + 5) * 5) * k, (3.4 + rnd(i + 6) * 3.6) * k, (4 + rnd(i + 7) * 4) * k); dm4.updateMatrix(); wolken.setMatrixAt(i, dm4.matrix); }
const meer = new THREE.Mesh(new THREE.CircleGeometry(140, 40), basic(0xdfeaf7)); meer.rotation.x = -PI / 2; meer.position.y = -26; EIN.add(meer);
for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3, r = 38 + rnd(i) * 22, hh = 16 + rnd(i + 3) * 12, b = cyl(0, 11, hh, 0x5d6f93, Math.cos(a) * r, -26 + hh / 2, 9 + Math.sin(a) * r, 5), s = cyl(0, 4.6, hh * .42, 0xffffff, Math.cos(a) * r, -26 + hh * .8, 9 + Math.sin(a) * r, 5); b.rotation.y = s.rotation.y = rnd(i + 7) * 3; b.castShadow = s.castShadow = false; EIN.add(b, s); }
const flieger = G(); EIN.add(flieger); { const w = 0xffffff, r = 0xe8362e; const f2 = cyl(.5, .5, 4.6, w, 0, 0, 0, 20); f2.rotation.x = PI / 2; const n = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 14), M(w)); n.position.z = 2.3; const fl = box(6.4, .12, 1.1, 0xc9d3e4, 0, -.1, .1, .04), lw = box(2.2, .1, .6, r, 0, .2, -2.1, .03), sw = box(.1, 1.2, .8, r, 0, .8, -2.0, .03); flieger.add(f2, n, fl, lw, sw); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) flieger.add(box(.04, .17, .16, 0x24406e, s * .49, .12, 1.6 - i * .38, .02)); }
const loop = torus(4.6, .55, 0xffc21a); loop.position.set(-9, -18, 34); loop.rotation.y = .5; EIN.add(loop);
const flocken = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basic(0xffffff, { transparent: true, opacity: .9 }), 170); scene.add(flocken); flocken.frustumCulled = false;
// Schnee um einen Punkt herum, wind = Zug nach rechts
function schnee(t, x, y, z, r, wind, n = 170, s = .05) { flocken.visible = true; for (let i = 0; i < 170; i++) { if (i >= n) dm4.scale.setScalar(0); else { const f = (a, b) => ((a % b) + b) % b; dm4.position.set(x - r + f(rnd(i) * 2 * r + t * wind * (1 + rnd(i + 2)), 2 * r), y - r + f(rnd(i + 5) * 2 * r - t * (1.3 + rnd(i + 6) * 1.5), 2 * r), z - r + rnd(i + 9) * 2 * r); dm4.rotation.set(i + t * 3, i, t * 2); dm4.scale.set(s * (1 + wind * .12), s, s).multiplyScalar(.6 + rnd(i + 11) * .9); } dm4.updateMatrix(); flocken.setMatrixAt(i, dm4.matrix); } flocken.instanceMatrix.needsUpdate = true; }

// ---------- Wirklichkeit: Babybecken ----------
const kachel = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#e9e2d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfc5b0'; g.lineWidth = 7; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }); kachel.wrapS = kachel.wrapT = THREE.RepeatWrapping; kachel.repeat.set(5, 5);
const platz = new THREE.Mesh(new THREE.CircleGeometry(13, 50), M(0xffffff, { map: kachel })); platz.rotation.x = -PI / 2; platz.position.y = -.02; platz.receiveShadow = true; ECHT.add(platz);
const wiese = new THREE.Mesh(new THREE.CircleGeometry(60, 40), M(0x6cc24a)); wiese.rotation.x = -PI / 2; wiese.position.y = -.05; wiese.receiveShadow = true; ECHT.add(wiese);
const wt = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#35cfe6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 9; for (let i = 0; i < 90; i++) { const x = rnd(i) * w, y = rnd(i + 9) * h, l = 40 + rnd(i + 3) * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 24, x + l, y); g.quadraticCurveTo(x + l * 1.5, y + 24, x + l * 2, y); g.stroke(); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 2);
const wasser = new THREE.Mesh(new THREE.CircleGeometry(6.6, 60), new THREE.MeshLambertMaterial({ map: wt, transparent: true, opacity: .88, emissive: 0x0a4a5a })); wasser.rotation.x = -PI / 2; wasser.position.set(0, .17, .8); wasser.receiveShadow = true; ECHT.add(wasser);
const rand = torus(6.7, .26, 0xffffff); rand.rotation.x = PI / 2; rand.position.set(0, .12, .8); ECHT.add(rand); const rand2 = torus(7.0, .14, 0x2f7fe0); rand2.rotation.x = PI / 2; rand2.position.set(0, .06, .8); ECHT.add(rand2);
// Elefant
const grau = 0x8fb0d6, dgrau = 0x7394bd, el = G(); ECHT.add(el);
el.add(box(1.9, 1.15, 2.5, grau, 0, 1.0, -1.45, .25), box(1.86, 1.3, .9, grau, 0, .95, -.05, .24)); for (const x of [-.62, .62]) for (const z of [-2.35, -.75]) el.add(box(.6, .8, .6, dgrau, x, .35, z, .12));
for (const s of [-1, 1]) { const o = box(.16, 1.25, 1.05, dgrau, s * 1.04, 1.15, -.75, .08); o.rotation.y = s * .25; el.add(o, box(.06, .8, .65, 0xf3a9bd, s * 1.14, 1.12, -.76, .05), box(.05, .3, .28, 0xffffff, s * .95, 1.2, .1, .02), box(.06, .18, .16, 0x22182e, s * .965, 1.18, .13, .02)); const z = cyl(.09, .03, .5, 0xffffff, s * .8, .62, .5, 12); z.rotation.x = -1.0; el.add(z); }
for (let i = 0; i < 4; i++) el.add(box(1.3, .14, .4, 0xe8362e, 0, .3 + i * .36, -3.45 + i * .2, .04)); for (const x of [-.95, .95]) { const q = box(.1, .1, 2.0, 0xe8362e, x, 2.5, -1.8, .04); el.add(q); for (const z of [-2.7, -1.8, -.9]) el.add(box(.1, .95, .1, 0xe8362e, x, 2.05, z, .03)); }
// Umgebung
for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; const q = box(2.4, 2.2 + rnd(i) * .5, 1.3, [0x2f8f3c, 0x38a046, 0x2a8237][i % 3], Math.cos(a) * 15, 1.1, .8 + Math.sin(a) * 15, .3); q.rotation.y = -a + PI / 2; q.castShadow = false; ECHT.add(q); }
const schirm = (x, z, c) => { const g = G(); g.position.set(x, 0, z); g.add(cyl(.08, .08, 4.2, 0xffffff, 0, 2.1, 0, 12)); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(2.1, .95, 1, 1, true, i * PI / 4, PI / 4), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xffffff : c, side: 2, flatShading: true })); m.position.y = 4.2; m.castShadow = true; g.add(m); } g.add(box(1.0, .12, 2.5, c, 1.2, .5, .3, .05)); ECHT.add(g); };
schirm(-9.6, -2.6, 0xffa51f); schirm(-10, 4.5, 0xe8362e); schirm(4.5, -9.5, 0x2f7fe0); schirm(-4.6, -9.6, 0xffa51f); schirm(9, -4, 0xe8362e);
for (let i = 0; i < 7; i++) { const h = box(1.5, 2.9, 1.3, 0xffffff, -6.2 + i * 1.6, 1.45, -12.4, .04); ECHT.add(h); for (let j = 0; j < 3; j++) ECHT.add(box(.25, 2.5, .05, [0x2f7fe0, 0xe8362e, 0xffa51f][i % 3], -6.7 + i * 1.6 + j * .5, 1.35, -11.73, .01)); ECHT.add(box(1.7, .16, 1.6, [0x2f7fe0, 0xe8362e, 0xffa51f][i % 3], -6.2 + i * 1.6, 2.98, -12.3, .03)); }
const baum = (x, z, s = 1) => { const g = G(); g.position.set(x, 0, z); g.scale.setScalar(s); g.add(box(.6, 3.4, .6, 0x8a5a32, 0, 1.7, 0, .1), box(3, 2.2, 3, 0x46a83c, 0, 4.2, 0, .5), box(2, 1.5, 2, 0x58bd48, .3, 5.8, .2, .4)); ECHT.add(g); }; baum(-15, 1, 1.25); baum(-14, -7); baum(8, -14, 1.2); baum(-15, 9); baum(-8, -16, 1.2);
const wolk = G(); ECHT.add(wolk); [[-34, 15, -4], [-36, 20, 8], [-10, 17, -36], [9, 21, -38]].forEach(([x, y, z], i) => { for (let j = 0; j < 4; j++) { const q = box(5 - j * .6, 2 + rnd(i + j), 3, basic(0xffffff), x + (Math.abs(z) > 20 ? j * 2.4 - 4 : 0), y + rnd(j + i * 3) * 1.4, z + (Math.abs(z) > 20 ? 0 : j * 2.4 - 4), .6); q.castShadow = false; wolk.add(q); } });
const schwimmer = [[2.6, 4.2, 1], [3.2, -1.9, .8], [-2.6, 3.4, 1]].map(([x, z, s]) => { const e = ente(s * 1.1); e.add(box(.56, .3, .62, 0xffd21f, 0, -.05, -.14, .13)); e.position.set(x, .25, z); ECHT.add(e); return e; });
// Spritzer
const spr = G(); ECHT.add(spr); const sm = new THREE.MeshLambertMaterial({ color: 0xaef2ff, emissive: 0x2a8090 }); for (let i = 0; i < 46; i++) { const q = box(.15, .15, .15, sm, 0, 0, 0, .05); q.castShadow = false; spr.add(q); }
function platsch(u, x, z, w = 1) { spr.visible = u > 0 && u < .9; if (!spr.visible) return; spr.children.forEach((q, i) => { const a = rnd(i) * 6.28, v = (1 + rnd(i + 2) * 2) * w; q.position.set(x + Math.cos(a) * v * u, .2 + (3.2 + rnd(i + 3) * 3) * w * u - 7.5 * u * u, z + Math.sin(a) * v * u); q.scale.setScalar((.6 + rnd(i + 5)) * (1.1 - u)); q.rotation.set(i + u * 5, u * 4, i); }); }

// ---------- Licht ----------
const amb = new THREE.HemisphereLight(0xffffff, 0xb8c4d8, 1.7), sonne = new THREE.DirectionalLight(0xfff3df, 2.6), fuell = new THREE.DirectionalLight(0xffffff, .5); scene.add(amb, sonne, sonne.target, fuell, fuell.target);
sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -.0008; sonne.shadow.normalBias = .03; Object.assign(sonne.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 50 }); sonne.shadow.camera.updateProjectionMatrix();
const nebel = new THREE.Fog(0xcfe0f4, 24, 120);
function welt(ein, fx = 0, fy = 0, fz = 0) { EIN.visible = ein; ECHT.visible = !ein; scene.fog = ein ? nebel : null; scene.background = ein ? null : new THREE.Color(0x7fd0f7); amb.intensity = ein ? 1.5 : 1.9; amb.color.set(ein ? 0xdfeaff : 0xffffff); sonne.color.set(ein ? 0xffe6c0 : 0xfff6e4); sonne.intensity = ein ? 2.5 : 2.4; sonne.target.position.set(fx, fy, fz); sonne.position.set(fx + (ein ? 9 : 11), fy + 17, fz + 9); }

// ---------- Posen ----------
const griff = (t, z = 1) => K.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-.62, 0, s * .62); a.rotation.x += Math.sin(t * 31 + i) * .02 * z; });
function sitzt(c, y, z, t) { c.root.position.set(0, y, z); c.body.position.y = -.42; c.legs.forEach((l, i) => l.rotation.set(-1.42, i ? .16 : -.16, 0)); }
function haengt(t, rimY, z, tuck, zap = 1) { // haengt aussen am rechten Rand der Rutsche, Gesicht nach +x
  K.root.position.set(BR / 2 + .42, rimY - 1.86, z); K.root.rotation.y = PI / 2; K.arms.forEach((a, i) => a.rotation.set(-3.02, 0, (i ? 1 : -1) * .52)); K.body.rotation.z = Math.sin(t * 3.1) * .05 * zap;
  K.legs.forEach((l, i) => l.rotation.x = mix(Math.sin(t * 13 + i * PI) * .75 * zap, -1.35 + Math.sin(t * 9 + i * 2) * .12, tuck)); K.neck.rotation.x = .1; }
const augen = (t, auf = 0) => { K.neck.visible = false; K.tor.children.slice(0, 4).forEach(q => q.visible = false); ek.scale.setScalar(.62); K.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(mix(-1.12 + Math.sin(t * 31 + i) * .03, -1.95 + Math.sin(t * 26 + i * 2) * .2, auf), 0, s * mix(.42, .1, auf)); }); };
const wind = t => { K.neck.rotation.z += Math.sin(t * 23) * .025; };
const kind = (t, mc, f = {}) => { breathe(C, t); C.face({ brauen: '#6a3216', open: mc * .85, lid: .34, smile: -.1, ...f }); };
const leckt = (t, w) => { C.arms[1].rotation.set(mix(-.9, -2.05, w), 0, mix(.1, -.5, w)); C.neck.rotation.x = w * .1; };
const zu = (u, d, a, b) => mix(a, b, E.out(clamp(u / d)));
const wo = t => { let j = 0; while (j < S.length - 2 && t >= S[j + 1] - 1e-4) j++; return { i: j, u: t - S[j], d: S[j + 1] - S[j] }; };
const CS = .64;

function pose(t, T) {
  const { i, u, d } = wo(t), mk = mund('k', T), mo = mund('o', T), mc = mund('c', T);
  [K, O, C].forEach(reset); C.root.scale.setScalar(CS); K.neck.visible = true; K.tor.children.slice(0, 4).forEach(q => q.visible = true); ek.scale.setScalar(1); ring.visible = true; ring.rotation.set(0, 0, 0); eis.visible = true; schneehaar.visible = false; kappe.visible = true; kappe.position.set(0, 0, 0); kappe.rotation.set(0, 0, 0); mega.visible = true; adler.visible = false; adler.scale.setScalar(1); adler.rotation.set(0, 0, 0); AK.rotation.set(0, 0, 0); flocken.visible = false; flieger.visible = false; spr.visible = false; dust.visible = false; cam.near = .1;
  const ein = i <= 9 || i === 15; welt(ein); himmel.position.set(0, 0, 0); breathe(K, t); breathe(O, t); O.root.visible = !ein; C.root.visible = true;
  wt.offset.set(t * .02, Math.sin(t) * .01); schwimmer.forEach((e, j) => { e.rotation.y = .8 + j * 2 + Math.sin(t * .8 + j) * .5; e.position.y = .27 + Math.sin(t * 2.4 + j) * .03; });
  const bl = blinkAt(t, [4.1, 9.2, 17.5, 20.3, 23.6, 27, 30.2]);
  // Standardplaetze
  C.root.position.set(0, ein ? 0 : HY, -1.75); sitzt(K, ein ? 0 : HY, .1, t); leckt(t, .2);
  if (i === 0) { // klammert sich fest, Kamera reisst nach hinten auf
    griff(t, 3); K.tor.rotation.x = -.16; wind(t); K.neck.rotation.y = Math.sin(t * 19) * .12; K.neck.rotation.x = .06; K.legs.forEach((l, j) => l.rotation.x = -1.3 + Math.sin(t * 21 + j * PI) * .28); K.face({ open: .25 + mk * .75, wide: .9, browY: .6, brow: -.5, sweat: 1 + Math.sin(t * 9) * .4 });
    kind(t, 0, { lx: 0, ly: .2 }); C.root.position.x = .2; flieger.visible = true; flieger.position.set(-13 + t * 6, -12, 2 - t * 2); flieger.rotation.y = 1.9;
    const k = E.out(clamp((u + .08) / (d + .1))); look(mix(.9, 3.3, k), mix(2.4, 5.4, k), mix(3.9, 7.6, k), 0, mix(1.05, -.2, k), mix(.1, .3, k), mix(44, 54, k)); cam.rotateZ(mix(-.1, .05, k)); schnee(t, 0, 1, 2, 5, 7); shake(u, 0, .12, .5);
  } else if (i === 1 || i === 3) { // durch Kubis Augen in die Tiefe
    augen(t); C.root.visible = false; K.legs.forEach((l, j) => l.rotation.x = -1.35 + Math.sin(t * 17 + j * PI) * .16);
    const k = i === 1 ? zu(u, d, 0, 1) : clamp(u / d); cam.near = .05; const fl = i === 3; flieger.visible = fl; if (fl) { flieger.position.set(mix(-9, 9, k), -12.5, mix(8, 13, k)); flieger.rotation.set(0, 1.2, 0); flieger.scale.setScalar(1.15); } else flieger.scale.setScalar(1);
    const sw = Math.sin(t * 2.6) * (i === 3 ? .5 : .25); look(Math.sin(t * 13) * .03, 1.85 + Math.sin(t * 17) * .03, .35, sw * 2.4, -9, i === 1 ? mix(13, 8.5, k) : mix(7, 10, k), i === 1 ? mix(60, 76, k) : 74); cam.rotateZ(sw * .16); schnee(t, 0, -1, 4, 5, 7, 170, .045);
  } else if (i === 2) { // Kind hinter ihm, voellig ungeruehrt
    griff(t, 3); wind(t); K.root.position.set(-.02, 0, .55); K.face({ open: .2, wide: .8, browY: .4, brow: -.4, lx: -.6 }); K.neck.rotation.y = -.5; C.root.position.set(.5, 0, -1.35); C.root.rotation.y = .1; kind(t, mc, { brow: .55, lid: .2, blink: bl, ly: .1, lx: -.1 }); C.arms[0].rotation.set(-.9 - mc * .5, 0, .3); leckt(t, 0); C.legs[1].rotation.x = -Math.max(0, Math.sin(t * 16)) * .3; C.root.scale.setScalar(.8);
    look(zu(u, d, 1.9, 1.65), 2.1, zu(u, d, 3.5, 3.0), .25, 1.05, -.8, 50); cam.rotateZ(-.04); schnee(t, -3.6, 1, -1, 3.2, 1.2, 60);
  } else if (i === 4) { // Was denn fuer Wolken?
    K.root.visible = false; C.root.position.set(0, 0, -1.6); C.root.scale.setScalar(.8); kind(t, mc, { lid: .28, browY: .5, brow: -.2, lx: -.1 }); leckt(t, mc > .1 ? .25 : .8); C.neck.rotation.z = .2 * seg(u, 0, .3); look(.25, 1.75, zu(u, d, 2.0, 1.7), 0, 1.15, -1.6, 44);
  } else if (i === 5) { // Adler von vorn, durch Kubis Augen
    augen(t, seg(u, .25, .5)); C.root.visible = false; const k = E.in(clamp(u / (d + .02))); adler.visible = true; adler.position.set(mix(3.2, .1, k), mix(3.3, 1.9, k), mix(8, 1.9, k)); adler.rotation.set(.15, PI + mix(.3, 0, k), mix(-.5, .1, k)); fluegel(.45 + Math.sin(t * 20) * .5, .25 + Math.sin(t * 20 - .8) * .4); AK.rotation.x = -.15;
    look(0, 1.75, .2, mix(1.3, .1, k), mix(2.0, 1.5, k), 6, 66); cam.rotateZ(Math.sin(t * 20) * .03); schnee(t, 0, 2, 4, 5, 7);
  } else if (i === 6) { // Treffer, er rutscht ueber den Rand
    const hit = seg(u, .0, .12, E.out), f = seg(u, .3, .62, E.in), hk = u > .6; C.root.visible = true; kind(t, 0, { lid: 0, lx: .5, ly: .3 }); leckt(t, .7); C.root.rotation.y = .5;
    adler.visible = true; const ak = u / .9; adler.position.set(mix(.2, 4.5, E.in(ak)), 2.4 + Math.sin(ak * 2.5) * 1.4, mix(.6, -2.5, ak)); adler.rotation.set(-.2, 2.3, -.3); fluegel(.3 + Math.sin(t * 24) * .6, .3 + Math.sin(t * 24 - .8) * .5);
    if (!hk) { K.root.position.set(mix(0, 1.35, E.io(clamp(u / .55))), mix(0, .5, hit) - f * .9, .3); K.root.rotation.set(0, mix(0, 1.57, f), -hit * .5 * (1 - f)); K.arms.forEach((a, j) => a.rotation.set(-2.4 + Math.sin(t * 30 + j * 2) * .5, 0, (j ? 1 : -1) * .5)); }
    else { haengt(t, RH, .45, 0, 1.6); K.root.position.y += -.12 * Math.sin(Math.min(1, (u - .6) / .2) * PI); }
    K.face({ open: 1, wide: 1, browY: .8, brow: -.5 }); look(6.6, 2.6, 2.6, .5, mix(.9, -.3, seg(u, .25, .7)), .2, 48); cam.rotateZ(.06); shake(u, .02, .2); shake(u, .6, .14); schnee(t, 1, 1, 1, 5, 7);
  } else if (i === 7) { // haengt, Stimme aus der Tiefe
    haengt(t, RH, .45, 0); C.root.visible = false; K.neck.rotation.y = key(u, [[0, 0], [.25, -.75], [.7, -.7], [.95, .75], [1.8, .7]]); K.neck.rotation.x = .3; K.face({ open: .18, wide: .8, browY: .5, brow: -.4, lx: K.neck.rotation.y * .9, ly: .6, sweat: 1.2 });
    look(4.6, zu(u, d, 1.6, 1.9), 1.0, 1.1, -.35, .45, 50); cam.rotateZ(-.07 + Math.sin(t * 2) * .03); schnee(t, 1, 0, 1, 4, 7);
  } else if (i === 8) { // riesige Totale
    haengt(t, RH, .45, 0, 1.5); K.face({ open: .2 + mk * .8, wide: .7, browY: .5, brow: -.4 }); kind(t, 0); const k = E.io(clamp(u / (d + .1))); look(mix(6.5, 27, k), mix(.6, 5, k), mix(3.5, 15, k), mix(1, 1.5, k), mix(-.4, -9, k), mix(.4, 5, k), mix(48, 56, k)); flieger.visible = true; flieger.position.set(mix(9, 4, k), -5.5, mix(-9, 13, k)); flieger.rotation.y = -.25; schnee(t, cam.position.x - 6, cam.position.y, cam.position.z - 4, 5, 9);
  } else if (i === 9) { // erstarrt
    haengt(t, RH, .45, 0, .15); C.root.visible = false; K.neck.rotation.y = mix(0, .4, seg(u, .15, d)); K.face({ open: 0, smile: -.5, wide: .7, browY: .9, brow: 0, lx: seg(u, .05, .35) * 1.0 }); look(zu(u, d, 4.9, 4.4), 1.0, .55, 1.1, .15, .45, 46); schnee(t, 1, 0, 1, 4, 2, 60);
  } else if (i === 10) { // die Wahrheit
    haengt(t, 1.42 + RH, .62, 1, .5); K.face({ open: 0, smile: -.35, lx: .9 - 1.2 * seg(u, 1.2, 1.4), ly: .5 * seg(u, 1.35, 1.5), browY: .6, blink: u > 1.1 && u < 1.2 ? 1 : 0 }); K.neck.rotation.y = mix(.55, -.3, seg(u, 1.2, 1.4)); K.body.rotation.z = Math.sin(t * 2) * .03;
    O.root.position.set(2.85, .1, -.3); O.root.rotation.y = -.75; O.arms[0].rotation.set(-.3, 0, -.45); O.arms[1].rotation.set(-.5, 0, .2); O.neck.rotation.y = .15; O.face({ open: mo * .7, lid: .42, brow: .2, smile: -.3, blink: bl, lx: -.2 }); kind(t, 0, { lx: .5, ly: .4 }); C.root.rotation.y = .9; leckt(t, .5 + .5 * Math.sin(t * 6));
    look(zu(u, 1.2, 10.5, 11), zu(u, 1.2, 4.5, 4.7), zu(u, 1.2, 12.2, 12.7), .85, 1.8, .45, 36);
  } else if (i === 11) { // Vorhin war die noch hoeher
    haengt(t, 1.42 + RH, .62, 1, .6); K.neck.rotation.x = .1; K.neck.rotation.y = -.3 * seg(u, .5, .8); K.face({ open: mk, brow: .7, lx: -.5 * seg(u, .5, .8), browY: .2 }); C.root.visible = false; O.root.visible = false; if (u > d - .5) K.legs[0].rotation.x = mix(-1.35, -.5, Math.abs(Math.sin((u - d + .5) * 6)));
    look(zu(u, d, 6.9, 6.2), 2.0, 1.5, 1.0, 1.35, .62, 42);
  } else if (i === 12) { // Bademeister
    O.root.position.set(1.5, .1, 2.55); O.root.rotation.y = 1.45; O.face({ open: mo * .8, lid: .3, brow: .35, smile: -.3, lx: -.3 }); O.neck.rotation.x = mo * .05; O.arms[0].rotation.set(-2.2, 0, .1 + Math.sin(t * 9) * .1); O.arms[1].rotation.set(-.4, 0, .2); C.root.visible = false; K.root.visible = false;
    look(5.4, 2.5, zu(u, d, 3.6, 3.3), 1.5, 1.75, 2.55, 42);
  } else if (i === 13) { // Und ich werde gleich vier
    K.root.visible = false; O.root.visible = false; C.root.position.set(0, HY, -1.0); C.root.scale.setScalar(.72); kind(t, mc, { brow: .9, lid: .12 }); C.neck.rotation.z = Math.sin(t * 13) * .06; leckt(t, 0); C.arms[0].rotation.set(-2.5, 0, -.35 + Math.sin(t * 15) * .12); look(.7, 3.1, zu(u, d, 2.1, 1.8), 0, 2.6, -1, 46);
  } else if (i === 14) { // Na gut!
    griff(t); K.tor.rotation.x = .1; const z = seg(t, cap('DANN RUTSCHE ICH JETZT!') - .05, cap('DANN RUTSCHE ICH JETZT!') + .1); K.neck.rotation.x = -.06 + mk * .05; K.neck.rotation.z = Math.sin(t * 21) * .03 * z; K.face({ open: mk * .9, brow: 1.1, blink: z > .5 ? 1 : 0, sweat: 1 }); kind(t, 0, { lid: .5, ly: -.5 }); C.neck.rotation.x = -.2; O.root.visible = false; if (z) K.arms.forEach((a, j) => a.rotation.x = -.62 - .15 * Math.abs(Math.sin(t * 9)));
    look(zu(u, d, 1.5, 1.0), 3.4, zu(u, d, 5.6, 4.9), 0, 2.75, 0, 44); O.root.visible = false;
  } else if (i === 15) { // Hoellenfahrt, in Kubis Kopf
    const k = mix(.035, .52, E.in(clamp((u + .25) / (d + .25))) * .5 + clamp(u / d) * .5), f = rahmen(weit.cu, k), f2 = rahmen(weit.cu, k + .022); K.root.position.copy(f.p); K.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.s, f.u, f.T)); K.neck.visible = false; K.tor.children.slice(0, 4).forEach(q => q.visible = false); ek.scale.setScalar(.62); C.root.visible = false; cam.near = .05;
    K.arms.forEach((a, j) => a.rotation.set(-1.7 + Math.sin(t * 27 + j * 2) * .4, 0, (j ? 1 : -1) * .35)); K.legs.forEach((l, j) => l.rotation.x = -1.35 + Math.sin(t * 31 + j * 3) * .2); const p = f.p.clone().addScaledVector(f.u, 1.75).addScaledVector(f.T, .1), z = f2.p.clone().addScaledVector(f2.T, 3).addScaledVector(f2.u, .2); look(p.x, p.y, p.z, z.x, z.y, z.z, mix(74, 92, clamp(u / d))); cam.rotateZ(f2.T.x * .5 + Math.sin(t * 40) * .02); sonne.target.position.copy(f.p); sonne.position.set(f.p.x + 9, f.p.y + 17, f.p.z + 9);
    const q = f.p.clone().addScaledVector(f.T, 4); schnee(t, q.x, q.y, q.z, 5, 9); adler.visible = u > .5; adler.position.copy(f2.p).addScaledVector(f2.T, 5 - u * 2).addScaledVector(f2.u, 2.2); adler.rotation.set(0, PI + Math.atan2(f2.T.x, f2.T.z), .2); fluegel(.3 + Math.sin(t * 24) * .6, .3);
  } else if (i === 16) { // und in echt
    const pl = d - .42, v = u < pl ? .1 + .17 * (u / pl) + Math.floor(u * 7) * .006 : mix(.28, .97, seg(u, pl, d - .16, E.in)), f = rahmen(kurz.cu, v); K.root.position.copy(f.p); K.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.s, f.u, f.T)); if (u > d - .16) { K.root.position.set(0, .1, 3.9); K.root.rotation.set(0, 0, 0); }
    K.arms.forEach((a, j) => a.rotation.set(-2.9 + Math.sin(t * 25 + j * 2) * .25, 0, (j ? 1 : -1) * .3)); K.neck.rotation.z = Math.sin(t * 27) * .06; K.neck.rotation.x = -.15; K.face({ open: 1, blink: 1, brow: -.8, browY: .5 });
    O.root.position.set(-1.9, .1, 2.3); O.root.rotation.y = 1.9; O.face({ lid: .5, smile: -.4, lx: .4, blink: u > .7 && u < .82 ? 1 : 0 }); O.neck.rotation.y = -.25; O.arms[0].rotation.set(-.3, 0, -.3); O.arms[1].rotation.set(-.2, 0, .2); kind(t, 0, { ly: .2, lid: .5 }); C.neck.rotation.z = -.2; C.root.position.z = -.7; leckt(t, .5 + .5 * Math.sin(t * 6)); platsch(u - d + .16, 0, 4.1, .8);
    { const q = seg(u, pl + .05, d); look(8.4, 3.3, 8.2 + q * 1.3, -.15, 1.95, 1.5 + q * 1.3, 38); }
  } else if (i === 17) { // Ich lebe noch!
    K.root.position.set(0, .1 + Math.abs(Math.sin(u * 9)) * .16, 4.2); K.body.position.y = 0; K.legs.forEach(l => l.rotation.set(0, 0, 0)); K.arms.forEach((a, j) => a.rotation.set(-2.9, 0, (j ? 1 : -1) * .45)); K.neck.rotation.x = -.18; K.neck.rotation.z = Math.sin(t * 14) * .08; K.face({ open: .2 + mk * .8, smile: 1, browY: .8, brow: -.3 }); O.root.position.set(-1.75, .1, 2.4); O.root.rotation.y = .6; O.face({ lid: .45, smile: -.4, lx: .4 }); kind(t, 0, { ly: .3 }); C.root.position.z = -.5; platsch(u + .1, 0, 4.1, 1.1);
    look(1.1, 2.2, zu(u, d, 12, 11.4), -.3, 1.85, 4, 42);
  } else if (i === 18) { // Jetzt bin ich dran
    K.root.visible = false; O.root.visible = false; const c4e = TL.caps.find(c => c.text === 'JETZT BIN ICH DRAN.').t1 - S[18], g = seg(u, c4e + .1, c4e + .5, E.in); sitzt(C, HY, mix(.25, 2.6, g), t); C.body.position.y = -.42; C.root.position.y = HY - g * 1.25; C.root.scale.setScalar(.72); C.tor.rotation.x = -.1 - g * .25; kind(t, mc, { lid: .28, smile: .6 * seg(u, c4e, c4e + .1), blink: bl }); leckt(t, mix(.1, .6, g));
    look(.5, 3.0, 4.6, 0, 2.3, .2, 42);
  } else if (i === 19) { // Warten
    C.root.visible = false; K.root.position.set(.85, .1, 4.2); K.root.rotation.y = PI + .35; K.body.position.y = 0; K.legs.forEach(l => l.rotation.set(0, 0, 0)); O.root.position.set(-1.75, .1, 3.3); O.root.rotation.y = 1.35; const gk = seg(u, .25, .5); K.tor.rotation.x = .35 * gk; K.root.rotation.y = -.55 - 0; K.neck.rotation.y = -.5; K.face({ open: 0, smile: -.2, browY: .6, lx: -.7, blink: u > .55 && u < .65 ? 1 : 0 }); O.face({ open: .0, smile: -.2, browY: .7 * gk, lx: .4, ly: -.2 }); O.tor.rotation.x = .2 * gk; O.neck.rotation.y = -.2; 
    look(.6, 3.5, zu(u, d, 13.2, 12.4), -.3, 2.1, 2, 42); schnee(t, 0, 3, 1.5, 2.6, .5, Math.floor(seg(u, .35, 1) * 60), .07);
  } else if (i === 20) { // Kind schiesst heraus
    const k = clamp(u / .34), v = E.in(k), f = rahmen(kurz.cu, mix(.05, 1, v)); schneehaar.visible = true; C.root.scale.setScalar(.72); if (k < 1) { C.root.position.copy(f.p); C.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.s, f.u, f.T)); } else C.root.position.set(0, .08, mix(3.6, 5.4, E.out(clamp((u - .34) / .3)))); C.body.position.y = -.42; C.legs.forEach(l => l.rotation.x = -1.42); C.face({ brauen: '#6a3216', open: 0, smile: .2, lid: .3 }); leckt(t, 0); C.arms[0].rotation.set(-2.6, 0, -.3); adler.visible = true; adler.position.copy(C.root.position).add(V(0, 1.72 * .72 + .95, 0)); adler.rotation.copy(C.root.rotation); fluegel(.7, .2); adler.scale.setScalar(.8);
    K.root.position.set(1.35, .1, 4.1); K.root.rotation.y = -.55; K.body.position.y = 0; K.legs.forEach(l => l.rotation.set(0, 0, 0)); K.tor.rotation.x = -.2 * k; K.arms.forEach((a, j) => a.rotation.set(-1.6, 0, (j ? 1 : -1) * .9)); K.face({ open: .8, wide: 1, browY: .9 }); O.root.position.set(-1.85, .1, 3.3); O.root.rotation.y = .6; O.tor.rotation.x = -.2 * k; O.arms.forEach((a, j) => a.rotation.set(-1.2, 0, (j ? 1 : -1) * .9)); O.face({ open: .7, wide: 1, browY: .9 });
    look(.6, 3.6, 12.8, -.1, 2.1, 2.4, 43); platsch(u - .32, 0, 4.0, 1.5); shake(u, .3, .18); schnee(t, 0, 2.5, 3, 2.8, 3, 120, .07);
  } else if (i === 21) { // Er hat recht
    K.root.visible = O.root.visible = false; schneehaar.visible = true; C.root.position.set(0, .05, 5.2); C.root.scale.setScalar(.8); kind(t, mc, { lid: .32, smile: -.05, blink: bl }); leckt(t, 0); const b = t >= cap('DA IST EIN ADLER.'); C.arms[0].rotation.set(b ? -2.75 : -.2, 0, b ? -.5 : -.2); C.body.position.y = 0;
    adler.visible = true; adler.scale.setScalar(.72); adler.position.set(0, .05 + 2.78 * .8 + .2, 5.15); AK.rotation.y = key(u, [[0, 0], [.5, .5], [1, .5], [1.2, -.4], [1.9, -.4], [2.1, 0]]); AK.rotation.z = .1 * Math.sin(t * 3); const a = b ? .35 * Math.abs(Math.sin((t - cap('DA IST EIN ADLER.')) * 9)) : 0; AF.forEach(([f, f2, s]) => { f.rotation.set(0, s * (.95 - a), s * (-.75 + a * 2)); f2.rotation.set(0, s * (.9 - a), s * -.1); });
    look(.5, 2.2, zu(u, d, 10.4, 9.8), 0, 1.72, 5.2, 42); schnee(t, 0, 2, 5.4, 2.4, .8, 110, .05);
  } else { // Sag ich doch!
    C.root.visible = false; K.root.position.set(.62, .1, 4.6); K.root.rotation.y = -.1; K.body.position.y = 0; K.legs.forEach(l => l.rotation.set(0, 0, 0)); const st = E.back(seg(u, 0, .2, E.lin)); K.arms.forEach((a, j) => a.rotation.set(-.35, 0, (j ? 1 : -1) * .95 * st)); K.tor.rotation.x = -.14 * st; K.neck.rotation.x = -.06 - mk * .08; K.face({ open: mk, smile: 1.1, brow: .7, lid: .18, smirk: .6, lx: -.4 }); K.neck.rotation.y = -.12;
    O.root.position.set(-1.05, .1, 3.3); O.root.rotation.y = .25; const ga = .62, wg2 = clamp((u - ga) / .7); O.neck.rotation.x = -.05 - wg2 * .35; O.face({ open: .55 + .3 * wg2, wide: 1, browY: 1, ly: -wg2 }); O.arms.forEach((a, j) => a.rotation.set(-.3, 0, (j ? .2 : -.2) * (1 + 3 * wg2)));
    adler.visible = true; adler.scale.setScalar(.85); const ein2 = clamp(u / ga), ax = u < ga ? V(mix(3.4, -1.05, ein2), mix(5.0, 3.62, E.out(ein2)), mix(4.4, 3.5, ein2)) : V(mix(-1.05, -4.4, E.in(wg2)), mix(3.62, 6.0, wg2), 3.5); adler.position.copy(ax); adler.rotation.set(.1, -PI / 2 + .45, 0); fluegel(.2 + Math.sin(t * 19) * .6, .15 + Math.sin(t * 19 - .8) * .5);
    if (u >= ga) { kappe.position.set((ax.x + 1.05) * .97, ax.y - 3.62, 0); kappe.rotation.z = Math.sin(t * 9) * .15; } look(.1, 2.45, zu(u, d, 12.9, 12.4), -.15, 2.3, 4, 42); schnee(t, 0, 3, 4.5, 3, .6, 90, .055);
  }
}
// Einbildung: kalter Randschatten wie im Katastrophenfilm
function nach(g, t) { const { i, u } = wo(t); if (i <= 9 || i === 15) { const v = g.createRadialGradient(W / 2, H * .45, H * .26, W / 2, H * .45, H * .66); v.addColorStop(0, 'rgba(8,18,60,0)'); v.addColorStop(1, 'rgba(8,18,60,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H); } }
start(pose, { nach, blitz: [S[10]] });
