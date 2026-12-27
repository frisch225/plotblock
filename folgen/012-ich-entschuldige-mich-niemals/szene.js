// Folge 12: Felswand im Nebel. Wandflaeche z=0, Oberkante y=OB, Vorsprung y=0 (bis zur Enthuellung unter Nebel), Tal y=-34.
// Kubi haengt vor der Wand (z .95), der Alte steht oben an der Kante, die Ziege rechts von ihm.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, OB = 6.2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const welt = (g, x, y, z) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)); };
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
cam.far = 420; scene.fog = new THREE.Fog(0xd3e8f6, 70, 260);

// ---------- Himmel, Berge, Tal ----------
const himmel = at(new THREE.Mesh(new THREE.PlaneGeometry(900, 420), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(64, 512, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#2f8fe0'); v.addColorStop(.42, '#8fcfff'); v.addColorStop(.6, '#dff2ff'); g.fillStyle = v; g.fillRect(0, 0, w, h); }) })), 0, 20, -260); scene.add(himmel);
const berge = grp(); [[-34, 30, 26, -70], [2, 46, 34, -120], [36, 34, 28, -80], [-74, 44, 40, -130], [70, 48, 40, -140], [-14, 24, 20, -95]].forEach(([x, h, r, z], i) => {
  const b = new THREE.Mesh(new THREE.ConeGeometry(r, h + 34, 5), M(i % 2 ? 0x7f95bd : 0x6d84b0, { flatShading: true })); at(b, x, (h - 34) / 2 - 6, z, i); const s = new THREE.Mesh(new THREE.ConeGeometry(r * .33, (h + 34) * .33, 5), M(0xffffff, { flatShading: true })); at(s, x, (h - 34) / 2 - 6 + (h + 34) * .337, z, i); s.scale.set(1.04, 1, 1.04); berge.add(b, s); }); scene.add(berge);
const tal = grp(at(new THREE.Mesh(new THREE.PlaneGeometry(500, 400), M(0x79c561)), 0, -34, -110, 0, -PI / 2)); 
const fluss = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-40, -34, 24), V(-12, -34, 8), V(9, -34, 4), V(14, -34, -14), V(30, -34, -30), V(22, -34, -60), V(60, -34, -110)]), 80, 2.4, 8), glow(0x4db4ee)); fluss.scale.y = 1; fluss.position.y = -1.9; tal.add(fluss);
for (let i = 0; i < 90; i++) { const x = -46 + 92 * rnd(i), z = 22 - 90 * rnd(i + 40), s = 1.1 + 1.1 * rnd(i + 9); if (Math.abs(x) < 6 && z < 2) continue; tal.add(box(.4 * s, s, .4 * s, 0x7a4f30, x, -33.6, z, 0), box(1.7 * s, 1.9 * s, 1.7 * s, i % 3 ? 0x3f9a4c : 0x57b356, x, -33 + 1.2 * s, z, 0)); }
[[-7, 13], [-10.5, 9.5], [7.5, 12.5], [11.5, 9], [-6, 6.5]].forEach(([x, z], i) => { tal.add(box(1.8, 1.4, 1.6, 0xfff3dc, x, -33.3, z, 0), at(cyl(0, 1.6, 1.2, [0xd8503f, 0xe07a3c][i % 2], 0, 0, 0, 4), x, -32, z, PI / 4)); });
tal.traverse(o => { o.castShadow = false; }); scene.add(tal);

