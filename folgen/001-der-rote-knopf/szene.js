import * as KIT from '/engine/kit.js';
const { THREE, TL, clamp, E, seg, mix, key, rnd, scene, M, box, cyl, canvasTex, makeSign, makeKubi, reset, walk, breathe, sit, dust, dm, puff, LOOP, look, shake, blinkAt, start, mund, cam } = KIT;
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- top room ----------
const top = new THREE.Group(); scene.add(top);
{
  const a = M(0xffe08a), b = M(0xffc84f), g = new RoundedBoxGeometry(.98, .3, .98, 2, .03);
  const ia = [], ib = [];
  for (let x = -6; x < 6; x++) for (let z = -5; z < 7; z++) { if (x >= -2 && x < 0 && z >= -1 && z < 1) continue; ((x + z) & 1 ? ia : ib).push([x + .5, z + .5]); }
  for (const [mat, l] of [[a, ia], [b, ib]]) {
    const im = new THREE.InstancedMesh(g, mat, l.length); const m = new THREE.Matrix4();
    l.forEach(([x, z], i) => im.setMatrixAt(i, m.makeTranslation(x, -.15, z))); im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; top.add(im);
  }
  const wall = M(0x59c9e8), stripe = M(0x43b4d8), base = M(0xffffff);
  // back wall with door hole x[-2.2,-.2]
  top.add(box(3.8, 8, .3, wall, -4.1, 4, -4.65, 0), box(6.2, 8, .3, wall, 2.9, 4, -4.65, 0), box(2, 4.6, .3, wall, -1.2, 5.7, -4.65, 0));
  for (let i = 0; i < 6; i++) { const x = .45 + i * .95; top.add(box(.42, 8, .06, stripe, x, 4, -4.48, 0)); if (i < 4) top.add(box(.42, 8, .06, stripe, -2.85 - i * .95, 4, -4.48, 0)); }
  top.add(box(.3, 8, 12, wall, -6, 4, 1, 0), box(.3, 8, 12, wall, 6, 4, 1, 0), box(5.7, .35, .16, base, 2.75, .18, -4.44, .03), box(3.6, .35, .16, base, -4.1, .18, -4.44, .03));
  // door frame + bright corridor
  top.add(box(.22, 3.5, .5, 0xffffff, -2.25, 1.72, -4.5, .04), box(.22, 3.5, .5, 0xffffff, -.15, 1.72, -4.5, .04), box(2.32, .24, .5, 0xffffff, -1.2, 3.5, -4.5, .04));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4), new THREE.MeshBasicMaterial({ color: 0xfff6cf })); glow.position.set(-1.2, 1.9, -6.2); top.add(glow);
  top.add(box(2.4, .3, 1.8, 0xffe9a8, -1.2, -.15, -5.6, 0));
}
const door = new THREE.Group(); door.position.set(-2.12, 0, -4.5); top.add(door);
door.add(box(1.86, 3.34, .14, 0xff6f91, .94, 1.7, 0, .05), box(1.3, 1.1, .06, 0xff8fab, .94, 2.45, .08, .04), box(1.3, 1.1, .06, 0xff8fab, .94, 1.0, .08, .04), box(.2, .2, .24, 0xffd23f, 1.66, 1.68, .12, .08));
// pedestal and button
top.add(cyl(.74, .86, .8, 0x8b93a7, 1, .4, 0, 40), cyl(.8, .8, .14, 0xf4c21d, 1, .83, 0, 40));
for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; const s = box(.18, .15, .04, 0x22252f, 1 + Math.sin(an) * .795, .83, Math.cos(an) * .795, 0); s.rotation.y = an; top.add(s); }
const btnMat = M(0xf0202e, { emissive: 0x500008 }), btn = cyl(.56, .62, .34, btnMat, 1, 1.07, 0, 48); top.add(btn);
const btnTop = cyl(.42, .56, .08, btnMat, 0, .2, 0, 48); btn.add(btnTop);
const shine = box(.2, .02, .1, new THREE.MeshBasicMaterial({ color: 0xffb0b5 }), -.12, .245, .16, 0); shine.castShadow = false; btn.add(shine);
// sign on post
const signT = ['NICHT', 'DRÜCKEN!'];
const sign = makeSign(2.1, 1.26, signT); sign.position.set(.95, 2.95, -1.2); top.add(sign, box(.18, 2.4, .14, 0x9a6233, .95, 1.15, -1.28, .03));
// trapdoor
const flapL = new THREE.Group(), flapR = new THREE.Group(); flapL.position.set(-2, 0, 0); flapR.position.set(0, 0, 0); top.add(flapL, flapR);
const fa = M(0xffe08a), fb = M(0xffc84f);
flapL.add(box(.98, .12, .98, fb, .5, -.06, -.5, .03), box(.98, .12, .98, fa, .5, -.06, .5, .03));
flapR.add(box(.98, .12, .98, fa, -.5, -.06, -.5, .03), box(.98, .12, .98, fb, -.5, -.06, .5, .03));
const pit = M(0x1c1430); top.add(box(2.1, 7, .1, pit, -1, -3.8, -1.06, 0), box(.1, 7, 2.1, pit, -2.06, -3.8, 0, 0), box(.1, 7, 2.1, pit, .06, -3.8, 0, 0), box(2.1, .1, 2.1, 0x0c0818, -1, -7, 0, 0));
const topL = new THREE.Group(); scene.add(topL);
{
  topL.add(new THREE.HemisphereLight(0xffffff, 0xffd9a0, 1.75));
  const d = new THREE.DirectionalLight(0xfff2dc, 2.3); d.position.set(4, 9, 7); d.target.position.set(0, 0, -1); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -7, right: 7, top: 8, bottom: -7, near: 1, far: 26 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; d.shadow.radius = 4; topL.add(d, d.target);
}

