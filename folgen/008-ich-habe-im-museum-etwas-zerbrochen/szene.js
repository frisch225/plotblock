// Folge 8: Museum. Alle stehen an der Rueckwand (z=-4): Tuer x=-5.6, Denker x=-2.7, Hauptsockel x=0, Redner x=2.6, Dame x=5.2.
// Marmor: marmor(figur, koerper, kopf) mischt alle Farben Richtung Stein, stein() malt ein totes Statuengesicht.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plan = (w, h, tex, basic) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : M(0xffffff, { map: tex }));
const GOLD = 0xf2b632, gM = M(GOLD, { emissive: 0x4a2c00 }), PH = .95;

// ---------- Saal ----------
const saal = grp(); scene.add(saal);
const bT = canvasTex(512, 512, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f3dfc0' : '#a8604a'; g.fillRect(i * 256, j * 256, 256, 256); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 5; g.beginPath(); g.moveTo(i * 256 + 30, j * 256 + 60 * (i + 1)); g.lineTo(i * 256 + 220, j * 256 + 200); g.stroke(); } });
bT.wrapS = bT.wrapT = THREE.RepeatWrapping; bT.repeat.set(10, 7); const boden = at(plan(20, 14, bT), 0, 0, 3, 0, -PI / 2); boden.receiveShadow = true; saal.add(boden);
saal.add(box(20, 9, .3, 0xb8434e, 0, 4.5, -4.15, 0), box(20, 1.35, .2, 0x7a2b41, 0, .67, -3.98, .02), box(20, .14, .3, 0xf3dfc0, 0, 1.4, -3.95, .03), box(20, .26, .3, 0xf3dfc0, 0, .13, -3.92, .03), box(20, .4, .5, 0xf3dfc0, 0, 6.3, -3.9, .06));
for (let i = 0; i < 26; i++) { const s = box(.34, 4.8, .02, 0xc4505a, -9.6 + i * .77, 3.85, -3.99, 0); s.castShadow = false; saal.add(s); }
const gemaelde = (w, h, x, y, draw) => { const g = grp(box(w + .34, h + .34, .16, gM, 0, 0, 0, .05), box(w + .12, h + .12, .2, 0x9a6233, 0, 0, 0, .03), at(plan(w, h, canvasTex(512, Math.round(512 * h / w), draw)), 0, 0, .11)); at(g, x, y, -3.86); saal.add(g); return g; };
const fl = (g, c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
saal.add(at(makeSign(1.75, 1.15, ['NICHT', 'BERÜHREN!']), -1.25, 4.25, -3.8, 0, 0, .04));
gemaelde(1.5, 1.2, 1.35, 4.5, (g, w, h) => { fl(g, '#20406b', 0, 0, w, h); for (let i = 0; i < 16; i++) fl(g, '#ffe6a0', rnd(i) * w, rnd(i + 9) * h * .6, 14, 14, 3); fl(g, '#ffd23f', 350, 50, 90, 90, 18); fl(g, '#12283f', 0, 300, w, 130); for (let i = 0; i < 6; i++) fl(g, '#1a3556', i * 90, 220 + rnd(i) * 70, 70, 200, 4); });
gemaelde(1.4, 1.8, 3.95, 4.1, (g, w, h) => { fl(g, '#e8efe0', 0, 0, w, h); fl(g, '#e04f3f', 60, 80, 220, 260); fl(g, '#2a4fa0', 300, 200, 160, 340); fl(g, '#f2b632', 120, 400, 240, 160); fl(g, '#1b1230', 60, 366, 400, 18, 0); fl(g, '#1b1230', 286, 60, 16, 560, 0); });
gemaelde(1.5, 1.3, -3.95, 4.4, (g, w, h) => { fl(g, '#c9e6ea', 0, 0, w, h); fl(g, '#d9a066', 0, 300, w, 160); fl(g, '#e04f3f', 120, 200, 110, 110, 24); fl(g, '#f2b632', 240, 215, 100, 95, 24); fl(g, '#6cb04e', 330, 170, 80, 140, 20); });
// Tuer und Lichtschalter
const tuer = grp(box(1.9, 3.7, .16, 0xf3dfc0, 0, 1.85, 0, .04), box(1.56, 3.45, .2, 0x2b2140, 0, 1.72, 0, .02)); at(tuer, -5.75, 0, -3.9); saal.add(tuer);
const fluegel = grp(box(1.5, 3.4, .12, 0x6b3f2a, .75, 1.72, 0, .03), box(1.1, 1.2, .06, 0x8a5636, .75, 2.45, .06, .03), box(1.1, 1.2, .06, 0x8a5636, .75, .95, .06, .03), box(.14, .14, .2, gM, 1.36, 1.65, .12, .04)); at(fluegel, -6.5, 0, -3.76); scene.add(fluegel);
const schalter = grp(box(.4, .56, .08, 0xfff7e2, 0, 0, 0, .05)), hebel = box(.16, .26, .14, 0xd81f2a, 0, 0, .06, .04); schalter.add(hebel); at(schalter, -4.45, 2.05, -3.84); saal.add(schalter);

// ---------- Sockel, Schilder ----------
const sockel = (x, z, w = 1.5) => { const g = grp(box(w + .24, .18, w + .1, 0xe9d9bd, 0, .09, 0, .04), box(w, PH - .3, w - .14, 0xf6ead3, 0, PH / 2, 0, .04), box(w + .2, .16, w + .06, 0xe9d9bd, 0, PH - .08, 0, .04)); at(g, x, 0, z); scene.add(g); return g; };
const PZ = -1.7, P0 = sockel(0, PZ), P1 = sockel(2.6, PZ), P2 = sockel(-2.7, PZ), P3 = sockel(5.2, PZ);
const tafel = (w, h, txt, bg, fg, px) => { const t = canvasTex(1024, Math.round(1024 * h / w), (g, a, b) => { g.fillStyle = bg; g.fillRect(0, 0, a, b); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(18, 18, a - 36, b - 36); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = px + 'px Lil'; g.fillText(txt, a / 2, b * .54, a - 90); }); return grp(box(w + .06, h + .06, .05, gM, 0, 0, 0, .02), at(plan(w, h, t), 0, 0, .03)); };
const preis = at(tafel(1.24, .36, '3.000.000 €', '#3b2338', '#ffd23f', 190), 0, PH / 2, .72); P0.add(preis);
const neu = tafel(1.5, .46, 'DER STURKOPF', '#fff7e2', '#d81f2a', 178); scene.add(neu);
const verbot = grp(cyl(.24, .3, .1, 0x3b3357, 0, .05, 0), cyl(.05, .05, 1.2, 0x3b3357, 0, .6, 0), at(makeSign(1.25, .72, ['NICHT', 'BERÜHREN!']), 0, 1.45, .03)); scene.add(verbot);
const seil = grp(); { const pf = x => grp(cyl(.17, .2, .08, gM, x, .04, 0), cyl(.05, .05, .95, gM, x, .5, 0), cyl(.1, .1, .12, gM, x, 1.0, 0)); seil.add(pf(-1.2), pf(1.2)); const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.2, .92, 0), V(-.6, .66, 0), V(0, .57, 0), V(.6, .66, 0), V(1.2, .92, 0)]), 30, .06, 10), M(0xd81f2a)); r.castShadow = true; seil.add(r); } scene.add(seil);
const vase = grp(cyl(.42, .3, .2, 0x2a5fa8, 0, .1, 0), cyl(.72, .42, .8, 0x3f7fd0, 0, .6, 0), cyl(.5, .72, .5, 0x3f7fd0, 0, 1.25, 0), cyl(.62, .5, .2, 0x2a5fa8, 0, 1.6, 0), cyl(.735, .735, .14, 0xf3dfc0, 0, 1.0, 0)); scene.add(vase);

