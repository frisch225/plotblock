// Folge 6: Angelsee. Boote zeigen mit dem Bug nach +z (zur Kamera). Der "Riesenfisch" ist der Stoepsel des Sees.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), fr = x => x - Math.floor(x);
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plan = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, { map: tex }));
const nosh = o => { o.traverse(m => m.castShadow = false); return o; };
scene.fog = new THREE.Fog(0xb5ecf2, 26, 60);

// ---------- Wasser ----------
const wT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2f9fd4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.fillStyle = ['#3cb0e2', '#2790c6', '#55c2ee', '#e4f9ff'][i % 4]; const s = i % 4 === 3 ? 10 : 34; g.beginPath(); g.roundRect(rnd(i) * w, rnd(i + 50) * h, s * (1.5 + 2 * rnd(i + 9)), s * .55, 6); g.fill(); } });
wT.wrapS = wT.wrapT = THREE.RepeatWrapping; wT.repeat.set(9, 9);
const wG = new THREE.PlaneGeometry(56, 56, 110, 110); wG.rotateX(-PI / 2); const wasser = new THREE.Mesh(wG, M(0xffffff, { map: wT, flatShading: true })); wasser.receiveShadow = true; scene.add(wasser);
const welle = (x, z, t) => .055 * Math.sin(x * 1.3 + t * 2.4) + .05 * Math.sin(z * 1.7 - t * 2.9 + x * .4);
const wogen = (t, a = 1) => { const p = wG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, welle(p.getX(i), p.getZ(i), t) * a); p.needsUpdate = true; };
// Strudel: Trichter aus Ringen
const sT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2f9fd4'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { g.strokeStyle = ['#e4f9ff', '#55c2ee', '#1f7fb6'][i % 3]; g.lineWidth = i % 3 ? 22 : 11; for (const o of [-w, 0]) { g.beginPath(); const x = i / 26 * w + o; for (let k = 0; k <= 20; k++) { const v = k / 20; g.lineTo(x + v * w * .55 + rnd(i) * 30, h * v); } g.stroke(); } } });
sT.wrapS = THREE.RepeatWrapping;
const tief = r => -3.4 / (1 + (r / 1.25) ** 2), sG = (() => { const N = 72, K = 40, P = [], U = [], I = []; for (let k = 0; k <= K; k++) { const r = .25 + 24 * (k / K) ** 2; for (let n = 0; n <= N; n++) { const a = n / N * 2 * PI; P.push(Math.cos(a) * r, tief(r), Math.sin(a) * r); U.push(n / N, 1 - k / K); } } for (let k = 0; k < K; k++) for (let n = 0; n < N; n++) { const a = k * (N + 1) + n, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; })();
const strudel = grp(new THREE.Mesh(sG, M(0xffffff, { map: sT, side: THREE.DoubleSide })), at(new THREE.Mesh(new THREE.CircleGeometry(.9, 32), new THREE.MeshBasicMaterial({ color: 0x0c2740 })), 0, -2.6, 0, 0, -PI / 2)); strudel.children[0].receiveShadow = true; scene.add(strudel);

// ---------- Ufer ----------
const ufer = grp(); scene.add(ufer);
for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, c = Math.cos(a), n = Math.sin(a); ufer.add(at(box(3.6, 4, 3, [0x7ccf5a, 0x6cc04e, 0x8ad966][i % 3], 0, 0, 0, .1), c * 14.4, -1.4 + rnd(i) * .4, n * 14.4, -a + PI / 2), at(box(3.2, 4, 2, 0xd9b27a, 0, 0, 0, .1), c * 13.2, -1.9, n * 13.2, -a + PI / 2));
  ufer.add(at(box(6, 4 + rnd(i + 4) * 5, 5, [0x57ad6b, 0x4a9d72, 0x69b85f][i % 3], 0, 0, 0, .3), c * 24, 1.2, n * 24, -a + PI / 2)); }
for (let i = 0; i < 26; i++) { const a = (i + rnd(i) * .6) / 26 * 2 * PI, r = 14 + rnd(i + 3) * 2.4, f = [0xff9d3c, 0xffc23c, 0xf2703f, 0x3fa564][i % 4], h = 1.4 + rnd(i + 8), b = grp(box(.4, h, .4, 0x8a5a36, 0, h / 2, 0, .05), box(1.8, 1.3, 1.8, f, 0, h + .5, 0, .12), box(1.2, .9, 1.2, f, .1, h + 1.5, 0, .12)); ufer.add(at(b, Math.cos(a) * r, .5, Math.sin(a) * r, a)); }
nosh(ufer);
const himmel = grp(); scene.add(himmel); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, w = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); himmel.add(at(grp(box(5, 1.1, 1.4, w, 0, 0, 0, .3), box(2.6, 1.2, 1.4, w, .6, .8, 0, .3)), Math.cos(a) * 36, 12 + rnd(i) * 6, Math.sin(a) * 36, -a + PI / 2)); } nosh(himmel);
const banner = grp(box(.16, 4, .16, 0x9a6233, -1.7, 1, 0, .02), box(.16, 4, .16, 0x9a6233, 1.7, 1, 0, .02), at(makeSign(3.4, .8, ['WETTANGELN'], 1, '#1f6fb6'), 0, 3.0, .1)); scene.add(banner);

