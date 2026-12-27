// Folge 10: Ein Parkplatz am Strassenrand. Bucht: x -1.9..1.9, z -2.4..2.6, Gehweg dahinter (z<-2.4), Strasse davor (z>2.6).
// Kubi sitzt links (x -1.05), der Alte rechts auf dem Sofa (x .85). Zeiten haengen an TL.S und an Untertiteln (cap).
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, walk, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plan = (w, h, tex, basic) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : M(0xffffff, { map: tex }));
const welt = (g, x, y, z) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)); };
const fl = (g, c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const glow = c => new THREE.MeshBasicMaterial({ color: c });

// ---------- Himmel ----------
const himmelTex = (a, b, c) => canvasTex(64, 512, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, a); v.addColorStop(.6, b); v.addColorStop(1, c); g.fillStyle = v; g.fillRect(0, 0, w, h); });
const HI = { tag: himmelTex('#2f9be8', '#8fd3ff', '#e4f7ff'), abend: himmelTex('#5b3f9e', '#ff8a5c', '#ffd58a'), winter: himmelTex('#7f93c4', '#b9c8e6', '#e8eefa') };
const himmel = at(plan(70, 40, HI.tag, true), 0, 12, -16); scene.add(himmel);
const wolken = grp(); [[-3, 8.6, 1.2], [2.6, 9.8, 1], [-.4, 11.6, .8]].forEach(([x, y, s]) => { const w = grp(box(2.4, .8, .5, glow(0xffffff), 0, 0, 0, .35), box(1.2, 1, .5, glow(0xffffff), .2, .5, 0, .4)); at(w, x, y, -14); w.scale.setScalar(s); wolken.add(w); }); scene.add(wolken);

