// Folge 5: Ein Aufzug. Die echte Tuer ist hinten (z=-2), vorne (z=2) haengt nur eine Blende vor der Wand. Kubi haelt die Blende fuer die Tuer.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, sit, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, SKIN = 0xe9a877;
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const bild = (w, h, tex, basic) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex }) : M(0xffffff, { map: tex }));

// ---------- Kabine ----------
const WAND = 0xf0b866, LEISTE = 0xb5653a, STAHL = 0x9fb4cc, STAHL2 = 0x86a0bd;
const kabine = grp(), hinten = grp(), vorn = grp(), linksW = grp(), rechtsW = grp(); scene.add(kabine, hinten, vorn, linksW, rechtsW);
kabine.add(box(4.1, .3, 4.1, 0x6b3a5e, 0, -.15, 0, 0), box(4.1, .2, 4.1, 0xfff2dc, 0, 4.6, 0, 0));
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { const f = box(1, .02, 1, 0x83496f, -1.5 + i, .005, -1.5 + j, 0); f.castShadow = false; kabine.add(f); }
{ const m = new THREE.MeshBasicMaterial({ color: 0x2b2140 }); for (const z of [2.06, -2.2]) { const b = box(9, 4, .04, m, 0, 6.5, z, 0); b.castShadow = false; kabine.add(b); } }
const lampe = new THREE.MeshBasicMaterial({ color: 0xffffff }); kabine.add(box(1.6, .06, 1.6, lampe, 0, 4.48, 0, .02));
const seite = (g, x) => { g.add(box(.1, 4.5, 4, WAND, x, 2.25, 0, 0), box(.14, .3, 4, LEISTE, x, .15, 0, .02)); const s = Math.sign(x); for (const z of [-1, 0, 1]) g.add(box(.13, 4.5, .06, 0xe0a24e, x, 2.25, z, 0)); g.add(box(.1, .1, 3.4, 0xe8edf5, x - s * .16, 1.35, 0, .04)); };
seite(linksW, -2); seite(rechtsW, 2);
const wandstueck = (g, z) => { for (const s of [-1, 1]) g.add(box(1.02, 4.5, .1, WAND, s * 1.46, 2.25, z, 0), box(1.02, .3, .14, LEISTE, s * 1.46, .15, z, .02), box(.1, 3.45, .16, 0xe8edf5, s * .98, 1.72, z, .02)); g.add(box(1.92, 1.05, .1, WAND, 0, 3.97, z, 0), box(2.06, .1, .16, 0xe8edf5, 0, 3.45, z, .02)); };
wandstueck(hinten, -1.95); wandstueck(vorn, 1.95);
// echte Tuer
const fl = [-1, 1].map(s => { const g = grp(box(.95, 3.4, .08, STAHL, 0, 1.7, 0, .01), box(.6, 2.6, .03, STAHL2, 0, 1.75, .045, .01)); hinten.add(g); return g; });
const tuer = o => fl.forEach((g, i) => g.position.set((i ? 1 : -1) * (.475 + .93 * o), 0, -2.06));
// Anzeige ueber der Tuer, Knoepfe daneben, Strichliste
const aT = canvasTex(512, 256, () => { }); let aW = ''; const anzeige = (w, c = '#ffb02e') => { if (w + c === aW) return; aW = w + c; const g = aT.g; g.fillStyle = '#1b1230'; g.fillRect(0, 0, 512, 256); g.fillStyle = c; g.font = '200px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, 256, 138); aT.needsUpdate = true; };
hinten.add(box(1.16, .62, .1, 0x2a2d3d, 0, 3.97, -1.88, .04), at(bild(1.06, .53, aT, true), 0, 3.97, -1.82));
hinten.add(box(.5, 1.3, .06, 0xe8edf5, 1.5, 1.95, -1.88, .04)); for (let i = 0; i < 4; i++) { const k = cyl(.13, .13, .06, i ? 0xffffff : 0xff4d4d); hinten.add(at(k, 1.5, 1.5 + i * .3, -1.84, 0, PI / 2)); }
const lT = canvasTex(512, 768, (g, w, h) => { g.fillStyle = '#fff7e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#d81f2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '150px Mark'; g.fillText('STUNDE', w / 2, 130, 450); g.lineWidth = 44; g.lineCap = 'round'; g.strokeStyle = '#d81f2a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(130 + i * 125, 280); g.lineTo(115 + i * 130, 660); g.stroke(); } });
hinten.add(at(bild(.8, 1.2, lT), -1.47, 2.6, -1.885, 0, 0, .05));
// falsche Tuer vorne: Blende, dahinter Ziegel
const blende = grp(box(1.9, 3.38, .08, STAHL, 0, 0, 0, .01), box(.04, 3.36, .1, 0x4a5a70, 0, 0, 0, 0), box(.6, 2.6, .12, STAHL2, -.47, 0, 0, .01), box(.6, 2.6, .12, STAHL2, .47, 0, 0, .01)); scene.add(blende);
const zT = canvasTex(1024, 1800, (g, w, h) => { g.fillStyle = '#e8c9a8'; g.fillRect(0, 0, w, h); const c = ['#c9583c', '#b84c33', '#d4664a', '#bf5238']; for (let r = 0; r < 15; r++) for (let i = -1; i < 5; i++) { g.fillStyle = c[Math.floor(rnd(r * 7 + i) * 4)]; g.beginPath(); g.roundRect(i * 256 + (r % 2) * 128 + 8, r * 120 + 8, 240, 104, 10); g.fill(); } });
vorn.add(at(bild(1.92, 3.42, zT), 0, 1.71, 1.98, PI)); const schild = makeSign(1.0, .54, ['NUR EINE', 'WAND']); vorn.add(at(schild, 0, 3.1, 1.9, PI, 0, .04));
const kabel = [0xff4d4d, 0xffd23f, 0x40a4ff].map((c, i) => { const g = grp(box(.07, .75, .07, c, 0, -.37, 0, .02), box(.05, .1, .05, 0xffc46b, 0, -.78, 0, 0)); at(g, .62 + i * .13, 3.42, 1.84); vorn.add(g); return g; });
const funken = [...Array(16)].map(() => { const b = box(.1, .1, .1, new THREE.MeshBasicMaterial({ color: 0xfff27a }), 0, 0, 0, 0); b.castShadow = false; scene.add(b); return b; });
const spruehen = (k, x, y, z) => funken.forEach((b, i) => { b.visible = k > 0 && k < 1; const a = rnd(i) * 6.28, v = .5 + rnd(i + 9); b.position.set(x + Math.cos(a) * v * k * 1.3, y + Math.sin(a) * v * k - k * k * 1.6, z - .1 - k * rnd(i + 4)); b.scale.setScalar(1.4 * (1 - k) + .1); });

// ---------- Stockwerke ----------
const flur = grp(), dach = grp(), schacht = box(12, 9, .2, 0x2b2140, 0, 3, -3.2, 0); scene.add(flur, dach, schacht);
flur.add(box(9, .2, 5, 0xd99a5b, 0, -.12, -4.6, 0), box(9, 6, .2, 0x7ed0a4, 0, 3, -7, 0), box(1.4, 2.8, .1, 0x3f6fc4, .25, 1.4, -6.85, .03), box(.14, .14, .14, 0xffd23f, .75, 1.35, -6.78, .05), box(1.0, .06, .5, 0xd23a4e, .25, .02, -6.4, .02));
flur.add(cyl(.3, .22, .5, 0xff7a59, -1.05, .25, -5.6)); for (let i = 0; i < 6; i++) flur.add(at(box(.24, 1.0, .1, 0x2f9e5f, 0, 0, 0, .04), -1.05 + Math.sin(i * 1.05) * .25, .9 + rnd(i) * .3, -5.6 + Math.cos(i * 1.05) * .2, i, .0, Math.sin(i * 1.05) * -.45));
const him = new THREE.MeshBasicMaterial({ color: 0x5cc8ff }), sonne = cyl(1.1, 1.1, .1, new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); dach.add(box(40, 30, .2, him, 0, 8, -16, 0), at(sonne, 1.5, 5.0, -15, 0, PI / 2), box(14, .2, 9, 0xffdf9a, 0, -.12, -6.6, 0), box(14, .9, .3, 0xffffff, 0, .4, -11, .05));
{ const p = grp(); for (let i = 0; i < 6; i++) p.add(box(.3 - i * .02, .55, .3 - i * .02, i % 2 ? 0xa8713f : 0x94602f, i * i * .012, .25 + i * .5, 0, .05)); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, b = grp(at(box(.9, .1, .34, i % 2 ? 0x35b56a : 0x2a9d58, 0, 0, 0, .04), .45, 0, 0), at(box(.7, .1, .28, 0x35b56a, 0, 0, 0, .04), 1.05, -.24, 0, 0, 0, -.7)); p.add(at(b, .4, 3.1, 0, a, 0, 0)); } dach.add(at(p, -.28, 0, -4.6)); }
{ const l = grp(at(box(.9, .12, 1.7, 0xff5a7a, 0, .45, 0, .04), 0, 0, 0), at(box(.9, .12, 1.0, 0xff5a7a, 0, .85, -1.05, .04), 0, 0, 0, 0, .75), box(.1, .45, .1, 0xffffff, -.35, .2, .6, .02), box(.1, .45, .1, 0xffffff, .35, .2, .6, .02)); dach.add(at(l, .95, 0, -5.4, -.35)); const s = grp(cyl(.05, .05, 3, 0xffffff, 0, 1.5, 0), cyl(.1, 1.35, .5, 0xffd23f, 0, 3.0, 0, 8)); dach.add(at(s, 1.75, 0, -6.2, 0, 0, .08)); }

// ---------- Figuren und Requisiten ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
const band = grp(box(1.32, .17, 1.2, 0xff4d4d, 0, .97, 0, .04), box(.1, .5, .16, 0xff4d4d, -.7, .75, -.3, .03)); K.neck.add(band);
O.neck.add(box(1.36, .24, 1.26, 0x4a6b52, 0, 1.24, 0, .1), box(1.1, .1, .5, 0x3b5642, 0, 1.16, .72, .04)); O.tor.add(box(1.0, .2, .66, 0xffa63f, 0, .72, 0, .08));
const keks = grp(at(cyl(.27, .27, .1, 0xd79a52, 0, 0, 0, 24), 0, 0, 0, 0, PI / 2)); [[-.1, .1], [.1, .06], [-.02, -.12], [.13, -.1], [-.15, -.05]].forEach(([x, y]) => keks.add(box(.08, .08, .14, 0x5a3318, x, y, 0, .02))); scene.add(keks);
const tuete = grp(box(.85, .95, .55, 0xc98f55, 0, .47, 0, .02), box(.87, .08, .57, 0xb57c43, 0, .92, 0, .01), at(box(.2, 1.15, .2, 0xe0a050, 0, 0, 0, .09), -.22, 1.15, 0, 0, 0, .15), at(box(.16, .8, .16, 0xeaf5df, 0, 0, 0, .06), .1, 1.1, .05, 0, 0, -.12), at(box(.3, .5, .1, 0x3fae5a, 0, 0, 0, .04), .14, 1.55, .05, 0, 0, -.15), box(.26, .26, .26, 0xff4d4d, .27, 1.03, .1, .1), at(box(.6, .1, .5, 0xffffff, 0, 0, 0, .02), .05, 1.0, -.1, 0, 0, .1)); scene.add(tuete);
const brot = grp(at(box(.24, .95, .24, 0xe0a050, 0, 0, 0, .1), 0, 0, 0)); scene.add(brot);
const poempel = grp(box(.09, 1.2, .09, 0xc98f55, 0, .75, 0, .03), cyl(.09, .32, .28, 0xd23a4e, 0, .05, 0)); scene.add(poempel);
const krume = [...Array(12)].map(() => { const b = box(.08, .08, .08, 0xd79a52, 0, 0, 0, .01); scene.add(b); return b; });

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xfff6ea, 0xb08aa0, 1.9), sun = new THREE.DirectionalLight(0xfff4e0, 1.6), pl = new THREE.PointLight(0xffffff, 0, 14, 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target, pl);
{ const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = .5; c.far = 40; c.updateProjectionMatrix(); }
kabine.traverse(o => { if (o.position.y > 4) o.castShadow = false; });

const SH = TL.S, extra = [flur, dach, keks, tuete, brot, poempel, ...funken, ...krume];
function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const a0 = SH[sh], a1 = SH[sh + 1], s = t - a0, d = a1 - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), rueck = sh === 9;
  extra.forEach(o => o.visible = false); reset(K); reset(O); dust.visible = false; keks.scale.setScalar(1); keks.rotation.set(0, 0, 0); at(poempel, 0, 0, 0); at(tuete, 0, 0, 0);
  hinten.visible = schacht.visible = !rueck; linksW.visible = sh !== 8; rechtsW.visible = true; vorn.visible = rueck || sh === 8; schild.visible = rueck; kabel.forEach(k => k.visible = rueck); blende.visible = sh === 8; at(blende, 0, 1.7, 1.93); band.visible = sh >= 4; O.root.visible = sh > 0; K.root.visible = true; K.arms.forEach(a => a.scale.set(1, 1, 1));
  tuer(0); anzeige('3'); kabel.forEach((k, i) => k.rotation.set(0, 0, .1 * Math.sin(t * 5 + i))); scene.background = new THREE.Color(0x2b2140);
  hemi.color.set(0xfff6ea); hemi.intensity = 1.9; sun.color.set(0xfff4e0); sun.intensity = 1.6; sun.position.set(-2.5, 9, 7); sun.target.position.set(0, 1, -.5); pl.intensity = 0; lampe.color.set(0xffffff);
  let fk = { smile: -.4, open: mk, brow: .6, blink: blinkAt(t, [7.0, 14.1, 24.0, 28.4]) }, fo = { smile: -.2, open: mo, lid: .38, brow: .05, blink: blinkAt(t, [6.6, 9.4, 13.4, 17.9, 19.6, 24.3, 28.8]) };
  const rot = () => { const f = .8 + .2 * Math.sin(t * 7); hemi.color.set(0xffaa9e); hemi.intensity = 1.25 * f + .3; sun.color.set(0xff9c8c); sun.intensity = .9; pl.color.set(0xff3b30); pl.position.set(0, 3.9, 1.6); pl.intensity = 7 * f; lampe.color.set(0xff4d42); anzeige('?!', '#ff4d42'); };

  if (sh === 0) { // haemmert gegen die Kamera
    const h = i => Math.max(0, Math.sin(t * 13 + i * PI)), z = 1.0; K.root.position.set(0, 0, z); K.arms.forEach((a, i) => a.rotation.set(-2.05 - .35 * h(i), 0, (i ? -1 : 1) * -.32)); K.neck.rotation.set(-.05, Math.sin(t * 3.4) * .16, Math.sin(t * 13) * .07); K.body.position.z = .08 * Math.sin(t * 13);
    fk = { ...fk, open: Math.max(mk, .2), wide: .8, brow: -.7, browY: .8, sweat: .3 + .5 * p, lx: Math.sin(t * 3.4) * .3 }; anzeige(s < 1.0 ? '1' : s < 1.9 ? '2' : '3'); look(.05, 2.25, mix(5.5, 5.0, p), 0, 1.98, .6, 47); for (let k = 0; k < 6; k++) shake(t, .06 + k * .483, .06, .3);
  } else if (sh === 1) { // hinter ihm geht die Tuer auf
    const o = seg(s, .55, .95, E.out), g = seg(s, .85, 1.95, E.lin), fz = s > 2.1; flur.visible = true; tuer(o); const h = i => fz ? 0 : Math.max(0, Math.sin(t * 13 + i * PI));
    K.root.position.set(-.62, 0, 1.0); K.arms.forEach((a, i) => a.rotation.set(fz ? -1.7 : -2.05 - .35 * h(i), 0, (i ? -1 : 1) * -.25)); K.neck.rotation.set(-.04, fz ? .35 * seg(s, 2.45, 2.7) : Math.sin(t * 4) * .1, fz ? 0 : Math.sin(t * 13) * .06);
    fk = { ...fk, open: Math.max(mk, fz ? .05 : .15), wide: fz ? 1 : .6, brow: -.7, browY: fz ? 1 : .6, sweat: .8, lx: fz ? .9 : 0 };
    O.root.position.set(mix(.1, .72, g), 0, mix(-4.6, -.35, g)); if (g < 1) walk(O, t * 11, .8); O.arms[0].rotation.set(-1.25, 0, .25); tuete.visible = true; tuete.position.set(O.root.position.x - .1, .38 + O.body.position.y, O.root.position.z + .62); tuete.scale.setScalar(.7); if (s > 2.0) O.arms[1].rotation.set(-2.6 + .25 * Math.sin(t * 14), 0, .35);
    fo = { ...fo, smile: .5, lid: .2 }; look(.12, 2.5, mix(7.7, 7.2, p), .02, 2.02, 0, 45);
  } else if (sh === 2) { // packt ihn und schuettelt ihn
    flur.visible = true; tuer(1); const w = Math.sin(t * 17), g = seg(s, 0, .2, E.back); K.root.position.set(mix(-.95, -.68, g), 0, .55); K.root.rotation.y = .85; K.arms.forEach((a, i) => { a.rotation.set(-1.5 + .12 * w, 0, (i ? -1 : 1) * .05); a.scale.y = 1.12; }); K.neck.rotation.set(0, -.3, .05 * w);
    O.root.position.set(.78, 0, .3); O.root.rotation.y = -.35; O.body.rotation.set(.0, .05 * w, .1 * w); O.neck.rotation.set(.1 * w, 0, -.12 * w); tuete.visible = true; at(tuete, 1.2, 0, 1.25, -.2); tuete.scale.setScalar(.8); fk = { ...fk, wide: .8, brow: -.8, browY: .9, sweat: .7, open: Math.max(mk, .1), lx: .5 }; fo = { ...fo, lid: 0, wide: .5, smile: -.7, open: .12, browY: .4 };
    look(-.1, 2.45, mix(7.2, 6.8, p), .04, 1.95, 0, 45); shake(t, a0 + .05, .08, .35);
  } else if (sh === 3) { // der Alte zeigt auf die Tuer
    flur.visible = true; tuer(1 - seg(s, d - .75, d - .1, E.io)); O.root.position.set(.62, 0, .2); O.root.rotation.y = -.15; breathe(O, t); const z = seg(s, .75, 1.0, E.back), n = Math.sin(t * 12) * .06 * z; O.arms[0].rotation.set(.75 * z, 0, -.1 - 1.2 * z + n); O.neck.rotation.set(0, key(s, [[.7, 0], [.95, -.45], [1.5, -.45], [1.8, 0]]), .04); K.root.visible = false;
    fo = { ...fo, brow: .35, lid: .3, lx: key(s, [[.7, 0], [.95, -.8], [1.5, -.8], [1.8, 0]]) }; look(.3, 2.4, mix(6.6, 6.2, p), .22, 2.05, 0, 44);
  } else if (sh === 4) { // Retterpose
    const j = seg(s, .1, .35, E.back), a = seg(s, .55, .75, E.back); K.root.position.set(-.55, .22 * Math.sin(PI * seg(s, .5, .85, E.lin)), 1.0); band.position.y = 1.2 * (1 - j); K.arms[1].rotation.set(0, 0, .1 + 2.25 * a); K.arms[0].rotation.set(-.3, 0, -.7); K.neck.rotation.set(-.05, .1, .06 * Math.sin(t * 9)); O.root.position.set(.85, 0, -.35); breathe(O, t); O.neck.rotation.set(0, -.25, .06);
    fk = { ...fk, brow: 1, smile: .9, smirk: 1 }; fo = { ...fo, lid: .5, lx: s > .9 ? 0 : -.7 }; tuete.visible = true; at(tuete, 1.25, 0, .75, -.2); tuete.scale.setScalar(.8); look(.0, 2.1, mix(7.2, 6.6, seg(s, 0, .4)), .05, 2.1, 0, 45); shake(t, a0 + .85, .06, .25);
  } else if (sh === 5) { // ein Keks. Dahinter isst der Alte Baguette
    K.root.position.set(-.5, 0, .9); const v = seg(s, .05, .35, E.back); K.arms.forEach((a, i) => a.rotation.set(-1.45 * v, 0, (i ? -1 : 1) * .38 * v)); keks.visible = true; keks.position.set(-.5, mix(.8, 1.36, v) + .02 * Math.sin(t * 20), 1.62); keks.rotation.set(-.15, .15 * Math.sin(t * 3), 0); K.neck.rotation.set(.1, .05 * Math.sin(t * 5), .05 * Math.sin(t * 7));
    fk = { ...fk, brow: -.8, browY: .3, wide: .3, ly: s < 1.2 ? .7 : 0, sweat: .5 }; O.root.position.set(.84, 0, -.2); O.arms[0].rotation.set(-2.0, 0, .3); tuete.visible = true; at(tuete, 1.22, 0, .95, -.2); tuete.scale.setScalar(.85); fo = { ...fo, open: .15 + .15 * Math.max(0, Math.sin(t * 16)), lid: .42, lx: -.5 };
    brot.visible = true; at(brot, .62, 1.52 + .04 * Math.sin(t * 16), .72, 0, 1.1, .25); look(.05, 2.3, mix(7.0, 6.5, p), .03, 1.95, 0, 44);
  } else if (sh === 6) { // die Tuer geht auf: Dachterrasse
    dach.visible = true; schacht.visible = false; const o = seg(s, .05, .5, E.out); tuer(o); anzeige('4'); K.root.position.set(-1.02, 0, .55); K.root.rotation.y = .1; K.arms.forEach((a, i) => a.rotation.set(-1.2, 0, (i ? -1 : 1) * .4)); keks.visible = true; keks.position.set(-.96, 1.22, 1.22); const u = seg(s, 1.1, 1.4); K.neck.rotation.set(0, .55 * u, 0);
    O.root.position.set(1.08, 0, .1); O.root.rotation.y = -.2; const z = seg(s, .35, .6, E.back); O.arms[0].rotation.set(.6 * z, 0, -.1 - 1.3 * z + .06 * Math.sin(t * 12)); O.neck.rotation.set(0, -.3 * z, .03); fk = { ...fk, open: .45 * u, wide: u, brow: -.5, browY: u, lx: .8 * u }; fo = { ...fo, lid: .15, smile: .5, brow: 0, browY: .4, lx: -.6 * z }; pl.color.set(0xfff0b0); pl.position.set(0, 2.6, -2.6); pl.intensity = 9 * o; look(.02, 2.6, mix(8.7, 8.2, p), .02, 2.2, 0, 45);
  } else if (sh === 7) { // stellt sich davor
    dach.visible = true; schacht.visible = false; tuer(1 - seg(s, d - .5, d - .05, E.in)); anzeige('4'); const g = seg(s, 0, .22, E.back), w = Math.sin(t * 9); K.root.position.set(mix(-.8, -.3, g), .12 * Math.abs(Math.sin(t * 7)) * (s < 2.8), mix(.6, -.95, g)); K.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (1.45 + .3 * w * (i ? 1 : -1)))); K.neck.rotation.set(.02, .1 * Math.sin(t * 5), .06 * w);
    fk = { ...fk, wide: .7, brow: .9, browY: .2, open: Math.max(mk, .05), sweat: .5 }; O.root.position.set(1.15, 0, .8); const q = seg(s, 1.5, 1.9); O.root.rotation.y = mix(-1.1, -.1, q); O.neck.rotation.set(0, mix(-.4, 0, q), .05 * q); fo = { ...fo, lid: mix(.2, .55, q), lx: mix(-.8, 0, q), smile: -.6 }; pl.color.set(0xfff0b0); pl.position.set(0, 2.6, -2.6); pl.intensity = 9; look(.08, 2.7, mix(8.4, 7.9, p), .08, 2.2, 0, 45); shake(t, a0 + .18, .06, .25);
  } else if (sh === 8) { // von der Seite: Poempel an der falschen Tuer
    const zug = seg(s, .1, 1.7), los = seg(s, d - .22, d, E.in), w = Math.sin(t * 38) * .025 * zug; vorn.visible = true; const zz = 1.93 - .9 * los; blende.position.set(0, 1.7, zz); blende.rotation.x = -.25 * los; hinten.visible = true; tuer(0); anzeige('3');
    poempel.visible = true; at(poempel, 0, 1.45, zz - .18, 0, -PI / 2); K.root.position.set(-.05, 0, .28 - 1.0 * los + w); K.root.rotation.y = -.28; K.body.rotation.x = -.18 * zug - .5 * los; K.arms.forEach((a, i) => { a.rotation.set(-1.5 + .15 * zug, 0, (i ? -1 : 1) * .25); a.scale.y = 1.15; }); K.legs[1].rotation.x = -.45 * zug; K.legs[0].rotation.x = .2 * zug; K.neck.rotation.set(-.08, -.55, w * 2);
    fk = { ...fk, brow: 1, smile: -1, blink: s > 1.55 && los < .1 ? 1 : 0, open: Math.max(mk, los * .8), wide: los, sweat: zug }; O.root.position.set(.35, 0, -1.25); O.root.rotation.y = -.75; O.arms[0].rotation.set(-1.1, 0, .5); O.arms[1].rotation.set(-1.1, 0, -.5); fo = { ...fo, lid: .5, lx: .5, smile: -.6 };
    sun.position.set(-7, 9, 1); look(mix(-7.9, -7.4, p), 2.35, .3, 0, 1.95, .52, 45); shake(t, a1 - .2, .12, .3);
  } else if (sh === 9) { // Ziegel
    sun.position.set(2.5, 9, -7); const f = seg(s, .75, 1.05, E.io); blende.visible = true; at(blende, 0, mix(1.2, .06, seg(s, 0, .22, E.in)), mix(.4, .3, s < .22 ? s * 4 : 1), 0, mix(-.7, -PI / 2, seg(s, 0, .22, E.in))); blende.scale.set(1, 1, 1);
    K.root.position.set(1.05, .06, .6); K.root.rotation.y = mix(-.25, PI - .15, f); K.arms[0].rotation.set(-.15, 0, -.1); K.arms[1].rotation.set(-.15, 0, .1); poempel.visible = true; { const c = Math.cos(K.root.rotation.y), n = Math.sin(K.root.rotation.y); at(poempel, 1.05 + c * .62, 1.35, .6 - n * .62, 0, PI, 0); poempel.position.y = 1.5; } K.arms[1].rotation.x = -.1;
    fk = { ...fk, open: .1, wide: 1, brow: -.6, browY: .8, smile: -1, lx: s > 1.5 ? .4 : 0 }; O.root.position.set(-1.05, .06, .15); O.root.rotation.y = PI + .15; breathe(O, t); O.neck.rotation.z = .05; fo = { ...fo, lid: .5, brow: .1 };
    puff(s, 0, .1, .2, 1.6, .7, 0xffe9d0); kabel.forEach((k, i) => k.rotation.set(0, 0, .5 * Math.sin(t * 9 + i) * Math.exp(-s * .8))); spruehen(((s - .1) / .45), .75, 2.65, 1.75); if (s > 1.85) spruehen((s - 1.85) / .45, .75, 2.65, 1.75);
    if (s > 1.9 && Math.sin(t * 60) > .2) { hemi.intensity = .7; sun.intensity = .4; } look(0, 2.5, mix(-8.2, -7.7, p), 0, 2.15, 0, 45); shake(t, a0 + .2, .1, .35);
  } else if (sh === 10) { // Ruck, rotes Licht
    if (s > .12 && !(s < .5 && Math.sin(t * 70) > 0)) rot(); else { hemi.intensity = .5; sun.intensity = .3; } const j = Math.exp(-s * 4) * Math.sin(s * 28); K.root.position.set(-.72, .1 * Math.abs(j), .5); O.root.position.set(.72, .1 * Math.abs(j), .45); K.body.rotation.z = .16 * j; O.body.rotation.z = -.16 * j; K.arms.forEach((a, i) => a.rotation.set(-.2, 0, (i ? 1 : -1) * mix(1.3, .15, seg(s, .3, .7)))); O.arms.forEach((a, i) => a.rotation.set(-.2, 0, (i ? 1 : -1) * mix(1.3, .12, seg(s, .3, .7))));
    const h = 1 - seg(s, .5, .75); K.neck.rotation.set(-.3 * h, .15 * (1 - h), 0); O.neck.rotation.set(-.3 * h, -.25 * (1 - h), 0); fk = { ...fk, open: .3 * h, wide: h, brow: -.5, ly: -.8 * h, lx: .5 * (1 - h) }; fo = { ...fo, lid: .45 * (1 - h), wide: h, ly: -.8 * h, brow: .9 * (1 - h), smile: -1, lx: -.5 * (1 - h), open: Math.max(mo, .3 * h) }; look(.02, 2.4, mix(7.5, 7.0, p), 0, 2.05, 0, 45); shake(t, a0 + .02, .28, .6);
  } else if (sh === 11) { // hat ja recht behalten
    rot(); K.root.position.set(-.35, .1 * Math.abs(Math.sin(s * 6)) * (s < 1.1), 1.0); const a = seg(s, 0, .25, E.back); K.arms[0].rotation.set(-.35, 0, -.75); K.arms[1].rotation.set(-2.4 * a + .15 * Math.sin(t * 13), 0, .3); K.neck.rotation.set(-.07, .06 * Math.sin(t * 5), .08 * Math.sin(t * 7)); O.root.position.set(.95, 0, -.5); const n = seg(s, .7, 1.2); O.neck.rotation.set(.42 * n, 0, 0); O.arms[1].rotation.set(-.1, 0, .1);
    fk = { ...fk, brow: .7, smile: 1, smirk: 1, browY: .4 }; fo = { ...fo, lid: .6, smile: -1, brow: -.3 }; look(.1, 2.2, mix(5.9, 5.4, p), .06, 2.02, .4, 46);
  } else { // der letzte Keks
    rot(); K.root.position.set(-1.0, 0, .55); O.root.position.set(1.02, 0, .5); sit(K, t); sit(O, t); K.root.rotation.y = .3; O.root.rotation.y = -.25; const gr = seg(s, .3, .5, E.out), mu = seg(s, .5, .72), weg = s > .86, sch = seg(s, .86, 1.0);
    K.arms[1].rotation.set(-1.3 + 1.0 * seg(s, 1.0, 1.3), 0, .1); O.arms[0].rotation.set(mix(-.6, -1.45, gr) - .75 * mu * (1 - seg(s, 1.0, 1.25)) + 1.2 * seg(s, 1.0, 1.25), 0, mix(-.35, .25, mu)); keks.visible = !weg; keks.position.set(mix(-.22, .92, mu), mix(1.05, 1.36, mu), mix(1.35, 1.3, mu)); keks.scale.setScalar(s > .74 ? .7 : 1);
    if (s > .72) krume.forEach((b, i) => { const k = s - .74 - rnd(i) * .2; b.visible = k > 0 && k < .9; b.position.set(.92 + (rnd(i + 3) - .5) * k * 2.2, Math.max(.05, 1.4 + k * .8 - k * k * 3.4), 1.35 + rnd(i + 8) * .3); });
    K.neck.rotation.set(-.02, mix(.1, .12, sch), Math.sin(t * 24) * .05 * (s > 1.2 && mk > .1)); O.neck.rotation.set(0, 0, .04 * Math.sin(t * 18) * (s > .8)); K.arms[0].rotation.set(mix(.35, -2.3, sch), 0, -.35); if (s > 1.0) K.arms[1].rotation.set(-2.3, 0, .35);
    fk = { ...fk, smile: mix(.9, -1, sch), open: Math.max(mk, .55 * sch * (s < 1.2 || s > 3.1)), wide: sch, brow: mix(.1, -.8, sch), browY: sch, lx: .4 }; fo = { ...fo, lid: .5, smile: s > 2.4 ? .5 : 0, open: s > .5 && s < .86 ? .85 : s < 2.4 && s >= .86 ? .1 + .14 * Math.max(0, Math.sin(t * 18)) : 0, brow: 0, lx: s < .5 ? -.6 : 0 };
    tuete.visible = true; at(tuete, .02, 0, -.6, .1); tuete.scale.setScalar(1.25); look(.02, 2.3, mix(8.0, 7.3, p), 0, 1.75, 0, 45); shake(t, a0 + .9, .06, .3);
  }
  if (flur.visible) schacht.visible = false;
  if (O.root.visible) O.face(fo); K.face(fk);
}
start(pose, { blitz: [24.72] });
