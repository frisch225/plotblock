// Folge 16: Quizstudio. Kubi steht links auf der Falltuer (Mitte HX/HZ, Loch 1.6 x 1.6), Quizmaster O rechts hinter dem Pult DK (Oberkante PY).
// Leinwand wand(text, farbe), Publikum publikum(t, art), Koffer kof[0..4], Aepfel apf[0..4], klappe(k): 0 zu, 1 offen.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, HX = -1.15, HZ = -1.0, PY = 1.0;
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); return m; };
const weg = o => { o.visible = false; };
scene.background = new THREE.Color(0x1c1546);
const L = grp(); scene.add(L);

// ---------- Studio ----------
const fb = M(0x5a49b8), stueck = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .3, z1 - z0), fb); m.position.set((x0 + x1) / 2, -.15, (z0 + z1) / 2); m.receiveShadow = true; return m; };
L.add(stueck(-9, HX - .8, -8, 6), stueck(HX + .8, 9, -8, 6), stueck(HX - .8, HX + .8, HZ + .8, 6), stueck(HX - .8, HX + .8, -8, HZ - .8));
for (const s of [-1, 1]) L.add(box(1.84, .05, .12, glow(0xffd23f), HX, .02, HZ + s * .86, .02), box(.12, .05, 1.84, glow(0xffd23f), HX + s * .86, .02, HZ, .02));
const schacht = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8, 1.6), glow(0x0d0820, { side: THREE.BackSide })); at(schacht, HX, -4.05, HZ); L.add(schacht);
for (let i = 0; i < 5; i++) L.add(box(1.58, .05, .02, glow([0xb0305a, 0x8a2450, 0x641a42, 0x431234, 0x2a0c26][i]), HX, -.5 - i * .55, HZ - .78, 0));
const ktex = canvasTex(256, 512, g => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#2b2440'; for (let i = -4; i < 9; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(256, i * 128 + 160); g.lineTo(256, i * 128 + 224); g.lineTo(0, i * 128 + 64); g.fill(); } });
const kl = [-1, 1].map(s => { const g = grp(), m = new THREE.Mesh(new THREE.BoxGeometry(.8, .06, 1.6), M(0xffffff, { map: ktex })); m.position.set(-s * .4, -.03, 0); m.receiveShadow = m.castShadow = true; g.add(m); at(g, HX + s * .8, 0, HZ); L.add(g); return g; });
const klappe = k => kl.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * 1.5 * k; });
L.add(plane(30, 16, M(0x33277c), 0, 5, -7.9)); for (let i = 0; i < 9; i++) L.add(box(.16, 11, .1, glow([0xe8479a, 0x3fb8ff, 0xffc53a][i % 3]), -6.4 + i * 1.6, 5, -7.7, .02));
// Leinwand mit Gluehbirnen
const wt = canvasTex(1024, 480, () => { }); let wT = ''; const wand = (s, c = '#2b56d8') => { if (s + c === wT) return; wT = s + c; const g = wt.g; g.fillStyle = c; g.fillRect(0, 0, 1024, 480); g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(512, 240); g.arc(512, 240, 700, i * PI / 6, i * PI / 6 + PI / 12); g.fill(); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 300; g.font = f + 'px Mark'; const w = g.measureText(s).width; if (w > 900) f *= 900 / w; g.font = f + 'px Mark'; g.strokeStyle = 'rgba(20,10,50,.55)'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeText(s, 512, 252); g.fillText(s, 512, 246); wt.needsUpdate = true; };
const LW = grp(box(5.5, 2.75, .3, 0xf0b429, 0, 0, 0, .1), plane(5.0, 2.34, glow(0xffffff, { map: wt }), 0, 0, .17)); at(LW, 0, 4.75, -5); L.add(LW);
const birn = []; for (let i = 0; i < 34; i++) { const n = i < 11 ? [-2.6 + i * .52, 1.27] : i < 22 ? [-2.6 + (i - 11) * .52, -1.27] : i < 28 ? [-2.62, -.98 + (i - 22) * .39] : [2.62, -.98 + (i - 28) * .39]; const b = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 8), glow(0xffffff)); b.position.set(n[0], n[1], .19); LW.add(b); birn.push(b); }
// Scheinwerfer
const kegel = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 28, 1, true), glow(0xfff2b0, { transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.geometry.translate(0, -4.5, 0); at(m, s * 3.1, 8.2, -3.2, 0, 0, s * -.24); L.add(m); return m; });
// Publikum (Instanzen)
const PU = []; for (let r = 0; r < 3; r++) { L.add(box(12, .85, .95, 0x40318f, 0, .1 + r * .62, -3.5 - r * .85, .03)); for (let i = 0; i < 9; i++) PU.push([(i - 4) * 1.0 + (r % 2 ? .5 : 0), .5 + r * .62, -3.45 - r * .85, r * 9 + i]); }
const inst = (w, h, d, c) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), M(0xffffff), PU.length); PU.forEach((p, i) => m.setColorAt(i, new THREE.Color(c[Math.floor(rnd(p[3] * 3.3 + w * 9) * c.length)]))); m.frustumCulled = false; L.add(m); return m; };
const pT = inst(.6, .55, .4, [0xe2574c, 0x3f8fe0, 0x46b35a, 0xf08a35, 0xe86aa6, 0x2fb7b0]), pK = inst(.56, .52, .5, [0xe9a877, 0xf0b88c, 0xb97a4e, 0x8a5636]), pH = inst(.6, .18, .54, [0x3a2418, 0x7a3b20, 0xd9a441, 0x20242e, 0xb8432f]), pA = [0, 1].map(() => inst(.1, .14, .02, [0x1b1230])), pM = inst(.2, .06, .02, [0x7a2f2f]), pR = [0, 1].map(() => inst(.14, .42, .16, [0xe9a877]));
const mM = new THREE.Matrix4(), mP = new THREE.Matrix4(), mL = new THREE.Matrix4(), qQ = new THREE.Quaternion(), eE = new THREE.Euler(), vv = (x, y, z) => new THREE.Vector3(x, y, z);
function publikum(t, art) { // ruhig, jubel, schreck, schlaf
  PU.forEach(([x, y, z, n], i) => { const r = rnd(n + 2), j = art === 'jubel', sl = art === 'schlaf', sc = art === 'schreck'; const hop = j ? .22 * Math.abs(Math.sin(t * 9 + r * 6)) : 0, kipp = sl ? (r > .5 ? .5 : -.5) : j ? .1 * Math.sin(t * 9 + r * 6) : .03 * Math.sin(t * 2 + r * 6);
    mP.compose(vv(x, y + hop, z), qQ.identity(), vv(1, 1, 1)); const P = (m, px, py, pz, rz = 0, sy = 1) => { mL.compose(vv(px, py, pz), qQ.setFromEuler(eE.set(0, 0, rz)), vv(1, sy, 1)); m.setMatrixAt(i, mM.multiplyMatrices(mP, mL)); };
    P(pT, 0, .28, 0); const K0 = (m, px, py, pz, sy = 1) => P(m, px * Math.cos(kipp) - py * Math.sin(kipp), .56 + px * Math.sin(kipp) + py * Math.cos(kipp), pz, kipp, sy); K0(pK, 0, .28, 0); K0(pH, 0, .55, -.01); K0(pA[0], -.13, .32, .26, sl ? .15 : sc ? 1.5 : 1); K0(pA[1], .13, .32, .26, sl ? .15 : sc ? 1.5 : 1); K0(pM, 0, .12, .26, j || sc ? 2.6 : 1);
    [0, 1].forEach(k => { const s = k ? 1 : -1; if (j) P(pR[k], s * .38, .72, 0, s * -.25); else P(pR[k], s * .36, .3, .05, 0); }); });
  [pT, pK, pH, ...pA, pM, ...pR].forEach(m => m.instanceMatrix.needsUpdate = true);
}

