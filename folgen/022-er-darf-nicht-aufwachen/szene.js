// Folge 22: Fast ohne Worte. Puppenhaus-Wohnzimmer bei Nacht, beleuchtet vom Fernseher (Lichtfarbe wechselt mit dem Programm).
// Sessel mit dem Alten bei x=0, z=-.6, Blick nach +z. Fernseher bei z=3.6, Bild nach -z. Fenster links (x -2.3), Kuckucksuhr rechts (x 2.2).
// Zeitanker: A Haengen, B Sturz, C Lampe, D Schleichen, EK Kuckuck, F Zug, G Fernbedienung, HK Klick, I Klickspiel, J Pappe, K Filmende, L Schnecke, MD Dunkel.
import * as KIT from '/engine/kit.js';
const { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, walk, breathe, sit, look, shake, blinkAt, start, mund, dust, puff } = KIT;
const PI = Math.PI, sin = Math.sin, cos = Math.cos, S = TL.S;
const [A, B, C, D, EK, F, G, HK, I, J, K, L, MD, END] = S;
const cap = (x, n = 0, k = 't0') => TL.caps.filter(c => c.text === x)[n][k];
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plane = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.receiveShadow = true; return m; };
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const an = (o, p) => { if (o.parent !== p) p.add(o); };
const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
// Schnarchen: P Sekunden je Zug, 0..1 (einatmen 0..45 %, ausatmen danach). ton.py benutzt dieselbe Zeit.
const P = 1.65, sn = t => { const k = ((t / P) % 1 + 1) % 1; return k < .45 ? E.io(k / .45) : 1 - E.io((k - .45) / .55); }, aus = t => { const k = ((t / P) % 1 + 1) % 1; return k > .45 ? sin((k - .45) / .55 * PI) : 0; };

// ---------- Licht ----------
scene.background = new THREE.Color(0x0e0c24);
const hemi = new THREE.HemisphereLight(0x8f9bea, 0x3a2f62, 1.5);
const mond = new THREE.DirectionalLight(0x9fb4ff, .9); mond.position.set(-3.5, 8, 5); mond.castShadow = true; mond.shadow.mapSize.set(2048, 2048); mond.shadow.bias = -.0006; mond.shadow.normalBias = .03;
{ const c = mond.shadow.camera; c.left = c.bottom = -6.5; c.right = c.top = 6.5; c.near = .5; c.far = 22; c.updateProjectionMatrix(); }
const tvL = new THREE.SpotLight(0x9dffcf, 30, 14, 1.0, .7, 1); tvL.position.set(0, 1.5, 3.3); tvL.target.position.set(0, 1.4, -2); tvL.castShadow = true; tvL.shadow.mapSize.set(1024, 1024); tvL.shadow.bias = -.002; tvL.shadow.normalBias = .03;
const warm = new THREE.PointLight(0xffb45c, 0, 9, 1.2); scene.add(hemi, mond, mond.target, tvL, tvL.target, warm);

