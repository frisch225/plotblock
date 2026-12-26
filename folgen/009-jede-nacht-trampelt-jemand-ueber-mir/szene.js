// Folge 9: Haus im Querschnitt. Kubis Zimmer y=0, Zimmer des Alten y=Y2, Dach y=YD. Betten: Kubi x=-1.15, Alter x=1.15.
// Decken bestehen aus drei Teilen, das mittlere (platte) verschwindet beim Einsturz. Rumms-Zeiten stehen in BUMM.
import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, dust, puff, look, shake, blinkAt, start, mund } = KIT;
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), Y2 = 4.3, YD = 8.6;
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const plan = (w, h, tex, basic) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : M(0xffffff, { map: tex }));
const welt = (g, x, y, z) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)); };
const fl = (g, c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// ---------- Himmel, Mond, Stadt ----------
const himmel = at(plan(60, 60, canvasTex(1024, 1024, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#101a4a'); v.addColorStop(.5, '#27357f'); v.addColorStop(.75, '#5a4fa0'); g.fillStyle = v; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,244,210,${.4 + .6 * rnd(i + 5)})`; const s = 2 + 3 * rnd(i + 9); g.fillRect(rnd(i) * w, rnd(i + 3) * h * .75, s, s); } }), true), 0, 8, -14); himmel.material.fog = false; scene.add(himmel);
const mond = grp(at(new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshBasicMaterial({ color: 0xfff0b8 })), 0, 0, 0), at(new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: .16, depthWrite: false })), 0, 0, -.1)); [[-.7, .5, .42], [.6, -.4, .55], [.3, .9, .28], [-.6, -.9, .3]].forEach(([x, y, r]) => mond.add(at(new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0xeed898 })), x, y, .05))); scene.add(mond);
const stadt = grp(); for (let i = 0; i < 15; i++) { const x = -11.5 + i * 1.65, h = 11 + 3.6 * rnd(i + 2), b = new THREE.Mesh(new THREE.BoxGeometry(1.55, h, 1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x1c2458 : 0x222b66 })); b.position.set(x, -4 + h / 2, -9 - (i % 3) * .5); stadt.add(b); for (let j = 0; j < 7; j++) if (rnd(i * 7 + j) > .5) stadt.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.26, .34), new THREE.MeshBasicMaterial({ color: 0xffd070 })), x - .35 + .7 * (j % 2), -4 + h - .8 - j * .62, -8.48 - (i % 3) * .5)); } scene.add(stadt);

// ---------- Haus ----------
const haus = grp(); scene.add(haus);
const tapete = (a, b) => canvasTex(512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = b; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 18, 0, 26, 512); });
const holz = canvasTex(512, 256, g => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#a86f43', '#9b633a', '#b37a4c'][i % 3]; g.fillRect(i * 64, 0, 62, 256); g.fillStyle = '#7c4d2c'; g.fillRect(i * 64 + 62, 0, 2, 256); } });
const zimmer = (y, a, b, leiste) => { haus.add(at(plan(6.4, 4, tapete(a, b)), 0, y + 2, -2.02)); const bo = at(plan(6.4, 4.3, holz), 0, y + .012, .1, 0, -PI / 2); bo.receiveShadow = true; haus.add(bo); haus.add(box(6.3, .28, .08, leiste, 0, y + .15, -1.97, .02)); };
zimmer(0, '#f0b465', '#e9a552', 0xfff0d2); zimmer(Y2, '#7fb59a', '#73a98e', 0xf3ead0);
haus.children.filter(m => m.isMesh).forEach(m => m.receiveShadow = true);
haus.add(box(40, 3, 7, 0x2a2654, 0, -2.12, 0, 0), box(6.4, .5, .1, 0x6b4a42, 0, 4.15, -2.08, 0), box(.34, 9.0, 4.4, 0xa5503c, -3.32, 4.2, 0, .02), box(.34, 9.0, 4.4, 0xa5503c, 3.32, 4.2, 0, .02), box(7, .6, 4.4, 0x6b4a42, 0, -.31, 0, .02));
const teil = (x0, x1, y, dach) => { const g = grp(box(x1 - x0, .3, 4.36, 0xf6e6c8, 0, 0, 0, .01)); if (dach) g.add(box(x1 - x0, .05, 4.36, 0x6d6f8f, 0, .16, 0, 0)); g.position.set((x0 + x1) / 2, y, 0); scene.add(g); return g; };
const H0 = -1.1, H1 = 2.4, fest = [Y2 - .15, YD - .15].map((y, i) => [teil(-3.15, H0, y, i), teil(H1, 3.15, y, i)]), platte = [teil(H0, H1, Y2 - .15, 0), teil(H0, H1, YD - .15, 1)];
const ziegel = canvasTex(1024, 640, (g, w, h) => { g.fillStyle = '#8e4433'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 12; c++) fl(g, ['#b0573f', '#a5503c', '#ba6148'][Math.floor(rnd(r * 13 + c) * 3)], c * 90 + (r % 2) * 45 + 3, r * 40 + 3, 84, 34, 4); });
const fassade = y => { const g = grp(at(plan(6.98, 4.3, ziegel), 0, 0, 0)); [-1.6, 1.6].forEach(x => g.add(box(1.5, 1.7, .1, 0xf6e6c8, x, .3, 0, .03), box(1.2, 1.4, .14, 0x1f2a5c, x, .3, 0, .02), box(.08, 1.4, .18, 0xf6e6c8, x, .3, 0, .01), box(1.7, .14, .3, 0xf6e6c8, x, -.62, .05, .03))); g.traverse(m => m.castShadow = false); at(g, 0, y + 2, 2.24); scene.add(g); return g; };
const F1 = fassade(0), F2 = fassade(Y2);