// ---------- cellar ----------
const CX = 100, cel = new THREE.Group(); cel.position.x = CX; scene.add(cel);
{
  const brick = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#2a2050'; g.fillRect(0, 0, w, w);
    for (let r = 0; r < 12; r++) for (let c = -1; c < 7; c++) { const v = rnd(r * 17 + c * 3 + (r % 2)); g.fillStyle = `hsl(${254 + v * 14} 38% ${31 + v * 7}%)`; g.beginPath(); g.roundRect(c * 160 + (r % 2) * 80 + 5, r * 85.3 + 5, 150, 75, 10); g.fill(); }
  }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  const bw = (w, h) => { const t = brick.clone(); t.repeat.set(w / 5, h / 5); t.needsUpdate = true; return M(0xffffff, { map: t }); };
  cel.add(box(13, 9, .3, bw(13, 9), 0, 4.5, -3.15, 0));
  const l = box(12, 9, .3, bw(12, 9), -5, 4.5, 2, 0); l.rotation.y = Math.PI / 2; const r = box(12, 9, .3, bw(12, 9), 5, 4.5, 2, 0); r.rotation.y = -Math.PI / 2; cel.add(l, r);
  for (let i = 0; i < 12; i++) cel.add(box(.94, .2, 12, i % 2 ? 0x8a5a3a : 0x7a4e33, -5.2 + i * .96, -.1, 2, .02));
  // sign wall
  [['NICHT', 'DRÜCKEN!'], ['BITTE', 'NICHT!'], ['LASS ES!'], ['WIRKLICH', 'NICHT!'], ['NEIN!'], ['ERNSTHAFT?!'], ['FINGER', 'WEG!'], ['NICHT!!!'], ['HALLO?!', 'NEIN!'], ['STOPP!'], ['NICHT', 'DRÜCKEN!'], ['AUFHÖREN!']].forEach((L, i) => {
    const c = i % 4, row = Math.floor(i / 4), s = makeSign(1.5, L.length > 1 ? .95 : .62, L, 1, ['#d81f2a', '#2457c5', '#d81f2a', '#15803d'][(i * 3 + row) % 4]);
    s.position.set(-2.75 + c * 1.83 + (row % 2) * .2, 1.75 + row * 1.25 + rnd(i) * .16, -2.92); s.rotation.z = (rnd(i + 9) - .5) * .26; cel.add(s);
  });
  // stack of blanks and paint cans
  for (let i = 0; i < 6; i++) { const s = box(1.5, .1, .95, i % 2 ? 0xfff1d0 : 0xb87b45, -3, .06 + i * .11, -1.9, .02); s.rotation.y = (rnd(i) - .5) * .4; cel.add(s); }
  [[2.95, -1.9, 0xe02a35], [3.45, -1.5, 0x2f6fe0], [3.05, -1.2, 0xffc933]].forEach(([x, z, c]) => cel.add(cyl(.26, .26, .5, 0xc9d0dc, x, .25, z), cyl(.23, .23, .03, c, x, .505, z)));
  // exit
  cel.add(box(.12, 3.3, 1.7, new THREE.MeshBasicMaterial({ color: 0xc9ffd9 }), 4.82, 1.65, .4, 0));
  const ex = makeSign(1.7, .5, ['FEIERABEND'], 1, '#15803d'); ex.position.set(4.7, 3.7, .4); ex.rotation.y = -Math.PI / 2; cel.add(ex);
}
// easel
const easel = new THREE.Group(); cel.add(easel); easel.position.set(.78, 0, -.25); easel.scale.setScalar(.88);
const work = makeSign(2.0, 1.2, signT, 0); work.position.set(0, 1.72, .1); work.rotation.x = -.08; easel.add(work);
easel.add(box(.12, 2.5, .1, 0x9a6233, -.6, 1.2, -.05, .02), box(.12, 2.5, .1, 0x9a6233, .6, 1.2, -.05, .02), box(2.1, .1, .3, 0x9a6233, 0, 1.03, .12, .02));
const can = new THREE.Group(); can.add(cyl(.2, .2, .36, 0xc9d0dc, 0, .18, 0), cyl(.17, .17, .02, 0xe02a35, 0, .365, 0)); can.position.set(-1.35, 0, .1); easel.add(can);
const brush = new THREE.Group(); brush.add(box(.07, .62, .07, 0xd89a55, 0, 0, 0, .02), box(.12, .1, .1, 0xc9d0dc, 0, .34, 0, .02), box(.13, .2, .09, 0xe02a35, 0, .47, 0, .03));
const lamp = new THREE.Group(); lamp.position.set(.2, 7.6, .8); cel.add(lamp);
lamp.add(box(.04, 2.6, .04, 0x1b1530, 0, -1.3, 0, 0), cyl(.12, .5, .4, 0xffb020, 0, -2.7, 0, 24), new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfffbe0 }))); lamp.children[2].position.y = -2.9;
const beam = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.3, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffeeb0, transparent: true, opacity: .06, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(-1, 4.5, .8); cel.add(beam);
const celL = new THREE.Group(); celL.position.x = CX; scene.add(celL);
{
  celL.add(new THREE.HemisphereLight(0xcfc4ff, 0x6a4a5a, 1.55));
  const s = new THREE.SpotLight(0xffd79a, 130, 30, .95, .6, 1.7); s.position.set(1.8, 7.5, 5.5); s.target.position.set(0, 1.2, -1); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0006; s.shadow.normalBias = .03; s.shadow.radius = 4; celL.add(s, s.target);
}
const K = makeKubi(false), O = makeKubi(true); scene.add(K.root, O.root);