// ---------- Fels ----------
const inst = (n, f) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), n), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const [x, y, z, a, b, d, col] = f(i); o.position.set(x, y, z); o.scale.set(a, b, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(col)); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
const FARBE = [0x9a8f8a, 0x8c827f, 0xa79b93, 0x7f7675, 0x958783];
inst(8 * 41, i => { const r = Math.floor(i / 8), c = i % 8, y = OB - .95 - r, vor = .14 * rnd(i * 3.1), breit = 1.24, aus = r > 9 ? .5 * Math.sin(r * .6) : 0; return [(c - 3.5) * 1.14 + (r % 2 ? .3 : -.3) + aus, y, -1.5 + vor / 2, breit, 1.04, 3 + vor, FARBE[Math.floor(rnd(i + 2) * 5)]]; });
scene.add(box(9.4, 40, 5, 0x857b78, 0, OB - 20.6, -4.2, 0));
const wiese = grp(box(9.6, .46, 7, 0x6cc24a, 0, OB - .23, -3.5, .12)); for (let i = 0; i < 22; i++) wiese.add(box(.34 + .3 * rnd(i), .3 + .36 * rnd(i + 4), .16, 0x5aae3c, -4.5 + 9 * i / 21, OB - .5, .02, .05)); scene.add(wiese);
for (let i = 0; i < 16; i++) { const x = -4 + 8 * rnd(i + 30), z = -.8 - 4 * rnd(i + 60); wiese.add(box(.05, .22, .05, 0x4d9a35, x, OB + .1, z, 0), box(.16, .12, .16, [0xffffff, 0xffd23f, 0xff8ab8][i % 3], x, OB + .25, z, .04)); }
const tanne = (x, z, s) => { const g = grp(cyl(.16, .2, .8, 0x7a4f30, 0, .4, 0, 10), box(1.7, .7, 1.7, 0x3f9a4c, 0, 1.1, 0, .12), box(1.25, .7, 1.25, 0x4aa855, 0, 1.7, 0, .12), box(.8, .7, .8, 0x57b862, 0, 2.3, 0, .12)); at(g, x, OB, z, .3); g.scale.setScalar(s); scene.add(g); }; tanne(-3.2, -2.6, 1.25); tanne(3.7, -3.4, 1.5); tanne(-1.9, -5, 1.1);
const korb = grp(box(.8, .5, .6, 0xb9793f, 0, .25, 0, .08), box(.84, .1, .64, 0xffffff, 0, .52, 0, .04), box(.3, .11, .65, 0xe04f3f, 0, .525, 0, .03)); at(korb, -1.75, OB, -.75, .3); scene.add(korb);
const sims = grp(box(2.5, .8, 1.9, 0x93877f, 0, -.42, .85, .14), box(2.6, .2, 1.96, 0x6cc24a, 0, -.08, .86, .08), box(1.7, .7, 1.4, 0x857b78, .1, -1.1, .55, .12), box(.9, .7, .9, 0x7f7675, -.05, -1.7, .3, .1), box(.3, .3, .3, 0xa79b93, -.98, .1, 1.3, .06), box(.2, .5, .08, 0x5aae3c, .9, .1, 1.6, .03)); scene.add(sims);
const stein = [0, 1, 2, 3, 4].map(i => { const b = box(.24 + .1 * (i % 2), .22, .24, FARBE[i], 0, 0, 0, .05); scene.add(b); return b; });

// ---------- Nebel ----------
const NF = 0xeef4f9, nebel = grp(); scene.add(nebel);
const vert = (z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: NF, transparent: true, depthWrite: false, fog: false, alphaMap: canvasTex(8, 512, (g, a, b) => { const v = g.createLinearGradient(0, 0, 0, b); v.addColorStop(0, '#000'); v.addColorStop(.12, '#fff'); v.addColorStop(1, '#fff'); g.fillStyle = v; g.fillRect(0, 0, a, b); }) })); m.position.set(0, -h / 2, z); m.renderOrder = 6; nebel.add(m); return m; };
const NV = vert(2.35, 60, 16), flach = [0, .3, .55].map((y, i) => { const m = at(new THREE.Mesh(new THREE.PlaneGeometry(80, 80), glow(NF, { transparent: true, depthWrite: false, fog: false })), 0, y - .75, 0, 0, -PI / 2); m.op = [1, .55, .35][i]; m.renderOrder = 3 + i; nebel.add(m); return m; });
const hint = at(new THREE.Mesh(new THREE.PlaneGeometry(900, 420), glow(NF, { transparent: true, depthWrite: false, fog: false })), 0, 0, -50); hint.renderOrder = 1; scene.add(hint);
const wt = canvasTex(256, 256, g => { const v = g.createRadialGradient(128, 128, 8, 128, 128, 126); v.addColorStop(0, '#fff'); v.addColorStop(.5, '#999'); v.addColorStop(1, '#000'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); });
const wolk = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ color: NF, transparent: true, depthWrite: false, fog: false, alphaMap: wt })); m.renderOrder = 7; m.i = i; scene.add(m); return m; });
// y = Hoehe der Nebeldecke, k = Deckkraft
const dunst = (t, y, k) => { nebel.visible = k > .01; nebel.position.y = y; NV.material.opacity = k; flach.forEach(f => f.material.opacity = f.op * k); hint.material.opacity = .62 * k; wolk.forEach((m, i) => { m.visible = k > .01; m.material.opacity = .8 * k; m.position.set(((rnd(i) * 9 + t * (.25 + .3 * rnd(i + 2))) % 9) - 4.5, y - .15 + .35 * rnd(i + 5) + .08 * Math.sin(t + i), 2.0 + .7 * rnd(i + 7)); }); };

