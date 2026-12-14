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
  T = T || await import(THREE_URL);
  try { await document.fonts.load("28px 'Special Elite'"); } catch (e) {}
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const R = new T.WebGLRenderer({antialias: true, alpha: true});
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W(), H()); R.outputColorSpace = T.SRGBColorSpace;
  el.appendChild(R.domElement); R.domElement.style.touchAction = "none";
  const S = new T.Scene(), C = new T.PerspectiveCamera(32, W() / H(), .1, 100);
  const fit = () => { const hf = 2 * Math.atan(Math.tan(16 * Math.PI / 180) * C.aspect), f = Math.min(hf, 32 * Math.PI / 180); return 1.18 / Math.sin(f / 2); };
  let dist = fit() * (opt.zoom || 1); C.position.set(0, 0, dist);
  S.add(new T.HemisphereLight(0xfffaf0, 0xb8a88f, 2.0));
  const sun = new T.DirectionalLight(0xfff4e2, 1.6); sun.position.set(-3, 2.5, 4); S.add(sun);

  const G = new T.Group(); S.add(G);
  const tex = await new T.TextureLoader().loadAsync(opt.texture); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = R.capabilities.getMaxAnisotropy();
  G.add(new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.MeshStandardMaterial({map: tex, roughness: .95, metalness: 0})));

  // route
  const route = opt.route || [];
  for (let i = 0; i < route.length - 1; i++) {
    const g = new T.BufferGeometry().setFromPoints(arc(route[i], route[i + 1]));
    const ln = new T.Line(g, new T.LineDashedMaterial({color: 0x3a3530, dashSize: .012, gapSize: .018, transparent: true, opacity: .85}));
    ln.computeLineDistances(); G.add(ln);
  }
  // cities (magnet sprites + tags)
  const picks = [], loader = new T.TextureLoader();
  for (const c of opt.cities || []) {
    if (c.img) {
      const t = await loader.loadAsync(c.img); t.colorSpace = T.SRGBColorSpace;
      const m = new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, depthTest: false, opacity: c.on ? 1 : .32, color: c.on ? 0xffffff : 0xb9b2a6});
      const s = new T.Sprite(m), h = c.h || .16; s.center.set(.5, 0);
      s.scale.set(h * t.image.width / t.image.height, h, 1); s.position.copy(v3(c.mlat ?? c.lat, c.mlng ?? c.lng, 1.002)); s.renderOrder = 2;
      s.userData.key = c.key; s.userData.op = c.on ? 1 : .32; G.add(s); picks.push(s);
    }
    if (c.tag) {
      const {t, ar} = tagTexture(c.tag, c.color || "#3a3530");
      const s = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, depthTest: false, opacity: c.on === false ? .5 : 1}));
      const h = c.tagH || .045; s.center.set(.5, 1.25); s.scale.set(h * ar, h, 1); s.position.copy(v3(c.lat, c.lng, 1.003)); s.renderOrder = 3;
      s.userData.key = c.key; G.add(s); picks.push(s);
    }
    const dot = new T.Mesh(new T.CircleGeometry(.008, 20), new T.MeshBasicMaterial({color: new T.Color(c.color || "#b8483d")}));
    const p = v3(c.lat, c.lng, 1.0015); dot.position.copy(p); dot.lookAt(p.clone().multiplyScalar(2)); G.add(dot);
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
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = dist; drag = null; } });
  cv.addEventListener("pointermove", e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); dist = Math.min(fit() * 1.6, Math.max(1.5, dist0 * pinch0 / d)); return; }
    if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    const k = .0045 * (dist - 1) / 2.4; vy = dx * k; vx = dy * k; ry += vy; rx = Math.max(-1.4, Math.min(1.4, rx + vx)); });
  const up = e => { ptrs.delete(e.pointerId);
    if (drag && moved < 8) pick(e);
    drag = null; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { ptrs.delete(e.pointerId); drag = null; });
  cv.addEventListener("wheel", e => { e.preventDefault(); auto = false; dist = Math.min(fit() * 1.6, Math.max(1.5, dist * (1 + e.deltaY * .0012))); }, {passive: false});
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(e) {
    const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, C); const hit = ray.intersectObjects(picks, false)[0];
    if (hit && opt.onPick) opt.onPick(hit.object.userData.key);
  }

  const wp = new T.Vector3(), cd = new T.Vector3();
  function faceCheck() { cd.copy(C.position).normalize(); for (const s of picks) { s.getWorldPosition(wp); const k = wp.normalize().dot(cd); s.visible = k > .12; s.material.opacity = (s.userData.op ?? 1) * Math.min(1, (k - .12) / .15); } }
  const onResize = () => { R.setSize(W(), H()); C.aspect = W() / H(); C.updateProjectionMatrix(); };
  const ro = new ResizeObserver(onResize); ro.observe(el);
  let raf = 0, alive = true, t0 = performance.now();
  const intro = opt.intro !== false;
  (function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    if (intro) { const k = Math.min(1, (now - t0) / 1600), e2 = 1 - Math.pow(1 - k, 3); C.position.z = dist + (1 - e2) * 3; G.rotation.y = ry - (1 - e2) * 1.6; G.rotation.x = rx; if (k < 1) { R.render(S, C); return; } }
    if (!drag) { vx *= .92; vy *= .92; ry += vy + (auto ? .0009 : 0); rx = Math.max(-1.4, Math.min(1.4, rx + vx)); }
    C.position.z += (dist - C.position.z) * .18; apply(); faceCheck(); R.render(S, C);
  })(t0);

  return {
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); cv.remove(); },
    focus(lat, lng) { auto = false; ry = -(lng + 90) * Math.PI / 180; rx = lat * Math.PI / 180 * .85; vx = vy = 0; dist = Math.min(dist, 2.55); }
  };
}
