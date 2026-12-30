// Folge 19: Eine einzige Einstellung ohne Schnitt. Haus im Querschnitt: Raum A (Kubi, x -2.9..2.9), Trennwand aus Kloetzen (x 3.1), Raum B (alter Kubi, x 3.3..9.1). Boden y=0, Decke y=5.2, Schnittflaeche z=0.
// Wasser: pegel(x) fuer beide Raeume, ein Netz mit Oberflaeche, Vorderseite und Schaumkante. Tropfen = ein InstancedMesh (tropf, strahl, platsch).
// Zeitanker heissen wie die Zeilen (K2, K3, ... O4). Blase oben (Sprachnachricht / Anruf) in nach().
import * as KIT from '/engine/kit.js';
const { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, walk, breathe, look, shake, blinkAt, start, mund, dust } = KIT; dust.visible = false;
const PI = Math.PI, sin = Math.sin, cos = Math.cos, S = TL.S;
const [, K2, K3, K4, K5, K6, O1, K7, O2, K8, O3, K9, O4, END] = S;
const cap = (x, k = 't0') => TL.caps.find(c => c.text === x)[k];
const T1 = cap('DER WASSERHAHN') + .12, J1 = K4 - .36, PL = K4 + .5, F = K5 - .95, Q = END - 1.35, NETT = cap('SEHR NETT.'), DU = cap('DU HAST');
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plane = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.receiveShadow = true; return m; };
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const an = (o, p) => { if (o.parent !== p) p.add(o); };
const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xa89a88, 1.9), sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
{ const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = .5; c.far = 40; c.updateProjectionMatrix(); } scene.add(hemi, sun, sun.target);
const lampe = new THREE.PointLight(0xffc27a, 0, 9, 1.4); lampe.position.set(8.0, 3.2, -1.2); scene.add(lampe);
const zeit = [[0, 0], [F, 0], [K5 - .2, 1], [K5 + 2, 1], [K6 - .1, 2], [K8, 2.3], [O3, 3]];
const HI = [0xfff3df, 0xffffff, 0xffe0c8, 0xb4bce8], SU = [0xffe6b8, 0xffffff, 0xffb98a, 0xffd9a8], SK = ['#bfe6ff', '#7cc8f5', '#ff9a63', '#1d2550'], HS = [2.2, 2.3, 1.8, 1.45], SS = [2, 2.2, 2, 1.5];
const stufe = (A, v) => { const i = Math.min(2, Math.floor(v)); return [A[i], A[i + 1], v - i]; };

// ---------- Haus ----------
const tapete = (a, b, c) => canvasTex(1024, 1024, g => { g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i++) { g.fillStyle = b; g.fillRect(i * 128, 0, 64, 1024); for (let j = 0; j < 8; j++) { g.fillStyle = c; g.beginPath(); g.roundRect(i * 128 + 82, j * 128 + 40 + (i % 2) * 64, 28, 28, 8); g.fill(); } } });
const holz = canvasTex(1024, 512, g => { for (let j = 0; j < 8; j++) { g.fillStyle = ['#b97f4c', '#c48a55', '#ad7443'][j % 3]; g.fillRect(0, j * 64, 1024, 62); g.fillStyle = '#8d5c33'; g.fillRect(0, j * 64 + 62, 1024, 2); g.fillRect((j * 377) % 1024, j * 64, 3, 62); } });
const zimmer = (x, y, t) => { const w = grp(plane(5.8, 5.2, M(0xffffff, { map: t }), x, y + 2.6, -3.4)); const b = plane(5.8, 3.4, M(0xffffff, { map: holz }), x, y + .005, -1.7); b.rotation.x = -PI / 2; w.add(b, box(5.8, .28, .08, 0xfff4e2, x, y + .14, -3.34, .02)); return w; };
const schnitt = 0xd8b492, putz = 0xf0d9bd;
const slab = y => { const m = box(12.8, .5, 3.6, putz, 3.1, y, -1.78, 0), v = box(12.8, .5, .06, schnitt, 3.1, y, 0, 0); m.castShadow = v.castShadow = false; const g = grp(m, v); for (let i = 0; i < 26; i++) g.add(box(.36, .16, .04, i % 2 ? 0xc79a76 : 0xe3c5a6, -3.0 + i * .49, y + (i % 2 ? .1 : -.1), .03, .03)); return g; };
scene.add(slab(-.25), slab(5.45));
[-3.1, 9.3].forEach(x => { const m = box(.4, 18, 3.6, putz, x, 2.6, -1.74, 0); m.castShadow = false; scene.add(m, box(.4, 18, .06, schnitt, x, 2.6, .03, 0)); });
scene.add(zimmer(0, 0, tapete('#ffd98a', '#ffe2a2', '#f3a95c')), zimmer(6.2, 0, tapete('#a9cf9a', '#b8d9a9', '#86b57c')), zimmer(0, 5.7, tapete('#f3b6c4', '#f7c6d1', '#e58ea3')), zimmer(6.2, 5.7, tapete('#c5bfe8', '#d2cdf0', '#a79ddb')), zimmer(0, -5.7, tapete('#8fc3d9', '#a1cfe2', '#6aa7c2')), zimmer(6.2, -5.7, tapete('#e8c49a', '#efd1ad', '#d3a26a')));
[[-3, .4], [3.1, 10.9]].forEach(([y, h]) => { }); [8.3, -3.1].forEach(y => scene.add(box(.4, 5.2, 3.5, putz, 3.1, y, -1.74, 0)));
// Katze oben, Eimer unten
{ const c = grp(box(.7, .5, .42, 0x55506b, 0, .25, 0, .1), box(.46, .42, .42, 0x55506b, .34, .68, 0, .09), box(.12, .16, .08, 0x55506b, .22, .94, 0, .02), box(.12, .16, .08, 0x55506b, .46, .94, 0, .02), box(.08, .1, .03, 0xffe25a, .26, .72, .21, .01), box(.08, .1, .03, 0xffe25a, .44, .72, .21, .01)); scene.add(at(c, -.6, 5.7, -.7)); }
// Trennwand
const WB = []; for (let j = 0; j < 8; j++) for (let k = 0; k < 5; k++) { const b = box(.4, .63, .66, (j + k) % 2 ? 0xd98f6c : 0xc97c5c, 3.1, .325 + j * .65, -.34 - k * .68, .04); b.userData = { p: b.position.clone(), i: j * 5 + k, j }; WB.push(b); scene.add(b); }

