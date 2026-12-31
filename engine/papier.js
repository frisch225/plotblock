// Dritter Look: Papier-Optik. Flache Scherenschnitt-Figuren mit echten Schatten zwischen den Lagen (Papiertheater).
// Alles liegt in Ebenen: groesseres z = weiter vorn. Teile haben weisse Schnittkanten und Papierfasern.
import * as KIT from '/engine/kit.js';
const { THREE, scene, canvasTex, clamp, rnd } = KIT;
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const at = (o, x, y, z = 0, rz = 0, s = null) => { o.position.set(x, y, z); o.rotation.set(0, 0, rz); if (s !== null) o.scale.setScalar(s); return o; };

// ---------- Papier ----------
const faser = canvasTex(1024, 1024, (g, w, h) => {
  const d = g.createImageData(w, h); let s = 77; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = 236 + ((s >> 14) % 20); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 900; i++) { const x = w * rnd(i), y = h * rnd(i + 5000), a = 6.28 * rnd(i + 9000), l = 10 + 34 * rnd(i + 300); g.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,110,100,.13)'; g.lineWidth = 1 + rnd(i + 70); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l * .5 + 6, y + sin(a) * l * .5, x + cos(a) * l, y + sin(a) * l); g.stroke(); }
});
faser.wrapS = faser.wrapT = THREE.RepeatWrapping; faser.repeat.set(.42, .42);
const mats = {}, papier = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c, map: faser })), kante = c => { const k = 'k' + c; return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(0xffffff), .6) })); };
// Form -> Papierteil. dick = Pappstaerke
const teil = (form, c, x = 0, y = 0, z = 0, dick = .03) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(form, { depth: dick, bevelEnabled: false, curveSegments: 20 }), [papier(c), kante(c)]); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const poly = p => new THREE.Shape(p.map(q => new THREE.Vector2(...q)));
let nr = 0;
// von Hand geschnittenes Rechteck (Mitte im Ursprung), o = obere Breite relativ
const rechteck = (w, h, o = 1, j = .02) => { nr++; const r = i => (rnd(nr * 7.3 + i) - .5) * 2 * j; return poly([[-w / 2 + r(1), -h / 2 + r(2)], [r(3), -h / 2 + r(4) * .6], [w / 2 + r(5), -h / 2 + r(6)], [w / 2 * (1 + o) / 2 + r(7) * .6, r(8)], [w / 2 * o + r(9), h / 2 + r(10)], [r(11), h / 2 + r(12) * .6], [-w / 2 * o + r(13), h / 2 + r(14)], [-w / 2 * (1 + o) / 2 + r(15) * .6, r(16)]]); };
const kreis = (rx, ry = rx, n = 26, j = .012) => { nr++; return poly([...Array(n)].map((_, i) => { const a = i / n * 2 * PI, q = 1 + (rnd(nr * 3.1 + i) - .5) * 2 * j; return [cos(a) * rx * q, sin(a) * ry * q]; })); };
// Wolke/Busch: Boegen rundherum, unten flach
const wolke = (w, h, n = 7, flach = .55) => { nr++; const p = []; for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) { const a = (i + k / 7) / n * 2 * PI, b = .82 + .3 * Math.sqrt(Math.max(0, sin(PI * k / 7))) * (.7 + .5 * rnd(nr * 5 + i)); let y = sin(a) * h / 2 * b; if (y < -h / 2 * flach) y = -h / 2 * flach; p.push([cos(a) * w / 2 * b, y]); } return poly(p); };
// Streifen mit gerissener Oberkante
const riss = (w, h, amp = .12, wel = .3, f = .8) => { nr++; const p = [[-w / 2, -h], [w / 2, -h]], n = Math.round(w * 7); for (let i = n; i >= 0; i--) { const x = -w / 2 + w * i / n; p.push([x, wel * sin(x * f + nr) + wel * .5 * sin(x * f * 2.3 + nr * 2) + amp * (rnd(nr * 11 + i) - .5)]); } return poly(p); };
// Ring mit gerissenen Kanten (Innenradius a, Aussenradius b)
const ringform = (a, b, amp = .12, zack = 9) => { nr++; const n = 150, q = nr, rad = (r, i, s) => r * (1 + .05 * sin(i / n * 2 * PI * zack + q)) + amp * (rnd(q * 13 + i + s) - .5), P = (r, s) => [...Array(n)].map((_, i) => { const t = i / n * 2 * PI, u = rad(r, i, s); return new THREE.Vector2(cos(t) * u, sin(t) * u); }); const f = new THREE.Shape(P(b, 500)); f.holes.push(new THREE.Path(P(a, 0).reverse())); return f; };
const rahmenform = (w, h, d) => { const f = rechteck(w, h, 1, .015); f.holes.push(new THREE.Path([[-w / 2 + d, -h / 2 + d], [-w / 2 + d, h / 2 - d], [w / 2 - d, h / 2 - d], [w / 2 - d, -h / 2 + d]].map(p => new THREE.Vector2(...p)))); return f; };
const bogen = (r, d, a0, a1) => { const n = 16, p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cos(a) * (r + d / 2), sin(a) * (r + d / 2)]); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([cos(a) * (r - d / 2), sin(a) * (r - d / 2)]); } return poly(p); };
const schrift = (w, h, s, fg = '#fff', font = 'Lil', bg = null) => { const cw = 1024, ch = Math.round(1024 * h / w), t = canvasTex(cw, ch, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = ch * .84; g.font = `${f}px ${font}`; const b = g.measureText(s).width; if (b > cw * .94) g.font = `${f * cw * .94 / b}px ${font}`; g.fillText(s, cw / 2, ch * .54); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.receiveShadow = true; return m; };
const dreh = (x, y, z, ...o) => at(grp(...o), x, y, z);   // Gelenk

// ---------- Kubi aus Papier (Fuesse bei y=0, etwa 3.2 hoch) ----------
function makePapierKubi(alt) {
  const haut = 0xefae7c, pulli = alt ? 0x2f4677 : 0x8250e6, dunkel = alt ? 0x223559 : 0x5a32b4, haar = alt ? 0xf3f2ee : 0x16b9a8, brau = alt ? 0xd4d3d2 : 0x0b7f73;
  const root = grp(), body = grp(); root.add(body);
  const beine = [-1, 1].map(s => { const g = dreh(s * .23, .62, 0, teil(rechteck(.36, .56), 0x2b3558, 0, -.24, 0), teil(rechteck(.52, .24, .8), alt ? 0x3a2c28 : 0xff7a2f, s * .05, -.52, .05)); body.add(g); return g; });
  const tor = dreh(0, .58, .07); body.add(tor); tor.add(teil(rechteck(1.08, .88, .84), pulli, 0, .42, 0));
  const flatter = [];
  if (alt) { tor.add(teil(poly([[-.26, .86], [.26, .86], [0, .2]]), 0xfdfbf4, 0, 0, .035), teil(poly([[-.3, .88], [-.44, .8], [-.1, .1], [0, .2]]), dunkel, 0, 0, .06), teil(poly([[.3, .88], [.44, .8], [.1, .1], [0, .2]]), dunkel, 0, 0, .06)); const k = dreh(0, .76, .09, teil(poly([[-.06, 0], [.06, 0], [.1, -.44], [0, -.56], [-.1, -.44]]), 0xd8332f), teil(rechteck(.17, .13, .8), 0xe8504a, 0, 0, .035)); tor.add(k); flatter.push(k); }
  else { tor.add(teil(rechteck(.62, .26, .8), dunkel, 0, .2, .04)); [-1, 1].forEach(s => { const k = dreh(s * .13, .8, .08, teil(rechteck(.055, .34), 0xffffff, 0, -.17, 0)); tor.add(k); flatter.push(k); }); }
  const arme = [-1, 1].map(s => { const g = dreh(s * .5, .74, .1, teil(rechteck(.3, .28), haut, 0, -.72, -.02), teil(rechteck(.3, .7, 1.1), pulli, 0, -.3, 0), teil(rechteck(.33, .1), dunkel, 0, -.6, .03)); tor.add(g); return g; });
  const hals = dreh(0, .8, .2); tor.add(hals);
  [-1, 1].forEach(s => hals.add(teil(rechteck(.2, .28), haut, s * .68, .5, -.03)));
  hals.add(teil(rechteck(1.3, 1.16, 1.02, .025), haut, 0, .57, 0));
  const str = [];
  if (!alt) {
    hals.add(teil(poly([[-.7, .72], [-.52, .7], [-.5, .98], [-.2, .94], [0, 1.0], [.24, .93], [.5, .98], [.52, .7], [.7, .72], [.71, 1.24], [.5, 1.26], [.3, 1.3], [-.1, 1.28], [-.5, 1.3], [-.71, 1.24]]), haar, 0, 0, .1));
    [[-.45, .34, .3], [-.06, .42, .4], [.36, .36, .32]].forEach(([x, w, h], i) => { const k = dreh(x, 1.2, .07 + i % 2 * .07, teil(rechteck(w, h, .86), i % 2 ? 0x2bd0bd : haar, 0, h / 2, 0)); hals.add(k); str.push(k); });
  } else {
    hals.add(teil(poly([[-.7, .5], [-.55, .5], [-.52, 1.02], [.52, 1.02], [.55, .5], [.7, .5], [.71, 1.2], [.3, 1.26], [-.3, 1.24], [-.71, 1.2]]), haar, 0, 0, .1));
    [[-.4, .32, .16], [.42, .32, .2]].forEach(([x, w, h], i) => { const k = dreh(x, 1.18, .07, teil(rechteck(w, h, .8), haar, 0, h / 2, 0)); hals.add(k); str.push(k); });
  }
  // Gesicht
  const augen = [-1, 1].map(s => { const w = teil(rechteck(.3, .36, 1, .012), 0xffffff, 0, 0, 0), p = grp(teil(rechteck(.17, .2, 1, .008), 0x2a1b3d, 0, 0, 0, .02), teil(rechteck(.06, .06, 1, .003), 0xffffff, -.03, .045, .021, .008)), l = dreh(0, .2, .06, teil(rechteck(.34, .4), 0xd9955f, 0, -.2, 0, .015)), zu = teil(rechteck(.3, .045), 0x7a4a30, 0, -.02, .02), g = dreh(s * .27, .62, .035, w, p, l, zu); p.position.z = .032; hals.add(g); return { g, w, p, l, zu, s }; });
  const brauen = [-1, 1].map(s => { const g = dreh(s * .27, .9, .15, teil(rechteck(.34, .085), brau)); hals.add(g); return g; });
  const M0 = .2, offen = dreh(0, M0, .035, teil(rechteck(1, 1, .92, .03), 0x5a1526, 0, 0, 0, .02)), zunge = teil(kreis(.32, .26), 0xff6b7d, 0, -.26, .021, .012), zaehne = teil(rechteck(.8, .2, 1, .01), 0xffffff, 0, .36, .021, .012); offen.add(zunge, zaehne);
  const lach = teil(bogen(.24, .055, PI * 1.18, PI * 1.82), 0x7a2f2f, 0, M0 + .19, .035, .02), sauer = teil(bogen(.26, .055, PI * .22, PI * .78), 0x7a2f2f, 0, M0 - .24, .035, .02), strich = teil(rechteck(.34, .05), 0x7a2f2f, 0, M0, .035, .02); hals.add(offen, lach, sauer, strich);
  if (alt) { hals.add(teil(poly([[-.62, .36], [-.4, .3], [-.24, .1], [.24, .1], [.4, .3], [.62, .36], [.6, -.06], [.42, -.12], [.34, -.28], [.16, -.24], [0, -.38], [-.16, -.24], [-.34, -.28], [-.42, -.12], [-.6, -.06]]), haar, 0, 0, .075), teil(poly([[-.34, .3], [0, .41], [.34, .3], [.26, .24], [0, .32], [-.26, .24]]), haar, 0, .02, .08)); [-1, 1].forEach(s => hals.add(teil(rahmenform(.44, .48, .055), 0x3a3f55, s * .27, .62, .12))); hals.add(teil(rechteck(.12, .05), 0x3a3f55, 0, .64, .12)); offen.position.y = lach.position.y = 0; offen.position.y = .17; lach.position.y = .36; strich.position.y = .17; sauer.position.y = -.07; }
  const brille = dreh(0, .64, .17, teil(poly([[-.52, .17], [.52, .17], [.5, -.1], [.36, -.2], [.16, -.18], [.06, .04], [-.06, .04], [-.16, -.18], [-.36, -.2], [-.5, -.1]]), 0x1d1a2b), teil(poly([[-.44, .11], [-.34, .11], [-.42, -.04]]), 0x8fa3d8, 0, 0, .032, .01), teil(poly([[.12, .11], [.22, .11], [.14, -.04]]), 0x8fa3d8, 0, 0, .032, .01)); hals.add(brille); brille.visible = false;
  function face({ lx = 0, ly = 0, open = 0, smile = 1, brow = 0, by = 0, wide = 0, lid = 0, blink = 0, br = false }) {
    augen.forEach(a => { const z = blink > .5; a.w.visible = a.p.visible = !z; a.zu.visible = z; a.w.scale.set(1 + .12 * wide, 1 + .28 * wide, 1); a.p.position.set(lx * .065, ly * .08, .032); const q = 1 - .3 * wide; a.p.scale.set(q, q, 1); a.l.visible = !z && lid > .03; a.l.scale.y = Math.max(.02, lid * .92); });
    brauen.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = .9 + by * .1 + wide * .06; b.rotation.z = s * brow * .42; });
    const o = open > .1; offen.visible = o; offen.scale.set(.42 - .08 * open, .08 + .3 * open, 1); lach.visible = !o && smile > .25; sauer.visible = !o && smile < -.25; strich.visible = !o && Math.abs(smile) <= .25; brille.visible = br;
  }
  // wind: -1..1, Haare, Baendel, Krawatte flattern
  const wind = (t, w) => { str.forEach((k, i) => k.rotation.z = w * (.55 + .16 * i) + .22 * Math.abs(w) * sin(t * 23 + i * 1.9)); flatter.forEach((k, i) => k.rotation.z = -w * 1.35 + .3 * Math.abs(w) * sin(t * 27 + i * 2.2)); };
  const reset = () => { [body, tor, hals, brille, ...beine, ...arme].forEach(o => { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }); at(root, 0, 0, 0, 0, 1); root.visible = true; body.position.set(0, 0, 0); tor.position.set(0, .58, .07); hals.position.set(0, .8, .2); brille.position.set(0, .64, .17); arme.forEach((a, i) => { a.position.set((i ? 1 : -1) * .5, .74, .1); a.rotation.z = (i ? 1 : -1) * .14; }); wind(0, 0); face({}); };
  scene.add(root); reset(); return { root, body, tor, hals, beine, arme, brille, face, wind, reset, str };
}
const licht = (hemi = 1.55, son = 2.1) => { const h = new THREE.HemisphereLight(0xffffff, 0xdedbe8, hemi), s = new THREE.DirectionalLight(0xfff6e6, son); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0004; s.shadow.normalBias = .004; s.shadow.radius = 3; const c = s.shadow.camera; c.near = .5; c.far = 60; scene.add(h, s, s.target);
  return { h, s, auf: (x, y, z = 0, r = 7) => { s.target.position.set(x, y, z); s.position.set(x - 7, y + 10, z + 16); c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } }; };
export { grp, at, teil, poly, rechteck, kreis, wolke, riss, ringform, rahmenform, bogen, schrift, dreh, papier, makePapierKubi, licht };