// ---------- Raum ----------
const holz = canvasTex(1024, 1024, g => { for (let j = 0; j < 12; j++) { g.fillStyle = ['#a8703f', '#b57c49', '#9b6538'][j % 3]; g.fillRect(0, j * 86, 1024, 83); g.fillStyle = '#6d4524'; g.fillRect(0, j * 86 + 83, 1024, 3); g.fillRect((j * 377) % 1024, j * 86, 4, 83); } });
const tapete = canvasTex(1024, 1024, g => { g.fillStyle = '#5f7fb8'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 10; i++) { g.fillStyle = '#6c8cc6'; g.fillRect(i * 102.4, 0, 50, 1024); for (let j = 0; j < 9; j++) { g.fillStyle = '#e9b65c'; g.beginPath(); g.roundRect(i * 102.4 + 68, j * 114 + 30 + (i % 2) * 57, 18, 18, 6); g.fill(); } } });
const boden = plane(8.4, 8.2, M(0xffffff, { map: holz }), 0, 0, .4); boden.rotation.x = -PI / 2;
const wandH = grp(plane(8.4, 6.2, M(0xffffff, { map: tapete }), 0, 3.1, -3.7), box(8.4, .3, .1, 0xf2e6cf, 0, .15, -3.64, .03), box(8.8, 6.4, .2, 0x3a2f62, 0, 3.1, -3.82, 0));
const wandV = grp(box(8.8, 6.4, .2, M(0x6c5aa8), 0, 3.1, 4.6, 0), box(8.4, .3, .1, 0xf2e6cf, 0, .15, 4.46, .03)), wandL = box(.2, 6.4, 8.4, 0x4f5f9c, -4.3, 3.1, .4, 0), wandR = box(.2, 6.4, 8.4, 0x4f5f9c, 4.3, 3.1, .4, 0);
scene.add(boden, box(8.8, .5, 8.6, 0x6b4a33, 0, -.27, .4, .05), wandH, wandV, wandL, wandR);
const teppich = grp(cyl(2.9, 2.9, .05, 0xc4455e, 0, .03, .5, 40), cyl(2.45, 2.45, .06, 0xf1d9b0, 0, .03, .5, 40), cyl(2.1, 2.1, .07, 0xc4455e, 0, .03, .5, 40)); scene.add(teppich);
// Fenster mit vorbeifahrendem Zug
const nacht = plane(2.1, 2.0, glow(0x27336f), -2.45, 3.1, -3.66), mondS = cyl(.24, .24, .02, glow(0xfff3c4), -2.95, 3.65, -3.64, 24); mondS.rotation.x = PI / 2;
const ZUG = grp(); for (let i = 0; i < 14; i++) ZUG.add(plane(.62, .62, glow(0xffdf8a), i * .86, 0, 0)); ZUG.add(box(12.6, 1.35, .01, glow(0xb02c3c), 5.6, -.05, -.006, 0)); 
const maske = new THREE.Plane(new THREE.Vector3(1, 0, 0), 3.5), maske2 = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -1.4); R.localClippingEnabled = true; ZUG.traverse(o => { if (o.material) { o.material.clippingPlanes = [maske, maske2]; } o.castShadow = o.receiveShadow = false; });
scene.add(nacht, mondS, ZUG, box(2.4, .16, .2, 0xf2e6cf, -2.45, 4.16, -3.6, .03), box(2.6, .18, .36, 0xf2e6cf, -2.45, 2.04, -3.54, .03), box(.16, 2.2, .2, 0xf2e6cf, -3.55, 3.1, -3.6, .03), box(.16, 2.2, .2, 0xf2e6cf, -1.35, 3.1, -3.6, .03), box(.09, 2.1, .12, 0xf2e6cf, -2.45, 3.1, -3.6, .02), box(2.1, .09, .12, 0xf2e6cf, -2.45, 3.1, -3.6, .02));
const VORH = [-1, 1].map(s => { const g = grp(...[0, 1, 2].map(i => box(.2, 2.6, .16, i % 2 ? 0xe8a23c : 0xd98f2b, i * .17 * s, 0, 0, .06))); scene.add(at(g, -2.45 + s * 1.22, 3.05, -3.42)); return g; });
const BILDER = [[-.55, 4.0, 0x6fbf7a], [.55, 3.75, 0xe07a5f]].map(([x, y, c]) => { const g = grp(box(.8, .95, .08, 0xd9a02e, 0, 0, 0, .03), box(.62, .77, .1, c, 0, 0, 0, .01), box(.3, .3, .12, 0xf4e6c8, 0, -.05, 0, .05)); g.userData = { x, y }; scene.add(g); return g; });
// Kuckucksuhr
const UHR = grp(box(1.1, 1.15, .4, 0x7a4a26, 0, 0, 0, .05)); { const a = box(1.0, .16, .6, 0x4f8a3c, -.36, .72, 0, .04), b = box(1.0, .16, .6, 0x4f8a3c, .36, .72, 0, .04); a.rotation.z = .72; b.rotation.z = -.72; const z = cyl(.34, .34, .06, 0xfff4dc, 0, -.2, .2, 28); z.rotation.x = PI / 2; const h1 = box(.05, .24, .03, 0x2a1b3d, 0, -.1, .25, .01), h2 = box(.18, .05, .03, 0x2a1b3d, -.07, -.2, .25, .01); UHR.add(a, b, z, h1, h2, box(.44, .42, .04, 0x2a1b3d, 0, .4, .2, .02)); }
const PEND = grp(box(.05, .8, .04, 0xd9a02e, 0, -.4, 0, .01), cyl(.15, .15, .05, 0xffd23f, 0, -.85, 0, 20)); PEND.children[1].rotation.x = PI / 2; PEND.position.set(0, -.5, .05); UHR.add(PEND); scene.add(at(UHR, 2.15, 4.15, -3.45));
const TUER = [-1, 1].map(s => { const g = grp(box(.22, .42, .04, 0xe2342f, -s * .11, 0, 0, .02)); g.position.set(s * .22, .4, .23); UHR.add(g); return g; });
const FEDER = new THREE.Mesh(new THREE.BufferGeometry(), M(0xcfd6e6)); FEDER.castShadow = true; scene.add(FEDER);
const VOGEL = grp(box(.36, .34, .4, 0xffd23f, 0, 0, 0, .12), box(.16, .12, .22, 0xff7a2f, 0, 0, .28, .03), box(.08, .1, .04, 0x2a1b3d, -.12, .07, .2, .02), box(.08, .1, .04, 0x2a1b3d, .12, .07, .2, .02), box(.1, .16, .2, 0xf0b52a, -.21, 0, -.02, .04), box(.1, .16, .2, 0xf0b52a, .21, 0, -.02, .04), box(.1, .16, .1, 0xff4d4d, 0, .22, 0, .03)); scene.add(VOGEL);
const feder = (a, b) => { const pts = []; for (let i = 0; i <= 90; i++) { const k = i / 90, w = k * PI * 14; pts.push(new THREE.Vector3(mix(a.x, b.x, k) + cos(w) * .09, mix(a.y, b.y, k) + sin(w) * .09, mix(a.z, b.z, k))); } FEDER.geometry.dispose(); FEDER.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .022, 5); };
const RUECK = grp(); { const X = scene.children.filter(c => c !== boden && ((c.position.z <= -3.3 && c.position.z > -3.9) || c === FEDER || c === ZUG)); X.forEach(c => RUECK.add(c)); RUECK.add(wandH, ...BILDER); scene.add(RUECK); }
// Sessel
const SESSEL = grp(box(2.0, .6, 1.7, 0x8c3a4a, 0, .36, 0, .14), box(1.9, 2.3, .5, 0x9c4456, 0, 1.35, -.72, .2), box(.42, .95, 1.75, 0x9c4456, -1.06, .62, .04, .16), box(.42, .95, 1.75, 0x9c4456, 1.06, .62, .04, .16), box(1.5, .2, 1.3, 0xb0566a, 0, .7, .1, .09)); [[-.85, -.6], [.85, -.6], [-.85, .65], [.85, .65]].forEach(([x, z]) => SESSEL.add(box(.18, .16, .18, 0x4a2c1a, x, .02, z, .03)));
// Fernseher
const TVT = canvasTex(1024, 720, () => { }); const TV = grp(box(3.0, .8, 1.0, 0x6d4524, 0, .4, 0, .05), box(1.2, .5, .06, 0x56371d, -.7, .4, -.5, .02), box(1.2, .5, .06, 0x56371d, .7, .4, -.5, .02), box(2.9, 2.15, .9, 0x2b2740, 0, 1.9, .05, .12)); { const p = plane(2.5, 1.76, glow(0xffffff, { map: TVT }), 0, 1.92, -.405); p.rotation.y = PI; TV.add(p); const a = cyl(.02, .02, 1.3, 0xcfd6e6, -.3, 3.5, 0), b = cyl(.02, .02, 1.3, 0xcfd6e6, .3, 3.5, 0); a.rotation.z = .5; b.rotation.z = -.5; TV.add(a, b); } scene.add(at(TV, 0, 0, 3.75));
const schnecke = (g, x, y, s, c, nr, t) => { g.save(); g.translate(x, y); g.scale(s, s); const r = (f, a, b, w, h, q) => { g.fillStyle = f; g.beginPath(); g.roundRect(a, b, w, h, q); g.fill(); }; r('#f2c48d', -90, -30, 210, 40, 18); r('#f2c48d', 78, -96, 46, 90, 18); r('#f2c48d', 80, -130, 10, 42, 5); r('#f2c48d', 108, -130, 10, 42, 5); r('#fff', 72, -146, 26, 26, 9); r('#fff', 102, -146, 26, 26, 9); r('#2a1b3d', 84, -138, 11, 13, 4); r('#2a1b3d', 114, -138, 11, 13, 4); r(c, -84, -142, 138, 122, 44); r('rgba(255,255,255,.35)', -62, -122, 94, 82, 32); r('#fff', -46, -112, 62, 62, 14); g.fillStyle = '#2a1b3d'; g.font = '54px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nr, -15, -79); g.restore(); };
// Programme: 's' Schneckenrennen (p 0..1 Abstand zum Ziel, z Zoom), 'f' Film, 'e' Vorhang mit ENDE
function programm(m, t, p = .3, z = 1) {
  const g = TVT.g; g.save(); g.clearRect(0, 0, 1024, 720);
  if (m === 's') {
    g.fillStyle = '#8fd8ff'; g.fillRect(0, 0, 1024, 720); g.translate(660, 480); g.scale(z, z); g.translate(-660, -480);
    for (let i = 0; i < 26; i++) { g.fillStyle = ['#ff6b6b', '#ffd23f', '#7b4be0', '#18b7a6', '#ff9d3f'][i % 5]; g.beginPath(); g.roundRect(i * 42 - 20, 150 + (i % 2) * 34 + 7 * sin(t * 7 + i), 34, 46, 12); g.fill(); g.fillStyle = '#f2c48d'; g.beginPath(); g.roundRect(i * 42 - 16, 126 + (i % 2) * 34 + 7 * sin(t * 7 + i), 26, 28, 9); g.fill(); }
    g.fillStyle = '#fff'; g.fillRect(-400, 235, 1800, 26); g.fillStyle = '#5fbf57'; g.fillRect(-400, 260, 1800, 800); g.fillStyle = '#d99a5b'; g.fillRect(-400, 300, 1800, 340); g.fillStyle = '#fff'; g.fillRect(-400, 462, 1800, 8);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#1b1230'; g.fillRect(800 + i * 38, 300 + j * 38, 38, 38); }
    g.fillStyle = '#c9ccd8'; g.fillRect(868, 120, 12, 190); g.fillStyle = '#ff3b3b'; g.fillRect(880, 124, 110, 64);
    const q = 3 * sin(t * 9); schnecke(g, 660 - 420 * (1 - p) + q, 440, 1.0, '#ff5d5d', '1', t); schnecke(g, 672 - 400 * (1 - p) - q, 620, 1.05, '#7b4be0', '2', t);
  } else if (m === 'f') {
    const k = (t * 1.3) % 1; g.fillStyle = '#ff8a2a'; g.fillRect(0, 0, 1024, 720); g.translate(512 + 14 * sin(t * 60), 380 + 10 * cos(t * 47));
    for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * PI / 8 + t); g.fillStyle = i % 2 ? '#ffd23f' : '#ff4d2a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -150); g.lineTo(900, 150); g.fill(); g.restore(); }
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(0, 0, 150 + 60 * sin(t * 21), 0, 7); g.fill(); g.save(); g.translate(-60 + 120 * k, -40 - 130 * sin(k * PI)); g.rotate(-.3 + .5 * k); g.fillStyle = '#1b1230'; g.beginPath(); g.roundRect(-220, -60, 440, 100, 34); g.fill(); g.beginPath(); g.roundRect(-110, -130, 230, 100, 34); g.fill(); [-130, 130].forEach(x => { g.beginPath(); g.arc(x, 46, 52, 0, 7); g.fill(); }); g.restore();
  } else {
    g.fillStyle = '#a3182c'; g.fillRect(0, 0, 1024, 720); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#8b1024' : '#c02238'; g.fillRect(i * 64, 0, 40, 720); } g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 1024, 54); for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(i * 64 + 32, 54, 32, 0, 7); g.fill(); }
    g.font = '300px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 34; g.strokeStyle = '#1b1230'; g.lineJoin = 'round'; g.strokeText('ENDE', 512, 400); g.fillStyle = '#ffd23f'; g.fillText('ENDE', 512, 392);
  }
  g.restore(); g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < 720; y += 12) g.fillRect(0, y, 1024, 4); TVT.needsUpdate = true;
}
// Regal (kippt um), Buecher, Ente
const REGAL = grp(box(.6, 3.6, .12, 0x7a4f2c, 0, 1.8, -.9, .02), box(.6, 3.6, .12, 0x7a4f2c, 0, 1.8, .9, .02), ...[.1, 1.0, 1.95, 2.9, 3.6].map(y => box(.6, .12, 1.9, 0x8c5c35, 0, y, 0, .02))); const RG = grp(REGAL); REGAL.position.x = .3; scene.add(at(RG, 3.5, 0, 2.3));
const BUCH = []; for (let i = 0; i < 22; i++) { const b = box(.44, .55 + .18 * rnd(i), .17, [0xff5d5d, 0xffd23f, 0x18b7a6, 0x7b4be0, 0xff9d3f, 0xf4f0e6][i % 6], 0, 0, 0, .02); b.userData = { h: [1.06, 2.01, 2.96][i % 3] + .3, z: 1.6 + Math.floor(i / 3) * .2 }; BUCH.push(b); scene.add(b); }
const TOPF = [0, 1, 2].map(i => { const g = grp(cyl(.3, .26, .3, [0xe2e6ee, 0xff8a5a, 0x8fd0c0][i], 0, 0, 0, 20), box(.5, .07, .1, 0x3a3f55, .45, .08, 0, .03)); scene.add(g); return g; });
const ENTE = grp(box(.42, .28, .32, 0xffd23f, 0, .16, 0, .12), box(.26, .26, .26, 0xffd23f, .14, .4, 0, .1), box(.14, .08, .14, 0xff7a2f, .32, .38, 0, .03), box(.05, .07, .28, 0x2a1b3d, .2, .45, 0, .02)); scene.add(ENTE);
// Lampe: Schirm, Kabel
const SCHIRM = grp(); { const m = new THREE.MeshLambertMaterial({ color: 0xffc46b, side: 2, emissive: 0xff9a2e, emissiveIntensity: .7 }); const s = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.0, .78, 28, 1, true), m); s.castShadow = true; SCHIRM.add(s, cyl(.51, .51, .05, 0xb06a22, 0, .39, 0, 28)); const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, .035, 8, 32), M(0xb06a22)); r.rotation.x = PI / 2; r.position.y = -.39; SCHIRM.add(r); SCHIRM.userData.m = m; } scene.add(SCHIRM);
const KABEL = cyl(.035, .035, 1, 0x1b1230, 0, 0, 0, 8); scene.add(KABEL); const SCHNUR = grp(cyl(.015, .015, .6, 0xfff4dc, 0, -.3, 0, 6), box(.1, .12, .1, 0xff5d5d, 0, -.62, 0, .04)); scene.add(SCHNUR);
const FUNK = []; for (let i = 0; i < 16; i++) { const b = box(.09, .09, .09, glow(i % 2 ? 0xfff6a8 : 0x8fd8ff), 0, 0, 0, .02); b.castShadow = false; FUNK.push(b); scene.add(b); }
const funken = (t, t0, x, y, z, s = 1) => { const k = (t - t0) / .55; if (k < 0 || k > 1) return; FUNK.forEach((b, i) => { b.visible = true; const a = rnd(i + t0) * 6.28, v = (1 + 2 * rnd(i + 9)) * s; b.position.set(x + cos(a) * v * k, y + (1.2 * rnd(i + 4) * k - 2.4 * k * k) * s, z + sin(a) * v * k * .6); b.scale.setScalar(1.4 * (1 - k)); }); };
// Fernbedienung, Banane, Popcorn, Sitzsack, Pappe
const FB = grp(box(.24, .78, .12, 0x1f1b33, 0, 0, 0, .05), box(.1, .08, .05, 0xff3b3b, 0, .28, .06, .02), ...[0, 1, 2].flatMap(j => [-1, 1].map(s => box(.07, .07, .05, 0xe8ecf7, s * .05, .12 - j * .13, .06, .02)))); scene.add(FB);
const BANANE = grp(...[0, 1, 2, 3, 4].map(i => { const b = box(.2, .24, .2, 0xffd93b, .22 * (1 - cos((i - 2) * .42)) * 1.6, (i - 2) * .19, 0, .07); b.rotation.z = -(i - 2) * .36; return b; }), box(.08, .14, .08, 0x7a5a1e, .2, .52, 0, .02)); scene.add(BANANE);
const EIMER = grp(cyl(.42, .32, .66, 0xff5d5d, 0, 0, 0, 20), cyl(.43, .4, .2, 0xffffff, 0, .12, 0, 20)); const PC = []; for (let i = 0; i < 18; i++) { const b = box(.15, .15, .15, 0xfff3c9, .28 * cos(i * 2.4) * Math.sqrt(rnd(i)), .36 + .12 * rnd(i + 3), .28 * sin(i * 2.4) * Math.sqrt(rnd(i)), .05); EIMER.add(b); } for (let i = 0; i < 14; i++) { const b = box(.15, .15, .15, 0xfff3c9, 0, 0, 0, .05); PC.push(b); scene.add(b); } scene.add(EIMER);
const SACK = grp(box(1.9, .8, 1.7, 0x18b7a6, 0, .4, 0, .38), box(1.8, 1.3, .7, 0x16a294, 0, .9, -.6, .34)); scene.add(SACK);
const PAPPE = grp(box(2.1, 1.55, .08, 0xb98a55, 0, 0, 0, .02)); { const t = canvasTex(820, 600, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 820, 600); g.strokeStyle = '#3aa547'; g.lineWidth = 16; g.lineCap = 'round'; for (let x = 20; x < 820; x += 34) { g.beginPath(); g.moveTo(x, 590); g.lineTo(x + 8, 510 + 30 * rnd(x)); g.stroke(); } g.strokeStyle = '#ffb300'; g.lineWidth = 14; g.beginPath(); g.arc(700, 100, 46, 0, 7); g.stroke(); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(700 + 62 * cos(i * .7), 100 + 62 * sin(i * .7)); g.lineTo(700 + 92 * cos(i * .7), 100 + 92 * sin(i * .7)); g.stroke(); } g.strokeStyle = '#e0457b'; g.lineWidth = 22; g.beginPath(); for (let a = 0; a < 17; a += .15) { const r = 14 + a * 8.6; g.lineTo(360 + r * cos(a), 330 + r * sin(a)); } g.stroke(); g.strokeStyle = '#7b4be0'; g.beginPath(); g.moveTo(190, 500); g.quadraticCurveTo(440, 520, 620, 490); g.quadraticCurveTo(700, 400, 640, 330); g.quadraticCurveTo(570, 340, 560, 440); g.stroke(); g.beginPath(); g.moveTo(620, 330); g.lineTo(590, 240); g.moveTo(655, 335); g.lineTo(690, 245); g.stroke(); g.fillStyle = '#1b1230'; [[588, 232], [692, 236]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); }); g.lineWidth = 9; g.strokeStyle = '#1b1230'; g.beginPath(); g.arc(640, 400, 32, .3, 2.6); g.stroke(); }); const p = plane(1.9, 1.38, M(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 }), 0, 0, .05); PAPPE.add(p); } const STIEL = box(.1, 1.9, .08, 0x8c5c35, 0, -1.4, -.06, .02); PAPPE.add(STIEL); scene.add(PAPPE);