// ---------- Marmor ----------
const weiss = c => { const l = c.r * .3 + c.g * .59 + c.b * .11; return new THREE.Color(0x9fa8bd).lerp(new THREE.Color(0xe9ecf3), Math.min(1, .25 + l * 1.3)); };
const merke = o => o.traverse(m => { if (m.isMesh && !m.material.map && !m.userData.c) { m.userData.c = m.material.color.clone(); m.userData.w = weiss(m.material.color); } });
const faerbe = (o, k) => o.traverse(m => { if (m.isMesh && m.userData.c) m.material.color.lerpColors(m.userData.c, m.userData.w, k); });
const marmor = (c, k, kk = k) => { faerbe(c.root, k); faerbe(c.neck, kk); c.mk = kk; };
const gesicht = c => c.neck.children.find(m => m.isMesh && m.material.map).material.map;
const grau = c => { const t = gesicht(c), g = t.g; g.save(); g.globalCompositeOperation = 'copy'; g.filter = `grayscale(${c.mk}) brightness(${1 + .12 * c.mk})`; g.drawImage(g.canvas, 0, 0); g.restore(); t.needsUpdate = true; };
const stein = c => { const t = gesicht(c), g = t.g; g.clearRect(0, 0, 512, 512); for (const s of [-1, 1]) { const x = 256 + s * 104; g.fillStyle = '#8f98ad'; g.beginPath(); g.roundRect(x - 56, 150, 112, 118, 26); g.fill(); g.fillStyle = '#dfe3ec'; g.beginPath(); g.roundRect(x - 50, 160, 100, 104, 22); g.fill(); g.fillStyle = '#aab2c4'; g.beginPath(); g.roundRect(x - 58, 104, 116, 24, 10); g.fill(); } g.strokeStyle = '#8f98ad'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(200, 376); g.lineTo(312, 376); g.stroke(); t.needsUpdate = true; };

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true);
O.root.traverse(m => { if (m.isMesh && !m.material.map) { const h = m.material.color.getHex(); if (h === 0x7b4be0) m.material.color.set(0x2f5597); if (h === 0x5a32b4) m.material.color.set(0x1f3a6b); if (h === 0x2b3558) m.material.color.set(0x24304f); if (h === 0xff7a2f) m.material.color.set(0x3a2a2a); } });
O.neck.add(box(1.34, .34, 1.22, 0x23406f, 0, 1.36, -.02, .1), box(1.36, .1, 1.24, 0x16294a, 0, 1.2, -.02, .03), box(1.2, .08, .46, 0x16294a, 0, 1.18, .74, .03), box(.26, .24, .06, gM.clone(), 0, 1.38, .6, .03));
O.tor.add(box(.2, .2, .06, gM.clone(), .3, .62, .3, .03)); O.tor.children.slice(4, 8).forEach(m => { if (!m.isGroup && m.position.z > .27 && m.position.x !== .3) m.visible = false; });
const HAAR = 0x18b7a6;
const figur = () => { const c = makeKubi(false); c.neck.traverse(m => { if (m.isMesh && !m.material.map && m.material.color.getHex() === HAAR && m.position.y > 1.2) m.visible = false; }); scene.add(c.root); return c; };
const S1 = figur(), S2 = figur(), S3 = figur(), S0 = figur(), S9 = figur();
const kranz = (c) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; c.neck.add(at(box(.34, .2, .1, 0xffffff, 0, 0, 0, .04), Math.sin(a) * .7, 1.16, Math.cos(a) * .62, a, 0, .45 * (i % 2 ? 1 : -1))); } };
kranz(S1); S1.tor.add(at(box(.34, 1.1, .64, 0xffffff, 0, 0, 0, .1), -.05, .38, 0, 0, 0, .75), box(1.02, .5, .64, 0xffffff, 0, -.1, 0, .1));                                       // Redner mit Kranz und Toga
S2.neck.add(box(1.3, .22, 1.18, 0xffffff, 0, 1.26, 0, .1), box(.9, .3, .2, 0xffffff, 0, .06, .5, .08));                                                                          // Denker mit Bart
S3.neck.add(box(.62, .5, .6, 0xffffff, 0, 1.42, -.15, .16), box(.2, .8, .5, 0xffffff, -.66, .5, -.25, .08), box(.2, .8, .5, 0xffffff, .66, .5, -.25, .08)); S3.tor.add(box(1.06, .62, .72, 0xffffff, 0, -.18, 0, .12));   // Dame mit Dutt
const held = c => { c.neck.add(...[-.45, -.15, .15, .45].map((x, i) => box(.2, .34 + (i % 3 ? .12 : 0), .2, 0xffffff, x, 1.4, .3, .04)), box(1.3, .16, 1.18, 0xffffff, 0, 1.24, 0, .05)); }; held(S0); held(S9);               // teure Statue mit Krone
const block = box(1.0, .72, .8, 0xe3e7ef, 0, PH + .36, PZ - .2, .05); block.position.x = -2.7; scene.add(block);
[K, O, S1, S2, S3, S0, S9].forEach(c => { merke(c.root); c.mk = 0; }); [S1, S2, S3, S0, S9].forEach(c => { marmor(c, 1); stein(c); });
const kopf = S9.neck, arm = S9.arms[1]; scene.add(kopf, arm); S9.root.visible = false;
const mM = M(0xd9dee9), brocken = [...Array(16)].map((_, i) => { const b = box(.2 + rnd(i) * .32, .16 + rnd(i + 4) * .26, .2 + rnd(i + 8) * .3, mM, 0, 0, 0, .04); scene.add(b); return b; });
const wedel = grp(cyl(.045, .045, 1.0, 0x9a6233, 0, -.1, 0)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .1 + .16 * rnd(i); wedel.add(at(box(.22, .26, .22, [0xff5fa2, 0xffd23f, 0xff8ac0][i % 3], 0, 0, 0, .08), Math.cos(a) * r, .42 + rnd(i + 5) * .5, Math.sin(a) * r, a, .3, .3)); } scene.add(wedel);
const pizza = grp(at(cyl(.36, .36, .07, 0xe8a94a, 0, 0, 0, 3), 0, 0, 0), at(cyl(.29, .29, .05, 0xffdf6b, 0, .04, 0, 3), 0, .04, 0), cyl(.07, .07, .04, 0xd8342a, .06, .09, .05), cyl(.07, .07, .04, 0xd8342a, -.08, .09, -.05)); scene.add(pizza);
const tasse = grp(cyl(.16, .14, .34, 0xff5f4a, 0, 0, 0), at(new THREE.Mesh(new THREE.TorusGeometry(.1, .035, 8, 18), M(0xff5f4a)), .18, 0, 0)); scene.add(tasse);
const rT = canvasTex(768, 1100, (g, w, h) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1230'; g.textAlign = 'center'; g.font = '140px Lil'; g.fillText('RECHNUNG', w / 2, 190, 660); g.font = '104px Lil'; g.fillText('1 STATUE', w / 2, 390); for (let i = 0; i < 3; i++) { g.fillStyle = '#c9c4d6'; g.fillRect(80, 480 + i * 80, 380 + 90 * rnd(i), 28); g.fillRect(610, 480 + i * 80, 80, 28); } g.fillStyle = '#d81f2a'; g.fillRect(60, 740, w - 120, 16); g.font = '150px Lil'; g.fillText('3.000.000 €', w / 2, 910, 660); g.fillRect(60, 980, w - 120, 16); });
const rechnung = grp(at(plan(1.3, 1.86, rT), 0, -.93, 0), box(1.36, .1, .1, 0x9a6233, 0, 0, 0, .03)); rechnung.children[0].material.side = THREE.DoubleSide; scene.add(rechnung);
const schT = canvasTex(512, 768, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1b0a20'; g.beginPath(); g.roundRect(96, 130, 320, 280, 40); g.fill(); g.fillRect(80, 70, 350, 100); g.fillRect(60, 150, 390, 26); g.beginPath(); g.roundRect(130, 390, 250, 330, 30); g.fill(); g.beginPath(); g.roundRect(40, 420, 440, 90, 30); g.fill(); });
const schatten = plan(3.4, 5.1, schT, true); schatten.castShadow = false; schatten.material.depthWrite = false; scene.add(schatten);
const mond = grp(); for (let i = 0; i < 3; i++) mond.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 12), new THREE.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: .10, depthWrite: false })), -2.6 + i * 2.6, 3.6, -3.2, 0, 0, -.42)); scene.add(mond);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xc09a90, 1.6), sun = new THREE.DirectionalLight(0xfff0d0, 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
{ const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = .5; c.far = 40; c.updateProjectionMatrix(); }
const licht = (n, x = 0) => { hemi.color.set(0xffffff).lerp(new THREE.Color(0x6f8fe8), n); hemi.groundColor.set(0xc09a90).lerp(new THREE.Color(0x2a2a66), n); hemi.intensity = mix(1.6, 1.05, n); sun.color.set(0xfff0d0).lerp(new THREE.Color(0xa9c8ff), n); sun.intensity = mix(1.8, 1.5, n); sun.position.set(x + mix(-3.5, 4.5, n), 9, 6.5); sun.target.position.set(x, 1, -1); scene.background = new THREE.Color(0x5e1f33).lerp(new THREE.Color(0x10122e), n); mond.visible = n > .5; };

const lose = [tuer, S1.root, S2.root, S3.root, S0.root, block, kopf, arm, ...brocken, wedel, pizza, tasse, rechnung, schatten, neu, vase, seil, verbot];
const SH = TL.S; TL.nies = TL.caps.find(c => c.text === 'HATSCHI!').t0; TL.danke = TL.caps.find(c => c.text === 'DANKE!').t0;
// Posen
const pose0 = (c, up = 1) => { c.arms[1].rotation.set(0, 0, mix(.1, 2.55, up)); c.arms[0].rotation.set(mix(0, .5, up), 0, mix(-.1, -.95, up)); c.legs[0].rotation.x = -.22 * up; c.legs[1].rotation.x = .12 * up; c.neck.rotation.set(-.1 * up, .1 * up, 0); };
const redner = c => { at(c.root, 2.6, PH, PZ); c.arms[0].rotation.set(-1.5, 0, .1); c.arms[1].rotation.set(-.4, 0, .3); c.neck.rotation.set(0, -.2, 0); };
const denker = c => { at(c.root, -2.7, PH + .2, PZ + .15); c.legs.forEach((l, i) => l.rotation.set(-1.45, 0, 0)); c.body.position.y = 0; c.arms[1].rotation.set(-2.05, 0, -.45); c.arms[0].rotation.set(-.7, 0, .1); c.body.rotation.x = .06; c.neck.rotation.set(.16, .05, .08); };
const dame = c => { at(c.root, 5.2, PH, PZ); c.arms[0].rotation.set(0, 0, -2.7); c.arms[1].rotation.set(0, 0, 2.7); c.neck.rotation.set(-.1, -.1, .1); };
const welt = (g, x, y, z) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)); };
const wurf = (b, i, k, x, z, s = 1) => { const a = rnd(i + 2) * 2 * PI, r = (.35 + rnd(i + 11) * 1.25) * s, h = Math.abs(Math.sin(Math.min(1, k) * PI)) * (.5 + rnd(i + 6)) * s; b.visible = true; b.position.set(x + Math.cos(a) * r * E.out(k), .1 + h, z + Math.sin(a) * r * .7 * E.out(k)); b.rotation.set(k * 5 * rnd(i), a + k * 3, k * 4 * rnd(i + 1)); };

