import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const TL = await (await fetch('/folge/tl.json')).json();
await Promise.all([document.fonts.load('80px Lil'), document.fonts.load('80px Mark')]);

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = {
  lin: x => x, io: x => x * x * (3 - 2 * x), out: x => 1 - (1 - x) ** 3, in: x => x * x * x,
  back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
};
const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
const mix = (a, b, k) => a + (b - a) * k;
// keyframes: [[time, value, ease?], ...]
const key = (t, ks) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return mix(ks[i - 1][1], ks[i][1], seg(t, ks[i - 1][0], ks[i][0], ks[i][2] || E.io));
  return ks[ks.length - 1][1];
};
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(45, W / H, 0.1, 80);

const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.05) => {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
const cyl = (r1, r2, h, mat, x = 0, y = 0, z = 0, n = 32) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.g = g; return t;
};

// ---------- signs ----------
function drawSign(g, w, h, lines, k = 1, col = '#d81f2a') {
  g.fillStyle = '#fff7e2'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(160,120,60,.10)'; for (let i = 0; i < 5; i++) g.fillRect(0, h * (i + .5) / 5, w, 3);
  const fs = Math.min(h / lines.length * .82, 400);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = col;
  const total = lines.length; const prog = k * total;
  lines.forEach((L, i) => {
    let s = fs; g.font = `${s}px Mark`; const m = g.measureText(L).width; if (m > w * .88) s *= w * .88 / m;
    g.font = `${s}px Mark`; const mw = g.measureText(L).width, x = (w - mw) / 2, y = h * (i + .5) / total + h * .01;
    const p = clamp(prog - i); if (p <= 0) return;
    g.save(); g.beginPath(); g.rect(0, 0, x + mw * p + (p >= 1 ? 99 : 0), h); g.clip(); g.fillText(L, x, y); g.restore();
  });
}
function makeSign(w, h, lines, k = 1, col) {
  const G = new THREE.Group();
  G.add(box(w + .16, h + .16, .1, 0x9a6233, 0, 0, 0, .04));
  const cw = 1024, ch = Math.round(1024 * h / w);
  const tex = canvasTex(cw, ch, g => drawSign(g, cw, ch, lines, k, col));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, { map: tex })); p.position.z = .056; p.receiveShadow = true; G.add(p);
  G.redraw = kk => { drawSign(tex.g, cw, ch, lines, kk, col); tex.needsUpdate = true; };
  return G;
}