// ---------- Figuren ----------
const k = makeKubi(false), o = makeKubi(true); scene.add(k.root, o.root, SESSEL);
const BLASE = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: .62, emissive: 0x6fb7e8, emissiveIntensity: .35 })); BLASE.position.set(.2, .42, .6); o.neck.add(BLASE);
const BACKE = [-1, 1].map(s => { const b = box(.4, .42, .5, 0xe9a877, s * .62, .34, .32, .18); k.neck.add(b); return b; });

const schlaf = (t, hop = 0) => { // Alter im Sessel, schlafend
  reset(o); at(o.root, 0, .52 + hop, -.62); sit(o, t); const s = sn(t); o.tor.rotation.x = -.1 - s * .05; o.tor.scale.set(1 + s * .05, 1 + s * .03, 1 + s * .08); o.neck.rotation.set(.02 - s * .12, .05, .14);
  o.arms[0].rotation.set(-.75, 0, -.32); o.arms[1].rotation.set(-.95, 0, .3); o.face({ blink: 1, open: .12 + .55 * s, browY: s * .4 }); BLASE.visible = true; BLASE.scale.setScalar(.05 + .2 * (1 - s) * (hop ? 1 : 1)); BLASE.position.set(.2 + .1 * (1 - s), .4, .6 + .1 * (1 - s));
};
const halte = (obj, c, i) => { an(obj, c.arms[i]); at(obj, 0, -.68, .2, 0, 1.0, 0); };   // Gegenstand in der Hand, zeigt nach vorn-oben
const AUF = t => { o.neck.rotation.set(-.05, 0, 0); o.tor.rotation.x = .12; o.tor.scale.set(1, 1, 1); BLASE.visible = false; };
const tv = (m, t, p, z) => { programm(m, t, p, z); const fl = .88 + .12 * sin(t * 13) * sin(t * 5.3); const c = { s: 0xc4e6ff, f: 0xff9a3c, e: 0xff5566 }[m]; tvL.color.set(c); tvL.intensity = (m === 'f' ? 17 : 13) * fl * (m === 'f' ? .8 + .2 * sin(t * 31) : 1); };
const regal = q => { RG.rotation.z = q * 1.32; BUCH.forEach((b, i) => { const u = b.userData, f = clamp((q - .15) * 1.25), zx = 3.5 - u.h * 1.0 - 1.1 * rnd(i) + .4, zz = u.z - .5 + (rnd(i + 5) - .5) * 2.2; if (q <= 0) { b.position.set(3.78, u.h, u.z + .1); b.rotation.set(0, 0, 0); } else { b.position.set(mix(3.78, zx, f), mix(u.h, .13, f * f) + 1.3 * sin(f * PI), mix(u.z, zz, f)); b.rotation.set(f * 1.57, f * (2 + 5 * rnd(i)), f * 3 * rnd(i + 2)); } }); TOPF.forEach((g, i) => { const f = clamp((q - .1) * 1.15); g.position.set(mix(3.8, [2.1, 1.7, 2.9][i], f), mix(3.85, .2, f * f) + 1.2 * sin(f * PI), mix(1.7 + i * .6, [1.0, 1.3, 2.9][i], f)); g.rotation.set(0, f * 4, f * [3.14, 1.4, 3.14][i]); }); };
let TS = 0, DU = 0, AK = [1, 0, 0], AO = [0, 0, 0]; // Miniatur-Unschaerfe, Dunkelheit, Augen im Dunkeln

