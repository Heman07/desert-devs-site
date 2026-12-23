import * as THREE from 'three';

export const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];

/* Sun over Dubai (25.2N, 55.3E). Hours are Gulf Standard Time. */
export function dubaiHour(d = new Date()) {
  return ((d.getUTCHours() + 4) % 24) + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
}
function solar(hour, d = new Date()) {
  const day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const b = (2 * Math.PI * (day - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const solarHour = hour + (4 * (55.3 - 60) + eot) / 60;
  const dec = (-23.44 * Math.PI / 180) * Math.cos((2 * Math.PI / 365) * (day + 10));
  const lat = 25.2 * Math.PI / 180, ha = (solarHour - 12) * Math.PI / 12;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha)) * 180 / Math.PI;
  return { el, half: Math.acos(-Math.tan(lat) * Math.tan(dec)) * 12 / Math.PI, solarHour };
}
export const elevation = h => solar(h).el;

const K = [
  { e: -16, top: '#0b1c38', hor: '#2f5880', sand: '#4a6485', light: '#a9c8ee', shade: '#12233d' },
  { e: -5, top: '#1b2c5c', hor: '#b7657a', sand: '#8a6676', light: '#ff9d7a', shade: '#2a2c55' },
  { e: 3, top: '#7fb0d6', hor: '#ffc48e', sand: '#e79c5b', light: '#ffb870', shade: '#8a5a63' },
  { e: 26, top: '#7cbde4', hor: '#e3f0f3', sand: '#eebd84', light: '#fff0d8', shade: '#b0785a' },
].map(k => Object.fromEntries(Object.entries(k).map(([n, v]) => [n, n === 'e' ? v : new THREE.Color(v)])));

function noise2(x, y) {
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}
/* Wind-built dunes: a long windward slope, a sharp crest, then a steep slip face. */
function height(x, z) {
  const warp = 2.6 * noise2(x * 0.028 + 9, z * 0.034) + 0.5 * noise2(x * 0.09, z * 0.1 + 4);
  const p = x * 0.052 - z * 0.075 + warp;
  const f = p - Math.floor(p), c = 0.7;
  const a1 = f / c, a2 = (1 - f) / (1 - c), k = 0.16, q = Math.max(k - Math.abs(a1 - a2), 0) / k;
  const s = Math.max(0, Math.min(a1, a2) - q * q * k * 0.25);
  const amp = 1.2 + 5.2 * noise2(x * 0.03 + 40, z * 0.03 + 7);
  const far = Math.min(1, Math.max(0, (-z - 20) / 60));
  return s * s * (3 - 2 * s) * 0.45 * amp + s * 0.55 * amp + far * 5 * noise2(x * 0.02 + 3, z * 0.02) - 2.6;
}

