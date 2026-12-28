// Folge 13: Flugzeug. Bug zeigt nach +x, Kamera steht bei +z. Kabinenboden, Tuerschwelle und Tragflaeche liegen auf y=2.4 (F).
// Q = Flugzeug samt Figuren (neigt sich), welt() = Boden/Wolken ziehen nach -x. C = Kabine von innen (Fensterwand bei z=0), D = Cockpit.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, sit, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, F = 2.4;
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
cam.far = 420; scene.fog = new THREE.Fog(0xcfe8fb, 60, 230);

// ---------- Himmel, Boden, Wolken ----------
scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(8, 512, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#1f78d8'); v.addColorStop(.36, '#62b4f7'); v.addColorStop(.5, '#d9effd'); v.addColorStop(1, '#d9effd'); g.fillStyle = v; g.fillRect(0, 0, w, h); }) })));
const feld = canvasTex(1024, 1024, g => { const c = ['#7cc65c', '#8fd06a', '#69b552', '#a8d36b', '#d9cf6e', '#5fa84c']; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = c[Math.floor(rnd(i * 17 + j) * 6)]; g.fillRect(i * 64, j * 64, 65, 65); } }); feld.wrapS = feld.wrapT = THREE.RepeatWrapping; feld.repeat.set(4, 4);
const boden = grp(), rasen = at(new THREE.Mesh(new THREE.PlaneGeometry(720, 720), M(0xffffff, { map: feld })), 0, -.05, 0, 0, -PI / 2); rasen.receiveShadow = true; boden.add(rasen); scene.add(boden);
const bahn = grp(box(400, .1, 26, 0x6d7484, 0, -.05, 6, 0)); boden.add(bahn); const rollt = [];
const roll = (o, x, y, z, L) => { at(o, x, y, z); o.x0 = x; o.L = L; rollt.push(o); boden.add(o); };
for (let i = 0; i < 12; i++) { roll(box(3.4, .04, .5, 0xffffff, 0, 0, 0, 0), i * 7, .02, 8.2, 84); roll(box(.3, .3, .3, glow(i % 2 ? 0xffd23f : 0xff7a2f), 0, 0, 0, .05), i * 7 + 3, .15, -4.5, 84); }
for (let i = 0; i < 16; i++) { const s = 1.6 + 1.4 * rnd(i), g = grp(box(.6, 1.6, .6, 0x7a4f30, 0, .8, 0, 0), box(2.2, 2.4, 2.2, i % 2 ? 0x3f9a4c : 0x57b356, 0, 2.6, 0, .1)); g.scale.setScalar(s); roll(g, i * 9 + 4 * rnd(i + 5), 0, -22 - 26 * rnd(i + 9), 144); }
[0, 1, 2].forEach(i => { const g = grp(box(20, 8, 9, [0xe9eef5, 0xf6d9b8, 0xd4e3f3][i], 0, 4, 0, .1), box(20.6, 1, 9.6, [0xe04f3f, 0x4a78d8, 0xff9a3c][i], 0, 8.3, 0, .1)); for (let k = 0; k < 5; k++) g.add(box(2.4, 2.6, .2, 0x7fb6e8, -7.6 + k * 3.8, 4.4, 4.55, .05)); roll(g, i * 48, 0, -36, 144); });
{ const g = grp(box(2.6, 15, 2.6, 0xf2f2f2, 0, 7.5, 0, .1), box(5.4, 3, 5.4, 0x6fb0e6, 0, 16, 0, .1), box(6, .7, 6, 0xe04f3f, 0, 17.8, 0, .1)); roll(g, 27, 0, -33, 144); }
boden.traverse(o => { o.castShadow = false; });
const wolken = grp(); for (let i = 0; i < 34; i++) { const g = grp(), s = 1.3 + 2.4 * rnd(i); for (let k = 0; k < 4; k++) { const b = box(2 + 1.6 * rnd(i * 5 + k), 1 + .7 * rnd(i + k), 1.6, 0xffffff, -2.2 + 1.5 * k, .4 * rnd(i * 3 + k), rnd(k + i) * .8, .25); b.castShadow = b.receiveShadow = false; b.material.emissive.set(0x8fa4b8); g.add(b); } g.scale.setScalar(s); g.x0 = i * 5.9 + 5 * rnd(i + 2); g.y0 = -26 + 52 * rnd(i + 11); g.z0 = -16 - 55 * rnd(i + 21); wolken.add(g); } scene.add(wolken);
// alt = Flughoehe, w = zurueckgelegter Weg, vy = Wolken steigen (Sturzflug)
const welt = (alt, w, wv = 1, vy = 0) => { boden.position.y = -alt; bahn.visible = alt < 40; rollt.forEach(o => { o.visible = alt < 40; o.position.x = ((o.x0 - w) % o.L + o.L * 1.5) % o.L - o.L / 2; }); feld.offset.x = w / 180; wolken.visible = alt > 4; wolken.children.forEach(g => g.position.set(((g.x0 - w * wv) % 200 + 300) % 200 - 100, ((g.y0 + vy) % 52 + 78) % 52 - 26, g.z0)); };

