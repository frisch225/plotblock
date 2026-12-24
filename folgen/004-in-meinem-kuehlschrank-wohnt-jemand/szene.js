// Folge 4: Ein Kuehlschrank, zwei Kuechen. Der Kuehlschrank steckt in der Wand (z=0): Kubi steht bei z>0, der alte Kubi bei z<0.
import * as KIT from '/engine/kit.js';
const { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, breathe, sit, dust, puff, look, shake, blinkAt, start, mund } = KIT;

const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const torus = (r, d, c) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, d, 12, 36), M(c)); t.castShadow = true; return t; };
const flat = (w, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m; };
const PI = Math.PI, SKIN = 0xe9a877, ROBE = 0xd23a4e;

// ---------- Requisiten ----------
function becher(text, side, inhalt) {   // Puddingbecher mit umlaufender Aufschrift
  const tx = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = side; g.fillRect(0, 48, w, 160); g.fillStyle = '#fff'; g.font = '98px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 2; i++) g.fillText(text, w * (i + .5) / 2, 132); });
  const g = grp(), c = new THREE.Mesh(new THREE.CylinderGeometry(.34, .27, .46, 40), [new THREE.MeshLambertMaterial({ map: tx }), M(0xfffaf0), M(0xfffaf0)]); c.castShadow = true; c.rotation.y = -PI / 2;
  g.add(c); if (inhalt) g.add(cyl(.3, .3, .05, inhalt, 0, .235, 0), box(.2, .1, .2, inhalt, .04, .28, 0, .05)); return g;
}
const pud = becher('PUDDING', '#8a4b2a', 0x7a4326), leer = becher('PUDDING', '#8a4b2a', 0);
const hand = grp(box(.38, .38, 3.4, ROBE, 0, 0, -2.0, .08), box(.44, .44, .2, 0xffffff, 0, 0, -.32, .06), box(.34, .3, .34, SKIN, 0, 0, -.08, .09), box(.1, .12, .3, SKIN, -.16, .1, .16, .04), box(.1, .12, .3, SKIN, .0, .13, .18, .04), box(.1, .12, .3, SKIN, .15, .1, .16, .04), box(.12, .12, .26, SKIN, .12, -.14, .14, .04));
const loeffel = () => grp(box(.07, .6, .05, 0xcfd8e6, 0, 0, 0, .02), box(.2, .26, .08, 0xcfd8e6, 0, .38, 0, .04));
const senf = grp(cyl(.27, .27, .75, 0xffc21f, 0, 0, 0), cyl(.06, .2, .3, 0xd23a4e, 0, .5, 0)); { const p = new THREE.Mesh(new THREE.PlaneGeometry(.52, .36), new THREE.MeshBasicMaterial({ map: canvasTex(520, 360, (g, w, h) => { g.fillStyle = '#d81f2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '190px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SENF', w / 2, h / 2 + 8); }) })); p.position.z = .28; senf.add(p, box(.56, .4, .02, 0xd81f2a, 0, 0, .262, .005)); }

// ---------- Kuehlschrank ----------
const links = grp(), rechts = grp(), kueche = grp(links, rechts); scene.add(kueche);
const FR = 0x7fd8c4, innen = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb6c8, emissiveIntensity: .32 }), glas = new THREE.MeshLambertMaterial({ color: 0xbfeaf5, emissive: 0x7fb8cc, emissiveIntensity: .4 });
links.add(box(.12, 3.6, 1.4, FR, -.89, 1.8, 0, .04), box(.04, 2.0, 1.38, innen, -.81, 2.0, 0, 0)); rechts.add(box(.12, 3.6, 1.4, FR, .89, 1.8, 0, .04), box(.04, 2.0, 1.38, innen, .81, 2.0, 0, 0));
links.add(box(1.7, .56, 1.4, FR, 0, 3.32, 0, .04), box(1.62, .04, 1.36, innen, 0, 3.02, 0, 0), box(1.7, .95, 1.4, FR, 0, .5, 0, .04), box(1.62, .05, 1.38, innen, 0, .99, 0, 0));
links.add(box(1.5, .7, .06, 0x6cc4b1, 0, .52, .71, .04), box(.6, .08, .1, 0xe8edf5, 0, .72, .77, .03), box(1.5, .7, .06, 0x6cc4b1, 0, .52, -.71, .04), box(1.62, .03, .8, glas, 0, 2.68, 0, 0));
const inhalt = grp(); links.add(inhalt);   // liegt nur am Rand, damit die Mitte frei ist
const tomate = box(.26, .24, .26, 0xff7a59, 0, 0, 0, .08), milch = grp(box(.32, .5, .32, 0xffffff, 0, .25, 0, .03), box(.33, .16, .33, 0x40a4ff, 0, .22, 0, .02), box(.3, .14, .16, 0xffffff, 0, .55, 0, .03)), kaese = grp(box(.42, .28, .3, 0xffcf3f, 0, .14, 0, .04), box(.08, .08, .02, 0xe0a920, .08, .16, .155, .01), box(.06, .06, .02, 0xe0a920, -.1, .1, .155, .01));
inhalt.add(at(milch, -.6, 1.02, .1), at(kaese, .56, 1.02, -.1, .2), at(tomate, .6, 1.14, .35), at(box(.24, .22, .24, 0x57c873, 0, 0, 0, .08), -.6, 2.8, 0), at(box(.26, .2, .26, 0xff5a7a, 0, 0, 0, .08), .1, 2.79, 0), at(box(.24, .24, .24, 0xffa63f, 0, 0, 0, .09), .58, 2.81, .1));
const mkTuer = () => { const g = grp(box(1.86, 2.62, .16, FR, .93, 2.28, .08, .06), box(1.56, 2.1, .04, innen, .93, 2.1, -.01, .02), box(.1, .9, .12, 0xe8edf5, 1.68, 2.0, .22, .03)); return g; };
const tK = mkTuer(), tO = mkTuer(); tK.position.set(-.95, 0, .72); const tOg = grp(tO); tOg.rotation.y = PI; tO.position.set(-.95, 0, .72); kueche.add(tK, tOg);
tK.add(at(box(.24, .24, .05, 0xff5a4d, 0, 0, 0, .04), .5, 2.8, .18, 0, 0, .2), at(box(.3, .36, .03, 0xfff2a8, 0, 0, 0, .01), .85, 2.7, .175, 0, 0, -.08), at(box(.2, .2, .05, 0xffd23f, 0, 0, 0, .06), .85, 2.86, .19));
const zu = v => -v;   // Oeffnungswinkel

// ---------- Kubis Kueche (Nacht) und die Kueche des alten Kubi (warm) ----------
const WK = 0x5b74c4, WO = 0xf2c483;
for (const [s, c, z] of [[links, WK, .1], [links, WO, -.1]]) { s.add(box(4.1, 6.4, .2, c, -3.0, 3.2, z, 0), box(1.75, 2.8, .2, c, -.075, 5.0, z, 0)); rechts.add(box(4.1, 6.4, .2, c, 3.0, 3.2, z, 0), box(.2, 2.8, .2, c, .9, 5.0, z, 0)); }
links.add(flat(5.8, 9, 0x8794cf, -2.1, 0, 4.5), flat(5.8, 9, 0xd99a5b, -2.1, 0, -4.5)); rechts.add(flat(4.2, 9, 0x8794cf, 2.9, 0, 4.5), flat(4.2, 9, 0xd99a5b, 2.9, 0, -4.5));
for (let i = -3; i < 1; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) links.add(flat(1.15, 1.15, 0x7683c2, i * 1.15 + .2, .005, .8 + j * 1.15)); for (let i = 1; i < 4; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) rechts.add(flat(1.15, 1.15, 0x7683c2, i * 1.15 + .2, .005, .8 + j * 1.15));
const zeile = (g, x, z, c, top) => g.add(box(2.6, 1.3, 1.1, c, x, .65, z, .05), box(2.7, .14, 1.2, top, x, 1.37, z, .04), box(1.1, .9, .06, 0xffffff, x - .6, .65, z + Math.sign(z) * .56, .04), box(1.1, .9, .06, 0xffffff, x + .6, .65, z + Math.sign(z) * .56, .04));
zeile(rechts, 2.4, .8, 0x3f55a6, 0xe8d9c0); zeile(links, -2.4, .8, 0x3f55a6, 0xe8d9c0); zeile(rechts, 2.4, -.8, 0xb5653a, 0xfff2dc); zeile(links, -2.4, -.8, 0xb5653a, 0xfff2dc);
rechts.add(cyl(.22, .26, .5, 0xff7a59, 1.6, 1.7, .8), cyl(.3, .24, .3, 0xffd23f, 2.3, 1.6, .7)); links.add(cyl(.2, .2, .7, 0x57c873, -1.55, 1.78, .8), box(.6, .45, .4, 0xe8edf5, -2.3, 1.66, .8, .06));
// Rueckwaende: durch den Kuehlschrank sieht man in den anderen Raum
const hinten = grp(box(12, 7, .2, WK, 0, 3.5, 8.6, 0)); kueche.add(hinten, box(12, 7, .2, WO, 0, 3.5, -5.4, 0));
{ const f = grp(box(2.0, 2.0, .1, 0xffffff, 0, 0, 0, .05), box(1.8, 1.8, .12, 0x1c2660, 0, 0, 0, .02), box(.1, 1.8, .16, 0xffffff, 0, 0, 0, .02), box(1.8, .1, .16, 0xffffff, 0, 0, 0, .02)); const mo = cyl(.32, .32, .14, new THREE.MeshBasicMaterial({ color: 0xfff2b8 }), .42, .42, 0); mo.rotation.x = PI / 2; f.add(mo); hinten.add(at(f, 1.5, 3.3, 8.45)); hinten.add(at(box(1.1, 1.4, .08, 0xffd23f, 0, 0, 0, .03), -1.4, 3.2, 8.45, 0, 0, .05)); }
{ const r = grp(box(5, .14, .6, 0x9a6233, 0, 2.9, 0, .03), box(5, .14, .6, 0x9a6233, 0, 1.5, 0, .03)); const cs = [0xff5a4d, 0x57c873, 0xffd23f, 0x40a4ff, 0xffffff, 0xff8a2f]; for (let i = 0; i < 9; i++) for (const y of [1.58, 2.98]) { const h = .4 + .4 * rnd(i + y * 7); r.add(box(.4, h, .36, cs[Math.floor(rnd(i * 3 + y) * 6)], -2.2 + i * .55, y + h / 2, 0, .05)); } kueche.add(at(r, 0, 0, -5.0)); }
const uhr = grp(), zS = grp(box(.06, .3, .03, 0x2a2d3d, 0, .13, 0, .01)), zL = grp(box(.05, .44, .03, 0xd23a4e, 0, .2, 0, .01)); { const a = cyl(.62, .62, .12, 0xffd23f), b = cyl(.53, .53, .14, 0xfffaf0); a.rotation.x = b.rotation.x = PI / 2; uhr.add(a, b); for (let i = 0; i < 12; i++) uhr.add(box(.05, .05, .03, 0x2a2d3d, Math.sin(i * PI / 6) * .45, Math.cos(i * PI / 6) * .45, .075, 0)); zS.position.z = .09; zL.position.z = .11; uhr.add(zS, zL); } at(uhr, 0, 4.45, .26); kueche.add(uhr);
// Schnitt durch das Haus
const schnitt = grp(); scene.add(schnitt);
{ const zi = M(0xc9694a); for (let i = 0; i < 6; i++) schnitt.add(box(.3, .42, .5, zi, .72, 3.9 + i * .46, 0, .04));
  schnitt.add(box(.6, .5, 12, 0x8a4a35, .6, -.27, 0, .03), box(.6, .5, 12, 0x8a4a35, .6, 6.7, 0, .03)); for (const s of [-1, 1]) { const d = box(1.2, .35, 5.2, 0xd23a4e, .5, 8.1, s * 2.05, .05); d.rotation.x = s * .55; schnitt.add(d); }
  const a = makeSign(1.9, .75, ['KUBI']), b = makeSign(1.9, .75, ['NACHBAR']); schnitt.add(at(a, .7, 4.9, 1.55, PI / 2), at(b, .7, 4.9, -1.55, PI / 2)); schnitt.add(flat(60, 60, 0x24407a, 0, -.6, 0), box(.2, 7, 8.6, 0x6f8ae0, -3.6, 3.4, 4.35, 0), box(.2, 7, 5.4, WO, -3.6, 3.4, -2.75, 0)); }

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
const haut = []; K.root.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === SKIN && !o.material.map) haut.push(o.material); });
{ const w = M(ROBE); O.tor.add(box(1.0, .94, .7, w, 0, .31, 0, .1), box(1.04, .12, .74, 0xffffff, 0, .12, 0, .04), box(.56, .56, .05, 0xffffff, 0, .4, .36, .04), box(.26, .26, .03, 0x7a4326, 0, .38, .39, .08)); O.arms.forEach(a => a.add(box(.35, .44, .38, w, 0, -.14, 0, .08), box(.37, .1, .4, 0xffffff, 0, -.36, 0, .04))); }
const topf = grp(cyl(.76, .82, .5, 0xe8edf5, 0, 0, 0), cyl(.5, .7, .1, 0xcfd8e6, 0, .28, 0), box(.36, .1, .3, 0x2a2d3d, -.92, -.1, 0, .04), box(.36, .1, .3, 0x2a2d3d, .92, -.1, 0, .04)); topf.position.set(0, 1.42, 0); K.neck.add(topf);
const kelle = grp(box(.08, 1.1, .08, 0x9a6233, 0, .3, 0, .03), cyl(.26, .14, .2, 0xcfd8e6, 0, .92, 0)); K.arms[1].add(kelle); kelle.position.set(0, -.6, .1); kelle.rotation.x = 1.45;
const gurt = torus(.5, .07, 0xd9a55b); gurt.rotation.x = PI / 2; gurt.scale.set(1.08, .74, 1); gurt.position.y = .1; K.tor.add(gurt);
const lK = loeffel(), lO = loeffel(); K.arms[1].add(lK); O.arms[1].add(lO); for (const l of [lK, lO]) { l.position.set(0, -.66, .22); l.rotation.x = 1.5; }
const leerKopf = becher('PUDDING', '#8a4b2a', 0); K.neck.add(leerKopf); leerKopf.position.set(.05, 1.72, .1); leerKopf.rotation.x = PI;
scene.add(pud, leer, hand, senf);
let seilM = null; const seilMat = M(0xd9a55b), glocke = grp(cyl(.06, .2, .26, 0xffd23f, 0, 0, 0), box(.1, .1, .1, 0x8a5a14, 0, -.16, 0, .04)); scene.add(glocke);
function seil(a, b, sag) { if (seilM) { scene.remove(seilM); seilM.geometry.dispose(); seilM = null; } if (!a) { glocke.visible = false; return; } const m = a.clone().lerp(b, .5); m.y -= sag; const c = new THREE.QuadraticBezierCurve3(a, m, b); seilM = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .045, 8), seilMat); seilM.castShadow = true; scene.add(seilM); return c; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const zzz = [0, 1, 2].map(i => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, g => { g.font = '120px Lil'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', 64, 70); }) })); scene.add(s); return s; });
const dampf = [...Array(14)].map((_, i) => { const b = box(.2, .2, .2, M(0xffffff, { transparent: true }), 0, 0, 0, .06); b.castShadow = false; scene.add(b); return b; });
// Kassenzettel
const zT = canvasTex(400, 1400, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#23283d'; g.textBaseline = 'middle'; g.textAlign = 'center'; for (let i = 0; i < 14; i++) { g.font = '78px Lil'; g.fillText(i % 7 === 6 ? '- - - - -' : ['PUDDING', 'MILCH', 'PUDDING', 'KÄSE', 'PUDDING', 'PUDDING'][i % 7], w / 2, 60 + i * 100); } });
const zettel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: zT, side: THREE.DoubleSide })); scene.add(zettel);
const fall = [grp(...milch.clone().children), grp(...kaese.clone().children), box(.24, .22, .24, 0x57c873, 0, 0, 0, .08), box(.26, .2, .26, 0xff5a7a, 0, 0, 0, .08)]; scene.add(...fall);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x8a90c0, 1.5), sun = new THREE.DirectionalLight(0xfff4e0, 1.7), warm = new THREE.PointLight(0xfff3d0, 0, 9, 1.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target, warm);
const licht = (dx, dy, dz, z = 2, r = 6) => { sun.position.set(dx, dy, z + dz); sun.target.position.set(0, 1, z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = .5; c.far = 40; c.updateProjectionMatrix(); };

const SH = TL.S, extra = [pud, leer, hand, senf, glocke, zettel, schnitt, ...zzz, ...dampf, ...fall];
function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const a0 = SH[sh], a1 = SH[sh + 1], s = t - a0, d = a1 - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T);
  extra.forEach(o => o.visible = false); reset(K); reset(O); seil(null); dust.visible = false; rechts.visible = links.visible = true; inhalt.visible = true; O.root.visible = false; K.root.visible = true; uhr.visible = true; milch.visible = kaese.visible = tomate.visible = true; hinten.visible = [0, 6, 8, 9].includes(sh);
  topf.visible = gurt.visible = sh >= 2; kelle.visible = lK.visible = leerKopf.visible = false; lO.visible = true; pud.scale.setScalar(1); pud.rotation.set(0, 0, 0); topf.rotation.set(0, 0, 0); topf.position.set(0, 1.42, 0);
  tK.rotation.y = 0; tO.rotation.y = 0; haut.forEach(m => m.color.set(SKIN)); let sky = 0x3a4a92, rot = 0;
  let fk = { smile: -.3, open: mk, brow: .5, blink: blinkAt(t, [3.3, 7.2, 13.9, 23.6]) }, fo = { smile: -.1, open: mo, lid: .3, blink: blinkAt(t, [18.4, 21.1]) };
  hemi.intensity = 1.9; sun.intensity = 2.3; warm.intensity = 0; warm.position.set(0, 2.4, 1.2); licht(-3, 5, 9);
  const armeVor = (c, x, z = .12) => c.arms.forEach((a, i) => a.rotation.set(x, 0, (i ? -1 : 1) * z));
  const rein = c => { tK.rotation.y = -2.0; tO.rotation.y = -2.0; };

  if (sh === 0) { // Tauziehen um den Pudding, Kamera im Kuehlschrank
    tK.rotation.y = -2.0; tOg.visible = false; milch.visible = false; const win = seg(s, d - .42, d - .3, E.in), z = 1.0 + .16 * Math.sin(t * 9) * (1 - win) - 3.4 * win;
    K.root.rotation.y = PI; K.root.position.set(0, 0, 1.95 + .14 * Math.sin(t * 9) * (1 - win) + .5 * seg(s, d - .3, d, E.out)); K.tor.rotation.x = -.12; armeVor(K, -1.72 - .1 * Math.sin(t * 9), .22); K.neck.rotation.set(0, Math.sin(t * 5) * .1, Math.sin(t * 13) * .08 * (1 - win));
    pud.visible = hand.visible = true; pud.position.set(-.05, 1.5, z); pud.rotation.set(0, PI + .1, Math.sin(t * 13) * .12); hand.position.set(.3, 1.52, z - .22); hand.rotation.set(-.14, -.22, Math.sin(t * 13) * .1);
    fk = { ...fk, open: Math.max(mk, .15 + win * .7), wide: .55 + .45 * win, brow: mix(.9, -.6, win), browY: win, ly: .3 * (1 - win), lx: Math.sin(t * 5) * .2, smile: -.8, sweat: s > .8 ? seg(s, .8, 2.2, E.lin) : 0 };
    licht(2, 7, -7, 1); sun.intensity = .9; hemi.intensity = 1.5; warm.position.set(0, 2.6, .1); warm.intensity = 3.5; look(.05, 2.25, mix(-1.95, -1.75, p), 0, 1.72, 1.6, 60); shake(t, 0, .07, .4); shake(t, a1 - .3, .08, .3);
  } else if (sh === 1) { // auf dem Boden, die Hand bringt den leeren Becher zurueck
    K.root.position.set(.3, 0, 3.1); sit(K, t); const u = seg(s, 1.0, 1.35) - seg(s, 2.25, 2.5), w = key(s, [[1.3, 0], [1.65, 1, E.out], [2.0, 1], [2.3, 0, E.in]]), g = Math.sin(t * 15) * .25;
    tK.rotation.y = -(.0 + 1.25 * u); K.arms[0].rotation.set(-1.1 + g, 0, .35); K.arms[1].rotation.set(-1.1 - g, 0, -.35); K.neck.rotation.set(.02, .06 * Math.sin(t * 6), .05 * Math.sin(t * 9)); hand.visible = w > 0; leer.visible = w > 0 && s < 1.86; leerKopf.visible = s >= 1.86;
    hand.position.set(.42, 2.72 + .22 * (1 - seg(s, 1.68, 1.84)) + (s > 1.86 ? .28 : 0), mix(.6, 2.85, w)); hand.rotation.set(.08, 0, 0); leer.position.set(.36, hand.position.y - .1, hand.position.z + .3); leer.rotation.x = PI;
    const h = s > 1.86; fk = { ...fk, brow: h ? 1 : .9, open: Math.max(mk, 0), smile: -.9, ly: h ? -.9 : 0, lx: 0, lid: h && s > 2.2 ? .35 : 0 }; if (s > 1.84) K.neck.scale.y = 1 - .07 * Math.sin(PI * seg(s, 1.84, 2.05));
    look(mix(.6, .45, p), 2.4, mix(8.6, 7.7, p), .3, 1.72, 2, 45); shake(t, a0 + .0, .12, .4); shake(t, a0 + 2.5, .08, .3);
  } else if (sh === 2) { // Ausruestung
    K.root.position.set(0, 0, 3.0); const j = seg(s, .0, .22, E.back); K.root.scale.y = mix(.8, 1, j); topf.position.y = 1.42 + 1.2 * (1 - seg(s, .05, .28, E.in)); K.neck.rotation.set(.04, Math.sin(t * 3) * .12, .05 * Math.sin(t * 6)); kelle.visible = true;
    K.arms[1].rotation.set(-2.35 + .25 * Math.sin(t * 12), 0, .25); K.arms[0].rotation.set(-1.35, 0, -.1); kelle.rotation.x = 1.45; pud.visible = true; pud.position.set(-.62, 1.3, 3.86); pud.rotation.set(0, .15, .05 * Math.sin(t * 8)); seil(V(-.3, .72, 3.42), V(-.62, 1.12, 3.95), .22); glocke.visible = false;
    fk = { ...fk, brow: 1, smile: .9, smirk: 1, lx: key(s, [[.9, 0], [1.1, -.6], [1.7, -.6], [1.9, 0]]) }; look(mix(.3, .05, p), 2.2, mix(8.3, 7.7, p), -.05, 1.9, 3, 45); shake(t, a0 + .27, .06, .25);
  } else if (sh === 3 || sh === 4) { // Warten, dann zieht jemand am Seil
    const zug = sh === 3 ? seg(s, d - .75, d - .6, E.out) : 1, auf = sh === 3 && s > d - .55, y = sh === 4 ? seg(s, .02, .5, E.in) : 0, bang = sh === 4 && s > .5; const kz = mix(3.7, 1.45, y);
    K.root.position.set(-.15, .1 * Math.sin(PI * y), kz); sit(K, t); if (sh === 3 && !auf) { K.neck.rotation.set(.12, 0, .22 + .05 * Math.sin(t * 3)); K.arms.forEach((a, i) => a.rotation.set(-.2, 0, (i ? 1 : -1) * .3)); } if (auf) K.neck.position.y = .76;
    if (sh === 4) { K.arms.forEach((a, i) => a.rotation.set(-1.5 + Math.sin(t * 30 + i) * .3, 0, (i ? 1 : -1) * mix(.2, 1.1, y))); K.legs.forEach((l, i) => l.rotation.set(-1.7 - .25 * Math.sin(t * 25 + i * 2) * (1 - seg(s, .5, .8)), i ? .25 : -.25, 0)); K.neck.rotation.set(bang ? .15 * Math.exp(-(s - .5) * 5) : -.1, 0, bang ? Math.sin((s - .5) * 9) * .18 * Math.exp(-(s - .5) * 1.5) : 0); topf.rotation.z = bang ? .16 : 0; }
    const c = seil(V(-.1, .75, kz - .32), V(.45, 1.15, sh === 4 ? .1 : .9), .55 * (1 - zug) + .02); glocke.visible = sh === 3 || s < .3; const g = c.getPoint(.62); glocke.position.set(g.x, g.y - .17, g.z); glocke.rotation.z = zug * (sh === 3) * Math.sin(t * 45) * .6; if (sh === 4) glocke.position.y += .1;
    tK.rotation.y = sh === 4 ? -2.0 * seg(s, 0, .16, E.out) : -.06; warm.intensity = sh === 4 ? 9 * seg(s, 0, .16) : 0; warm.position.set(.3, 2.6, 1.3);
    const st = sh === 3 ? seg(s, .1, d - .9, E.io) * 5 : 5; zL.rotation.z = -st * PI * 2; zS.rotation.z = -PI * 2 * (10 + st) / 12; const zf = sh === 3 && !auf;
    if (zf) zzz.forEach((z, i) => { const k = (t * .55 + i / 3) % 1; z.visible = true; z.position.set(.55 + k * .75, 2.2 + k * 1.3, kz + .6); z.scale.setScalar(.4 + k * .8); z.rotation.z = .2 * Math.sin(k * 6); z.material.opacity = 1 - k * k; });
    fk = { ...fk, blink: zf ? 1 : 0, smile: zf ? .2 : -.4, open: sh === 4 ? (bang ? .35 : Math.max(mk, .7)) : zf ? .12 + .1 * Math.sin(t * 4) : 0, wide: zf ? 0 : 1, brow: zf ? 0 : -.5, browY: zf ? 0 : 1, lx: bang ? Math.sin(s * 14) * .5 : 0 };
    if (sh === 4) { fall.forEach((f, i) => { const k = (s - .5 - i * .1) / .42; f.visible = k > 0; if (!f.visible) return; const q = Math.min(1, k); f.position.set([-.95, .95, -.5, .62][i] * mix(.35, 1, q), mix(2.6, [.02, .02, .12, .12][i], q * q), mix(1.0, [2.3, 2.5, 3.1, 3.2][i], q)); f.rotation.set(q < 1 ? k * 5 : 0, i, 0); }); milch.visible = kaese.visible = false; if (s > .5) puff(t - a0 - .5, -.1, .1, 1.8, 1.5, .7, 0xffffff); }
    hemi.intensity = 1.5; sun.intensity = 1.6; look(mix(1.5, 1.3, p) - (sh === 4 ? .3 : 0), sh === 3 ? 3.2 : 3.0, sh === 3 ? mix(10.6, 9.9, p) : 8.6, sh === 3 ? -.42 : -.3, sh === 3 ? 2.25 : 1.9, 1.5, 45); if (sh === 3) shake(t, a1 - .75, .05, .5); else shake(t, a0 + .5, .2, .5);
  } else if (sh === 5) { // Blick in den Kuehlschrank: hinten geht eine Tuer auf
    tK.rotation.y = -2.0; milch.visible = kaese.visible = false; const o = seg(s, .95, 1.3, E.out); tO.rotation.y = -2.0 * o; O.root.visible = true; O.root.position.set(.2, 0, -1.45); O.arms[1].rotation.set(-1.5, 0, -.25); O.arms[0].rotation.set(-1.5, 0, .1); pud.visible = true; pud.position.set(-.36, 1.3, -.72); pud.scale.setScalar(.9);
    const au = seg(s, 0, .5, E.back); K.root.rotation.y = PI - .15; K.root.position.set(-1.0, mix(-1.9, -.95, au), 2.3); K.neck.rotation.set(-.06, .1 * Math.sin(t * 3), .06); topf.rotation.z = .1; armeVor(K, -.6);
    fo = { ...fo, lid: s < 1.75 ? .3 : 0, wide: seg(s, 1.7, 1.8), smile: .3, blink: blinkAt(s, [1.45, 1.62]), browY: seg(s, 1.7, 1.8) }; O.arms[1].rotation.x = -1.5 - .5 * seg(s, 1.0, 1.35); warm.intensity = 5; warm.position.set(0, 2.7, .3); hemi.intensity = 1.35; look(.35, 2.5, mix(5.6, 4.7, seg(s, .8, d)), .02, 1.95, -.5, 45); shake(t, a0 + .98, .05, .3);
  } else if (sh === 6 || sh === 8 + 1) { // Kubi, durch den Kuehlschrank gesehen
    rein(); tOg.visible = true; milch.visible = kaese.visible = sh === 9; K.root.rotation.y = PI; const v = seg(s, 0, .2, E.back); K.root.position.set(0, 0, sh === 6 ? mix(2.6, 1.5, v) : 1.55); licht(2, 7, -7, 1); sun.intensity = 1; warm.intensity = 4; warm.position.set(0, 2.6, .1); topf.rotation.z = -.1;
    if (sh === 6) { kelle.visible = true; const f = Math.sin(t * 16) * .14; K.arms[1].rotation.set(-1.75 + f, 0, -.05); kelle.rotation.x = 1.75; K.arms[0].rotation.set(-.5, 0, -.5); K.neck.rotation.set(.06, 0, Math.sin(t * 12) * .06); fk = { ...fk, brow: 1, smile: -.9, open: mk, wide: .3 }; look(-.1, 2.3, mix(-2.0, -1.75, p), 0, 1.82, 1.5, 58); shake(t, a0, .1, .35); }
    else { const f = seg(s, .75, 1.0, E.back); K.neck.rotation.set(-.03, key(s, [[0, 0], [.35, .16], [.8, .16], [1.0, 0]]), key(s, [[0, 0], [.3, -.16, E.back], [.8, -.16], [1.05, .1]]) + .04 * Math.sin(t * 9) * f); K.arms.forEach((a, i) => a.rotation.set(-1.0 * f, 0, (i ? 1 : -1) * mix(.1, .85, f))); fk = { ...fk, brow: f > .5 ? -.35 : .2, browY: .5 * f, smile: .9, lid: f < .5 ? .25 : 0, lx: key(s, [[.2, 0], [.35, .7], [.75, .7], [.9, 0]]), ly: f < .5 ? -.5 : 0 }; look(.05, 2.25, mix(-2.0, -1.8, p), 0, 1.86, 1.5, 57); }
  } else if (sh === 7 || sh === 10) { // der alte Kubi, durch den Kuehlschrank gesehen
    rein(); milch.visible = kaese.visible = false; O.root.visible = true; O.root.position.set(sh === 7 ? 0 : -.22, 0, -1.5); breathe(O, t); K.root.visible = false; warm.intensity = 4; warm.position.set(0, 2.6, .1); licht(-2, 7, 7, -1); sun.intensity = 1.1;
    if (sh === 7) { O.arms[1].rotation.set(-1.75 + .2 * Math.sin(t * 14) * (mo > .1), 0, .1); O.arms[0].rotation.set(-1.45, 0, .05); pud.visible = true; pud.position.set(-.45, 1.38, -.72); pud.scale.setScalar(.85); O.neck.rotation.set(0, 0, key(s, [[.0, 0], [.2, -.1], [.7, -.1], [.9, .06]])); const e = seg(s, .75, .95); fo = { ...fo, lid: mix(.05, .3, e), brow: mix(-.2, 1, e), wide: .5 * (1 - e), smile: -.9 }; look(.1, 2.3, mix(2.0, 1.75, p), 0, 1.86, -1.5, 58); shake(t, a0 + .75, .05, .3); }
    else { lO.visible = tomate.visible = false; const L = 1.55 * seg(s, .12, .62, E.out); O.arms[1].rotation.set(-1.8, 0, .12); O.arms[0].rotation.set(0, 0, -.1); O.neck.rotation.z = -.04; zettel.visible = L > .02; zettel.scale.set(.5, Math.max(.01, L), 1); zettel.position.set(.46, 2.42 - L / 2, -.62); zettel.rotation.set(0, -.08, .02 * Math.sin(t * 9)); const uv = zettel.geometry.attributes.uv, v0 = 1 - L / 1.75; uv.setY(2, v0); uv.setY(3, v0); uv.needsUpdate = true; fo = { lid: .5, smile: -.35, open: 0, brow: .1, blink: blinkAt(s, [.75]), lx: 0 }; look(.1, 2.3, 1.85, 0, 1.86, -1.5, 58); }
  } else if (sh === 8) { // Schnitt durch das Haus: ein Kuehlschrank, zwei Kuechen
    rein(); rechts.visible = false; schnitt.visible = true; tO.visible = false; O.root.visible = true; uhr.visible = false; const n = Math.sin(t * 13) * .1 * (mo > .1); milch.visible = kaese.visible = false; K.root.position.set(0, 0, 1.75); K.root.rotation.y = PI * .7; O.root.position.set(0, 0, -1.75); O.root.rotation.y = PI * .3; breathe(O, t); breathe(K, t); O.arms[0].rotation.set(-1.2 + n, 0, -.1); O.arms[1].rotation.set(-.3, 0, .1); O.neck.rotation.set(n * .5, 0, 0); lO.visible = false;
    K.neck.rotation.z = -.1; kelle.visible = true; kelle.rotation.x = .2; K.arms[1].rotation.set(-.1, 0, .15); fk = { ...fk, open: 0, brow: -.1, smile: -.1, lx: .5, ly: -.2 }; fo = { ...fo, lid: .3, brow: .8, lx: -.4 }; licht(9, 9, 1, 0, 9); hemi.intensity = 1.9; sun.intensity = 1.4; pud.visible = true; pud.position.set(.1, 1.27, 0); pud.rotation.y = PI / 2; look(mix(14.6, 12.6, seg(s, 0, .7, E.out)) - p * .5, 3.4, 0, 0, 3.3, 0, 45); sky = 0x182452;
  } else { // beide im Bild: Kubi isst, dahinter der Alte
    rein(); O.root.visible = true; O.root.position.set(-.05, 0, -1.35); tomate.visible = false; breathe(O, t); lO.visible = false; milch.visible = kaese.visible = false; uhr.visible = true; gurt.visible = false; K.root.position.set(-.72, 0, 3.0); K.root.rotation.y = .2; lK.visible = true; pud.visible = true; topf.rotation.z = -.08; warm.intensity = 3.5; warm.position.set(.3, 2.7, -.2); licht(-3, 7, 8, 2);
    const u = t - SH[11], ess = seg(u, 1.95, 2.25), letzt = sh === 12, h = letzt ? 1 : ess - seg(u, 2.6, 2.85); pud.position.set(-.95, 1.28, 3.8); pud.rotation.set(0, .1, 0); K.arms[0].rotation.set(-1.4, 0, .02); K.arms[1].rotation.set(mix(-1.2, -2.2, h * (letzt ? 0 : 1)), 0, mix(-.1, -.38, h * (letzt ? 0 : 1))); lK.rotation.x = mix(1.5, 2.3, letzt ? 0 : h);
    if (!letzt) { K.neck.rotation.set(-.04, 0, .06 * Math.sin(t * 8)); const kau = u > 2.6; fk = { ...fk, brow: .8, smile: 1, smirk: 1, open: kau ? .18 + .16 * Math.sin(t * 22) : Math.max(mk, ess * .8 * (u < 2.6)), blink: kau ? 1 : fk.blink }; O.neck.rotation.z = -.1 * seg(u, 2.3, 2.6); fo = { ...fo, lid: .25, smile: mix(-.3, 1, seg(u, 2.2, 2.5)), smirk: 1, brow: .3, lx: -.5 }; look(.95, 2.35, mix(8.6, 8.2, p), -.58, 1.95, 2, 47); }
    else { rot = seg(s, .5, 2.0, E.lin); const z = Math.sin(t * 55) * .02 * rot; K.neck.rotation.set(0, z, z); senf.visible = true; const hh = seg(s, .25, .5, E.back); O.arms[1].rotation.set(-1.9 * hh, 0, -.0); senf.position.set(.93 - .05, mix(.9, 1.56, hh), -.5); senf.position.x = .56; senf.scale.setScalar(.85); senf.rotation.z = .08 * Math.sin(t * 6); O.neck.rotation.z = .08 * Math.sin(t * 5); fo = { ...fo, lid: .25, smile: 1.1, smirk: 1, brow: .2, lx: 0 };
      fk = { smile: -1, open: Math.max(mk, .75 * seg(s, 2.0, 2.15)), wide: 1, browY: 1, brow: -.7, blink: 0, sweat: seg(s, .3, 2.2, E.lin), lx: 0 }; lK.rotation.x = 1.5; topf.position.y = 1.42 + .14 * Math.abs(Math.sin(t * 24)) * seg(s, 1.7, 2.1);
      if (s > 1.6) dampf.forEach((b, i) => { const k = ((s - 1.6) * 1.5 + rnd(i)) % 1, sd = i % 2 ? 1 : -1; b.visible = (s - 1.6) * 1.5 + rnd(i) > .9; b.position.set(-.72 + sd * (.75 + k * .75), 1.95 + k * .9 + .15 * rnd(i + 4), 3.0); b.scale.setScalar(.6 + k * 1.2); b.material.opacity = 1 - k; });
      look(.95, 2.35, mix(8.2, 7.8, seg(s, 0, d, E.out)), -.58, 1.95, 2, 47); shake(t, a0 + 2.0, .07, .8); }
  }
  tOg.visible = sh !== 0; tO.visible = sh !== 8; if (rot) { const c = new THREE.Color(SKIN).lerp(new THREE.Color(0xff3b22), rot * .85); haut.forEach(m => m.color.copy(c)); }
  scene.background = new THREE.Color(sky); if (O.root.visible) O.face(fo); K.face(fk);
}
start(pose, {});