// ---------- Raum A ----------
const himmel = plane(1.5, 1.7, glow(0xffffff), -1.35, 3.35, -3.36); scene.add(himmel, box(1.7, .14, .16, 0xfffaf0, -1.35, 4.25, -3.32, .03), box(1.8, .16, .3, 0xfffaf0, -1.35, 2.45, -3.26, .03), box(.14, 1.8, .16, 0xfffaf0, -2.15, 3.35, -3.32, .03), box(.14, 1.8, .16, 0xfffaf0, -.55, 3.35, -3.32, .03), box(.08, 1.7, .1, 0xfffaf0, -1.35, 3.35, -3.33, .01), box(1.5, .08, .1, 0xfffaf0, -1.35, 3.35, -3.33, .01));
const wolke = grp(box(.5, .16, .02, glow(0xffffff), 0, 0, 0, .06), box(.28, .16, .02, glow(0xffffff), .06, .1, 0, .06)); scene.add(at(wolke, -1.0, 3.75, -3.35));
const sonne = box(.3, .3, .02, glow(0xffe27a), -1.7, 3.8, -3.35, .08); scene.add(sonne);
// Uhr
const uhr = grp(); { const r = cyl(.36, .36, .08, 0x7b4be0, 0, 0, 0, 28), f = cyl(.3, .3, .1, 0xfffaf0, 0, 0, 0, 28); r.rotation.x = f.rotation.x = PI / 2; uhr.add(r, f); scene.add(at(uhr, .2, 4.55, -3.3)); }
const zeiger = (l, w) => { const g = grp(box(w, l, .02, 0x2a1b3d, 0, l / 2 - .03, 0, .01)); g.position.z = .07; uhr.add(g); return g; }; const zh = zeiger(.18, .05), zm = zeiger(.26, .035);
// Portraet von Kubi mit Goldfisch: der versteckte Hinweis
const portraet = (alt) => { const t = canvasTex(640, 768, g => { const r = (c, x, y, w, h, q = 16) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); };
  r(alt ? '#6d8f86' : '#ffb0a0', 0, 0, 640, 768, 0); r('#7b4be0', 130, 560, 380, 260, 40); r('#e9a877', 170, 250, 300, 300, 40); const h = alt ? '#e4e6ee' : '#18b7a6'; r(h, 155, 200, 330, 90, 26); if (!alt) { r(h, 180, 150, 120, 90, 22); r(h, 290, 135, 120, 100, 22); }
  [250, 390].forEach(x => { r('#fff', x - 34, 340, 68, 76, 16); r('#2a1b3d', x - 16, 358, 36, 44, 10); r(alt ? '#c9ccd8' : '#0d7d71', x - 40, alt ? 312 : 306, 80, 18, 8); if (alt) { g.strokeStyle = '#3a3f55'; g.lineWidth = 9; g.strokeRect(x - 46, 328, 92, 98); } });
  if (alt) { r(h, 180, 470, 280, 110, 30); } else { r('#5a1526', 270, 455, 100, 52, 22); r('#fff', 276, 455, 88, 16, 4);
    g.fillStyle = 'rgba(190,235,255,.9)'; g.beginPath(); g.arc(500, 610, 100, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(); r('#ff7a1f', 452, 588, 84, 52, 22); r('#ff9d3f', 530, 582, 34, 64, 10); r('#2a1b3d', 468, 602, 12, 14, 4); r('#e9a877', 392, 670, 90, 60, 20); } });
  return grp(box(1.24, 1.46, .1, 0xd9a02e, 0, 0, 0, .04), plane(1.04, 1.25, M(0xffffff, { map: t }), 0, 0, .06)); };
