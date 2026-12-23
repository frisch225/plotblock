// Folge 2: Kubi steht im Spiegel. Die Glasebene liegt bei z = 0: vorn (z > 0) Kubis Bad, dahinter dasselbe Bad gespiegelt.
import * as KIT from '/engine/kit.js';
const { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, makeKubi, reset, walk, breathe, sit, dust, puff, LOOP, look, shake, blinkAt, start, mund } = KIT;

const basic = c => new THREE.MeshBasicMaterial({ color: c });
function towelTex() { // "KUBI" verkehrt herum: in Kubis Welt steht alles spiegelverkehrt
  return canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = '#ff7a2f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.fillRect(0, h * .72, w, 46); g.fillRect(0, h * .84, w, 46);
    g.translate(w, 0); g.scale(-1, 1); g.fillStyle = '#fff'; g.font = '190px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KUBI', w / 2, h * .42);
  });
}
const tT = towelTex(), fars = [], doors = [], handles = [], glows = [];
function room() { // lokal: Glas bei z = 0, Raum bis z = 6
  const G = new THREE.Group(), wall = M(0x8fd3e8), tile = M(0xffffff), a = M(0xf4fbff), b = M(0x7cc6de);
  for (const [mat, odd] of [[a, 0], [b, 1]]) {
    const l = []; for (let x = -4; x < 4; x++) for (let z = 0; z < 7; z++) if (((x + z) & 1) === odd) l.push([x + .5, z + .5]);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.98, .2, .98), mat, l.length), m = new THREE.Matrix4();
    l.forEach(([x, z], i) => im.setMatrixAt(i, m.makeTranslation(x, -.1, z))); im.receiveShadow = true; im.frustumCulled = false; G.add(im);
  }
  G.add(box(.3, 6, 7, wall, -3.4, 3, 3.2, 0), box(.3, 6, 7, wall, 3.4, 3, 3.2, 0));
  const F = new THREE.Group(); G.add(F); fars.push(F);
  F.add(box(2.6, 6, .3, wall, -2.0, 3, 6.15, 0), box(1.4, 6, .3, wall, 2.75, 3, 6.15, 0), box(2.8, 2.6, .3, wall, .7, 4.7, 6.15, 0));
  // Tuer
  const d = new THREE.Group(); d.position.set(-.62, 0, 6.05); d.add(box(2.56, 3.36, .14, 0xff6f91, 1.3, 1.68, 0, .05), box(1.9, 1.1, .06, 0xff8fab, 1.3, 2.45, -.08, .04), box(1.9, 1.1, .06, 0xff8fab, 1.3, 1.0, -.08, .04));
  const h = new THREE.Group(); h.position.set(2.25, 1.72, -.14); h.add(box(.42, .12, .12, 0xffd23f, -.14, 0, -.06, .04), box(.16, .3, .06, 0xffd23f, 0, 0, 0, .03)); d.add(h); F.add(d); doors.push(d); handles.push(h);
  F.add(box(.18, 3.5, .4, tile, -.72, 1.75, 6.0, .03), box(.18, 3.5, .4, tile, 2.06, 1.75, 6.0, .03), box(2.96, .2, .4, tile, .67, 3.5, 6.0, .03));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(3, 4, .05), basic(0xfff2b8)); gl.position.set(.7, 1.9, 7.4); F.add(gl); glows.push(gl);
  // Handtuch an der Rueckwand und neben dem Spiegel
  const tw = (x, y, z, ry, s) => { const g = new THREE.Group(); g.add(box(1.15, .08, .08, 0xc9d0dc, 0, .72, .05, .03), box(.98, 1.26, .07, 0xff7a2f, 0, .1, .04, .03)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.98, 1.24), M(0xffffff, { map: tT })); p.position.set(0, .1, .082); g.add(p); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); return g; };
  F.add(tw(-1.75, 2.35, 5.9, Math.PI, 1.05));
  // Regal, Pflanze, Matte, Ente
  G.add(box(2.4, .06, 1.3, 0xff8fab, 0, .03, 1.5, .03), box(1.0, .1, .4, 0xffffff, 2.7, 2.5, 4.6, .03), box(.3, .3, .3, 0xffd23f, 2.55, 2.7, 4.6, .1), box(.2, .2, .2, 0xffd23f, 2.55, 2.92, 4.5, .07));
  G.add(cyl(.26, .2, .44, 0xffffff, -2.6, .22, 5.2)); for (let i = 0; i < 6; i++) { const l = box(.16, .9, .1, i % 2 ? 0x3fae5a : 0x57c873, -2.6 + Math.cos(i) * .16, .9, 5.2 + Math.sin(i) * .16, .05); l.rotation.set(Math.sin(i) * .4, 0, -Math.cos(i) * .4); G.add(l); }
  // Zugschnur der Lampe
  const cord = [box(.03, 3.2, .03, 0xffffff, .98, 4.3, 1.15, 0), box(.13, .2, .13, 0xffd23f, .98, 2.66, 1.15, .05)]; cord.forEach(c => c.castShadow = false); F.add(...cord);
  return G;
}
const ours = room(), theirs = room(); theirs.scale.z = -1; scene.add(ours, theirs);

