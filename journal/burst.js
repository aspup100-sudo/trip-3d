// 지도 종이가 찢어지고 미니어처 도시가 솟아오르는 3D 장면 (three.js)
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
let T = null;

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ease = {out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2};
const clamp01 = v => Math.max(0, Math.min(1, v));

function paperBack(mat) { // 종이 뒷면은 지도 대신 크림색
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(.93,.89,.80);"); };
  return mat;
}

function groundTexture(city, R) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
  x.fillStyle = "#d9cfb9"; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = "#bfb39c"; x.lineWidth = 7;
  for (let i = 0; i <= 512; i += 46) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 60, 512); x.stroke(); }
  for (let j = 0; j <= 512; j += 34) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); }
  if (city === "nyc") { x.fillStyle = "#e9ecea"; x.save(); x.translate(300, 150); x.rotate(.12); x.fillRect(-45, -110, 90, 220); x.restore(); }
  if (city === "dc") { x.fillStyle = "#cfd6c6"; x.fillRect(120, 236, 300, 40); x.fillStyle = "#9db3bd"; x.fillRect(150, 246, 120, 20); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function windowsTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 128); x.fillStyle = "rgba(60,50,40,.28)";
  for (let j = 6; j < 128; j += 12) for (let i = 6; i < 64; i += 12) x.fillRect(i, j, 6, 7);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

/* ── 랜드마크 (단순한 건 직접 3D로) ── */
function mat(c, o = {}) { return new T.MeshStandardMaterial({color: c, roughness: .85, ...o}); }
function shadowy(g) { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; }
function empire() {
  const g = new T.Group(), m = mat(0xd8cdb8), tiers = [[.34, .55], [.28, .35], [.22, .35], [.16, .22], [.1, .14]]; let y = 0;
  for (const [w, h] of tiers) { const b = new T.Mesh(new T.BoxGeometry(w, h, w * .8), m); b.position.y = y + h / 2; g.add(b); y += h; }
  const sp = new T.Mesh(new T.CylinderGeometry(.012, .03, .32, 8), mat(0xc9c0ad)); sp.position.y = y + .16; g.add(sp);
  return shadowy(g);
}
function obelisk() {
  const g = new T.Group(), m = mat(0xf1ece2), h = 1.5;
  const s = new T.Mesh(new T.CylinderGeometry(.045, .07, h, 4, 1), m); s.rotation.y = Math.PI / 4; s.position.y = h / 2; g.add(s);
  const tip = new T.Mesh(new T.ConeGeometry(.032, .09, 4), m); tip.rotation.y = Math.PI / 4; tip.position.y = h + .045; g.add(tip);
  return shadowy(g);
}
function capitol() {
  const g = new T.Group(), w = mat(0xf3eee4);
  const base = new T.Mesh(new T.BoxGeometry(1.0, .16, .34), w); base.position.y = .08; g.add(base);
  const mid = new T.Mesh(new T.BoxGeometry(.38, .26, .3), w); mid.position.y = .21; g.add(mid);
  const drum = new T.Mesh(new T.CylinderGeometry(.11, .12, .16, 24), w); drum.position.y = .42; g.add(drum);
  const dome = new T.Mesh(new T.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), w); dome.scale.y = 1.25; dome.position.y = .5; g.add(dome);
  const st = new T.Mesh(new T.CylinderGeometry(.008, .018, .08, 8), mat(0x8a8a80)); st.position.y = .69; g.add(st);
  return shadowy(g);
}
function cntower() {
  const g = new T.Group(), c = mat(0xd9d4ca);
  const sh = new T.Mesh(new T.CylinderGeometry(.03, .09, 1.5, 3), c); sh.position.y = .75; g.add(sh);
  const pod = new T.Mesh(new T.SphereGeometry(.09, 20, 10), mat(0xcfc8bb)); pod.scale.y = .6; pod.position.y = 1.18; g.add(pod);
  const ring = new T.Mesh(new T.TorusGeometry(.1, .018, 8, 24), mat(0x8b6f5a)); ring.rotation.x = Math.PI / 2; ring.position.y = 1.18; g.add(ring);
  const sp = new T.Mesh(new T.CylinderGeometry(.006, .02, .55, 8), mat(0xb7b0a3)); sp.position.y = 1.62; g.add(sp);
  return shadowy(g);
}
function bridge(len = 1.6) {
  const g = new T.Group(), s = mat(0x9c8a72), deck = new T.Mesh(new T.BoxGeometry(len, .025, .09), s); deck.position.y = .16; g.add(deck);
  for (const x of [-len * .3, len * .3]) { const t = new T.Mesh(new T.BoxGeometry(.06, .4, .1), mat(0xb59f80)); t.position.set(x, .2, 0); g.add(t); }
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = (u - .5) * len; const y = .38 - Math.abs(Math.cos((u - .5) * Math.PI * 1.67)) * .2; pts.push(new T.Vector3(x, Math.max(.17, y), 0)); }
  const cab = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: 0x6e5d48})); g.add(cab);
  return shadowy(g);
}
function tagTex(text) { // 손글씨 꼬리표
  const c = document.createElement("canvas"), W = 512, H = 170; c.width = W; c.height = H; const x = c.getContext("2d");
  x.font = "40px 'Special Elite', 'Courier New', monospace"; const tw = Math.min(W - 40, x.measureText(text).width + 56), th = 74, l = (W - tw) / 2;
  x.strokeStyle = "rgba(60,50,40,.85)"; x.lineWidth = 4; x.beginPath(); x.moveTo(W / 2, th + 14); x.lineTo(W / 2, H); x.stroke();
  x.save(); x.translate(W / 2, th / 2 + 10); x.rotate(-.04); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = 10; x.shadowOffsetY = 4;
  x.fillStyle = "#f7f1e3"; x.beginPath(); x.moveTo(-tw / 2 + 16, -th / 2); x.lineTo(tw / 2, -th / 2); x.lineTo(tw / 2, th / 2); x.lineTo(-tw / 2 + 16, th / 2); x.lineTo(-tw / 2, 0); x.closePath(); x.fill();
  x.shadowColor = "transparent"; x.fillStyle = "#b8483d"; x.beginPath(); x.arc(-tw / 2 + 22, 0, 6, 0, 7); x.fill();
  x.fillStyle = "#2b2621"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 12, 3); x.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function polaroid(url, i) { // 흰 테두리 폴라로이드 사진 (스프라이트: 항상 카메라 쪽을 봄)
  const cv = document.createElement("canvas"); cv.width = 240; cv.height = 284; const x = cv.getContext("2d");
  x.fillStyle = "#fbfaf6"; x.fillRect(0, 0, 240, 284); x.fillStyle = "#d9d3c6"; x.fillRect(14, 14, 212, 212);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { const s = Math.min(im.width, im.height); x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 14, 14, 212, 212); x.strokeStyle = "rgba(0,0,0,.12)"; x.strokeRect(.5, .5, 239, 283); tex.needsUpdate = true; }; im.src = url;
  const sp = new T.Sprite(new T.SpriteMaterial({map: tex, transparent: true, opacity: 0, depthWrite: false})); sp.center.set(.5, 0);
  const w = .3; sp.scale.set(w, w * 284 / 240, 1); sp.material.rotation = ((i * 37) % 9 - 4) * .025; return sp;
}
function standee(img, h) { // 자석 그림을 종이 인형처럼 세우기 (모델 없을 때)
  const tex = new T.TextureLoader().load(img); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({map: tex, transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .9}));
  m.castShadow = true; const g = new T.Group(); g.add(m); g.userData.fit = (a) => { m.scale.set(h * a, h, 1); m.position.y = h / 2; };
  tex.onUpdate = null; const im = new Image(); im.onload = () => g.userData.fit(im.width / im.height); im.src = img; return g;
}