// ---------- Pult, Buzzer, Hebel ----------
const qt = canvasTex(1024, 380, g => { g.fillStyle = '#e8479a'; g.fillRect(0, 0, 1024, 380); g.fillStyle = '#ffd23f'; g.font = '300px Mark'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('QUIZ', 512, 200, 900); });
const DK = grp(box(2.4, .9, .8, 0xc9357e, 0, .45, 0, .06), box(2.56, .12, .96, 0xffd23f, 0, PY - .06, 0, .04), plane(2.1, .7, glow(0xffffff, { map: qt }), 0, .46, .405)); at(DK, 1.1, 0, -.1); L.add(DK);
const hebel = grp(cyl(.045, .045, .6, 0xd5dae2, 0, .3, 0, 12), new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 14), M(0xff2a2a))); hebel.children[1].position.y = .64; const hb = box(.3, .1, .3, 0x2b3558, 2.05, PY + .05, -.1, .03); at(hebel, 2.05, PY + .06, -.1); L.add(hebel, hb);
const SB = grp(box(.74, .86, .5, 0x3fb8ff, 0, .43, 0, .06), box(.84, .1, .6, 0xffffff, 0, .9, 0, .04)); const buz = cyl(.27, .3, .2, 0xff2a2a, 0, 1.03, 0, 28); buz.material.emissive = new THREE.Color(0x550000); SB.add(buz); at(SB, HX, 0, .12); L.add(SB);