function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const a0 = SH[sh], a1 = SH[sh + 1], s = t - a0, d = a1 - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), ms = mund('s', T);
  lose.forEach(o => o.visible = false); dust.visible = false; [K, O, S0, S1, S2, S3].forEach(reset); S1.root.visible = S2.root.visible = S3.root.visible = block.visible = tuer.visible = true; S0.root.visible = false;
  scene.add(K.root, O.root); redner(S1); denker(S2); dame(S3); let leb1 = null, leb2 = null, leb3 = null; hebel.rotation.x = .3; fluegel.rotation.y = 0; preis.visible = true; kopf.scale.setScalar(1); neu.scale.setScalar(1); O.root.visible = false;
  at(verbot, -1.45, 0, -.55, .15); let mK = 1, mKopf = 1, mO = 0;
  let fk = { smile: -.4, open: mk, brow: .6, blink: blinkAt(t, TL.S.map(x => x + .9)) }, fo = { smile: -.2, open: mo, lid: .38, brow: .05, blink: blinkAt(t, TL.S.map(x => x + 1.1)) };
  licht(0);

  if (sh === 0) { // Die Statue kippt schon
    const c = .62, f = seg(s, -.35, c, E.in), kr = s - c; mK = mKopf = 0; seil.visible = false; preis.visible = true;
    if (kr < 0) { S0.root.visible = true; at(S0.root, mix(.1, 1.25, f), PH * (1 - f * f * .9), PZ + mix(.2, 1.5, f), 0, .1, -mix(.25, 1.65, f)); pose0(S0); S0.neck.rotation.y = .2; }
    else { brocken.forEach((b, i) => wurf(b, i, clamp(kr / .55), 1.0, .1)); kopf.visible = true; const r = seg(kr, 0, .9, E.out); at(kopf, mix(1.1, .72, r), .06 + .9 * Math.abs(Math.cos(r * 4.7)) * (1 - r), mix(-.2, 1.5, r), mix(-3, -.35, r), 0, mix(3.5, .12, r)); kopf.scale.setScalar(.82); arm.visible = true; at(arm, mix(1, 1.45, r), .45, mix(0, .7, r), .6, 1.5, 1.2); puff(kr, 1.0, .1, .1, 1.7, .9, 0xf1f3f8); }
    const e = seg(s, c + .1, c + .35, E.back); at(K.root, -.72, 0, .25, mix(.55, .12, e)); K.body.rotation.z = -.16 * (1 - e); K.arms[0].rotation.set(mix(-1.7, -.4, e), 0, mix(.2, -2.65, e)); K.arms[1].rotation.set(mix(-1.9, -.4, e), 0, mix(.6, 2.65, e)); K.neck.rotation.set(-.06, 0, .06 * Math.sin(t * 24)); K.legs[0].rotation.x = -.4 * (1 - e); K.body.position.y = .22 * Math.sin(PI * seg(s, c, c + .25));
    if (e >= 1) K.arms.forEach((a, i) => a.rotation.z += .1 * Math.sin(t * 26 + i));
    fk = { ...fk, open: Math.max(mk, .35), wide: 1, brow: -.9, browY: 1, lx: mix(.9, .1, e), ly: s > 1.6 ? .5 : 0, sweat: .3 + .5 * p, blink: 0 }; look(-.1, 2.7, mix(8.4, 7.3, p), .1, 1.75, -.4, 46); shake(t, c, .3, .5);
  } else if (sh === 1) { // Schatten kommt, Kubi wirft die Reste in die Vase
    mK = mKopf = 0; const w = d - .75, los = seg(s, w, w + .34, E.lin); vase.visible = true; at(vase, 1.45, 0, -.35); schatten.visible = true; at(schatten, mix(-1.9, -.55, p), mix(2.5, 3.3, p), -3.62); schatten.scale.setScalar(mix(.7, 1.15, p)); schatten.position.y += .06 * Math.abs(Math.sin(t * 7)); schatten.material.opacity = .62; verbot.visible = false;
    brocken.forEach((b, i) => { if (i > 7) { wurf(b, i, 1, .3, .6, 1.1); } });
    const lx = s < w ? .42 * Math.sin(s * 6.2) : 0; at(K.root, -.55 + lx, 0, .5, .5 * Math.sin(s * 6.2 + 1.2) * (1 - los)); if (s < w) walk(K, t * 17, .8); const hoch = seg(s, w - .12, w + .12, E.back); K.arms[0].rotation.set(mix(-1.25, -2.5, hoch), 0, mix(.35, .5, hoch)); K.arms[1].rotation.set(mix(-1.25, -2.5, hoch), 0, mix(-.35, .3, hoch));
    kopf.visible = arm.visible = los < 1; const h = welt(K.tor, 0, .45, .85); at(kopf, mix(h.x, 1.45, los), mix(h.y - .35, 1.4, los) + 1.6 * Math.sin(PI * los), mix(h.z, -.35, los), .3 + los * 5, .2, .2 + los * 4); kopf.scale.setScalar(.62); at(arm, mix(h.x + .3, 1.45, los), mix(h.y + .1, 1.3, los) + 1.9 * Math.sin(PI * los), mix(h.z, -.35, los), 0, 1, 1.4 + los * 5);
    if (los >= 1) { vase.rotation.z = .12 * Math.sin((s - w - .34) * 30) * Math.exp(-(s - w - .34) * 6); puff(s - w - .34, 1.45, 1.7, -.35, .7, .5, 0xf1f3f8); }
    fk = { ...fk, open: Math.max(mk, .12), wide: .9, brow: -.9, browY: .8, lx: s < w ? .9 * Math.sin(s * 6.2 + 1.8) : .9, sweat: .8, blink: 0 }; look(.1, 2.8, mix(8.0, 7.5, p), .22, 1.75, -.4, 46);
  } else if (sh === 2) { // Hopp auf den Sockel, Staub drueber
    const h = seg(s, .05, .42, E.lin), pu = .8, po = seg(s, .62, .85, E.back); mK = mKopf = seg(s, pu, pu + .12); vase.visible = true; at(vase, 1.75, 0, -.6); at(K.root, mix(-.7, 0, h), mix(0, PH, h) + 1.1 * Math.sin(PI * h), mix(.4, PZ, h), 0); if (h < 1) K.legs.forEach((l, i) => l.rotation.x = i ? .7 : -.9); pose0(K, po); if (h < 1) K.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.2); if (h >= 1 && po <= 0) K.body.position.y = -.08 * Math.sin(PI * seg(s, .42, .62));
    puff(s - pu, 0, PH + .7, PZ + .5, 1.9, .75, 0xf4f6fb); const fest = s > d - .35; fk = { ...fk, open: fest ? 0 : mk, wide: fest ? .4 : .1, smile: 1, smirk: fest ? 0 : 1, brow: .4, browY: .5, blink: 0 }; look(.1, 2.6, mix(8.6, 7.9, p), .12, 2.35, -1, 46); shake(t, a0 + .42, .1, .25);
  } else if (sh === 3) { // Der Waerter prueft
    seil.visible = O.root.visible = wedel.visible = true; at(seil, 0, 0, -.35); at(K.root, 0, PH, PZ); pose0(K); const g = seg(s, 0, .5); verbot.visible = false; at(O.root, mix(-2.7, -1.5, g), 0, .4, mix(1.4, .7, g)); if (g < 1) walk(O, t * 11, .8); O.neck.rotation.set(-.24 * g, .15, .1 * Math.sin(s * 2.4) * g); O.arms[0].rotation.set(-1.9 * seg(s, .6, .9), 0, .55 * seg(s, .6, .9)); O.arms[1].rotation.set(-.5, 0, .15); { const h = welt(O.arms[1], 0, -.55, .15); at(wedel, h.x, h.y + .15, h.z, 0, .5, -.35); }
    fk = { open: 0, smile: 1, wide: .5, brow: -.3, browY: .5, lx: s > .7 ? -.9 : 0, ly: s > .7 ? .5 : 0, sweat: .2 + .6 * p, blink: 0 }; fo = { ...fo, lid: .3, brow: .5, browY: .2, lx: .6, ly: -.5 }; look(-.62, 2.8, mix(9.2, 8.7, p), -.55, 2.15, -.6, 46);
  } else if (sh === 4) { // Wedel in der Nase
    const n = TL.nies - a0, wi = s < n - .3; at(K.root, 0, PH, PZ); pose0(K); wedel.visible = true; verbot.visible = false; const ein = seg(s, n - .45, n - .05), nie = seg(s, n, n + .08), aus = seg(s, n + .3, n + .5); at(wedel, mix(-1.6, -.5, seg(s, 0, .18)) - 1.6 * seg(s, n - .3, n - .1) + .2 * Math.sin(t * 19), PH + 1.28 + .16 * Math.sin(t * 13), PZ + 1.05, 0, .2, -1.05 + .3 * Math.sin(t * 19));
    K.neck.rotation.set(-.1 - .28 * ein * (1 - nie) + .42 * nie * (1 - aus), .1 * (1 - ein), wi ? .03 * Math.sin(t * 40) : 0); K.body.rotation.x = .18 * nie * (1 - aus); mKopf = 1 - nie * .92; puff(s - n, 0, PH + 1.7, PZ + .9, 1.9, .6, 0xf4f6fb);
    fk = { open: nie && !aus ? Math.max(.75, mk) : mix(.0, .55, ein) * (1 - nie), smile: wi ? .5 * Math.sin(t * 22) : -.4, smirk: wi ? 1 : 0, wide: wi ? .5 : 0, brow: ein ? -1 : -.4 + .5 * Math.sin(t * 15), browY: .4 + .5 * ein, lx: wi ? -.5 : 0, ly: wi ? .7 : 0, blink: ein > .4 && s < n + .3 ? 1 : 0, sweat: wi ? .7 : 0 }; look(.05, PH + 1.95, mix(4.6, 4.1, p), .1, PH + 1.55, PZ, 46); shake(t, a0 + n, .22, .35);
  } else if (sh === 5) { // Gesundheit
    O.root.visible = wedel.visible = true; mO = .9; at(O.root, -1.1, 0, .5, .35); breathe(O, t); O.arms[1].rotation.set(-1.2, 0, .2); { const h = welt(O.arms[1], 0, -.55, .15); at(wedel, h.x, h.y + .2, h.z + .1, 0, .3, -.2 + .1 * Math.sin(t * 3)); } O.neck.rotation.set(-.12, .1, 0); verbot.visible = false; at(K.root, 0, PH, PZ); pose0(K); mKopf = .08;
    fo = { ...fo, lid: .42, lx: .5, ly: -.4, blink: s < .22 ? 1 : 0 }; fk = { open: 0, smile: 1, wide: .8, brow: -.8, browY: .8, lx: -.7, ly: .5, sweat: .7 }; puff(s, -1, 1.6, 1.2, .8, .5, 0xf4f6fb); look(-1.0, 2.5, mix(5.7, 5.4, p), -.92, 1.95, .5, 46);
  } else if (sh === 6) { // Danke!
    seil.visible = O.root.visible = wedel.visible = true; at(seil, 0, 0, -.35); verbot.visible = false; mO = .6; mKopf = .08; const z = TL.danke - a0 + .62, w = seg(s, 0, .15, E.back) * (1 - seg(s, z, z + .08)), er = s >= z; at(K.root, 0, PH, PZ); pose0(K, 1); K.arms[1].rotation.set(-.3 * w, 0, mix(2.55, 1.9 + .35 * Math.sin(t * 16), w)); K.neck.rotation.set(-.1 + .3 * w, -.25 * w, .1 * w);
    at(O.root, -1.5, 0, .4, mix(.7, -.9, seg(s, z + .35, z + .6))); O.neck.rotation.set(-.24, .15, 0); O.arms[1].rotation.set(-.5, 0, .15); { const h = welt(O.arms[1], 0, -.55, .15); at(wedel, h.x, h.y + .15, h.z, 0, .5, -.35); }
    fk = er ? { open: 0, smile: 1, wide: 1, brow: -.9, browY: 1, lx: 0, sweat: .8 } : { open: mk, smile: 1, brow: -.2, browY: .5, lx: -.7, ly: .5, wide: 0 }; fo = { ...fo, lid: .45, lx: er ? .6 : .6, ly: -.5, smile: er ? .5 : -.2, smirk: er ? 1 : 0 }; look(-.62, 2.8, mix(8.8, 8.4, p), -.55, 2.15, -.6, 46); shake(t, a0 + z, .06, .2);
  } else if (sh === 7) { // Feierabend, Licht aus
    const k = d - .42, aus = s >= k; at(O.root, -5.4, 0, -2.6, .3); O.root.visible = true; breathe(O, t); fluegel.rotation.y = -1.9; const g = seg(s, k - .5, k - .06, E.out); O.arms[1].rotation.set(mix(-.1, -1.75, g), 0, mix(.1, .75, g)); O.arms[0].rotation.z = -.25; O.neck.rotation.set(0, mix(-.1, .1, g), .05); hebel.rotation.x = aus ? -.3 : .3; licht(aus ? 1 : 0, -5); seil.visible = false;
    fo = { ...fo, lid: .35, smile: 1, smirk: 1, lx: s > k - .55 && s < k - .1 ? .8 : 0, browY: .3 }; if (aus) fo.lid = .3; look(-4.7, 2.7, mix(5.0, 4.5, p), -4.95, 1.85, -2.6, 46);
  } else if (sh === 8) { // Nachts: Kubi entspannt, der Nachbar dreht den Kopf
    licht(1, 1); verbot.visible = false; mK = .95; mKopf = .1; const l = seg(s, .1, .4, E.back); at(K.root, 0, PH, PZ + .1); pose0(K, 1 - l); const j = s > .4 ? Math.abs(Math.sin((s - .4) * 9)) * .18 : 0; K.body.position.y = j; K.arms.forEach((a, i) => a.rotation.set(-.5 * l * (i ? 1 : 1), 0, (i ? 1 : -1) * mix(i ? 2.55 : .95, .5 + 1.9 * (j / .18), l))); K.neck.rotation.set(0, -.12, .08 * Math.sin(t * 9) * l);
    const dr = seg(s, .75, 1.35); S1.neck.rotation.y = mix(-.2, -1.1, dr); if (s > .75) leb1 = { smile: -.1, lx: -.6, lid: .25, brow: .2 }; fk = { ...fk, open: mk, smile: 1, brow: .2, browY: .5, lid: .1, lx: -.2, blink: 0 }; look(.9, 2.9, mix(8.9, 8.3, p), 1.15, 2.35, -1, 46);
  } else if (sh === 9) { // Psst
    licht(1, 1); verbot.visible = false; mK = .95; mKopf = .1; at(K.root, -.05, PH, PZ + .1, .1); const er = seg(s, d - .75, d - .6, E.back); K.body.position.y = .3 * Math.sin(PI * seg(s, d - .75, d - .5)); K.neck.rotation.y = mix(0, .75, seg(s, .35, .6)); K.arms.forEach((a, i) => a.rotation.set(-.3 * er, 0, (i ? 1 : -1) * mix(.12, 1.5, er))); K.root.position.x -= .15 * er;
    const n = seg(s, 0, .3, E.out); at(S1.root, 2.25, PH, PZ + .2, -.35); S1.body.rotation.z = .34 * n; S1.arms[0].rotation.set(-.4, 0, -.5); S1.arms[1].rotation.set(-2.2, 0, -.75); S1.neck.rotation.set(0, -.45, -.12 + .04 * Math.sin(t * 8)); leb1 = { open: ms, smile: .4, lx: -.8, lid: .2, brow: .2, browY: .3, blink: blinkAt(t, [a0 + .5]) };
    fk = { ...fk, open: er * .6, wide: er, smile: mix(.9, -.6, er), lx: s > .3 ? .9 : 0, browY: er, brow: -.8 * er, blink: 0 }; look(.95, 3.1, mix(6.6, 6.1, p), .98, 2.35, -1.4, 46);
  } else if (sh === 10) { // Alle leben
    licht(1, 1); verbot.visible = false; mK = .95; mKopf = .1; at(K.root, 0, PH, PZ, .75); K.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * .3); K.neck.rotation.set(0, .3 + .5 * Math.sin(s * 2.6), 0); breathe(K, t);
    at(S1.root, 2.6, PH, PZ, -.5); S1.arms.forEach((a, i) => a.rotation.set(-.7, 0, (i ? 1 : -1) * (.8 + .25 * Math.sin(t * 6)))); S1.neck.rotation.set(0, -.3, .06 * Math.sin(t * 6)); leb1 = { open: ms, smile: .3, lx: -.6, lid: .15, browY: .3 };
    pizza.visible = tasse.visible = true; S2.arms[1].rotation.set(-1.9 + .12 * Math.sin(t * 7), 0, -.35); S2.neck.rotation.set(.05, .35, 0); S2.legs.forEach((l, i) => l.rotation.x = -1.45 + .4 * Math.sin(t * 5 + i * 3)); { const h = welt(S2.arms[1], 0, -.62, .22); at(pizza, h.x, h.y, h.z + .1, .4, .5, .2); } leb2 = { open: .25 + .25 * Math.sin(t * 14), smile: .6, lid: .3, lx: .3 };
    S3.arms[0].rotation.set(0, 0, -2.4 + .4 * Math.sin(t * 9)); S3.arms[1].rotation.set(-1.3, 0, .1); { const h = welt(S3.arms[1], 0, -.6, .2); at(tasse, h.x, h.y + .1, h.z); } S3.neck.rotation.set(0, -.5, .1 * Math.sin(t * 5)); leb3 = { smile: 1, lx: -.4, blink: blinkAt(t, [a0 + .6, a0 + 1.4]) };
    fk = { ...fk, open: .25, wide: 1, browY: 1, brow: -.7, lx: .6 * Math.sin(s * 2.6), blink: 0 }; const u = mix(4.2, -1.35, seg(s, .35, d - .35)); look(u + .3, 3.1, 6.9, u, 2.2, -1.7, 46);   // Schwenk: Dame, Redner, Kubi, Denker
  } else if (sh === 11) { // Kubi begreift
    licht(1, 0); verbot.visible = false; mK = .95; mKopf = .1; at(K.root, 0, PH, PZ, .0); const q = Math.sin(s * 7); K.neck.rotation.set(0, .5 * q, 0); K.arms[0].rotation.set(-.6, 0, -1.2 + .1 * q); K.arms[1].rotation.set(-.6, 0, 1.2 + .1 * q); leb1 = { smile: .6 }; leb2 = { smile: .6 }; fk = { ...fk, open: Math.max(mk, .05), wide: .9, brow: -.6, browY: .9, lx: .8 * q, blink: 0 }; look(0, 3.2, mix(5.3, 4.7, p), 0, PH + 1.4, PZ, 46);
  } else if (sh === 12) { // Licht an, alle erstarren
    const an = .3, n = s < an; licht(n ? 1 : 0, -4); hebel.rotation.x = n ? -.3 : .3; O.root.visible = true; verbot.visible = false; fluegel.rotation.y = -1.9; at(O.root, -5.15, 0, -2.4, .25); breathe(O, t); O.arms[1].rotation.set(mix(-1.75, -.9, seg(s, .5, .8)), 0, .55); O.arms[0].rotation.set(0, 0, -.2); O.neck.rotation.set(0, .3, .04); pizza.visible = true; { const z = seg(s, an, an + .12); S2.arms[1].rotation.set(mix(-1.6, -2.05, z), 0, -.45); S2.neck.rotation.set(mix(-.05, .16, z), mix(-.6, .05, z), .08); const h = welt(S2.arms[0], 0, -.62, .22); S2.arms[0].rotation.set(-1.1, 0, .1); at(pizza, h.x, h.y + .1, h.z + .15, .4, .5, .2); leb2 = s < an + .06 ? { wide: 1, open: .5, lx: -.8 } : s > 1.5 ? { smile: .2, lx: -.9, wide: .2 } : null; }
    fo = { ...fo, lid: .3, smile: .8, smirk: 1, lx: .5, ly: -.2, browY: .3 }; look(-3.6, 2.9, mix(7.2, 6.7, p), -3.95, 2.05, -2, 47);
  } else if (sh === 13) { // Kubi geht
    verbot.visible = false; mK = .95; mKopf = .1; const h = seg(s, .05, .4, E.lin), g = seg(s, .45, d, E.lin); at(K.root, 0, mix(PH, 0, h) + .8 * Math.sin(PI * h), mix(PZ, -.2, h) + 1.7 * g, 0); if (h < 1) { K.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 1.6); K.legs.forEach((l, i) => l.rotation.x = i ? .5 : -.7); } else { walk(K, t * 12, .9); K.arms[1].rotation.set(-1.0 + .5 * Math.sin(t * 12), 0, .3); } mK = .95 - .6 * g; puff(s - .4, 0, .1, .0, 1.2, .6, 0xf4f6fb);
    if (s > .5) leb1 = { lx: -.9, ly: .5, smile: -.5, browY: .5 }; fk = { ...fk, open: mk, brow: 1, smile: -1, lid: .1 }; look(.35, 2.6, mix(8.0, 7.7, p), .25, 1.95, 0, 46); shake(t, a0 + .4, .12, .3);
  } else if (sh === 14) { // Die Rechnung
    O.root.visible = rechnung.visible = true; verbot.visible = false; at(O.root, -4.2, 0, .2, .12); breathe(O, t); const u = seg(s, .75, 1.1, E.out); O.arms[1].rotation.set(-2.6, 0, .75); O.arms[0].rotation.set(-.2, 0, -.2); O.neck.rotation.set(.02, .08, .05); const h = welt(O.arms[1], 0, -.62, .1); at(rechnung, h.x + .66, h.y + 1.3, h.z - .02, -.08, 0, .02 * Math.sin(t * 6)); rechnung.children[0].scale.y = mix(.06, 1, u); rechnung.children[0].position.y = -.93 * mix(.06, 1, u); fluegel.rotation.y = 0;
    rechnung.visible = s > .74; fo = { ...fo, lid: .3, smile: 1, smirk: 1, lx: .1, browY: .5 }; look(-3.4, 2.4, mix(7.2, 6.8, p), -3.3, 1.78, 0, 46); if (s > .75) shake(t, a0 + 1.08, .05, .2);
  } else { // Zurueck auf den Sockel
    seil.visible = O.root.visible = neu.visible = true; verbot.visible = false; preis.visible = false; at(seil, 0, 0, -.3); seil.visible = false; const h = seg(s, 0, .3, E.lin), po = seg(s, .28, .42, E.back), pu = .42; mK = mix(.35, 1, seg(s, pu, pu + .1)); mKopf = seg(s, pu, pu + .1); at(K.root, mix(.9, 0, h), mix(0, PH, h) + 1.3 * Math.sin(PI * h), mix(1.2, PZ, h)); pose0(K, po); if (h < 1) K.legs.forEach((l, i) => l.rotation.x = i ? .8 : -.8); puff(s - pu, 0, PH + .7, PZ + .5, 1.8, .7, 0xf4f6fb);
    const n = seg(s, .75, 1.0, E.back); at(neu, 0, PH / 2, PZ + .8, 0, 0, mix(.6, -.05, n)); neu.scale.setScalar(Math.max(.01, n * 1.05)); neu.visible = n > 0; at(O.root, -1.4, 0, -.1, .85); O.arms[1].rotation.set(-1.35 * seg(s, .55, .8), 0, .1); O.neck.rotation.set(-.1, .1, 0); leb1 = s > .9 && s < 1.5 ? { blink: s > 1.05 && s < 1.25 ? 1 : 0, smile: 1, lx: -.8 } : null;
    fk = { open: 0, smile: 1, wide: .8, brow: -.7, browY: .8, lx: s > 1.1 ? -.7 : 0, ly: s > 1.1 ? .5 : 0, sweat: .2 + .6 * p }; fo = { ...fo, smile: 1, smirk: 1, lid: .35, lx: .5 }; look(0, 2.6, mix(8.9, 8.3, p), 0, 2.05, -.8, 46); shake(t, a0 + .3, .12, .25); shake(t, a0 + .98, .06, .2);
  }
  marmor(K, mK, mKopf); marmor(O, mO * .55, mO);
  if (O.root.visible) { O.face(fo); grau(O); } K.face(fk); grau(K);
  [[S1, leb1], [S2, leb2], [S3, leb3]].forEach(([c, l]) => { if (l) { c.face({ smile: 0, ...l }); grau(c); } else stein(c); });
}
start(pose);