// ---------- character ----------
function makeKubi(old) {
  const skin = 0xe9a877, hood = 0x7b4be0, dark = 0x5a32b4, pants = 0x2b3558, shoe = 0xff7a2f, hair = old ? 0xe4e6ee : 0x18b7a6;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = [-1, 1].map(s => {
    const p = new THREE.Group(); p.position.set(s * .21, .62, 0);
    p.add(box(.36, .5, .4, pants, 0, -.24, 0, .06), box(.4, .2, .54, shoe, 0, -.52, .06, .07)); body.add(p); return p;
  });
  const tor = new THREE.Group(); tor.position.y = .6; body.add(tor);
  tor.add(box(.92, .78, .54, hood, 0, .38, 0, .1), box(.56, .22, .06, dark, 0, .2, .27, .03));
  tor.add(box(.05, .24, .04, 0xffffff, -.12, .6, .28, .015), box(.05, .24, .04, 0xffffff, .12, .6, .28, .015));
  if (old) [[-.3, .5, 0xff4d4d], [.28, .33, 0xffd23f], [.02, .08, 0x40c4ff], [.34, .62, 0xff4d4d]].forEach(([x, y, c]) => tor.add(box(.12, .1, .03, c, x, y, .272, .015)));
  const arms = [-1, 1].map(s => {
    const p = new THREE.Group(); p.position.set(s * .6, .68, 0);
    p.add(box(.28, .5, .32, hood, 0, -.2, 0, .08), box(.26, .26, .3, skin, 0, -.53, 0, .09)); tor.add(p); return p;
  });
  const neck = new THREE.Group(); neck.position.y = .76; tor.add(neck);
  neck.add(box(1.2, 1.08, 1.08, skin, 0, .56, 0, .13));
  // block hair
  neck.add(box(1.28, .26, 1.16, hair, 0, 1.12, -.02, .09), box(1.26, .62, .24, hair, 0, .82, -.5, .08));
  [-1, 1].forEach(s => neck.add(box(.12, .34, .7, hair, s * .6, .86, -.12, .05), box(.14, .26, .26, skin, s * .64, .48, 0, .06)));
  if (!old) { neck.add(box(.42, .3, .5, hair, -.3, 1.3, .22, .08), box(.42, .38, .5, hair, .1, 1.34, .16, .08), box(.32, .24, .42, hair, .44, 1.26, .2, .08)); }
  else { neck.add(box(.3, .16, .4, hair, -.44, 1.27, 0, .06), box(.3, .2, .4, hair, .42, 1.28, -.1, .06));
    neck.add(box(1.0, .34, .2, hair, 0, .02, .5, .08), box(.62, .24, .18, hair, 0, -.18, .5, .07), box(.2, .4, .2, hair, -.52, .2, .46, .06), box(.2, .4, .2, hair, .52, .2, .46, .06)); }
  const FS = 512, tex = canvasTex(FS, FS, () => { });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.08), new THREE.MeshLambertMaterial({ map: tex, transparent: true }));
  fp.position.set(0, .56, .546); neck.add(fp);
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, Math.abs(h) / 2)); g.fill(); };
  function face(f) {
    const g = tex.g; g.clearRect(0, 0, FS, FS);
    const { lx = 0, ly = 0, open = 0, smile = .5, brow = 0, browY = 0, wide = 0, lid = 0, blink = 0, sweat = 0 } = f;
    for (const s of [-1, 1]) {
      const cx = 256 + s * 104, cy = 212, w = 104, h = 122 * (1 + wide * .3), y = cy - h / 2;
      if (blink > .5) { g.fillStyle = '#7a4a30'; rr(g, cx - w / 2, cy - 6, w, 13, 6); }
      else {
        g.fillStyle = '#fff'; rr(g, cx - w / 2, y, w, h, 26);
        g.save(); g.beginPath(); g.roundRect(cx - w / 2, y, w, h, 26); g.clip();
        g.fillStyle = '#2a1b3d'; const ps = wide > .5 ? 44 : 62; rr(g, cx - ps / 2 + lx * 24, cy - ps * .58 + ly * 26, ps, ps * 1.16, 18);
        g.fillStyle = '#fff'; rr(g, cx - ps / 2 + lx * 24 + ps * .14, cy - ps * .58 + ly * 26 + 9, 17, 17, 6);
        if (lid > 0) { g.fillStyle = '#d18f60'; g.fillRect(cx - w, y, w * 2, h * lid); g.fillStyle = '#8a5636'; g.fillRect(cx - w, y + h * lid - 4, w * 2, 8); }
        g.restore();
        if (old) { g.strokeStyle = '#3a3f55'; g.lineWidth = 11; g.beginPath(); g.roundRect(cx - 70, cy - 76, 140, 152, 24); g.stroke(); }
      }
      g.save(); g.translate(cx, 118 - browY * 26 - wide * 14); g.rotate(s * brow * -.42 + 0);
      g.fillStyle = f.brauen || (old ? '#c9ccd8' : '#0d7d71'); rr(g, -58, -13, 116, 27, 10); g.restore();
    }
    if (old) { g.fillStyle = '#3a3f55'; g.fillRect(256 - 36, 205, 72, 11); }
    const mw = 128 - open * 18, my = 372, mh = 14 + open * 108;
    if (open > .1) {
      g.fillStyle = '#5a1526'; rr(g, 256 - mw / 2, my - mh * .4, mw, mh, 30);
      g.save(); g.beginPath(); g.roundRect(256 - mw / 2, my - mh * .4, mw, mh, Math.min(30, mh / 2)); g.clip();
      g.fillStyle = '#fff'; g.fillRect(256 - mw / 2, my - mh * .4, mw, 8 + open * 16);
      g.fillStyle = '#ff6b7d'; rr(g, 256 - mw * .32, my - mh * .4 + mh * .66, mw * .64, mh * .6, 20); g.restore();
    } else {
      g.strokeStyle = '#7a2f2f'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
      g.moveTo(256 - 62, my - smile * 14); g.quadraticCurveTo(256 + (f.smirk || 0) * 20, my + smile * 46, 256 + 62, my - smile * 14 - (f.smirk || 0) * 26); g.stroke();
    }
    if (sweat) { g.fillStyle = '#7fd4ff'; rr(g, 440, 90 + sweat * 60, 30, 46, 15); }
    tex.needsUpdate = true;
  }
  return { root, body, legs, tor, arms, neck, face };
}
function reset(c) {
  c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.scale.set(1, 1, 1); c.root.visible = true;
  [c.body, c.tor, c.neck, ...c.legs, ...c.arms].forEach(o => { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); });
  c.body.position.set(0, 0, 0); c.arms[0].rotation.z = -.1; c.arms[1].rotation.z = .1;
}
const walk = (c, ph, a = 1) => {
  c.legs[0].rotation.x = Math.sin(ph) * .75 * a; c.legs[1].rotation.x = -Math.sin(ph) * .75 * a;
  c.arms[0].rotation.x = -Math.sin(ph) * .7 * a; c.arms[1].rotation.x = Math.sin(ph) * .7 * a;
  c.body.position.y = Math.abs(Math.cos(ph)) * .08 * a; c.body.rotation.z = Math.sin(ph) * .04 * a;
};
const breathe = (c, t) => { c.tor.scale.y = 1 + Math.sin(t * 5) * .012; c.neck.rotation.z += Math.sin(t * 2.3) * .015; };

