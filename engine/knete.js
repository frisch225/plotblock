// Zweiter Look: weiche Knetfiguren, Erzaehlervideo mit schnellen Schnitten und Wort-Untertiteln.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const W = 1080, H = 1920, PI = Math.PI;
const TL = await (await fetch('/folge/tl.json')).json();
await Promise.all([document.fonts.load('80px Lil'), document.fonts.load('80px Mark')]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const E = { lin: x => x, io: x => x * x * (3 - 2 * x), out: x => 1 - (1 - x) ** 3, in: x => x * x * x, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 };
const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true }); R.setPixelRatio(1); R.setSize(W, H); R.setClearColor(0, 0);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .1, 80);
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .52, metalness: 0, ...o });
const mat = c => typeof c === 'number' ? M(c) : c;
const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, c, x, y, z, r = .06) => mesh(new RoundedBoxGeometry(w, h, d, r > .15 ? 7 : 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z);
const cyl = (a, b, h, c, x, y, z, n = 36) => mesh(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z);
const kugel = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 32, 24), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
const kapsel = (r, l, c, x, y, z) => mesh(new THREE.CapsuleGeometry(r, l, 8, 18), c, x, y, z);
const ring = (r, d, c, x, y, z, a = 2 * PI) => mesh(new THREE.TorusGeometry(r, d, 14, 48, a), c, x, y, z);
const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.g = g; return t; };
const bild = (w, h, tex, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, { map: tex, ...o })); m.receiveShadow = true; return m; };
const text = (w, h, s, { fg = '#fff', bg = null, font = 'Lil', px = null, leucht = 0 } = {}) => { const cw = 1024, ch = Math.round(1024 * h / w), L = [].concat(s); const tex = canvasTex(cw, ch, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((z, i) => { let f = px || ch / L.length * .8; g.font = `${f}px ${font}`; const b = g.measureText(z).width; if (b > cw * .92) g.font = `${f * cw * .92 / b}px ${font}`; g.fillText(z, cw / 2, ch * (i + .54) / L.length); }); }); return bild(w, h, tex, { transparent: !bg, ...(leucht ? { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: leucht } : {}) }); };

// ---------- Auge: Kugel mit Aederchen, schweres Lid, Traenensack ----------
const rotT = [0, 1].map(k => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#fffaf4'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; const fc = w * .25; for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1; let x = fc + s * (108 + rnd(i + k * 40) * 14), y = h * (.24 + .52 * rnd(i + 7 + k * 40)); g.strokeStyle = ['#e0484f', '#f08a88', '#d8343f'][i % 3]; g.lineWidth = 2.6 + rnd(i) * 2; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 6; q++) { x -= s * (8 + 7 * rnd(i * 9 + q)); y += (rnd(i * 5 + q + k) - .5) * 24; g.lineTo(x, y); } g.stroke(); } }));
const weissT = canvasTex(8, 8, g => { g.fillStyle = '#fffaf4'; g.fillRect(0, 0, 8, 8); });
const dom = (r, c) => mesh(new THREE.SphereGeometry(r, 36, 18, 0, 2 * PI, 0, PI / 2), c instanceof THREE.Material ? c : M(c, { side: THREE.DoubleSide }));
function makeAuge(r, haut, sack, rotk = 1, k = 0) {
  const g = grp(), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), M(0xffffff, { map: rotk ? rotT[k] : weissT, roughness: .16 })); ball.receiveShadow = true; g.add(ball); ball.rotation.y = -PI / 2 + PI / 2;
  const pup = grp(new THREE.Mesh(new THREE.SphereGeometry(r * .44, 24, 16), M(0x17111f, { roughness: .12 })), new THREE.Mesh(new THREE.SphereGeometry(r * .13, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }))); pup.children[0].scale.z = .3; pup.children[1].scale.z = .3; pup.children[1].position.set(r * .15, r * .17, r * .1); const halt = grp(pup); pup.position.z = r * .93; g.add(halt);
  const lid = dom(r * 1.09, haut), unten = dom(r * 1.075, sack); g.add(lid, unten); g.scale.z = .72;
  g.set = ({ lid: l = .5, lx = 0, ly = 0, sackh = .3 }) => { lid.rotation.x = mix(-1.15, 1.32, l); unten.rotation.x = PI + mix(1.0, -.25, sackh); halt.rotation.set(-ly * .5, lx * .55, 0); };
  g.set({}); return g;
}