// ---------- Strasse, Bucht, Gehweg ----------
const asphalt = canvasTex(1024, 1024, (g, w, h) => { fl(g, '#5b6072', 0, 0, w, h, 0); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#666c80' : '#525769'; g.fillRect(rnd(i) * w, rnd(i + 4) * h, 6, 6); } });
const boden = at(plan(44, 26, asphalt), 0, 0, 9, 0, -PI / 2); asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(5, 3); boden.receiveShadow = true; scene.add(boden);
const linien = grp(...[-9.6, -5.8, -1.95, 1.95, 5.8, 9.6].map(x => box(.16, .02, 5, 0xffffff, x, .012, .1, 0))); scene.add(linien);
const weg = grp(box(44, .24, 5, 0xcfc4b4, 0, .06, -5.0, .02), box(44, .28, .22, 0xe9e2d4, 0, .08, -2.45, .04)); scene.add(weg);
const hausTex = (a, b) => canvasTex(512, 768, (g, w, h) => { fl(g, a, 0, 0, w, h, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = 60 + c * 220, y = 40 + r * 180; fl(g, '#fff6e2', x - 12, y - 12, 194, 144, 8); fl(g, '#3d5a8c', x, y, 80, 120, 4); fl(g, '#3d5a8c', x + 90, y, 80, 120, 4); fl(g, '#7fa8d8', x + 8, y + 8, 30, 50, 4); fl(g, b, x - 18, y + 128, 206, 16, 4); } });
const haeuser = grp(); [['#f08a5d', '#c96a43'], ['#ffd166', '#dca83c'], ['#6fc3a8', '#4b9c82'], ['#e87a90', '#c25a72'], ['#8ab6f0', '#6490cc']].forEach(([a, b], i) => { const x = (i - 2) * 5.2 + .9, h = 8.2 + 1.6 * rnd(i + 3); haeuser.add(at(plan(5.1, h, hausTex(a, b)), x, h / 2 + .2, -7.4), box(5.3, .5, .6, 0x7a4a42, x, h + .3, -7.4, .05)); }); scene.add(haeuser);
const baum = x => { const g = grp(cyl(.16, .22, 2.6, 0x8a5636, 0, 1.3, 0, 12)); g.kr = [[0, 3.4, 0, 1.9], [-.7, 2.9, .2, 1.2], [.7, 3.0, .1, 1.3], [.1, 4.3, 0, 1.2]].map(([a, b, c, s]) => { const m = box(s, s * .85, s, M(0x5fbf55), a, b, c, .25); g.add(m); return m; }); at(g, x, .15, -4.4); scene.add(g); return g; };
const BA = [baum(2.7), baum(-4.6)];
const schild = grp(cyl(.07, .07, 3.9, 0xaeb6c6, 0, 1.95, 0, 14), box(1.16, 1.16, .1, 0xffffff, 0, 3.75, .06, .1), at(plan(1.04, 1.04, canvasTex(256, 256, g => { fl(g, '#1f63d8', 0, 0, 256, 256, 30); g.fillStyle = '#fff'; g.font = '230px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 128, 142); })), 0, 3.75, .115)); scene.add(schild);

// ---------- Autos ----------
function auto(col, hinten) {
  const c = M(col), gl = 0x2c3f63, g = grp(box(2.5, .85, 4.3, c, 0, .85, 0, .18), box(2.15, .85, 2.3, c, 0, 1.55, -.1, .22), box(1.85, .55, 2.36, gl, 0, 1.55, -.1, .1), box(2.2, .5, 1.7, gl, 0, 1.55, -.1, .1), box(2.56, .18, 4.36, 0x3a3f55, 0, .52, 0, .06));
  [-1, 1].forEach(s => { [-1.35, 1.35].forEach(z => g.add(at(cyl(.42, .42, .3, 0x23263a, 0, 0, 0, 24), s * 1.12, .42, z, 0, 0, PI / 2), at(cyl(.2, .2, .32, 0xd8dce8, 0, 0, 0, 16), s * 1.13, .42, z, 0, 0, PI / 2))); g.add(box(.46, .26, .08, glow(0xfff3b0), s * .85, 1.0, 2.14, .06), box(.46, .24, .08, glow(0xff4a4a), s * .85, 1.0, -2.14, .06)); });
  g.add(box(.9, .24, .08, 0xffffff, 0, .72, 2.16, .03), box(.9, .24, .08, 0xffffff, 0, .72, -2.16, .03)); g.schnee = grp(box(2.0, .24, 2.1, 0xffffff, 0, 2.02, -.1, .11), box(2.2, .16, 1.1, 0xffffff, 0, 1.33, 1.6, .07)); g.add(g.schnee); scene.add(g); return g;
}
const AL = auto(0x2fb5a0), AR = auto(0xf2b632), AH = auto(0xe04f3f), AH2 = auto(0x5a8df0);

// ---------- Moebel ----------
const stuhl = grp(box(1.15, .1, .95, 0xff7a2f, 0, .62, 0, .04), at(box(1.15, 1.15, .1, 0xff7a2f, 0, 0, 0, .04), 0, 1.2, -.5, 0, -.12)); [-1, 1].forEach(s => { stuhl.add(at(cyl(.04, .04, 1.1, 0xd8dce8, 0, 0, 0, 8), s * .56, .4, 0, 0, .75), at(cyl(.04, .04, 1.1, 0xd8dce8, 0, 0, 0, 8), s * .56, .4, 0, 0, -.75), box(.14, .08, .95, 0x3a3f55, s * .62, .98, 0, .03)); }); scene.add(stuhl);
const sofa = grp(box(2.2, .5, 1.25, 0x3f8f6b, 0, .45, 0, .12), box(2.2, 1.25, .34, 0x3f8f6b, 0, 1.0, -.6, .14), box(.36, .85, 1.3, 0x357a5b, -1.1, .65, 0, .13), box(.36, .85, 1.3, 0x357a5b, 1.1, .65, 0, .13), box(.92, .24, 1.0, 0x55ab84, -.47, .76, .08, .09), box(.92, .24, 1.0, 0x55ab84, .47, .76, .08, .09)); [-1, 1].forEach(s => sofa.add(box(.14, .22, .14, 0x6b3f2a, s * .95, .1, .45, .03))); scene.add(sofa);
const steh = grp(cyl(.3, .34, .08, 0x6b3f2a, 0, .04, 0, 20), cyl(.04, .04, 2.9, 0x6b3f2a, 0, 1.45, 0, 10), cyl(.3, .55, .6, 0xffe3a0, 0, 3.0, 0, 24)); scene.add(steh);
const zelt = (() => { const s = new THREE.Shape([new THREE.Vector2(-1.5, 0), new THREE.Vector2(1.5, 0), new THREE.Vector2(0, 2.7)]), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }), M(0x7b4be0)); m.castShadow = m.receiveShadow = true; const t = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.7, 0), new THREE.Vector2(.7, 0), new THREE.Vector2(0, 2.0)])), M(0x2b1b52)); t.position.z = 1.71; const g = grp(m, t, box(.1, .9, .06, 0xffd23f, 0, 3.0, .9, .02), box(.7, .4, .05, 0xffd23f, .38, 3.25, .9, .02)); scene.add(g); return g; })();
const leine = grp(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-1.7, 3.3, 0), V(.2, 2.85, 0), V(1.9, 3.3, 0)), 24, .025, 6), M(0xffffff))); const waesche = [[-.75, 0xff5fa2], [.0, 0xffffff], [.75, 0x40c4ff]].map(([x, c], i) => { const g = i === 1 ? grp(box(.56, .3, .05, c, 0, -.15, 0, .03), box(.24, .24, .05, c, -.16, -.36, 0, .03), box(.24, .24, .05, c, .16, -.36, 0, .03)) : grp(box(.24, .5, .05, c, 0, -.25, 0, .03), box(.4, .2, .05, c, .08, -.5, 0, .04)); g.position.set(x, 3.06, 0); leine.add(g); return g; }); scene.add(leine);
const kocher = grp(box(.9, .75, .7, 0xe9e2d4, 0, .38, 0, .06), box(.6, .4, .06, 0x3a3f55, 0, .36, .35, .03), cyl(.3, .3, .05, 0x23263a, 0, .78, 0, 20)); scene.add(kocher);
const pfanne = grp(cyl(.42, .34, .13, 0x23263a, 0, 0, 0, 24), box(.1, .07, .7, 0x6b3f2a, 0, .02, .68, .03)), ei = grp(cyl(.3, .3, .05, 0xffffff, 0, 0, 0, 20), box(.22, .14, .22, 0xffb400, .03, .05, 0, .07)); ei.position.y = .09; pfanne.add(ei); scene.add(pfanne);
const teppich = at(plan(3.7, 3.0, canvasTex(512, 420, g => { fl(g, '#c2434f', 0, 0, 512, 420, 0); fl(g, '#ffd58a', 26, 26, 460, 368, 0); fl(g, '#c2434f', 44, 44, 424, 332, 0); for (let i = 0; i < 5; i++) fl(g, '#2f6f8f', 80 + i * 76, 170, 48, 80, 20); })), 0, .025, .7, 0, -PI / 2); teppich.receiveShadow = true; scene.add(teppich);
const decke = grp(box(2.35, .3, 1.35, 0xd8434e, 0, 0, 0, .13), box(2.4, .95, .24, 0xd8434e, 0, -.42, .62, .1)); for (let i = 0; i < 5; i++) decke.add(box(.16, .31, 1.37, 0xffe3c0, -.92 + i * .46, 0, 0, .04), box(.16, .96, .25, 0xffe3c0, -.92 + i * .46, -.42, .62, .04)); scene.add(decke);