// ---------- Moebel ----------
const bett = (rahmen, decke, muster) => { const g = grp(box(1.9, .5, 3.5, rahmen, 0, .42, 0, .06), box(1.8, .28, 3.4, 0xfff8ec, 0, .72, 0, .1), box(2.0, 1.75, .2, rahmen, 0, 1.0, -1.72, .08), box(2.0, .95, .18, rahmen, 0, .5, 1.76, .08), at(box(1.3, .5, .4, 0xffffff, 0, 0, 0, .16), 0, 1.15, -1.4, 0, -.3)); [-1, 1].forEach(s => g.add(box(.2, .3, .2, rahmen, s * .8, .14, 1.6, .03), box(.2, .3, .2, rahmen, s * .8, .14, -1.6, .03))); const d = grp(box(1.98, .56, 1.75, decke, 0, 0, 0, .16), box(2.0, .2, .4, 0xffffff, 0, .22, -.78, .08)); for (let i = 0; i < 4; i++) d.add(box(.24, .575, 1.4, muster, -.72 + i * .48, 0, .12, .04)); at(d, 0, 1.05, .82); g.add(d); g.decke = d; scene.add(g); return g; };
const BK = bett(0x7a4a8f, 0x2f7fd0, 0x5aa5ea), BO = bett(0x6b3f2a, 0xb8434e, 0xd46a6a);
const lampe = (x, y, c) => { const g = grp(cyl(.02, .02, .7, 0x3b3357, 0, -.35, 0, 8), cyl(.16, .5, .42, c, 0, -.85, 0, 24), at(new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c0 })), 0, -1.04, 0)); at(g, x, y, -.2); scene.add(g); return g; };
const L1 = lampe(.95, 4.0, 0xff5f6d), L2 = lampe(-.35, Y2 + 4.0, 0xf2b632);
const bild = (w, h, x, y, draw) => { const g = grp(box(w + .2, h + .2, .1, 0xfff0d2, 0, 0, 0, .03), at(plan(w, h, canvasTex(256, Math.round(256 * h / w), draw)), 0, 0, .06)), p = grp(g); g.position.y = -h / 2 - .1; at(p, x, y, -1.93); scene.add(p); return p; };
const B1 = bild(1.0, 1.2, 1.05, 2.75, (g, w, h) => { fl(g, '#7b4be0', 0, 0, w, h, 0); fl(g, '#ffd23f', 60, 50, 140, 140, 70); fl(g, '#e04f3f', 0, 210, w, 100, 0); }), B2 = bild(1.2, .9, .95, Y2 + 3.2, (g, w, h) => { fl(g, '#c9e6ea', 0, 0, w, h, 0); fl(g, '#6cb04e', 0, 120, w, 80, 0); fl(g, '#ffffff', 80, 90, 90, 50, 24); fl(g, '#2b2140', 160, 90, 30, 30, 8); });
const nacht = grp(box(.85, 1.0, .8, 0x8a5636, 0, .5, 0, .05), box(.7, .34, .06, 0xa86f43, 0, .68, .4, .03), box(.7, .34, .06, 0xa86f43, 0, .28, .4, .03)), wecker = grp(box(.62, .36, .3, 0x2b2140, 0, 0, 0, .06), at(plan(.52, .26, canvasTex(256, 128, g => { g.fillStyle = '#12081c'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff5f4a'; g.font = '104px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3:07', 128, 68); }), true), 0, 0, .16)); at(nacht, .55, 0, -1.4); at(wecker, .55, 1.2, -1.3); scene.add(nacht, wecker);
const tuer = grp(box(2.0, 3.5, .1, 0xf3ead0, 0, 1.75, 0, .03), box(1.66, 3.3, .14, 0x231a3a, 0, 1.65, 0, .01)); at(tuer, -1.25, Y2, -1.96); scene.add(tuer);
const blatt = grp(box(1.6, 3.24, .1, 0xc77f4a, .8, 1.63, 0, .03), box(1.1, 1.1, .05, 0xd9955f, .8, 2.4, .05, .03), box(1.1, 1.1, .05, 0xd9955f, .8, .95, .05, .03), box(.14, .14, .2, 0xf2b632, 1.42, 1.6, .1, .04)); at(blatt, -2.05, Y2, -1.86); scene.add(blatt);
const besen = c => { const g = grp(cyl(.055, .055, 2.0, 0xd9a066, 0, 0, 0, 10), box(.8, .2, .28, c, 0, 1.05, 0, .05)); for (let i = 0; i < 7; i++) g.add(box(.1, .34, .24, 0xffe39a, -.33 + i * .11, 1.3, 0, .02)); scene.add(g); return g; };
const W1 = besen(0xe04f3f), W2 = besen(0x2a4fa0);

// ---------- Dach ----------
const zaun = grp(); for (let i = 0; i < 5; i++) zaun.add(box(.2, 1.0, .1, 0xffffff, -.8 + i * .4, .5, 0, .03)); zaun.add(box(1.9, .14, .14, 0xf0ead8, 0, .3, 0, .02), box(1.9, .14, .14, 0xf0ead8, 0, .72, 0, .02)); at(zaun, .35, YD + .02, -1.3, 1.0); scene.add(zaun);
const kamin = grp(box(.9, 1.7, .8, 0xa5503c, 0, .85, 0, .03), box(1.06, .2, .96, 0xf6e6c8, 0, 1.72, 0, .03)); at(kamin, 2.55, YD, -1.5); scene.add(kamin);
const luke = grp(box(3.2, .24, .16, 0xf2b632, 0, .1, .78, .03), box(.16, .24, 1.6, 0xf2b632, -1.55, .1, 0, .03), box(.16, .24, 1.6, 0xf2b632, 1.55, .1, 0, .03), box(3.0, .06, 1.5, 0x231a3a, 0, .02, 0, 0)); at(luke, -.8, YD + .02, 1.1); scene.add(luke);
const deckel = grp(box(3.2, .14, 1.6, 0xc77f4a, 0, 0, .8, .03), box(2.7, .06, 1.2, 0xd9955f, 0, -.09, .8, .02)); at(deckel, -.8, YD + .28, .3); scene.add(deckel);

// ---------- Schafe ----------
function schaf(nr) {
  const g = grp(), w = M(0xffffff), dk = 0x3a3046, body = grp(box(.95, .82, 1.25, w, 0, .95, 0, .3)); g.add(body);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, z = -.6 + 1.2 * (i / 15); body.add(box(.44, .4, .42, w, Math.cos(a) * .38, .98 + Math.sin(a) * .34, z, .17)); }
  const legs = [[-.27, .4], [.27, .4], [-.27, -.4], [.27, -.4]].map(([x, z]) => { const p = grp(box(.2, .55, .2, dk, 0, -.26, 0, .05)); p.position.set(x, .58, z); g.add(p); return p; });
  const kopf = grp(box(.62, .66, .56, dk, 0, 0, .1, .12), box(.66, .3, .5, w, 0, .36, .02, .13), box(.3, .26, .3, w, .12, .5, .1, .1)); kopf.position.set(0, 1.4, .8); g.add(kopf);
  [-1, 1].forEach(s => kopf.add(at(box(.36, .16, .14, dk, 0, 0, 0, .05), s * .44, .1, 0, 0, 0, -s * .35)));
  const au = [-1, 1].map(s => { const e = grp(box(.2, .24, .05, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, .02)), p = box(.1, .14, .05, new THREE.MeshBasicMaterial({ color: 0x1b1230 }), 0, 0, .025, .02); e.add(p); e.p = p; e.position.set(s * .15, .07, .38); kopf.add(e); return e; });
  const lid = box(.56, .13, .06, 0x55486a, 0, .165, .41, .02); kopf.add(lid);
  const maul = box(.24, .06, .06, 0xc8506a, 0, -.2, .38, .02); kopf.add(maul);
  const t = canvasTex(256, 200, c => { fl(c, '#ffd23f', 0, 0, 256, 200, 0); c.fillStyle = '#1b1230'; c.font = '165px Lil'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nr, 128, 108); }); [-1, 1].forEach(s => g.add(at(plan(.72, .56, t), s * .64, .98, -.08, s * PI / 2)));
  scene.add(g); return { g, legs, kopf, au, lid, maul, body };
}
const SCH = ['44', '45', '46', '47', '48', '49'].map(schaf), CHEF = schaf('1'); CHEF.kopf.add(box(.8, .16, .8, 0xffc21f, 0, .48, .06, .05), box(.62, .34, .58, 0xffd23f, 0, .64, .02, .14), box(.14, .4, .62, 0xffe27a, 0, .66, .02, .05));
const klemm = grp(box(.62, .8, .05, 0x9a6233, 0, 0, 0, .03), at(plan(.52, .66, canvasTex(256, 325, g => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 256, 325); g.strokeStyle = '#1b1230'; g.lineWidth = 9; for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(50 + i * 34, 40 + r * 72); g.lineTo(50 + i * 34, 90 + r * 72); g.stroke(); } g.beginPath(); g.moveTo(34, 82 + r * 72); g.lineTo(172, 48 + r * 72); g.stroke(); } })), 0, -.03, .03), box(.26, .1, .08, 0xc9ccd8, 0, .4, .02, .02)); scene.add(klemm);
const sblick = (s, { lx = 0, ly = 0, open = 0, lid = .25, blink = 0 } = {}) => { s.au.forEach(e => { e.p.position.x = lx * .05; e.p.position.y = ly * .05; e.scale.y = blink ? .12 : 1; }); s.lid.position.y = .2 - lid * .13; s.maul.scale.y = 1 + open * 2.2; s.maul.position.y = -.2 - open * .05; };
const sreset = s => { s.g.visible = false; at(s.g, 0, 0, 0); s.g.scale.setScalar(1); s.legs.forEach(l => l.rotation.set(0, 0, 0)); s.kopf.rotation.set(0, 0, 0); s.body.scale.set(1, 1, 1); sblick(s); };
// Schaf laeuft von links nach rechts und springt bei u=.5 ueber den Zaun
const sprung = (s, u, z = -1.3) => { if (u < 0 || u > 1) return; const x = mix(-2.7, 3.2, u), k = clamp((u - .33) / .37), h = Math.sin(PI * k) * 1.45, luft = k > 0 && k < 1; s.g.visible = true; at(s.g, x, YD + h + (luft ? 0 : .1 * Math.abs(Math.sin(u * 40))), z, PI / 2); s.g.rotation.order = 'YXZ'; s.g.rotation.x = luft ? -.55 * Math.cos(PI * k) : 0; s.legs.forEach((l, i) => l.rotation.x = luft ? (i < 2 ? -1.1 : 1.1) * Math.sin(PI * k) : .7 * Math.sin(u * 45 + (i % 3 ? 0 : PI))); sblick(s, { lid: .1, lx: .2 }); };