const BILD = portraet(false); scene.add(at(BILD, 1.75, 4.02, -3.3));
// Leitung links
const rohr = cyl(.09, .09, 5.2, 0xb9c3cc, -2.72, 2.6, -1.3, 14); scene.add(rohr); { const s = cyl(.1, .1, .34, 0xb9c3cc, -2.55, 1.9, -1.3, 14); s.rotation.z = PI / 2; scene.add(s); [.6, 1.9, 3.3, 4.5].forEach(y => scene.add(cyl(.13, .13, .16, 0x93a0ab, -2.72, y, -1.3, 14))); }
const HAHN = grp(); { const a = cyl(.1, .1, .3, 0xe8c24a, .12, 0, 0, 14); a.rotation.z = PI / 2; HAHN.add(a, cyl(.085, .085, .26, 0xe8c24a, .28, -.1, 0, 14), box(.1, .16, .1, 0xe8c24a, .12, .14, 0, .02), box(.36, .1, .1, 0xe2342f, .12, .25, 0, .04), box(.1, .1, .36, 0xe2342f, .12, .25, 0, .04)); }
// Moebel
const SOFA = grp(box(2.7, .42, 1.15, 0xe8563f, 0, .32, 0, .12), box(2.7, 1.0, .34, 0xd94a35, 0, .72, -.52, .12), box(.34, .74, 1.2, 0xd94a35, -1.3, .5, 0, .12), box(.34, .74, 1.2, 0xd94a35, 1.3, .5, 0, .12)); scene.add(SOFA);
const KISSEN = box(.75, .62, .3, 0xffd23f, 0, 0, 0, .14); scene.add(KISSEN);
const KAKTUS = grp(cyl(.26, .2, .36, 0xd9743f, 0, 0, 0, 16), box(.3, .66, .3, 0x4fa85a, 0, .48, 0, .13), box(.14, .3, .14, 0x4fa85a, .26, .56, 0, .06), box(.14, .24, .14, 0x4fa85a, -.25, .5, 0, .06), box(.18, .1, .18, 0xff6fa0, 0, .86, 0, .04)); scene.add(KAKTUS);
const ENTE = grp(box(.42, .24, .3, 0xffd93b, 0, 0, 0, .1), box(.24, .24, .24, 0xffd93b, .16, .2, 0, .08), box(.12, .07, .14, 0xff8a2a, .32, .18, 0, .02), box(.05, .06, .03, 0x2a1b3d, .2, .25, .12, .01)); scene.add(ENTE);
const BUECHER = [0x3e8fd0, 0x5bb36a, 0xe07ab0].map(c => { const g = grp(box(.42, .1, .32, c, 0, 0, 0, .02), box(.38, .06, .33, 0xfffaf0, .015, 0, .005, .01)); scene.add(g); return g; });
const KANNE = grp(); { const k = 0x3fae5c, a = cyl(.055, .07, .6, k, .42, .08, 0, 10); a.rotation.z = -.85; const b = cyl(.14, .09, .1, 0x57c774, .66, .29, 0, 12); b.rotation.z = -.85; KANNE.add(cyl(.27, .3, .5, k, 0, 0, 0, 20), a, b, box(.07, .07, .07, k, 0, .42, 0, .02), box(.46, .07, .09, k, 0, .5, 0, .03), box(.07, .3, .09, k, -.22, .37, 0, .03), box(.07, .3, .09, k, .22, .37, 0, .03)); } scene.add(KANNE);
const HANDY = () => grp(box(.27, .5, .07, 0x2a2440, 0, 0, 0, .04), box(.22, .42, .02, glow(0xb79bff), 0, 0, -.035, .01));
// Goldfisch schaut nach +x
const FI = grp(box(.62, .42, .28, 0xff7a1f, 0, 0, 0, .13), box(.3, .3, .24, 0xff9238, .24, -.02, 0, .1), box(.26, .14, .08, 0xffa54a, -.02, .25, 0, .04)); const flosse = grp(box(.3, .44, .07, 0xffa54a, -.13, 0, 0, .05)); flosse.position.x = -.29; FI.add(flosse, box(.06, .08, .1, 0xc4431a, .4, -.08, 0, .03));
const auge = [-1, 1].map(s => { const g = grp(box(.17, .19, .05, 0xffffff, 0, 0, 0, .05), box(.09, .11, .05, 0x2a1b3d, .02, 0, s * .012, .02)); at(g, .2, .08, s * .145); FI.add(g); return g; }); scene.add(FI);

// ---------- Raum B ----------
const SESSEL = grp(box(1.7, .44, 1.2, 0x4d7f8f, 0, .34, 0, .12), box(1.7, 1.5, .34, 0x43707f, 0, .95, -.55, .14), box(.34, .8, 1.25, 0x43707f, -.86, .52, 0, .12), box(.34, .8, 1.25, 0x43707f, .86, .52, 0, .12)); scene.add(SESSEL);
scene.add(box(1.5, .1, .8, 0x8a5a34, 4.6, .95, -1.5, .03)); [[4, -1.8], [5.2, -1.8], [4, -1.2], [5.2, -1.2]].forEach(([x, z]) => scene.add(box(.1, .92, .1, 0x7a4c2a, x, .46, z, .02)));
const blume = c => { const g = grp(cyl(.24, .18, .36, 0xe7e2d6, 0, .18, 0, 16), cyl(.2, .2, .04, 0x6b4a32, 0, .36, 0, 16)), s = grp(cyl(.03, .035, .6, 0x8f8a4a, 0, .3, 0, 8)); s.position.y = .36; const o = grp(cyl(.028, .028, .34, 0x8f8a4a, 0, .17, 0, 8)); o.position.y = .6; const k = grp(box(.18, .1, .18, 0x7a5a2c, 0, 0, 0, .04)); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.add(box(.17, .07, .17, c, cos(a) * .16, -.02, sin(a) * .16, .03)); } k.position.y = .36; o.add(k); s.add(o, box(.24, .04, .12, 0x9a8f45, .12, .26, 0, .02), box(.24, .04, .12, 0x9a8f45, -.12, .36, 0, .02)); g.add(s); g.userData = { s, o }; return g; };
const BL = [[4.2, 0xb98a5a], [4.95, 0xa8746a]].map(([x, c], i) => { const b = blume(c); scene.add(at(b, x, 1.0, -1.45 + i * .1)); return b; }); { const b = blume(0xb59a4a); BL.push(b); scene.add(at(b, 8.5, 0, -1.0)); b.scale.setScalar(1.5); }
scene.add(at(portraet(true), 4.6, 3.6, -3.3)); { const f = plane(1.4, 1.6, glow(0x1d2550), 7.6, 3.4, -3.36); scene.add(f, box(1.6, .13, .14, 0xfffaf0, 7.6, 4.25, -3.32, .03), box(1.7, .14, .24, 0xfffaf0, 7.6, 2.55, -3.28, .03), box(.13, 1.7, .14, 0xfffaf0, 6.85, 3.4, -3.32, .03), box(.13, 1.7, .14, 0xfffaf0, 8.35, 3.4, -3.32, .03), box(.3, .3, .02, glow(0xfff4c8), 7.9, 3.8, -3.34, .1)); }
{ const l = grp(cyl(.24, .28, .08, 0x5a4632, 0, .04, 0), cyl(.035, .035, 2.6, 0x5a4632, 0, 1.3, 0, 10), cyl(.26, .46, .5, glow(0xffe0a0), 0, 2.75, 0, 20)); scene.add(at(l, 8.1, 0, -2.6)); }
scene.add(box(3.2, .04, 1.8, 0xb5523f, 6.4, .02, -1.3, .02));

// ---------- Figuren ----------
const K = makeKubi(), O = makeKubi(true); scene.add(K.root, O.root);
const hk = HANDY(), ho = HANDY(); K.arms[1].add(at(hk, 0, -.6, -.2, .25, 1.5)); O.arms[0].add(at(ho, 0, -.6, -.2, -.25, 1.5));