// ---------- Spiegelwand ----------
const wallG = new THREE.Group(); scene.add(wallG);
{
  const w = M(0x9adcee), hx = 1.3, y0 = 1.25, y1 = 3.6;
  const seg4 = (x0, x1, a, b) => wallG.add(box(x1 - x0, b - a, .12, w, (x0 + x1) / 2, (a + b) / 2, 0, 0));
  seg4(-3.3, -hx, 0, 6); seg4(hx, 3.3, 0, 6); seg4(-hx, hx, 0, y0); seg4(-hx, hx, y1, 6);
  const fr = 0xffd23f; wallG.add(box(.16, y1 - y0 + .32, .26, fr, -hx - .02, (y0 + y1) / 2, 0, .05), box(.16, y1 - y0 + .32, .26, fr, hx + .02, (y0 + y1) / 2, 0, .05), box(hx * 2 + .2, .16, .26, fr, 0, y0 - .02, 0, .05), box(hx * 2 + .2, .16, .26, fr, 0, y1 + .02, 0, .05));
  for (const s of [1, -1]) { // Waschbecken auf beiden Seiten
    wallG.add(box(1.5, .3, .62, 0xffffff, 0, .92, s * .38, .1), box(1.1, .04, .4, 0xbfe6f2, 0, 1.075, s * .4, .02), box(.12, .3, .12, 0xb8c2d0, 0, 1.2, s * .16, .04), box(.1, .08, .26, 0xb8c2d0, 0, 1.33, s * .25, .03), cyl(.2, .26, .8, 0xffffff, 0, .4, s * .36));
    wallG.add(cyl(.1, .09, .22, 0xff6f91, .58, 1.18, s * .36), box(.24, .1, .16, 0xff8fab, -.56, 1.12, s * .38, .04));
  }
  const g = new THREE.Group(); g.position.set(-2.0, 2.45, .08); g.add(box(1.0, .08, .08, 0xc9d0dc, 0, .72, .05, .03), box(.9, 1.2, .06, 0xff7a2f, 0, .1, .04, .03));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.18), M(0xffffff, { map: tT })); p.position.set(0, .1, .075); g.add(p); wallG.add(g);
}
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.35), new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide })); glass.position.set(0, 2.42, .01); scene.add(glass);
const shineM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false }); const shine = new THREE.Group();
[[-.5, .26], [-.1, .1]].forEach(([x, w]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.0), shineM); m.position.set(x, 2.45, .03); m.rotation.z = -.35; shine.add(m); }); scene.add(shine);
// beschlagenes Glas mit Schrift
const FW = 1024, FH = 926, fogT = canvasTex(FW, FH, () => { });
const fog = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.35), new THREE.MeshBasicMaterial({ map: fogT, transparent: true, depthWrite: false })); fog.position.set(0, 2.42, .04); scene.add(fog);
let fogK = -1;
function drawFog(a, prog) {
  const k = a * 1000 + prog; if (k === fogK) return; fogK = k; const g = fogT.g; g.clearRect(0, 0, FW, FH); g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(FW / 2, FH / 2, 60, FW / 2, FH / 2, 700 * a + 61); gr.addColorStop(0, `rgba(236,247,252,${.93 * a})`); gr.addColorStop(.75, `rgba(228,243,250,${.9 * a})`); gr.addColorStop(1, 'rgba(228,243,250,0)'); g.fillStyle = gr; g.fillRect(0, 0, FW, FH);
  const L = ['DU', 'KOMMST', 'ZU SPÄT']; let n = prog * 15; g.textBaseline = 'middle'; g.font = '205px Mark';
  L.forEach((s, i) => { const p = clamp(n / s.length); n -= s.length; if (p <= 0) return; const w = g.measureText(s).width, x = (FW - w) / 2, y = 180 + i * 255;
    g.save(); g.beginPath(); g.rect(0, 0, x + w * p + (p >= 1 ? 60 : 0), FH); g.clip(); g.globalCompositeOperation = 'destination-out'; g.fillText(s, x, y); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(24,42,84,.92)'; g.fillText(s, x, y);
    g.fillStyle = 'rgba(24,42,84,.6)'; if (p >= 1) for (let d = 0; d < 3; d++) g.fillRect(x + w * (.2 + d * .3), y + 70, 9, 40 + 50 * rnd(i * 3 + d)); g.restore(); });
  fogT.needsUpdate = true;
}