// ---------- Flugzeug aussen ----------
const Q = grp(), P = grp(); Q.position.y = 3; P.position.y = -3; Q.add(P); scene.add(Q);
const WS = 0xfafbff, TK = 0xff7a2f, BL = 0x2f62c9;
P.add(box(15.1, .5, 3.8, 0xc9d3e2, -1.5, 2.15, 0, .12), box(15.1, .62, 3.8, WS, -1.5, 6.2, 0, .16), box(6.15, 3.55, 3.8, WS, -5.97, 4.15, 0, .02), box(6.35, 3.55, 3.8, WS, 2.87, 4.15, 0, .02));
P.add(box(2.4, 4.0, 3.5, WS, 7.1, 4.1, 0, .4), box(1.8, 2.7, 2.8, WS, 8.6, 3.75, 0, .5), box(.8, 1.3, 1.5, TK, 9.5, 3.5, 0, .3), box(1.5, 1.15, 3.56, 0x27406b, 7.5, 5.2, 0, .15));
P.add(box(1.7, 3.7, .4, BL, -8.3, 8, 0, .12), box(1.2, 1.0, .46, TK, -8.5, 9.2, 0, .1), box(1.8, .3, 9, WS, -8.1, 5.6, 0, .1), box(1.3, 3, 3, WS, -9.4, 4.7, 0, .4));
[[-6.0, 6.1], [2.87, 6.3]].forEach(([x, w]) => P.add(box(w, .34, .06, TK, x, 2.86, 1.91, .02), box(w, .16, .06, BL, x, 3.16, 1.91, .02)));
const fenster = [-7.4, -5.2, 1.5, 3.7].map(x => { const g = grp(box(1.55, 1.75, .1, 0xc3cede, 0, 0, 0, .05), box(1.25, 1.45, .12, 0x9fd6ff, 0, 0, .01, .05)); at(g, x, 4.65, 1.9); P.add(g); return g; });
const rollo = box(1.25, 1.45, .06, 0xe9dcc3, 1.5, 4.65, 2.0, .03); P.add(rollo);
P.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.6, .8), new THREE.MeshLambertMaterial({ transparent: true, map: canvasTex(920, 160, (g, w, h) => { g.font = '150px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2f62c9'; g.fillText('KLOTZ AIR', w / 2, h / 2 + 8, w); }) })), 2.8, 6.0, 1.915));
P.add(at(box(2.75, 3.7, .1, 0xf3dfb9, 0, 0, 0, 0), -1.6, 4.1, -1.7), box(2.6, .06, 3.4, 0xc9463c, -1.6, 2.43, 0, 0), box(.12, 3.6, .5, 0xc3cede, -2.95, 4.15, 1.68, .02), box(.12, 3.6, .5, 0xc3cede, -.27, 4.15, 1.68, .02), box(2.8, .12, .5, 0xc3cede, -1.6, 5.92, 1.68, .02), box(.9, 2.9, .06, 0x8a5a3c, -2.2, 3.9, -1.63, .03), box(1.0, 1.2, .5, 0x9a6233, -.9, 5.2, -1.4, .05));
const lampe = new THREE.PointLight(0xffe0b0, 14, 7); lampe.position.set(-1.6, 5.3, 1.2); P.add(lampe);
const tuer = grp(box(2.62, 3.5, .14, WS, 0, 0, 0, .06), box(1.0, 1.1, .16, 0x9fd6ff, 0, .55, .01, .05), box(.6, .16, .2, 0x8995a8, .7, -.5, .06, .04), box(2.6, .34, .16, TK, 0, -1.3, .01, .02)); P.add(tuer);
const fan = [1, -1].map(s => { P.add(box(4.1, .3, 7.6, 0xdfe6f0, 2.6, 2.24, s * 5.6, .1), box(1.2, .26, 7.4, TK, 4.4, 2.24, s * 5.55, .1)); const e = grp(at(cyl(.85, .7, 2.6, WS), 0, 0, 0, 0, 0, -PI / 2), at(cyl(.72, .72, .1, 0x33415e), 1.31, 0, 0, 0, 0, -PI / 2)), f = grp(); for (let i = 0; i < 6; i++) { const b = box(.05, 1.3, .16, 0xaab6c8, 0, 0, 0, 0); b.rotation.x = i * PI / 6; f.add(b); } f.position.x = 1.38; e.add(f); at(e, 3.6, 1.25, s * 6.4); P.add(e); return f; });
const raeder = grp(); [[1.6, 1.3], [1.6, -1.3], [7, 0]].forEach(([x, z]) => raeder.add(at(cyl(.55, .55, .4, 0x2a2f3d), x, .55, z, 0, PI / 2), at(cyl(.25, .25, .44, 0xc3cede), x, .55, z, 0, PI / 2), box(.2, 1.6, .2, 0x8995a8, x, 1.3, z, 0))); P.add(raeder);
const wagen = grp(box(.95, 1.15, .8, 0x9fb0c8, 0, .72, 0, .06), box(1.0, .08, .86, 0xffffff, 0, 1.32, 0, .03), box(.8, .4, .04, TK, 0, .85, .41, .02)); [-1, 1].forEach(s => wagen.add(at(cyl(.12, .12, .1, 0x2a2f3d), s * .35, .12, .3, 0, PI / 2)));