const CITY = {
  nyc: {tall: 1, park: [.32, -.55, .26, .62], water: [[-2.2, .9, 4.4, .8]], lm: g => {
    const e = empire(); e.position.set(.05, 0, .25); g.add(e);
    const b = bridge(1.05); b.position.set(-.25, 0, 1.15); b.rotation.y = .25; g.add(b);
    return [e, b]; }, stand: [["mg_liberty", -1.05, .95, .55]]},
  dc: {tall: .35, water: [[-.7, .55, 1.1, .16]], lm: g => {
    const c = capitol(); c.position.set(.75, 0, -.1); c.rotation.y = -Math.PI / 2; g.add(c);
    const o = obelisk(); o.position.set(-.35, 0, .62); g.add(o); return [c, o]; }, stand: []},
  tor: {tall: .8, water: [[-2.2, 1.0, 4.4, .9]], lm: g => {
    const c = cntower(); c.position.set(.2, 0, .5); g.add(c);
    const dm = new T.Mesh(new T.SphereGeometry(.28, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe8e4dc)); dm.scale.y = .45; dm.position.set(.65, 0, .55); shadowy(dm); g.add(dm);
    return [c, dm]; }, stand: [["mg_maple", -1.1, .2, .35]]},
};

const CACHE = new Map(); // 도시 모델: 한 번 풀어 둔 걸 재사용
async function loadCity(src) {
  const {GLTFLoader} = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm");
  if (typeof src === "string" && src.startsWith("data:")) { const b = atob(src.slice(src.indexOf(",") + 1)), u8 = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i); src = u8.buffer; }
  return typeof src === "string" ? new GLTFLoader().loadAsync(src) : new GLTFLoader().parseAsync(src, "");
}
export function preloadCity(TT, key, src) { T = T || TT; if (!src) return null; if (!CACHE.has(key)) { const p = Promise.resolve(src).then(s => s ? loadCity(s) : null).catch(e => { CACHE.delete(key); console.warn("city model failed", e); return null; }); CACHE.set(key, p); } return CACHE.get(key); }
export async function buildDiorama(TT, opt) {
  T = TT;
  const cfg = CITY[opt.city] || CITY.nyc, R0 = 1.75, rand = rnd(opt.seed || 7), GLOBE = !!opt.curv;
  const cv = (x, z) => GLOBE ? (x * x + z * z) / (2 * opt.curv) : 0; // 지구본 곡률만큼 내리기
  const S = new T.Group();

  // 지도 종이 (구멍 뚫린 바닥 + 찢어지는 조각들)
  const mapTex = await new T.TextureLoader().loadAsync(opt.map); mapTex.colorSpace = T.SRGBColorSpace;
  const SZ = 9, N = GLOBE ? 9 + Math.floor(rand() * 4) : 11, rim = [];
  const ph = [rand() * 9, rand() * 9, rand() * 9, rand() * 9];
  const jag = a => Math.sin(a * 7 + ph[0]) * .012 + Math.sin(a * 23 + ph[1]) * .008 + Math.sin(a * 61 + ph[2]) * .005 + Math.sin(a * 149 + ph[3]) * .003; // 찢긴 결
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + (rand() - .5) * (GLOBE ? .35 : .25); rim.push([a, GLOBE ? R0 * .985 : R0 * (.86 + rand() * .26)]); }
  const rimAt0 = a => { a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); let i = rim.findIndex(r => r[0] > a); if (i < 0) i = N; const p = rim[(i - 1 + N) % N], q = rim[i % N]; let pa = p[0], qa = q[0]; if (qa < pa) qa += Math.PI * 2; let aa = a; if (aa < pa) aa += Math.PI * 2; const t = (aa - pa) / (qa - pa || 1); return p[1] + (q[1] - p[1]) * t + Math.sin(a * 37) * .03; };
  const rimAt = GLOBE ? (a => R0 * (.985 + jag(a))) : rimAt0;
  const uv = opt.uvAt || ((x, z) => [x / SZ + .5, .5 - z / SZ]), surf = opt.surfTex || mapTex;
  const pmat = paperBack(new T.MeshStandardMaterial({map: surf, roughness: .95, side: T.DoubleSide}));
  const emat = new T.MeshStandardMaterial({map: surf, roughness: .95, side: T.DoubleSide}); // 찢긴 가장자리는 하얀 종이 속살
  emat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float edge; varying float vEdge;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvEdge = edge;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vEdge;").replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(.93,.89,.80);\n float fz = fract(sin(dot(floor(vMapUv * 1400.), vec2(12.9898, 78.233))) * 43758.5453), fe = vEdge + (fz - .5) * .38;\n if (fe > .9 && fz > .5) discard;\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.97,.95,.9), smoothstep(.42, .78, fe));");/* 찢긴 단면: 보풀처럼 들쭉날쭉한 흰 섬유 */
  };
  if (!GLOBE) { // 바닥 (구멍)
    const sh = new T.Shape(); sh.moveTo(-SZ / 2, -SZ / 2); sh.lineTo(SZ / 2, -SZ / 2); sh.lineTo(SZ / 2, SZ / 2); sh.lineTo(-SZ / 2, SZ / 2);
    const hole = new T.Path(); for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2, r = rimAt(a); k ? hole.lineTo(Math.cos(a) * r, Math.sin(a) * r) : hole.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.holes.push(hole);
    const g = new T.ShapeGeometry(sh, 4); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let k = 0; k < p.count; k++) { const [a, b] = uv(p.getX(k), p.getZ(k)); u[k * 2] = a; u[k * 2 + 1] = b; }
    g.setAttribute("uv", new T.BufferAttribute(u, 2)); const m = new T.Mesh(g, pmat); m.receiveShadow = true; S.add(m);
  }
  // 조각: 테두리에서 가운데까지의 쐐기, 테두리를 축으로 말려 올라감
  await new Promise(r => requestAnimationFrame(() => r()));
  const flaps = [], SEGU = GLOBE ? 10 : 6, SEGV = 16, FL = GLOBE ? .3 : .5;
  for (let i = 0; i < N; i++) {
    const a0 = rim[i][0], a1 = rim[(i + 1) % N][0] + (i === N - 1 ? Math.PI * 2 : 0);
    const g = new T.BufferGeometry(), cnt = (SEGU + 1) * (SEGV + 1), pos = new Float32Array(cnt * 3), uvs = new Float32Array(cnt * 2), idx = [];
    const flat = [], pl = GLOBE ? .65 + rand() * .55 : 1; // 조각마다 길이 다르게
    for (let v = 0; v <= SEGV; v++) for (let u = 0; u <= SEGU; u++) {
      let a = a0 + (a1 - a0) * (u / SEGU), vv = v / SEGV;
      if (GLOBE) { // 옆선은 지그재그로 찢기고, 끝은 들쭉날쭉
        const side = u === 0 ? 1 : u === SEGU ? -1 : 0, sd = i * 13.7 + side * 3.1;
        if (side) a += side * (Math.sin(vv * 31 + sd) * .018 + Math.sin(vv * 83 + sd * 2) * .008 + .006) * (.3 + vv);
        if (v === SEGV) vv = 1 - (Math.sin(u * 2.7 + i * 5.3) * .5 + .5) * .16 - (rand() * .05);
        else vv *= 1 - (v / SEGV) * .08;
      }
      const r = rimAt(a) * (1 - FL * vv * pl), x = Math.cos(a) * r, z = Math.sin(a) * r;
      flat.push([a, r, vv]); const [s, t] = uv(x, z); const k = v * (SEGU + 1) + u; uvs[k * 2] = s; uvs[k * 2 + 1] = t;
    }
    for (let v = 0; v < SEGV; v++) for (let u = 0; u < SEGU; u++) { const k = v * (SEGU + 1) + u; idx.push(k, k + SEGU + 1, k + 1, k + 1, k + SEGU + 1, k + SEGU + 2); }
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("uv", new T.BufferAttribute(uvs, 2)); g.setIndex(idx);
    const ed = new Float32Array(cnt); for (let v = 0; v <= SEGV; v++) for (let u = 0; u <= SEGU; u++) ed[v * (SEGU + 1) + u] = (u === 0 || u === SEGU || v === SEGV) && v > 0 ? 1 : 0;
    g.setAttribute("edge", new T.BufferAttribute(ed, 1));
    const m = new T.Mesh(g, GLOBE ? emat : pmat); m.castShadow = true; m.receiveShadow = true; S.add(m);
    flaps.push({m, g, flat, pl, delay: rand() * .3, max: GLOBE ? Math.PI * (.8 + rand() * .18) : Math.PI * (1.02 + rand() * .1), cz: GLOBE ? .18 + rand() * .5 : .44 + rand() * .24});
  }
  function bend(f, t) { // 끝(가운데 쪽)부터 말려 올라가며 테두리 쪽으로 굴러감
    const k = ease.io(clamp01((t - f.delay) / (1 - f.delay))), p = f.g.attributes.position;
    for (let i = 0; i < f.flat.length; i++) {
      const [a, r, v] = f.flat[i], rr = rimAt(a), L = rr * FL * f.pl, s = v * L, s0 = L * (1 - k), cl = f.cz * L;
      let dx = 0, dy = 0; const n = 12;
      for (let j = 0; j < n; j++) { const sg = (j + .5) / n * s, al = f.max * clamp01((sg - s0) / cl) * Math.min(1, k * 3); dx += Math.cos(al) * s / n; dy += Math.sin(al) * s / n; }
      const ra = rr - dx, X = Math.cos(a) * ra, Z = Math.sin(a) * ra; p.setXYZ(i, X, Math.max(GLOBE ? .009 : .004, dy * .85) + .002 - cv(X, Z), Z);
    }
    p.needsUpdate = true; f.g.computeVertexNormals();
  }
  flaps.forEach(f => bend(f, 0));
  const cracks = []; const CR = GLOBE ? .32 : 0; // 누른 자리에서 금이 먼저 퍼져 나감
  if (GLOBE) { const cmat = new T.MeshBasicMaterial({color: 0x3a2e24, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
    for (let i = 0; i < N; i++) { const a0 = rim[i][0], n = 26, pts = [], wob = rand() * 9;
      for (let j = 0; j <= n; j++) { const v = j / n, R = rimAt(a0) * v, aa = a0 + (j && j < n ? (Math.sin(v * 37 + wob) * .03 + (rand() - .5) * .05) / (.25 + v) * .25 : 0); pts.push([Math.cos(aa) * R, Math.sin(aa) * R]); }
      const pos = new Float32Array((n + 1) * 2 * 3), idx = [];
      for (let j = 0; j <= n; j++) { const [x, z] = pts[j], [x2, z2] = pts[Math.min(n, j + 1)], [x1, z1] = pts[Math.max(0, j - 1)]; let dx = x2 - x1, dz = z2 - z1; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const w = .0045 * (1.2 - j / n * .6);
        for (let s2 = 0; s2 < 2; s2++) { const sg = s2 ? 1 : -1, X = x - dz * w * sg, Z = z + dx * w * sg; pos.set([X, .0055 - cv(X, Z), Z], (j * 2 + s2) * 3); }
        if (j < n) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.setDrawRange(0, 0);
      const m = new T.Mesh(g, cmat); m.renderOrder = 3; S.add(m); cracks.push({m, g, n, d: rand() * .08}); } }
  let center; { const sh = new T.Shape(); for (let k = 0; k <= 90; k++) { const a = k / 90 * Math.PI * 2, r = rimAt(a) * (1 - FL) + .01; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const g = new T.ShapeGeometry(sh, 4); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let k = 0; k < p.count; k++) { const [a, b] = uv(p.getX(k), p.getZ(k)); u[k * 2] = a; u[k * 2 + 1] = b; }
    for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) - cv(p.getX(k), p.getZ(k)));
    g.setAttribute("uv", new T.BufferAttribute(u, 2)); const cm = paperBack(new T.MeshStandardMaterial({map: surf, roughness: .95, side: T.DoubleSide, transparent: true}));
    center = new T.Mesh(g, cm); center.position.y = .003; S.add(center); }

  // 구멍 속 + 솟아오르는 받침
  let pit;
  if (!GLOBE) { pit = new T.Mesh(new T.CylinderGeometry(R0 * 1.1, R0 * 1.1, 2, 48, 1, true), new T.MeshStandardMaterial({color: 0x3a3128, side: T.BackSide, roughness: 1})); pit.position.y = -1.0; S.add(pit); }
  else { const g = new T.RingGeometry(.001, 1, 96, 14); g.rotateX(-Math.PI / 2); // 안쪽까지 촘촘해야 지구본 곡면 위로 덮임
    { const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), a = Math.atan2(z, x), r = Math.hypot(x, z) * (rimAt(a) - .01); p.setXYZ(k, Math.cos(a) * r, 0, Math.sin(a) * r); } } const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, .003 - cv(p.getX(k), p.getZ(k)));
    pit = new T.Mesh(g, new T.MeshBasicMaterial({color: 0x2e241b, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1})); pit.renderOrder = 2; S.add(pit); }
  if (GLOBE) { // 구멍 둘레 그림자 (깊이감)
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), gr = x.createRadialGradient(128, 128, 128 * .44, 128, 128, 128);
    gr.addColorStop(0, "rgba(40,28,16,0)"); gr.addColorStop(.015, "rgba(40,28,16,.22)"); gr.addColorStop(.1, "rgba(40,28,16,.1)"); gr.addColorStop(.35, "rgba(40,28,16,.03)"); gr.addColorStop(1, "rgba(40,28,16,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c);
    const g = new T.PlaneGeometry(R0 * 4.4, R0 * 4.4, 24, 24); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, .0015 - cv(p.getX(k), p.getZ(k)));
    const ao = new T.Mesh(g, new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false})); ao.renderOrder = 1; S.add(ao); ao.userData.ao = 1; var AO = ao; AO.material.opacity = 0; }
  const plat = new T.Group(); S.add(plat);
  if (GLOBE && opt.water) { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#5f8ea0"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) { const px = Math.random() * 256, py = Math.random() * 256, l = 8 + Math.random() * 22; x.strokeStyle = `rgba(255,255,255,${.08 + Math.random() * .22})`; x.lineWidth = 1 + Math.random() * 1.5; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 3, px + l, py); x.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = T.SRGBColorSpace;
    const g = new T.RingGeometry(R0 * .96, R0 * 1.3, 96, 3); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, .026 - (typeof cv === "function" ? cv(p.getX(k), p.getZ(k)) : 0));
    const ac = document.createElement("canvas"); ac.width = ac.height = 256; const ax = ac.getContext("2d"), rg = ax.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, "#fff"); rg.addColorStop(.9, "#fff"); rg.addColorStop(1, "#000"); ax.fillStyle = rg; ax.fillRect(0, 0, 256, 256);
    const wm = new T.Mesh(g, new T.MeshStandardMaterial({map: t, alphaMap: new T.CanvasTexture(ac), roughness: .3, metalness: .15, transparent: true, opacity: 1, depthWrite: false})); wm.receiveShadow = true; wm.renderOrder = 2; S.add(wm); var WATER = wm; } /* 섬 둘레 강물 */
  const gt = groundTexture(opt.city, R0);
  const disc = new T.Mesh(new T.CylinderGeometry(R0 * (GLOBE ? 1.0 : 1.14), R0 * (GLOBE ? .96 : 1.08), .22, 64), [new T.MeshStandardMaterial({color: 0x7a6a55, roughness: 1}), new T.MeshStandardMaterial({map: gt, roughness: .95}), new T.MeshStandardMaterial({color: 0x6a5a48})]);
  disc.position.y = -.122; disc.receiveShadow = true; plat.add(disc);
  for (const [x, z, w, d] of cfg.water || []) { // 물
    const sh = new T.Shape(); sh.moveTo(x, z); sh.lineTo(x + w, z); sh.lineTo(x + w, z + d); sh.lineTo(x, z + d);
    const g = new T.ShapeGeometry(sh); g.rotateX(Math.PI / 2); const wm = new T.Mesh(g, new T.MeshStandardMaterial({color: 0x8fa9ad, roughness: .4, metalness: .1}));
    wm.position.y = .004; wm.receiveShadow = true; plat.add(wm);
  }
  const inDisc = (x, z, m = .12) => Math.hypot(x, z) < R0 * .84 - m;
  const inWater = (x, z) => (cfg.water || []).some(([a, b, w, d]) => x > a - .05 && x < a + w + .05 && z > b - .05 && z < b + d + .05);
  const inPark = (x, z) => cfg.park && Math.abs(x - cfg.park[0]) < cfg.park[2] / 2 + .06 && Math.abs(z - cfg.park[1]) < cfg.park[3] / 2 + .06;
  const lms = cfg.lm(plat), avoid = lms.map(o => [o.position.x, o.position.z]);
  const nearLm = (x, z) => avoid.some(([a, b]) => Math.hypot(x - a, z - b) < .32);
  // 빌딩
  const pal = [0xc9b79a, 0xb08a6a, 0x9c6a4c, 0xd8cbb3, 0xa9a49a, 0xe3d8c2, 0x8f8578], bl = [];
  for (let gx = -R0; gx <= R0; gx += .19) for (let gz = -R0; gz <= R0; gz += .19) {
    const x = gx + (rand() - .5) * .05, z = gz + (rand() - .5) * .05;
    if (!inDisc(x, z) || inWater(x, z) || inPark(x, z) || nearLm(x, z) || rand() < .12) continue;
    const d = Math.hypot(x, z), h = (.08 + Math.pow(rand(), 2.2) * .7 * cfg.tall) * (1.15 - d / R0 * .45);
    bl.push({x, z, w: .09 + rand() * .07, dz: .09 + rand() * .07, h, c: pal[Math.floor(rand() * pal.length)], d});
  }
  const win = windowsTexture();
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({map: win, roughness: .9}), bl.length);
  im.castShadow = true; im.receiveShadow = true; const col = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3();
  bl.forEach((b, i) => im.setColorAt(i, col.set(b.c))); plat.add(im);
  // 나무 (눈 덮인)
  const trees = []; if (cfg.park) for (let k = 0; k < 70; k++) { const x = cfg.park[0] + (rand() - .5) * cfg.park[2], z = cfg.park[1] + (rand() - .5) * cfg.park[3]; trees.push([x, z, .04 + rand() * .03]); }
  for (let k = 0; k < 40; k++) { const x = (rand() - .5) * 3.2, z = (rand() - .5) * 3.2; if (inDisc(x, z, .1) && !inWater(x, z) && !nearLm(x, z) && !bl.some(b => Math.abs(b.x - x) < .1 && Math.abs(b.z - z) < .1)) trees.push([x, z, .035 + rand() * .02]); }
  const tm = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({color: 0xe9ece6, roughness: 1}), trees.length); tm.castShadow = true; plat.add(tm);
  const stands = (cfg.stand || []).map(([img, x, z, h]) => { const s = standee(opt.img(img), h); s.position.set(x, 0, z); s.rotation.y = .3; plat.add(s); return s; });
  // 도시 통째 모델(GLB)이 있으면 직접 만든 빌딩 대신 사용
  let city = null; const labels = [], props = [], pols = [];
  if (opt.cityModel) {
    try { const gl = await preloadCity(T, opt.city, opt.cityModel); if (!gl) throw new Error("no model");
      const o = gl.scene.clone(), box = new T.Box3().setFromObject(o), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
      const D0 = Math.max(sz.x, sz.z), k = R0 * (GLOBE ? 1.93 : 1.9) / D0, deck = D0 * (opt.deck ?? .072) * k; // 받침 윗면이 지구본 바닥과 맞게
      o.scale.setScalar(k); o.position.set(-c.x * k, -box.min.y * k - (GLOBE ? deck : 0), -c.z * k);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true;
        if (GLOBE && m.material) { const mt = m.material; if (mt.map) { mt.map.anisotropy = 16; mt.map.needsUpdate = true; } mt.metalness = 0; mt.roughness = .82; if (mt.color) mt.color.multiplyScalar(1.04); } /* 또렷하게: 비스듬히 봐도 덜 뭉개지게, 번들거림 빼기 */
 if (m.material) { m.material.roughness = Math.max(.7, m.material.roughness ?? 1); m.material.metalness = 0; } } });
      if (opt.fill) { const pal = [["#c9bda6", "#6f665a"], ["#94654f", "#4d342a"], ["#a9aaa5", "#5c6064"]], mats = pal.map(([w, g]) => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = w; x.fillRect(0, 0, 64, 128);
          for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? "0,0,0" : "255,255,255"},${Math.random() * .06})`; x.fillRect(Math.random() * 64, Math.random() * 128, 2, 2); } /* 바랜 얼룩 */
          x.fillStyle = "rgba(0,0,0,.08)"; for (let q = 0; q < 6; q++) x.fillRect(2 + q * 10, 0, 1, 128); x.fillStyle = g; for (let r = 0; r < 16; r++) for (let q = 0; q < 6; q++) { x.globalAlpha = .7 + Math.random() * .3; x.fillRect(4 + q * 10, 4 + r * 8, 6, 5); } x.globalAlpha = 1;
          const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); /* 빈 블록을 채우는 중간 높이 빌딩 (모형 좌표) */
        const box = (w, h, d, mat, x, y, z) => { const mb = new T.Mesh(new T.BoxGeometry(w, h, d), mat); mb.position.set(x, y, z); mb.castShadow = mb.receiveShadow = true; o.add(mb); return mb; };
        opt.fill.forEach(([x, z, w, d, b, h, ci], n) => { const p = pal[ci % 3], t = mats[ci % 3].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / .02)) / 6, Math.max(1, Math.round(h / .012)) / 16);
          const roof = new T.MeshStandardMaterial({color: p[1], roughness: .95}), trim = new T.MeshStandardMaterial({color: p[0], roughness: .9}), side = new T.MeshStandardMaterial({map: t, roughness: .88});
          box(w, h, d, [side, side, roof, roof, side, side], x, b + h / 2 - .004, z); const top = b + h - .004;
          box(w * 1.06, .004, d * 1.06, trim, x, top + .001, z); /* 옥상 턱 */
          if (h > .08) { const sw = w * .62, sd = d * .62, sh = h * .2; t.repeat.y; box(sw, sh, sd, [side, side, roof, roof, side, side], x, top + sh / 2, z); }
          else if (n % 2 === 0) { const tk = new T.Mesh(new T.CylinderGeometry(.006, .006, .011, 10), new T.MeshStandardMaterial({color: "#7a5a3e", roughness: .95})); tk.position.set(x + w * .2, top + .009, z - d * .15); tk.castShadow = true; o.add(tk);
            const cap = new T.Mesh(new T.ConeGeometry(.0068, .006, 10), tk.material); cap.position.set(tk.position.x, top + .0175, tk.position.z); o.add(cap); } /* 물탱크 */ }); }
      city = new T.Group(); city.add(o); city.rotation.y = opt.cityRot || 0; plat.add(city);
      if (GLOBE && opt.mprops) for (const p of opt.mprops) { // 모델 속 뭉개진 상징물 자리에 또렷한 종이 인형을 세움 (모델 좌표)
        const s = standee(p.src, p.h || .7); s.position.set((p.mx - c.x) * k, ((p.my || 0) - (box.min.y + D0 * (opt.deck ?? .072))) * k * (opt.vex || 1.6) + .01, (p.mz - c.z) * k);
        s.rotation.order = "YXZ"; s.rotation.y = p.ry || 0; s.rotation.x = -Math.PI / 2; s.visible = false;
        if (p.ghost) { const gm = s.children[0], mt = gm.material; mt.transparent = true; mt.opacity = .4; mt.alphaTest = .05; mt.depthWrite = false; mt.color.setRGB(.78, .82, .9); gm.castShadow = false; } /* 일정에만 있는 곳: 흐린 그림자 */
        plat.add(s); props.push(s); }
      if (GLOBE && opt.pols) opt.pols.forEach((q, i) => { // 그날 사진: 장소 입간판 위에 떠 있는 폴라로이드
        const sp = polaroid(q.url, i), y = ((q.my || 0) - (box.min.y + D0 * (opt.deck ?? .072))) * k * (opt.vex || 1.6) + .01 + q.h * .92 + .06;
        sp.position.set((q.mx - c.x) * k, y, (q.mz - c.z) * k); sp.userData.q = q; sp.userData.y0 = y; sp.userData.i = i; sp.renderOrder = 7; plat.add(sp); pols.push(sp); });
      if (GLOBE && opt.labels) for (const L of opt.labels) { // 랜드마크 이름표 (종이 꼬리표 + 막대)
        const sp = new T.Sprite(new T.SpriteMaterial({map: tagTex(L.t), transparent: true, depthWrite: false, opacity: 0})); sp.center.set(.5, 0);
        const w = R0 * .85, ar = sp.material.map.image.height / sp.material.map.image.width; sp.scale.set(w, w * ar, 1);
        sp.position.set((L.x - c.x) * k, L.h * k * (opt.vex || 1.6) + R0 * .02, (L.z - c.z) * k); sp.renderOrder = 6; plat.add(sp); labels.push(sp); }
      if (GLOBE) disc.visible = false;
      im.visible = tm.visible = false; lms.forEach(l => l.visible = false); stands.forEach(x => x.visible = false); (cfg.water ? plat.children.filter(ch => ch.geometry && ch.geometry.type === "ShapeGeometry").forEach(w => w.visible = false) : 0);
    } catch (e) { city = null; console.warn("city model failed", e); }
  }
  // 우리 둘 종이 인형: 받침 앞쪽에 접혀 있다가 일어섬
  let doll = null;
  if (opt.doll) { const h = GLOBE ? (opt.labels ? .62 : .82) : .9; doll = standee(opt.doll, h); const yw = opt.dollYaw ?? .35, rr = R0 * .86;
    doll.position.set(rr * .86, .01, rr * .5); // 앞쪽 오른편: 도시 가운데를 가리지 않게
    { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 32, 2, 64, 32, 60); gr.addColorStop(0, "rgba(30,20,10,.55)"); gr.addColorStop(1, "rgba(30,20,10,0)"); x.setTransform(1, 0, 0, .5, 0, 16); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      const sm = new T.Mesh(new T.PlaneGeometry(h * .75, h * .3), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false})); sm.rotation.x = -Math.PI / 2; sm.position.set(doll.position.x, .012, doll.position.z + h * .04); sm.rotation.z = -yw * .6; plat.add(sm); doll.userData.sh = sm; sm.visible = false; } doll.rotation.y = .55; doll.rotation.order = "YXZ"; doll.rotation.x = -Math.PI / 2; doll.visible = false; plat.add(doll); }
  await new Promise(r => requestAnimationFrame(() => r())); // 한 프레임 쉬어서 화면이 안 멈추게
  // 지도 범위 밖 상징물(자유의 여신상 등)은 종이 인형처럼 가장자리에 세움
  props.push(...(GLOBE && opt.props || []).map(p => { const s = standee(p.src, p.h || .7); s.position.set(p.x * R0, .01, p.z * R0); s.rotation.order = "YXZ"; s.rotation.y = p.ry || .5; s.rotation.x = -Math.PI / 2; s.visible = false; plat.add(s); return s; }));
  // 모델 파일이 있으면 교체
  if (opt.models && opt.models.length) {
    try { const {GLTFLoader} = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm");
      for (const md of opt.models) { const gl = await new GLTFLoader().loadAsync(md.url), o = gl.scene, box = new T.Box3().setFromObject(o), sz = box.getSize(new T.Vector3());
        const k = md.h / sz.y; o.scale.setScalar(k); o.position.set(md.x, -box.min.y * k, md.z); o.rotation.y = md.ry || 0; shadowy(o); plat.add(o); lms.push(o); } } catch (e) {}
  }

  // 찢어질 때 튀는 종이 부스러기
  const bits = [];
  if (GLOBE) { const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(new Float32Array([0, 0, 0, .06, 0, .01, .045, 0, .05, 0, 0, 0, .045, 0, .05, -.01, 0, .035]), 3)); bg.computeVertexNormals();
    const bm = new T.MeshStandardMaterial({color: 0xf1e9d8, roughness: .9, side: T.DoubleSide, emissive: 0x3a352c});
    for (let k = 0; k < 22; k++) { const a = rand() * Math.PI * 2, r = R0 * (.75 + rand() * .3), s = .4 + rand() * .7;
      const m = new T.Mesh(bg, bm); m.scale.setScalar(s); m.visible = false; S.add(m);
      bits.push({m, x: Math.cos(a) * r, z: Math.sin(a) * r, vx: Math.cos(a) * (.4 + rand() * .9), vz: Math.sin(a) * (.4 + rand() * .9), vy: 1.4 + rand() * 1.8, t0: .15 + (GLOBE ? .32 : 0) + rand() * .45, sp: [rand() * 9, rand() * 9, rand() * 9]}); } }
  const TEAR = 1.1, RISE = [.9, 2.0], GROW = [1.4, 3.4], TOP = GLOBE ? (city ? .07 : .03) : 0;
  function tick(t) {
    if (typeof WATER !== "undefined" && WATER) { WATER.material.map.offset.set(t * .012, t * .006); WATER.material.opacity = clamp01((t - 2.0) / 1.0); const ff = clamp01((t - 2.0) / .8); if (ff > 0) { emat.transparent = true; emat.opacity = 1 - ff; for (const f of flaps) f.m.visible = ff < 1; } } /* 강물 차오르면 찢긴 종이는 사라짐 */
    if (GLOBE) { const o = clamp01((t - .35 - CR) / .4) * .92 * (city ? 1 - clamp01((t - 1.95) / .25) : 1); pit.visible = o > .01; pit.material.opacity = o; if (AO) AO.material.opacity = clamp01((t - 1.6) / 1.2); }
    for (const c of cracks) { const k = clamp01((t - c.d) / (CR - .04)); c.g.setDrawRange(0, Math.floor(c.n * k * k * (3 - 2 * k)) * 6); c.m.visible = t < CR + .35; c.m.material.opacity = .85 * (1 - clamp01((t - CR) / .3)); }
    if (t < TEAR + CR + .2) flaps.forEach(f => bend(f, clamp01((t - CR) / TEAR)));
    for (const q of bits) { const u = t - q.t0; if (u < 0 || u > 2.2) { q.m.visible = false; continue; } q.m.visible = true;
      let y = q.vy * u - 2.6 * u * u; const X = q.x + q.vx * u, Z = q.z + q.vz * u, gnd = .004 - cv(X, Z); if (y < gnd) y = gnd;
      q.m.position.set(X, Math.max(gnd, y), Z); const sp = y > gnd + .01 ? u * 7 : 1.4; q.m.rotation.set(q.sp[0] + sp, q.sp[1] + sp * .7, y > gnd + .01 ? q.sp[2] + sp * 1.3 : 0); if (y <= gnd + .001) q.m.rotation.x = 0; }
    if (center.visible) { const k = clamp01((t - CR) / (GLOBE ? .45 : TEAR * .8)); center.position.y = .003 - k * k * 1.2 - (GLOBE ? Math.min(1, t / CR) * .004 : 0); center.rotation.z = k * .5; center.material.opacity = 1 - k; if (k >= 1) center.visible = false; }
    const rk = ease.back(clamp01((t - RISE[0]) / (RISE[1] - RISE[0]))); plat.position.y = -1.3 + rk * (1.3 + TOP); plat.visible = rk > 0;
    if (city && t < GROW[1] + .6) { const k = ease.back(clamp01((t - (GLOBE ? 2.0 : GROW[0])) / 1.1)); city.scale.set(1, Math.max(.0001, k) * (GLOBE ? (opt.vex || 1.6) : 1), 1); } // 건물을 위로 길쭉하게
    lastT = t;
    if (doll && doll.userData.p0 != null) { const u = t - doll.userData.p0; if (u < 1.4) { const d = Math.exp(-u * 3.2); doll.rotation.z = Math.sin(u * 22) * .16 * d; doll.position.y = .01 + Math.max(0, Math.sin(u * 9)) * .12 * d; } else { doll.rotation.z = 0; doll.position.y = .01; doll.userData.p0 = null; } }
    pols.forEach(sp => { const i = sp.userData.i; sp.material.opacity = clamp01((t - 3.5 - i * .1) / .5); sp.position.y = sp.userData.y0 + Math.sin(t * 1.7 + i * 1.3) * .018; });
    if (labels.length && t < 5.2) labels.forEach((s, i) => { s.material.opacity = clamp01((t - 3.3 - i * .12) / .5); });
    if (props.length && t < 4.6) props.forEach((s, i) => { const k = ease.back(clamp01((t - 2.6 - i * .15) / .6)); s.visible = t > 2.55; s.rotation.x = (1 - k) * -Math.PI / 2; });
    if (doll && t < GROW[1] + 1.6) { const k = ease.back(clamp01((t - 3.0) / .7)); doll.visible = t > 2.95; doll.rotation.x = (1 - k) * -Math.PI / 2; const sm = doll.userData.sh; if (sm) { sm.visible = doll.visible; sm.material.opacity = clamp01(k); } }
    if (!city && t < GROW[1] + .6) {
      bl.forEach((b, i) => { const k = ease.back(clamp01((t - GROW[0] - b.d * .45 - (i % 7) * .02) / .55)); Sc.set(b.w, Math.max(.0001, b.h * k), b.dz); V.set(b.x, b.h * k / 2, b.z); M4.compose(V, Q, Sc); im.setMatrixAt(i, M4); });
      im.instanceMatrix.needsUpdate = true;
      trees.forEach(([x, z, s], i) => { const k = ease.back(clamp01((t - GROW[0] - .3 - i * .006) / .4)); Sc.setScalar(Math.max(.0001, s * k)); V.set(x, s * k, z); M4.compose(V, Q, Sc); tm.setMatrixAt(i, M4); }); tm.instanceMatrix.needsUpdate = true;
      lms.forEach((o, i) => { const k = ease.back(clamp01((t - GROW[0] - .5 - i * .25) / .7)); o.scale.y = Math.max(.0001, k) * (o.userData.sy || (o.userData.sy = o.scale.x)); });
      stands.forEach((s, i) => { const k = ease.back(clamp01((t - GROW[0] - 1 - i * .2) / .6)); s.rotation.x = (1 - k) * -Math.PI / 2; });
    }
  }
  let lastT = 0; tick(0);
  return {root: S, tick, doll, pols, poke() { if (doll && doll.visible) doll.userData.p0 = lastT; },
    place(camW) { if (!doll) return; const h = doll.parent.worldToLocal(camW.clone()), x = h.x, z = h.z, l = Math.hypot(x, z) || 1, nx = x / l, nz = z / l, rr = R0 * .84; doll.position.x = nx * rr; doll.position.z = nz * rr; doll.rotation.y = Math.atan2(nx, nz);
      const sm = doll.userData.sh; if (sm) { sm.position.x = doll.position.x; sm.position.z = doll.position.z; sm.rotation.z = -doll.rotation.y; } }, dispose() { S.traverse(o => { if (o.geometry) o.geometry.dispose(); }); S.removeFromParent(); }};
}

export async function mountBurst(el, opt) {
  T = T || await import(THREE_URL);
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const Rn = new T.WebGLRenderer({antialias: true, alpha: true}); Rn.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); Rn.setSize(W(), H());
  Rn.outputColorSpace = T.SRGBColorSpace; Rn.shadowMap.enabled = true; Rn.shadowMap.type = T.PCFSoftShadowMap;
  el.appendChild(Rn.domElement); Rn.domElement.style.touchAction = "none";
  const S = new T.Scene(), C = new T.PerspectiveCamera(34, W() / H(), .1, 60);
  S.add(new T.HemisphereLight(0xfff8ec, 0x9a8a72, 1.5));
  const sun = new T.DirectionalLight(0xfff0d8, 2.0); sun.position.set(-3, 6, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 15}); sun.shadow.bias = -.0005; S.add(sun);
  const D = await buildDiorama(T, opt); S.add(D.root);
  // 카메라 + 입력
  let yaw = opt.yaw ?? .5, pitch = .78, dist = H() > W() ? 7.6 : 6.2, vy = 0, auto = true;
  const cv = Rn.domElement; let drag = null, moved = 0;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; moved = 0; auto = false; vy = 0; });
  cv.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); vy = -dx * .008; yaw += vy; pitch = Math.max(.35, Math.min(1.25, pitch + dy * .005)); });
  const up = () => { drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); dist = Math.max(3.5, Math.min(11, dist * (1 + e.deltaY * .001))); }, {passive: false});

  const ro = new ResizeObserver(() => { Rn.setSize(W(), H()); C.aspect = W() / H(); C.updateProjectionMatrix(); }); ro.observe(el);
  let alive = true, raf = 0; const t0 = performance.now();
  (function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const t = (now - t0) / 1000 * (window.__burstSlow || 1);
    D.tick(t);
    if (!drag) { vy *= .93; yaw += vy + (auto ? .0018 : 0); }
    C.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); C.lookAt(0, .35, 0);
    Rn.render(S, C);
  })(t0);
  return {dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); Rn.dispose(); cv.remove(); }};
}