// ---------- Licht ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0xcfe8f5, 1.7), sun = new THREE.DirectionalLight(0xfff4e0, 2.0);
sun.position.set(-2.5, 8, 8); sun.target.position.set(0, 0, -.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8, near: 1, far: 24 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
const fill = new THREE.DirectionalLight(0xfff6ea, 1.5); fill.position.set(-1, 3, -8); fill.target.position.set(0, 1.5, 0); scene.add(hemi, sun, sun.target, fill, fill.target);

// ---------- Figuren ----------
const K = makeKubi(false), Z = makeKubi(false); scene.add(K.root, Z.root);
const foam = new THREE.Group(); [[-.3, .1, .2], [-.12, .05, .26], [.1, .06, .24], [.29, .11, .18], [.02, -.04, .2], [-.2, .2, .12]].forEach(([x, y, s]) => foam.add(box(s, s * .8, .14, 0xffffff, x, y, .56, .07))); K.neck.add(foam);
const brush = new THREE.Group(); brush.add(box(.08, .8, .08, 0x40c4ff, 0, 0, 0, .03), box(.1, .2, .14, 0xffffff, 0, .42, .05, .03)); brush.position.set(0, -.6, .2); brush.rotation.x = 1.3; K.arms[0].add(brush);
const soap = box(.4, .16, .26, 0xff8fab, 0, 0, 0, .07); scene.add(soap);

const SH = TL.S;
const CLICK = 26.0, ON = 27.12;
const TX = { reach: 0 };
// Tanzbewegungen: identisch fuer beide, der Falsche kommt immer zu spaet
function moves(c, t) {
  const b = (a, d = .5) => Math.max(0, seg(t, a, a + .14, E.back) - seg(t, a + d - .12, a + d));
  const up = (i, v) => { c.arms[i].rotation.z += (i ? 1 : -1) * 2.5 * v; };
  up(1, b(17.75)); up(0, b(18.25)); const q = b(18.75, .45); up(0, q); up(1, q);
  const sq = b(19.2, .4); c.body.position.y -= .32 * sq; c.legs.forEach((l, i) => { l.rotation.x = -1.1 * sq; l.scale.y = 1 - .3 * sq; }); c.arms.forEach(a => a.rotation.x -= 1.4 * sq);
  c.root.rotation.y += 6.283 * seg(t, 19.6, 20.0, E.lin);
  if (t > 20.05) { const s = Math.sin((t - 20.05) * 17), a = seg(t, 20.05, 20.15); c.arms[0].rotation.z -= a * (1.3 + s); c.arms[1].rotation.z += a * (1.3 - s); c.legs[0].rotation.x = s * .7 * a; c.legs[1].rotation.x = -s * .7 * a; c.body.position.y += Math.abs(s) * .22 * a; c.neck.rotation.z = s * .2 * a; }
}
function pose(t, T) {
  let sh = 0; while (sh < SH.length - 2 && t >= SH[sh + 1] - 1e-4) sh++;
  const mk = mund('k', T), mo = mund('o', T); reset(K); reset(Z); Z.root.visible = false; dust.visible = false; soap.visible = false; wallG.visible = glass.visible = shine.visible = true; fog.visible = false; foam.visible = true; brush.visible = true;
  doors.forEach(d => d.rotation.y = 0); handles.forEach(h => h.rotation.z = 0); glows.forEach(g => g.visible = false);
  let light = 1; const inside = (p = 0, dx = 0) => look(dx, 2.15, mix(-4.5, -4.0, p), dx, 2.0, .6, 45);
  let fk = { smile: -.4, open: mk, wide: .5, browY: .6, blink: blinkAt(t, [6.9, 24.8]) }, fz = { smile: -.1, open: mo, lid: .42, blink: blinkAt(t, [11.4, 14.6, 23.3]) };
  // Kubis Hand am Glas
  const hands = (a = 1) => { K.arms[0].rotation.set(-2.0 * a, 0, -.22); K.arms[1].rotation.set(-2.0 * a, 0, .22); };

  if (sh === 0 || sh === 13) { // leerer Spiegel, endet genau im ersten Bild
    const u = sh === 13 ? t - LOOP : t; const wake = seg(u, -.42, -.05, E.back);
    K.root.position.set(.72, 0, 1.35); K.root.rotation.y = mix(-2.5, -.72, wake);
    K.arms[1].rotation.set(mix(-1.2, -.5, wake), 0, mix(.1, 1.2, wake)); K.arms[0].rotation.set(mix(-1.9, -1.15, wake), 0, -.35 - .5 * wake);
    const j = u > -.05 ? 1 : 0; K.body.position.y = Math.abs(Math.sin(u * 10)) * .09 * j; K.arms[1].rotation.z += Math.sin(u * 20) * .16 * j; K.neck.rotation.y = mix(0, -.05, wake) + Math.sin(u * 9) * .1 * j; K.neck.rotation.z = Math.sin(u * 7) * .07 * j;
    fk = { ...fk, open: Math.max(mk, u >= 0 && u < .1 ? .3 : 0, u < 0 ? .3 * wake : 0), wide: wake, brow: -.4 * wake, sweat: u > .5 ? seg(u, .5, 2, E.lin) : 0, lx: key(u, [[1.3, 0], [1.5, .9]]) };
    const p = seg(u, -1, 2, E.lin); look(mix(-.95, -.8, p), 2.3, mix(7.2, 6.5, p), mix(.2, .28, p), 2.0, .2, 45); if (sh === 0) shake(t, 0, .05, .4);
  } else if (sh === 1) { // das Glas beschlaegt, jemand schreibt
    fog.visible = true; drawFog(seg(t, 2.0, 2.45, E.out), seg(t, 2.4, 4.1, E.lin)); K.root.position.set(1.84, 0, 1.45); K.root.rotation.y = Math.PI + .45; K.neck.rotation.z = Math.sin(t * 3) * .05; hands(.35);
    const p = seg(t, 2, 4.6, E.lin); look(.12, 2.4, mix(6.6, 6.1, p), .1, 2.25, 0, 45);
  } else if (sh === 2) { // Kubi liest
    K.root.position.set(0, 0, 1.0); K.root.rotation.y = Math.PI; hands(key(t, [[4.6, .9], [5.6, .9], [6.0, .2]])); breathe(K, t); shine.visible = false;
    K.neck.rotation.z = key(t, [[4.7, 0], [5.0, .16, E.back], [5.9, .16], [6.15, -.16, E.back]]); K.neck.rotation.x = .04;
    fk = { ...fk, lx: key(t, [[4.6, -.8], [5.2, .8], [5.6, 0]]), ly: -.2, brow: -.35, sweat: seg(t, 5, 7.4, E.lin) }; inside(seg(t, 4.6, 7.4, E.lin));
  } else if (sh === 3) { // die Klinke, nur im Spiegel
    const fl = [7.55, 7.78, 8.02, 9.0].some(a => t > a && t < a + .09); light = fl ? .28 : .78;
    K.root.position.set(1.5, 0, 1.3); K.root.rotation.y = Math.PI + .1; K.body.position.x = Math.sin(t * 55) * .012; K.neck.rotation.y = -.15; K.arms.forEach((a, i) => a.rotation.x = -.5);
    handles[1].rotation.z = -.75 * (seg(t, 7.95, 8.1) - seg(t, 8.3, 8.4) + seg(t, 8.95, 9.1)); doors[1].rotation.y = .95 * seg(t, 9.3, 10.1, E.io); glows[1].visible = t > 9.25;
    const p = seg(t, 7.4, 10.1, E.io); look(mix(0, .22, p), mix(2.3, 2.15, p), mix(4.7, 2.7, p), mix(.05, .42, p), mix(2.25, 1.95, p), -3, 45); shine.visible = false;
  } else if (sh === 4) { // der andere schlurft herein
    Z.root.visible = true; doors[1].rotation.y = 1.5; glows[1].visible = true; const g = seg(t, 9.9, 11.5, E.io); Z.root.position.set(mix(.75, 0, g), 0, mix(-5.4, -1.05, g)); walk(Z, g * 13, (1 - seg(t, 11.3, 11.5)) * .55); Z.neck.rotation.x = .16 * (1 - seg(t, 11.4, 11.7)); Z.neck.rotation.z = Math.sin(t * 6) * .08;
    K.root.position.set(1.5, 0, 1.4); K.root.rotation.y = Math.PI + .45; K.body.position.x = Math.sin(t * 50) * .012; light = mix(.8, 1, g);
    fz = { ...fz, lid: .55, ly: t < 11.45 ? .5 : 0 }; look(.1, 2.2, mix(4.6, 4.3, g), .06, 2.05, 0, 45); shine.visible = false;
  } else if (sh === 5) { // wer bist du denn?
    K.root.position.set(0, 0, 1.15); K.root.rotation.y = Math.PI; K.arms[1].rotation.set(key(t, [[11.95, -.4], [12.2, -1.75, E.back]]), 0, -.05); K.neck.rotation.z = key(t, [[12, 0], [12.25, -.17, E.back]]); K.body.position.x = Math.sin(t * 50) * .01;
    fk = { ...fk, wide: 1, brow: -.3 }; inside(seg(t, 11.9, 13.2, E.lin) * .5 + .3); shine.visible = false;
  } else if (sh === 6) { // Ich bin Kubi.
    Z.root.visible = true; Z.root.position.set(0, 0, -1.0); breathe(Z, t); K.root.visible = false; Z.neck.rotation.z = key(t, [[13.3, 0], [13.8, .08], [14.7, -.06]]); const p2 = seg(t, 14.75, 15.0, E.back); Z.arms[1].rotation.set(-1.5 * p2, 0, .1 - .2 * p2); Z.arms[0].rotation.set(key(t, [[13.5, 0], [13.75, -.9, E.back], [14.5, -.9], [14.7, 0]]), 0, key(t, [[13.5, -.1], [13.75, .5], [14.5, .5], [14.7, -.1]]));
    const p = seg(t, 13.2, 15.8, E.lin); look(0, 2.12, mix(3.5, 2.7, p), 0, 2.02, -1, 45); shine.visible = false;
  } else if (sh === 7) { // Schock, Handtuch hinter ihm
    K.root.position.set(.16, 0, 1.3); K.root.rotation.y = Math.PI; const z = seg(t, 15.8, 16.05, E.out); K.neck.rotation.x = -.05; K.arms.forEach((a, i) => a.rotation.set(-2.5 * seg(t, 16.35, 16.6, E.back), 0, (i ? -1 : 1) * .25)); K.neck.rotation.y = key(t, [[16.45, 0], [16.6, .75], [17.0, .75], [17.15, 0]]);
    fk = { ...fk, open: Math.max(mk, seg(t, 16.0, 16.2) * .85), wide: 1, browY: 1, brow: -.3, lx: key(t, [[16.4, 0], [16.55, .9], [17.0, .9], [17.15, 0]]) };
    look(mix(0, -.1, z), 2.2, mix(-5.2, -3.7, z), mix(-.02, -.12, z), 2.1, 1.5, 45); shake(t, 15.95, .09, .35); shine.visible = false; wallG.visible = false; glass.visible = false;
  } else if (sh === 8) { // Bildteilung: Nachmachen
    Z.root.visible = true; wallG.visible = glass.visible = shine.visible = false; Z.root.position.set(0, 0, -1.6); K.root.position.set(0, 0, 1.6); K.root.rotation.y = Math.PI;
    const lag = key(t, [[17.5, .16], [19.6, .24], [20.6, .34]]); moves(Z, t); fz = { ...fz, lid: .5, smile: 0 }; brush.visible = false;
    const fall = seg(t, 20.72, 21.0, E.out); if (t < 20.72) moves(K, t - lag);
    else { const a = seg(t, 20.72, 21.05, E.io); K.root.position.y = .9 * Math.sin(Math.PI * a) ; K.body.rotation.x = -1.45 * a; K.body.position.y = -.1 * a + .1; K.arms[0].rotation.z = -2.4; K.arms[1].rotation.z = 2.4; K.legs[0].rotation.x = -.9 * fall + .3 * Math.sin(t * 20); K.legs[1].rotation.x = -.5 * fall; }
    soap.visible = t > 20.3; soap.position.set(mix(.2, 1.9, seg(t, 20.72, 21.15, E.out)), .1 + .6 * Math.sin(Math.PI * seg(t, 20.72, 21.15)), 1.3); soap.rotation.y = t * 14;
    fk = { ...fk, open: t > 20.72 ? .9 : .25 + .2 * Math.abs(Math.sin(t * 7)), wide: 1, sweat: ((t * 1.6) % 1), lx: Math.sin(t * 9) * .7, brow: -.4 };
  } else if (sh === 9) { // Schon wieder zu spaet
    Z.root.visible = true; Z.root.position.set(0, 0, -.95); K.root.visible = false; Z.arms[0].rotation.set(-.5, 0, .75); Z.arms[1].rotation.set(-.5, 0, -.75); Z.neck.rotation.x = .16; Z.neck.rotation.z = Math.sin(t * 7) * .1; breathe(Z, t);
    fz = { ...fz, lid: .3, brow: .8, smile: -.8, ly: .7 }; const p = seg(t, 21.4, 23.2, E.lin); look(0, 2.2, mix(3.4, 2.9, p), 0, 2.02, -1, 45); shine.visible = false;
  } else if (sh === 10) { // Hand an die Schnur
    Z.root.visible = true; Z.root.position.set(.12, 0, -1.15); const p = seg(t, 23.75, 24.05, E.back); Z.arms[1].rotation.set(-.35 * p, 0, .1 + 2.6 * p); Z.neck.rotation.z = -.06; Z.neck.rotation.y = .1; breathe(Z, t);
    K.root.visible = false; fz = { ...fz, lid: .45, smile: .7, lx: key(t, [[23.7, 0], [23.9, .8], [24.2, .8], [24.35, 0]]) }; look(.18, 2.25, 3.9, .22, 2.1, -1, 45); shine.visible = false;
  } else if (sh === 11 || sh === 12) { // Nein, warte!
    K.root.position.set(0, 0, .95); K.root.rotation.y = Math.PI; hands(1); K.arms.forEach(a => a.rotation.x += Math.sin(t * 24) * .12); K.neck.rotation.z = Math.sin(t * 15) * .08; fk = { ...fk, wide: 1, brow: -.7, browY: 1, sweat: seg(t, 24.9, 26.1, E.lin), blink: 0 }; inside(.6 + .4 * seg(t, 24.9, 26.1, E.lin)); shine.visible = false;
  }
  hemi.intensity = 1.95 * light; sun.intensity = 2.1 * light; fill.intensity = 1.5 * light; scene.background = new THREE.Color(0x8fd3e8).multiplyScalar(light);
  fars[0].visible = cam.position.z < 0; K.face(fk); Z.face(fz);
}
function bild(t) {
  if (t < 17.5 || t >= 21.4 - 1e-4) { cam.aspect = W / H; return false; }
  R.setScissorTest(true); cam.aspect = W / (H / 2);
  const view = (y, me, other, z) => { R.setViewport(0, y, W, H / 2); R.setScissor(0, y, W, H / 2); me.root.visible = true; other.root.visible = false; look(0, 2.0, z * 3.9, 0, 1.68, -z * 1.6, 42); fars[0].visible = z < 0; if (z < 0) shake(t, 21.03, .14, .3); R.render(scene, cam); };
  soap.visible = false; view(H / 2, Z, K, 1); soap.visible = t > 20.3; view(0, K, Z, -1);
  R.setScissorTest(false); R.setViewport(0, 0, W, H); cam.aspect = W / H; return true;
}
function nach(g, t) {
  if (t >= 17.5 && t < 21.4 - 1e-4) { g.fillStyle = '#ffd23f'; g.fillRect(0, H / 2 - 9, W, 18);
    const tag = (s, y, c) => { g.save(); g.font = '62px Lil'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 60; g.translate(W / 2, y); g.rotate(-.02); g.fillStyle = '#1b1230'; g.beginPath(); g.roundRect(-w / 2, -50, w, 100, 26); g.fill(); g.fillStyle = c; g.fillText(s, 0, 4); g.restore(); };
    tag('DER ECHTE', 130, '#ffd23f'); tag('DAS SPIEGELBILD', H / 2 + 95, '#ffffff'); }
  if (t >= CLICK && t < ON) { // dunkel, nur Augen
    g.fillStyle = '#07060f'; g.fillRect(0, 0, W, H); const bl = [26.42, 26.78].some(b => t > b && t < b + .1) || t < 26.12; const lx = key(t, [[26.45, 0], [26.55, -26], [26.7, -26], [26.8, 26], [26.95, 26]]);
    if (!bl) for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(W / 2 + s * 130 - 62, 800, 124, 150, 34); g.fill(); g.fillStyle = '#2a1b3d'; g.beginPath(); g.roundRect(W / 2 + s * 130 - 30 + lx, 838, 60, 74, 18); g.fill(); }
  }
}
start(pose, { bild, nach, blitz: [15.95] });