// ---------- Huhn (blickt nach +z) ----------
const muetze = s => { const g = grp(cyl(.78, .62, .34, 0x1d2c57, 0, .2, 0, 24), cyl(.64, .64, .16, 0x10193a, 0, .0, 0, 24), box(.9, .07, .45, 0x0a0f22, 0, -.05, .62, .03), box(.3, .24, .08, 0xffd23f, 0, .1, .68, .03), box(.62, .07, .05, 0xffd23f, 0, .02, .66, .02)); g.scale.setScalar(s); return g; };
const zettel = () => grp(box(.62, .32, .03, 0xfff7e2, 0, 0, 0, .01), box(.16, .32, .036, TK, -.2, 0, 0, .01), box(.26, .05, .036, 0x2f62c9, .1, .06, 0, 0), box(.26, .05, .036, 0x2f62c9, .1, -.05, 0, 0));
const H = (() => { const w = 0xffffff, g = grp(box(.74, .6, .92, w, 0, .58, 0, .16), at(box(.5, .5, .24, w, 0, 0, 0, .08), 0, .84, -.5, 0, -.45), box(.5, .3, .2, 0xffe9d2, 0, .5, .4, .08)); [-1, 1].forEach(s => g.add(box(.08, .34, .08, 0xffa62b, s * .17, .17, .02, .01), box(.22, .06, .3, 0xffa62b, s * .17, .03, .1, .02)));
  const fl = [-1, 1].map(s => { const p = grp(box(.12, .42, .62, 0xeef1f6, 0, -.17, 0, .05)); p.position.set(s * .41, .76, 0); g.add(p); return p; });
  const k = grp(box(.46, .74, .46, w, 0, .22, 0, .12), box(.12, .2, .16, 0xe23b32, 0, .66, .14, .03), box(.12, .28, .16, 0xe23b32, 0, .68, -.02, .03), box(.12, .18, .16, 0xe23b32, 0, .64, -.17, .03), box(.14, .2, .1, 0xe23b32, 0, .02, .27, .03)); k.position.set(0, .86, .3); g.add(k);
  const s1 = box(.24, .09, .26, 0xffa62b, 0, .235, .34, .02), s2 = box(.2, .06, .2, 0xe98a12, 0, .165, .31, .02); k.add(s1, s2);
  const au = [-1, 1].map(s => { const e = grp(box(.15, .17, .04, glow(0x1b1230), 0, 0, 0, .02), box(.05, .05, .05, glow(0xffffff), -.03, .04, .01, .01)); at(e, s * .13, .39, .23); k.add(e); return e; });
  const tk = zettel(); at(tk, .05, .16, .5, .2, 0, -.08); k.add(tk); const mz = muetze(.52); at(mz, 0, .64, .02, 0, -.06); k.add(mz); return { g, k, fl, au, s2, tk, mz }; })();

// ---------- Kabine innen ----------
const C = grp(), FX = .95, FY = 2.1, FB = 1.95, FH = 2.1, WAND = 0xf4ecdc; scene.add(C);
C.add(box(8, 8, .3, WAND, FX - FB / 2 - 4, 2, 0, 0), box(8, 8, .3, WAND, FX + FB / 2 + 4, 2, 0, 0), box(FB + .1, 4, .3, WAND, FX, FY + FH / 2 + 2, 0, 0), box(FB + .1, 4, .3, WAND, FX, FY - FH / 2 - 2, 0, 0));
[[0, FH / 2 + .06, FB + .4, .2], [0, -FH / 2 - .06, FB + .4, .2], [-FB / 2 - .06, 0, .2, FH + .3], [FB / 2 + .06, 0, .2, FH + .3]].forEach(([x, y, w, h]) => C.add(box(w, h, .3, 0xffffff, FX + x, FY + y, .1, .08)));
C.add(box(16, .16, .1, TK, 0, .62, .2, .02), box(16, .9, .12, 0xb9c6da, 0, .1, .18, .02), box(16, .2, 9, 0x46598c, 0, -.25, 4, 0), box(16, 1.1, 1.5, 0xe3e8f1, 0, 4.35, .8, .14), box(16, .1, .1, 0xffd23f, 0, 3.84, 1.5, .02), box(16, .3, 9, 0xffffff, 0, 5.1, 4, 0)); [-3.2, -1, 1.2, 3.4].forEach(x => C.add(box(.5, .1, .1, 0x8995a8, x, 4.1, 1.58, .02), box(.05, .8, .06, 0xb9c6da, x + 1.1, 4.4, 1.56, 0)));
const jal = grp(box(FB - .04, FH, .07, 0xe9dcc3, 0, 0, 0, .02), box(.6, .1, .12, 0xb09a72, 0, -FH / 2 + .16, .04, .03)); for (let i = 0; i < 5; i++) jal.add(box(FB - .08, .03, .08, 0xd6c6a6, 0, -.8 + i * .4, 0, 0)); C.add(jal);
C.traverse(o => { o.castShadow = false; }); const jz = z => { jal.position.set(FX, FY + FH * (1 - z), -.02); jal.visible = z > .02; };
const sitz = grp(box(1.55, .5, 1.3, 0x3d6fd8, 0, .55, .1, .14), at(box(1.5, 2.2, .36, 0x3d6fd8, 0, 0, 0, .14), 0, 1.7, -.62, 0, -.1), box(1.2, .55, .12, 0xffffff, 0, 2.3, -.5, .05), box(.24, .5, 1.1, 0x2b52a8, -.82, 1.0, .05, .07), box(.24, .5, 1.1, 0x2b52a8, .82, 1.0, .05, .07), box(1.0, .4, .8, 0x2a2f3d, 0, .15, 0, .05)); C.add(sitz);
const platz = makeSign(1.5, .42, ['1. KLASSE']); at(platz, FX, 3.62, .32); C.add(platz);