// ---------- Boote ----------
const boot = (c, c2) => { const g = grp(box(1.6, .16, 3.0, 0xb87a45, 0, .1, 0, .02), box(1.5, .1, .4, 0xd9a066, 0, .42, -.95, .03)); for (const s of [-1, 1]) g.add(box(.16, .78, 3.1, c, s * .86, .24, 0, .05), box(.24, .1, 3.2, c2, s * .86, .66, 0, .04)); g.add(box(1.86, .78, .16, c, 0, .24, -1.52, .05), box(1.9, .1, .24, c2, 0, .66, -1.52, .04), box(1.5, .8, .5, c, 0, .26, 1.7, .1), box(1.0, .74, .4, c, 0, .3, 2.0, .1), box(1.5, .1, .6, c2, 0, .68, 1.72, .04)); scene.add(g); return g; };
const A = boot(0xe8483f, 0xfff2dc), B = boot(0x2f7f6b, 0xffd98a);

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true);
const weste = grp(box(.99, .5, .64, 0xff8a2a, 0, .42, 0, .1), box(1.01, .1, .66, 0xfff2dc, 0, .42, 0, .02)); K.tor.add(weste);
const hut = grp(box(1.62, .1, 1.7, 0xe9c46a, 0, 1.16, 0, .05), box(1.2, .42, 1.12, 0xf0d083, 0, 1.36, 0, .12), box(1.24, .12, 1.16, 0xd23a4e, 0, 1.25, 0, .04)); O.neck.add(nosh(hut));
const tang = grp(); for (let i = 0; i < 5; i++) tang.add(at(box(.16, .7 - i * .06, .08, 0x2f9e5f, 0, 0, 0, .03), -.5 + i * .22, 1.12, .62, 0, 0, .15 * Math.sin(i * 2))); tang.add(box(1.1, .1, 1.0, 0x2f9e5f, 0, 1.52, .15, .04)); K.neck.add(tang);

// Pokal, Koederfisch, grosser Fisch, Stoepsel
const gold = M(0xffc928, { emissive: 0x6b4300 }); const pokal = grp(box(.5, .18, .5, 0x4a2f22, 0, .09, 0, .03), cyl(.07, .12, .24, gold, 0, .3, 0), cyl(.32, .16, .42, gold, 0, .62, 0), at(new THREE.Mesh(new THREE.TorusGeometry(.13, .04, 10, 20), gold), -.33, .65, 0), at(new THREE.Mesh(new THREE.TorusGeometry(.13, .04, 10, 20), gold), .33, .65, 0));
pokal.add(at(plan(.26, .26, canvasTex(128, 128, (g) => { g.fillStyle = '#ffd94a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7a4300'; g.font = '110px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', 64, 70); })), 0, .62, .29)); scene.add(pokal);
const mini = grp(box(.42, .24, .14, 0x9fd4ff, 0, 0, 0, .06), box(.14, .26, .06, 0x5aa8e8, -.26, 0, 0, .02), box(.07, .08, .17, 0x1b1230, .12, .04, 0, .01)); scene.add(mini);
const HAUT = 0xff6f7d, FLO = 0xffc53d, fisch = grp(), fk_ = grp(); scene.add(fisch); fisch.add(fk_);
fk_.add(box(2.3, 1.55, 1.15, HAUT, 0, 0, 0, .38), box(1.9, .5, 1.17, 0xffd9c7, .1, -.5, 0, .2)); for (let i = 0; i < 3; i++) fk_.add(box(.2, 1.2, 1.19, 0xe04f66, -.05 - i * .4, .1, 0, .08));
fk_.add(at(box(.9, .55, .14, FLO, 0, 0, 0, .05), -.2, .92, 0, 0, 0, -.12)); const schwanz = grp(at(box(.9, .5, .16, FLO, 0, 0, 0, .06), -.35, .3, 0, 0, 0, -.7), at(box(.9, .5, .16, FLO, 0, 0, 0, .06), -.35, -.3, 0, 0, 0, .7)); schwanz.position.x = -1.2; fk_.add(schwanz);
const flosse = [-1, 1].map(s => { const g = grp(box(.32, .75, .12, FLO, 0, -.32, 0, .05)); at(g, .1, -.15, s * .6); fk_.add(g); return g; });
const augen = [-1, 1].map(s => { const g = grp(box(.5, .56, .4, 0xffffff, 0, 0, 0, .12)), p = box(.24, .3, .24, 0x2a1b3d, 0, 0, 0, .06), l = box(.54, .3, .44, 0xe04f66, 0, .16, 0, .08); g.add(p, l); at(g, .72, .42, s * .5); fk_.add(g); return { g, p, l, s }; });
const lippeO = box(.42, .24, .86, 0xd2304c, 1.16, -.16, 0, .1), lippeU = box(.42, .24, .8, 0xd2304c, 1.12, -.42, 0, .1), schlund = box(.3, .3, .6, 0x5a1526, 1.08, -.3, 0, .02); fk_.add(lippeO, lippeU, schlund);
const haube = grp(box(1.3, .5, 1.3, 0x8ee3f5, .1, .85, 0, .22), box(1.4, .16, 1.4, 0xffffff, .1, .64, 0, .07)); for (let i = 0; i < 6; i++) haube.add(box(.14, .14, .14, 0xff7ab0, -.4 + rnd(i) * 1.0, .9 + rnd(i + 5) * .15, .6, .05)); haube.scale.set(1.12, 1.2, 1.12); haube.position.set(-.1, .02, 0); fk_.add(haube);
const fischgesicht = ({ open = 0, lid = .4, px = .5, py = 0, wide = 0 }) => { augen.forEach(a => { a.g.scale.setScalar(1 + wide * .22); a.p.position.set(.16, py * .14, a.s * mix(.02, .12, px)); a.l.position.y = mix(.42, .1, lid); a.l.visible = lid > .02; }); lippeO.position.y = -.16 + open * .1; lippeU.position.y = -.42 - open * .3; schlund.scale.y = 1 + open * 1.2; schlund.position.y = -.3 - open * .1; };
const STAHL = 0xc7d3e0, ringM = M(STAHL, { emissive: 0x222a33 });
const stoepsel = grp(cyl(.86, .7, .42, 0x33363f, 0, .21, 0, 40), cyl(.92, .92, .12, 0x4b505c, 0, .46, 0, 40), cyl(.3, .3, .08, ringM, 0, .56, 0), at(new THREE.Mesh(new THREE.TorusGeometry(.24, .065, 12, 28), ringM), 0, .82, 0)); scene.add(stoepsel); stoepsel.traverse(o => o.castShadow = true);

