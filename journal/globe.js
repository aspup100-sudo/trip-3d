// 3D 여행 지구본 — three.js (jsDelivr ESM)
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
let T = null;

const v3 = (lat, lng, r = 1) => {
  const p = (90 - lat) * Math.PI / 180, l = (lng + 180) * Math.PI / 180;
  return new T.Vector3(-r * Math.sin(p) * Math.cos(l), r * Math.cos(p), r * Math.sin(p) * Math.sin(l));
};

function arc(a, b, n = 64) { // great-circle arc lifted by distance
  const A = v3(a[0], a[1]), B = v3(b[0], b[1]), ang = A.angleTo(B), pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = Math.sin(ang);
    const p = s < 1e-6 ? A.clone() : A.clone().multiplyScalar(Math.sin((1 - t) * ang) / s).add(B.clone().multiplyScalar(Math.sin(t * ang) / s));
    pts.push(p.normalize().multiplyScalar(1.004 + Math.sin(Math.PI * t) * ang * .16));
  }
  return pts;
}

function tagTexture(text, color) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), f = "28px 'Special Elite', 'Courier New', monospace";
  x.font = f; const w = Math.ceil(x.measureText(text).width) + 36; c.width = w; c.height = 52;
  x.fillStyle = "#f5eedf"; x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 6; x.shadowOffsetY = 2; x.fillRect(4, 4, w - 8, 42);
  x.shadowColor = "transparent"; x.font = f; x.fillStyle = color; x.textBaseline = "middle"; x.fillText(text, 18, 27);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return {t, ar: w / 52};
}