function pose(t, T) {
  // Grundzustand
  TS = 0; DU = 0; dust.visible = false; FUNK.forEach(b => b.visible = false); k.root.visible = true; [EIMER, SACK, PAPPE, BANANE, VOGEL, FEDER, SCHNUR, ...PC].forEach(x => x.visible = false); SCHIRM.visible = FB.visible = true;
  hemi.intensity = 1.5; mond.intensity = .9; warm.intensity = 0; SCHIRM.userData.m.emissiveIntensity = .05; BACKE.forEach(b => b.visible = false);
  reset(k); schlaf(t); at(SESSEL, 0, 0, -.6); TV.visible = false; wandV.visible = false; RUECK.visible = true; wandL.visible = wandR.visible = true; halte(FB, o, 1);
  const chaos = t >= B; RG.visible = t < EK; BUCH.forEach((b, i) => b.visible = t < EK || i % 3 === 0); TOPF.forEach(b => b.visible = t < EK); regal(chaos ? E.in(seg(t, B + .42, B + 1.0, E.lin)) : 0); at(ENTE, .35, 0, -2.45, .5); ENTE.scale.set(1, 1, 1);
  UHR.position.y = 4.15; PEND.rotation.z = .3 * sin(t * 4.2); TUER.forEach((g, i) => g.rotation.y = 0); VORH.forEach(v => v.rotation.z = 0);
  BILDER.forEach((b, i) => at(b, b.userData.x, b.userData.y, -3.6, 0, 0, t > B + .9 ? [.3, -.22][i] : 0)); ZUG.visible = false; tv('s', t, .25);
  an(SCHIRM, scene); KABEL.visible = true; const kabel = (x, y0, y1, z, dx = 0) => { KABEL.scale.y = y1 - y0; at(KABEL, x + dx / 2, (y0 + y1) / 2, z, 0, 0, Math.atan2(dx, y1 - y0) * -1); };
  kabel(1.3, 5.2, 7.5, -.3);
  const wach = { lx: 0, ly: .1 };

  if (t < B) { // ---- kopfueber an der Lampe
    const r1 = seg(t, B - .95, B - .87, E.out), r2 = seg(t, B - .5, B - .42, E.out), ab = E.in(seg(t, B - .2, B + .25, E.lin)), y = 4.95 - .12 * r1 - .22 * r2 - 6 * ab, s = aus(t), w = .07 * sin(t * 2.7) + .16 * s;
    at(k.root, 1.34, y, -.35, 0, 0, PI + w); k.legs.forEach((l, i) => l.rotation.set(-.35 + .1 * sin(t * 9 + i * 2), 0, 0));
    const z = E.io(seg(t, .1, 1.1)), zi = .05 * sin(t * 19); k.arms[0].rotation.set(-.5, 0, -2.25 - .2 * sin(t * 8)); k.arms[1].rotation.set(-2.52 + .03 * sin(t * 15), .0, .12 + zi); k.arms[1].scale.y = 1.7 + .9 * z + .12 * sin(t * 6); k.arms[0].scale.y = 1.1;
    k.neck.rotation.set(-.1 + .06 * sin(t * 4), 0, -w * .6); const sch = t > B - .95; k.face({ open: sch ? .75 : mund('k', T), wide: sch ? 1 : .55 + .3 * s, brow: -.7, browY: .7, lx: sch ? 0 : (t % 1.5 < .9 ? .85 : 0), ly: sch ? .8 : -.55, sweat: 1, smile: -.3 });
    at(SCHIRM, 1.34 + .1 * sin(t * 2.7), y + .35, -.35, 0, 0, w * .7); SCHIRM.userData.m.emissiveIntensity = .75 * (r1 && t < B - .8 || r2 && t < B - .34 ? .2 : 1); warm.position.set(1.3, y - .4, .8); warm.intensity = 9 * SCHIRM.userData.m.emissiveIntensity;
    kabel(1.34, ab > 0 ? 6.2 : y + .7, 8, -.35); funken(t, B - .95, 1.34, y + .8, -.1, .8); funken(t, B - .5, 1.34, y + .8, -.1, 1.1);
    o.neck.rotation.z = .2; o.arms[1].rotation.set(-1.3, 0, .34); const zo = seg(t, 0, B, E.lin); look(.55 - .1 * zo, 3.3, 8.1 - .9 * zo, .72, 2.5, -.4, 45); cam.up.set(.03 * sin(t * 1.9), 1, 0); shake(t, B - .95, .1); shake(t, B - .5, .16);
  } else if (t < C) { // ---- Sturz von oben
    TS = 1; const f = E.in(seg(t, B, B + .3, E.lin)), r = seg(t, B + .3, B + .85, E.out); const px = mix(1.3, -.8, r), hoch = .9 * sin(r * PI);
    at(k.root, px, mix(4.6, 1.2, f) * (1 - r) + .5 * r + hoch, mix(-.35, 1.3, Math.max(f * .7, r)), r * 4, 0, mix(PI, PI * 1.5, r)); k.legs.forEach((l, i) => l.rotation.x = sin(t * 30 + i * 3)); k.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (1.6 + sin(t * 27 + i))); k.face({ open: 1, wide: 1, brow: -.8, browY: 1 });
    at(SCHIRM, px + .1, mix(4.9, .9, f) * (1 - r) + .5 * r + 1.6 * hoch, mix(-.35, 1.9, r), 0, r * 7, r * 5); SCHIRM.userData.m.emissiveIntensity = .8; warm.position.set(px, 2.4, 1.2); warm.intensity = 9;
    kabel(1.3, 6.2, 9, -.35); if (t < B + 1) puff(t - B - .3, .9, 0, 1.0, 1.1); else puff(t - B - 1, 1.7, 0, .6, 1.6, .7); wandR.visible = wandL.visible = true;
    look(-.1, 12.6, 8.4, .2, .2, .75, 43); shake(t, B + .3, .3, .5); shake(t, B + 1.0, .5, .6);
  } else if (t < D) { // ---- Kubi ist eine Stehlampe
    const u = t - C, auf = key(u, [[.25, 0], [.5, 1], [1.45, 1], [1.7, 0]]), zi = E.io(seg(u, .72, .98)) * (1 - seg(u, 1.25, 1.55)), an1 = u < 1.06;
    at(k.root, -1.85, 0, -.1, .12); k.arms[0].rotation.z = -.05; k.arms[1].rotation.z = .05; k.body.position.y = .004 * sin(t * 50); const gu = seg(u, 1.5, 1.6);
    k.face({ open: 0, smile: u > 1.5 ? .6 : -.1, wide: .8, lx: u < 1.5 ? .9 * auf : .0, ly: u > 1.5 ? .15 : 0, brow: -.5, browY: .2, sweat: 1, blink: blinkAt(u, [1.62]) });
    an(SCHIRM, k.neck); at(SCHIRM, 0, 1.22, 0, 0, 0, .05); SCHIRM.scale.setScalar(1.12); SCHIRM.userData.m.emissiveIntensity = an1 ? .95 : .03; warm.position.set(-1.5, 2.1, 1.3); warm.intensity = an1 ? 10 : 0;
    SCHNUR.visible = true; at(SCHNUR, -1.0, 2.15 - .28 * zi * (u < 1.1 ? 1 : .2), .3);
    if (auf > 0) { const sc = 1 - auf; o.neck.rotation.set(0, -.55 * auf, .14 * sc); o.face({ lid: 1 - .5 * auf, lx: -.9, ly: .2, open: .0, smile: -.2, brow: 0, blink: auf < .3 ? 1 : 0 }); BLASE.scale.setScalar(.04); } else if (u < .3) { o.face({ blink: 1, open: .05, smile: 0 }); BLASE.scale.setScalar(.1); }
    o.arms[0].rotation.set(mix(-.75, -1.9, zi), 0, mix(-.32, -.6, zi)); o.arms[0].scale.y = 1 + .35 * zi; kabel(1.3, 6.2, 9, -.35);
    look(-1.0, 2.6, 7.1 - .35 * u, -1.0, 1.95, -.3, 44);
  } else if (t < EK) { // ---- schleichen, von hinten oben
    TS = .8; RUECK.visible = false; TV.visible = wandV.visible = true; const u = t - D, q = EK - D - .72, x = u < q ? mix(-2.3, .1, u / q) : .1 + .0; const ph = u * 8.2, fr = u > q;
    at(k.root, x, 0, -2.5, PI / 2 + .25); if (!fr) { walk(k, ph, .8); k.body.position.y = .1 + .1 * Math.abs(sin(ph)); } else { k.legs[1].rotation.x = -1.0; k.body.position.y = .12; k.body.rotation.z = .02 * sin(t * 40); }
    k.arms[0].rotation.set(-1.2 + .15 * sin(ph), 0, -.35); k.arms[1].rotation.set(-1.2 - .15 * sin(ph), 0, .35); k.tor.rotation.x = .22; k.neck.rotation.set(.05, fr ? 1.15 : .75, 0); k.face({ open: fr ? .5 : 0, wide: fr ? 1 : .3, lx: fr ? 0 : .3, smile: -.3, brow: -.5, browY: fr ? 1 : .2, sweat: 1 });
    const q2 = fr ? 1 - .55 * sin(clamp((u - q) / .22) * PI / 2) + .25 * seg(u, q + .3, q + .6) : 1; ENTE.scale.set(1 + (1 - q2) * .6, q2, 1 + (1 - q2) * .6);
    an(SCHIRM, scene); SCHIRM.scale.setScalar(1); at(SCHIRM, -2.9, .42, 1.6, 0, .2, 1.9); kabel(1.3, 6.2, 9, -.35); tv('s', t, .28);
    hemi.intensity = 2.3; look(mix(-1.3, .1, seg(u, 0, q)), 8.2, -9.4 + 1.3 * seg(u, q - .1, q + .15), -.1, 1.15, -.2, 42); shake(t, D + q, .1, .25);
  } else { an(SCHIRM, scene); SCHIRM.scale.setScalar(1); at(SCHIRM, -2.9, .42, 1.6, 0, .2, 1.9); kabel(1.3, 6.2, 9, -.35); }
  const leer = t > EK + .78; // Kuckuck ist weg
  if (t >= EK && t < F) { // ---- Kuckucksuhr
    const u = t - EK, raus = E.back(seg(u, .28, .42, E.lin)), sp = seg(u, .5, .72, E.lin), da = u > .72; TUER.forEach((g, i) => g.rotation.y = (i ? 1 : -1) * 2.0 * seg(u, .22, .32) * (1));
    const a = new THREE.Vector3(2.15, 4.55, -3.2); const kx = mix(1.75, 2.12, seg(u, .4, .6)); at(k.root, kx, 1.15 * sin(seg(u, .46, 1.0, E.lin) * PI), -2.1);
    const MP = new THREE.Vector3(kx, k.root.position.y + 1.72, -1.45); VOGEL.visible = u > .25 && !da; VOGEL.position.set(2.15, 4.55, -3.3 + 1.2 * raus); FEDER.visible = u > .25; feder(a, da ? new THREE.Vector3(2.15 + .1 * sin(u * 6), 3.95 + .25 * sin(u * 9) * Math.exp(-(u - .7) * 2), -2.7) : VOGEL.position);
    const ku = [1.15, 1.6, 2.05].map(x => x), pu = ku.reduce((m, x) => Math.max(m, u > x ? Math.exp(-(u - x) * 9) * 1 : 0), 0) + (da ? .25 : 0);
    k.arms.forEach((m, i) => { const s = i ? 1 : -1, hi = seg(u, .42, .56) * (1 - seg(u, .85, 1.0)); m.rotation.set(mix(-.3, -2.5, hi), 0, s * mix(.15, .3, hi)); if (u > .95) { m.rotation.set(-2.15, 0, -s * .05); m.scale.y = .92; } });
    if (da) { BACKE.forEach(b => { b.visible = true; b.scale.setScalar(.75 + .75 * pu); }); k.body.position.y += .1 * pu; k.neck.scale.setScalar(1 + .06 * pu); }
    k.neck.rotation.x = da ? .0 : -.4 * seg(u, .3, .5); k.face({ open: u < .5 ? .3 : da ? .0 : 1, smile: -.15, wide: da ? .5 + .5 * pu : 1, ly: da ? .1 : -.9, lx: u > .9 ? -.8 * (u % .9 < .45 ? 1 : 0) : 0, brow: -.7, browY: .6, sweat: 1 });
    FUNK.forEach((b, i) => { }); PC.slice(0, 6).forEach((b, i) => { const q = (u - .72 - .0) / 1.7; if (q < 0 || q > 1) return; b.visible = true; b.material.color.set(0xffd23f); b.scale.set(.8, .3, 1.4); b.position.set(kx + (rnd(i) - .5) * 2.2 + .2 * sin(u * 5 + i), 3.0 - 2.2 * q + .5 * rnd(i + 3), -1.2); b.rotation.set(u * 2 + i, u * 3, i); });
    const nah = seg(u, .75, .95); look(mix(1.15, 1.35, nah), mix(3.0, 2.3, nah), mix(5.9, 3.9, nah), mix(1.05, 1.55, nah), mix(2.9, 2.35, nah), -2.3, 45); shake(t, EK + .3, .08);
  } else if (t >= EK) { TUER.forEach((g, i) => g.rotation.y = (i ? 1 : -1) * 2.0); FEDER.visible = true; feder(new THREE.Vector3(2.15, 4.55, -3.2), new THREE.Vector3(2.15, 4.0 + .05 * sin(t * 5), -2.75)); PC.forEach(b => { b.material.color.set(0xfff3c9); b.scale.setScalar(1); b.rotation.set(0, 0, 0); }); }

  if (t >= F && t < G) { // ---- Zug
    const u = t - F, st = seg(u, .1, .4) * (1 - seg(u, 1.65, 1.85)), b = Math.abs(sin(u * 9.2)) * st, hop = .85 * b; schlaf(t, hop); o.root.rotation.z = .12 * sin(u * 9.2) * st; at(SESSEL, 0, hop * .8, -.6, .1 * sin(u * 4.6) * st, 0, .1 * sin(u * 9.2) * st); o.neck.rotation.z = .14 + .25 * sin(u * 9.2 + 1) * st; halte(FB, o, 1);
    ZUG.visible = true; ZUG.position.set(-1.3 - u * 15 + 2 + (u < .1 ? 2 : 0), 3.1, -3.645); ZUG.visible = u > .08 && u < 1.75; if (ZUG.visible) { ZUG.position.x = mix(-1.2, -19, 0) - ((u * 14) % 2.58); } const fl = ZUG.visible ? (Math.floor(u * 16) % 2 ? 1 : .15) : 0; warm.position.set(-2.4, 3.4, -2.4); warm.intensity = 16 * fl;
    at(k.root, 1.72 - .25 * st, .25 + hop * .9 + .5 * st, -.1); k.body.rotation.z = -st * (1.05 + .35 * sin(u * 9.2)); k.legs.forEach((l, i) => l.rotation.x = .5 * st * sin(u * 24 + i * 2.5)); k.arms.forEach((m, i) => m.rotation.set(-.5, 0, i ? 2.2 * st + .1 : -1.4 * st - .1)); if (u > 1.75) { k.root.position.y = 0; k.arms[0].rotation.set(0, 0, -.1); k.arms[1].rotation.set(0, 0, .1); }
    const nu = u > 1.85; k.neck.rotation.set(0, nu ? -.55 * (1 - seg(u, 2.1, 2.25)) : 0, nu ? 0 : st * .6); k.face({ open: nu ? .0 : .9, wide: nu ? .0 : 1, lid: nu ? .35 : 0, lx: nu ? -.8 * (1 - seg(u, 2.1, 2.2)) : 0, smile: -.1, brow: nu ? 0 : -.8, browY: nu ? -.3 : .8 });
    BACKE.forEach(x => x.visible = false); BILDER.forEach((x, i) => { x.rotation.z = [.3, -.22][i] + st * .5 * sin(u * 17 + i * 2); x.position.y -= i ? 0 : 4.0 * E.in(seg(u, .8, 1.25, E.lin)) * .87; }); VORH.forEach((v, i) => v.rotation.z = st * .16 * sin(u * 13 + i * 2)); UHR.rotation.z = st * .2 * sin(u * 15);
    look(.5, 3.5, 8.6 - .25 * u, .6, 2.3, -1, 45); cam.position.x += .09 * st * sin(u * 61); cam.position.y += .12 * st * cos(u * 53);
  } else UHR.rotation.z = 0;
  const weg = t > F + 1.3; if (weg) at(BILDER[0], -.9, .5, -3.2, .3, -.3, .3);

  if (t >= G && t < HK) { // ---- Fernbedienung gegen Banane
    const u = t - G, zg = seg(u, .25, .95), fl = seg(u, .95, 1.08, E.out), ba = seg(u, 1.15, 1.35), tri = seg(u, 1.5, 1.62, E.back); at(k.root, mix(2.3, 2.22, zg) + .1 * fl, 0, .15, -.45);
    const wz = sin(t * 47) * .05 * zg * (1 - fl); k.tor.rotation.z = -.12 * zg + .2 * fl * (1 - tri) + wz * .5; k.arms[0].rotation.set(mix(-1.3, -1.45, zg), 0, -.75 - wz); k.arms[0].scale.y = 1.25 + .25 * (zg - fl); k.arms[1].rotation.set(-.2, 0, .25);
    o.arms[1].rotation.z = .3 + .25 * zg * (1 - fl) + wz; o.arms[1].scale.y = 1 + .25 * zg * (1 - fl);
    k.face({ open: 0, smile: tri ? 1 : -.2, smirk: 0, wide: tri ? .1 : .45, lx: tri ? 0 : -.8, ly: tri ? 0 : .55, brow: tri ? .1 : .5, browY: tri ? .8 : 0, sweat: tri ? 0 : 1 }); k.neck.rotation.set(tri ? -.1 : .12, tri ? .35 : -.15, .1 * zg);
    if (fl > 0) { halte(FB, k, 0); if (tri) { k.arms[0].rotation.set(-2.75, 0, -.35); k.arms[0].scale.y = 1.15; } if (ba > 0) { BANANE.visible = true; if (ba < 1) { an(BANANE, scene); at(BANANE, mix(1.9, 1.05, ba), mix(1.5, 1.45, ba) + .4 * sin(ba * PI), .55, 0, 0, 2 * (1 - ba)); } else halte(BANANE, o, 1); } }
    look(1.5 - .1 * u, 2.5, 6.9 - .3 * u, 1.3, 1.95, -.2, 44); shake(t, G + .95, .07, .25);
  }
  if (t >= HK) { BANANE.visible = true; halte(BANANE, o, 1); halte(FB, k, 1); }
  const KL = HK + .62;
  if (t >= HK && t < I) { // ---- der leise Klick
    const u = t - HK, um = t >= KL; tv(um ? 'f' : 's', t, .3);
    if (u < .95) { TV.visible = wandV.visible = true; RUECK.visible = false; at(k.root, 1.25, 0, .4, -.2); halte(FB, k, 0); const dr = um ? .16 * Math.exp(-(t - KL) * 12) : 0; k.arms[0].rotation.set(-2.0 - dr, 0, -.75); k.arms[0].scale.y = 1.35; k.arms[1].rotation.z = .25; k.neck.rotation.x = -.05; k.face(wach); SESSEL.visible = o.root.visible = false; look(.15, 3.3, -6.3 + .5 * u, .15, 2.0, 3, 42); }
    else { const z = E.out(seg(u, .95, 1.15)); AUF(t); o.neck.rotation.z = .03 * sin(t * 30) * (1 - z); o.neck.position.y = .76 + .12 * sin(seg(u, .95, 1.15, E.lin) * PI); o.face({ open: mund('o', T), wide: 1, brow: .75, browY: .1, ly: .05 }); o.arms[0].rotation.set(-1.2, 0, -.5); o.arms[1].rotation.set(-2.0 + .2 * sin(t * 16), 0, .35);
      at(k.root, 2.15, 0, -.9, -.35); k.arms[1].rotation.set(-1.2, 0, -.2); k.neck.rotation.y = -.3; k.face({ wide: 1, open: .55, brow: -.8, browY: 1, lx: -.8, sweat: 1 }); k.root.position.y = .25 * sin(seg(u, .95, 1.2, E.lin) * PI); look(.45, 2.5, mix(6.4, 5.5, z), .48, 2.0, -.6, 44); shake(t, HK + .97, .14, .3); }
    o.neck.position.y = u < .95 ? .76 : o.neck.position.y;
  } else { SESSEL.visible = o.root.visible = true; o.neck.position.y = .76; }
  if (t >= I && t < J) { // ---- an, aus, an, aus
    const u = t - I, KS = [.3, .95, 1.3, 1.85, 2.15, 2.5, 2.62, 2.74, 2.86].map(x => x); let n = 0, l = 0; KS.forEach(x => { if (u >= x) { n++; l = x; } }); const w = n % 2 === 0, v = u - l; tv(w ? 'f' : 's', t, .3);
    if (w) { AUF(t); o.neck.position.y = .76 + .1 * Math.exp(-v * 14); o.face({ open: n ? mund('o', T) || clamp(.8 * sin(v * 16)) : .5, wide: 1, brow: .75 }); o.arms[1].rotation.set(-2.0, 0, .35); o.arms[0].rotation.set(-1.2, 0, -.5); } else { o.neck.rotation.set(.3 * E.out(clamp(v / .1)), 0, .22); o.face({ blink: 1, open: .5 * sn(v * 1.6), smile: .2 }); BLASE.scale.setScalar(.05 + .2 * clamp(v * 2)); }
    at(k.root, 1.95, 0, .55, -.35); const dr = n ? .25 * Math.exp(-v * 14) : 0, fr = seg(u, .9, 1.9); k.arms[1].rotation.set(-1.3 + dr, 0, -.15); k.neck.rotation.set(0, -.25 + .25 * fr * (u > 1.9 ? 1 : 0), .05 * sin(u * 9)); k.face({ open: fr * .35 * (n % 2), smile: mix(0, 1, fr), wide: n < 2 ? .7 : .1, lx: -.9 * (u < 1.9 ? 1 : 0), brow: n < 2 ? -.4 : .35, browY: .5 });
    look(1.05, 2.55, 7.3 - .2 * u, 1.05, 1.95, 0, 44);
  } else if (t >= J && t < K) { // ---- Pappschnecke
    const u = t - J, c1 = u < 1.05, um = u > .62; tv(um ? 'f' : 's', t, .3); PAPPE.visible = true; const ra = E.back(seg(u, .08, .35, E.lin));
    if (c1) { TV.visible = wandV.visible = true; RUECK.visible = false; at(PAPPE, .0, 2.75 - 2.6 * (1 - ra), .95, PI, 0, -.05 + .02 * sin(t * 9)); at(k.root, 1.7, 0, .95, PI + .5); k.arms[0].rotation.set(-1.3, 0, -.9); k.arms[1].rotation.set(-1.6, 0, .3); k.neck.rotation.set(0, .1, .1); k.face({ smile: 1, open: .3, lx: .8, brow: .3, browY: .6 }); BLASE.visible = false; AUF(t); o.neck.rotation.set(0, 0, 0); look(.5, 5.6, -6.6 + .3 * u, .35, 1.9, 1.3, 43); }
    else { const v = u - 1.05, zu = seg(v, .55, .8); at(PAPPE, -.1, .75, 1.7, PI, 0, .05); STIEL.visible = false; AUF(t); o.neck.rotation.set(.1 + .1 * zu, 0, .14 * zu); o.face({ lid: zu ? 1 : .55, blink: zu > .5 ? 1 : 0, ly: .5, smile: .9, browY: .4 }); if (zu > .5) { BLASE.visible = true; BLASE.scale.setScalar(.05 + .17 * seg(v, .8, 1.3)); }
      at(k.root, 1.95, 0, .1, -.2); k.arms.forEach((m, i) => m.rotation.set(-2.7 + .2 * sin(t * 18 + i), 0, (i ? 1 : -1) * .3)); k.body.position.y = .12 * Math.abs(sin(t * 9)) * zu; k.face({ smile: 1, open: .5 * zu, browY: .8, brow: -.1, lx: zu ? 0 : -.8 }); PAPPE.children.forEach(c => c.castShadow = false); look(1.0, 2.9, 7.2, 1.0, 1.95, 0, 44); }
  }
  STIEL.visible = !(t >= J + 1.05 && t < K);
  if (t >= K && t < MD) { // ---- Sitzsack
    SACK.visible = EIMER.visible = true; at(SACK, 2.05, 0, .15, -.1); at(k.root, 2.05, .42, .25, -.1); sit(k, t); k.arms[0].rotation.set(-1.0, 0, .35); k.arms[1].rotation.set(-1.25, 0, .15); an(EIMER, scene); at(EIMER, 1.9, 1.08, 1.05); halte(FB, k, 1); BANANE.visible = true;
  }
  const tvNah = (x, y, z) => { TV.visible = wandV.visible = true; RUECK.visible = false; k.root.visible = o.root.visible = SESSEL.visible = SACK.visible = EIMER.visible = false; look(x, y, z, 0, 1.95, 3.3, 42); };
  if (t >= K && t < L) {
    const u = t - K, e0 = .85, e1 = cap('GUTE NACHT!') + .15 - K; tv(u < e0 ? 'f' : 'e', t);
    if (u < e0) { k.body.position.y = -.42 - .35 * (1 - E.back(seg(u, 0, .28, E.lin))) + .5 * (1 - seg(u, 0, .16)); k.face({ smile: 1, open: .45, wide: .3, browY: .9, lx: 0 }); k.neck.rotation.x = -.05; look(1.3, 2.5, 7.0 - .3 * u, 1.2, 1.85, 0, 44); }
    else if (u < e1) { tvNah(.0, 2.35, -2.9 + .35 * u); cam.up.set(0, 1, 0); }
    else { const v = u - e1; k.face({ smile: -.6, open: .12, wide: .9, brow: -.5, browY: .5 }); k.neck.rotation.set(.0, 0, .0); EIMER.rotation.z = .9 * seg(v, .1, .5); EIMER.position.y -= .25 * seg(v, .1, .5); PC.forEach((b, i) => { const q = clamp(v * 1.5 - .15 - .03 * i); b.visible = q > 0; b.position.set(1.6 - .5 * rnd(i) - .3 * q, 1.35 - 1.3 * q * q, 1.2 + .5 * rnd(i + 2)); }); look(1.85, 2.3, 5.0 - .5 * v, 1.9, 1.95, 0, 42); }
  } else if (t >= L && t < MD) {
    const u = t - L, D2 = MD - L, a1 = .75, a2 = 1.6, a3 = 2.25; const sch = u < a2 ? [.62 + .05 * u, 1] : [.79 + .05 * (u - a2), 1.9 + .35 * (u - a2)]; tv(u < .22 ? 'e' : 's', t, sch[0], sch[1]); k.arms[0].rotation.set(-.5, 0, .1); EIMER.visible = false;
    if (u < a1) { k.root.visible = true; tvNah(-.25, 2.5, -3.6 + .3 * u); k.root.visible = false; }
    else if (u < a2) { const v = (u - a1) / (a2 - a1); k.face({ lid: .45 * (1 - E.io(v)), smile: -.1, open: .25 * seg(v, .6, 1), wide: .8 * seg(v, .5, 1), browY: v }); k.tor.rotation.x = .35 * E.io(v); k.neck.rotation.set(-.2 * v, 0, .18 * (1 - v)); look(1.7, 2.3, 5.0 - .6 * v, 1.8, 1.95, .2, 42); }
    else if (u < a3) tvNah(.45, 2.15, -.2 + .6 * (u - a2));
    else { const v = (u - a3) / (D2 - a3); k.root.position.y += .12 * Math.abs(sin(t * 15)); k.tor.rotation.x = .4; k.neck.rotation.set(-.3, 0, .05 * sin(t * 20)); FB.visible = false; k.arms[0].rotation.set(-2.6, 0, .1 + .2 * sin(t * 22)); k.arms[1].rotation.set(-2.6, 0, -.1 - .2 * sin(t * 22 + 1)); k.face({ open: .95, smile: 1, wide: 1, browY: 1, brow: .3 }); look(1.8, 2.35, 5.3 - .5 * v, 1.95, 2.0, .3, 42); }
  } else if (t >= MD) { // ---- dunkel
    const u = t - MD; DU = 1; hemi.intensity = .16; mond.intensity = .05; tvL.intensity = 0; SACK.visible = true; at(SACK, 2.05, 0, .15, -.1); at(k.root, 1.95, .42, .25, -.1); sit(k, t); const sp = clamp(mund('k', T)); k.neck.rotation.set(0, 0, 0); k.face({ open: sp, wide: .6, brow: .5 }); const auf = u > END - MD - .62; if (auf) { o.neck.rotation.set(0, 0, 0); BLASE.visible = false; } look(1.05, 2.45, 7.0, 1.05, 1.95, 0, 44);
    AK = [blinkAt(u, [.28]) ? .08 : 1, sp > 0 || u > .9 ? (auf ? -.9 : 0) : 0, sp]; AO = [auf ? 1 : 0, 1, 0];
  }
}
// ---------- Nachbearbeitung ----------
const kl = document.createElement('canvas'); kl.width = 216; kl.height = 384; const kg = kl.getContext('2d'); const mk = document.createElement('canvas'); mk.width = W; mk.height = H; const mg = mk.getContext('2d');
function augen(g, c, [auf, lx, sp], alt) { const p = new THREE.Vector3(0, .56, .6); c.neck.updateWorldMatrix(true, false); c.neck.localToWorld(p); const q = new THREE.Vector3(1, .56, .6); c.neck.localToWorld(q); p.project(cam); q.project(cam); const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, s = Math.hypot((q.x - p.x) / 2 * W, (q.y - p.y) / 2 * H) / 474;
  for (const e of [-1, 1]) { const cx = x + e * 104 * s, cy = y - 44 * s, w = 112 * s, h = Math.max(10, 138 * s * auf); if (auf <= 0) continue; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 26 * s); g.fill(); if (auf > .5) { g.fillStyle = '#1b1230'; g.beginPath(); g.roundRect(cx - 25 * s + lx * 26 * s, cy - 30 * s, 50 * s, 60 * s, 16 * s); g.fill(); } if (alt) { g.strokeStyle = '#6a7196'; g.lineWidth = 10 * s; g.beginPath(); g.roundRect(cx - 74 * s, cy - 82 * s, 148 * s, 164 * s, 26 * s); g.stroke(); } } }
function nach(g, t) {
  if (TS) { kg.drawImage(g.canvas, 0, 0, 216, 384); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, W, H); mg.filter = 'blur(7px)'; mg.drawImage(kl, 0, 0, W, H); mg.filter = 'none'; mg.globalCompositeOperation = 'destination-in'; const v = mg.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.25, 'rgba(0,0,0,0)'); v.addColorStop(.72, 'rgba(0,0,0,0)'); v.addColorStop(.95, 'rgba(0,0,0,1)'); mg.fillStyle = v; mg.fillRect(0, 0, W, H); g.globalAlpha = TS; g.drawImage(mk, 0, 0); g.globalAlpha = 1; }
  if (DU) { augen(g, k, AK, false); augen(g, o, AO, true); }
  else { const v = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H * .68); v.addColorStop(0, 'rgba(10,6,30,0)'); v.addColorStop(1, 'rgba(10,6,30,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
}
start(pose, { nach, blitz: [MD - .1] });