// ---------- Cockpit ----------
const D = grp(); scene.add(D);
D.add(box(20, 18, .3, 0x6f82ad, 0, 2, -1.7, 0), box(1.9, 3.7, .1, 0x8497c2, 0, 1.75, -1.5, .06), box(20, .2, 7, 0x39435c, 0, -.2, 1, 0), box(20, .3, 6, 0x39435c, 0, 5.0, 1, 0));
for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (1.25 + 1.1 * rnd(i)); D.add(box(.12, .12, .06, glow([0xff5a4d, 0xffd23f, 0x5fe08a, 0x7fc8ff][i % 4]), x, .7 + 3.5 * rnd(i + 50), -1.52, .02)); }
const stuhl = grp(box(1.7, .5, 1.4, 0x3d4c80, 0, .6, .1, .14), at(box(1.75, 2.7, .4, 0x4a5a94, 0, 0, 0, .16), 0, 1.95, -.65, 0, -.06), box(.26, .5, 1.2, 0x222a44, -.95, 1.05, .1, .07), box(.26, .5, 1.2, 0x222a44, .95, 1.05, .1, .07)); D.add(stuhl);
const psch = makeSign(1.5, .5, ['PILOT']); at(psch, 0, 3.32, -.36, 0, -.06); D.add(psch);
const lenk = grp(box(1.15, .2, .2, 0x1c2233, 0, 0, 0, .07), box(.2, .62, .22, 0x1c2233, -.56, .22, 0, .08), box(.2, .62, .22, 0x1c2233, .56, .22, 0, .08), box(.3, .22, .1, TK, 0, 0, .1, .04)); lenk.position.set(0, 1.42, 1.25); D.add(lenk, at(cyl(.1, .1, 1.5, 0x59647e), 0, .75, 1.3, 0, .1));
const pult = grp(box(5, 1.3, .9, 0x2b3550, 0, 0, 0, .1)); [-1.35, -.45, .45, 1.35].forEach((x, i) => { pult.add(at(cyl(.32, .32, .1, 0xf3f6fb), x, .67, .1, 0, 0), at(box(.05, .06, .26, 0xe23b32, 0, 0, 0, 0), x, .74, .1, i)); }); at(pult, 0, -.05, 2.0); D.add(pult);
const alarm = grp(cyl(.2, .24, .3, glow(0xff3b30), 0, 0, 0)); alarm.scale.setScalar(1.7); at(alarm, 0, 4.15, -1.2); D.add(alarm); D.traverse(o => { o.castShadow = false; });