// ---------- Elefanten ----------
function elefant() {
  const gr = M(0x8f9bb8), hl = M(0xa9b4cc), g = grp(box(2.3, 1.75, 1.7, gr, 0, 1.45, 0, .3)); [[-.7, .45], [.7, .45], [-.7, -.45], [.7, -.45]].forEach(([x, z]) => g.add(box(.68, .95, .68, gr, x, .45, z, .12), box(.6, .14, .1, 0xf3ead0, x, .1, z + .33, .04)));
  const k = grp(box(1.5, 1.35, 1.15, hl, 0, 0, 0, .24)); k.position.set(0, 2.45, .95); g.add(k);
  const oh = [-1, 1].map(s => { const p = grp(box(1.0, 1.3, .16, gr, s * .5, 0, 0, .12), box(.7, .95, .08, 0xe59ab0, s * .5, -.02, .07, .08)); p.position.set(s * .7, .1, -.1); k.add(p); return p; });
  const au = [-1, 1].map(s => { const e = grp(box(.3, .36, .06, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, .04)), p = box(.15, .2, .06, new THREE.MeshBasicMaterial({ color: 0x1b1230 }), 0, 0, .03, .03); e.add(p); e.p = p; e.position.set(s * .4, .22, .59); k.add(e); return e; });
  [-1, 1].forEach(s => k.add(at(box(.17, .5, .17, 0xfff8e6, 0, 0, 0, .06), s * .44, -.62, .55, 0, -.4)));
  const r = []; let o = k; for (let i = 0; i < 5; i++) { const p = grp(box(.46 - i * .045, .42, .42 - i * .04, hl, 0, -.18, 0, .1)); p.position.set(0, i ? -.34 : -.12, i ? 0 : .66); o.add(p); r.push(p); o = p; }
  scene.add(g); return { g, k, oh, au, r };
}
const EL = elefant(), EZ = elefant();
const eblick = (e, t, { lx = 0, ly = 0, blink = 0, heb = 0, fl = .12 } = {}) => { e.au.forEach(a => { a.p.position.x = lx * .07; a.p.position.y = ly * .08; a.scale.y = blink ? .1 : 1; }); e.oh.forEach((o, i) => o.rotation.y = (i ? 1 : -1) * (.25 + fl * Math.sin(t * 9))); e.r.forEach((p, i) => p.rotation.x = mix(.05, i ? -.5 : -1.1, heb) + .05 * Math.sin(t * 3 + i)); };