// ---------- Wasser ----------
const NX = 200, NZ = 12, X0 = -2.9, X1 = 9.1, wx = i => X0 + (X1 - X0) * i / NX;
let t = 0, LA = 0;
const front = () => 3.2 + 9 * E.lin(clamp((t - Q) / 1.0));
const pegel = x => { if (x < 2.93) return LA; if (t < Q) return -.3; const f = front(); return x > f ? -.3 : mix(LA * .85, 1.15 + .5 * sin(clamp((x - 3) / 6) * PI), clamp((x - 2.9) / 1.2)) * E.io(clamp((f - x) / .9)); };
const wild = () => key(t, [[0, 1.5], [K3, 1.1], [F, 1.8], [K5, 1.3], [K6, .8], [O1, .35], [Q, .4], [Q + .1, 2.4]]);
const welle = (x, z) => { const p = pegel(x); return p < 0 ? p : p + .035 * wild() * (sin(x * 2.1 + t * 3.3) + .6 * sin(x * 4.7 - t * 4.6 + z * 1.6) + .5 * sin(z * 3.1 + t * 2.7)); };
const geo = (n, m, cl) => { const g = new THREE.BufferGeometry(), id = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); if (cl) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } g.setIndex(id); return g; };
const wo = new THREE.Mesh(geo(NX + 1, NZ + 1), new THREE.MeshPhongMaterial({ color: 0x5cc0f0, transparent: true, opacity: .72, side: 2, shininess: 90, specular: 0xaaddff, depthWrite: false }));
const wv = new THREE.Mesh(geo(NX + 1, 2, true), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .56, side: 2, depthWrite: false }));
const ws = new THREE.Mesh(geo(NX + 1, 2), glow(0xffffff, { transparent: true, opacity: .85, side: 2, depthWrite: false }));
[wo, wv, ws].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 5 + i; scene.add(m); });
function wasser(dunkel) {
  const p = wo.geometry.attributes.position, v = wv.geometry.attributes.position, c = wv.geometry.attributes.color, s = ws.geometry.attributes.position, a = col(0x3fbcff, 0x2a62c8, dunkel), b = col(0x1684e8, 0x163c98, dunkel);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.setXYZ(j * (NX + 1) + i, wx(i), welle(wx(i), -3.4 * j / NZ), -3.4 * j / NZ);
  for (let i = 0; i <= NX; i++) { const x = wx(i), y = welle(x, 0), n = NX + 1; v.setXYZ(i, x, Math.min(y, 0), 0.0); v.setXYZ(n + i, x, y, 0.0); c.setXYZ(i, b.r, b.g, b.b); c.setXYZ(n + i, a.r, a.g, a.b); s.setXYZ(i, x, y - .05, .012); s.setXYZ(n + i, x, y + .015, .012); }
  [p, v, c, s].forEach(q => q.needsUpdate = true); wo.geometry.computeVertexNormals(); wo.material.color = col(0x6cc8f4, 0x3b6fcf, dunkel);
}
// Tropfen
const NT = 900, tm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xa6e2ff, emissive: 0x2f7fb8 }), NT); tm.frustumCulled = false; scene.add(tm); let nt = 0; const D = new THREE.Object3D();
const tropf = (x, y, z, s) => { if (nt >= NT || s <= 0) return; D.position.set(x, y, z); D.rotation.set(x * 3 + t * 4, y * 2, z); D.scale.setScalar(s); D.updateMatrix(); tm.setMatrixAt(nt++, D.matrix); };
function strahl(x, y, z, vx, vy, vz, n, life, sp, s, stop = 99) { for (let i = 0; i < n; i++) { const u = t / life + i / n, k = Math.floor(u), q = (u - k) * life, r = m => (rnd(i * 7.3 + m + k * 3.1) - .5) * sp, px = x + (vx + r(1)) * q, py = y + (vy + r(2)) * q - 4.9 * q * q, pz = z + (vz + r(3)) * q; if (px > stop) continue; const h = pegel(px); if (py < h) { if (i % 3 === 0) tropf(px, h + .1 + rnd(i + k) * .2, pz, s * .8); continue; } tropf(px, py, pz, s * (.7 + .6 * rnd(i + 5))); } }
function platsch(t0, x, z, n, p, s = .11, d = .75) { const q = t - t0; if (q < 0 || q > d) return; const h = Math.max(0, pegel(x)); for (let i = 0; i < n; i++) { const a = rnd(i + t0) * 6.28, v = p * (.35 + .65 * rnd(i * 3 + t0)), y = h + v * (.8 + .5 * rnd(i + 9)) * q * 1.6 - 4.9 * q * q; if (y > h - .1) tropf(x + cos(a) * v * .55 * q, y, z + sin(a) * v * .45 * q, s * (1.3 - q)); } }

// ---------- Hilfen ----------
const arm = (c, i, x, z = 0, y = 0) => { const s = i ? 1 : -1; c.arms[i].rotation.set(x, y * s, z * s); };
const amOhr = (c, i, wackel = 0) => arm(c, i, -1.62 + wackel, -.3, 0);
const sitz = (c) => { c.body.position.y = -.42; c.legs.forEach((l, i) => l.rotation.set(-1.45, i ? .2 : -.2, 0)); };
const treib = (o, x, z, tief, ph, k = 1) => { const y = Math.max(tief * 0, welle(x, z) - tief); at(o, x, y, z, 0, .1 * sin(t * 2.1 + ph) * k, .13 * sin(t * 2.6 + ph) * k); return y; };
const std = [[0, 8.03], [K3, 8.15], [F, 8.35], [K5 - .1, 12.7], [K5 + 2, 12.8], [K6 - .1, 19.9], [O1, 20.05], [END, 20.2]];