// ---------- Unterwasser und Seegrund ----------
const loch = grp(at(new THREE.Mesh(new THREE.CircleGeometry(.95, 40), new THREE.MeshBasicMaterial({ color: 0x0b1626 })), 0, .03, 0, 0, -PI / 2), at(new THREE.Mesh(new THREE.TorusGeometry(1.05, .13, 12, 48), ringM), 0, .06, 0, 0, -PI / 2)); scene.add(loch);
const grund = grp(box(50, .3, 50, 0xe0b878, 0, -.15, 0, 0)); scene.add(grund);
for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 2.2 + rnd(i + 20) * 8; grund.add(at(box(.5 + rnd(i + 2), .05, .4 + rnd(i + 6) * .6, i % 2 ? 0xcf9f5f : 0xedca92, 0, 0, 0, .02), Math.cos(a) * r, .01, Math.sin(a) * r, a)); if (i % 3 === 0) grund.add(at(box(.6, .45, .5, 0x8f97a8, 0, 0, 0, .14), Math.cos(a) * (r + 1.2), .18, Math.sin(a) * (r + 1.2), a)); }
const pfuetzen = grp(); for (let i = 0; i < 7; i++) { const p = cyl(.5 + rnd(i) * .6, .5 + rnd(i) * .6, .02, 0x4bb6e4, Math.cos(i * 2.2) * (2.6 + i * .5), .03, Math.sin(i * 2.2) * (2.6 + i * .5)); p.castShadow = false; pfuetzen.add(p); } scene.add(pfuetzen);
const algen = [...Array(12)].map((_, i) => { const g = grp(), a = 2.2 + i * .42, r = 3 + rnd(i) * 2.4; for (let k = 0; k < 4; k++) g.add(at(box(.2, .75, .1, k % 2 ? 0x2f9e5f : 0x3cb872, 0, 0, 0, .04), 0, .35 + k * .6, 0)); at(g, Math.cos(a) * r * 1.1, 0, -Math.abs(Math.sin(a)) * r - 1); scene.add(g); return g; });
const blasen = [...Array(26)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06 + rnd(i) * .09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: .75 })); scene.add(m); return m; });
const strahlen = grp(); for (let i = 0; i < 4; i++) strahlen.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.8 + i * .3, 14), new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: .13, depthWrite: false })), -3 + i * 2, 4, -3 - i * .4, 0, 0, -.25)); scene.add(strahlen);

// ---------- Badezimmer ----------
const bad = grp(); scene.add(bad);
const kT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 5 === 0 ? '#ffd98a' : ['#8fe0c4', '#84d8bb'][(i + j) % 2]; g.beginPath(); g.roundRect(i * 128 + 5, j * 128 + 5, 118, 118, 12); g.fill(); } }); kT.wrapS = kT.wrapT = THREE.RepeatWrapping; kT.repeat.set(3, 2);
bad.add(at(plan(9, 6, kT), 0, 3, -2.2), at(plan(9, 6, kT), 3.4, 3, 1, -PI / 2), box(9, .2, 9, 0xe7e2f2, 0, -.1, 1, 0));
bad.add(box(1.7, 3.5, .1, 0xfff2dc, -1.55, 1.75, -2.16, .02), box(1.4, 3.3, .1, 0x4a3b66, -1.55, 1.65, -2.12, .01)); const tuer = grp(box(1.4, 3.3, .1, 0xf08a5d, .7, 1.65, 0, .03), box(1.0, 1.1, .06, 0xd9764a, .7, 2.4, .05, .03), box(1.0, 1.1, .06, 0xd9764a, .7, .95, .05, .03), box(.14, .14, .2, 0xffd23f, 1.24, 1.6, .1, .05)); at(tuer, -2.25, 0, -2.05); bad.add(tuer);
const wanne = grp(box(4.0, 1.15, .22, 0xffffff, 0, .72, .85, .1), box(4.0, 1.15, .22, 0xf1f1f8, 0, .72, -.85, .1), box(.22, 1.15, 1.9, 0xffffff, -1.95, .72, 0, .1), box(.22, 1.15, 1.9, 0xffffff, 1.95, .72, 0, .1), box(4.2, .16, .36, 0xffffff, 0, 1.3, .85, .07), box(4.2, .16, .36, 0xffffff, 0, 1.3, -.85, .07), box(3.8, .1, 1.6, 0x55c2ee, 0, 1.05, 0, 0)); for (const x of [-1.6, 1.6]) wanne.add(box(.3, .3, .3, 0xffc928, x, .12, .75, .08)); for (let i = 0; i < 40; i++) { const s = .2 + rnd(i) * .28; wanne.add(box(s, s, s, 0xffffff, -1.7 + rnd(i + 7) * 3.4, 1.12 + rnd(i + 3) * .16, -.55 + rnd(i + 11) * 1.15, .09)); } at(wanne, .55, 0, .9); bad.add(wanne);
bad.add(box(1.7, .12, .6, 0xc98f55, .55, 3.35, -1.9, .03), box(.12, .3, .4, 0x9a6233, .1, 3.17, -2, .02), box(.12, .3, .4, 0x9a6233, 1.0, 3.17, -2, .02));
const buerste = grp(box(.14, 1.3, .14, 0xc98f55, 0, .3, 0, .05), box(.24, .4, .3, 0x4a90e2, 0, 1.05, 0, .05), box(.2, .36, .16, 0xffffff, 0, 1.05, .2, .02)); scene.add(buerste);
const ente = grp(box(.42, .28, .34, 0xffd93b, 0, .14, 0, .1), box(.26, .26, .26, 0xffd93b, .12, .38, 0, .09), box(.14, .07, .16, 0xff8a2a, .29, .36, 0, .02), box(.05, .06, .28, 0x1b1230, .19, .42, 0, .01)); scene.add(ente);
const handtuch = grp(box(1.06, .2, .72, 0xffffff, 0, .72, 0, .08), box(.26, .7, .1, 0xffffff, -.3, .4, .32, .04), box(.26, .6, .1, 0xffffff, .3, .45, .32, .04), box(.27, .08, .11, 0x4ab8e8, -.3, .14, .32, .02), box(.27, .08, .11, 0x4ab8e8, .3, .24, .32, .02)); K.tor.add(handtuch);