// ---------- Figuren, Kleinteile, Licht ----------
const K = makeKubi(false), O = makeKubi(true); P.add(K.root, O.root, wagen, H.g);
const wohin = (g, ...f) => f.forEach(o => { if (o.parent !== g) g.add(o); });
const schal = grp(); [0, 1, 2, 3, 4].forEach(i => schal.add(box(.42, .3, .1, i % 2 ? 0xffe27a : 0xffd23f, 0, 0, 0, .04))); K.root.add(schal); K.tor.add(box(1.0, .2, .66, 0xffd23f, 0, .74, 0, .07));
const wehen = (t, a = 1) => { schal.visible = a > 0; schal.rotation.y = -K.root.rotation.y; schal.position.set(0, 1.28 + K.body.position.y, 0); schal.children.forEach((b, i) => { b.position.set(-.62 - i * .36, .12 * i * .5 * Math.sin(t * 19 - i * 1.1) + .03 * i, -.36 + .1 * Math.sin(t * 15 - i)); b.rotation.z = .3 * Math.cos(t * 19 - i * 1.1); }); };
const km = muetze(1.22); at(km, 0, 1.42, .02); K.neck.add(km);
O.neck.add(cyl(.52, .56, .34, 0xc9463c, 0, 1.4, 0, 24), box(.26, .2, .06, 0xffd23f, 0, 1.4, .55, .03)); O.tor.add(box(.98, .16, .62, 0xc9463c, 0, .7, 0, .06), box(.3, .2, .1, 0xc9463c, 0, .5, .3, .04));
const saft = grp(cyl(.17, .13, .42, 0xffa62b, 0, 0, 0, 20), cyl(.18, .175, .1, 0xffffff, 0, .22, 0, 20), at(cyl(.025, .025, .6, 0xe23b32), .04, .42, 0, 0, 0, -.12)); K.tor.add(saft);
const tickets = [...Array(16)].map(() => { const z = zettel(); P.add(z); return z; }), kt = zettel(); K.tor.add(kt);
const hemi = new THREE.HemisphereLight(0xffffff, 0xb8b4c0, 1.75), sun = new THREE.DirectionalLight(0xfff0d0, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
{ const c = sun.shadow.camera; c.left = c.bottom = -11; c.right = c.top = 11; c.near = .5; c.far = 60; c.updateProjectionMatrix(); } sun.position.set(-5, 17, 17); sun.target.position.set(0, 2, 2);

const S = TL.S, N = S.length - 1, cap = x => TL.caps.find(c => c.text === x);
const TX = -1.6;           // Tuermitte
const rolltuer = k => at(tuer, mix(TX - 2.75, TX, k), 4.15, 2.02);
const greifen = (t, a = 1) => { K.arms[0].rotation.set(-1.5 + .5 * a * Math.sin(t * 16), 0, -.35); K.arms[1].rotation.set(-2.2 - .4 * a * Math.sin(t * 16), 0, .3); };
const arme = r => { K.arms[0].rotation.set(-1.05 + r, 0, .75); K.arms[1].rotation.set(-1.15 + r, 0, -.75); };
const innen = t => { wohin(C, K.root, O.root); at(K.root, FX, .22, -1.05, -.35); wehen(t); };

function pose(t, T) {
  let sh = 0; while (sh < N - 1 && t >= S[sh + 1] - 1e-4) sh++;
  const a0 = S[sh], d = S[sh + 1] - a0, s = t - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), pan = Math.sin(t * 13);
  const drin = [5, 7, 8, 9, 16, 17].includes(sh), cock = sh === 10 || sh === 18;
  Q.visible = !drin && !cock; C.visible = drin; D.visible = cock; lampe.visible = !drin && !cock;
  [K, O].forEach(reset); if (Q.visible) wohin(P, K.root, O.root, H.g, wagen); dust.visible = false; km.visible = saft.visible = kt.visible = false; H.mz.visible = false; H.tk.visible = true; H.g.visible = wagen.visible = false; H.g.scale.setScalar(1); H.k.rotation.set(0, 0, 0); H.fl.forEach(f => f.rotation.set(0, 0, 0)); H.au.forEach(e => e.scale.set(1, 1, 1)); H.s2.position.y = .165; tickets.forEach(o => o.visible = false); sitz.visible = platz.visible = false; hemi.color.set(0xffffff); hemi.intensity = 1.75;
  Q.rotation.z = 0; raeder.visible = sh < 5; rolltuer(0); rollo.visible = sh === 6; jz(0); fan.forEach(f => f.rotation.x = t * 31); breathe(O, t); K.root.visible = O.root.visible = !cock; wehen(t, 0); let kr = 0;
  let fk = { open: mk, smile: -.7, brow: .6, blink: blinkAt(t, S.map(x => x + 1.0)) }, fo = { open: mo, smile: -.6, brow: .8, lid: .25, blink: blinkAt(t, S.map(x => x + .8)) };
  const angst = { wide: 1, brow: -.9, browY: 1, blink: 0 };
  const tuerO = (ry = .25) => at(O.root, TX - .45, F, 1.05, ry), wag = () => { wagen.visible = H.g.visible = true; at(wagen, TX + .78, F, 1.15, -.1); at(H.g, TX + .78, F + 1.36, 1.15, -.15); };
  const bump = .05 * Math.abs(Math.sin(t * 17));

  if (sh <= 3) { // auf der Startbahn
    welt(0, 6 + t * (17 + t * 1.2), 1); P.position.y = -3 + bump * .6;
    at(K.root, -1.75 + .15 * Math.sin(t * 5), 0, 4.7, .9); walk(K, t * 21, 1.25); greifen(t); wehen(t); puff((t * 1.0) % .42, K.root.position.x - .5, 0, 4.6, .55, .42, 0xcfd3dc);
    if (sh === 0) { // Halt!
      tuerO(.35); wag(); O.arms[1].rotation.set(-.2, 0, 1.0); O.neck.rotation.set(.3, .2, 0); O.arms[0].rotation.set(-1.1, 0, .7); O.arms[1].rotation.set(-1.15, 0, -.7);
      K.neck.rotation.set(-.15, -.1, .08 * pan); fk = { ...fk, ...angst, open: Math.max(mk, .35), sweat: .3 + .6 * p }; fo = { ...fo, ly: .7, open: 0 };
      look(mix(.6, .1, p), mix(2.0, 2.4, p), mix(12.6, 12.0, p), -1.62, mix(2.75, 2.9, p), 2.5, 47); shake(t, 0, .16, .5);
    } else if (sh === 1) { // Ohne Ticket
      tuerO(.2); wag(); const h = seg(s, .05, .25, E.back); O.arms[0].rotation.set(-1.5 * h + .06 * pan * h, 0, .25 * h); O.arms[1].rotation.set(-.35, 0, -.55); O.neck.rotation.set(.14, .1, .05 * Math.sin(s * 9)); K.root.visible = false;
      fo = { ...fo, brow: 1, ly: .5, lid: .15 }; H.k.rotation.y = -.5; look(-1.0, 4.1, mix(8.8, 8.2, p), TX + .12, 4.25, 1, 46);
    } else if (sh === 2) { // Ich muss aber mit
      tuerO(.35); K.neck.rotation.set(-.22, -.15, .1 * pan); fk = { ...fk, ...angst, open: Math.max(mk, .3), sweat: .7, ly: -.5 }; look(mix(.8, .5, p), 1.55, mix(10.2, 9.6, p), -1.75, 1.75, 4.6, 46); shake(t, a0, .06, .5);
    } else { // Das Huhn hat eins
      tuerO(.25); wag(); const z = seg(s, d - .24, d - .04, E.in); rolltuer(z); O.arms[1].rotation.set(-1.45, 0, -.15 + .08 * pan); O.arms[0].rotation.set(-.2, 0, -.35); O.neck.rotation.set(.05, .35 * seg(s, .1, .3) - .3 * seg(s, d * .55, d * .7), 0); K.root.visible = false;
      const n = seg(s, .5, .65) * (1 - seg(s, 1.0, 1.2)); H.k.rotation.set(-.12 * n, -.55 + .6 * seg(s, .35, .5), .3 * n); H.fl.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * .5 * n); fo = { ...fo, brow: .5, smile: .3, lid: .2, lx: .7 * (1 - seg(s, d * .55, d * .7)) };
      look(-.95, 4.05, mix(7.7, 7.0, p), TX + .3, 4.15, 1, 46); shake(t, a0 + d - .05, .16, .2);
    }
  } else if (sh === 4) { // Abheben
    const j = seg(s, .12, .62, E.lin), l = seg(s, .5, 1.5), la = Math.max(0, s - .62); welt(34 * Math.pow(seg(s, .55, d + .5, E.lin), 1.7), 6 + S[4] * (17 + S[4] * 1.2) + s * 34); P.position.y = -3; Q.rotation.z = .24 * l; rolltuer(1); O.root.visible = false; raeder.visible = true;
    at(K.root, mix(-1.9, 1.9, j), mix(0, F, j) + 2.3 * Math.sin(PI * j), 4.7, mix(1.0, .45, seg(s, .5, .8))); if (j < 1) { K.legs[0].rotation.x = -.9; K.legs[1].rotation.x = .7; K.arms.forEach((m, i) => m.rotation.set(-2.4, 0, (i ? 1 : -1) * .5)); } else { const q = Math.exp(-la * 7) * Math.sin(la * 22); K.root.scale.set(1 + .1 * q, 1 - .16 * q, 1); K.arms.forEach((m, i) => m.rotation.set(-.2, 0, (i ? 1 : -1) * (1.5 + .35 * Math.sin(t * 15 + i)))); K.root.rotation.z = -.2 * l + .06 * Math.sin(t * 7); K.legs[0].rotation.z = -.2; K.legs[1].rotation.z = .2; }
    wehen(t); fk = { ...fk, brow: .7, wide: .4, open: Math.max(mk, j < 1 ? .5 : .05), smile: .4 }; { const e = seg(s, 0, .7); look(mix(-.6, 2.6, e), mix(2.6, 3.2, p), mix(13.5, 15.5, p), mix(-.9, .7, e), mix(3.0, 4.1, p), 3, 47); }; shake(t, a0 + .62, .16, .3);
  } else if (sh === 5) { // Mach auf! Besetzt!
    welt(60, 200 + t * 30, 1); innen(t); at(O.root, -1.0, 0, 1.15, .3); O.neck.rotation.set(0, .75 * (seg(s, .15, .35) - .8 * seg(s, d - .5, d - .3)), 0); const z = cap('BESETZT!').t0, k = seg(t, z - .02, z + .16, E.in); jz(k); O.arms[1].rotation.set(-2.5 + 1.2 * k, 0, .15 - .4 * k); O.arms[0].rotation.set(-.3, 0, -.4);
    K.arms.forEach((m, i) => m.rotation.set(-1.75 + .35 * Math.max(0, Math.sin(t * 24 + i * PI)), 0, (i ? 1 : -1) * .1)); K.root.position.z = -1.02 + .05 * Math.sin(t * 24); fk = { ...fk, brow: .7, wide: .5, open: Math.max(mk, .1), lx: -.4 }; fo = { ...fo, brow: .4, smile: -.2, lid: .35, lx: .6 * (1 - k) };
    look(.12, 2.3, mix(8.5, 8.1, p), .02, 2.1, 0, 47); shake(t, z + .15, .12, .25);
  } else if (sh === 6) { // draussen am Rollo
    welt(60, 200 + t * 30, 1, 0); rolltuer(1); O.root.visible = false; at(K.root, 1.55, F, 3.55, .15 + .1 * Math.sin(t * 9)); Q.rotation.z = .05 * Math.sin(t * 3); K.root.rotation.z = .1 * Math.sin(t * 6); K.arms.forEach((m, i) => m.rotation.set(-.5 + .3 * Math.sin(t * 18 + i), 0, (i ? 1 : -1) * (2.0 + .4 * Math.sin(t * 16 + i * 2)))); K.legs[0].rotation.z = -.18; K.legs[1].rotation.z = .18; K.neck.rotation.set(-.05, 0, .1 * pan); wehen(t);
    fk = { ...fk, ...angst, brow: -.4, open: Math.max(mk, .2), sweat: .6 }; look(mix(2.6, 2.3, p), 4.3, mix(10.6, 9.9, p), 1.5, 4.1, 3, 46);
  } else if (sh === 7) { // Warum denn?
    welt(60, 200 + t * 30, 1); innen(t); at(O.root, -1.0, 0, 1.15, .55); jz(1 - seg(s, .02, .16, E.out)); O.arms[1].rotation.set(-2.2 + .9 * seg(s, .15, .4), 0, -.5); O.arms[0].rotation.set(-.6 - .4 * Math.sin(s * 9), 0, -.8); O.neck.rotation.set(-.05, .3, .05 * Math.sin(s * 9)); K.arms.forEach((m, i) => m.rotation.set(-1.6, 0, (i ? 1 : -1) * .1));
    fk = { ...fk, brow: -.6, browY: .6, wide: .5, open: 0, smile: -.5, lx: -.4 }; fo = { ...fo, brow: 1, lid: .1, lx: .4 }; look(.12, 2.3, mix(8.3, 7.9, p), .02, 2.1, 0, 47);
  } else if (sh === 8) { // Pilot!
    welt(60, 200 + t * 30, 1); innen(t); O.root.visible = false; K.root.rotation.y = -.05; K.root.position.y = -.12; const m = cap('DER PILOT!').t0 - .1, q = seg(t, m - .22, m, E.in), b = t > m ? Math.exp(-(t - m) * 9) * Math.sin((t - m) * 26) : 0; km.visible = t > m - .22; at(km, 0, mix(2.6, 1.3, q) + .06 * b, .02, 0, -.08); K.neck.scale.y = 1 - .1 * b; K.arms.forEach((a, i) => a.rotation.set(-1.5, 0, (i ? 1 : -1) * (.2 + .5 * q))); K.arms[1].rotation.set(-2.6 + .1 * pan, 0, .1);
    fk = { ...fk, brow: .8, wide: .4, open: Math.max(mk, .05), sweat: .5, blink: 0 }; look(FX + .1, 2.4, mix(6.3, 5.3, p), FX, 2.3, 0, 42); shake(t, m, .08, .25);
  } else if (sh === 9) { // Und wer fliegt dann?
    welt(60, 200 + t * 30, 1); innen(t); K.root.visible = false; at(O.root, -.45, 0, 1.2, .12); const w = cap('UND WER FLIEGT').t0; O.neck.rotation.set(.02, .4 * (1 - seg(t, w - .35, w - .05)), 0); O.arms.forEach((m, i) => m.rotation.set(-.15, 0, (i ? 1 : -1) * .12)); C.add(H.g, wagen); wagen.visible = H.g.visible = true; at(wagen, .85, 0, 1.3, -.1); at(H.g, .85, 1.36, 1.3, -.2); H.k.rotation.set(0, -.5 + .7 * seg(s, .55, .68), .35 * seg(t, w + .5, w + .62));
    fo = { ...fo, brow: -.8 * seg(s, .1, .3), browY: seg(s, .1, .3), wide: .9 * seg(s, .1, .3), lid: 0, smile: -.3, sweat: .2 + .7 * p, blink: blinkAt(s, [.32, .48]), lx: .5 * (1 - seg(t, w - .35, w - .05)) }; look(.1, 2.35, mix(7.0, 5.9, p), .05, 2.15, 1, 44);
  } else if (cock) { // Cockpit
    welt(60, 200 + t * 30, 1); const e = sh === 18; lenk.rotation.z = e ? 0 : .75 * Math.sin(s * 6) + .2 * Math.sin(s * 17); alarm.visible = Math.sin(t * 20) > 0; if (!e) { hemi.color.set(alarm.visible ? 0xff9a90 : 0xffffff); kr = .16 * Math.sin(s * 3.4); }
    if (e) { D.add(H.g); H.g.visible = true; H.tk.visible = false; H.mz.visible = true; H.g.scale.setScalar(1.75); at(H.g, 0, .84, .1); alarm.visible = false; const g = seg(s, .5, .58) * (1 - seg(s, .82, .9)), r = seg(s, .95, 1.05, E.back); H.s2.position.y = .165 - .08 * g; H.k.rotation.set(-.14 * g, .5 * (1 - seg(s, .22, .32)), .12 * g); H.fl.forEach((f, i) => f.rotation.set(.45, (i ? -1 : 1) * .25, (i ? 1 : -1) * .15)); H.au.forEach(q => q.scale.y = blinkAt(s, [.12]) ? .15 : 1); lenk.rotation.z = -1.0 * r; kr = 2 * PI * seg(s, 1.0, d - .05, E.io); H.g.rotation.z = -.12 * r; }
    look(0, 2.75, e ? mix(7.2, 6.7, clamp(s)) : mix(7.6, 6.9, p), 0, 2.35, 0, 46); if (!e) shake(t, a0, .12, .5);
  } else if (sh >= 11 && sh <= 15) { // Sturzflug, Verhandlung zwischen Tuer und Tragflaeche
    const u = t - S[11]; welt(mix(66, 42, clamp(u / (S[16] - S[11]))), 200 + t * 42, 1, u * 9); const l = seg(u, 0, .35, E.out); Q.rotation.z = -.3 * l + .025 * Math.sin(t * 11); wehen(t);
    tuerO(.75); O.root.position.x = TX + .25; O.root.position.z = 1.35; at(K.root, 1.75, F, 3.7, -.35); K.root.rotation.z = .12; K.legs[0].rotation.z = -.15; K.legs[1].rotation.z = .15; arme(.02 * pan); O.root.rotation.z = .14; const wind = .05 * Math.sin(t * 17); O.neck.rotation.set(0, .1, wind);
    fo = { ...fo, ...angst, sweat: .7, open: Math.max(mo, .2), lid: 0, lx: .5 }; fk = { ...fk, brow: .1, browY: .4, lid: .3, smile: .7, smirk: 1, lx: -.6 };
    if (sh === 11) { O.arms[1].rotation.set(-1.5 + .5 * Math.sin(t * 17), 0, .5); O.arms[0].rotation.set(-2.4 + .4 * Math.sin(t * 17), 0, -.4); fk.open = 0; fk.lid = .1; look(mix(.6, .5, p), 4.3, mix(15, 14, p), .3, 4.0, 2, 46); shake(t, a0, .25, .6); }
    else if (sh === 12) { O.root.visible = false; K.root.rotation.y = -.15; K.neck.rotation.set(-.05, -.15, -.12); fk.browY = .9; look(1.9, 4.2, mix(9.7, 9.2, p), 1.6, 3.95, 3.7, 44); }
    else if (sh === 13) { K.root.visible = false; O.arms[1].rotation.set(-1.7 + .9 * Math.sin(t * 15), 0, .3); O.arms[0].rotation.set(-1.7 - .9 * Math.sin(t * 15), 0, -.1); look(-.5, 4.4, mix(10.6, 9.8, p), TX + 1.0, 4.25, 1.3, 46); }
    else if (sh === 14) { O.root.visible = false; K.root.rotation.y = -.05; kt.visible = true; at(kt, .3, .62, .75, -.2, -.2, .1); kt.scale.setScalar(1.25); K.arms[0].rotation.set(-1.05, 0, .75); K.arms[1].rotation.set(-1.45, 0, -.35); K.neck.rotation.set(.12, .1, -.06); fk = { ...fk, ly: .6 * (1 - seg(s, .25, .4)), lx: .2 - .7 * seg(s, .25, .4), brow: .4, browY: .5 }; look(1.8, 4.2, mix(9.1, 8.6, p), 1.65, 4.0, 3.7, 42); }
    else { kt.visible = true; at(kt, .3, .62, .75, -.2, -.2, .1); O.arms.forEach((m, i) => m.rotation.set(-1.5 + .5 * Math.sin(t * 19), 0, (i ? -1 : 1) * .35)); O.neck.rotation.x = .16 * Math.sin(t * 19); fk.open = 0; look(.5, 4.4, mix(14, 12.8, p), .35, 4.1, 2, 46); shake(t, a0, .12, 1); kr = .06 * Math.sin(t * 5); }
    if (sh >= 13) tickets.forEach((o, i) => { const k = (t - S[13] - i * .085) / 1.15; const q = sh === 13 ? k : ((k % 1) + 1) % 1; o.visible = q > 0 && q < 1 && (sh !== 14 || i % 2 === 0); at(o, TX + .55 + 4.6 * q, F + 2.0 + 1.5 * Math.sin(PI * q * .9) * (.6 + .7 * rnd(i)) - 1.6 * q, 2.0 + .95 * rnd(i + 3), q * 7 + i, q * 5, i); });
  } else { // erste Klasse
    welt(60, 200 + t * 30, 1); innen(t); wehen(t, 0); sitz.visible = platz.visible = true; at(sitz, FX, 0, 1.25, -.2); at(K.root, FX, .62, 1.35, -.2); sit(K, t); K.arms[0].rotation.set(-.7, 0, .15); saft.visible = true; at(saft, .14, .32, .76); K.arms[1].rotation.set(-1.15, 0, -.45); const kl = .05 * Math.sin(t * 2.2); kr = kl;
    if (sh === 16) { const r = seg(s, 0, .35, E.out); at(O.root, mix(-3.2, -.95, r), 0, 1.75, mix(1.3, .75, r)); if (r < 1) walk(O, s * 26, 1.2); else { O.arms[0].rotation.set(-1.3 + .4 * Math.sin(t * 15), 0, -.5); O.arms[1].rotation.set(-1.3 - .4 * Math.sin(t * 15), 0, .3); } O.neck.rotation.set(0, .1, .06 * pan);
      fo = { ...fo, ...angst, sweat: .8, lid: 0, lx: .5, open: Math.max(mo, .15) }; K.neck.rotation.set(-.05, .3, 0); fk = { ...fk, blink: 1, brow: -.2, browY: .3, smile: .9 }; look(-.02, 2.45, mix(10, 9.4, p), -.1, 2.15, 1, 47); shake(t, a0, .1, .4); }
    else { O.root.visible = false; const g = cap('ICH HAB').t0, q = seg(t, g - .2, g); K.neck.rotation.set(0, mix(-.35, .15, q), .06 * Math.sin(s * 5)); K.tor.rotation.x = -.06; fk = { ...fk, brow: -.2, browY: .5, lid: .35, smile: .9, smirk: 1, lx: mix(-.5, 0, q) }; if (mk < .1 && s > d - .45) { saft.position.y = .4; saft.position.x = .06; } look(FX + .05, 2.5, mix(6.9, 6.2, p), FX - .02, 2.3, 1.2, 44); }
  }
  if (kr) cam.rotateZ(kr); if (K.root.visible) K.face(fk); if (O.root.visible) O.face(fo);
}
TL.caps.push({ t0: S[18] + .5, t1: S[18] + 1.15, text: 'GOCK!', who: 'k' });
start(pose);