function pose(tt, T) {
  t = tt; nt = 0; const mk = mund('k', T), mo = mund('o', T);
  // Licht
  const v = key(t, zeit), c3 = A => col(...stufe(A, v)), n3 = A => { const [a, b, k] = stufe(A, v); return mix(a, b, k); };
  hemi.color = c3(HI); sun.color = c3(SU); hemi.intensity = n3(HS); sun.intensity = n3(SS); himmel.material.color = c3(SK); scene.background = c3(SK); lampe.intensity = 14 * clamp(v - 1.6);
  sonne.position.set(key(t, [[0, -1.85], [F, -1.8], [K5, -1.35], [K6, -.85]]), key(t, [[0, 3.5], [F, 3.55], [K5, 3.98], [K5 + 2, 3.95], [K6, 2.85]]), -3.35); sonne.material.color = col(0xffe27a, 0xff6a3a, clamp(v - 1)); wolke.position.x = -1.95 + (t * .05 + v * .5) % 1.2; wolke.visible = v < 1.9;
  const h = key(t, std.map(([a, b]) => [a, b, E.lin])); zh.rotation.z = -h / 12 * 2 * PI; zm.rotation.z = -h * 2 * PI;
  LA = key(t, [[0, .66], [K2, .74], [K3, .86], [J1, .95], [K4, 1.05], [F, 1.3], [K5 - .1, 1.95], [K6 - .75, 2.1], [K6 - .1, 2.72], [Q, 2.8], [END, 1.75, E.out]]);

  // Kubi
  reset(K); K.root.visible = true; let kx, ky = 0, kz = -1.3, ry = 0, f = { smile: .7 }, sofa;
  const fg = E.io(clamp((t - Q) / 1.35)), sx = key(t, [[0, 1.5], [K3, 1.55], [F, .15], [K5, -.3], [K6, -.55], [Q, -.4], [Q + .18, 1.6, E.in], [END, 4.75, E.out]]), sz = key(t, [[0, -2.65], [K3, -2.6], [F, -1.55]]);
  const sy = Math.max(0, welle(Math.min(sx, 2.8), sz) - .46), sR = .05 * sin(t * 2.2); at(SOFA, sx, t > Q ? Math.max(sy, .9) + .9 * sin(clamp((t - Q - .1) / 1.1) * PI) : sy, sz, t > Q ? .55 * clamp((t - Q) * 2) : 0, .04 * sin(t * 1.7), t > Q ? -.22 * sin(clamp((t - Q) / 1.2) * PI) : sR);
  an(KANNE, scene); let kan = null;
  const gehen = (ph, a) => { walk(K, ph, a); };
  if (t < F) {
    kx = key(t, [[0, -.95], [K2, .2], [K3 - .6, .3], [K3 - .02, -1.62], [J1, -1.62], [K4 - .03, .5, E.out], [K4 + .1, .5], [PL, -1.62], [F, -1.62]]);
    ry = key(t, [[0, .55], [K2 - .1, .5], [K2 + .2, .75], [K3 - .6, .75], [K3 - .4, -1.1], [T1 + .15, -1.05], [T1 + .4, -.15], [J1, -.1], [K4 - .03, -.5], [PL - .1, -1.1], [F, -1.15]]);
    const lauf = t < K2 + .1 || (t > K3 - .6 && t < K3) || (t > K4 + .05 && t < PL);
    gehen(t * (t < K2 ? 8.5 : 14), lauf ? 1 : .12);
    amOhr(K, 1, .06 * sin(t * 7));
    if (t < K3 - .5) { // waten, dann Kaktus giessen
      const g = seg(t, K2 + .1, K2 + .5) * (1 - seg(t, K3 - .75, K3 - .5)); arm(K, 0, mix(-1.25 + .25 * sin(t * 8.5), -1.45, g), mix(.35, -.1, g)); an(KANNE, K.arms[0]); at(KANNE, 0, -1.0, .1, -PI / 2, 0, 0); KANNE.rotation.set(1.35 + .55 * g, -PI / 2, 0, 'XYZ');
      kan = g; f = t < K2 ? { open: mk, smile: .8, wide: .8, brow: -.5, browY: .7, sweat: .5 + .5 * sin(t * 5), lx: .2 } : { open: mk, brow: -.8, browY: .5, smile: -.2, lx: .5, ly: .2 };
      K.neck.rotation.z = .08 * sin(t * 6); K.neck.rotation.x = .08 * mk;
    } else if (t < T1) { arm(K, 0, -1.6 + .12 * sin(t * 40), -.25); f = { open: mk, brow: 1, smile: .3, lx: .3 }; K.neck.rotation.y = .5; K.body.rotation.x = -.12 * seg(t, K3, T1) + .02 * sin(t * 50); }
    else if (t < J1) { const u = E.back(clamp((t - T1 - .1) / .3)); arm(K, 0, mix(-1.6, -2.6, u), mix(-.2, .35, u)); f = { open: mk, smile: 1, brow: .2, browY: .5 }; K.neck.rotation.z = .1; }
    else if (t < K4 + .05) { const u = clamp((t - J1) / .33); ky = 1.0 * sin(u * PI) + .1; K.root.rotation.z = -.75 * sin(u * PI); arm(K, 0, -2.6 + sin(t * 30) * .5, .9); arm(K, 1, -1.5 + sin(t * 26) * .5, .8); f = { open: 1, wide: 1, browY: 1, smile: 0 }; }
    else if (t < PL) { arm(K, 0, -1.5, -.3); f = { open: mk, brow: 1.1, smile: -.3 }; }
    else { const b = .035 * sin(t * 55); arm(K, 0, -1.55, -.5); amOhr(K, 1); K.body.rotation.x = .1 + b; K.neck.rotation.y = .75; K.legs[0].rotation.x = .35; K.legs[1].rotation.x = -.3; f = { open: mk, brow: 1.1, smile: t > cap('BRAUCHE ICH NICHT!') ? .6 : -.2, sweat: .6 + .4 * sin(t * 9), lx: .5 }; }
    kz = -1.3;
  } else {
    const u = clamp((t - F) / .5); kx = mix(-1.62, sx, u); kz = mix(-1.3, sz + .12, u); ky = mix(0, SOFA.position.y + .46, u) + 1.2 * sin(u * PI) * (u < 1); ry = mix(-1.15, 0, u); if (u >= 1) { sitz(K); K.root.rotation.z = SOFA.rotation.z; ry = SOFA.rotation.y; }
    amOhr(K, 1, .05 * sin(t * 6)); arm(K, 0, -.95, .1);
    if (u < 1) { K.root.rotation.x = -.6 * sin(u * PI); arm(K, 0, -2.8, .5); f = { open: 1, wide: 1, browY: 1 }; }
    else if (t < K5 + .1) { f = { smile: .1, lx: key(t, [[K5 - .5, -.8], [K5 + .1, .9]]), wide: .6, browY: .6, open: .3 }; K.neck.rotation.y = f.lx * .45; }
    else if (t < K6 - .7) { const a = t > NETT + .22 ? 1 : 0; f = a && t < NETT + .95 ? { blink: 1, smile: -.4, brow: .5, open: mk * .6 } : { open: mk, smile: .9, lx: .5, browY: .2 }; K.neck.rotation.y = a ? -.25 : .3; }
    else if (t < O1 - .5) { K.neck.rotation.z = .3 * seg(t, K6 - .6, K6 - .1); K.neck.rotation.x = .1; f = { open: mk, smile: .9, brow: -.2, browY: .3, sweat: .5 + .5 * sin(t * 4), blink: blinkAt(t, [K6 + .7, K6 + 1.6]) }; arm(K, 0, -.8, .62); }
    else if (t < K7) { const g = t > cap('ICH HABE GAR'); K.neck.rotation.z = .2; f = { smile: g ? -.5 : .4, browY: g ? .9 : .4, wide: g ? .9 : 0, lx: .6, ly: -.1, blink: blinkAt(t, [O1 + .9, O1 + 1.25]) }; arm(K, 0, -.8, .62); }
    else if (t < O2) { K.neck.rotation.set(.12, -.35, .12); f = { open: mk, browY: .7, brow: .2, lx: -.7, ly: .6 }; arm(K, 0, -1.25, .55); }
    else if (t < K8 - .1) { const g = seg(t, DU + .5, O2 + 1.3); K.neck.rotation.set(0, mix(-.35, .75, g), .12); f = { wide: 1, browY: 1, smile: -.6, open: .12 * (1 - g), lx: mix(-.7, 1, g), ly: -.2 * g }; arm(K, 0, -.85, .6); }
    else if (t < Q) { K.neck.rotation.set(.05, .1, .16); f = { open: mk, smile: .5, smirk: .7, brow: -.5, browY: .5, lx: .1, sweat: .7, blink: blinkAt(t, [K8 + 1.0, K8 + 1.1]) }; arm(K, 0, -.85, .6); }
    else { arm(K, 0, -2.7 + .3 * sin(t * 13), .35); arm(K, 1, -2.7 + .3 * cos(t * 12), .5); f = { open: .85, smile: 1, wide: .5, browY: .6 }; }
    if (u >= 1) { an(KANNE, K.arms[0]); at(KANNE, .1, -.98, .1); KANNE.rotation.set(-K.arms[0].rotation.x, t > K6 - .7 ? -.25 : -PI / 2, 0); }
  }
  at(K.root, kx, ky, kz, ry, K.root.rotation.x, K.root.rotation.z); K.face(f); breathe(K, t);
  hk.visible = true;

  // Hahn, Kissen
  if (t < T1) { an(HAHN, scene); at(HAHN, -2.42 + (t > K3 ? .02 * sin(t * 60) : 0), 1.9, -1.3); HAHN.rotation.x = t > K3 ? .15 * sin(t * 30) : 0; }
  else if (t < J1 + .08) { an(HAHN, K.arms[0]); at(HAHN, -.1, -.72, 0, 0, 2.6); } else { an(HAHN, scene); const q = t - J1 - .08; at(HAHN, -1 + q * 3, 2.8 + 3 * q - 6 * q * q, -1.0 + q, 0, q * 9); HAHN.visible = q < 1.1; } if (t < J1) HAHN.visible = true;
  { const q = t - F; if (t < K4 + .05) at(KISSEN, SOFA.position.x - .75, SOFA.position.y + .82, SOFA.position.z - .1, .1, -.2, .1 + SOFA.rotation.z); else if (t < F) { an(KISSEN, scene); const u = seg(t, K4 + .05, PL); at(KISSEN, mix(.4, -2.3, u) + .03 * sin(t * 60) * u, mix(1.6, 1.9, u), mix(-1.1, -1.3, u), PI / 2 * u); } else if (q < .6) at(KISSEN, -2.3 + q * 7, 1.9 + 3.5 * q - 6 * q * q, -1.3 + q, 0, q * 8, q * 5); else treib(KISSEN, 1.9 - .25 * sin(t * .7), -.75, -.02, 3); }
  // Treibgut
  if (kan === null && t < F + .5) treib(KANNE, .9 + .2 * sin(t), -.7, -.05, 1);
  treib(KAKTUS, key(t, [[0, 1.75], [K2, 1.3], [K3, 1.45], [F, 2.2], [K6, 2.2]]), -.95, -.02, 2, 1.2);
  treib(ENTE, key(t, [[0, -1.9], [K3, -.4], [F, -1.7], [K5, -2.2], [K6, 1.35], [O1, 1.1], [Q, 1.3], [END, 6.0]]), -.42, -.06, .5, 1.3);
  BUECHER.forEach((b, i) => treib(b, [-2.2, .55, 2.45][i] + .25 * sin(t * .5 + i * 2), [-2.2, -2.7, -2.0][i], .01, i * 2.2, .8));
  // Goldfisch
  flosse.rotation.y = .6 * sin(t * 15); an(FI, scene); FI.scale.setScalar(1); auge.forEach(a => a.scale.setScalar(1));
  const J0 = K5 - .5, JE = K5 + .28;
  if (t < J0) { const u = t * .55, x = 1.7 * sin(u * 1.7 - 1.2), dir = cos(u * 1.7 - 1.2) > 0; at(FI, x, Math.max(.3, LA * .45 + .06 * sin(t * 3)), -.38, dir ? .15 : PI - .15); }
  else if (t < JE) { const u = (t - J0) / (JE - J0); at(FI, mix(-1.9, 1.35, u), welle(0, -.4) - .3 + 2.15 * sin(u * PI), -.35, 0, 0, 1.0 * cos(u * PI)); FI.scale.setScalar(1.15); }
  else if (t < K6 - .75) { const u = seg(t, NETT - .3, NETT, E.back); at(FI, 1.45, mix(LA - .8, welle(1.45, -.35) + .12, u), -.35, PI + .55, 0, .35 * u); FI.scale.setScalar(1.15); }
  else if (t < Q + 9) { an(FI, KANNE); const m = seg(t, K6 - .7, K6 - .4); at(FI, 0, mix(.1, .34, m) + .02 * sin(t * 5), .02, 0, 0, 1.15); FI.rotation.set(0, .2 + (t > K7 && t < K8 ? .35 * sin((t - K7) * 2) : 0), 1.1, 'YXZ'); if (t > O1 + 1.6 && t < K8) auge.forEach(a => a.scale.setScalar(1.35)); }

  // Alter Kubi
  reset(O); const oq = t - Q, ox = 6.55 + (oq > .3 ? .95 * E.io(clamp((oq - .3) / 1.0)) : 0), oy = oq > .3 ? Math.max(0, .95 * E.out(clamp((oq - .3) / .5)) + .1 * sin(t * 7)) : 0;
  at(SESSEL, ox, oy, -1.55, -.22, 0, oq > .3 ? -.22 * sin((oq - .3) * 4) : 0); sitz(O); at(O.root, ox, oy + .48, -1.42, -.22, 0, SESSEL.rotation.z); amOhr(O, 0, .04 * sin(t * 5)); arm(O, 1, -.55, .1);
  let fo = { open: mo, brow: .7, smile: -.3, lid: .25, lx: -.1, blink: blinkAt(t, [O3 + 1.1]) };
  if (t < O3 + 1.2) { const g = seg(t, O3 + .3, O3 + .8); arm(O, 1, mix(-.55, -1.1, g), mix(.1, .5, g)); O.neck.rotation.y = -.35 * g; fo.lx = -.7 * g; }
  else if (t < O4) { const g = seg(t, K9, K9 + .3); O.neck.rotation.y = mix(-.35, -.6, g); fo = { open: .1, wide: g, browY: g, smile: -.5, lx: -.9 }; }
  else if (t < Q) { arm(O, 0, -1.6, .2); arm(O, 1, -1.6, .2); O.neck.rotation.y = -.55; O.body.rotation.x = -.05; fo = { open: mo, wide: 1, browY: 1, smile: -.5, lx: -.9 }; }
  else { arm(O, 0, -2.8 + .3 * sin(t * 25), .5); arm(O, 1, -2.8 + .3 * cos(t * 22), .5); O.neck.rotation.y = -.35; fo = { open: 1, wide: 1, browY: 1, lx: -.6 }; } O.face(fo); breathe(O, t);
  BL.forEach((b, i) => { b.userData.s.rotation.z = (i % 2 ? -1 : 1) * (.25 + .05 * sin(t * 1.5 + i)); b.userData.o.rotation.z = (i % 2 ? -1 : 1) * (2.1 + .08 * sin(t * 2 + i)); b.visible = t < Q + .35 || i === 2; });
  // Wand bricht
  const beben = seg(t, K9 + .2, Q) * .03;
  WB.forEach(b => { const { p, i, j } = b.userData, q = t - Q - .012 * i % .1; if (q <= 0 || j > 6) { b.position.set(p.x + beben * sin(t * 45 + i * 2), p.y, p.z); b.rotation.set(0, 0, 0); return; } b.position.set(p.x + (3 + 6 * rnd(i)) * q, Math.max(.3, p.y + (1.5 + 3.5 * rnd(i + 4)) * q - 5 * q * q), p.z + (rnd(i + 8) - .35) * 2.6 * q); b.rotation.set(q * 5 * rnd(i), q * 4, q * 6 * rnd(i + 2)); });

  // Wasserstrahlen
  if (t < T1) { strahl(-2.55, 2.0, -1.3, 1.6, 2.2, .6, 50, .75, 2.4, .075); if (t < K3) strahl(-2.5, 1.9, -1.2, 2.6, .8, .5, 26, .7, 1.2, .07); }
  else if (t < J1) strahl(-2.45, 1.9, -1.3, 1.2, .3, .2, 60, .7, 1.0, .09);
  else if (t < PL) strahl(-2.45, 1.9, -1.3, 7, 1.0, .1, 220, .75, 1.0, .13);
  else if (t < F) { strahl(-2.45, 1.95, -1.2, .8, 2.6, 1.2, 80, .8, 4.2, .08); }
  else if (t < Q) { const g = t < K6 ? 1 : .6; if (LA < 1.95) strahl(-2.45, 1.9, -1.3, 6, 1.2, .1, 130, .7, 1.2, .12); strahl(-2.6, 3.3, -1.3, 4.2 * g, .8, .5, 90, .9, 1.0, .09); strahl(-2.6, 4.5, -1.3, 2.6, .3, .7, 60, 1.0, .8, .08); }
  if (kan > .5) strahl(kx + 1.0, 1.62, -.95, .55, -.2, 0, 34, .5, .5, .055);
  for (let k = .05; k < K2; k += .37) platsch(k, key(k, [[0, -.95], [K2, .2]]) + .3, -.8, 16, 2.1, .09, .5);
  platsch(K4 - .06, .5, -1.1, 60, 4.2, .15); for (let k = K4 + .15; k < PL; k += .13) platsch(k, .2 - (k - K4) * 3, -.9, 14, 2.4, .1, .5);
  platsch(F + .45, .1, -1.0, 50, 3.6, .14); platsch(J0 + .06, -1.7, -.35, 26, 2.8); platsch(JE - .03, 1.3, -.35, 34, 3.2); platsch(NETT - .25, 1.45, -.3, 14, 1.8, .08);
  if (t > NETT + .15 && t < NETT + .85) strahl(1.05, LA + .42, -.42, -3.0, 4.3, -1.6, 60, .5, .35, .065);
  for (let k = K6 - .3; k < O3; k += .5) platsch(k, -2.0 + 3.6 * rnd(k), -.6, 5, 1.2, .06, .5);
  if (t > K9 + .2) strahl(3.3, 3.0, -.8, 2.6 * seg(t, K9 + .2, Q), .6, .3, 60, .8, 1, .07); if (t > O4) { strahl(3.3, 1.8, -.4, 4, .8, .4, 70, .7, 1, .08); strahl(3.3, 3.8, -1.8, 3.4, .6, .6, 60, .9, 1, .08); }
  if (t > Q) { for (let i = 0; i < 260; i++) { const q = t - Q - rnd(i) * .7; if (q < 0 || q > .8) continue; const x0 = Math.min(8.4, 3.3 + (t - Q - q) * 7); tropf(x0 + (2 + 4 * rnd(i + 1)) * q, 1.2 + rnd(i + 2) * 1.8 + (1 + 3.5 * rnd(i + 3)) * q - 5 * q * q, -3 * rnd(i + 4) + q, .2 * (1.1 - q)); } }
  tm.count = nt; tm.instanceMatrix.needsUpdate = true; wasser(clamp(v - 1.3) * .65);

  // Kamera: eine Fahrt ohne Schnitt
  const C = (i, l) => key(t, l.map(a => [a[0], a[i], a[7] || E.io]));
  const w = [ // Zeit, Position, Ziel
    [0, .1, 1.95, 4.0, -.55, 1.55, -1.3], [K2 - .3, .5, 2.05, 5.0, .25, 1.5, -1.3], [K2 + .5, .9, 2.1, 4.7, .55, 1.55, -1.2], [K3 - .6, .6, 2.1, 4.7, .3, 1.55, -1.2],
    [K3 - .02, -.75, 2.1, 3.9, -1.75, 1.65, -1.3], [T1 + .3, -.9, 2.15, 3.5, -1.6, 1.75, -1.3], [J1, -.9, 2.15, 3.6, -1.55, 1.75, -1.3], [J1 + .13, .3, 2.25, 5.9, .25, 1.9, -1.2], [K4 + .12, .1, 2.2, 5.2, .1, 1.65, -1.2], [PL, -.75, 2.2, 4.4, -1.55, 1.7, -1.3], [F - .05, -.85, 2.2, 3.9, -1.65, 1.75, -1.3],
    [F + .6, .1, 3.0, 7.0, .0, 2.4, -1.4], [K5 + .2, .1, 3.2, 6.2, .1, 2.55, -1.3], [NETT + .2, .3, 3.3, 5.2, .35, 2.75, -1.2], [K6 - .8, .3, 3.3, 5.4, .3, 2.8, -1.2],
    [K6 - .05, -.5, 3.7, 4.9, -.65, 3.45, -1.3], [O1 - .3, -.55, 3.75, 4.6, -.7, 3.5, -1.3], [O1 + 1.6, -.6, 3.9, 3.6, -.75, 3.75, -1.3], [K7, -.6, 3.85, 3.6, -.8, 3.7, -1.3], [K7 + .5, -.8, 3.75, 3.4, -1.0, 3.55, -1.2], [DU + .45, -.7, 3.8, 3.5, -.85, 3.6, -1.2],
    [O2 + 1.45, 1.0, 4.1, 1.3, 1.6, 3.9, -3.3], [K8 - .3, 1.05, 4.1, 1.0, 1.65, 3.9, -3.3], [K8 + .15, -.4, 3.9, 4.0, -.7, 3.65, -1.3], [O3 - .75, -.4, 3.9, 3.8, -.7, 3.65, -1.3],
    [O3 + .2, 5.9, 2.3, 4.6, 6.05, 1.65, -1.4], [K9 - .1, 5.8, 2.3, 4.2, 6.1, 1.7, -1.4], [O4, 5.5, 2.3, 4.7, 5.8, 1.7, -1.4], [Q, 5.4, 2.4, 5.0, 5.6, 1.8, -1.4], [Q + .5, 5.4, 2.7, 6.4, 5.5, 2.1, -1.4], [END, 5.75, 2.6, 6.0, 5.8, 2.25, -1.4]];
  look(C(1, w), C(2, w), C(3, w), C(4, w), C(5, w), C(6, w), 50); cam.position.x += .03 * sin(t * 1.3); cam.position.y += .025 * sin(t * 1.9);
  shake(t, J1, .12, .4); shake(t, K4 - .06, .1); shake(t, F, .16, .5); shake(t, Q, .3, .9);
  const lx = clamp(cam.position.x, -1, 6.4); sun.target.position.set(lx, 2, -1.5); sun.position.set(lx - 3.2, 8, 9);
}