export function createScene(canvas, { reduced, onBeacons }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  const U = {
    uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSand: { value: new THREE.Color() },
    uLight: { value: new THREE.Color() }, uShade: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3() }, uMoon: { value: new THREE.Vector3() }, uKey: { value: new THREE.Vector3() },
    uNight: { value: 0 }, uTime: { value: 0 },
  };

  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 uTop,uHor,uLight,uSun,uMoon;uniform float uNight,uTime;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);
        vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.5,y),.62));
        float s=max(dot(n,uSun),0.);
        float up=smoothstep(-.06,.02,uSun.y);
        c+=uLight*(pow(s,14.)*.12+pow(s,120.)*.3)*(1.-uNight*.85);
        c=mix(c,vec3(1.,.96,.86),smoothstep(.99915,.9994,s)*up);
        float m=max(dot(n,uMoon),0.);
        c+=vec3(.55,.68,.85)*(pow(m,260.)*.22)*uNight;
        float disc=smoothstep(.99955,.9997,m);
        float bite=smoothstep(.9993,.99955,dot(n,normalize(uMoon+vec3(.017,.010,0.))));
        c=mix(c,vec3(.96,.97,.93),disc*(1.-bite)*uNight);
        vec3 g=floor(n*170.);float st=h(g);vec3 q=fract(n*170.)-.5;
        c+=step(.9965,st)*smoothstep(.42,.0,length(q))*uNight*smoothstep(.03,.25,y)*(.6+.4*sin(uTime*1.6+st*900.));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));
  scene.add(sky);

  const small = innerWidth < 700;
  /* Rows and columns bunch up near the camera, where detail shows */
  const geo = new THREE.PlaneGeometry(2, 1, small ? 240 : 420, small ? 260 : 440);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = pos.getY(i) + 0.5, z = 20 - 165 * Math.pow(v, 1.9), x = pos.getX(i) * (17 + (20 - z) * 0.95);
    pos.setXYZ(i, x, height(x, z), z);
  }
  geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 w,n;uniform vec3 uHor,uSand,uLight,uShade,uKey;uniform float uNight,uTime;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){
        vec3 V=normalize(cameraPosition-w);float dist=length(cameraPosition-w);
        vec3 N=normalize(n);
        float near=smoothstep(46.,6.,dist);
        float ph=w.x*5.2-w.z*3.4+vn(w.xz*.55)*9.;
        N=normalize(N+vec3(cos(ph)*.17,0.,-cos(ph)*.11)*near*smoothstep(.75,.97,n.y));
        float dl=dot(N,uKey);
        float lit=smoothstep(-.12,.75,dl);
        vec3 c=mix(uSand*uShade*1.15,uSand*uLight*1.12,lit);
        c+=uHor*.10*(.5+.5*N.y);
        float rim=pow(1.-max(dot(N,V),0.),3.5);
        c+=uLight*rim*.24*(1.-uNight*.4);
        float drift=vn(vec2(w.x*.5-uTime*1.5,w.z*1.6+w.x*.2));
        c+=uLight*smoothstep(.72,1.,drift)*.07*smoothstep(2.,60.,dist);
        vec2 gc=floor(w.xz*26.);float gl=h(gc);
        c+=uLight*step(.9955,gl)*pow(max(dot(reflect(-V,normalize(N+(vec3(h(gc+3.),h(gc+7.),h(gc+11.))-.5)*.9)),uKey),0.),14.)*1.5*near;
        c=mix(c,uHor,smoothstep(26.,128.,dist)*.96);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })));

  /* Blown sand */
  const N = small ? 260 : 700, pp = new Float32Array(N * 3), ps = new Float32Array(N);
  for (let i = 0; i < N; i++) { pp.set([(Math.random() - .5) * 70, Math.random() * 6 - 1, -Math.random() * 45 + 10], i * 3); ps[i] = Math.random(); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('s', new THREE.BufferAttribute(ps, 1));
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float s;varying float a;uniform float uTime;void main(){vec3 p=position;
      p.x=mod(p.x+35.+uTime*(1.4+s*3.),70.)-35.;p.y+=sin(uTime*.7+s*40.)*.5;
      vec4 m=modelViewMatrix*vec4(p,1.);a=(.2+.5*s)*smoothstep(35.,26.,abs(p.x));gl_PointSize=(16.+22.*s)/-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'varying float a;uniform vec3 uLight;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(uLight,a*smoothstep(.5,.1,r));\n#include <colorspace_fragment>\n}',
  }));
  scene.add(dust);

  /* One beacon per emirate, ordered west to east */
  const spots = small ? [[-8.2, -14], [-9, -33], [-2.6, -6], [-1, -27], [4.6, -34], [3.1, -17], [3.7, -4]] : [[-19, -17], [-15, -33], [-5.5, -15], [1, -33], [7, -16], [17, -33], [18.5, -17]];
  const beacons = spots.map(([x, z], i) => {
    const y = height(x, z);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { ...U, uHot: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float uNight,uHot,uTime;void main(){
        float core=smoothstep(.5,.0,abs(v.x-.5)*7.);float halo=smoothstep(.5,.0,abs(v.x-.5));
        float f=pow(1.-v.y,1.5);float pulse=smoothstep(.06,.0,abs(fract(v.y-uTime*.16)-.5)-.02)*.35*f;
        vec3 c=mix(vec3(.02,.42,.46),vec3(.45,.98,.90),uNight);
        c=mix(c,vec3(1.,.62,.25),uHot);
        gl_FragColor=vec4(c,(core*(.95*f+pulse)+halo*halo*.26*f)*(1.+uHot*.5));
        #include <colorspace_fragment>
      }`,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1).translate(0, .5, 0), mat);
    m.position.set(x, y - .2, z); m.scale.y = 5;
    scene.add(m);
    return { name: EMIRATES[i], m, target: 5, hot: 0, base: new THREE.Vector3(x, y, z) };
  });

  let hour = dubaiHour(), target = hour, px = 0, py = 0, sx = 0, sy = 0, scroll = 0, running = false, raf = 0, w = 1, h = 1, last = 0;
  const v = new THREE.Vector3();

  function light() {
    const { el, half, solarHour } = solar(hour);
    let i = 0; while (i < K.length - 2 && el > K[i + 1].e) i++;
    const a = K[i], b = K[i + 1], t = Math.min(1, Math.max(0, (el - a.e) / (b.e - a.e)));
    for (const [u, k] of [['uTop', 'top'], ['uHor', 'hor'], ['uSand', 'sand'], ['uLight', 'light'], ['uShade', 'shade']]) U[u].value.copy(a[k]).lerp(b[k], t);
    const night = Math.min(1, Math.max(0, (-el - 2) / 9)); U.uNight.value = night;
    /* Arc is compressed so the sun stays in frame */
    const arc = (k, span, top) => { const x = Math.min(1.25, Math.max(-1.25, k)); return v.set(x * span, Math.cos(x * Math.PI / 2) * top - .012, -1).normalize().clone(); };
    const wide = Math.min(1, cam.aspect / 1.5), lift = cam.aspect < 1 ? .27 : 0;
    U.uSun.value.copy(arc((solarHour - 12) / half, .74 * wide, .44 + lift));
    const mh = ((solarHour + 12) % 24) - 12;
    U.uMoon.value.copy(arc(mh / (12 - half), .62 * wide, .42 + lift));
    const k = U.uKey.value.copy(U.uSun.value).lerp(U.uMoon.value, night); k.z *= .55; k.y = Math.max(k.y, .1) + .12; k.normalize();
  }
  function frame(ms) {
    const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms;
    if (!reduced) U.uTime.value += dt;
    let dh = target - hour; if (dh > 12) dh -= 24; if (dh < -12) dh += 24;
    hour = (hour + dh * (reduced ? 1 : Math.min(1, dt * 5)) + 24) % 24;
    light();
    sx += (px - sx) * .04; sy += (py - sy) * .04;
    const portrait = cam.aspect < 1;
    cam.position.set(sx * 2.2, 5.6 - scroll * 2.4 - sy * .5, 19 - scroll * 9);
    cam.lookAt(sx * .7, (portrait ? 9.4 : 7.6) + scroll * 1.5, -30);
    for (const b of beacons) {
      b.m.scale.y += (b.target - b.m.scale.y) * .06;
      const u = b.m.material.uniforms.uHot; u.value += (b.hot - u.value) * .15;
      b.m.rotation.y = Math.atan2(cam.position.x - b.base.x, cam.position.z - b.base.z);
    }
    renderer.render(scene, cam);
    onBeacons?.(beacons.map(b => { v.copy(b.base); v.y += b.m.scale.y * .5; v.project(cam); return { name: b.name, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h }; }));
    if (running && !reduced) raf = requestAnimationFrame(frame);
  }
  const once = () => { if (reduced || !running) frame(performance.now()); };
  function resize() {
    w = canvas.clientWidth || 1; h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 58 : 46; cam.updateProjectionMatrix(); once();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  return {
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    setHour(x) { target = x; once(); },
    pointer(x, y) { px = x; py = y; },
    scroll(s) { scroll = s; },
    hot(name) { beacons.forEach(b => { b.hot = b.name === name ? 1 : 0; }); once(); },
    counts(c) { beacons.forEach(b => { b.target = 5 + Math.min(9, 2.4 * Math.log2(1 + (c[b.name] || 0))); }); once(); },
    destroy() { this.stop(); ro.disconnect(); renderer.dispose(); },
  };
}
