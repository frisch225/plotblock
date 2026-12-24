// Folge 3: Kubi faehrt immer das Gegenteil von dem, was das Navi sagt. Das Auto steht im Ursprung und schaut nach +z, die Landschaft zieht vorbei.
import * as KIT from '/engine/kit.js';
const { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, makeSign, makeKubi, reset, breathe, sit, dust, puff, look, shake, blinkAt, start, mund } = KIT;

const add = (g, ...o) => { g.add(...o); return g; };
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const torus = (r, d, m, x, y, z) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, d, 14, 40), typeof m === 'number' ? M(m) : m); t.position.set(x, y, z); t.castShadow = true; return t; };
const flat = (w, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m; };
const ringTex = canvasTex(512, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff5a4d'; g.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
const ringM = M(0xffffff, { map: ringTex });

// ---------- Navi ----------
const NW = 640, NH = 560, nT = canvasTex(NW, NH, () => { });
const navi = new THREE.Group(), nHead = new THREE.Group();
navi.add(cyl(.05, .07, .5, 0x3a3f55, 0, .2, 0), nHead); nHead.position.y = .85;
nHead.add(box(1.36, 1.2, .2, 0x23283d, 0, 0, 0, .09), box(.2, .1, .1, 0xff5a4d, .45, .62, 0, .03));
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.05), new THREE.MeshBasicMaterial({ map: nT })); p.position.z = .105; nHead.add(p); }
function naviFace({ open = 0, smile = .2, lid = .25, brow = 0, lx = 0, mode = 'rechts', blink = 0 }) {
  const g = nT.g; g.fillStyle = '#123a5c'; g.fillRect(0, 0, NW, NH);
  g.strokeStyle = '#1d5a86'; g.lineWidth = 18; g.beginPath(); g.moveTo(-10, 130); g.lineTo(200, 90); g.lineTo(330, -10); g.moveTo(420, 380); g.lineTo(500, 150); g.lineTo(660, 90); g.moveTo(-10, 330); g.lineTo(150, 380); g.stroke();
  for (const s of [-1, 1]) {
    const cx = 320 + s * 108, cy = 130;
    g.fillStyle = '#eaf9ff'; g.beginPath(); g.roundRect(cx - 56, cy - 60, 112, 120, 26); g.fill();
    if (blink) { g.fillStyle = '#123a5c'; g.fillRect(cx - 56, cy - 60, 112, 52); g.fillRect(cx - 56, cy + 10, 112, 52); }
    else { g.fillStyle = '#0a2238'; g.beginPath(); g.roundRect(cx - 28 + lx * 24, cy - 26, 56, 64, 16); g.fill(); g.save(); g.beginPath(); g.roundRect(cx - 56, cy - 60, 112, 120, 26); g.clip(); g.fillStyle = '#6db6dc'; g.fillRect(cx - 60, cy - 62, 120, 122 * lid); g.restore(); }
    g.strokeStyle = '#ffd23f'; g.lineWidth = 13; g.beginPath(); g.roundRect(cx - 72, cy - 76, 144, 152, 26); g.stroke();   // Brille: wie beim alten Kubi
    g.save(); g.translate(cx, 34 - Math.abs(brow) * 8); g.rotate(s * brow * -.4); g.fillStyle = '#eaf9ff'; g.beginPath(); g.roundRect(-58, -13, 116, 26, 10); g.fill(); g.restore();
  }
  g.fillStyle = '#ffd23f'; g.fillRect(320 - 36, 122, 72, 12);
  if (open > .1) { g.fillStyle = '#eaf9ff'; g.beginPath(); g.roundRect(320 - 62, 278 - open * 34, 124, 16 + open * 68, 24); g.fill(); g.fillStyle = '#0a2238'; g.beginPath(); g.roundRect(320 - 48, 288 - open * 34, 96, Math.max(1, open * 62 - 6), 18); g.fill(); }
  else { g.strokeStyle = '#eaf9ff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(255, 275 - smile * 10); g.quadraticCurveTo(330, 275 + smile * 60, 390, 275 - smile * 34); g.stroke(); }
  const c = { rechts: '#22b36b', wenden: '#e8443a', ziel: '#22b36b', plan: '#7b4be0' }[mode]; g.fillStyle = c; g.fillRect(0, 372, NW, NH - 372);
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const arrow = (x, y, s) => { g.beginPath(); g.moveTo(x - 70 * s, y - 20 * s); g.lineTo(x + 10 * s, y - 20 * s); g.lineTo(x + 10 * s, y - 58 * s); g.lineTo(x + 80 * s, y); g.lineTo(x + 10 * s, y + 58 * s); g.lineTo(x + 10 * s, y + 20 * s); g.lineTo(x - 70 * s, y + 20 * s); g.fill(); };
  if (mode === 'rechts') { g.font = '122px Lil'; g.fillText('STRAND', 235, 470); arrow(535, 466, 1.05); }
  else if (mode === 'wenden') { g.font = '112px Lil'; g.fillText('WENDEN', 385, 470); g.strokeStyle = '#fff'; g.lineWidth = 26; g.beginPath(); g.moveTo(140, 520); g.lineTo(140, 450); g.arc(105, 450, 35, 0, Math.PI, true); g.lineTo(70, 480); g.stroke(); g.beginPath(); g.moveTo(36, 470); g.lineTo(104, 470); g.lineTo(70, 522); g.fill(); }
  else if (mode === 'plan') { g.font = '110px Lil'; g.fillText('HI HI HI', 320, 470); }
  else { g.font = '140px Lil'; g.fillText('ZIEL!', 320, 470); }
  nT.needsUpdate = true;
}

// ---------- Auto ----------
const ring1 = at(torus(.72, .24, ringM, 0, 0, 0), -.62, 1.98, -1.75, .1, -.12, 0);
const car = new THREE.Group(), chassis = new THREE.Group(); scene.add(car); car.add(chassis);
const wheels = [];
{
  const c = 0xffc21f, c2 = 0xf09a10, dk = 0x3a3f55;
  chassis.add(box(2.7, .55, 4.8, c, 0, .72, 0, .14), box(2.6, .34, 1.6, c, 0, 1.08, 1.55, .12), box(2.6, .4, 1.3, c, 0, 1.1, -1.75, .12), box(2.74, .12, 4.84, c2, 0, .56, 0, .05));
  [-1, 1].forEach(s => { chassis.add(box(.2, .42, 1.9, c, s * 1.25, 1.12, -.2, .06), box(.5, .3, .1, 0xfff7d0, s * .92, .98, 2.38, .05), box(.4, .2, .1, 0xff4d4d, s * .95, 1.0, -2.4, .04)); });
  chassis.add(box(2.3, .4, .45, dk, 0, 1.22, .92, .08), box(2.3, .12, 1.7, dk, 0, .98, -.2, .03), box(1.0, .85, .25, 0xff6f91, .55, 1.4, -.85, .1), box(1.0, .85, .25, 0xff6f91, -.6, 1.4, -.85, .1), box(1.3, .2, .08, dk, 0, .86, 2.4, .04));
  [-1, 1].forEach(s => chassis.add(at(box(.09, .75, .09, 0xe8edf5, 0, 0, 0, .03), s * 1.22, 1.6, .95, 0, -.25, 0)));
  chassis.add(ring1);     // Schwimmring auf dem Kofferraum
  for (const x of [-1, 1]) for (const z of [-1.5, 1.5]) { const w = new THREE.Group(); w.position.set(x * 1.3, .5, z); const r = cyl(.5, .5, .36, 0x2a2d3d); r.rotation.z = Math.PI / 2; w.add(r, box(.4, .5, .5, 0xe8edf5, 0, 0, 0, .08)); car.add(w); wheels.push(w); }
}
const steer = new THREE.Group(); steer.add(torus(.36, .06, 0x23283d, 0, 0, 0), box(.66, .1, .06, 0x23283d, 0, 0, 0, .02), box(.2, .2, .1, 0xff5a4d, 0, 0, 0, .05)); steer.position.set(.55, 1.55, .62); steer.rotation.x = -.35; chassis.add(steer);
navi.position.set(-.62, 1.4, .95); chassis.add(navi);

// ---------- Figuren ----------
const K = makeKubi(false), O = makeKubi(true); scene.add(O.root);
const shades = new THREE.Group(); shades.add(box(.5, .3, .08, 0x15172a, -.27, 0, .02, .05), box(.5, .3, .08, 0x15172a, .27, 0, .02, .05), box(1.24, .08, .06, 0xff5a4d, 0, .13, 0, .02), box(.12, .05, .09, 0xffffff, -.38, .06, .03, .01), box(.12, .05, .09, 0xffffff, .16, .06, .03, .01));
[-1, 1].forEach(s => shades.add(box(.05, .08, .6, 0xff5a4d, s * .63, .1, -.3, .02))); K.neck.add(shades);
const belt = at(box(.13, 1.15, .05, 0x2a2d3d, 0, 0, 0, .02), 0, .38, .3, 0, 0, .68); K.tor.add(belt);
const ring2 = torus(.74, .2, ringM, 0, .22, 0); ring2.rotation.x = Math.PI / 2; K.tor.add(ring2);
const frost = new THREE.Group(); [[-.3, 1.5, .2, .4], [.12, 1.56, .16, .44], [.46, 1.42, .2, .3], [-.02, 1.3, .5, .3]].forEach(([x, y, z, s]) => frost.add(box(s, .14, s, 0xffffff, x, y, z, .05))); frost.add(box(.05, .2, .05, 0xd6f1ff, -.1, .26, .58, .02), box(.05, .14, .05, 0xd6f1ff, .06, .28, .58, .02)); K.neck.add(frost);
// Zahnarzt: Kittel, Stirnspiegel, Funkgeraet
{ const w = M(0xffffff); O.tor.add(box(.98, .92, .7, w, 0, .32, 0, .1), box(.05, .8, .03, 0xb9c7d8, 0, .32, .35, .01), box(.22, .18, .03, 0x5fd0c0, .27, .46, .355, .02)); O.arms.forEach(a => a.add(box(.33, .48, .37, w, 0, -.17, 0, .08)));
  const m = cyl(.2, .2, .06, 0xdfe9f5, .0, 1.12, .62); m.rotation.x = Math.PI / 2; const i = cyl(.06, .06, .07, 0x3a3f55, 0, 1.12, .63); i.rotation.x = Math.PI / 2; O.neck.add(m, i, box(1.31, .1, 1.18, 0x3a3f55, 0, 1.12, -.01, .03)); }
const radio = new THREE.Group(); radio.add(box(.34, .56, .2, 0x23283d, 0, 0, 0, .05), box(.05, .5, .05, 0x23283d, .11, .5, 0, .02), box(.09, .09, .09, 0xff5a4d, .11, .76, 0, .03), box(.24, .16, .02, 0xffd23f, 0, .12, .105, .01)); for (let i = 0; i < 3; i++) radio.add(box(.22, .03, .02, 0x8b93ad, 0, -.05 - i * .07, .105, 0));
O.arms[1].add(radio); radio.position.set(0, -.66, .16); radio.rotation.x = 1.5;
const tool = new THREE.Group(); tool.add(box(.06, .9, .06, 0xc9d3e0, 0, 0, 0, .02)); { const m = cyl(.17, .17, .05, 0xc9d3e0, 0, .56, .04), n = cyl(.13, .13, .06, 0xeafcff, 0, .56, .045); m.rotation.x = n.rotation.x = Math.PI / 2; tool.add(m, n); }

// ---------- Landschaften ----------
const tree = (s, snow) => { const g = new THREE.Group(); g.add(cyl(.18, .22, 1, 0x8a5a34, 0, .5, 0, 8)); if (snow) [[1.7, 1.1], [1.3, 1.8], [.85, 2.5]].forEach(([w, y]) => g.add(box(w, .6, w, 0x3b8f6b, 0, y, 0, .08), box(w * .9, .16, w * .9, 0xffffff, 0, y + .33, 0, .05))); else g.add(box(1.7, 1.4, 1.7, 0x4fbf5f, 0, 1.6, 0, .16), box(1.1, .8, 1.1, 0x6bd878, .1, 2.5, 0, .14)); g.scale.setScalar(s); return g; };
function strecke(snow) {
  const G = new THREE.Group(), mv = new THREE.Group(); G.add(flat(80, 160, snow ? 0xf4f9ff : 0x86d86a, 0, 0, 0), flat(5.6, 160, snow ? 0xc9d6e6 : 0x59607a, 0, .012, 0), mv);
  for (let i = -8; i < 8; i++) { mv.add(flat(.24, 2.2, 0xffffff, 0, .02, i * 8), flat(.24, 2.2, 0xffffff, 0, .02, i * 8 + 4)); for (const s of [-1, 1]) { mv.add(at(tree(.9 + .4 * rnd(s + 3), snow), s * (4.6 + rnd(s * 3)), 0, i * 8 + s * 1.7), at(tree(1.5, snow), s * 8.4, 0, i * 8 + 3 - s)); if (snow) mv.add(box(2.2, .9, 2.6, 0xffffff, s * 3.9, .2, i * 8 + 4.4, .3)); else mv.add(box(.9, .5, .9, 0x3fae5a, s * 3.7, .2, i * 8 + 5, .16)); } }
  G.mv = mv; scene.add(G); return G;
}
const wiese = strecke(false), schnee = strecke(true);
const berg = (x, z, s, c = 0x8fa3c4) => { const g = new THREE.Group(); [[6, 2], [4.4, 4], [2.8, 6]].forEach(([w, y], i) => g.add(box(w, 2, w, i === 2 ? 0xffffff : c, 0, y - 1, 0, .12))); g.add(box(1.4, 1.4, 1.4, 0xffffff, 0, 6.6, 0, .1)); return at(add(new THREE.Group(), (g.scale.setScalar(s), g)), x, 0, z); };
schnee.add(berg(-9, -30, 1.4), berg(8, -34, 1.7), berg(-10, 32, 1.4), berg(9, 34, 1.6));
const flocken = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (let i = 0; i < 130; i++) flocken.add(new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), m)); } scene.add(flocken);
// Gabelung: rechts (-x) der Strand, links (+x) die Berge
const gabel = new THREE.Group(); scene.add(gabel);
{
  gabel.add(flat(90, 120, 0x86d86a, 0, 0, 10), flat(5, 24, 0x59607a, 0, .012, -10));
  for (const s of [-1, 1]) { const r = flat(4.4, 34, 0x59607a, s * 5.0, .013 + s * .001, 16); r.rotation.z = s * .30; gabel.add(r); for (let i = 0; i < 6; i++) { const d = flat(.24, 1.8, 0xffffff, s * (1.2 + i * 1.22), .03, 4.4 + i * 4); d.rotation.z = s * .30; gabel.add(d); } }
  for (let i = 0; i < 4; i++) gabel.add(flat(.24, 1.8, 0xffffff, 0, .03, -16 + i * 4.2));
  gabel.add(flat(26, 12, 0xffe3a0, -15, .03, 32), flat(34, 40, 0x2fb4e8, -20, .035, 56));   // Strand
  const palm = (x, z, s) => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(box(.34, .7, .34, 0xb07a45, i * .1, .3 + i * .6, 0, .06)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, l = box(2, .14, .6, i % 2 ? 0x3fae5a : 0x57c873, .55 + Math.cos(a) * .95, 3.8, Math.sin(a) * .95, .05); l.rotation.set(0, -a, -.3); g.add(l); } g.scale.setScalar(s); return at(g, x, 0, z); };
  gabel.add(palm(-13.5, 28, 1.6), palm(-6, 30, 1.7)); const u = new THREE.Group(); u.add(cyl(.08, .08, 3, 0xffffff, 0, 1.5, 0), cyl(.2, 1.9, .8, 0xff5a4d, 0, 3, 0, 8)); gabel.add(at(u, -9.8, 0, 28.5));
  gabel.add(flat(22, 20, 0xf4f9ff, 15, .03, 38), berg(12, 38, 1.5), berg(20, 44, 1.9), berg(6.5, 46, 1.3)); [[16, 27], [6.2, 30], [17, 20]].forEach(([x, z]) => gabel.add(at(tree(1.4, true), x, 0, z)));
  [[-6, -4], [6, -5], [-6.5, 3], [6.5, 1], [-11, 12], [12, 10]].forEach(([x, z]) => gabel.add(at(tree(1.2, false), x, 0, z)));
}
const schildS = new THREE.Group(); { const s = new THREE.Group(), tx = canvasTex(1024, 400, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b6fd8'; g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 40); g.fill(); g.fillStyle = '#fff'; g.font = '190px Lil'; g.textBaseline = 'middle'; g.fillText('STRAND', 60, 208); g.beginPath(); g.moveTo(735, 172); g.lineTo(850, 172); g.lineTo(850, 100); g.lineTo(975, 205); g.lineTo(850, 310); g.lineTo(850, 238); g.lineTo(735, 238); g.fill(); }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.4), new THREE.MeshBasicMaterial({ map: tx })); pl.position.z = .07; s.add(box(3.7, 1.5, .1, 0xe8edf5), pl); s.rotation.y = Math.PI; s.position.y = 3; schildS.add(s, box(.18, 3, .18, 0x9a6233, -1.1, 1.4, .06, .03), box(.18, 3, .18, 0x9a6233, 1.1, 1.4, .06, .03)); } scene.add(schildS);
// Schanze und Schneemann
const schanze = new THREE.Group(); scene.add(schanze); const rampe = at(box(4, .5, 5, 0xffffff, 0, 0, 0, .1), 0, .55, -5.2, 0, -.3); schanze.add(rampe, box(4, 1.2, 1.4, 0xffffff, 0, .5, -3.4, .2));
const mann = new THREE.Group(), mk = new THREE.Group(); mann.add(box(1.5, 1.2, 1.5, 0xffffff, 0, .6, 0, .3), box(1.1, .9, 1.1, 0xffffff, 0, 1.55, 0, .25), mk); mk.position.y = 2.0; mk.add(box(.85, .75, .85, 0xffffff, 0, .35, 0, .2), box(.9, .1, .9, 0x2a2d3d, 0, .74, 0, .03), box(.6, .5, .6, 0x2a2d3d, 0, 1, 0, .04), box(.5, .13, .13, 0xff8a2f, -.6, .32, 0, .04), box(.06, .14, .14, 0x2a2d3d, -.43, .48, .2, .02), box(.06, .14, .14, 0x2a2d3d, -.43, .48, -.2, .02)); schanze.add(mann);

const tannen = new THREE.Group(); scene.add(tannen); for (let i = -6; i < 7; i++) tannen.add(at(tree(1.2 + .5 * rnd(i + 20), true), 5 + 2.5 * rnd(i + 30), 0, i * 3.4), box(2.6, 1, 2.6, 0xffffff, 3.9, .2, i * 3.4 + 1.5, .3));
// Zahnarztpraxis von aussen
const haus = new THREE.Group(); scene.add(haus); const tuer = new THREE.Group();
{
  const w = M(0xffffff), tk = M(0x5fd0c0); haus.add(flat(60, 60, 0x86d86a, 0, 0, 8), flat(60, 9, 0x59607a, 0, .012, 12.5), flat(3, 9, 0xe4e0d4, 0, .02, 4));
  haus.add(box(2.4, 7.4, 1, w, -2.3, 3.7, 0, .04), box(2.4, 7.4, 1, w, 2.3, 3.7, 0, .04), box(2.6, 4.1, 1, w, 0, 5.35, 0, .04), box(7.4, .5, 1.4, tk, 0, 7.5, 0, .08), box(7.1, .5, 1.1, tk, 0, .2, -.02, .04));
  haus.add(box(2.6, 3.4, .1, 0xcdeee8, 0, 1.7, -1.6, 0), at(tuer, -1.1, 0, .3)); tuer.add(box(2.2, 3.2, .14, 0x5fd0c0, 1.1, 1.65, 0, .05), box(1.4, 1.2, .16, 0xbfeaf5, 1.1, 2.2, 0, .04), box(.14, .4, .2, 0xffd23f, 1.95, 1.4, .1, .04));
  [-1, 1].forEach(s => haus.add(box(1.3, 1.5, .2, 0xbfeaf5, s * 2.4, 2.2, .46, .05), box(1.5, .16, .3, tk, s * 2.4, 1.36, .5, .04)));
  const s = makeSign(6.6, 1.65, ['ZAHNARZT'], 1, '#d81f2a'); s.position.set(0, 4.95, .6); haus.add(s);
  const z = new THREE.Group(); z.add(box(2.0, 1.3, .8, w, 0, .75, 0, .32), box(.7, 1.1, .7, w, -.58, 0, 0, .25), box(.7, 1.1, .7, w, .58, 0, 0, .25)); [-1, 1].forEach(q => z.add(box(.2, .34, .1, 0x2a1b3d, q * .4, .85, .4, .06))); z.add(box(.5, .1, .1, 0x2a1b3d, 0, .5, .4, .04)); haus.add(at(z, 0, 8.25, .2)); haus.zahn = z;
  [[-4.6, 1], [4.6, 1]].forEach(([x, q]) => haus.add(at(tree(1.3, false), x, 0, q)));
}
// Behandlungszimmer
const praxis = new THREE.Group(); scene.add(praxis); const lampe = new THREE.Group();
{
  const wa = M(0xaee6da); praxis.add(flat(20, 20, 0xe9f4f2, 0, 0, 0), box(16, 8, .3, wa, 0, 4, -3, 0), box(16, .5, .4, 0x5fd0c0, 0, .25, -2.85, .03)); for (let i = -4; i < 5; i++) praxis.add(flat(.05, 12, 0xbcd8d3, i * 1.5, .01, 0));
  const c = 0xff6f91; praxis.add(box(1.5, .5, 1.7, c, 0, .85, .15, .16), box(1.5, 1.6, .4, c, 0, 1.75, -.72, .16), box(1.0, .6, .36, c, 0, 2.8, -.75, .16), cyl(.25, .5, .7, 0xe8edf5, 0, .35, 0), box(1.1, .3, 1.0, c, 0, .62, 1.25, .12)); [-1, 1].forEach(s => praxis.add(box(.24, .2, 1.3, 0xe8edf5, s * .98, 1.2, .1, .07)));
  const po = makeSign(1.35, 1.15, ['MUND', 'AUF!'], 1, '#d81f2a'); praxis.add(at(po, -.8, 4.75, -2.75, 0, 0, .04));
  lampe.add(box(.1, 2.4, .1, 0xe8edf5, 0, 1.3, 0, .03), cyl(.35, .62, .3, 0xe8edf5, 0, .05, 0), cyl(.5, .5, .06, new THREE.MeshBasicMaterial({ color: 0xfff6c8 }), 0, -.12, 0)); praxis.add(at(lampe, 1.0, 4.15, .3, 0, 0, -.25));
  praxis.add(box(1.5, 1.5, .7, 0xffffff, 2.9, .75, -2.2, .06), box(.3, .4, .3, 0x40c4ff, 2.7, 1.7, -2.2, .05), box(.24, .6, .24, 0xffd23f, 3.1, 1.8, -2.2, .05));
}
scene.add(tool);
const star = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, .02), m); b.rotation.z = i * Math.PI / 2; star.add(b); } } scene.add(star);

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xd8e6d0, 1.85), sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(hemi, sun, sun.target);
const licht = (x, z, r, dx = -4, dz = 7) => { sun.position.set(x + dx, 10, z + dz); sun.target.position.set(x, 0, z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 50; c.updateProjectionMatrix(); };

const SH = TL.S, all = [wiese, schnee, gabel, schildS, schanze, haus, praxis, flocken, tool, star];
function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const a0 = SH[sh], a1 = SH[sh + 1], p = seg(t, a0, a1, E.lin), mk_ = mund('k', T), mo = mund('o', T);
  all.forEach(g => g.visible = false); schnee.mv.visible = true; tannen.visible = false; reset(K); reset(O); dust.visible = false; car.visible = true; O.root.visible = false; frost.visible = false; ring2.visible = false; belt.visible = ring1.visible = true; radio.visible = true;
  car.position.set(0, 0, 0); car.rotation.set(0, 0, 0); chassis.position.set(0, 0, 0); chassis.rotation.set(0, 0, 0); nHead.rotation.set(0, 0, 0); navi.scale.setScalar(.72); navi.position.x = -.78; wheels.forEach(w => w.rotation.set(t * 14, 0, 0)); steer.rotation.z = 0;
  shades.position.set(0, 1.13, .6); shades.rotation.set(-.25, 0, 0); shades.visible = true;
  chassis.add(K.root); K.root.position.set(.55, .78, -.22); sit(K, t); K.arms.forEach((a, i) => a.rotation.set(-1.25, 0, i ? -.12 : .12)); K.legs.forEach(l => l.scale.z = .8);
  let sky = 0x8fd6ff, bump = 1, light = 1, fogR = [22, 60];
  let fk = { smile: -.3, open: mk_, brow: .5, blink: blinkAt(t, [1.6, 6.2, 12.9, 18.9, 24.9]) }, fo = { smile: -.1, open: mo, lid: .35, blink: blinkAt(t, [22.1, 23.8, 27.1]) }, fn = { open: 0, blink: blinkAt(t, [1.2, 4.4, 10.8, 16.0]) };
  const lenk = v => { steer.rotation.z = v; K.arms[0].rotation.x -= v * .35; K.arms[1].rotation.x += v * .35; };
  const strasse = (g, v) => { g.visible = true; g.mv.position.z = -((t * v) % 8); };
  licht(0, 0, 9);

  if (sh === 0) { // Schleudern und Streit
    strasse(wiese, 17); const s = Math.sin(t * 4.2 + .9); car.rotation.y = s * .15; car.position.x = s * .12; chassis.rotation.z = Math.cos(t * 4.2 + .9) * .07; lenk(s * 1.0);
    nHead.rotation.set(-.05, .12, Math.sin(t * 5) * .05); fn = { ...fn, lid: .5, smile: .1, lx: .5 }; K.neck.rotation.set(.05, key(t, [[0, -.45], [1.3, -.5], [1.6, .05], [2.1, -.05], [2.4, -.5]]), Math.sin(t * 13) * .07);
    if (t > .5) { K.arms[0].rotation.set(-1.5, 0, .25 + Math.sin(t * 22) * .2); }
    fk = { ...fk, open: Math.max(mk_, t < .1 ? .5 : 0), wide: .6, brow: .8, lx: key(t, [[1.3, -.7], [1.6, 0], [2.4, -.6]]) };
    look(mix(.75, .5, p), 2.75, mix(6.9, 6.4, p), -.02, 1.85, 0, 45); shake(t, 0, .06, .4);
  } else if (sh === 1) { // Navi gross, das Schild kommt naeher
    strasse(wiese, 11); schildS.visible = true; schildS.position.set(-2.5, 0, mix(42, 9.5, p)); schildS.rotation.set(0, 0, 0); nHead.rotation.set(-.08, Math.PI, Math.sin(t * 4) * .03); navi.scale.setScalar(.8); navi.position.x = -.62; ring1.visible = false; fn = { ...fn, open: mo, lid: .3, mode: 'rechts', smile: .2 }; fk = { ...fk, open: 0 };
    K.neck.rotation.y = -.5; look(-.5, 2.75, mix(-2.5, -2.1, p), -.72, 2.02, 1.5, 45);
  } else if (sh === 2) { // Rechts? Also links!
    strasse(wiese, 15); nHead.rotation.y = .5; const y = seg(t, 7.2, 7.42, E.back); K.neck.rotation.set(0, key(t, [[5.9, -.55], [6.7, -.5], [6.95, 0]]), key(t, [[6.0, 0], [6.25, -.14, E.back], [6.8, -.14], [7, .08]])); lenk(y * 1.5); car.rotation.y = .3 * y; chassis.rotation.z = .07 * y;
    fk = { ...fk, lid: key(t, [[5.9, .4], [6.8, .4], [6.95, 0]]), lx: key(t, [[6.7, -.9], [6.9, 0]]), smile: .9, smirk: 1, brow: key(t, [[6.7, .2], [7, .8]]), open: mk_ }; look(mix(.75, .7, p), 2.7, mix(4.6, 3.9, p), .3, 2.2, 0, 45); shake(t, 7.25, .08, .4);
  } else if (sh === 3) { // Gabelung von oben
    gabel.visible = schildS.visible = true; schildS.position.set(0, 0, 9.5); schildS.scale.setScalar(1.25); fogR = [60, 140]; const g = seg(t, 7.9, 9.7, E.lin), z = mix(-9, 20, g), s = seg(z, 1, 7, E.io);
    car.position.set(z < 1 ? 0 : (z - 1) * .31 * s, 0, z); car.rotation.y = .3 * s + .5 * Math.sin(Math.PI * seg(z, 0, 10, E.lin)); chassis.rotation.z = -.16 * Math.sin(Math.PI * seg(z, 0, 10, E.lin)); lenk(s); licht(0, 8, 22);
    puff(t - 8.55, car.position.x - .6, .1, car.position.z - 2.4, 1.3, .9, 0xffffff); look(0, 11, -17, 0, 1.6, 9, 45); schildS.position.y = 0;
  } else if (sh === 4 || sh === 5) { // Schnee
    strasse(schnee, sh === 4 ? 9 : mix(9, 22, seg(t, 12.6, 13.2))); flocken.visible = frost.visible = true; sky = 0xb9cbe2; fogR = [14, 44]; light = .95; const z = Math.sin(t * 46) * .014; K.body.position.x = z; chassis.rotation.z = Math.sin(t * 6) * .025;
    if (sh === 4) { nHead.rotation.set(-.05, .05, Math.sin(t * 5) * .03); fn = { ...fn, open: mo, mode: 'wenden', lid: .3, lx: 0 }; K.neck.rotation.y = key(t, [[10.2, 0], [10.6, -.4]]); fk = { ...fk, open: .12 + .1 * Math.abs(Math.sin(t * 30)), brow: -.4, lx: key(t, [[10.2, 0], [10.6, -.7]]), lid: .15 }; look(mix(.7, .5, p), 2.75, mix(6.8, 6.3, p), -.04, 1.85, 0, 45); }
    else { nHead.rotation.y = .5; fn.mode = 'wenden'; fn.lid = .5; fn.smile = .6; const g = seg(t, 13.35, 13.6, E.back); K.neck.rotation.set(-.1 * g, key(t, [[12.2, -.4], [12.9, -.35], [13.1, 0]]), Math.sin(t * 11) * .05); chassis.rotation.x = -.13 * g; lenk(Math.sin(t * 9) * .2); fk = { ...fk, brow: 1, smile: .9, smirk: 1, lx: key(t, [[12.8, -.7], [13, 0]]) }; look(.7, 2.7, mix(4.5, 3.8, p), .32, 2.2, 0, 45); shake(t, 13.35, .08, .5); }
  } else if (sh === 6) { // Sprung ueber den Schneemann
    schnee.visible = schanze.visible = flocken.visible = frost.visible = true; schnee.mv.visible = false; tannen.visible = true; sky = 0xb9cbe2; fogR = [22, 60]; schanze.position.set(0, 0, 0); light = .95;
    const z = mix(-13, 13, seg(t, 13.9, 15.6, E.lin)); let y = 0, r = 0; if (z < -3) { const q = seg(z, -8, -3, E.lin); y = 1.6 * q; r = -.3 * Math.min(1, q * 3); } else { const q = clamp((z + 3) / 11); y = q < 1 ? 1.6 * (1 - q) + 3.2 * 4 * q * (1 - q) * .75 : 0; r = q < 1 ? mix(-.3, .32, q) : 0; }
    car.position.set(0, y, z); car.rotation.x = r; K.arms.forEach((a, i) => a.rotation.set(-.4, 0, (i ? 1 : -1) * (z > -3 && z < 8 ? 2.6 : .4))); fk = { ...fk, open: Math.max(mk_, z > -3 ? .8 : 0), wide: 1, brow: -.6 }; nHead.rotation.y = -.9; K.neck.rotation.y = -.7;
    mk.rotation.z = 0; mk.position.y = 2.0 - .5 * (seg(z, -6, -3) - seg(z, 5, 8)); mk.rotation.y = 0; puff(t - 14.98, -.5, .1, 8, 2, .7, 0xffffff);
    const cz = z * .96 + .2; look(-13.5, 3.4, cz, 0, 2.7, cz, 45); shake(t, 14.99, .18, .4); licht(0, cz, 14, -8, 3);
  } else if (sh === 7) { // Navi verraet sich fast
    strasse(wiese, 12); navi.scale.setScalar(.95); navi.position.x = -.62; nHead.rotation.set(-.03, key(t, [[15.6, Math.PI], [15.95, .0, E.back]]), Math.sin(t * 5) * .03); fn = { open: mo, mode: 'plan', lid: .42, smile: 1.1, brow: .5, lx: key(t, [[16.0, 0], [17.1, 0], [17.2, .9]]), blink: blinkAt(t, [17.15]) };
    K.neck.rotation.set(-.1, .25, Math.sin(t * 6) * .12); fk = { ...fk, smile: 1, brow: -.1, lid: 0, lx: .4, blink: 1 }; look(mix(-.3, -.35, p), 2.6, mix(5.4, 4.8, p), -.4, 2.0, 0, 45);
  } else if (sh === 8) { // Vollbremsung: Endlich, der Strand!
    strasse(wiese, 0); const b = seg(t, 17.4, 17.85, E.out); wiese.mv.position.z = -3 * b; chassis.rotation.x = .16 * Math.sin(Math.PI * seg(t, 17.5, 18.0)); wheels.forEach(w => w.rotation.x = b * 5); nHead.rotation.y = .2; fn = { mode: 'ziel', lid: .4, smile: 1, lx: .5 };
    const j = Math.abs(Math.sin((t - 17.8) * 8)) * seg(t, 17.8, 17.95); K.body.position.y += .14 * j; K.arms.forEach((a, i) => a.rotation.set(-.2, 0, (i ? 1 : -1) * mix(.4, 2.55 + Math.sin(t * 16) * .15, seg(t, 17.75, 17.95, E.back)))); K.neck.rotation.z = Math.sin(t * 8) * .1;
    const d = seg(t, 17.6, 17.8, E.io); shades.position.set(0, mix(1.13, .66, d), .6); shades.rotation.x = -.25 * (1 - d); fk = { ...fk, open: Math.max(mk_, .3), smile: 1, brow: -.2, browY: .6 }; look(mix(.6, .5, p), 2.8, mix(7.1, 6.7, p), 0, 2.0, 0, 45); shake(t, 17.55, .1, .4);
  } else if (sh === 9) { // Das Haus
    haus.visible = true; car.visible = false; const z = seg(t, 19.4, 19.75, E.out); licht(0, 2, 10); tuer.rotation.y = 0; haus.zahn.rotation.z = Math.sin(t * 7) * .1; look(0, 3.2, mix(23, 17.5, z) - p * .6, 0, 4.7, 0, 45); shake(t, 19.72, .22, .45); fogR = [40, 90];
  } else if (sh === 10) { // Schock, Brille rutscht
    strasse(wiese, 0); nHead.rotation.y = .35; fn = { mode: 'ziel', lid: .45, smile: 1.2, lx: .6 }; const d = seg(t, 20.5, 20.7, E.out); shades.position.set(0, mix(.66, 1.13, d) + .7 * Math.sin(Math.PI * seg(t, 20.5, 20.95, E.lin)), .62); shades.rotation.set(0, 0, .16 * d); K.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * .1)); K.neck.rotation.z = Math.sin(t * 40) * .015;
    fk = { ...fk, open: Math.max(mk_, .5), wide: 1, browY: 1, brow: -.5, blink: 0, sweat: seg(t, 20.8, 21.8, E.lin) }; look(.42, 2.6, mix(4.7, 3.8, seg(t, 20.5, 20.75, E.out)) - p * .2, .35, 2.4, 0, 45); shake(t, 20.55, .08, .35);
  } else if (sh === 11) { // Der alte Kubi mit dem Funkgeraet
    haus.visible = true; car.visible = false; O.root.visible = true; licht(0, 2, 8); tuer.rotation.y = -1.9 * seg(t, 21.8, 22.05, E.out); const g = seg(t, 21.9, 22.3, E.out); O.root.position.set(.05, 0, mix(-1, 1.5, g)); breathe(O, t);
    O.arms[1].rotation.set(-1.75, 0, key(t, [[23.5, -.42], [23.75, .35, E.back]])); O.arms[1].rotation.x = key(t, [[23.5, -1.75], [23.75, -2.3, E.back]]); O.arms[0].rotation.set(-.3, 0, -.7); O.neck.rotation.z = Math.sin(t * 5) * .06; fo = { ...fo, lid: .3, smile: .9, smirk: 1, brow: .3 };
    look(mix(-.25, 0, p), 2.35, mix(6.6, 5.6, p), .05, 2.0, 1, 45);
  } else { // im Behandlungsstuhl
    praxis.visible = true; car.visible = false; praxis.add(K.root); K.root.position.set(0, 1.15, .1); belt.visible = false; ring2.visible = true; licht(0, 0, 7, -3, 8); K.arms.forEach((a, i) => a.rotation.set(-.9, 0, (i ? -1 : 1) * .95)); radio.visible = false; shades.position.set(0, 1.13, .6); K.legs.forEach(l => l.scale.z = 1); sky = 0xaee6da; fogR = [40, 90];
    O.root.visible = true; O.root.position.set(1.75, 0, .5); O.root.rotation.y = -.45; breathe(O, t); fo = { ...fo, lid: .4 }; tool.visible = true; O.arms[0].rotation.set(-1.0, 0, -.1); const inHand = () => { tool.position.set(1.25, 1.75, 1.35); tool.rotation.set(.2, 0, .35); }; inHand();
    if (sh === 12) { O.root.visible = tool.visible = false; const s = Math.sin(t * 17); K.neck.rotation.y = s * .22; K.neck.rotation.x = -.06; fk = { ...fk, brow: 1, smile: -.9, lid: .12 }; look(0, 3.05, mix(4.9, 4.2, p), 0, 2.75, 0, 45); shake(t, 24.0, .05, .3); }
    else if (sh === 13) { K.root.visible = false; O.root.position.set(2.8, 0, .4); O.root.rotation.y = 0; tool.position.set(2.18, 1.72, 1.15); tool.rotation.set(.1, 0, .15); O.arms[0].rotation.set(-1.15, 0, -.05); O.neck.rotation.z = key(t, [[26, 0], [26.4, .12], [27.2, -.08]]); O.arms[1].rotation.set(-.6 * seg(t, 26.6, 26.9, E.back), 0, .1 + 1.0 * (seg(t, 26.6, 26.9, E.back) - seg(t, 28, 28.3))); fo = { ...fo, lid: .45, smile: .7, smirk: 1, lx: key(t, [[27.7, 0], [28.0, -.9], [28.4, 0]]) }; look(2.8, 2.4, mix(5.4, 4.6, p), 2.8, 2.05, 0, 45); }
    else { // Niemals! Der Mund bleibt offen.
      const m = seg(t, 29.3, 29.5), g = seg(t, 29.6, 29.8, E.back); K.neck.rotation.set(-.12 * seg(t, 28.7, 28.9), 0, Math.sin(t * 20) * .06 * (1 - m)); O.root.position.set(mix(2.9, 1.42, seg(t, 29.45, 29.75, E.out)), 0, .55); O.root.visible = t > 29.45; O.arms[0].rotation.set(-1.9 * g, 0, .5 * g); O.neck.rotation.z = .12;
      tool.visible = t > 29.55; tool.position.set(mix(1.5, .76, g), mix(1.5, 1.84, g), mix(1.6, 1.25, g)); tool.rotation.set(0, 0, mix(.2, .6, g));
      fk = { ...fk, open: Math.max(mk_, t > 28.72 ? .95 : 0), brow: mix(1, -.7, m), wide: m, browY: m, blink: 0, lx: key(t, [[29.5, 0], [29.7, .8], [30.2, .8], [30.35, 0]]), ly: key(t, [[29.5, 0], [29.7, .8], [30.2, .8], [30.35, 0]]), sweat: t > 29.8 ? seg(t, 29.8, 31, E.lin) : 0 };
      fo = { ...fo, smile: 1.1, smirk: 1, lid: .4, lx: -.7 }; star.visible = t > 29.95 && t < 30.5; const k = Math.sin(Math.PI * seg(t, 29.95, 30.5)); star.scale.setScalar(k * .75 + .01); star.position.set(.4, 2.34, 1.4); star.rotation.z = t * 3;
      look(mix(.1, .4, seg(t, 29.4, 29.8)), 3.0, mix(4.4, 5.3, seg(t, 29.4, 29.8)), mix(.05, .48, seg(t, 29.4, 29.8)), 2.7, 0, 45); shake(t, 28.72, .07, .4);
    }
  }
  if (sh !== 3) schildS.scale.setScalar(1);
  if (flocken.visible) { const cx = sh === 6 ? -4 : 0, cz = cam.position.z * (sh === 6 ? 1 : .35); flocken.children.forEach((f, i) => { const u = t * (1.1 + rnd(i)); f.position.set(cx + (rnd(i + 9) - .5) * 9 + Math.sin(u * 2 + i) * .3, 6 - ((u * 2 + rnd(i + 40) * 6) % 6), cz + (rnd(i + 70) - .5) * 9 - (sh === 6 ? 0 : 3)); }); }
  if (bump && sh < 9 && sh !== 6 && !(sh === 8)) chassis.position.y = Math.abs(Math.sin(t * 19)) * .035;
  hemi.intensity = 1.9 * light; sun.intensity = 2.2 * light; scene.background = new THREE.Color(sky); scene.fog = new THREE.Fog(sky, fogR[0], fogR[1]);
  if (O.root.visible) O.face(fo); K.face(fk); naviFace(fn);
}
start(pose, { blitz: [20.5] });