// ---------- Ziege (blickt nach +z) ----------
const Z = (() => { const w = 0xfaf6ee, h = 0x6b5a4c, g = grp(box(.84, .78, 1.45, w, 0, 1.02, 0, .16), box(.5, .2, 1.0, 0xe9dfce, 0, 1.38, -.05, .08), at(box(.2, .34, .14, w, 0, 0, 0, .05), 0, 1.42, -.76, 0, -.5));
  const legs = [[-.26, .5], [.26, .5], [-.26, -.5], [.26, -.5]].map(([x, z]) => { const p = grp(box(.24, .6, .24, w, 0, -.28, 0, .05), box(.25, .16, .26, h, 0, -.6, .01, .04)); p.position.set(x, .68, z); g.add(p); return p; });
  const k = grp(box(.46, .62, .44, w, 0, .1, .02, .1), box(.58, .56, .66, w, 0, .55, .22, .12), box(.44, .3, .34, 0xf0d9c8, 0, .47, .66, .08), box(.3, .06, .04, 0x8a5a50, 0, .55, .84, .01)); k.position.set(0, 1.25, .62); g.add(k);
  [-1, 1].forEach(s => { k.add(at(box(.15, .42, .17, h, 0, 0, 0, .05), s * .17, .98, .08, 0, -.35), at(box(.13, .36, .14, h, 0, 0, 0, .05), s * .19, 1.18, -.12, 0, -1.0), at(box(.36, .12, .2, w, 0, 0, 0, .05), s * .45, .68, .02, 0, 0, s * -.35)); });
  const au = [-1, 1].map(s => { const e = grp(box(.07, .2, .23, glow(0xffd23f), 0, 0, 0, .025), box(.09, .07, .17, glow(0x1b1230), 0, 0, 0, .015)), f = grp(box(.2, .2, .07, glow(0xffd23f), 0, 0, 0, .025), box(.15, .07, .09, glow(0x1b1230), 0, 0, 0, .015)); at(e, s * .285, .64, .3); at(f, s * .17, .66, .545); k.add(e, f); return [e, f]; });
  const lid = [-1, 1].map(s => { const b = box(.24, .07, .1, h, s * .17, .79, .55, .02); k.add(b); return b; });
  const kf = grp(box(.4, .14, .36, 0xe6c8b6, 0, -.05, .16, .05), box(.18, .34, .14, 0xe9dfce, 0, -.24, .2, .05)); kf.position.set(0, .3, .48); k.add(kf);
  const brot = grp(box(.62, .1, .5, 0xc98a4b, 0, .09, 0, .04), box(.68, .05, .54, 0xffc92e, 0, .02, 0, .01), box(.62, .1, .5, 0xc98a4b, 0, -.06, 0, .04)); at(brot, 0, .32, .98, .3, .15); k.add(brot);
  scene.add(g); return { g, k, kf, legs, au, lid, brot }; })();
const kauen = (t, a = 1) => { Z.kf.rotation.x = a * .3 * Math.abs(Math.sin(t * 11)); Z.kf.position.x = a * .05 * Math.sin(t * 11); };