export async function mountGlobe(el, opt) {
  const st = s => { try { opt.onStage && opt.onStage(s); } catch (e) {} };
  st("3D 엔진 받는 중");
  T = T || await import(THREE_URL);
  st("글씨체 준비 중");
  try { await Promise.race([document.fonts.load("28px 'Special Elite'"), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  st("화면 만드는 중");
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const R = new T.WebGLRenderer({antialias: true, alpha: true});
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W(), H()); R.outputColorSpace = T.SRGBColorSpace;
  el.appendChild(R.domElement); R.domElement.style.touchAction = "none";
  const S = new T.Scene(), C = new T.PerspectiveCamera(32, W() / H(), .004, 100);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const fit = () => { const hf = 2 * Math.atan(Math.tan(16 * Math.PI / 180) * C.aspect), f = Math.min(hf, 32 * Math.PI / 180); return 1.18 / Math.sin(f / 2); };
  let dist = fit() * (opt.zoom || 1); C.position.set(0, 0, dist);
  const hemi = new T.HemisphereLight(0xfffaf0, 0xb8a88f, 2.0); S.add(hemi);
  const sun = new T.DirectionalLight(0xfff4e2, 1.6); sun.position.set(-3, 2.5, 4); S.add(sun); S.add(sun.target);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0002; sun.shadow.normalBias = .0004; Object.assign(sun.shadow.camera, {left: -.16, right: .16, top: .16, bottom: -.16, near: .01, far: 3});

  const G = new T.Group(); S.add(G);
  st("지구 지도 받는 중");
  const tex = await new T.TextureLoader().loadAsync(opt.texture); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = R.capabilities.getMaxAnisotropy();
  const gmat = new T.MeshStandardMaterial({map: tex, roughness: .95, metalness: 0});
  gmat.onBeforeCompile = sh => { // 가까이 가면 종이 결·잉크 번짐이 보이게 (흐릿함 감추기)
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
 { vec2 q = vMapUv * vec2(2400., 1200.); float n = gn(q) * .5 + gn(q * 2.7) * .3 + gn(q * 7.3) * .2; float fib = gn(vec2(q.x * 9., q.y * .6));
   float lum = dot(diffuseColor.rgb, vec3(.3,.59,.11));
   diffuseColor.rgb *= .93 + n * .1 - fib * .025;
   diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.15, smoothstep(.55, .3, lum) * .35); }`);
  };
  const globe = new T.Mesh(new T.SphereGeometry(1, 160, 120), gmat); globe.receiveShadow = true; G.add(globe);

  const deco = [];
  // route
  const route = opt.route || [];
  for (let i = 0; i < route.length - 1; i++) {
    const g = new T.BufferGeometry().setFromPoints(arc(route[i], route[i + 1]));
    const ln = new T.Line(g, new T.LineDashedMaterial({color: 0x3a3530, dashSize: .012, gapSize: .018, transparent: true, opacity: .85}));
    ln.computeLineDistances(); G.add(ln); deco.push(ln);
  }
  // cities (magnet sprites + tags)
  st("도시 자석 붙이는 중");
  const picks = [], loader = new T.TextureLoader();
  for (const c of opt.cities || []) {
    if (c.img) {
      const t = await loader.loadAsync(c.img); t.colorSpace = T.SRGBColorSpace;
      const m = new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, depthTest: false, opacity: 1, color: c.on ? 0xffffff : 0xe6dfd2}); // 아직 일기 없는 도시는 살짝 바랜 색 (투명하진 않게)
      const s = new T.Sprite(m), h = c.h || .16; s.center.set(.5, 0);
      { const ar = t.image.width / t.image.height, w = Math.min(h * ar, .085); s.scale.set(w, w / ar, 1); } /* 옆으로 넓은 자석은 폭 기준으로 줄여서 덜 가리게 */ s.position.copy(v3(c.mlat ?? c.lat, c.mlng ?? c.lng, 1.002)); s.renderOrder = 2 + Math.round((90 - c.lat) / 10); // 남쪽 도시가 앞에
      s.userData.key = c.key; s.userData.op = 1; G.add(s); picks.push(s);
    }
    if (c.tag) {
      const {t, ar} = tagTexture(c.tag, c.color || "#3a3530");
      const s = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, depthTest: false, opacity: c.on === false ? .5 : 1}));
      const h = c.tagH || .045; s.center.set(.5, 1.25); s.scale.set(h * ar, h, 1); s.position.copy(v3(c.lat, c.lng, 1.003)); s.renderOrder = 3;
      s.userData.key = c.key; G.add(s); picks.push(s);
    }
    // 자석은 실제 위치에 작게 (압정·실 없음)
  }

  // orientation: rotate globe so focus faces camera
  let rx = 0, ry = 0, vx = 0, vy = 0, auto = true;
  const focus = opt.focus || [40, -75];
  ry = -(focus[1] + 90) * Math.PI / 180; rx = focus[0] * Math.PI / 180 * .85;
  const apply = () => { G.rotation.set(rx, ry, 0, "XYZ"); };

  // input
  let drag = null, moved = 0; const ptrs = new Map(); let pinch0 = 0, dist0 = dist;
  const cv = R.domElement;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); auto = false;
    if (ptrs.size === 1) { drag = [e.clientX, e.clientY]; moved = 0; vx = vy = 0; }
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = dist; if (B) B.d0 = B.d; drag = null; } });
  cv.addEventListener("pointermove", e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (B) { B.d = Math.max(.25, Math.min(1.2, B.d0 * pinch0 / d)); return; } dist = Math.min(fit() * 1.6, Math.max(1.5, dist0 * pinch0 / d)); return; }
    if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    if (B) { B.user = true; B.yaw -= dx * .006; B.tilt = Math.max(.35, Math.min(1.32, B.tilt + dy * .004)); return; }
    const k = .0024 * (dist - 1) / 2.4; vy = dx * k; vx = dy * k; ry += vy; rx = Math.max(-1.4, Math.min(1.4, rx + vx)); });
  const up = e => { ptrs.delete(e.pointerId);
    if (drag && moved < 8 && !B) { audio(); pick(e); }
    else if (drag && moved < 8 && B && B.D && B.D.pols && B.D.pols.length && B.onPhoto && (() => { const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), C);
      const h = rc.intersectObjects(B.D.pols, false)[0]; if (h) { B.onPhoto(h.object.userData.q); return true; } return false; })()) {}
    else if (drag && moved < 8 && B && B.D && B.D.doll) { const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), C);
      if (rc.intersectObject(B.D.doll, true).length) B.D.poke(); }
    drag = null; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { ptrs.delete(e.pointerId); drag = null; });
  cv.addEventListener("wheel", e => { e.preventDefault(); auto = false; if (B) { B.d = Math.max(.25, Math.min(1.2, B.d * (1 + e.deltaY * .001))); return; } dist = Math.min(fit() * 1.6, Math.max(1.5, dist * (1 + e.deltaY * .0012))); }, {passive: false});
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(e) {
    const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, C); let key = (ray.intersectObjects(picks.filter(p => p.visible), false)[0] || {object: {userData: {}}}).object.userData.key;
    if (!key) { // 자석 근처만 눌러도 되게 (손가락 크기 여유)
      let best = 1e9; const px = e.clientX - r.left, py = e.clientY - r.top, v = new T.Vector3();
      for (const p of picks) { if (!p.visible) continue; p.getWorldPosition(v); v.project(C); const sx = (v.x + 1) / 2 * r.width, sy = (1 - v.y) / 2 * r.height - 18, d = Math.hypot(sx - px, sy - py); if (d < 46 && d < best) { best = d; key = p.userData.key; } } }
    if (key && opt.onPick) opt.onPick(key);
  }

  // ── 도시가 지구본에서 솟아오르기 ──
  let B = null, camK = 0, Dmod = null; const cw = new T.Vector3(), nW = new T.Vector3(), uW = new T.Vector3(), eW = new T.Vector3(), tp = new T.Vector3(), tl = new T.Vector3(), up0 = new T.Vector3();
  const homePos = new T.Vector3(), lookCur = new T.Vector3();
  function burstCam(now) {
    const dt = Math.min(.1, (now - (burstCam.last || now)) / 1000); burstCam.last = now;
    { const RF = (B && B.rf) || PRE; if (RF && !RF.done) { const u = Math.min(1, (now - RF.ts) / 1100), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; rx = RF.rx0 + (RF.rx1 - RF.rx0) * e; ry = RF.ry0 + (RF.ry1 - RF.ry0) * e; apply(); if (u >= 1) { RF.done = true; if (B) B.rf = null; } } }
    if (B) { camK = Math.min(1, camK + dt / 1.9); B.holder.getWorldPosition(cw);
      if (B.t0 && !B.user) { const ts = (now - B.t0) / 1000, u = Math.min(1, Math.max(0, (ts - 3.6) / 2.2)), e = u * u * (3 - 2 * u);
        B.yaw = B.yaw0 + Math.sin(ts * .22) * .2 * (1 - e * .6);
        B.tilt = 1.1 + .2 * e; B.d = .56 - .14 * e; B.look = .012 + .02 * e; } } // 둘이 서고 나면 눈높이로 천천히 내려앉기
    else { camK = Math.max(0, camK - dt / 1.1); }
    const k = camK < .5 ? 4 * camK * camK * camK : 1 - Math.pow(-2 * camK + 2, 3) / 2;
    if (B || Bold) { (B || Bold).holder.getWorldPosition(cw); nW.copy(cw).normalize(); uW.set(0, 1, 0).addScaledVector(nW, -nW.y).normalize(); eW.crossVectors(uW, nW);
      const st = B || Bold; const dir = new T.Vector3().addScaledVector(nW, Math.cos(st.tilt)).addScaledVector(uW, -Math.sin(st.tilt) * Math.cos(st.yaw)).addScaledVector(eW, Math.sin(st.tilt) * Math.sin(st.yaw));
      tp.copy(cw).addScaledVector(dir, st.d); tl.copy(cw).addScaledVector(nW, st.look || .012);
      homePos.set(0, 0, dist);
      C.position.lerpVectors(homePos, tp, k); lookCur.lerpVectors(new T.Vector3(), tl, k); up0.set(0, 1, 0).lerp(nW, k).normalize(); C.up.copy(up0); C.lookAt(lookCur);
      const sh = (opt.shift || .16) * k; if (sh > .001) C.setViewOffset(W(), H(), 0, H() * sh, W(), H()); else C.clearViewOffset(); deco.forEach(o => o.visible = k < .3);
      { const hz = dir.clone().addScaledVector(nW, -dir.dot(nW)).normalize(), sd = new T.Vector3().crossVectors(nW, hz); sun.position.copy(cw).addScaledVector(nW, .8).addScaledVector(hz, .55).addScaledVector(sd, .18); } /* 해는 항상 보는 쪽(카메라 뒤 위)에: 앞면이 밝고 그림자는 뒤로 */ sun.target.position.copy(cw); sun.castShadow = k > .5; hemi.intensity = 2.0 - k * .1; sun.intensity = 1.6 + k * .55; /* 도시 안에선 해를 낮추고 대비를 키워서 그림자로 깊이감 */ // 그림자는 은은하게
      if (B && k >= 1 && !B.t0) { B.t0 = now; tearSound(); }
      if (B && B.t0) { const tt = (now - B.t0) / 1000 * (window.__burstSlow || 1); if (tt > .15 && tt < 1.2) { const a = (1.2 - tt) * .0011; C.position.x += (Math.random() - .5) * a; C.position.y += (Math.random() - .5) * a; } } // 찢어질 때 살짝 흔들림
      if (B && B.t0 && Dmod) Dmod.tick((now - B.t0) / 1000 * (window.__burstSlow || 1));
      if (!B && camK <= 0 && Bold) { C.clearViewOffset(); deco.forEach(o => o.visible = true); Bold.D.dispose(); Bold.holder.removeFromParent(); Bold = null; sun.position.set(-3, 2.5, 4); sun.target.position.set(0, 0, 0); sun.castShadow = false; picks.forEach(p => p.visible = true); }
    }
  }
  let Bold = null, PRE = null, AC = null;
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} return AC; }
  function tearSound() { // 종이 찢는 소리: 잘게 끊기는 잡음을 0.9초 동안
    const ac = AC; if (!ac || ac.state !== "running") return; const t0 = ac.currentTime + .12, len = 1.0, sr = ac.sampleRate, buf = ac.createBuffer(1, sr * len, sr), d = buf.getChannelData(0);
    let env = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; if (Math.random() < .004) env = .5 + Math.random() * .5; env *= .9985; const fade = Math.min(1, t / .05) * Math.max(0, 1 - t / len); d[i] = (Math.random() * 2 - 1) * env * fade * (t < .35 ? .5 : 1); }
    const src = ac.createBufferSource(); src.buffer = buf; const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(1800, t0); bp.frequency.linearRampToValueAtTime(3600, t0 + len); bp.Q.value = .7;
    const g = ac.createGain(); g.gain.value = .55; src.connect(bp).connect(g).connect(ac.destination); src.start(t0); }
  async function burst(lat, lng, opt2) {
    if (B) unburst(true);
    // 누르자마자 반응: 지구본부터 돌리기 시작 (도시는 그동안 뒤에서 준비)
    auto = false; vx = vy = 0; let ry1 = -(lng + 90) * Math.PI / 180; const rx1 = lat * Math.PI / 180 * .85; ry1 += Math.round((ry - ry1) / (Math.PI * 2)) * Math.PI * 2;
    const rf = {rx0: rx, ry0: ry, rx1, ry1, ts: performance.now()}; PRE = rf; picks.forEach(p => p.visible = false); deco.forEach(o => o.visible = false); burstCam.last = performance.now();
    const {buildDiorama} = await import(opt.burstUrl);
    const sc = .052, holder = new T.Group(); holder.position.copy(v3(lat, lng, 1.0005));
    holder.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), holder.position.clone().normalize()); holder.scale.setScalar(sc);
    const q = holder.quaternion, tv = new T.Vector3();
    const uvAt = (x, z) => { tv.set(x, 0, z).applyQuaternion(q).multiplyScalar(sc).add(holder.position).normalize();
      const la = 90 - Math.acos(Math.max(-1, Math.min(1, tv.y))) * 180 / Math.PI, ln = Math.atan2(tv.z, -tv.x) * 180 / Math.PI - 180;
      return [(((ln + 180) / 360) % 1 + 1) % 1, (la + 90) / 180]; };
    let D; try { D = await buildDiorama(T, {...opt2, curv: 1 / sc, uvAt, surfTex: tex}); } catch (e) { console.warn("burst failed", e); PRE = null; deco.forEach(o => o.visible = true); faceCheck(); throw e; }
    holder.add(D.root);
    try { holder.traverse(o => { const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => m.map && R.initTexture(m.map)); }); if (R.compileAsync) await Promise.race([R.compileAsync(holder, C), new Promise(r => setTimeout(r, 700))]); } catch (e) {} // 줌 들어가기 전에 미리 준비 (아이폰에서 안 끝나는 경우가 있어 0.7초까지만 기다림)
    G.add(holder); Dmod = D;
    PRE = null; picks.forEach(p => p.visible = false); burstCam.last = performance.now();
    B = {holder, D, onPhoto: opt2.onPhoto, rf: rf.done ? null : rf, yaw: opt2.yaw ?? .35, yaw0: opt2.yaw ?? .35, tilt: 1.1, d: .56, d0: .56, t0: 0, user: false};
  }
  function unburst(now) { if (!B) return; Bold = B; B = null; burstCam.last = performance.now(); if (now) { camK = 0; burstCam(performance.now()); } }
  const wp = new T.Vector3(), cd = new T.Vector3();
  function faceCheck() { cd.copy(C.position).normalize(); for (const s of picks) { s.getWorldPosition(wp); const k = wp.normalize().dot(cd); s.visible = k > .05; s.material.opacity = (s.userData.op ?? 1) * Math.min(1, (k - .05) / .08); } }
  const onResize = () => { R.setSize(W(), H()); C.aspect = W() / H(); C.updateProjectionMatrix(); };
  const ro = new ResizeObserver(onResize); ro.observe(el);
  let raf = 0, alive = true, t0 = performance.now();
  const intro = opt.intro !== false;
  if (opt.preload && opt.burstUrl) setTimeout(() => { if (alive) import(opt.burstUrl).then(m => m.preloadCity && opt.preload.forEach(p => m.preloadCity(T, p.key, p.src))).catch(() => {}); }, 1800); // 도시 모델 미리 받아 두기
  (function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    if (intro) { const k = Math.min(1, (now - t0) / 1600), e2 = 1 - Math.pow(1 - k, 3); C.position.z = dist + (1 - e2) * 3; G.rotation.y = ry - (1 - e2) * 1.6; G.rotation.x = rx; if (k < 1) { R.render(S, C); return; } }
    if (B || camK > 0 || (PRE && !PRE.done)) { burstCam(now); R.render(S, C); return; }
    if (!drag) { vx *= .9; vy *= .9; ry += vy + (auto ? .0009 : 0); rx = Math.max(-1.4, Math.min(1.4, rx + vx)); }
    C.position.set(0, 0, C.position.z + (dist - C.position.z) * .18); C.up.set(0, 1, 0); C.lookAt(0, 0, 0); apply(); faceCheck(); R.render(S, C);
  })(t0);

  return {
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); cv.remove(); },
    burst, unburst: () => unburst(false), get bursting() { return !!B; },
    focus(lat, lng) { auto = false; ry = -(lng + 90) * Math.PI / 180; rx = lat * Math.PI / 180 * .85; vx = vy = 0; dist = Math.min(dist, 2.55); }
  };
}