// ---------- Schnee, Laub ----------
const weiss = M(0xf7faff), schnee = grp(at(new THREE.Mesh(new THREE.PlaneGeometry(44, 26), weiss), 0, .05, 9, 0, -PI / 2), box(44, .2, 5, weiss, 0, .26, -5, .04)); schnee.children[0].receiveShadow = true; for (let i = 0; i < 12; i++) schnee.add(box(1.2 + rnd(i), .4 + .3 * rnd(i + 2), .8, weiss, -5.5 + i, .15, -2.6 - .5 * rnd(i + 5), .18)); scene.add(schnee); const schildSchnee = box(1.3, .22, .3, weiss, 0, 4.4, .05, .1); schild.add(schildSchnee);
const flocken = [...Array(90)].map((_, i) => { const b = box(.09, .09, .09, glow(0xffffff), 0, 0, 0, .02); b.castShadow = false; scene.add(b); return b; });
const blaetter = [...Array(26)].map((_, i) => { const b = box(.2, .03, .16, [0xe8782f, 0xf2b632, 0xc2434f][i % 3], 0, 0, 0, .01); scene.add(b); return b; });

// ---------- Abschleppwagen (Fahrtrichtung -x, Sofa haengt hinten rechts) ----------
const gelb = 0xffc21f, lkw = grp(box(4.6, .35, 2.1, 0x3a3f55, 0, .85, 0, .06), box(1.7, 1.9, 2.1, gelb, -1.75, 1.85, 0, .16), box(.9, .75, 2.16, 0x2c3f63, -1.95, 2.25, 0, .08), box(2.6, .5, 2.0, gelb, .75, 1.2, 0, .08), at(plan(2.3, .42, canvasTex(1024, 187, g => { fl(g, '#1b1230', 0, 0, 1024, 187, 0); g.fillStyle = '#ffd23f'; g.font = '128px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABSCHLEPPDIENST', 512, 100, 960); })), .75, 1.2, 1.01), at(box(4.9, .3, .34, 0xe04f3f, 0, 0, 0, .06), 1.87, 3.85, 0, 0, 0, .633), box(.6, 1.2, .7, 0x3a3f55, -.1, 1.9, 0, .06));
[-1.6, .5, 1.6].forEach(x => [-1, 1].forEach(s => lkw.add(at(cyl(.48, .48, .34, 0x23263a, 0, 0, 0, 24), x, .48, s * .92, 0, PI / 2), at(cyl(.22, .22, .36, 0xd8dce8, 0, 0, 0, 16), x, .48, s * .93, 0, PI / 2)))); const licht1 = box(.4, .26, .5, glow(0xff9a1f), -1.75, 2.93, 0, .08); lkw.add(licht1); scene.add(lkw);
const kette = grp(); for (let i = 0; i < 14; i++) kette.add(box(i % 2 ? .07 : .16, .24, i % 2 ? .16 : .07, 0xaeb6c6, 0, .2 + i * .19, 0, .03)); const haken = grp(box(.34, .3, .3, 0xffc21f, 0, .02, 0, .06), box(.12, .3, .12, 0xaeb6c6, 0, -.2, 0, .03), box(.36, .12, .12, 0xaeb6c6, .1, -.36, 0, .03), box(.12, .22, .12, 0xaeb6c6, .24, -.27, 0, .03)); kette.add(haken); scene.add(kette);
const seile = [[-1.05, .5], [1.05, .5], [-1.05, -.6], [1.05, -.6]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 8), M(0x3a3f55)); m.e = [x, z]; scene.add(m); return m; });
const seilZu = (m, a, b) => { m.visible = true; m.position.copy(a).lerp(b, .5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };

// ---------- Taube ----------
const taube = (() => { const c = 0xa3a5ad, g = grp(box(.62, .56, .95, c, 0, .52, 0, .2), at(box(.4, .12, .5, 0x7d808c, 0, 0, 0, .05), 0, .56, -.62, 0, .25)), k = grp(box(.44, .5, .44, 0x858894, 0, .2, 0, .13), box(.48, .16, .48, 0x3fae8c, 0, -.06, 0, .06)); k.position.set(0, .92, .34); g.add(k);
  const au = [-1, 1].map(s => { const e = grp(box(.16, .16, .04, glow(0xff9a3d), 0, 0, 0, .03), box(.08, .11, .04, glow(0x1b1230), 0, 0, .025, .02)); e.position.set(s * .13, .26, .22); k.add(e); const b = at(box(.18, .05, .05, 0x5b5e6a, 0, 0, 0, .02), s * .13, .37, .24, 0, 0, s * .4); k.add(b); return e; }), so = box(.12, .07, .24, 0x4a4d58, 0, .12, .3, .03), su = box(.1, .05, .2, 0x3a3d48, 0, .05, .28, .02); k.add(so, su);
  const fl2 = [-1, 1].map(s => { const p = grp(box(.1, .42, .8, 0x7d808c, 0, -.18, 0, .05)); p.position.set(s * .33, .7, -.04); g.add(p); return p; }); [-1, 1].forEach(s => g.add(box(.07, .28, .07, 0xff7a5c, s * .15, .13, .05, .02), box(.18, .05, .24, 0xff7a5c, s * .15, .03, .1, .02))); scene.add(g); return { g, k, su, fl: fl2, au }; })();

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);
const schuh = K.legs[1].children[1], socke = grp(box(.34, .34, .36, 0xffffff, 0, -.44, .02, .07), box(.33, .16, .46, 0xffffff, 0, -.55, .1, .07), box(.355, .07, .375, 0xff5fa2, 0, -.36, .02, .02)); K.legs[1].add(socke);
const beute = box(.4, .2, .54, 0xff7a2f, 0, 0, 0, .07); scene.add(beute);
const kappe = c => { const g = grp(box(1.25, .28, 1.12, weiss, 0, 1.46, 0, .13), box(.7, .2, .7, weiss, .1, 1.64, 0, .1)); c.neck.add(g); [-1, 1].forEach(s => g.add(box(.1, .3, .1, 0xbfe4ff, s * .3, .0, .62, .04))); return g; }; const SK = kappe(K), SO = kappe(O); [SK, SO].forEach((g, i) => g.children.slice(2).forEach(z => { z.visible = false; }));
const muetze = grp(box(1.34, .34, 1.22, 0xff7a2f, 0, 1.16, -.02, .1), box(1.12, .34, 1.0, 0xffa060, 0, 1.42, -.02, .13), box(.32, .32, .32, 0xffffff, 0, 1.7, -.02, .13)); K.neck.add(muetze);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xb0a090, 1.5), sun = new THREE.DirectionalLight(0xfff0d0, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
{ const c = sun.shadow.camera; c.left = c.bottom = -8; c.right = c.top = 8; c.near = .5; c.far = 50; c.updateProjectionMatrix(); } sun.position.set(-5, 11, 9);
const zeit = z => { himmel.material.map = HI[z]; hemi.color.set({ tag: 0xffffff, abend: 0xffe0c8, winter: 0xe6eeff }[z]); hemi.intensity = { tag: 1.55, abend: 1.45, winter: 1.75 }[z]; sun.color.set({ tag: 0xfff0d0, abend: 0xffb878, winter: 0xf0f4ff }[z]); sun.intensity = { tag: 2.1, abend: 2.1, winter: 1.35 }[z]; const wi = z === 'winter'; schnee.visible = schildSchnee.visible = wi; [AL, AR, AH, AH2].forEach(a => a.schnee.visible = wi); BA.forEach((b, j) => b.kr.forEach((m, i) => { m.material.color.set(wi ? 0xf2f6ff : z === 'abend' ? 0xe8782f : 0x5fbf55); })); wolken.visible = !wi; };

const S = TL.S, cap = (x, n = 0) => TL.caps.filter(c => c.text === x)[n], N = S.length - 1;
const lose = [stuhl, sofa, steh, zelt, leine, kocher, pfanne, teppich, decke, lkw, kette, beute, taube.g, AH, AH2, muetze, SK, SO, socke, ...seile, ...flocken, ...blaetter];
const sitz = (c, x, y, z, ry = 0) => { at(c.root, x, y, z, ry); c.body.position.y = -.42; c.legs.forEach((l, i) => l.rotation.set(-1.45, i ? .12 : -.12, 0)); };
const schnei = (t, n = 90) => flocken.slice(0, n).forEach((f, i) => { f.visible = true; const y = 7 - ((t * (1.1 + .7 * rnd(i)) + 9 * rnd(i + 3)) % 7); f.position.set(-4 + 8 * rnd(i + 1) + .25 * Math.sin(t * 1.5 + i), y, -2 + 7 * rnd(i + 8)); });
const verschr = (c, r = 0) => { c.arms[0].rotation.set(-1.05 + r, 0, .75); c.arms[1].rotation.set(-1.15 + r, 0, -.75); };

function pose(t, T) {
  let sh = 0; while (sh < N - 1 && t >= S[sh + 1] - 1e-4) sh++;
  const a0 = S[sh], d = S[sh + 1] - a0, s = t - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), mt = mund('t', T);
  lose.forEach(o => o.visible = false); dust.visible = false; [K, O].forEach(reset); K.arms.forEach(a => a.scale.set(1, 1, 1)); schuh.visible = true; socke.visible = false; O.root.visible = K.root.visible = true;
  at(schild, -1.55, .15, -2.85); schild.rotation.z = 0; at(AL, -3.85, 0, .2); at(AR, 3.85, 0, .2, PI); haeuser.position.x = 0; linien.position.x = 0; BA[0].position.x = 2.7; BA[1].position.x = -4.6; zeit('tag'); sofa.rotation.set(0, 0, 0);
  let fk = { smile: -.5, open: mk, brow: .6, blink: blinkAt(t, S.map(x => x + 1.1)) }, fo = { smile: -.2, open: mo, lid: .3, brow: .4, blink: blinkAt(t, S.map(x => x + .8)) };
  const ohneSchuh = () => { schuh.visible = false; socke.visible = true; };

  if (sh === 0) { // Tauziehen: Kubi haengt waagerecht am Schild, der Alte zieht an den Beinen
    const zug = Math.sin(t * 13), ru = key(t, [[0, 0], [.35, 1], [.7, .2], [1.05, 1.1], [1.4, .3], [1.8, 1.2], [2.4, .4]]);
    at(schild, -1.72, .02, -.1); schild.rotation.z = -.05 - .06 * ru + .012 * zug;
    at(K.root, 1.02 + .14 * ru, 1.42 + .05 * zug, .32, 0, 0, 1.2 + .05 * zug); K.arms.forEach((a, i) => { a.scale.set(.9, 2.35 + .22 * ru, .9); a.rotation.set(-2.95, 0, i ? -.12 : .12); }); K.legs[0].rotation.set(.12 + .1 * zug, 0, 0); K.legs[1].rotation.set(-.12 - .1 * zug, 0, 0); K.neck.rotation.set(0, .1, -.42 + .06 * zug);
    at(O.root, 1.56 + .1 * ru, 0, .25, -.95, 0, 0); O.body.rotation.x = -.3 - .12 * ru; O.arms.forEach((a, i) => a.rotation.set(-1.75 - .1 * zug, 0, (i ? -1 : 1) * .12)); O.legs[0].rotation.x = -.55; O.legs[1].rotation.x = .25; O.neck.rotation.set(.1, .55, .05 * zug);
    fk = { open: Math.max(mk, .35), wide: 1, brow: -.9, browY: 1, lx: .5, ly: .1, sweat: .3 + .6 * p }; fo = { ...fo, open: 0, smile: -.9, brow: 1, lid: .15, lx: -.6 }; look(.1, 2.4, mix(10.1, 9.6, p), .1, 1.85, 0, 46); cam.position.x += .03 * zug; shake(t, 0, .1, .4); shake(t, 1.05, .08, .3);
  } else if (sh === 1) { // Der Alte gross, dann rutscht der Schuh ab
    const ab = d - .42, w = seg(s, ab, d, E.lin), zug = Math.sin(t * 13) * (s < ab ? 1 : 0); at(schild, -3.6, .02, -.1);
    at(K.root, .05 - .9 * seg(s, ab, ab + .2, E.out), 1.45 + .04 * zug, .2, 0, 0, 1.35); K.legs[0].rotation.x = .15 + .1 * zug + 1.2 * w; K.legs[1].rotation.x = -.1 - 1.2 * w; if (s > ab) ohneSchuh();
    at(O.root, mix(1.02, 1.3, E.out(w)) + .05 * zug, .55 * Math.sin(PI * w), .3, -.75, -1.25 * E.in(w), 0); O.body.rotation.x = -.16; O.arms.forEach((a, i) => a.rotation.set(-1.45 - .08 * zug - 1.2 * w, 0, (i ? -1 : 1) * .14)); O.legs[0].rotation.x = -.5 - .9 * w; O.legs[1].rotation.x = .2 - 1.2 * w; O.neck.rotation.set(0, .5, .04 * zug);
    if (s > ab) { beute.visible = true; const h = welt(O.arms[0], 0, -.75, .1); at(beute, h.x, h.y + .1, h.z, 0, 0, 1); }
    fo = { ...fo, open: s > ab ? .9 : mo, wide: s > ab ? 1 : .2, brow: s > ab ? -.8 : 1, browY: s > ab ? 1 : 0, lid: s > ab ? 0 : .2, lx: s > ab ? 0 : -.5, blink: 0 }; look(.75, 2.35, mix(6.2, 5.7, p), .85, 1.95, 0, 46); shake(t, a0 + ab, .2, .35);
  } else if (sh === 2) { // Klappstuhl hingeknallt
    ohneSchuh(); stuhl.visible = true; O.root.visible = false; const l = seg(s, 0, .16, E.in), j = seg(s, .14, .42, E.lin), sit = s > .3; at(stuhl, -.35, 1.1 * (1 - l), .2, .08); at(K.root, -.35, sit ? .5 : .5 + .9 * Math.sin(PI * clamp(j)), .3, .08); if (s > .14) { sitz(K, -.35, .48 + .75 * Math.sin(PI * j), .3, .08); }
    const kick = Math.sin(s * 9) * .1; K.legs[1].rotation.x += kick; if (s > .42) verschr(K, .03 * Math.sin(t * 9)); else K.arms.forEach((a, i) => a.rotation.set(-.3, 0, (i ? 1 : -1) * 2.0)); K.neck.rotation.set(-.05, .12 + .18 * Math.sin(s * 3), .06 * Math.sin(s * 6)); K.body.scale.y = 1 - .14 * Math.sin(PI * seg(s, .42, .62, E.lin));
    fk = { ...fk, open: mk, brow: 1, lx: .55, lid: .08, smile: -.9, blink: 0 }; look(-.1, 2.25, mix(6.7, 5.9, p), -.3, 1.75, .2, 46); shake(t, a0 + .15, .2, .35); puff(s - .15, -.35, .05, .4, 1.1, .5, 0xd8cfc0);
  } else if (sh === 3) { // Sofa faellt vom Himmel, der Alte sitzt schon drauf
    ohneSchuh(); stuhl.visible = sofa.visible = steh.visible = true; const f = .2, l = seg(s, 0, f, E.in), x = s - f, sq = x > 0 ? Math.sin(x * 20) * Math.exp(-x * 6) : 0, hk = x > 0 && x < .5 ? Math.sin(PI * x / .5) : 0;
    at(sofa, .72, 5 * (1 - l), 0, -.08); sofa.scale.set(1 + .06 * sq, 1 - .1 * sq, 1); at(steh, 1.72, 6 * (1 - seg(s, .1, .36, E.in)), -1.1, 0, 0, .08 * Math.sin(s * 14) * Math.exp(-s * 2)); sitz(O, .72, .55 + 5 * (1 - l) + .12 * hk, .25, -.12); at(stuhl, -1.12, .5 * hk, .2, .12, 0, .1 * hk); sitz(K, -1.12, .48 + .75 * hk, .3, .2);
    const lehn = seg(s, 1.0, 1.4); O.body.rotation.x = -.14 * lehn; O.arms.forEach((a, i) => a.rotation.set(mix(-.5, -2.75, lehn), 0, (i ? 1 : -1) * mix(.2, -.62, lehn))); O.legs[1].rotation.set(-1.45 - .12 * lehn, -.35 * lehn, 0); O.neck.rotation.set(0, -.25, .05); K.arms.forEach((a, i) => a.rotation.set(-.4, 0, (i ? 1 : -1) * mix(.4, 2.0, hk))); K.neck.rotation.set(0, .55, 0);
    fk = { open: x > 0 && x < .6 ? .8 : .12, wide: 1, brow: x < .8 ? -.8 : .8, browY: 1, lx: .9, sweat: x > .8 ? .5 : 0, smile: -.8 }; fo = { ...fo, smile: lehn ? .9 : 0, smirk: lehn, lid: .42, brow: .1, lx: -.6 }; look(-.12, 2.6, mix(8.7, 8.1, seg(s, .2, d)), -.1, 2.05, 0, 46); shake(t, a0 + f, .42, .5); puff(x, .7, .05, .7, 1.9, .6, 0xd8cfc0);
  } else if (sh === 4 || sh === 5 || sh === 6) lager(sh, s, d, p, t, a0, mk, mo, f => fk = { ...fk, ...f }, f => fo = { ...fo, ...f });
  else if (sh === 7) { // Hupe: Besetzt!
    herbst(t); ohneSchuh(); AH.visible = AH2.visible = true; const h = [.02, .3].reduce((q, b) => q + (s > b && s < b + .2 ? 1 : 0), 0), weg2 = seg(s, d - .4, d, E.in); at(AH, .1, .05 * h + .02 * Math.sin(t * 40), 4.6 + 5 * weg2, PI); at(AH2, 4.3, 0, 7.5, PI * .8); at(sofa, .85, 0, -.6, -.08); at(stuhl, -1.05, 0, -.4, .1); sofa.visible = stuhl.visible = zelt.visible = steh.visible = leine.visible = true;
    const tk = cap('HIER IST BESETZT!').t0, to = cap('BESETZT!').t0, jk = seg(t, tk - .1, tk + .1, E.back), jo = seg(t, to - .1, to + .1, E.back); at(K.root, -.95, .28 * Math.sin(PI * seg(t, tk - .1, tk + .25, E.lin)), .6, .12); at(O.root, .95, .28 * Math.sin(PI * seg(t, to - .1, to + .25, E.lin)), .6, -.12); K.arms.forEach((a, i) => a.rotation.set(-.35, 0, (i ? 1 : -1) * 1.9 * jk)); O.arms.forEach((a, i) => a.rotation.set(-.35, 0, (i ? 1 : -1) * 1.9 * jo)); K.body.rotation.x = .12 * jk; O.body.rotation.x = .12 * jo;
    fk = { ...fk, open: Math.max(mk, .1), brow: 1, wide: .4, ly: .5, blink: 0 }; fo = { ...fo, open: mo, brow: 1, lid: 0, ly: .5, blink: 0 }; look(.1, 5.2, 12.6, 0, 1.35, 1, 42); shake(t, a0 + .02, .1, .25); shake(t, tk, .14, .3); shake(t, to, .18, .3);
  } else if (sh >= 8 && sh <= 11) winter(sh, s, d, p, t, a0, mk, mo, f => fk = { ...fk, ...f }, f => fo = { ...fo, ...f });
  else if (sh === 12) { // Der Haken hebt das Sofa
    zeit('winter'); schnei(t); steh.visible = zelt.visible = stuhl.visible = sofa.visible = decke.visible = kette.visible = SO.visible = muetze.visible = true; ohneSchuh(); const r = .22, h = 1.5 * seg(s, r, d + .5, E.out) + .1 * Math.sin(s * 30) * Math.exp(-s * 4), sw = .1 * Math.sin(s * 5) * seg(s, r, r + .4); at(steh, 1.75, 0, -1.3); at(zelt, -1.0, 0, -2.3); at(stuhl, -1.5, .05, 1.2, .5, 0, 1.4);
    haengen(0, h, .1, sw, t); const hu = s < .5; K.arms[0].rotation.set(-1.0, 0, -1.7 - .3 * Math.sin(t * 16)); O.arms[1].rotation.set(-.6, 0, .4);
    fk = { ...fk, open: Math.max(mk, hu ? .4 : 0), wide: hu ? 1 : .3, brow: hu ? -.8 : 1, browY: hu ? 1 : 0, lx: .2, ly: hu ? .3 : -.7, blink: 0 }; fo = { ...fo, open: hu ? .5 : 0, wide: hu ? 1 : 0, lid: hu ? 0 : .35, brow: -.4, browY: .6, lx: -.5 }; look(0, 2.9, mix(7.4, 8.4, p), 0, mix(2.0, 3.0, p), 0, 46); shake(t, a0 + r - .02, .3, .4); puff(s - r, 0, .1, .7, 1.6, .7, 0xffffff);
  } else if (sh === 13) { // Abgeschleppt
    zeit('winter'); schnei(t); ohneSchuh(); lkw.visible = sofa.visible = decke.visible = kette.visible = SO.visible = muetze.visible = true; const v = s * 3.2, wb = (((v + 6) % 26) + 26) % 26; haeuser.position.x = v - 2; BA[0].position.x = -2.2 + v; BA[1].position.x = -6 + v; schild.position.set(-8 + v, .15, -2.85); AL.position.x = -9; AL.visible = true; at(AL, -5.4 + v, 0, .2); at(AR, 2.5 + v, 0, .2, PI);
    at(lkw, -1.75, .04 * Math.abs(Math.sin(t * 11)), 3.2); licht1.material.color.set(Math.sin(t * 16) > 0 ? 0xffd23f : 0xff5a1f); const sw = .13 * Math.sin(s * 4.2 + .6); haengen(2.1, 1.1 + .06 * Math.sin(t * 9), 3.2, sw, t, 3.7); kette.children.forEach((k, i) => k.visible = i < 2 || i === 14); K.arms[0].rotation.set(-1.0, 0, -1.4); O.arms[1].rotation.set(-.5, 0, .3); K.neck.rotation.y = .4; O.neck.rotation.y = -.35;
    const n = s > d - .55; fk = { ...fk, open: 0, smile: -.9, brow: .9, wide: .2, lx: .8, lid: .1 }; fo = { ...fo, lid: .4, brow: .1, lx: n ? 0 : -.7, smile: n ? .5 : 0, smirk: n ? 1 : 0 }; look(.9, 3.3, mix(17.2, 16.4, p), .9, 2.9, 3, 40);
  } else { // Die Taube
    zeit('winter'); schnei(t, 60); K.root.visible = O.root.visible = false; taube.g.visible = true; const f = seg(s, 0, .34, E.out), u = s > .34; at(taube.g, mix(-1.6, .1, f), mix(3.4, .06, f), 1.0, mix(.9, 0, f)); taube.fl.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (u ? .06 : 1.3 + .8 * Math.sin(s * 60))); taube.g.scale.setScalar(1.35); const m = seg(s, .42, .6, E.back); taube.g.scale.y = 1.35 * (1 + .1 * Math.sin(PI * seg(s, .34, .5, E.lin)) * -1 + .06 * m); taube.k.rotation.set(-.08 * m, .35 * Math.sin(s * 7) * (1 - m), .05 * Math.sin(s * 11)); taube.su.position.y = .05 - .13 * mt; taube.su.rotation.x = .5 * mt; at(schild, -.95, .02, -2.3); puff(s - .3, .1, .05, 1.1, .7, .45, 0xffffff);
    look(.05, 1.55, mix(5.5, 4.6, E.out(p)), .02, 1.45, 0, 46);
  }
  K.face(fk); if (O.root.visible) O.face(fo);
}
// Lager im Herbst: Zelt, Waescheleine, Kocher, Teppich
function herbst(t) { zeit('abend'); [sofa, stuhl, steh, zelt, leine, teppich].forEach(o => o.visible = true); at(sofa, .85, 0, -.2, -.08); at(stuhl, -1.05, 0, .1, .12); at(steh, 1.75, 0, -1.3); at(zelt, -1.0, 0, -2.4); at(leine, 0, .25, -.95); waesche.forEach((w, i) => w.rotation.set(.12 * Math.sin(t * 3 + i), 0, .07 * Math.sin(t * 2.3 + i))); sofa.scale.set(1, 1, 1);
  blaetter.forEach((b, i) => { b.visible = true; if (i < 14) at(b, -2.4 + 4.8 * rnd(i), .05, 1.0 + 1.4 * rnd(i + 3), rnd(i) * 6); else { const y = 5 - ((t * (.9 + .5 * rnd(i)) + 5 * rnd(i + 2)) % 5); at(b, -2.4 + 4.8 * rnd(i + 5) + .3 * Math.sin(t * 2 + i), y, -1.9 + 1.1 * rnd(i + 9), t + i, Math.sin(t * 3 + i), .5); } }); }
