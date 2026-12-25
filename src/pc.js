/* The Desert Devs computer. One scene, two uses:
   home  - scroll-driven: fly into the glass, then load a disk and drop a coin beside the panels
   page  - a small live header for every other page */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { drawScreen } from './screens.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
let file;
export function loadModel(onProgress) {
  return file ||= (async () => {
    const r = await fetch('/assets/pc.glb'); if (!r.ok) throw new Error('model ' + r.status);
    const size = +r.headers.get('content-length') || 1187504, rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress?.(Math.min(1, got / size)); }
    return new Blob(parts).arrayBuffer();
  })().catch(e => { file = null; throw e; });
}
const POSE = [[0, -.78, .16, 0, .94], [1, -.55, .2, 0, 1], [2, .38, .12, 0, 1], [3, -.22, .42, -.02, 1], [4.6, -1.05, .18, .2, .96]];
function poseAt(p) {
  p = clamp(p, 0, 4.6); let i = 0; while (i < POSE.length - 2 && p > POSE[i + 1][0]) i++;
  const a = POSE[i], b = POSE[i + 1], t = smooth((p - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map(k => mix(a[k], b[k], t));
}
function glow(stops) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, s]) => r.addColorStop(o, s)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }

export function createPC(canvas, { home = false, mode = 'boot', reduced = false, onReady } = {}) {
  let R; try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .03, 40);
  const pm = new T.PMREMGenerator(R), env = pm.fromScene(new RoomEnvironment(), .04); S.environment = env.texture; S.environmentIntensity = home ? .2 : .55; pm.dispose();
  const light = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); S.add(l); return l; };
  const key = light('#ffe1c4', 2.4, -1.6, 2.4, 2.2); light('#ff8a3d', 2.4, 2.2, 1.2, -1.8); light('#ff9d5c', .6, 1.5, -.4, 2); S.add(new T.AmbientLight('#6b3a20', .6));

  const pc = new T.Group(); pc.rotation.order = 'YXZ'; const raw = new T.Group(); raw.position.set(.004, -.2985, -.045); pc.add(raw); S.add(pc); pc.visible = false;

  /* glass */
  const sc = document.createElement('canvas'); sc.width = 700; sc.height = 400; const g = sc.getContext('2d');
  const tex = new T.CanvasTexture(sc); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const CX = -.029, CY = .405, SW = .452, SH = .254, geo = new T.PlaneGeometry(SW, SH, 24, 16), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const u = pos.getX(i), y = pos.getY(i) + CY, d = y - .42; pos.setXYZ(i, u + CX, y, .103 - .4 * u * u - .25 * d - .94 * d * d); }
  raw.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })));
  const lamp = new T.PointLight('#ff6a1a', .5, home ? 2.6 : 1.4, 1.6); lamp.position.set(CX, CY - .05, .4); raw.add(lamp);

  /* disk */
  const lc = document.createElement('canvas'); lc.width = lc.height = 256; const l = lc.getContext('2d');
  l.fillStyle = '#1c1a19'; l.fillRect(0, 0, 256, 256); l.fillStyle = '#ff8a3d'; l.fillRect(34, 20, 188, 130); l.fillStyle = '#f2ede6'; l.fillRect(34, 20, 188, 42); l.fillStyle = '#101010'; l.font = '700 25px "Sometype Mono",monospace'; l.fillText('DESERT DEVS', 44, 50); l.fillText('MY_BUILD', 44, 98); l.fillText('SHIP IT', 44, 132); l.fillStyle = '#99938b'; l.fillRect(70, 182, 116, 74); l.fillStyle = '#1c1a19'; l.fillRect(140, 194, 24, 50);
  const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace; lt.center.set(.5, .5); lt.rotation = Math.PI;
  const dark = new T.MeshStandardMaterial({ color: '#1c1a19', roughness: .55 }), disk = new T.Mesh(new T.BoxGeometry(.112, .0045, .116), [dark, dark, new T.MeshStandardMaterial({ map: lt, roughness: .5 }), dark, dark, dark]);
  /* coin and slot */
  const coin = new T.Mesh(new T.CylinderGeometry(.042, .042, .008, 48), new T.MeshStandardMaterial({ color: '#ffb84d', metalness: 1, roughness: .28, emissive: '#3a1200' })); coin.rotation.order = 'YXZ';
  const TOP = .597, slot = new T.Group(); slot.add(new T.Mesh(new T.BoxGeometry(.11, .006, .03), new T.MeshStandardMaterial({ color: '#8d877f', roughness: .6 }))); const hole = new T.Mesh(new T.BoxGeometry(.092, .007, .011), new T.MeshBasicMaterial({ color: '#000' })); hole.position.y = .0005; slot.add(hole);
  if (home) raw.add(disk, coin, slot);

  /* the bench around it, only for the opening shot */
  const room = new T.Group(); let dust, steam = [];
  if (home) {
    S.add(room);
    const fade = glow([[0, '#fff'], [.45, '#999'], [1, '#000']]);
    const floor = new T.Mesh(new T.CircleGeometry(3.4, 64), new T.MeshStandardMaterial({ color: '#3a2417', roughness: .5, metalness: .15, transparent: true, alphaMap: fade, envMapIntensity: .25 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.3; room.add(floor);
    const pool = new T.Mesh(new T.PlaneGeometry(2.6, 1.7), new T.MeshBasicMaterial({ map: glow([[0, 'rgba(255,110,35,.5)'], [.5, 'rgba(255,90,20,.13)'], [1, 'rgba(255,80,10,0)']]), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, -.296, .75); room.add(pool);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glow([[0, 'rgba(150,52,14,.62)'], [.4, 'rgba(110,30,6,.26)'], [1, 'rgba(60,12,0,0)']]), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); halo.scale.set(4.6, 3.2, 1); halo.position.set(.1, .25, -1.2); room.add(halo);
    const mugM = new T.MeshStandardMaterial({ color: '#c8571b', roughness: .35, side: T.DoubleSide }), mug = new T.Group();
    mug.add(new T.Mesh(new T.LatheGeometry([[0, 0], [.062, 0], [.07, .012], [.07, .15], [.063, .15], [.062, .02]].map(p => new T.Vector2(...p)), 48), mugM));
    const ear = new T.Mesh(new T.TorusGeometry(.038, .009, 12, 32), mugM); ear.position.set(.082, .078, 0); mug.add(ear);
    const tea = new T.Mesh(new T.CircleGeometry(.063, 40), new T.MeshStandardMaterial({ color: '#8a4a1e', roughness: .2 })); tea.rotation.x = -Math.PI / 2; tea.position.y = .133; mug.add(tea); mug.position.set(.55, -.3, .2); mug.rotation.y = -.5; room.add(mug);
    const puff = glow([[0, 'rgba(255,220,190,.35)'], [1, 'rgba(255,220,190,0)']]); for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); room.add(s); steam.push(s); }
    for (let i = 0; i < 3; i++) { const f = new T.Mesh(disk.geometry, disk.material); f.scale.setScalar(1.5); f.position.set(-.63 + i * .012, -.296 + i * .008, .34 + i * .02); f.rotation.y = .5 + i * .4; room.add(f); }
    const N = 420, a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { a[i * 3] = (Math.random() - .5) * 4.4; a[i * 3 + 1] = Math.random() * 2 - .3; a[i * 3 + 2] = Math.random() * 3.2 - 1.4; }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(a, 3)); dust = new T.Points(dg, new T.PointsMaterial({ map: glow([[0, '#fff'], [.4, 'rgba(255,190,130,.6)'], [1, 'rgba(255,140,60,0)']]), color: '#ffb880', size: .016, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false })); room.add(dust);
  }

  let dead = false, on = false, raf = 0, ready = false, y = 0, W = 1, H = 1, dpr = 1, last = 0, drawn = 0, cur = '', since = 0, gl = 0, forced = null;
  const m = { x: 0, y: 0, tx: 0, ty: 0 }, st = { ry: -2.6, rx: .2, y: 0, s: 1, f: 0, c: 0 }, t0 = performance.now();
  const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), L = new T.Vector3(), N = new T.Vector3(0, .222, 1).normalize(), GL = new T.Vector3(CX + .004, CY - .2985, .098 - .045);
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.75 : 2); R.setPixelRatio(dpr); R.setSize(W, H, false); };
  const ro = new ResizeObserver(() => { resize(); if (ready && !raf) frame(performance.now(), true); }); ro.observe(canvas);

  function frame(now, once) {
    raf = 0; if (dead) return; if (on && !once && !reduced) raf = requestAnimationFrame(frame);
    if (!ready) return;
    const dt = Math.min(60, now - (last || now)); last = now; const t = (now - t0) / 1000, k = reduced || once ? 1 : 1 - Math.pow(.915, dt / 16.7), idle = reduced ? 0 : 1;
    m.x += (m.tx - m.x) * k * .6; m.y += (m.ty - m.y) * k * .6;
    const asp = W / H, small = home ? W < 991 : false;
    let want = forced || mode, P = y - 2.4;
    if (home) {
      const inside = y >= 1.5, dim = clamp((y - 1.5) / .12);
      canvas.style.opacity = P > -.03 ? 1 : 1 - dim;
      if (P <= -.03 && dim >= 1) return;
      if (!inside) {
        const d = clamp(y / 1.5), e = d * d * d * (d * (6 * d - 15) + 10);
        room.visible = true; disk.visible = coin.visible = slot.visible = false; want = d > .55 ? (small ? 'stack' : 'logo') : 'boot';
        S.environmentIntensity = .2; key.intensity = .9;
        pc.rotation.set(m.y * .05 * (1 - e), (-.3 + m.x * .16) * (1 - e), 0); pc.position.set(0, 0, 0); pc.scale.setScalar(1);
        const dist = small ? Math.max(3.4, 2.3 / asp) : 3.05, end = Math.min(SH / 2 / .2309, SW / 2 / (.2309 * asp)) * .74;
        A.set(m.x * .12, dist * .2 - m.y * .06, dist); B.copy(GL).addScaledVector(N, 1.35); C.copy(GL).addScaledVector(N, end);
        cam.position.set(0, 0, 0).addScaledVector(A, (1 - e) * (1 - e)).addScaledVector(B, 2 * e * (1 - e)).addScaledVector(C, e * e);
        L.set(0, .02, 0).lerp(GL, clamp(e * 1.6)); cam.lookAt(L);
        const q = 1 - smooth(clamp(d * 1.5)); cam.setViewOffset(W, H, small ? 0 : -W * .165 * q, small ? H * .075 * q : -H * .035 * q, W, H);
        const a = dust.geometry.attributes.position; if (idle) for (let i = 0; i < a.count; i++) { a.array[i * 3 + 1] += dt * .000022 * (1 + i % 5); if (a.array[i * 3 + 1] > 1.7) a.array[i * 3 + 1] = -.3; } a.needsUpdate = true; dust.rotation.y = m.x * .07; dust.position.y = m.y * .03;
        steam.forEach((s, i) => { const p = (t * .22 + i / 6) % 1; s.position.set(.55 + Math.sin(p * 6 + i) * .018, -.15 + p * .3, .2); s.scale.setScalar(.05 + p * .12); s.material.opacity = Math.sin(p * Math.PI) * .55; });
        st.ry = -.9; st.f = st.c = 0;
      } else {
        room.visible = false; S.environmentIntensity = .55; key.intensity = 2.4; P = Math.max(0, P);
        const T4 = poseAt(P), f = P < .55 ? 0 : P < 1 ? (P - .55) / .45 * .5 : clamp(.5 + (P - 1) / .6 * .5), c = clamp((P - 2.35) / .6);
        st.ry += (T4[0] - st.ry) * k; st.rx += (T4[1] - st.rx) * k; st.y += (T4[2] - st.y) * k; st.s += (T4[3] - st.s) * k; st.f += (f - st.f) * Math.min(1, k * 1.3); st.c += (c - st.c) * Math.min(1, k * 1.3);
        pc.rotation.set(st.rx + m.y * .05, st.ry + m.x * .12, Math.sin(.9 * t) * .012 * idle); pc.position.set(0, st.y + Math.sin(1.4 * t) * .012 * idle, 0); pc.scale.setScalar(st.s);
        const h = 1 - clamp(2 * st.f), ins = clamp(2 * (st.f - .5)); slot.visible = true; slot.position.set(-.02, TOP - .002, -.05); disk.visible = ins < .985;
        disk.position.set(.205, .054 + .13 * h + Math.sin(2 * t) * .008 * h * idle, .488 + .16 * h - .136 * ins); disk.rotation.set(.55 * h, -.35 * h, .12 * h);
        coin.visible = st.c > .01 && st.c < .985; coin.position.set(-.02, TOP + .3 - .36 * st.c * st.c, -.05); coin.rotation.set(Math.PI / 2, 6 * (1 - st.c), 0);
        want = P < 1.3 ? 'challenges' : P < 2.45 ? 'showcase' : P < 3.45 ? 'learn' : 'events';
        const dist = small ? Math.max(4.7, .5 / (.2309 * asp)) : Math.max(3.15, 1.02 / (.2309 * asp)); cam.position.set(0, .34 * dist, dist); cam.lookAt(0, -.02, 0);
        const sl = 1 - (1 - clamp(P)) ** 2; cam.setViewOffset(W, H, W * (small ? 0 : .25) + (1 - sl) * W * .8, small ? H * .235 : 0, W, H);
      }
    } else {
      st.ry += (-.42 + m.x * .4 - st.ry) * k * .8; pc.rotation.set(.14 + m.y * .14, st.ry, Math.sin(.9 * t) * .012 * idle); pc.position.y = Math.sin(1.4 * t) * .014 * idle;
      const dist = Math.max(2.12, .5 / (.2309 * asp)); cam.position.set(0, .3 * dist, dist); cam.lookAt(0, -.01, 0); cam.clearViewOffset();
    }
    if (want !== cur) { gl = cur && !reduced ? 1 : 0; cur = want; since = t; drawn = 0; }
    if (now - drawn > 41 || once) { drawn = now; drawScreen(g, cur, reduced ? .2 : t, reduced ? 99 : t - since, gl); tex.needsUpdate = true; gl *= .88; }
    lamp.intensity = (home && y < 1.5 ? 1.5 : .45) + .08 * Math.sin(7 * t) * idle + gl * .8;
    cam.aspect = asp; cam.updateProjectionMatrix(); R.render(S, cam);
  }
  const api = {
    scroll(v) { y = v; if (reduced && ready) frame(performance.now(), true); },
    pointer(x, v) { if (reduced) return; m.tx = x; m.ty = v; },
    show(k) { forced = k; },
    start() { on = true; if (!raf && !dead) { last = 0; raf = requestAnimationFrame(frame); } },
    stop() { on = false; cancelAnimationFrame(raf); raf = 0; },
    destroy() { dead = true; api.stop(); ro.disconnect(); S.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(x => { if (!x) return; for (const v of Object.values(x)) if (v?.isTexture) v.dispose(); x.dispose(); }); }); env.dispose(); R.dispose(); R.forceContextLoss(); },
  };
  Promise.all([loadModel(), document.fonts.load('700 40px "Sometype Mono"').catch(() => { })]).then(([buf]) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf.slice(0), '')).then(o => {
    if (dead) return; raw.add(o.scene); pc.visible = true; ready = true; if (reduced) { st.ry = -.42; } resize(); frame(performance.now(), true); if (on) api.start(); onReady?.(true);
  }).catch(e => { console.error(e); onReady?.(false); });
  return api;
}