// ---------- Truemmer ----------
const kM = M(0xfff3dc), krume = [...Array(46)].map((_, i) => { const b = box(.07 + .09 * rnd(i), .05 + .06 * rnd(i + 2), .08, kM, 0, 0, 0, .015); b.castShadow = false; scene.add(b); return b; });
const trumm = [...Array(26)].map((_, i) => { const b = box(.25 + .5 * rnd(i), .2 + .16 * rnd(i + 3), .25 + .45 * rnd(i + 6), i % 3 ? 0xf6e6c8 : 0x8f8aa0, 0, 0, 0, .03); scene.add(b); return b; });

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true);
O.root.traverse(m => { if (m.isMesh && !m.material.map) { const h = m.material.color.getHex(); if (h === 0x7b4be0) m.material.color.set(0x86b6e6); if (h === 0x5a32b4) m.material.color.set(0x5d8fc6); if (h === 0x2b3558) m.material.color.set(0x86b6e6); if (h === 0xff7a2f) m.material.color.set(0x8a4a3a); } });
O.neck.add(box(1.36, .26, 1.24, 0xffffff, 0, 1.22, -.02, .1), box(1.16, .4, 1.04, 0xd8434e, .02, 1.5, -.02, .12), box(.84, .36, .74, 0xffffff, .14, 1.78, -.02, .12), box(.56, .34, .5, 0xd8434e, .4, 1.98, -.02, .12), box(.5, .26, .3, 0xd8434e, .74, 1.88, 0, .1), box(.34, .34, .34, 0xffffff, 1.0, 1.68, 0, .15));
K.neck.add(box(1.32, .13, 1.2, 0x2b2140, 0, 1.16, -.02, .04), box(.5, .32, .1, 0xff5fa2, -.29, 1.2, .6, .1), box(.5, .32, .1, 0xff5fa2, .29, 1.2, .6, .1));
const kissen = grp(box(1.7, .4, 1.0, 0xffffff, 0, 1.5, .05, .17), box(.36, 1.05, .95, 0xffffff, -.84, .92, .05, .16), box(.36, 1.05, .95, 0xffffff, .84, .92, .05, .16)); K.neck.add(kissen); scene.add(K.root, O.root);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xb08a80, 1.4), sun = new THREE.DirectionalLight(0xffe2b8, 1.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target); scene.background = new THREE.Color(0x141c4c);
{ const c = sun.shadow.camera; c.left = c.bottom = -7.5; c.right = c.top = 7.5; c.near = .5; c.far = 50; c.updateProjectionMatrix(); }
const licht = (n, y) => { hemi.color.set(0xfff4e6).lerp(new THREE.Color(0xaebcff), n); hemi.groundColor.set(0xc09070).lerp(new THREE.Color(0x4a4a8a), n); hemi.intensity = mix(1.6, 1.5, n); sun.color.set(0xffe2b8).lerp(new THREE.Color(0xdfe6ff), n); sun.intensity = mix(2.0, 1.75, n); sun.position.set(-4.5, y + 2.6, 14); sun.target.position.set(0, y, 0); };

const S = TL.S, cap = x => TL.caps.find(c => c.text === x), E47 = cap('47!').t1 - .16, E48 = cap('48!').t1 - .16, EEBEN = cap('EBEN.').t1 - .1, E1E = cap('EIN ELEFANT.').t1 + .02;
const BUMM = [[.0, 1], [.7, 1], [1.4, 1], [2.1, 1], [E47, 1.1], [E48, 1.1], [S[3] - .3, 1.3], [EEBEN, 1.2], [E1E, 2.4]];
const nach = t => { let l = null; for (const b of BUMM) if (t >= b[0] - 1e-3) l = b; return l; };
const wackel = t => BUMM.reduce((s, [b, k]) => { const x = t - b; return s + (x > 0 && x < 2 ? k * Math.sin(x * 11) * Math.exp(-x * 2.2) : 0); }, 0);
const huepf = t => { const b = nach(t); if (!b) return 0; const x = (t - b[0]) / .34; return x < 1 ? b[1] * Math.sin(PI * x) : 0; };
const kruemel = (t, boden, cx = 0) => { const b = nach(t); if (!b) return; const x = t - b[0]; krume.forEach((c, i) => { const y = boden + 3.95 - 5.5 * x * x * (.55 + .7 * rnd(i + b[0] * 7)) - .3 * x; if (y < boden + .05 || x > 1.2) return; c.visible = true; c.position.set(cx + (rnd(i + 1 + b[0]) - .5) * 4.4, y, -1.2 + 2.6 * rnd(i + 4)); c.rotation.set(x * 9 * rnd(i), x * 7, 0); }); };
const imBett = (c, x, y) => { at(c.root, x, y + .78, -.55); c.body.position.y = -.42; c.legs.forEach(l => l.visible = false); };
const stab = (w, c, i, dx, dy) => { const h = welt(c.arms[i], 0, -.55, .15); at(w, h.x + dx, h.y + dy, h.z + .12); };
const lose = [...krume, ...trumm, W1, W2, zaun, luke, deckel, klemm, EL.g, EZ.g, F1, F2, blatt, tuer, kissen];