// ---------- Requisiten ----------
const apf = [...Array(5)].map((_, i) => { const g = grp(box(.36, .34, .36, i === 4 ? 0x7ed04a : 0xf03a34, 0, .17, 0, .11), box(.05, .14, .05, 0x6e4426, 0, .39, 0, .01), at(box(.16, .03, .1, 0x46b35a, 0, 0, 0, .01), .1, .42, 0, 0, 0, .4)); scene.add(g); return g; });
const kt = canvasTex(256, 200, g => { g.fillStyle = '#f7c531'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#1f6b3a'; g.font = '180px Mark'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('€', 128, 108); });
const kof = [...Array(5)].map(() => { const g = grp(box(.54, .42, .22, 0xe0a51c, 0, .21, 0, .04), box(.56, .05, .235, 0x8a5a12, 0, .3, 0, .01), plane(.3, .25, glow(0xffffff, { map: kt }), 0, .19, .119), box(.04, .1, .05, 0x3a2a18, -.1, .46, 0, .01), box(.04, .1, .05, 0x3a2a18, .1, .46, 0, .01), box(.24, .045, .06, 0x3a2a18, 0, .515, 0, .015)); scene.add(g); return g; });
const hoerer = () => { const g = grp(box(.12, .56, .14, 0xff2a2a, 0, 0, 0, .05), box(.2, .16, .2, 0xff2a2a, .06, .24, 0, .05), box(.2, .16, .2, 0xff2a2a, .06, -.24, 0, .05)); return g; }; const hK = hoerer(), hO = hoerer(); 
const tel = grp(box(.5, .2, .4, 0xff2a2a, 0, .1, 0, .06), at(cyl(.12, .12, .04, 0xffffff, 0, 0, 0, 20), 0, .15, .19, 0, PI / 2.4)); at(tel, .4, PY, -.05); L.add(tel);
const wellen = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(.4, .035, 8, 30, 1.2), glow(0xffffff, { transparent: true })); L.add(m); return m; });
const WF = [0xe8473f, 0xffc53a, 0x3f8fe0, 0x46b35a, 0xf08a35, 0xe86aa6];
const konf = [...Array(90)].map((_, i) => { const b = box(.12, .16, .02, glow(WF[i % 6]), 0, 0, 0, 0); b.castShadow = false; L.add(b); return b; });
const zz = [0, 1, 2].map(i => { const m = plane(.5, .5, new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, g => { g.font = '110px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1b1230'; g.strokeText('Z', 64, 68); g.fillStyle = '#fff'; g.fillText('Z', 64, 66); }) })); L.add(m); return m; });

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
O.root.traverse(o => { if (!o.isMesh || o.material.map) return; const n = { 0x7b4be0: 0x24306e, 0x5a32b4: 0x18204e }[o.material.color.getHex()]; if (n) o.material.color.setHex(n); });
O.tor.children.filter(o => o.isMesh && Math.abs(o.position.z - .272) < .001).forEach(weg); O.tor.children.filter(o => o.isMesh && Math.abs(o.position.z - .28) < .001).forEach(weg);
O.tor.add(box(.44, .5, .03, 0xffffff, 0, .5, .275, .01), box(.05, .05, .02, 0xffd23f, 0, .3, .3, .01)); O.neck.add(at(box(.3, .24, .12, 0xff2a2a, 0, 0, 0, .04), -.19, -.36, .56, 0, 0, .15), at(box(.3, .24, .12, 0xff2a2a, 0, 0, 0, .04), .19, -.36, .56, 0, 0, -.15), box(.13, .15, .15, 0xb81820, 0, -.36, .57, .03));
const lang = grp(box(.9, .5, .16, 0xe4e6ee, 0, -.3, .52, .07), box(.6, .5, .15, 0xd4d7e2, 0, -.66, .52, .07)); O.neck.add(lang);
K.neck.add(hK); at(hK, -.8, .42, .12); O.neck.add(hO); hO.scale.x = -1; at(hO, .8, .42, .12);
const inHand = (o, c, i, x = 0, y = -.8, z = .04) => { if (o.parent !== c.arms[i]) c.arms[i].add(o); at(o, x, y, z); o.visible = true; };
const los = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { if (o.parent !== scene) scene.add(o); at(o, x, y, z, ry, rx, rz); o.visible = true; };

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x9a86d8, 1.7), sun = new THREE.DirectionalLight(0xfff3dc, 1.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target); sun.position.set(-3.2, 8.4, 9); sun.target.position.set(0, 1.2, -1);
{ const c = sun.shadow.camera; c.left = c.bottom = -6.5; c.right = c.top = 6.5; c.near = .5; c.far = 30; c.updateProjectionMatrix(); }
const spot = new THREE.PointLight(0xffd060, 0, 6, 1.2); scene.add(spot);

const S = TL.S, cap = (x, n = 0) => TL.caps.filter(c => c.text === x)[n], N = S.length - 1;
const BLAU = '#2b56d8', ROT = '#d81f3a', GRUEN = '#1f9d55';
const spagat = (c, k) => { c.legs.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * 1.12 * k; l.scale.y = 1 + .22 * k; }); c.body.position.y = -.3 * k; };