// ---------- Blase oben ----------
const MS = [[0, K3 - .1, '08:02'], [K3 - .05, F, '08:09'], [K5 - .3, K6 - .85, '12:41'], [K6 - .2, O1 - .52, '19:54']];
function nach(g, t) {
  const T = t, i = MS.findIndex(m => t >= m[0] && t < m[1]), ruf = t > O1 - .5 && t < Q; if (i < 0 && !ruf) return;
  const t0 = ruf ? O1 - .5 : MS[i][0], k = t0 === 0 ? 1 : E.back(clamp((t - t0) / .2)), wer = ruf && [[O1, K7 - .1], [O2, K8 - 1], [O3, K9], [O4, Q]].some(([a, b]) => t >= a && t < b) ? 'o' : 'k', w = 700, h = 150;
  g.save(); g.translate(W / 2, 285); g.scale(k, k); if (ruf && t < O1) g.rotate(.03 * sin(t * 60));
  g.fillStyle = 'rgba(27,18,48,.28)'; g.beginPath(); g.roundRect(-w / 2, -h / 2 + 10, w, h, 46); g.fill();
  g.fillStyle = ruf ? '#ffd23f' : '#7b4be0'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 46); g.fill();
  const c = ruf ? '#2a1b3d' : '#ffffff'; g.fillStyle = c; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '46px Lil'; g.fillText(ruf ? 'ANRUF: DER ALTE KUBI' : 'SPRACHNACHRICHT ' + (i + 1), -w / 2 + 48, -30);
  g.textAlign = 'right'; g.font = '40px Lil'; if (!ruf) g.fillText(MS[i][2], w / 2 - 44, 36);
  const n = ruf ? 34 : 26; for (let j = 0; j < n; j++) { const q = mund(wer, T + (j - n / 2) * .035), a = 6 + 44 * q * (.5 + .5 * rnd(j + Math.floor(t * 12))); g.fillRect(-w / 2 + 50 + j * 17.5, 36 - a / 2, 9, a); }
  g.restore();
}
start(pose, { nach });