// dust
const dust = new THREE.Group(); scene.add(dust); const dm = M(0xffffff, { transparent: true });
for (let i = 0; i < 22; i++) { const b = box(.2, .2, .2, dm, 0, 0, 0, .05); b.castShadow = false; dust.add(b); }
function puff(t, x, y, z, s = 1, life = .7, col = 0xe8dcc8) {
  const k = t / life; dust.visible = k > 0 && k < 1; if (!dust.visible) return; dm.color.set(col); dm.opacity = 1 - k * k;
  dust.children.forEach((b, i) => { const a = i / 22 * 6.283 + rnd(i), r = E.out(k) * (1 + rnd(i + 3)) * 1.1 * s; b.position.set(x + Math.cos(a) * r, y + .12 + E.out(k) * rnd(i + 7) * .9 * s, z + Math.sin(a) * r * .7); b.scale.setScalar(s * (1.3 - k) * (.6 + rnd(i + 5))); b.rotation.set(k * 4 * rnd(i), k * 5, 0); });
}
// ---------- camera and time ----------
const LOOP = TL.S[TL.S.length - 1];
const unwarp = T => { const { S, R } = TL; for (let i = 1; i < R.length; i++) if (T < R[i] - 1e-4) return S[i - 1] + (S[i] - S[i - 1]) * (T - R[i - 1]) / (R[i] - R[i - 1]); return LOOP; };
const look = (px, py, pz, tx, ty, tz, fov = 45) => { cam.position.set(px, py, pz); cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(tx, ty, tz); };
const shake = (t, t0, a, d = .4) => { const k = t - t0; if (k < 0 || k > d) return; const f = a * (1 - k / d) ** 2; cam.position.x += Math.sin(k * 71) * f; cam.position.y += Math.cos(k * 83) * f; };
const blinkAt = (t, l) => l.some(b => t >= b && t < b + .1) ? 1 : 0;
function sit(c, t) { c.body.position.y = -.42; c.legs.forEach((l, i) => l.rotation.set(-1.5, i ? .25 : -.25, 0)); c.arms[0].rotation.set(.35, 0, -.45); c.arms[1].rotation.set(.35, 0, .45); }

// ---------- output with captions ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out); const og = out.getContext('2d');
function caption(t) {
  const c = TL.caps.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = E.back(clamp((t - c.t0) / .13)); let fs = 124; og.font = `${fs}px Lil`; const mw = og.measureText(c.text).width; if (mw > 900) fs *= 900 / mw;
  og.save(); og.translate(W / 2, 1405); og.scale(mix(.7, 1, k), mix(.7, 1, k)); og.rotate(-.02);
  og.font = `${fs}px Lil`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  og.lineWidth = 30; og.strokeStyle = '#1b1230'; og.strokeText(c.text, 0, 8); og.fillStyle = { o: '#ffd23f', p: '#8dff6b', c: '#ff9ad5' }[c.who] || '#ffffff'; og.fillText(c.text, 0, 0); og.restore();
}
// start(pose): pose(t, T) sets the whole picture for scene time t (T = real time, for mouths).
// blitz: scene times at which the picture flashes white for a moment.
// bild(t): draws the 3D picture itself (e.g. split screen) and returns true; otherwise the normal view is drawn.
// nach(og, t): paints on the finished 2D picture, under the captions.
function start(pose, { blitz = [], bild = null, nach = null } = {}) {
  window.frame = (T, q = .93) => {
    const t = unwarp(T); pose(t, T); if (!(bild && bild(t))) R.render(scene, cam); og.drawImage(R.domElement, 0, 0); if (nach) nach(og, t); caption(T);
    if (blitz.some(b => t > b - 1e-3 && t < b + .06)) { og.fillStyle = 'rgba(255,255,255,.55)'; og.fillRect(0, 0, W, H); }
    return out.toDataURL('image/jpeg', q);
  };
  window.SHOTS = TL.R; window.ready = true;
}
const mund = (wer, T) => clamp((TL.env[wer][Math.min(TL.env[wer].length - 1, Math.round(T * TL.fps))] || 0) * 1.05);
export { THREE, TL, W, H, clamp, E, seg, mix, key, rnd, R, scene, cam, M, box, cyl, canvasTex, drawSign, makeSign, makeKubi, reset, walk, breathe, sit, dust, dm, puff, LOOP, unwarp, look, shake, blinkAt, caption, start, mund };