function lager(sh, s, d, p, t, a0, mk, mo, FK, FO) {
  herbst(t); schuh.visible = false; socke.visible = true; kocher.visible = pfanne.visible = true; at(kocher, .02, 0, 1.0, .1); sitz(K, -1.05, .48, .2, .2); sitz(O, .85, .55, .05, -.2); breathe(K, t); breathe(O, t); at(pfanne, .02, .87, 1.0, .3); ei.visible = true; ei.position.y = .09; ei.rotation.set(0, 0, 0);
  if (sh === 4) { // Tag drei
    const w = Math.sin(t * 12); K.arms[1].rotation.set(-1.45 + .2 * w, 0, -.25); K.arms[0].rotation.set(-.3, 0, -.3); K.neck.rotation.set(.04 * w, .5, 0); O.arms[1].rotation.set(-.4, 0, .3); O.arms[0].rotation.set(-1.25, 0, .35); O.neck.rotation.set(.12, -.3, 0); const hu = Math.abs(Math.sin(s * 4)); ei.position.y = .09 + .8 * hu; ei.rotation.x = s * 8;
    FK({ brow: 1, lx: .9, lid: .22, open: mk, smile: -.8 }); FO({ lid: .42, ly: .5, lx: -.4, smile: .5, brow: 0, smirk: 1 }); const z = seg(s, 0, .5, E.out); look(-.05, 2.7, mix(9.6, 8.1, z), -.05, 2.1, 0, 46);
  } else if (sh === 5) { // Willst du ein Ei
    const g = seg(t, cap('MÖCHTEST DU EIN EI?').t0 - .15, cap('MÖCHTEST DU EIN EI?').t0 + .2, E.back); O.neck.rotation.set(0, -.35, .08 * g); O.arms[0].rotation.set(mix(-1.0, -1.55, g), 0, mix(.2, -.35, g)); O.arms[1].rotation.set(-.4, 0, .25); const h = welt(O.arms[0], 0, -.6, .1); at(pfanne, h.x - .35 * g - .1, h.y + .12, h.z + .45, -2.3); O.body.rotation.x = .08 * g; FO({ lid: .3 - .2 * g, brow: -.3 * g, browY: .5 * g, smile: g, lx: -.7, open: mo }); FK({ open: 0, brow: .8, lx: .8 }); K.neck.rotation.y = .4; look(.45, 2.6, mix(5.7, 5.2, p), .5, 2.1, 0, 46);
  } else { // Nein! Ja, bitte.
    const j = t > cap('JA, BITTE.').t0 - .12, k = seg(t, cap('JA, BITTE.').t0 - .25, cap('JA, BITTE.').t0 + .1); O.arms[0].rotation.set(-1.55, 0, -.3); at(pfanne, -.12, 1.5, 1.15, -2.3 + PI); verschr(K); K.neck.rotation.set(0, mix(-.45, .3, k), .06 * k); FK({ open: mk, brow: mix(1, -.7, k), browY: k, lx: j ? .8 : -.8, ly: j ? .5 : -.2, lid: j ? 0 : .15, smile: j ? .6 : -1, wide: .35 * k, blink: 0 }); FO({ lx: -.7 }); at(pfanne, -.15, 1.42 + .05 * Math.sin(t * 4), 1.3, 2.2); look(-.7, 2.45, mix(5.4, 5.0, p), -.78, 2.05, 0, 46);
  }
}
// Winter: beide unter einer Decke auf dem Sofa
function zweiSofa(t, y = 0) { sofa.visible = decke.visible = muetze.visible = SO.visible = true; schuh.visible = false; socke.visible = true; sofa.scale.set(1.18, 1, 1); decke.scale.set(1.08, 1, 1); }
function winter(sh, s, d, p, t, a0, mk, mo, FK, FO) {
  zeit('winter'); schnei(t); zweiSofa(t); [steh, zelt, leine].forEach(o => o.visible = true); at(sofa, 0, 0, 0); at(decke, 0, 1.12, .32); at(steh, 1.8, 0, -1.3); at(zelt, -1.0, 0, -2.4); at(leine, 0, .25, -1.0); sitz(K, -.62, .55, .15, .1); sitz(O, .62, .55, .15, -.1); const zi = .02 * Math.sin(t * 46); K.root.position.x += zi; O.root.position.x -= zi; [K, O].forEach(c => c.arms.forEach(a => a.rotation.set(-.5, 0, 0)));
  if (sh === 8) { O.neck.rotation.set(0, -.3, .03); K.neck.rotation.set(.08, .12, 0); FO({ open: mo, lx: -.7, lid: .3, brow: -.3, browY: .3 }); FK({ open: 0, smile: -.6, lid: .35, lx: .1, brow: -.3, ly: .2 }); look(0, 2.75, mix(8.6, 6.7, E.out(p)), 0, 2.2, 0, 46); }
  else if (sh === 9) { const g = t > cap('UND DU?').t0 - .1; K.neck.rotation.set(0, mix(.1, .45, seg(s, .1, .4)), .03); O.neck.rotation.set(0, -.35, 0); FK({ open: mk, lx: .7, brow: g ? -.5 : -.2, browY: g ? .7 : .1, lid: .15, smile: 0, sweat: .3 }); FO({ open: g ? 0 : .12, wide: g ? 0 : .5, lid: g ? .2 : 0, lx: -.7, brow: -.5, browY: .7 }); look(-.45, 2.6, mix(5.6, 5.2, p), -.42, 2.2, 0, 46); }
  else if (sh === 10) { K.neck.rotation.set(0, .4, 0); O.neck.rotation.set(.06, mix(-.35, .1, seg(s, 0, .3)), -.03); FO({ open: mo, lx: 0, ly: .3, lid: .32, brow: -.5, browY: .2, smile: -.3 }); FK({ open: 0, lx: .7, wide: .6, brow: -.6, browY: .6, smile: 0 }); look(.42, 2.6, mix(5.5, 5.2, p), .4, 2.2, 0, 46); }
  else { const v = seg(s, .3, .5); K.neck.rotation.set(0, mix(.4, 0, v), 0); O.neck.rotation.set(0, mix(-.4, 0, v), 0); FK({ open: 0, smile: -.35, lx: mix(.8, 0, v), wide: .3, brow: -.4, browY: .5, blink: s > .62 && s < .72 ? 1 : 0 }); FO({ open: 0, smile: -.35, lx: mix(-.8, 0, v), lid: .1, brow: -.4, browY: .5, blink: s > .62 && s < .72 ? 1 : 0 }); look(0, 2.65, mix(6.6, 6.3, p), 0, 2.15, 0, 46); }
}
// Sofa haengt am Haken: x/y/z = Sofaboden, sw = Pendelwinkel, L = Seilhoehe ueber dem Boden des Sofas
function haengen(x, y, z, sw, t, Hk = 5.0) {
  kette.children.forEach(k => k.visible = true);
  sofa.scale.set(1.18, 1, 1); decke.scale.set(1.08, 1, 1); const px = x, py = y + Hk; const pkt = (a, b, c) => { const c1 = Math.cos(sw), s1 = Math.sin(sw), yy = b - Hk; return V(px + a * c1 - yy * s1, py + a * s1 + yy * c1, z + c); };
  const setze = (o, a, b, c) => { const q = pkt(a, b, c); o.position.copy(q); o.rotation.set(0, 0, sw); }; setze(sofa, 0, 0, 0); setze(decke, 0, 1.12, .32); [[K, -.62, .1], [O, .62, -.1]].forEach(([c, a, r]) => { sitz(c, 0, 0, 0); const q = pkt(a, .55, .15); c.root.position.copy(q); c.root.rotation.set(0, r, sw); c.arms.forEach(m => m.rotation.set(-.5, 0, 0)); c.neck.rotation.set(0, 0, -.6 * sw); });
  kette.position.set(px, py + .35, z); kette.rotation.set(0, 0, 0); seile.forEach(m => { const a = pkt(m.e[0] * 1.2, .95, m.e[1]); seilZu(m, a, V(px + .1, py + .02, z)); });
}
start(pose);