// ---------- Rute, Schnur, Spritzer ----------
const rM = M(0x3b2a5a), sM = new THREE.MeshBasicMaterial({ color: 0xffffff }); let rute = null; const schnur = cyl(.018, .018, 1, sM, 0, 0, 0, 6); schnur.castShadow = false; scene.add(schnur);
const linie = (a, b) => { schnur.visible = true; schnur.position.copy(a).add(b).multiplyScalar(.5); schnur.scale.set(1, a.distanceTo(b), 1); schnur.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
const angel = (pts, eltern) => { rute = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .045, 8), rM); rute.castShadow = true; eltern.add(rute); rute.add(at(cyl(.16, .16, .14, 0xffc928), pts[0].x + .04, pts[0].y - .06, pts[0].z + .1, 0, 0, PI / 2)); };
const tropfen = [...Array(44)].map((_, i) => { const b = box(.13, .13, .13, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xbfeeff : 0xffffff }), 0, 0, 0, .02); b.castShadow = false; scene.add(b); return b; });
const spritz = (t, x, y, z, s = 1, v = 1) => tropfen.forEach((b, i) => { const k = fr(t * 1.7 + rnd(i)), a = rnd(i + 3) * 6.28, r = (.3 + rnd(i + 6)) * s; b.visible = true; b.position.set(x + Math.cos(a) * r * k, y + (2.6 * k - 3.2 * k * k) * (.5 + rnd(i + 9)) * s * v, z + Math.sin(a) * r * k); b.scale.setScalar(s * (1.2 - k)); b.rotation.set(k * 5, i, 0); if (b.position.y < y - .05) b.visible = false; });
const platsch = (k, x, y, z, s = 1) => { if (k <= 0 || k >= 1) return; tropfen.forEach((b, i) => { const a = rnd(i + 3) * 6.28, r = (.5 + rnd(i + 6)) * s * 1.5; b.visible = true; b.position.set(x + Math.cos(a) * r * k, y + (3.4 * k - 4 * k * k) * (.5 + rnd(i + 9)) * s, z + Math.sin(a) * r * k); b.scale.setScalar(s * (1.4 - k)); b.rotation.set(k * 5, i, 0); }); };
const welt = (g, x, y, z) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)); };

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x9ab8c0, 1.9), sun = new THREE.DirectionalLight(0xfff0d0, 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
{ const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = .5; c.far = 40; c.updateProjectionMatrix(); }

const alles = [wasser, strudel, ufer, himmel, banner, A, B, pokal, mini, fisch, stoepsel, loch, grund, pfuetzen, ...algen, ...blasen, strahlen, bad, buerste, ente, handtuch, tang, haube, schnur, ...tropfen];
const SH = TL.S;
// Kubi haelt die Rute rechts neben dem Gesicht; z = Zugkraft 0..1
const zieht = (t, s, z, x = 0, zz = -.3, lean = -.26) => { const w = Math.sin(t * 21) * .03; at(K.root, x, .16, zz); K.body.rotation.x = lean + w; K.neck.rotation.set(-lean * .6, .06 * Math.sin(t * 5), .06 * Math.sin(t * 9)); K.arms[0].rotation.set(-1.35, 0, .55); K.arms[1].rotation.set(-1.35, 0, -.1); K.legs[0].rotation.x = -.45; K.legs[1].rotation.x = -.3;
  const p = K.root.position, zt = p.z - lean * -1.2; angel([V(p.x + .22, 1.12, zt + .55), V(p.x + .55, 1.75, zt + .95), V(p.x + 1.0, mix(2.5, 2.15, z), zt + 1.4), V(p.x + 1.35, mix(2.6, 1.75, z), zt + 1.95), V(p.x + 1.45, mix(2.5, 1.15 + w, z), zt + 2.3)], A); return V(p.x + 1.45, mix(2.5, 1.15 + w, z), zt + 2.3); };
const leine = (tip, x, z) => { linie(welt(A, tip.x, tip.y, tip.z), V(x, -.1, z)); };

function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const a0 = SH[sh], a1 = SH[sh + 1], s = t - a0, d = a1 - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T);
  alles.forEach(o => o.visible = false); if (rute) { rute.removeFromParent(); rute.geometry.dispose(); rute = null; } dust.visible = false;
  const see = sh < 7 || sh === 8 || sh === 9; [K, O].forEach(reset); K.root.visible = O.root.visible = true; weste.visible = sh !== 13; pokal.scale.setScalar(1); fisch.scale.setScalar(1); fk_.rotation.set(0, 0, 0); mini.scale.setScalar(1); pokal.rotation.set(0, 0, 0); ente.scale.setScalar(1);
  A.add(K.root); B.add(O.root); at(A, 0, 0, 0); at(B, 0, 0, 0); at(ufer, 0, 0, 0); himmel.rotation.y = 0; hut.visible = true;
  scene.background = new THREE.Color(0xb5ecf2); scene.fog.color.set(0xb5ecf2); scene.fog.near = 26; scene.fog.far = 60; hemi.color.set(0xffffff); hemi.intensity = 1.9; sun.color.set(0xfff0d0); sun.intensity = 1.9; sun.position.set(-4, 9, 7); sun.target.position.set(0, 0, 0);
  if (sh !== 7 && sh !== 13) ufer.visible = himmel.visible = true;
  if (see && sh < 9) { wasser.visible = true; wogen(t); }
  flosse.forEach((f, i) => f.rotation.set((i ? -1 : 1) * .5, 0, .5 + .3 * Math.sin(t * 7 + i))); schwanz.rotation.y = .4 * Math.sin(t * 8);
  let fk = { smile: -.4, open: mk, brow: .6, blink: blinkAt(t, [6.2, 9.9, 18.9, 27.6, 29.2]) }, fo = { smile: -.2, open: mo, lid: .38, brow: .05, blink: blinkAt(t, [3.9, 9.6, 13.7, 19.2, 25.4, 28.1]) };
  const bob = (g, a = 1) => { g.position.y += welle(g.position.x, g.position.z, t) * .8; g.rotation.z += .03 * a * Math.sin(t * 2.2); };
  const haelt = (dx = .1) => { const h = welt(O.arms[1], 0, -.6, 0), m = V(h.x + dx + .05 * Math.sin(t * 5), h.y - .5, h.z + .15); linie(h, m); mini.visible = true; at(mini, m.x, m.y - .12, m.z, .3 * Math.sin(t * 9), 0, 1.1 + .35 * Math.sin(t * 17)); mini.scale.setScalar(1.25); };

  if (sh === 0) { // Riesenzug am ersten Bild
    A.visible = true; at(A, .16 * Math.sin(t * 3.1), -.06, 0, .1 + .12 * Math.sin(t * 2.3), .2 + .05 * Math.sin(t * 13)); ufer.rotation.y = -.25 * s; himmel.rotation.y = ufer.rotation.y; const tip = zieht(t, s, 1, -.15, -.35, -.3 - .08 * Math.sin(t * 6)); leine(tip, 1.55, 2.75); spritz(t, 1.5, .02, 2.7, .8);
    fk = { ...fk, open: Math.max(mk, .4), wide: 1, brow: -.9, browY: .9, sweat: .3 + .5 * p, lx: .3, ly: .15 }; look(-.35, 2.75, mix(7.5, 6.7, p), .42, 1.62, .4, 46); shake(t, .04, .16, .5); shake(t, 1.0, .1, .4); shake(t, 1.8, .1, .4); O.root.visible = false;
  } else if (sh === 1) { // der Alte mit Winzling und Pokal
    B.visible = banner.visible = pokal.visible = true; at(banner, 0, 1.75, -7.5); at(B, 0, 0, 0, -.12); bob(B); at(O.root, .1, .16, -.1); breathe(O, t); const u = seg(s, .1, .45, E.back); O.arms[1].rotation.set(-1.9 * u, 0, .35); O.arms[0].rotation.set(-.3, 0, -.75); O.neck.rotation.set(-.04, .06, .06 * Math.sin(t * 4)); haelt(); K.root.visible = false; B.add(pokal); at(pokal, -.38, .72, 1.5, .2); pokal.scale.setScalar(1.0);
    fo = { ...fo, lid: .42, smile: .9, smirk: 1, browY: .3, lx: s > 1.3 ? .5 : 0, ly: s > 1.3 ? .4 : 0 }; look(.4, 2.7, mix(6.9, 6.3, p), .17, 1.72, 0, 46);
  } else if (sh === 2) { // beide Boote
    A.visible = B.visible = pokal.visible = true; at(A, -1.12, -.05, .2, .22, .17 + .04 * Math.sin(t * 13)); at(B, 1.1, 0, -.6, -.25); bob(B); const tip = zieht(t, s, 1, -.1, -.35, -.26); leine(tip, .35, 2.9); spritz(t, .35, .02, 2.85, .6); K.neck.rotation.y = .55; at(O.root, .1, .16, -.1); O.arms[1].rotation.set(-1.9, 0, .2); haelt(); B.add(pokal); at(pokal, 0, .72, 1.6, .2);
    fk = { ...fk, brow: .3, smile: 1, lx: .7, browY: .3, open: Math.max(mk, .08), sweat: .6 }; const e = seg(s, .75, 1.0); fo = { ...fo, lid: mix(.4, .5, e), smile: -.8 * e, lx: -.7, brow: .5 * e }; look(.05, 3.2, mix(10.2, 9.6, p), .12, 1.6, 0, 45);
  } else if (sh === 3) { // Boot kippt
    A.visible = true; const k = seg(s, 0, 1.7); at(A, .1 * Math.sin(t * 9), mix(-.06, -.3, k), 0, .1, mix(.2, .44, k) + .04 * Math.sin(t * 15)); const tip = zieht(t, s, 1, -.15, mix(-.6, .35, k), -.34); leine(tip, 1.45, 3.1); spritz(t, .6, 0, 2.6, 1.15); O.root.visible = false; ufer.rotation.y = .5; if (s > 1.2) K.legs.forEach((l, i) => l.rotation.x = -.4 + .5 * Math.sin(t * 22 + i * PI));
    fk = { ...fk, open: Math.max(mk, .3), wide: 1, brow: -.9, browY: 1, sweat: .8, ly: .5, lx: .2 }; look(-.4, 2.9, mix(7.5, 6.9, p), .38, 1.5, .5, 46); shake(t, a0 + .05, .14, .4); shake(t, a0 + 1.1, .12, .5);
  } else if (sh === 4) { // der Alte verhandelt, hinten kaempft Kubi
    A.visible = B.visible = pokal.visible = true; at(A, -1.75, -.25, -4.6, .15, .42 + .06 * Math.sin(t * 15)); const tip = zieht(t, s, 1, 0, .1, -.3); leine(tip, -.3, -1.7); spritz(t, -.9, 0, -2.0, .9); at(B, .55, 0, 0, -.18); bob(B); at(O.root, .1, .16, -.1); breathe(O, t); O.arms[0].rotation.set(-.5, 0, -.2); O.arms[1].rotation.set(-1.0 - .1 * Math.sin(t * 8), 0, .75); B.add(pokal); const l = seg(s, .75, 1.05, E.back); at(pokal, -.6, .72 + .12 * l, 1.35, .2, 0, .1 * Math.sin(t * 9) * l); pokal.scale.setScalar(1.2); O.arms[0].rotation.x = mix(-.5, -1.25, l); O.neck.rotation.set(.02, -.12, .07);
    fk = { ...fk, open: .6, wide: 1, brow: -.9, browY: 1 }; fo = { ...fo, lid: .45, smile: .7, smirk: 1, lx: -.3 }; look(.35, 2.9, mix(6.9, 6.4, p), .12, 1.72, 0, 46);
  } else if (sh === 5) { // Niemals. Niemals. Na gut.
    A.visible = true; const g = seg(s, .8, 1.65, E.in); at(A, 0, mix(-.3, -1.28, g), 0, .1, mix(.44, .12, g)); zieht(t, s, 1, -.1, mix(.35, .0, g), mix(-.3, 0, g)); O.root.visible = false; K.neck.rotation.set(mix(.1, -.08, g), g < .9 ? .5 * Math.sin(t * 15) * (1 - g) : 0, 0); spritz(t, .2, 0, 1.6, g < 1 ? 1.1 : .35); const e = s > 2.35; ufer.rotation.y = .5;
    const tp = welt(A, 1.35, mix(1.15, 1.8, g), 2.0); linie(tp, V(1.5, -.1, 2.9)); fk = { ...fk, open: Math.max(mk, e ? .05 : .1), wide: e ? .3 : .3, brow: e ? -.6 : 1, browY: e ? .4 : 0, smile: -1, sweat: e ? .9 : .4 }; look(-.2, mix(2.8, 2.0, g), mix(6.6, 5.2, g), .1, mix(1.5, .75, g), .3, 45); puff(s - 1.6, 0, .1, .6, 1.2, .6, 0xd8f6ff);
  } else if (sh === 6) { // beide ziehen
    A.visible = pokal.visible = true; const r = Math.sin(s * 7.2 - .6), l = -.3 - .16 * r; at(A, 0, -.05, 0, .06, .16 + .07 * r); const tip = zieht(t, s, 1, -.42, .25, l); leine(tip, 1.25, 3.2); spritz(t, 1.2, 0, 3.0, .9); A.add(O.root); at(O.root, .5, .3, -.75); O.body.rotation.x = l; O.neck.rotation.set(.2, 0, -.05); O.arms[0].rotation.set(-1.35, 0, .35); O.arms[1].rotation.set(-1.3, 0, -.5); A.add(pokal); at(pokal, -.35, .72, 1.75, .2); pokal.visible = true;
    fk = { ...fk, open: Math.max(mk, .1), brow: 1, sweat: .7, smile: -1, blink: r > .55 && mk < .2 ? 1 : 0, lx: .3 }; fo = { ...fo, lid: .1, brow: .9, smile: -1, open: .25 + .2 * r }; look(-.45, 3.0, mix(7.1, 6.5, p), .22, 1.7, .2, 46); shake(t, a0 + .5, .08, .4); shake(t, a0 + 1.35, .1, .4);
  } else if (sh === 7) { // unter Wasser: was wirklich dran haengt
    grund.visible = strahlen.visible = loch.visible = stoepsel.visible = fisch.visible = true; algen.forEach((g, i) => { g.visible = true; g.children.forEach((c, k) => { c.position.x = Math.sin(t * 2.4 + i + k * .7) * .09 * k; c.rotation.z = Math.cos(t * 2.4 + i + k * .7) * .12; }); }); scene.background.set(0x1f86bd); scene.fog.color.set(0x1f86bd); scene.fog.near = 7; scene.fog.far = 17; hemi.color.set(0xbfeaff); hemi.intensity = 1.8; sun.color.set(0xd8f6ff); sun.position.set(-3, 10, 4);
    const weg = seg(s, d - .42, d, E.in), r = Math.max(0, Math.sin(t * 9)); at(stoepsel, .75, .02 + .09 * r + 9 * weg, .1, 0, 0, .1 * Math.sin(t * 27) * (1 - weg) - .1); loch.position.set(.75, 0, .1); const o = welt(stoepsel, 0, 1.0, 0); linie(o, V(o.x + .1, 14, o.z)); blasen.forEach((b, i) => { const k = fr(t * .8 + rnd(i)); b.visible = true; b.position.set(.75 + Math.cos(i * 2.4) * (.95 + k * .5), k * 5.2, .1 + Math.sin(i * 2.4) * (.95 + k * .3)); b.scale.setScalar(.6 + k + weg); });
    const n = seg(s, 0, .7, E.out); at(fisch, mix(-3.4, -1.05, n), 2.35 + .1 * Math.sin(t * 3), .3, mix(0, -.55, seg(s, .8, 1.1)), 0, -.12); fischgesicht({ open: weg > 0 ? .9 : .12 + .1 * Math.sin(t * 6), lid: weg > 0 ? 0 : .35, px: 1, py: s < .9 ? -.7 : 0, wide: weg > 0 ? 1 : 0 }); K.root.visible = O.root.visible = false;
    look(.0, 2.4, mix(9.8, 9.2, p), -.12, 2.0, 0, 46); shake(t, a1 - .42, .16, .42);
  } else if (sh === 8) { // Stoepsel im Boot
    A.visible = stoepsel.visible = pokal.visible = true; A.add(O.root); const f = seg(s, 0, .42, E.lin), up = seg(s, .55, .95, E.back), j = s > .42 ? Math.exp(-(s - .42) * 5) * Math.sin((s - .42) * 22) : 0; at(A, 0, -.05 - .12 * j, 0, .06 + .5 * seg(s, 2.0, d, E.in), .1 * j); if (s > .5) bob(A); ufer.rotation.y = 1.0 - .5 * seg(s, 2.0, d, E.in) * -1;
    at(stoepsel, 0, mix(4.6, .72, f * f), 1.45, .4, mix(-3, .12, f), 0); A.add(stoepsel); platsch(s / .9, 1.6, 0, 3.0, 1.2); A.add(pokal); at(pokal, 1.0, .72, .5, -.2); pokal.scale.setScalar(.8);
    at(K.root, -.58, .16, mix(-.75, -.35, up)); at(O.root, .68, .24, mix(-.95, -.55, up)); [K, O].forEach((c, i) => { c.body.rotation.x = -.55 * (1 - up); c.neck.rotation.set(.22 * up, (i ? -.1 : .1), i ? -.05 : .05); c.arms.forEach((a, q) => a.rotation.set(mix(-2.4, -.15, up), 0, (q ? 1 : -1) * mix(.6, .12, up))); });
    const z = seg(s, 1.75, 2.05, E.back); O.arms[0].rotation.set(-1.0 * z, 0, -.1 + .45 * z); fk = { ...fk, open: up < .5 ? .5 : .05, wide: up < .5 ? 1 : .7 - .5 * seg(s, 2, 2.4), brow: -.6, browY: .7, smile: -.8, ly: .8 * up, lx: s > 2.6 ? .7 : .15 }; fo = { ...fo, lid: .5 * up, wide: 1 - up, ly: s > 1.2 && s < 2.2 ? .7 : .1, lx: s > 2.4 ? -.6 : -.1, open: up < .5 ? .4 : mo };
    look(.0, 3.3, mix(7.1, 6.5, p), .05, 1.62, .1, 46); shake(t, a0 + .42, .2, .45);
  } else if (sh === 9) { // Strudel nah: die Welt dreht sich
    strudel.visible = A.visible = pokal.visible = stoepsel.visible = true; const w = 2.2 * s + 1.1 * s * s; strudel.position.set(-3.4, .35, -1.2); sT.offset.x = -w * .45; ufer.rotation.y = -w; himmel.rotation.y = -w; at(A, 0, .02, 0, .12 * Math.sin(t * 6), .05 * Math.sin(t * 7), .2 + .05 * Math.sin(t * 5)); A.add(O.root, pokal, stoepsel); at(pokal, 1.0, .72, .5, -.2); pokal.scale.setScalar(.8); at(stoepsel, 0, .72, 1.45, .4 + t);
    at(K.root, -.58, .16, -.35); at(O.root, .68, .24, -.55); const q = Math.sin(t * 8); K.arms.forEach((a, i) => a.rotation.set(-.3 + .3 * q, 0, (i ? 1 : -1) * (1.3 + .25 * q * (i ? 1 : -1)))); O.arms.forEach((a, i) => a.rotation.set(-.6, 0, (i ? 1 : -1) * .5)); K.neck.rotation.set(0, .3 * q, .16 * Math.sin(t * 6)); O.neck.rotation.set(0, .1, -.12 * Math.sin(t * 6)); K.body.rotation.z = -.16; O.body.rotation.z = -.14;
    fk = { ...fk, open: Math.max(mk, .1), wide: .8, brow: -.7, browY: .8, lx: Math.cos(t * 12), ly: Math.sin(t * 12), smile: -1 }; fo = { ...fo, lid: .3, smile: -1, lx: Math.cos(t * 9) * .8, ly: Math.sin(t * 9) * .8 }; spritz(t, 1.3, 0, 1.9, .9); look(.1, 3.4, mix(7.6, 7.0, p), .05, 1.6, 0, 46); cam.rotateZ(.08 * Math.sin(t * 4));
  } else if (sh === 10) { // Strudel von oben, der Fisch kommt vorbei
    strudel.visible = A.visible = pokal.visible = fisch.visible = true; strudel.position.set(0, 0, 0); sT.offset.x = -s * 1.5; const a = -.3 + s * 4.2 + s * s, R1 = mix(2.75, 2.5, p), b = a + PI - .5; A.rotation.order = 'YXZ'; at(A, Math.cos(a) * R1, tief(R1) + .1, Math.sin(a) * R1, -a, 0, .32); A.add(O.root, pokal); at(pokal, .55, .72, 1.6); at(K.root, -.38, .16, .45); at(O.root, .38, .16, -.75);
    K.arms[0].rotation.set(-2.7, 0, -.2); K.arms[1].rotation.set(-2.7 + .3 * Math.sin(t * 15), 0, .2); O.arms.forEach((q, i) => q.rotation.set(-.4, 0, (i ? 1 : -1) * .9)); K.neck.rotation.x = -.3; O.neck.rotation.x = -.2; const R2 = 2.3; at(fisch, Math.cos(b) * R2, tief(R2) + .45 + .3 * Math.abs(Math.sin(t * 6)), Math.sin(b) * R2, -b - PI / 2, 0, .1); fischgesicht({ open: .7, lid: 0, wide: 1, px: 1 }); spritz(t, Math.cos(b) * R2, tief(R2), Math.sin(b) * R2, 1.1);
    fk = { ...fk, open: Math.max(mk, .2), wide: .8, smile: 1, brow: -.3, browY: .8 }; fo = { ...fo, lid: .2, wide: .5, smile: -1, open: .3 }; sun.position.set(-4, 14, 5); look(0, 12.6, 9.3, 0, -.55, .55, 44);
  } else if (sh === 11) { // der See ist leer, der Pokal folgt dem Fisch
    grund.visible = pfuetzen.visible = loch.visible = A.visible = pokal.visible = stoepsel.visible = true; ufer.position.y = 2.6; ufer.rotation.y = 2; loch.position.set(0, 0, 0); algen.forEach((g, i) => { if (i % 3 === 0) { g.visible = true; g.children.forEach((c, k) => { c.position.x = k * .1; c.rotation.z = -.3; }); } });
    A.add(O.root); at(A, .1, .22, -3.4, .12, 0, -.13); at(K.root, -.62, .16, .1); at(O.root, .7, .2, 0); const f = seg(s, .1, .75, E.in); fisch.visible = f < 1; at(fisch, 0, mix(.7, -2.6, f), 0, .5, 0, -PI / 2 + .12 * Math.sin(t * 24)); fischgesicht({}); schwanz.rotation.y = .9 * Math.sin(t * 28); scene.add(pokal, stoepsel); at(stoepsel, 1.75, .02, -1.2, .4, 0, 0);
    const r = seg(s, .55, 1.25, E.lin), c = seg(s, 1.7, 2.05, E.in), wk = s > 1.25 && c === 0 ? .28 * Math.sin((s - 1.25) * 17) : 0; pokal.position.set(mix(-2.6, -.95, r) + .7 * c, mix(.32, .2, r) - 1.9 * c, mix(.9, .25, r)); pokal.rotation.set(0, 0, r < 1 ? -r * 4 * PI : wk - 2.2 * c); pokal.scale.setScalar(1.25); pokal.visible = c < 1;
    [K, O].forEach((q, i) => { q.neck.rotation.set(.25, i ? -.15 : .1, i ? .05 : -.05); breathe(q, t); }); O.arms[0].rotation.set(-1.4 * seg(s, .7, 1.0, E.back), 0, -.1); tang.visible = true; fk = { ...fk, ly: .8, smile: -.6, wide: .5, browY: .5, brow: -.4, open: s < .8 ? .4 : .04 }; fo = { ...fo, lid: .35, ly: .8, smile: -1, brow: -.5 }; look(.1, 4.3, mix(7.3, 6.8, p), -.12, .62, -1.5, 46); platsch((s - .72) / .6, 0, .1, 0, .7); shake(t, a0 + 2.0, .05, .25);
  } else if (sh === 12) { // Fazit
    grund.visible = pfuetzen.visible = A.visible = tang.visible = mini.visible = true; ufer.position.y = 2.6; ufer.rotation.y = 2; A.add(O.root); at(A, 0, .22, -.6, .06, 0, -.1); at(K.root, -.62, .16, .0); at(O.root, .7, .2, -.05); breathe(K, t); breathe(O, t); const z = seg(s, .1, .4, E.back) * (1 - seg(s, 1.9, 2.1)); O.arms.forEach((a, i) => a.rotation.set(-.5 * z, 0, (i ? 1 : -1) * mix(.1, .9, z))); O.neck.rotation.set(0, -.35, .04);
    const m = seg(s, 2.0, 2.25, E.back); K.arms.forEach((a, i) => a.rotation.set(-.75 * m, 0, (i ? -1 : 1) * mix(-.1, .55, m))); K.neck.rotation.set(mix(.1, -.16, m), mix(.3, -.1, m), .05 * Math.sin(t * 5)); at(mini, -.3, .14 + .75 * Math.abs(Math.sin(t * 6)), 1.95, .6, 0, .5 * Math.sin(t * 12)); mini.scale.setScalar(1.5);
    fk = { ...fk, lid: .35 * m, brow: .5 * m, smile: m > .5 ? .3 : -.4, lx: m > .5 ? -.4 : .7, browY: .2 }; fo = { ...fo, lid: .42, brow: .5, lx: -.7, smile: -1 }; if (s < .5) spritz(t, 0, 2.6, .2, .3); look(-.12, 2.7, mix(6.8, 6.3, p), .03, 1.85, -.4, 46);
  } else { // Badezimmer
    bad.visible = fisch.visible = pokal.visible = buerste.visible = haube.visible = handtuch.visible = ente.visible = true; O.root.visible = false; scene.background.set(0x3b3357); const o = seg(s, .02, .3, E.out); tuer.rotation.y = -1.9 * o; const sch = seg(s, d - .75, d - .55, E.out), g = seg(s, .12, .65);
    scene.add(K.root, pokal); at(K.root, mix(-1.5, -1.05, g), .08, mix(-2.2, -.6, g), .4); if (g < 1) walk(K, t * 12, .7); K.arms[1].rotation.set(mix(-1.3, -2.5, sch), 0, mix(-.1, .5, sch)); K.arms[0].rotation.set(mix(-.2, -2.5, sch), 0, mix(-.2, -.5, sch)); K.neck.rotation.set(-.05, .1, Math.sin(t * 30) * .04 * sch); { const h = welt(K.arms[1], 0, -.62, .1), kf = Math.max(0, s - (d - .7)); at(ente, h.x + kf * .8, sch > 0 ? Math.max(.05, h.y + 1.2 * kf - 5 * kf * kf) : h.y, h.z + .1 + kf, -.5, 0, kf * 5); }
    const sieh = seg(s, .95, 1.15, E.back); at(fisch, .95, 1.75 + .03 * Math.sin(t * 4), .85, PI + mix(1.15, .55, sieh), 0, 0); fk_.rotation.z = .42; const sb = s < .95 ? Math.sin(t * 13) : 0; flosse[0].rotation.set(1.1, 0, .9); flosse[1].rotation.set(-1.3, 0, .8 + .4 * sb); at(buerste, 2.0, 2.0 + .22 * sb, 1.2, 0, 0, .5); fischgesicht({ open: mo * .95, lid: s < .95 ? .95 : .3 - .1 * mo, px: .3, wide: .25 * sieh });
    at(pokal, .55, 3.42, -1.85, .1); pokal.scale.setScalar(1.45); fk = { ...fk, open: Math.max(mk, .9 * sch), wide: Math.max(sch, .5 * sieh), brow: sch ? -.8 : 0, browY: Math.max(sch, .6 * sieh), smile: s < .8 ? .8 : -.5, lx: .6 }; hemi.color.set(0xfff6ea); sun.position.set(-3, 8, 7); sun.target.position.set(0, 1, 0); look(-.2, 3.0, mix(9.0, 8.4, p), .28, 2.05, 0, 46); shake(t, a0 + .1, .08, .3); shake(t, a1 - .72, .1, .4);
  }
  if (O.root.visible) O.face(fo); if (K.root.visible) K.face(fk);
}
start(pose, { blitz: [] });