function pose(t, T) {
  let sh = 0; while (sh < S.length - 2 && t >= S[sh + 1] - 1e-4) sh++;
  const a0 = S[sh], d = S[sh + 1] - a0, s = t - a0, p = clamp(s / d), mk = mund('k', T), mo = mund('o', T), ms = mund('s', T), w = wackel(t);
  lose.forEach(o => o.visible = false); dust.visible = false; [K, O].forEach(c => { reset(c); c.legs.forEach(l => l.visible = true); }); [...SCH, CHEF].forEach(sreset); platte.forEach((q, i) => { q.visible = true; at(q, (H0 + H1) / 2, [Y2, YD][i] - .15, 0); });
  tuer.visible = blatt.visible = kamin.visible = true; at(blatt, -2.05, Y2, -1.86); at(BK, -1.15, 0, 0); at(BO, 1.15, Y2, 0); BK.decke.position.set(0, 1.05, .82); BO.decke.position.set(0, 1.05, .82); BK.decke.visible = BO.decke.visible = true; at(mond, 1.6, 13.2, -8); at(luke, -.8, YD + .02, 1.1); at(deckel, -.8, YD + .16, .3, 0, -PI + .02);
  L1.rotation.set(.12 * w, 0, .34 * w); L2.rotation.set(.1 * w, 0, .3 * w); B1.rotation.z = .1 + .12 * w; B2.rotation.z = -.06 + .1 * w; L1.visible = L2.visible = true; nacht.visible = wecker.visible = true;
  O.root.visible = false; let fk = { smile: -.5, open: mk, brow: .6, blink: blinkAt(t, S.map(x => x + .9)) }, fo = { smile: -.2, open: mo, lid: .35, brow: .15, blink: blinkAt(t, S.map(x => x + 1.2)) };
  licht(0, 2);

  if (sh === 0) { // Bett bebt
    F2.visible = true; const h = huepf(t); imBett(K, -1.15, 0); K.root.position.y += .34 * h; BK.position.y = .1 * h; BK.rotation.z = .035 * w; BK.decke.position.y += .16 * h; K.body.rotation.z = -.1 * w; K.arms[0].rotation.set(-1.35, 0, .35 - .3 * h); K.arms[1].rotation.set(-1.35, 0, -.35 + .3 * h); K.neck.rotation.set(-.18, .12, .12 * w); wecker.position.y = 1.2 + .22 * h; wecker.rotation.z = .2 * w;
    kruemel(t, 0, -.5); fk = { ...fk, open: Math.max(mk, .3), wide: 1, brow: -.9, browY: 1, ly: -.7, lx: .3, sweat: .3 + .5 * p, blink: 0 }; look(-.75, 2.5, mix(7.9, 7.0, p), -.55, 1.95, -.4, 46); BUMM.slice(0, 4).forEach(b => shake(t, b[0], .16, .35));
  } else if (sh === 1) { // Kissen auf den Ohren, zaehlen
    F2.visible = kissen.visible = true; const h = huepf(t); imBett(K, -1.15, 0); K.root.position.y += .22 * h; BK.position.y = .06 * h; K.arms[0].rotation.set(-.35, 0, -2.75); K.arms[1].rotation.set(-.35, 0, 2.75); K.neck.rotation.set(.05, .06, .1 * w); kruemel(t, 0, -1.1); const zu = t - nach(t)[0] < .3;
    fk = { ...fk, open: mk, wide: 0, lid: zu ? 0 : .32, brow: 1, browY: -.3, smile: -1, ly: zu ? -.9 : 0, lx: .1, blink: 0 }; look(-.95, 2.5, mix(5.5, 5.0, p), -1.12, 2.05, -.4, 46); shake(t, E47, .16, .35); shake(t, E48, .18, .35);
  } else if (sh === 2) { // Besen gegen die Decke
    F2.visible = W1.visible = true; const st = Math.max(0, Math.sin(s * 15)) * (s < d - .4 ? 1 : 0), h = huepf(t); at(K.root, -1.15, .86 + .1 * h, -.2, .15); K.arms[1].rotation.set(-2.5 - .25 * st, 0, .35); K.arms[0].rotation.set(-2.0 - .2 * st, 0, .5); K.body.position.y = .1 * st; K.body.rotation.z = .05 * Math.sin(s * 15); K.neck.rotation.set(-.3, .1, 0); stab(W1, K, 1, .12, 0); W1.position.y = 2.33 + .2 * st; BK.decke.position.set(.1, .95, 1.0); BK.decke.rotation.z = 0;
    kruemel(t, 0, -.6); const u = t > S[3] - .3; fk = { ...fk, open: u ? .2 : Math.max(mk, .2), brow: 1, ly: -.9, lx: .2, wide: u ? 1 : .3, blink: 0 }; look(-.5, 1.9, mix(8.3, 7.9, p), -.65, 2.35, -.3, 46); if (s < d - .4) cam.position.y += .03 * st; shake(t, S[3] - .3, .22, .3);
  } else if (sh === 3) { // Tuer fliegt auf
    F1.visible = true; licht(0, 6); const o = seg(s, .0, .2, E.out), g = seg(s, .08, .5, E.out); blatt.rotation.y = -1.9 * o + .25 * Math.sin(s * 22) * Math.exp(-s * 6) * o; W1.visible = true; at(K.root, -1.2, Y2, mix(-2.6, .1, g), .1); if (g < 1) walk(K, t * 20, 1); K.arms[1].rotation.set(-2.75, 0, .3); K.arms[0].rotation.set(-1.5 - .1 * Math.sin(t * 20), 0, .1); K.neck.rotation.set(0, .12, .04 * Math.sin(t * 18)); K.body.rotation.x = .14 * (1 - seg(s, .5, .8)); stab(W1, K, 1, .05, .15); W1.rotation.set(.15, 0, -.5);
    fk = { ...fk, open: Math.max(mk, s < .5 ? .7 : 0), brow: 1, wide: .3, lx: .7, blink: 0 }; look(-1.0, Y2 + 2.3, mix(7.6, 6.6, seg(s, 0, .5)), -1.05, Y2 + 1.85, 0, 46); shake(t, a0 + .15, .3, .4); puff(s - .12, -1.2, Y2 + .1, -1.2, 1.2, .6, 0xe8dcc8);
  } else if (sh === 4) { // Der Alte klopft selbst
    F1.visible = O.root.visible = W2.visible = true; licht(0, 6); const kl = s < .7 ? Math.max(0, Math.sin(s * 15)) : 0, ru = seg(s, .55, .8); at(O.root, 1.15, Y2 + .86, -.2, mix(.3, -.12, ru)); O.arms[1].rotation.set(-2.5 - .2 * kl, 0, .35); O.arms[0].rotation.set(mix(-2.0, -.3, ru), 0, mix(.5, -.25, ru)); O.neck.rotation.set(mix(-.3, 0, ru), mix(0, -.25, ru), .04); O.body.position.y = .08 * kl; stab(W2, O, 1, .1, 0); W2.position.y = Y2 + mix(2.33, 2.0, ru) + .2 * kl; BO.decke.position.set(-.1, .95, 1.0);
    const zeig = seg(s, d - 1.25, d - 1.0); O.arms[0].rotation.x = mix(O.arms[0].rotation.x, -2.9, zeig); O.neck.rotation.x -= .22 * zeig; fo = { ...fo, lid: .38, lx: ru ? -.6 : 0, ly: zeig ? -.9 : (ru ? .1 : -.8), brow: .5, browY: .1 }; look(.9, Y2 + 2.0, mix(7.7, 7.2, p), .95, Y2 + 2.4, -.3, 46);
  } else if (sh === 5) { // Ueber dir wohnt doch keiner
    F1.visible = O.root.visible = W2.visible = true; licht(0, 6); const h = huepf(t), n = t > EEBEN; at(K.root, -.8, Y2 + .05 * h, .7, .45); at(O.root, 1.1, Y2 + .86 + .06 * h, -.1, -.35); K.arms[1].rotation.set(-1.0, 0, .3); K.arms[0].rotation.set(-.5, 0, -.35); stab(W1, K, 0, -.1, .25); W1.rotation.z = .12; breathe(K, t); breathe(O, t); O.arms[1].rotation.set(-.9, 0, .2); stab(W2, O, 1, .05, .2); BO.decke.position.set(.1, .95, 1.0);
    const hoch = seg(t, EEBEN + .05, EEBEN + .25, E.out); K.neck.rotation.set(-.5 * hoch, mix(.35, 0, hoch), 0); O.neck.rotation.set(-.45 * hoch, mix(-.3, 0, hoch), 0); kruemel(t, Y2, .1); fk = { ...fk, open: n ? .35 : mk, brow: n ? -.8 : .4, wide: n ? 1 : .2, browY: n ? 1 : .2, lx: n ? .2 : .7, ly: n ? -.9 : -.4, blink: 0 }; fo = { ...fo, lid: n ? .1 : .42, lx: n ? 0 : -.7, ly: n ? -.9 : .4, browY: n ? .7 : 0, blink: 0 }; look(.1, Y2 + 2.3, mix(8.9, 8.4, p), .15, Y2 + 2.1, 0, 46); shake(t, EEBEN, .24, .4);
  } else if (sh >= 6 && sh <= 11) dach(sh, s, d, p, t, a0, mk, mo, ms, f => fk = { ...fk, ...f }, f => fo = { ...fo, ...f });
  else if (sh === 12) { // Ruhe im ganzen Haus
    licht(.35, 5); O.root.visible = zaun.visible = true; at(zaun, 1.2, YD + .02, -1.3, .8); imBett(K, -1.15, 0); imBett(O, 1.15, Y2); breathe(O, t); O.neck.rotation.set(.22, -.1, .12 + .03 * Math.sin(t * 2)); K.arms.forEach((a, i) => a.rotation.set(-.9, 0, (i ? -1 : 1) * .55)); K.neck.rotation.set(0, .1, 0); at(blatt, -2.05, Y2, -1.86);
    SCH.slice(0, 4).forEach((q, i) => { q.g.visible = true; at(q.g, [-2.35, -.95, .35, 2.1][i], YD - .42, [.6, -.3, .8, .7][i], [.5, -.3, .2, -.5][i]); q.legs.forEach(l => l.rotation.x = 1.5); q.kopf.rotation.set(.35, 0, .12 * Math.sin(t * 2 + i)); q.body.scale.y = 1 + .03 * Math.sin(t * 3 + i); sblick(q, { blink: 1, lid: 0 }); });
    fk = { ...fk, brow: .7, lid: .3, smile: -.7, lx: .3 }; fo = { ...fo, blink: 1, lid: 0, open: .15 + .12 * Math.sin(t * 3) }; const z = seg(s, d * .32, d, E.io); look(mix(0, -.7, z), mix(6.2, 2.6, z), mix(16.8, 8.2, z), mix(0, -.85, z), mix(5.2, 1.75, z), 0, 46); at(mond, 1.9, 13.6, -8);
  } else if (sh === 13) { // Ein Elefant, zwei Elefanten
    F2.visible = true; const b = t > E1E, h = huepf(t), zw = cap('UND ZWEI ELEFANTEN.').t0; imBett(K, -1.15, 0); K.root.position.y += .16 * h; BK.position.y = .05 * h; K.arms[0].rotation.set(-1.0, 0, .6); K.arms[1].rotation.set(-1.0, 0, -.6); K.neck.rotation.set(-.04, .06, .06 * Math.sin(t * 2.5) + .05 * w); kruemel(t, 0, -1); const auf = b && t < zw - .12;
    fk = { ...fk, open: mk, smile: auf ? -.3 : 1, smirk: auf ? 0 : 1, brow: auf ? -.7 : .15, browY: auf ? 1 : .3, wide: auf ? .8 : 0, ly: auf ? -.8 : 0, blink: auf ? 0 : t < E1E ? 1 : 0, lid: auf ? 0 : .3 }; look(-.9, 2.5, mix(6.1, 5.3, p), -1.05, 2.02, -.4, 46); shake(t, E1E, .34, .55);
  } else if (sh === 14) einsturz(s, d, p, t, a0, f => fk = { ...fk, ...f }, f => fo = { ...fo, ...f });
  else { // Alle in einem Zimmer
    licht(.1, 2); O.root.visible = EL.g.visible = true; platte.forEach(q => q.visible = false); L1.visible = L2.visible = false; nacht.visible = wecker.visible = false; at(BK, -1.42, 0, 0, 0, 0, .03); at(BO, 1.42, -.12, 0, 0, 0, -.05); imBett(K, -1.42, .03); imBett(O, 1.42, -.1); at(EL.g, 0, 1.12, -1.4); truemmer(1, 1);
    const f = seg(s, d - .95, d - .7, E.out), sch = seg(s, d - .75, d, E.in); eblick(EL, t, { ly: mix(0, .95, f), lx: f ? 0 : .8 * Math.sign(Math.sin(t * 2.2)), blink: blinkAt(t, [a0 + .6]) }); EL.k.rotation.x = -.22 * f; K.neck.rotation.set(-.4 * f, .15 * (1 - f), 0); O.neck.rotation.set(-.35 * f, -.1, .03); K.arms.forEach((a, i) => a.rotation.set(-1.1, 0, (i ? -1 : 1) * .45)); O.arms.forEach((a, i) => a.rotation.set(-.8, 0, (i ? -1 : 1) * .35)); breathe(K, t);
    fk = { open: f ? .35 : 0, smile: f ? -.4 : 1, smirk: f ? 0 : 1, brow: -.6, browY: mix(.4, 1, f), wide: f, ly: -.9 * f, lx: f ? .2 : .7, sweat: .4 * f }; fo = { ...fo, lid: mix(.45, .12, f), ly: -.9 * f, lx: 0, brow: .1, browY: .8 * f }; puff(s + .25, 0, .6, .8, 2.2, 1.0, 0xefe4d0);
    hemi.intensity *= 1 - .55 * sch; sun.intensity *= 1 - .7 * sch; EZ.g.visible = s > d - .22; at(EZ.g, 0, mix(6.0, 3.6, seg(s, d - .22, d + .06, E.lin)), .9); eblick(EZ, t, { ly: -.9 }); look(0, 3.0, mix(9.8, 9.3, p), 0, 2.4, -.3, 46); EL.oh.forEach((o, i) => o.rotation.y = (i ? 1 : -1) * (.55 + .1 * Math.sin(t * 5)));
  }
  K.face(fk); if (O.root.visible) O.face(fo);
}
function truemmer(k, i0) { trumm.forEach((b, i) => { b.visible = true; const l = i % 2, x = l ? -.1 + (rnd(i) - .5) * 1.0 : (rnd(i + 3) - .5) * 5.6; b.position.set(x, .14 + (l ? .24 * rnd(i + 8) : 0), 1.0 + rnd(i + 5) * 1.1); b.rotation.set(rnd(i) * .5, rnd(i) * 6, rnd(i + 1) * .5); }); }
function einsturz(s, d, p, t, a0, FK, FO) {
  licht(.2, 6); O.root.visible = EL.g.visible = zaun.visible = true; at(zaun, 1.9, YD + .02, -1.6, .3); const c0 = 1.0, fk2 = seg(s, c0, c0 + .32, E.in); at(BK, mix(-1.15, -1.42, fk2), 0, 0, 0, 0, .03 * fk2); imBett(K, BK.position.x, .03 * fk2); at(mond, 1.9, 13.6, -8);
  const c1 = .5, f1 = seg(s, c1, c1 + .3, E.in), c2 = c1 + .5, f2 = seg(s, c2, c2 + .32, E.in), sag = seg(s, 0, c1); let ey = mix(YD - .18 * sag, Y2 + .75, f1); if (s > c2) ey = mix(Y2 + .75, 1.12, f2); at(EL.g, mix(.55, 0, f2), ey, -.55 - .85 * f2, 0, 0, .05 * Math.sin(s * 40) * (s < c1 ? sag : 0)); eblick(EL, t, { ly: s < c1 ? -.9 : 0, fl: s > c1 && s < c2 + .4 ? .7 : .12, heb: s > c1 && s < c2 + .35 ? .9 : 0 }); if (s > c1) EL.oh.forEach((o, i) => o.rotation.z = (i ? 1 : -1) * .5 * (1 - seg(s, c2 + .3, c2 + .6)));
  SCH.slice(0, 3).forEach((q, i) => { q.g.visible = true; const j = Math.abs(Math.sin(s * 9 + i)) * .5; at(q.g, [-2.5, -1.6, 2.75][i], YD + j * (s < 1.4 ? 1 : 0), [.4, -1.2, .9][i], i < 2 ? .9 : -.9); sblick(q, { lx: i < 2 ? .9 : -.9, lid: 0, open: .8 }); });
  platte[1].visible = s < c1; platte[1].position.y -= .18 * sag; platte[0].visible = s < c2; if (s > c1 + .3) platte[0].position.y -= .12 * seg(s, c1 + .3, c2);
  BO.position.set(mix(1.15, 1.42, f2), mix(Y2, -.12, f2) + (s > c1 + .3 && s < c2 ? .1 * Math.sin(s * 50) : 0), 0); BO.rotation.z = -.05 * f2; imBett(O, BO.position.x, BO.position.y + .02); const flug = s > c1 + .3 && s < c2 + .32; O.root.position.y += flug ? .35 : 0; O.arms.forEach((a, i) => a.rotation.set(-.4, 0, (i ? 1 : -1) * (flug ? 2.4 : .3)));
  if (s > c2) { L1.visible = false; nacht.visible = wecker.visible = false; } if (s > c1 + .2) L2.visible = false;
  const wurf = (b, i, k, y0, y1) => { b.visible = true; const x = .6 + (rnd(i) - .5) * 3.4 * (1 + .3 * k); b.position.set(x, mix(y0, y1 + .15, E.in(k)), -.9 + 2.9 * rnd(i + 5)); b.rotation.set(k * 6 * rnd(i), k * 4, k * 5 * rnd(i + 2)); }; trumm.forEach((b, i) => { if (i < 13) { if (s > c1) wurf(b, i, clamp((s - c1) / .42), YD, Y2); if (s > c2) wurf(b, i, clamp((s - c2) / .42), Y2, 0); } else if (s > c2) wurf(b, i, clamp((s - c2) / .42), Y2, 0); });
  K.neck.rotation.set(-.3, .25, 0); K.arms.forEach((a, i) => a.rotation.set(-.6, 0, (i ? 1 : -1) * (s > c1 ? 2.2 : .3))); if (s > c2 + .3) K.root.position.y += .3 * Math.sin(PI * seg(s, c2 + .3, c2 + .6, E.lin));
  FK({ open: s > c1 ? .8 : 0, wide: s > c1 ? 1 : .3, brow: -.9, browY: 1, ly: s < c2 ? -.9 : 0, lx: .7, blink: 0 }); FO({ open: s > c1 ? .9 : .1, lid: 0, wide: s > c1 ? 1 : 0, blink: s < c1 - .15 ? 1 : 0, brow: -.8, browY: 1, ly: -.6 }); puff(s - (s < c2 + .3 ? c1 + .02 : c2 + .32), .5, s < c2 + .3 ? YD - .2 : .3, .6, 2.6, .6, 0xefe4d0);
  const z = seg(s, c2 - .1, d, E.io); look(0, mix(6.9, 3.2, z), mix(16.2, 10.6, z), 0, mix(6.4, 2.3, z), 0, 46); shake(t, a0 + c1, .3, .35); shake(t, a0 + c1 + .3, .4, .3); shake(t, a0 + c2 + .32, .7, .6);
}
function dach(sh, s, d, p, t, a0, mk, mo, ms, FK, FO) {
  licht(.75, 10); luke.visible = deckel.visible = zaun.visible = O.root.visible = true; F2.visible = true; const KY = YD - 1.2;
  at(K.root, -1.5, KY, 1.0); at(O.root, .0, KY - .05, 1.0); const herde = (z0 = -1.3) => { const per = .62; for (let i = 0; i < 6; i++) { const u = ((t * .52 + i / 6) % 1 + 1) % 1; sprung(SCH[i], u, z0); } };
  if (sh === 6) { // Koepfe aus der Luke
    const h = seg(s, .0, .3, E.back); at(deckel, -.8, YD + .2, .3, 0, mix(0, -1.75, seg(s, 0, .28))); K.root.position.y = mix(KY - 1.5, KY, h); O.root.position.y = mix(KY - 1.6, KY - .05, seg(s, .08, .38, E.back)); const u = seg(s, .5, .75); const v = Math.sin((s - .5) * 9); zaun.visible = false; K.neck.rotation.set(-.1, .1 * v * u, 0); O.neck.rotation.set(-.08, .1 * v * u, 0);
    FK({ open: u * .5, wide: u, brow: mix(.8, -.9, u), browY: u, lx: u ? .7 * v : 0, ly: u ? -.5 : 0, blink: 0, smile: -.5 }); FO({ open: u * .25, lid: mix(.35, 0, u), wide: u * .6, browY: u, lx: u ? .7 * v : 0, ly: u ? -.5 : 0, blink: 0 }); look(-.75, YD + 1.7, mix(7.6, 7.1, p), -.75, YD + .75, .6, 46); at(mond, 1.8, 14.2, -8); shake(t, a0 + .25, .08, .2);
  } else if (sh === 7) { // Schafe springen vor dem Mond
    K.root.visible = O.root.visible = luke.visible = deckel.visible = false; kamin.visible = false; at(zaun, .27, YD + .02, -1.3, .75); herde(); look(.1, YD + 1.5, mix(6.6, 6.0, p), .2, YD + 1.35, -1.3, 48); at(mond, .8, 13.1, -8); mond.scale.setScalar(1.35);
  } else if (sh === 8) { // Das Oberschaf
    luke.visible = false; K.root.visible = O.root.visible = false; herde(-1.5); CHEF.g.visible = klemm.visible = true; at(CHEF.g, 1.1, YD, .9, -.35); CHEF.g.position.y += .03 * Math.abs(Math.sin(t * 6)); CHEF.kopf.rotation.set(.04 * Math.sin(t * 7), -.1, .06 * Math.sin(t * 4)); sblick(CHEF, { open: ms, lid: .55, lx: -.4, blink: blinkAt(t, [a0 + 1.1, a0 + 2.3]) }); at(klemm, .32, YD + .72, 1.75, .1, -.15, .12); look(.7, YD + 1.7, mix(5.9, 5.4, p), .75, YD + 1.0, .6, 46); at(mond, -.9, 12.4, -8);
  } else if (sh === 9) { // Wer zaehlt denn hier Schafe?
    herde(-1.5); CHEF.g.visible = true; at(CHEF.g, 1.95, YD, .5, -.75); sblick(CHEF, { lid: .5, lx: -.7 }); const r = seg(s, d - .7, d - .35); O.neck.rotation.set(-.05, mix(.5, -.75, r), .03); K.neck.rotation.set(0, mix(.45, .1, r), 0); FO({ lid: mix(.2, .42, r), brow: mix(.1, .7, r), lx: mix(.7, -.9, r), browY: .2 }); FK({ smile: mix(0, .8, r), open: 0, wide: .3, brow: -.2, browY: .5, lx: mix(.8, 0, r) }); look(-.2, YD + 2.0, mix(10.2, 9.8, p), -.2, YD + .85, .6, 46); at(mond, -.6, 13.4, -8);
  } else if (sh === 10) { // Ich!
    herde(-1.5); K.root.position.y = KY + .42 * seg(s, 0, .16, E.back); K.arms[0].rotation.set(-.4, 0, mix(-.4, -2.7, seg(s, .02, .2, E.back))); K.neck.rotation.set(-.05, .08, .05 * Math.sin(t * 13)); O.neck.rotation.set(0, -.8, .05); FK({ brow: s < .5 ? .1 : .9, smile: s < .5 ? 1 : -.7, wide: .2, browY: .4, lx: .1 }); FO({ lid: .45, brow: .4, lx: -.9, smile: -.7 }); look(-1.2, YD + 1.7, mix(7.5, 7.0, p), -1.25, YD + .8, .9, 46); at(mond, 1.6, 13.0, -8); shake(t, a0 + .15, .07, .2);
  } else { // Alle starren ihn an
    CHEF.g.visible = true; const b = blinkAt(t, [a0 + .45]); at(CHEF.g, 1.75, YD, .55, -.55); at(O.root, -.0, KY + .1, 1.0, -.25); K.root.visible = false; luke.visible = true; SCH.slice(0, 3).forEach((q, i) => { q.g.visible = true; at(q.g, [-1.0, .85, 2.7][i], YD + [.0, .75, 0][i], [-.9, -1.3, -1.2][i], [-.1, -.3, -.4][i]); q.g.scale.setScalar(1.12); sblick(q, { lid: .5, lx: -.8, ly: 0, blink: b }); }); zaun.visible = false; kamin.visible = true; sblick(CHEF, { lid: .6, lx: -.8, blink: b }); O.neck.rotation.set(.02, -.3, 0); FO({ open: 0, lid: .5, lx: -.85, brow: .5, smile: -.8, blink: b }); look(.6, YD + 1.9, mix(8.5, 8.0, p), .75, YD + 1.0, .3, 46); at(mond, -.9, 13.4, -8);
  }
}
start((t, T) => { mond.scale.setScalar(1); pose(t, T); });