// ---------- direction ----------
const SHOTS = [0, 1.5, 2.65, 5.0, 6.5, 8.0, 9.45, 10.72, 14.02, 15.55, 17.55, 20.6, 23.95, 25.2, LOOP];

function pose(t, T) {
  const mk = mund('k', T), mo = mund('o', T);
  let sh = 0; while (sh < SHOTS.length - 2 && t >= SHOTS[sh + 1] - 1e-4) sh++;
  const upstairs = sh <= 5 || sh === 13;
  top.visible = topL.visible = upstairs; cel.visible = celL.visible = !upstairs;
  scene.background = new THREE.Color(upstairs ? 0x59c9e8 : 0x1a1236);
  reset(K); reset(O); O.root.visible = !upstairs; dust.visible = false; beam.visible = false;
  door.rotation.y = -1.75; btn.position.y = 1.07; flapL.rotation.z = flapR.rotation.z = 0;
  (brush.parent) && brush.parent.remove(brush);
  const hold = (c, i = 1) => { c.arms[i].add(brush); brush.position.set(0, -.62, .22); brush.rotation.set(1.35, 0, 0); };
  let fk = { smile: .6, open: mk, blink: blinkAt(t, [2.2, 7.3, 15, 19.3, 21.9]) }, fo = { smile: -.2, open: mo, blink: blinkAt(t, [13.2, 16.6, 18.9]) };

  if (sh === 0 || sh === 13) { // door opens, Kubi walks in. Ends exactly where the film begins.
    const u = sh === 13 ? t - LOOP : t;
    door.rotation.y = -1.75 * seg(u, -.9, -.15, E.back);
    const z = key(u, [[-.75, -5.9], [1.15, -1.0, E.io]]); K.root.position.set(-1.05, 0, z);
    const mv = seg(u, -.75, -.6) * (1 - seg(u, 1.0, 1.2)); walk(K, (z + 5.9) * 3.6, mv);
    K.neck.rotation.y = .3 * seg(u, .2, .5);
    const hop = seg(u, 1.12, 1.24, E.out) - seg(u, 1.24, 1.38, E.in); K.body.position.y += hop * .25; K.arms[0].rotation.z = -.1 - hop * 1.4; K.arms[1].rotation.z = .1 + hop * 1.4;
    fk = { ...fk, lx: .6, wide: .5 * seg(u, .1, .3), smile: 1, browY: seg(u, .1, .3) };
    const p = seg(u, -1, 1.5, E.lin); look(.25, mix(2.45, 2.35, p), mix(8.7, 7.9, p), .22, 1.75, -1, 45);
  } else if (sh === 1) { // over the shoulder: the sign
    K.root.position.set(-.62, 0, .7); K.root.rotation.y = Math.PI - .5; K.neck.rotation.x = -.18; K.neck.rotation.z = key(t, [[1.6, 0], [1.9, .26, E.back], [2.6, .26]]);
    const p = seg(t, 1.5, 2.65, E.lin); look(.55, 2.7, mix(6.3, 5.8, p), .3, 2.2, -1.2, 42);
  } else if (sh === 2) { // cocky close-up
    K.root.position.set(-1, 0, .2); K.root.rotation.y = .12; breathe(K, t);
    K.neck.rotation.z = key(t, [[2.7, -.05], [3.1, .12], [3.7, -.1], [4.3, .1], [5, 0]]); K.neck.rotation.y = key(t, [[3.0, 0], [3.4, -.2], [4.2, .16], [5, .4]]);
    K.arms[1].rotation.set(key(t, [[2.7, 0], [3.0, -1.9, E.back], [4.7, -1.9], [5, -.4]]), 0, key(t, [[2.7, .1], [3.0, .35]]) + Math.sin(t * 11) * .14);
    K.arms[0].rotation.set(-.45, 0, -.75);
    fk = { ...fk, lid: .32, brow: -.3, browY: .3, smirk: 1, lx: key(t, [[4.4, 0], [4.75, 1]]) };
    const p = seg(t, 2.65, 5, E.lin); look(mix(-.75, -.85, p), 2.0, mix(4.3, 3.8, p), -.95, 1.85, .2, 42);
  } else if (sh === 3) { // slam
    const hitT = 5.62, jump = seg(t, 5.2, 5.45, E.out) - seg(t, 5.45, hitT, E.in);
    K.root.position.set(-.28, jump * .75 + .0, 0); K.root.rotation.y = Math.PI / 2 - .25;
    const crouch = seg(t, 5.05, 5.17) - seg(t, 5.18, 5.28); K.body.scale.y = 1 - crouch * .16;
    const arm = key(t, [[5.05, .5], [5.22, .6], [5.42, -2.9, E.out], [hitT, -1.12, E.in], [6.3, -1.12], [6.5, -.7]]); K.arms.forEach(a => a.rotation.x = arm); K.tor.rotation.x = key(t, [[5.42, -.15], [hitT, .34, E.in], [6.2, .34], [6.5, .1]]);
    K.neck.rotation.y = key(t, [[5.95, 0], [6.15, -.5]]) + key(t, [[6.25, 0], [6.4, .75]]);
    btn.position.y = 1.07 - .2 * (seg(t, hitT - .03, hitT) - .8 * seg(t, 6.1, 6.3));
    fk = { ...fk, open: t < hitT + .15 ? .7 : 0, wide: t > 5.9 ? .6 : 0, brow: t < 5.9 ? -.6 : 0, smile: t > 5.9 ? 0 : 1, lx: key(t, [[5.95, 0], [6.1, -1], [6.25, -1], [6.4, 1]]) };
    puff(t - hitT, 1, .78, -.25, .95, .5, 0xffe9a8);
    const p = seg(t, 5.0, 6.5, E.lin); look(mix(.6, .55, p), mix(1.6, 1.75, p), mix(6.5, 6.0, p), .2, 1.7, 0, 45); shake(t, hitT, .16);
  } else if (sh === 4) { // shrug
    K.root.position.set(-1, 0, 0); K.root.rotation.y = .1; breathe(K, t);
    const s = key(t, [[6.6, 0], [6.8, 1, E.back], [7.7, 1], [7.95, .2]]); K.arms[0].rotation.set(-.5 * s, 0, -.1 - 1.05 * s); K.arms[1].rotation.set(-.5 * s, 0, .1 + 1.05 * s); K.neck.rotation.z = .13 * s; K.tor.scale.y = 1 + .03 * s;
    fk = { ...fk, lid: .25, browY: .8, smirk: 1 };
    const p = seg(t, 6.5, 8, E.lin); look(-.75, 2.1, mix(5.7, 5.2, p), -.82, 1.72, 0, 45);
  } else if (sh === 5) { // trapdoor
    const o = seg(t, 8.12, 8.3, E.in); flapL.rotation.z = -1.5 * o - Math.sin((t - 8.3) * 18) * .12 * Math.exp(-(t - 8.3) * 5) * (t > 8.3); flapR.rotation.z = -flapL.rotation.z;
    const fall = Math.max(0, t - 8.72); K.root.position.set(-1, -13 * fall * fall, 0);
    const pan = seg(t, 8.3, 8.4); const legsRun = t > 8.3 && t < 8.78 ? 1 : 0; walk(K, t * 34, legsRun); K.body.position.y = 0;
    const up = seg(t, 8.7, 8.82, E.out); K.arms[0].rotation.z = -.1 - 2.5 * up - pan * .5; K.arms[1].rotation.z = .1 + 2.5 * up + pan * .5;
    K.neck.rotation.x = key(t, [[8.32, 0], [8.45, .42], [8.6, .42], [8.68, -.12]]);
    fk = { ...fk, wide: pan, smile: t < 8.3 ? .8 : -.6, open: t > 8.7 ? Math.max(.85, mk) : 0, ly: key(t, [[8.3, 0], [8.42, 1], [8.6, 1], [8.68, 0]]), browY: pan, blink: 0 };
    look(-.55, 3.7, 5.4, -.85, mix(1.15, .7, seg(t, 8.7, 9.2)), 0, 45); shake(t, 8.3, .1, .3);
  } else if (sh === 6) { // landing
    const land = 9.86, y = t < land ? 9 * (1 - ((t - 9.2) / (land - 9.2)) ** 2) : 0; beam.visible = true;
    K.root.position.set(CX - 1, y, .8); const fl = t < land;
    const q = Math.exp(-(t - land) * 7) * Math.cos((t - land) * 22); K.root.scale.set(fl ? .94 : 1 + q * .25, fl ? 1.08 : 1 - q * .38, fl ? .94 : 1 + q * .25);
    if (fl) { K.arms[0].rotation.z = -2.7; K.arms[1].rotation.z = 2.7; walk(K, t * 30, .6); } else sit(K, t);
    K.root.rotation.y = fl ? t * 3 : .25; K.neck.rotation.z = fl ? 0 : Math.sin((t - land) * 9) * .16 * Math.exp(-(t - land) * 1.6);
    fk = { ...fk, wide: fl ? 1 : .5, open: fl ? 1 : 0, smile: -.5, lx: fl ? 0 : Math.sin(t * 14), browY: .5, blink: 0 };
    O.root.position.set(CX + 1.3, 0, .5); O.root.rotation.y = key(t, [[10.1, 2.75], [10.5, -.7, E.back]]); hold(O); O.arms[1].rotation.x = t < 10.1 ? -1.3 + Math.sin(t * 16) * .18 : -.6; fo = { ...fo, lid: .3, brow: .5 };
    work.redraw(1); work.k = 1; puff(t - land, CX - 1, 0, .8, 1.25, .8);
    look(CX + .15, 2.7, 9.3, CX + .15, 2.2, 0, 45); shake(t, land, .24, .45);
  } else if (sh === 7) { // angry old Kubi
    O.root.position.set(CX + 1.2, 0, .9); O.root.rotation.y = -.35; hold(O); breathe(O, t);
    const b = mo; O.arms[1].rotation.set(-1.5 - Math.sin(t * 9) * .35, 0, .25); O.arms[0].rotation.set(key(t, [[11.8, -.3], [12.1, -1.2, E.back]]), 0, -.7); O.neck.rotation.x = .06 + b * .08; O.neck.rotation.z = Math.sin(t * 6) * .07; O.tor.rotation.x = .08;
    fo = { ...fo, brow: .85, smile: -.7, lx: -.5, ly: .25, wide: t > 12.5 ? .35 : 0 };
    K.root.visible = false; if (work.k !== 1) { work.redraw(1); work.k = 1; }
    const p = seg(t, 10.72, 14.02, E.lin); look(CX + mix(.5, .72, p), 2.0, mix(4.9, 4.1, p) + .3, CX + 1.12, 1.95, .8, 45);
  } else if (sh === 8) { // confused Kubi
    K.root.position.set(CX - 1, 0, .8); sit(K, t); K.root.rotation.y = .35; K.neck.rotation.z = key(t, [[14.2, 0], [14.45, .24, E.back]]); K.neck.rotation.x = -.16; breathe(K, t);
    K.arms[1].rotation.set(key(t, [[14.5, -.3], [14.75, -1.5, E.back]]), 0, .15); O.root.visible = false;
    fk = { ...fk, lx: .7, ly: -.35, brow: 0, browY: key(t, [[14.1, 0], [14.3, 1]]), smile: -.2, wide: .25 };
    look(CX - .65, 1.8, mix(5.6, 5.1, seg(t, 14, 15.55, E.lin)), CX - .9, 1.4, .8, 42);
  } else if (sh === 9) { // reveal
    O.root.position.set(CX + .3, 0, .6); O.root.rotation.y = -.15; hold(O); breathe(O, t); O.arms[1].rotation.x = -.35; K.root.visible = false; easel.visible = true;
    O.neck.rotation.x = key(t, [[15.7, .1], [16.5, .1], [16.7, 0]]); O.neck.rotation.z = key(t, [[16.4, 0], [16.8, -.12]]);
    fo = { ...fo, lid: .36, brow: -.25, smile: -.1, lx: -.25 };
    const p = seg(t, 15.55, 17.55, E.out); look(CX + mix(.2, .1, p), mix(2.15, 2.75, p), mix(4.2, 7.0, p), CX + mix(.3, .15, p), mix(1.95, 2.45, p), 0, 45);
  } else if (sh === 10) { // hand-over and exit
    const go = seg(t, 18.95, 20.5, E.lin), given = t > 18.35;
    K.root.position.set(CX - 1, 0, .8); K.root.rotation.y = .55; breathe(K, t);
    O.root.position.set(CX + mix(.55, 4.4, go), 0, .8 - .4 * go); O.root.rotation.y = t < 18.8 ? -1.1 : key(t, [[18.75, -1.1], [18.98, 1.55]]);
    if (go > 0) walk(O, t * 11, 1); O.body.position.y += Math.abs(Math.sin(t * 11)) * .12 * (go > 0);
    if (!given) { hold(O, 0); O.arms[0].rotation.x = key(t, [[17.6, -.4], [17.95, -1.45, E.back]]); K.arms[1].rotation.x = key(t, [[17.95, 0], [18.3, -1.35]]); }
    else { hold(K, 1); K.arms[1].rotation.x = key(t, [[18.35, -1.35], [18.7, -1.0]]); if (go > 0) { O.arms[0].rotation.set(0, 0, -2.7 + Math.sin(t * 14) * .2); O.arms[1].rotation.set(0, 0, 2.7 - Math.sin(t * 14) * .2); } }
    K.neck.rotation.y = key(t, [[18.4, 0], [18.6, -.2], [19.0, -.2], [19.3, .55]]); K.neck.rotation.x = key(t, [[18.35, 0], [18.55, .25], [19, .25], [19.2, 0]]);
    fk = { ...fk, smile: -.3, lx: .5, ly: key(t, [[18.35, 0], [18.5, .8], [19, .8], [19.2, 0]]), wide: t > 19.1 ? .6 : 0, browY: .6 }; fo = { ...fo, smile: 1, lid: t < 18.7 ? .3 : 0, brow: -.2, browY: .6 };
    if (work.k !== 0) { work.redraw(0); work.k = 0; } easel.visible = false;
    look(CX + .1, 2.3, 7.3, CX + .05, 1.75, 0, 45);
  } else if (sh === 11) { // painting
    easel.visible = true; const pr = key(t, [[21.0, 0, E.lin], [23.5, 1, E.lin]]); work.redraw(pr); work.k = -1; O.root.visible = false; hold(K, 0);
    K.root.position.set(CX - .82, 0, .35); K.root.rotation.y = 1.85; const line = pr * 2, col = line % 1, row = line >= 1 && pr < 1 ? 1 : (pr >= 1 ? 1 : 0);
    const act = t > 20.95 && t < 23.5 ? 1 : 0; K.arms[0].rotation.set((t < 23.5 ? -1.62 + row * .3 : -.7) + act * Math.sin(t * 26) * .13, 0, act * (col - .5) * -.5 - .1); K.root.position.x += act ? (col - .5) * .35 : 0;
    K.neck.rotation.y = -.75 + key(t, [[23.45, 0], [23.7, -.35]]); K.neck.rotation.x = -.02; breathe(K, t);
    fk = { ...fk, brow: .6, smile: t > 23.5 ? 1 : -.2, lx: .3 }; brush.rotation.x = 1.5;
    const p = seg(t, 20.6, 23.95, E.lin); look(CX + .08, 2.15, mix(8.2, 7.5, p), CX + .03, 1.65, 0, 45);
  } else if (sh === 12) { // hears the door upstairs
    K.root.position.set(CX - .7, 0, .9); K.root.rotation.y = .2; hold(K); K.arms[1].rotation.set(-.5, 0, .2); O.root.visible = false; if (work.k !== 1) { work.redraw(1); work.k = 1; }
    K.neck.rotation.x = key(t, [[24.0, 0], [24.2, -.36, E.back], [25.2, -.36]]); breathe(K, t); 
    fk = { ...fk, wide: seg(t, 24.0, 24.12), ly: key(t, [[24.0, 0], [24.15, -.9]]), browY: 1, smile: -.6, sweat: seg(t, 24.4, 25.2, E.lin) };
    // crumbs fall from the ceiling
    dust.visible = true; dm.color.set(0xffc84f); dm.opacity = 1; dust.children.forEach((b, i) => { const d = (t - 24.05 - rnd(i) * .5); b.visible = true; b.scale.setScalar(.25 + .3 * rnd(i + 2)); b.position.set(CX - .9 + (rnd(i + 4) - .5) * 2.4, d < 0 ? 40 : 6 - 5 * d * d, .8 + (rnd(i + 6) - .5) * 1.2); });
    look(CX - .45, 1.9, mix(5.3, 4.8, seg(t, 23.95, 25.2, E.lin)), CX - .62, 1.95, .9, 42);
  }
  if (sh !== 10) easel.visible = true;
  if (sh === 7 || sh === 8 || sh === 9 || sh === 6) easel.visible = sh === 6;
  lamp.rotation.z = Math.sin(t * 1.7) * .05;
  K.face(fk); O.face(fo);
}
start(pose, { blitz: [5.62] });