// ---------- Figuren, Seil, Licht ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
K.tor.add(box(.98, .14, .6, 0xe04f3f, 0, .46, 0, .05), box(.24, .22, .08, 0xffd23f, 0, .46, .31, .03));
const seilM = M(0xe0b060), seile = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), seilM); m.castShadow = true; scene.add(m); return m; });
const legSeil = (n, pts, r = .055) => { const m = seile[n]; m.visible = true; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .3), 40, r, 8); };
const fasern = [...Array(5)].map((_, i) => { const b = box(.03, .34, .03, 0xf2cf8a, 0, 0, 0, 0); scene.add(b); return b; });
const hemi = new THREE.HemisphereLight(0xffffff, 0xb8b4c0, 1.75), sun = new THREE.DirectionalLight(0xfff0d0, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
{ const c = sun.shadow.camera; c.left = c.bottom = -10; c.right = c.top = 10; c.near = .5; c.far = 60; c.updateProjectionMatrix(); } sun.position.set(-6, 17, 15); sun.target.position.set(0, 3, 0);

const S = TL.S, cap = x => TL.caps.find(c => c.text === x), N = S.length - 1, KZ = .95;
const ZX = .78, RISS = S[11], ENT = cap('ENTSCHULDIGUNG?').t0;
// Haende des Alten: h = 2, 1 oder 0 am Seil
const halten = (h, zit = 0) => { at(O.root, -.12, OB, -.2, .06); O.arms[0].rotation.set(-1.12 + zit, 0, .62); O.arms[1].rotation.set(h > 1 ? -1.0 + zit : -.1, 0, h > 1 ? -.75 : .3); return welt(O.arms[0], 0, -.56, .12); };
const halten2 = () => { at(O.root, -.78, OB, -.42, .06); O.arms[1].rotation.set(-1.25, 0, -.45); O.arms[0].rotation.set(-.15, 0, -.95); return welt(O.arms[1], 0, -.56, .12); };
const seilGanz = (P, unten = 1) => legSeil(0, [V(P.x - .05, P.y - .5, P.z - .75), P, V(P.x + .06, OB + .1, .4), ...(unten ? [welt(K.neck, 0, 1.15, -.8), welt(K.tor, 0, .5, -.36)] : [])]);
const haeng = (y, sw, t, za = 1) => { at(K.root, -(OB - y) * Math.sin(sw) * .8, y, KZ, .1 * Math.sin(t * 1.3), .06, -sw * .8); K.legs.forEach((l, i) => l.rotation.x = za * .75 * Math.sin(t * 15 + i * PI)); };
const zappel = (t, a = 1) => K.arms.forEach((m, i) => m.rotation.set(-.3 + .5 * Math.sin(t * 17 + i * 2), 0, (i ? 1 : -1) * (1.9 + .55 * a * Math.sin(t * 14 + i * 1.5))));
const arme = r => { K.arms[0].rotation.set(-1.05 + r, 0, .75); K.arms[1].rotation.set(-1.15 + r, 0, -.75); };

function pose(t, T) {
  let sh = 0; while (sh < N - 1 && t >= S[sh + 1] - 1e-4) sh++;
  const a0 = S[sh], d = S[sh + 1] - a0, s = t - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), pan = Math.sin(t * 13), sw = .05 * Math.sin(t * 2.6);
  [K, O].forEach(reset); dust.visible = false; [...seile, ...fasern, ...stein].forEach(o => o.visible = false); Z.legs.forEach(l => l.rotation.set(0, 0, 0)); Z.k.rotation.set(0, 0, 0); Z.kf.rotation.x = 0; Z.kf.position.x = 0; Z.g.scale.set(1, 1, 1); Z.au.flat().forEach(e => e.scale.y = 1); Z.lid.forEach((l, i) => l.rotation.z = (i ? -1 : 1) * .12);
  Z.brot.visible = sh < 6; Z.brot.scale.setScalar(1); at(Z.g, 1.75, OB, -1.25, -.75); kauen(t); dunst(t, .95, 1); breathe(O, t); sims.visible = sh >= 12;
  let fk = { open: mk, smile: -.7, brow: .6, blink: blinkAt(t, S.map(x => x + 1.0)) }, fo = { open: mo, smile: -.5, brow: .8, lid: .25, ly: .5, blink: blinkAt(t, S.map(x => x + .8)) };
  const angst = { wide: 1, brow: -.9, browY: 1, blink: 0 };

  if (sh === 0) { // Hilfe!
    haeng(2.75 - .12 * seg(s, 0, .25, E.out), .11 * Math.sin(t * 5.5), t); zappel(t); K.neck.rotation.set(-.6, 0, .1 * pan); seilGanz(halten(2, .04 * pan)); O.neck.rotation.x = .28; O.body.rotation.x = -.05;
    fk = { ...fk, ...angst, open: Math.max(mk, .4), ly: -.6, sweat: .3 + .6 * p }; fo = { ...fo, open: 0, ly: .8 }; dunst(t, -5, 1); K.root.rotation.y = .62; look(mix(3.9, 4.6, p), mix(6.3, 6.9, p), mix(5.0, 5.9, p), -.1, mix(3.95, 3.7, p), .8, 47); shake(t, 0, .14, .45);
  } else if (sh === 1) { // Erst entschuldigst du dich
    halten(2, .02 * pan); haeng(2.6, sw, t); seilGanz(welt(O.arms[0], 0, -.56, .12)); O.neck.rotation.set(.24 + .06 * Math.sin(s * 9) * (mo > .1 ? 1 : 0), .05, 0); O.body.rotation.x = .06;
    fo = { ...fo, brow: 1, lid: .12 }; look(.35, 6.75, mix(6.6, 6.1, p), .28, 7.75, 0, 46);
  } else if (sh === 2) { // Niemals: verschraenkte Arme am Seil
    haeng(2.6, .1 * Math.sin(t * 3.4), t, .25); arme(.03 * pan); seilGanz(halten(2)); const w = t > cap('ICH WAR DAS NICHT!').t0; K.neck.rotation.set(-.08, w ? .5 * Math.sin((t - cap('ICH WAR DAS NICHT!').t0) * 11) * .6 : -.3, .05);
    fk = { ...fk, brow: 1, lid: .1, lx: w ? 0 : -.4, smile: -1, ly: -.3, wide: .2 }; look(.5, 3.6, mix(6.5, 5.9, p), .05, 4.05, .9, 46);
  } else if (sh === 3) { // Eine Hand los
    const lt = cap('EINE HAND LOS!').t0, l = seg(t, lt, lt + .22, E.back), P = halten(2, .02 * pan); O.arms[1].rotation.set(mix(-1.0, -.35, l), 0, mix(-.75, 2.35 + .25 * Math.sin(s * 14) * l, l)); haeng(2.6, sw, t); seilGanz(welt(O.arms[0], 0, -.56, .12)); O.neck.rotation.set(.18, .05, -.07 * l); at(Z.g, 2.05, OB, -1.9, -.75);
    fo = { ...fo, brow: .5, browY: l, smile: .4, smirk: 1, lid: .3 }; look(.4, 6.9, mix(6.7, 6.3, p), .3, 7.75, 0, 46); shake(t, lt + .1, .08, .3);
  } else if (sh === 4) { // Kubi sackt ab, Blick von oben
    const f = seg(s, 0, .24, E.in), b = s > .24 ? .3 * Math.exp(-(s - .24) * 6) * Math.sin((s - .24) * 19) : 0; haeng(mix(2.6, .42, f) + b, .06 * Math.sin(t * 5), t); zappel(t, 1.2); K.neck.rotation.set(-.62, 0, .08 * pan); K.root.rotation.x = -.12; seilGanz(halten(1)); O.root.visible = true;
    fk = { ...fk, ...angst, open: Math.max(mk, s < .4 ? .9 : .15), ly: -.7, sweat: .6 }; look(1.5, mix(7.6, 6.9, p), mix(6.6, 6.0, p), 0, mix(2.6, 1.55, seg(s, 0, .4)), .9, 46); shake(t, a0 + .22, .28, .45);
  } else if (sh === 5) { // Kaesebrot: Ziege kaut dahinter
    haeng(.42, sw, t); seilGanz(halten(1, .03 * Math.sin(t * 9))); O.root.position.x = -.5; O.arms[1].rotation.set(-1.0 + .15 * Math.sin(s * 9), 0, .55); O.neck.rotation.set(.16, .05, .04 * Math.sin(s * 7)); seilGanz(welt(O.arms[0], 0, -.56, .12)); at(Z.g, 1.12, OB, -1.35, -.3); Z.k.rotation.set(.05 * Math.sin(t * 11), .15, .05);
    Z.brot.scale.setScalar(1 - .25 * p); fo = { ...fo, brow: 1, lid: .1 }; look(.55, 7.35, mix(7.3, 6.7, p), .3, 7.65, 0, 46);
  } else if (sh === 6) { // Die Ziege!
    haeng(.42, .05 * Math.sin(t * 6), t, .7); seilGanz(halten(1)); K.neck.rotation.set(-.4, .15, .05 * pan); K.arms[1].rotation.set(-.35, 0, 2.75 + .2 * Math.sin(t * 16)); K.arms[0].rotation.set(-.3, 0, -1.3 + .2 * pan);
    fk = { ...fk, wide: .8, brow: -.2, browY: .8, ly: -.8, lx: .3, sweat: .7 }; look(-.6, 2.9, mix(6.6, 6.0, p), .05, 2.1, .9, 46);
  } else if (sh === 7) { // Ja, ja: Augen zu, Ziege geht ans Seil
    haeng(.42, sw, t); const g = seg(s, 0, d * .55, E.lin), b = seg(s, d * .5, d * .72, E.io); seilGanz(halten2()); O.arms[0].rotation.set(-.25, 0, -.95 - .25 * Math.sin(s * 8)); O.neck.rotation.set(-.14, -.42, .05); at(Z.g, mix(2.4, ZX, g), OB, mix(-.6, .16, g), -PI / 2 - .05); Z.legs.forEach((l, i) => l.rotation.x = .5 * Math.sin(s * 16 + (i % 3 ? PI : 0)) * (g < 1 ? 1 : 0)); Z.k.rotation.set(1.0 * b, .16 * b, 0); if (s > d * .72) kauen(t, 1.4); else kauen(t, .4);
    fo = { ...fo, blink: 1, brow: -.5, browY: .7, smile: .3, lx: -.5 }; look(.25, 7.5, mix(8.3, 7.7, p), .1, 7.45, 0, 46);
  } else if (sh === 8) { // Ziege am Seil, gross
    const P = halten2(); haeng(.42, .03 * pan, t); seilGanz(P); O.neck.rotation.set(-.14, -.42, .05); at(Z.g, ZX, OB, .16, -PI / 2 - .05); Z.k.rotation.set(1.0 + .09 * Math.sin(t * 22), .16, .06 * Math.sin(t * 11)); kauen(t, 1.7); fasern.forEach((f, i) => { const k = seg(s, .12 + i * .22, .2 + i * .22); f.visible = k > 0; at(f, P.x + .06 + .12 * (i - 2) * k, OB + .42 + .06 * (i % 2), .5, 0, .3, -(i - 2) * .5 * k); });
    fo = { ...fo, blink: 1, brow: -.5, browY: .7, open: 0 }; look(-1.1, 7.3, mix(4.7, 4.0, p), -.05, 6.95, .2, 46); [.12, .34, .56, .78].forEach(q => shake(t, a0 + q, .06, .18));
  } else if (sh === 9) { // Sag einfach Entschuldigung
    haeng(.42 + .03 * pan, .07 * Math.sin(t * 7), t); zappel(t, .8); K.neck.rotation.set(-.35, 0, .06 * pan); seilGanz(halten2()); O.neck.rotation.set(.1, -.2, .05 * Math.sin(s * 8)); O.arms[0].rotation.set(-.5, 0, -1.5 - .25 * Math.sin(s * 9)); at(Z.g, ZX, OB, .16, -PI / 2 - .05); Z.k.rotation.set(1.0 + .09 * Math.sin(t * 22), .16, 0); kauen(t, 1.7);
    fk = { ...fk, ...angst, open: .35, ly: -.8, sweat: .8 }; fo = { ...fo, blink: 0, lid: .4, brow: .3 }; look(.75, 4.4, mix(12.3, 11.5, p), .22, 3.95, 0, 47);
  } else if (sh === 10) { // Lieber falle ich runter
    haeng(.42, .05 * Math.sin(t * 5), t, .2); arme(.02 * pan); seilGanz(halten(1)); K.neck.rotation.set(-.1, -.35 + .2 * Math.sin(s * 6), .05);
    fk = { ...fk, brow: 1, lid: .12, lx: -.5, ly: -.2, smile: -1 }; look(.4, 2.2, mix(5.8, 4.9, p), .02, 2.0, .9, 46);
  } else if (sh === 11) { // Riss: er schreit weiter, obwohl er laengst steht
    const f = seg(s, .1, .26, E.in), sq = s > .26 ? Math.sin((s - .26) * 22) * Math.exp(-(s - .26) * 7) : 0; at(K.root, 0, .42 * (1 - f), KZ); K.root.scale.set(1 + .08 * sq, 1 - .12 * sq, 1); K.legs.forEach((l, i) => l.rotation.x = f < 1 ? .5 * Math.sin(t * 20 + i * PI) : 0); zappel(t, 1.3); K.neck.rotation.set(-.12, 0, .07 * pan); O.root.visible = false;
    { const x = E.in(seg(s, 0, .3, E.lin)), q = welt(K.tor, 0, .5, -.36); legSeil(0, [q, V(q.x + .1, q.y + mix(2.2, .5, x), q.z - .15), V(q.x + mix(.05, .7, x) + .1 * Math.sin(t * 20), q.y + mix(5, .1, x), q.z + .1 * x)]); }
    fk = { ...fk, blink: 1, brow: -1, browY: .8, open: .95, sweat: .5 }; look(.3, 2.0, mix(6.4, 6.0, p), .05, 1.75, .9, 46); shake(t, a0, .16, .25); shake(t, a0 + .26, .12, .3); puff(s - .26, 0, .55, 1.4, 1, .6, 0xf4f8fb);
  } else if (sh >= 12 && sh <= 15) fels(sh, s, d, p, t, a0, mk, pan, f => fk = { ...fk, ...f }, f => fo = { ...fo, ...f });
  else { // Oben: wo ist das Seil?
    dunst(t, -30, 0); K.root.visible = false; const w = cap('WO IST EIGENTLICH').t0, e = cap('DAS SEIL?').t1, q = seg(t, w - .2, w + .1), z = seg(t, e - .1, e + .15); at(O.root, -.55, OB, -.25, .1); at(Z.g, 1.05, OB, -.55, -.35); O.arms[0].rotation.set(mix(-.3, -1.5, q), 0, mix(-.5, -.1, q)); O.arms[1].rotation.set(mix(-1.05, -1.0, q), 0, mix(-.3, .9, q)); O.neck.rotation.set(mix(.15, .3, q) - .2 * z, mix(.05, -.25, q) + .8 * z, .05 * q);
    const le = 2.6 * (1 - seg(t, a0 + .2, e + .42, E.lin)), m = welt(Z.k, 0, .3, .86), rp = t > e + .55; if (le > .05) legSeil(1, [V(m.x, m.y + .02, m.z - .2), m, V(m.x - .12 + .1 * Math.sin(t * 9), m.y - .3 * Math.min(1, le), m.z + .1), V(m.x - .2 + .22 * Math.sin(t * 7), Math.max(OB - 1.4, m.y - .1 - le), m.z + .14)]);
    kauen(t, rp ? 0 : 1.4); const rb = seg(t, e + .55, e + .68, E.back) * (1 - seg(t, e + .95, e + 1.1)); Z.k.rotation.set(-.25 * rb, .1, .03 * Math.sin(t * 5)); if (rp) { Z.kf.rotation.x = .75 * rb; Z.au.flat().forEach(o => o.scale.y = 1 + .35 * rb); } Z.g.scale.set(1 + .06 * rb, 1 - .05 * rb, 1);
    fo = { ...fo, brow: mix(.1, -.5, q), browY: q * .6, lid: .3 * (1 - z), wide: z * .8, lx: mix(.1, -.6, q) + 1.4 * z, ly: mix(.5, .7, q) - .7 * z, smile: q ? -.3 : .8, smirk: q ? 0 : 1 }; look(.32, 7.3, mix(7.5, 6.9, p), .25, 7.5, 0, 46);
  }
  if (K.root.visible) K.face(fk); if (O.root.visible) O.face(fo);
}
function fels(sh, s, d, p, t, a0, mk, pan, FK, FO) {
  at(K.root, 0, 0, KZ); O.arms[1].rotation.set(-.1, 0, .3); at(O.root, -.12, OB, -.2, .06); O.neck.rotation.x = .3; FO({ open: 0, ly: .8 }); at(Z.g, 1.6, OB, -.5, -.6);
  const ende = () => { const q = welt(K.tor, 0, .5, -.36); legSeil(0, [q, V(q.x + .35, q.y + .1, q.z), V(q.x + .62, q.y - .45, q.z + .05), V(q.x + .7, q.y - 1.0, q.z + .1)]); }; ende();
  if (sh === 12) { // Oh, der Boden
    const f = seg(s, 0, .7); dunst(t, mix(.95, -.35, f), 1); const tr = seg(s, d * .55, d * .7) * (1 - seg(s, d * .85, d)); K.legs[0].rotation.x = -.5 * Math.abs(Math.sin(s * 9)) * seg(s, .7, .8); K.arms.forEach((m, i) => m.rotation.set(-.2, 0, (i ? 1 : -1) * mix(1.7, .35, seg(s, .2, .6)))); K.neck.rotation.set(mix(-.1, .42, seg(s, .25, .5)), 0, .06); FK({ blink: s < .18 ? 1 : 0, wide: .5, brow: -.5, browY: .7, ly: .8 * seg(s, .2, .4), smile: 0 }); look(.4, 2.35, mix(6.2, 5.8, p), .05, 1.35, .9, 46);
  } else if (sh === 13) { // Triumph
    dunst(t, -.35, 1); const j = Math.abs(Math.sin(s * 8.2)); K.root.position.y = .38 * j; K.root.rotation.y = .3 * Math.sin(s * 8.2); K.arms.forEach((m, i) => m.rotation.set(-.3, 0, (i ? 1 : -1) * (2.5 + .3 * Math.sin(s * 16)))); K.legs.forEach((l, i) => l.rotation.x = (i ? .5 : -.4) * j); K.neck.rotation.set(-.12, 0, .1 * Math.sin(s * 8.2)); ende(); FK({ brow: .5, browY: .6, smile: 1, open: Math.max(mk, .12), ly: -.4, blink: 0 }); look(-.3, 1.5, mix(6.3, 5.8, p), .02, 1.6, .9, 46);
  } else if (sh === 14) { // Nebel weg, Kamera weit zurueck
    const f = seg(s, .1, .9), z = seg(s, .25, 1.55, E.io), D = 5.6 * Math.pow(36 / 5.6, z), h = 1 - seg(s, .35, .5); dunst(t, mix(-.35, -5, f), 1 - f); const j = Math.abs(Math.sin(s * 8.2)) * h; K.root.position.y = .3 * j; K.arms.forEach((m, i) => m.rotation.set(-.2, 0, (i ? 1 : -1) * mix(1.5, 2.5, h))); K.neck.rotation.set(.45 * (1 - h), 0, 0); ende(); FK({ open: .25 * h, wide: 1 - h, smile: 1 - 2 * (1 - h), brow: -.7 * (1 - h), ly: .8 * (1 - h), blink: 0 });
    stein.forEach((b, i) => { const k = s - .75 - i * .13; b.visible = k > 0; const fa = 9 * k * k; at(b, -1.1 + .1 * i + .5 * k * (i % 2 ? -1 : .3), Math.max(-33.8, -.2 - fa), 1.7 + .5 * k, k * 5, k * 7); b.scale.setScalar(1.5); });
    look(mix(-.2, 5.4, z), mix(1.6, 10, z), D, mix(.02, .6, z), mix(1.5, -5.4, z), .5, mix(46, 47, z));
  } else { // Entschuldigung?
    dunst(t, -30, 0); const kn = Math.sin(t * 38) * .06; K.legs.forEach((l, i) => l.rotation.set(0, 0, (i ? -1 : 1) * (.1 + kn))); K.root.position.x = .02 * Math.sin(t * 38); K.arms.forEach((m, i) => m.rotation.set(-.9, 0, (i ? -1 : 1) * .5)); K.neck.rotation.set(-.42, 0, .1 * seg(s, .2, .5)); K.root.rotation.x = -.06; ende(); FK({ ly: -.7, wide: .7, brow: -1, browY: .9, smile: .2, sweat: .3 + .6 * p, blink: 0 }); look(mix(1.5, 1.3, p), mix(6.6, 6.3, p), mix(5.4, 5.0, p), .1, .95, .9, 47);
  }
}
start(pose);