// ---------- Figur ----------
const KR = .5, KW = 1.66, KH = 1.44, KD = 1.34;   // weicher Block als Kopf
const vorn = (x, y) => { const dx = Math.max(0, Math.abs(x) - (KW / 2 - KR)), dy = Math.max(0, Math.abs(y) - (KH / 2 - KR)); return KD / 2 - KR + Math.sqrt(Math.max(0, KR * KR - dx * dx - dy * dy)); };
function makeFigur({ haut, sack, pulli, pulli2, hose = 0x2b3558, schuh = 0xff7a2f, braue, rot = 1 }) {
  const root = grp(), body = grp(); root.add(body); const HM = M(haut, { roughness: .58 }), PM = M(pulli, { roughness: .72 }), P2 = M(pulli2, { roughness: .72 });
  const prof = [[.02, .42], [.44, .44], [.57, .56], [.585, .75], [.54, 1.0], [.43, 1.25], [.27, 1.42], [.02, 1.46]].map(p => new THREE.Vector2(...p));
  const rumpf = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 48), PM); rumpf.scale.z = .8; body.add(rumpf);
  const kragen = ring(.34, .13, P2, 0, 1.36, .02); kragen.rotation.x = PI / 2 - .12; kragen.scale.z = 1.1; const oben = grp(kragen); body.add(oben);
  const beine = [-1, 1].map(s => { const g = grp(kapsel(.2, .3, hose, 0, -.2, 0), kugel(.24, schuh, 0, -.47, .09, .95, .62, 1.35)); at(g, s * .25, .56, 0); body.add(g); return g; });
  const arme = [-1, 1].map(s => { const tube = mesh(new THREE.BufferGeometry(), PM), sch = kugel(.2, PM), bund = ring(.15, .055, P2), hand = grp(kugel(.17, HM, 0, .1, 0, 1, 1.1, .7), kapsel(.05, .13, HM, -.1, .27, 0), kapsel(.05, .16, HM, 0, .29, 0), kapsel(.05, .13, HM, .1, .27, 0), at(kapsel(.055, .1, HM), s * -.17, .14, .03, 0, 0, s * .7)); const g = grp(tube, sch, bund, hand); body.add(g); return { g, tube, sch, bund, hand, s }; });
  const kopf = grp(); kopf.position.y = 1.47; body.add(kopf); const sch = grp(); sch.position.y = KH / 2 - .03; kopf.add(sch); sch.add(box(KW, KH, KD, HM, 0, 0, 0, KR));
  for (const s of [-1, 1]) sch.add(kugel(.19, HM, s * .84, -.08, 0, .6, 1, .85));
  sch.add(kugel(.115, M(new THREE.Color(haut).lerp(new THREE.Color(0xe0603f), .22), { roughness: .5 }), 0, -.15, vorn(0, -.15) + .04));
  const augen = [-1, 1].map((s, k) => { const a = makeAuge(.31, haut, sack, rot, k); at(a, s * .365, .04, .53); sch.add(a); return a; });
  const BM = mat(braue), brauen = [-1, 1].map(s => { const g = grp(at(kapsel(.062, .3, BM), 0, 0, 0, 0, 0, PI / 2)); sch.add(g); return g; });
  const mT = canvasTex(512, 384, () => { }), mG = new THREE.PlaneGeometry(.72, .54, 16, 12); { const p = mG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, vorn(p.getX(i), p.getY(i) - .43) + .014); } const mund = new THREE.Mesh(mG, M(0xffffff, { map: mT, transparent: true, roughness: .4 })); mund.position.y = -.43; sch.add(mund);
  const traenen = [-1, 1].map(s => { const t = kugel(.07, M(0x6cc8ff, { roughness: .08 }), 0, 0, 0, 1, 1.35, .6); sch.add(t); return t; });
  const blase = kugel(.3, M(0xd8f3ff, { transparent: true, opacity: .5, roughness: .02 }), .12, -.1, .95); blase.castShadow = false; sch.add(blase);
  function face({ lid = .5, lidR = null, lx = 0, ly = 0, brow = 0, by = 0, open = 0, smile = 0, breit = 1, wein = 0, schnarch = 0, sackh = .3 }) {
    augen.forEach((a, i) => a.set({ lid: i && lidR !== null ? lidR : lid, lx, ly, sackh }));
    brauen.forEach((b, i) => { const s = i ? 1 : -1, x = s * .38, y = .455 + by * .1; at(b, x, y, vorn(x, y) + .075, s * .32, 0, s * brow * .5); });
    traenen.forEach((t, i) => { t.visible = wein > 0; const k = (wein * 1.0 + i * .4) % 1, x = (i ? 1 : -1) * .52, y = -.2 - k * .4; t.position.set(x, y, vorn(x, y) + .03); });
    blase.visible = schnarch > 0; blase.scale.setScalar(Math.max(.05, schnarch)); blase.position.set(.12 + .2 * schnarch, -.16, .8 + .22 * schnarch);
    const g = mT.g; g.clearRect(0, 0, 512, 384); g.lineCap = 'round'; const cx = 256, cy = 170;
    if (open > .1) { const w = (92 + 30 * (1 - open)) * breit, h = 24 + 92 * open; g.fillStyle = '#8d4334'; g.beginPath(); g.ellipse(cx, cy, w + 13, h + 13, 0, 0, 2 * PI); g.fill(); g.save(); g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, 2 * PI); g.clip(); g.fillStyle = '#4a0f1c'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#fffaf2'; g.beginPath(); g.roundRect(cx - w * .72, cy - h - 20, w * 1.44, 20 + h * .42, 16); g.fill(); g.fillStyle = '#f0647a'; g.beginPath(); g.ellipse(cx, cy + h * .95, w * .66, h * .6, 0, 0, 2 * PI); g.fill(); g.restore(); }
    else { g.strokeStyle = '#6e3328'; g.lineWidth = 19; g.beginPath(); g.moveTo(cx - 84 * breit, cy - smile * 22); g.quadraticCurveTo(cx, cy + smile * 62, cx + 84 * breit, cy - smile * 22); g.stroke(); }
    mT.needsUpdate = true;
  }
  // Hand i an den Punkt (x,y,z) im Koerperraum; dreh = Drehung der Hand um die Armachse
  function hand(i, x, y, z, { aus = .28, dreh = 0, kipp = 0 } = {}) {
    const a = arme[i], S = V(a.s * .47, 1.2, .02), Z = V(x, y, z), m = S.clone().add(Z).multiplyScalar(.5).add(V(a.s * aus, -.12, -.03)); const c = new THREE.QuadraticBezierCurve3(S, m, Z); a.tube.geometry.dispose(); a.tube.geometry = new THREE.TubeGeometry(c, 18, .185, 14); a.sch.position.copy(S); const d = c.getTangent(1), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); a.hand.position.copy(Z); a.hand.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(kipp, dreh, 0))); a.bund.position.copy(Z); a.bund.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
  const f = { root, body, rumpf, oben, beine, arme, kopf, sch, face, hand, HM };
  f.reset = () => { at(root, 0, 0, 0); root.scale.setScalar(1); root.visible = true; at(body, 0, 0, 0); body.scale.setScalar(1); kopf.rotation.set(0, 0, 0); kopf.scale.setScalar(1); beine.forEach(b => b.rotation.set(0, 0, 0)); arme.forEach(a => a.g.visible = true); rumpf.visible = oben.visible = true; hand(0, -.78, .62, .12, { aus: .12 }); hand(1, .78, .62, .12, { aus: .12 }); };
  f.sitz = () => beine.forEach((b, i) => b.rotation.set(-1.35, 0, 0));
  f.lauf = (p, a = 1) => { beine[0].rotation.x = Math.sin(p) * .7 * a; beine[1].rotation.x = -Math.sin(p) * .7 * a; body.position.y = Math.abs(Math.cos(p)) * .07 * a; body.rotation.z = Math.sin(p) * .05 * a; hand(0, -.72, .68, -.05 - .35 * Math.sin(p) * a, { aus: .14 }); hand(1, .72, .68, -.05 + .35 * Math.sin(p) * a, { aus: .14 }); };
  scene.add(root); return f;
}

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xfff1e4, 0x8a5a86, 1.0), sun = new THREE.DirectionalLight(0xfff0dc, 2.3), kanteL = new THREE.DirectionalLight(0x9a7bff, 1.7), kanteR = new THREE.DirectionalLight(0x3fd9d0, 1.1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 7; { const c = sun.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; c.near = .5; c.far = 40; c.updateProjectionMatrix(); }
scene.add(hemi, sun, sun.target, kanteL, kanteR, kanteL.target, kanteR.target);
const licht = (x = 0, y = 1.6, z = 0) => { sun.position.set(x - 3.5, y + 6, z + 7); sun.target.position.set(x, y, z); kanteL.position.set(x - 5, y + 3, z - 4); kanteL.target.position.set(x, y, z); kanteR.position.set(x + 5, y + 2.5, z - 4); kanteR.target.position.set(x, y, z); };
const look = (px, py, pz, tx, ty, tz, fov = 40) => { cam.position.set(px, py, pz); cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(tx, ty, tz); };
const shake = (t, t0, a, d = .4) => { const k = t - t0; if (k < 0 || k > d) return; const f = a * (1 - k / d) ** 2; cam.position.x += Math.sin(k * 71) * f; cam.position.y += Math.cos(k * 83) * f; };

// ---------- Ausgabe ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out); const og = out.getContext('2d');
function caption(T) {
  const c = TL.caps.find(c => T >= c.t0 && T < c.t1); if (!c || (TL.farben && c.f === 'e')) return; let fs = 104; og.font = `${fs}px Lil`; const full = c.w.map(w => w.x).join(' '), mw = og.measureText(full).width; if (mw > 900) fs *= 900 / mw; og.font = `${fs}px Lil`; const sp = og.measureText(' ').width, b = c.w.map(w => og.measureText(w.x).width); let x = W / 2 - (b.reduce((a, q) => a + q, 0) + sp * (b.length - 1)) / 2;
  og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; c.w.forEach((w, i) => { if (T >= w.t - .02) { const k = mix(.72, 1, E.back(clamp((T - w.t + .035) / .11))); og.save(); og.translate(x + b[i] / 2, c.y || 1385); og.scale(k, k); og.lineWidth = fs * .27; og.strokeStyle = '#150d1f'; og.strokeText(w.x, 0, fs * .05); og.fillStyle = TL.farben ? ({ o: '#ffd23f', m: '#a9e4ff' }[c.f] || '#fff') : c.q ? '#ffe23d' : '#fff'; og.fillText(w.x, 0, 0); og.restore(); } x += b[i] + sp; });
}
const tief = document.createElement('canvas'); tief.width = W / 2; tief.height = H / 2; const tg = tief.getContext('2d');
// pose(t) stellt die Szene und gibt { blur, hinten:[Gruppen] } zurueck: diese Gruppen werden unscharf gezeichnet.
function start(pose) {
  window.frame = (T, q = .93) => {
    const o = pose(T) || {}; og.fillStyle = '#2b2140'; og.fillRect(0, 0, W, H);
    if (o.blur) {
      const vis = o.vorne.map(g => g.visible); o.vorne.forEach(g => g.visible = false); R.render(scene, cam); tg.filter = `blur(${o.blur / 2}px)`; tg.drawImage(R.domElement, 0, 0, W / 2, H / 2); og.drawImage(tief, -8, -14, W + 16, H + 28);
      o.vorne.forEach((g, i) => g.visible = vis[i]); const hv = o.hinten.map(g => g.visible); o.hinten.forEach(g => g.visible = false); R.render(scene, cam); og.drawImage(R.domElement, 0, 0); o.hinten.forEach((g, i) => g.visible = hv[i]);
    } else { R.render(scene, cam); og.drawImage(R.domElement, 0, 0); }
    if (o.nach) o.nach(og); caption(T); return out.toDataURL('image/jpeg', q);
  };
  window.SHOTS = TL.R; window.ready = true;
}
const laut = (wer, T) => clamp((TL.env[wer] || [])[Math.round(T * TL.fps)] || 0);
export { THREE, TL, W, H, PI, clamp, mix, E, seg, rnd, V, R, scene, cam, M, mesh, box, cyl, kugel, kapsel, ring, grp, at, canvasTex, bild, text, makeAuge, makeFigur, vorn, licht, hemi, sun, kanteL, kanteR, look, shake, start, laut };