function pose(t, T) {
  let sh = 0; while (sh < N - 1 && t >= S[sh + 1] - 1e-4) sh++;
  const a0 = S[sh], d = S[sh + 1] - a0, s = t - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), pan = Math.sin(t * 13);
  [K, O].forEach(c => { reset(c); breathe(c, t); }); [...apf, ...kof, ...konf, ...wellen, ...zz, hK, hO, tel, lang, SB, dust].forEach(weg); hebel.rotation.z = -.35; hb.visible = hebel.visible = true; DK.visible = true; LW.visible = true;
  klappe(0); at(K.root, HX, 0, HZ); at(O.root, 1.15, 0, -1.0); hemi.intensity = 1.7; sun.intensity = 1.8; hemi.color.set(0xffffff); sun.color.set(0xfff3dc); spot.intensity = 0; K.legs.forEach(l => l.visible = true);
  birn.forEach((b, i) => b.material.color.set((i + Math.floor(t * 6)) % 2 ? 0xffffff : 0xffe27a)); kegel.forEach((m, i) => m.rotation.z = (i ? -1 : 1) * (.24 + .1 * Math.sin(t * 1.7 + i)));
  let fk = { open: mk, smile: .4, brow: .6, blink: blinkAt(t, S.map(x => x + .9)) }, fo = { open: mo, smile: -.5, brow: .9, blink: blinkAt(t, S.map(x => x + .8)) }, pub = 'ruhig';
  const schreck = { wide: 1, brow: -.9, browY: 1, blink: 0 }, alarm = Math.sin(t * 22) > 0;

  if (sh === 0) { // Zwei plus zwei ist fuenf! Kubi haemmert auf den Buzzer
    SB.visible = true; wand('2 + 2 = 5', alarm ? '#e8479a' : BLAU); const h = Math.abs(Math.sin(t * 11)); K.root.position.z = -.62; K.arms.forEach((m, i) => m.rotation.set(-1.25 - 1.1 * h, 0, (i ? -1 : 1) * .32)); K.body.position.y = .16 * h; K.neck.rotation.set(-.1 + .12 * h, .12, .09 * pan); buz.position.y = 1.03 - .07 * (h < .35);
    fk = { ...fk, open: Math.max(mk, .2), brow: 1, wide: .5, lx: .3, sweat: .3 + .4 * p }; at(O.root, 1.2, 0, -1.0, -.2); O.arms.forEach((m, i) => m.rotation.set(-.4, 0, (i ? 1 : -1) * (2.3 + .15 * Math.sin(t * 15 + i)))); O.neck.rotation.set(.06, -.1, .05 * pan); fo = { ...fo, open: .5, wide: .7, brow: .5, lx: -.7 }; look(mix(.1, 0, p), 2.6, mix(8.9, 8.0, p), 0, 2.02, -.8, 46); shake(t, 0, .2, .6);
  } else if (sh === 1) { // Falsch! Raus aus meiner Sendung!
    wand('FALSCH!', alarm ? ROT : '#8f1028'); hemi.color.set(alarm ? 0xff9a9a : 0xffffff); pub = 'schreck'; const e = seg(s, 0, .16, E.back), z = seg(s, d - .22, d - .04, E.in); at(O.root, 1.2, 0, -.95, mix(-.25, .1, z)); O.arms[0].rotation.set(-.55, 0, mix(-.4, -1.5, e) + .1 * pan); O.arms[1].rotation.set(mix(-1.5, -1.0, z), 0, .25); hebel.rotation.z = mix(-.35, .75, z) * 1; hebel.rotation.x = .5 * z; O.neck.rotation.set(.08, mix(-.2, .1, z), .06 * pan); fo = { ...fo, wide: .3, lx: mix(-.6, .5, z), brow: 1 };
    K.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * .9)); K.root.rotation.y = .3; K.neck.rotation.z = .03 * pan; fk = { ...fk, brow: 1, smile: -1, lx: .8 }; look(.25, 2.6, mix(7.7, 7.2, p), .3, 2.2, -.8, 46); shake(t, a0, .12, .3);
  } else if (sh === 2) { // Falltuer auf, Kubi im Spagat
    wand('FALSCH!', ROT); pub = 'schreck'; klappe(seg(s, 0, .14, E.in)); const k = seg(s, .08, .26, E.back), w = Math.sin(t * 24); spagat(K, k); K.root.rotation.z = .03 * w; K.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * (1.7 + .35 * Math.sin(t * 15 + i * 2)))); K.neck.rotation.set(-.04, .1, .05 * pan); fk = { ...fk, wide: .6, brow: 1, open: Math.max(mk, .12), sweat: .3 + .6 * p }; if (s > .08) puff(s - .1, HX, .05, HZ + .5, .7);
    at(O.root, 1.25, 0, -1.0, -.35); O.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * .5)); fo = { ...fo, ...schreck, open: .55, lx: -.8, ly: .3 }; look(-.12, 3.5, mix(7.9, 7.3, p), -.12, 1.3, -.9, 47); shake(t, a0 + .1, .14, .35);
  } else if (sh === 3) { // Eins! Zwei! Drei! Vier!
    wand('2 + 2 = 4', BLAU); K.root.visible = false; hb.visible = hebel.visible = false; const c = ['EINS!', 'ZWEI!', 'DREI!', 'VIER!'].map(x => cap(x).t0); let n = 0; c.forEach((x, i) => { const q = seg(t, x - .02, x + .13, E.in); if (q > 0) { n = i + 1; los(apf[i], .42 + i * .46, PY + .9 * (1 - q), .05, .1 * i); const b = t - x - .13; if (b > 0) apf[i].scale.set(1 + .3 * Math.exp(-b * 14), 1 - .35 * Math.exp(-b * 14), 1 + .3 * Math.exp(-b * 14)); } });
    const h = Math.max(...c.map(x => Math.exp(-Math.abs(t - x - .12) * 12))), xx = .1 * (n - 2.5); at(O.root, 1.1 + xx, 0, -.95); O.arms[0].rotation.set(-1.9 + .75 * h, 0, .1); O.arms[1].rotation.set(-1.9 + .75 * h, 0, -.1); O.neck.rotation.set(.12 * h, 0, .05 * pan); fo = { ...fo, brow: 1, ly: .5, wide: .2 }; look(1.1, 2.75, mix(6.0, 5.4, p), 1.1, 1.85, -.4, 45); c.forEach(x => shake(t, x + .12, .07, .2));
  } else if (sh === 4) { // Und der hier macht fuenf! (Apfel aus der Kapuze)
    wand('2 + 2 = 4', BLAU); hb.visible = hebel.visible = false; for (let i = 0; i < 4; i++) los(apf[i], .42 + i * .46, PY, .05, .1 * i); const c = cap('MACHT FÜNF!').t0, q = seg(t, c - .25, c + .02, E.io), h = seg(s, 0, .22, E.back); at(K.root, -.62, 0, -.8, .12); K.arms[1].rotation.set(mix(-3.0 * h, -1.5, q), 0, mix(.35, .1, q)); K.arms[0].rotation.set(-.3, 0, -.8); if (q < 1) inHand(apf[4], K, 1, 0, -.95, .04); else los(apf[4], -.03, PY, .05); K.neck.rotation.set(.04, .2, .06 * pan); fk = { ...fk, brow: .7, smile: 1, smirk: 1, lx: .6, ly: .1 };
    at(O.root, 1.5, 0, -1.05, -.3); O.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * (.4 + 1.1 * q))); O.neck.rotation.set(.1, -.15, 0); fo = { ...fo, ...(q > .6 ? { ...schreck, open: .5 } : {}), lx: -.8, ly: .4 }; look(.42, 2.7, mix(7.9, 7.4, p), .42, 1.9, -.6, 46); shake(t, c + .02, .1, .3);
  } else if (sh === 5) { // Der war in deiner Kapuze!
    wand('2 + 2 = 4', BLAU); K.root.visible = false; hb.visible = hebel.visible = false; for (let i = 0; i < 5; i++) los(apf[i], -.03 + ((i + 1) % 5) * .46, PY, .05, .1 * i); at(O.root, 1.1, 0, -.92, -.1, 0, .03 * pan); O.arms[0].rotation.set(-1.2, 0, -.9 + .2 * Math.sin(t * 16)); O.arms[1].rotation.set(-1.3 + .3 * Math.abs(Math.sin(t * 9)), 0, .1); O.neck.rotation.set(.06, -.15, .09 * pan); fo = { ...fo, wide: .5, brow: 1, lx: -.6, open: Math.max(mo, .1) }; look(1.0, 2.6, mix(5.9, 5.3, p), 1.0, 2.05, -.5, 45); shake(t, a0, .09, .3);
  } else if (sh === 6) { // Joker
    wand('JOKER', '#7a35c8'); O.root.visible = DK.visible = false; hb.visible = hebel.visible = false; K.root.rotation.y = .15; const e = seg(s, .02, .25, E.back); hK.visible = true; K.arms[0].rotation.set(-.25, 0, mix(-.2, -2.72, e)); K.arms[1].rotation.set(-1.2, 0, .1 + .25 * Math.abs(Math.sin(t * 8))); K.neck.rotation.set(-.04, 0, .1 * e + .04 * pan); fk = { ...fk, brow: .8, smile: 1, smirk: 1 }; look(HX + .1, 2.55, mix(6.6, 5.9, p), HX + .05, 2.3, -.8, 45);
  } else if (sh === 7) { // Ja, hallo? Was ist zwei plus zwei?
    wand('JOKER', '#7a35c8'); hb.visible = hebel.visible = false; tel.visible = true; const c = cap('JA, HALLO?').t0, ab = seg(t, c - .22, c - .03); hK.visible = true; at(K.root, HX + .1, 0, HZ, .06); K.arms[0].rotation.set(-.25, 0, -2.72); K.arms[1].rotation.set(-.6, 0, .3 + .15 * pan * mk); K.neck.rotation.set(0, 0, .08 + .03 * pan); fk = { ...fk, brow: .1, browY: .3, lx: -.4 };
    at(O.root, 1.1, 0, -1.0, -.06); hO.visible = ab > .4; O.arms[1].rotation.set(mix(-1.2, -.25, ab), 0, mix(-.2, 2.72, ab)); O.arms[0].rotation.set(-.6, 0, -.3); O.neck.rotation.set(0, 0, -.08 * ab); fo = { ...fo, brow: ab < .5 ? .6 : -.2, browY: .3, lx: ab < .5 ? -.7 : .5, ly: ab < .5 ? .6 : -.2, smile: 0 };
    if (ab < .5) { tel.position.x = .4 + .04 * Math.sin(t * 60); wellen.forEach((m, i) => { m.visible = true; const q = (s * 3 + i / 3) % 1; at(m, .4, PY + .3, .1, 0, 0, PI / 2 - .6); m.scale.setScalar(.6 + 1.3 * q); m.material.opacity = 1 - q; }); } else tel.position.x = .4; look(.02, 2.6, mix(8.5, 8.0, p), .02, 2.1, -.8, 46);
  } else if (sh === 8) { // Es ist vier!
    wand('JOKER', ROT); K.root.visible = false; hb.visible = hebel.visible = false; hO.visible = true; at(O.root, 1.15, 0, -.95, .05, 0, .03 * Math.sin(t * 28)); O.arms[1].rotation.set(-.25, 0, 2.72); O.arms[0].rotation.set(-.4, 0, -1.7 - .3 * Math.sin(t * 18)); O.neck.rotation.set(.05, 0, -.08 + .05 * pan); fo = { ...fo, open: Math.max(mo, .3), wide: .7, brow: 1, lx: 0 }; look(1.1, 2.6, mix(5.7, 5.1, p), 1.12, 2.12, -.5, 45); shake(t, a0, .14, .5);
  } else if (sh === 9) { // Falsch verbunden
    wand('JOKER', '#7a35c8'); O.root.visible = DK.visible = false; hb.visible = hebel.visible = false; const c = cap('FALSCH VERBUNDEN.'), q = seg(t, c.t1 - .35, c.t1 - .15, E.io); hK.visible = q < .5; K.arms[0].rotation.set(mix(-.25, -.9, q), 0, mix(-2.72, -.3, q)); K.arms[1].rotation.set(-.1, 0, .12); K.neck.rotation.set(.02, 0, .07 * (1 - q)); fk = { ...fk, brow: -.2, browY: .4, smile: -.2, lid: .25, lx: t < c.t0 ? -.4 : 0, blink: t > c.t0 - .2 && t < c.t0 - .08 ? 1 : 0 }; look(HX, 2.55, mix(5.9, 5.5, p), HX, 2.28, -.8, 45);
  } else if (sh === 10) { // Tag 3
    const c = cap('NA GUT!').t0, q = seg(t, c - .1, c + .1, E.back), nr = Math.min(3, 1 + Math.floor(s / .28)); wand('TAG ' + nr, nr < 3 ? ['#20306a', '#4a2a7a'][nr - 1] : '#3a2a5e'); hemi.intensity = 1.25; sun.intensity = 1.2; hemi.color.set(0xc8c8ff); pub = 'schlaf'; lang.visible = true; hb.visible = hebel.visible = false;
    at(K.root, HX, 0, HZ, .25); K.arms[0].rotation.set(-.3, 0, -.9); K.arms[1].rotation.set(-1.5 + .12 * Math.sin(t * 8), 0, .2); K.neck.rotation.set(-.03, .1, .04 * Math.sin(t * 3)); fk = { ...fk, brow: 1, smile: -1, lid: .3, lx: .7 }; zz.forEach((m, i) => { const r = (s * .7 + i / 3) % 1; m.visible = true; at(m, -2.0 + i * 1.9 + .2 * Math.sin(r * 6), 2.9 + r * .9, -2.6); m.material.opacity = 1 - r; m.scale.setScalar(1.1 + .9 * r); });
    at(O.root, 1.15, 0, -.98, -.1, .22 * (1 - q)); O.arms.forEach((m, i) => m.rotation.set(mix(-1.15, -.5, q), 0, (i ? 1 : -1) * mix(-.15, 2.1 + .1 * pan, q))); O.neck.rotation.set(mix(.32, -.02, q), -.1 * q, mix(.22, .05 * pan, q)); fo = { ...fo, lid: mix(.6, .15, q), brow: mix(-.7, .3, q), smile: -1, sweat: q > .5 ? .4 : 0, blink: 0 }; look(.02, 2.65, mix(8.3, 7.4, p), .03, 2.2, -.8, 46);
  } else if (sh === 11) { // Gewonnen
    wand('RICHTIG!', alarm ? GRUEN : '#17c26a'); pub = 'jubel'; O.root.visible = DK.visible = false; hb.visible = hebel.visible = false; const j = Math.abs(Math.sin(s * 8.5)); at(K.root, HX, .6 * j, HZ, .2 * Math.sin(s * 8.5)); K.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * (2.6 + .25 * Math.sin(s * 17)))); K.legs.forEach((l, i) => l.rotation.set(.3 * j, 0, (i ? 1 : -1) * .3 * j)); K.neck.rotation.set(-.1, 0, .1 * Math.sin(s * 8.5)); fk = { ...fk, open: Math.max(mk, .45), smile: 1, brow: -.4, browY: .9, wide: .3, blink: 0 };
    konf.forEach((b, i) => { const k = s + .1, r = rnd(i + 3); b.visible = true; at(b, HX + (rnd(i) - .5) * 5.6, 1.6 + 5.4 * k * (.7 + .5 * r) - 3 * k * k, -2 + 3 * rnd(i + 8), k * 5 * r, k * 9 * r, k * 6); }); look(HX, 2.4, mix(8.0, 7.2, p), HX, 2.6, -.8, 45); shake(t, a0, .12, .4);
  } else if (sh === 12) { // Zwei Koffer. Und noch zwei.
    wand('2 + 2 = 5', GRUEN); hb.visible = hebel.visible = false; const c1 = cap('ZWEI KOFFER.').t0, c2 = cap('UND NOCH ZWEI.').t0 + .1, q = [seg(t, c1 - .08, c1 + .12, E.in), seg(t, c2 - .08, c2 + .12, E.in)]; q.forEach((k, j) => { if (k > 0) for (const i of [0, 1]) los(kof[j * 2 + i], .12 + (j * 2 + i) * .56, PY + 1.0 * (1 - k), .08, .04 * (i - .5)); });
    at(O.root, 1.1, 0, -1.0); const h = Math.max(Math.exp(-Math.abs(t - c1 - .1) * 9), Math.exp(-Math.abs(t - c2 - .1) * 9)); O.arms.forEach((m, i) => m.rotation.set(-1.7 + .55 * h, 0, (i ? 1 : -1) * .1)); O.neck.rotation.set(.05, -.12, .04 * pan); fo = { ...fo, brow: .5, smile: .9, smirk: 1, lx: -.5, ly: .1 };
    at(K.root, HX + .15, 0, HZ, .35); K.arms.forEach((m, i) => m.rotation.set(-1.4 + .3 * Math.sin(t * 18 + i * 2), 0, (i ? -1 : 1) * .1)); K.body.position.y = .08 * Math.abs(Math.sin(t * 9)); K.neck.rotation.set(.05, .15, .04 * pan); fk = { ...fk, wide: 1, brow: -.4, browY: .7, smile: 1, open: .35, lx: .7, ly: .4, blink: 0 }; look(.2, 2.75, mix(8.6, 8.1, p), .2, 1.95, -.7, 46); shake(t, c1 + .12, .1, .25); shake(t, c2 + .12, .12, .25);
  } else if (sh === 13) { // Kubi zaehlt, da fehlt einer
    wand('2 + 2 = 5', GRUEN); O.root.visible = false; hb.visible = hebel.visible = false; const A = cap('EINS, ZWEI,'), B = cap('DREI, VIER.'), c = [A.t0, (A.t0 + A.t1) / 2, B.t0, (B.t0 + B.t1) / 2], f = cap('DA FEHLT').t0; let n = 0; c.forEach((x, i) => { if (t >= x - .03) n = i; }); const g = seg(t, f - .12, f + .08, E.back);
    for (let i = 0; i < 4; i++) { const b = clamp((t - c[i]) / .24); los(kof[i], .22 + i * .59, PY + .22 * Math.sin(PI * b), .08); } const lx = key(t, [[c[0], -.9], [c[1] - .05, -.8], [c[1] + .05, -.3], [c[2] - .05, -.3], [c[2] + .05, .3], [c[3] - .05, .3], [c[3] + .05, .9]]);
    at(K.root, 1.1 + .15 * lx * (1 - g), 0, -.98); K.arms[1].rotation.set(mix(-1.35, -.5, g), 0, mix(-.25 + .5 * lx, 1.9, g)); K.arms[0].rotation.set(mix(-.3, -.5, g), 0, mix(-.3, -1.9, g)); K.neck.rotation.set(mix(.2, -.02, g), .2 * lx * (1 - g), .06 * pan * g); fk = { ...fk, lx: lx * (1 - g), ly: .8 * (1 - g), brow: mix(-.1, .9, g), browY: .3, wide: .6 * g, smile: mix(.6, -.9, g), blink: 0 }; look(1.1, 2.75, mix(6.7, 6.0, p), 1.1, 2.0, -.5, 45); shake(t, f, .08, .3);
  } else if (sh === 14) { // Nein. Zwei plus zwei ist fuenf.
    wand('2 + 2 = 5', GRUEN); K.root.visible = false; for (let i = 0; i < 2; i++) weg(kof[i]); at(O.root, 1.15, 0, -.92); O.arms[0].rotation.set(-1.15, 0, .75); O.arms[1].rotation.set(-.25, 0, 2.5 + .1 * Math.sin(t * 8)); O.neck.rotation.set(.03, -.08, -.07 + .02 * pan); fo = { ...fo, brow: .5, lid: .35, smile: 1, smirk: 1, lx: -.4 }; look(1.1, 2.55, mix(5.9, 4.9, p), 1.12, 2.12, -.5, 45);
  } else if (sh === 15 || sh === 16) { // Das sind nur vier! / Falsch! Und tschuess!
    const c = sh === 16 ? cap('UND TSCHÜSS!') : null; wand(sh === 16 ? 'FALSCH!' : '2 + 2 = 5', sh === 16 ? (alarm ? ROT : '#8f1028') : GRUEN); for (let i = 0; i < 4; i++) inHand(kof[i], K, i % 2, i < 2 ? -.29 : .29, -1.12, i < 2 ? -.1 : .14);
    if (sh === 15) { O.root.visible = DK.visible = false; hb.visible = hebel.visible = false; K.arms.forEach((m, i) => m.rotation.set(-.15, 0, (i ? 1 : -1) * (.8 + .3 * Math.abs(Math.sin(t * 8))))); K.body.position.y = .1 * Math.abs(Math.sin(t * 8)); K.neck.rotation.set(-.04, 0, .1 * pan); fk = { ...fk, wide: .7, brow: 1, open: Math.max(mk, .1) }; look(HX, 2.6, mix(8.0, 7.3, p), HX, 1.95, -.8, 45); shake(t, a0, .1, .3); }
    else { const f = c.t0 + .28, o = seg(t, f - .02, f + .1, E.in), g = Math.max(0, t - f - .42), y = -11 * g * g; klappe(o); pub = 'schreck'; const e = seg(s, 0, .16, E.back), z = seg(t, c.t0 + .02, f, E.in); at(O.root, 1.25, 0, -.98, -.12); O.arms[0].rotation.set(-.5, 0, mix(-.4, -1.55, e) * (1 - z) - .3 * z); O.arms[1].rotation.set(mix(-1.5, -1.0, z), 0, .25); hebel.rotation.z = mix(-.35, .75, z); hebel.rotation.x = .5 * z; O.neck.rotation.set(.05, -.15, .05 * pan); fo = { ...fo, brow: .8, smile: 1, smirk: 1, lx: -.7, ly: g > 0 ? .7 : 0 };
      K.root.visible = y > -6.5; K.root.position.y = y; const u = seg(g, 0, .18); K.arms.forEach((m, i) => m.rotation.set(-.2, 0, (i ? 1 : -1) * mix(.5, 2.95, u))); K.root.scale.set(1 - .1 * u, 1 + .12 * u, 1 - .1 * u); K.legs.forEach((l, i) => l.rotation.x = o * .7 * Math.sin(t * 30 + i * PI)); K.neck.rotation.set(o * (g > 0 ? -.15 : .3), .15 * (1 - o), 0); fk = { ...fk, ...(o > 0 ? { ...schreck, open: g > 0 ? 1 : .15, ly: g > 0 ? -.4 : 1, smile: -.8 } : { brow: 1, smile: -1, lx: .8 }) }; for (let i = 0; i < 4; i++) kof[i].visible = K.root.visible;
      hemi.color.set(alarm ? 0xff9a9a : 0xffffff); look(-.05, 3.3, mix(8.2, 7.5, p), -.03, 1.85, -.8, 47); shake(t, a0, .1, .3); shake(t, f + .05, .14, .35); }
  } else { // Der fuenfte gehoert mir
    wand('2 + 2 = 5', GRUEN); K.root.visible = false; klappe(1); hb.visible = hebel.visible = false; const e = seg(s, .02, .32, E.back); at(O.root, 1.1, .18, -.95, -.05); O.arms.forEach((m, i) => m.rotation.set(-1.15, 0, (i ? -1 : 1) * .38)); los(kof[4], 1.1, mix(PY - .5, PY + .02, e) + .02 * Math.sin(t * 5), .02, .06 * Math.sin(t * 4)); kof[4].scale.setScalar(1.12); spot.position.set(1.1, 1.9, .8); spot.intensity = 2.2 * e; const w = cap('GEHÖRT MIR.').t1 - .1; O.neck.rotation.set(.04, 0, t > w ? -.1 : .03 * pan); fo = { ...fo, brow: .4, smile: 1.1, smirk: 1, ly: s < .7 ? .5 : 0, open: mo * .8, blink: 0, lid: t > w ? .55 : .15 };
    konf.forEach((b, i) => { if (i % 2) return; const k = s, r = rnd(i + 3); b.visible = true; at(b, 1.1 + (rnd(i) - .5) * 5, 5.4 - 1.5 * k * (.6 + .6 * r) - 1.4 * rnd(i + 5), -2 + 1.6 * rnd(i + 8), k * 3 * r, k * 4 * r, k * 3); }); look(1.05, 2.6, mix(6.4, 5.2, E.io(p)), 1.1, 2.0, -.5, 45);
  }
  if (sh !== 17) kof[4].scale.setScalar(1); if (sh !== 3) apf.forEach(a => a.scale.setScalar(1)); if (!hebel.visible) hebel.rotation.x = 0;
  LW.position.x = [0, .2, -.12, 1.1, .42, 1.0, HX, 0, 1.1, HX, 0, HX, .2, 1.1, 1.1, HX, 0, 1.1][sh]; // Leinwand immer mittig im Bild
  publikum(t, pub); if (K.root.visible) K.face(fk); if (O.root.visible) O.face(fo);
}
start(pose);
