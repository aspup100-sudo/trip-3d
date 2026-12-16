// 인터넷 없거나 느릴 때도 앱 화면·일정(trip.bin)·글꼴을 바로 보여 주기 위한 저장. 지도 타일은 저장하지 않음.
const C = "trip3d-v52";
const A = "trip3d-assets"; // 그림·3D 모델·사진: 이름이 안 바뀌는 파일이라 업데이트해도 지우지 않음
const KEEP = [C, A, "trip3d-old"]; // old/ 폴더는 자기 저장소를 따로 씀
const BASE = new URL("./", location).pathname; // 예: /trip-3d/
const SUB = [BASE + "old/", BASE + "v2/"]; // 이 폴더들은 각자 서비스 워커가 맡음
const SHELL = ["./", "index.html", "trip.bin", "manifest.json", "icon180.png", "icon512.png"];
const WAIT = 3500; // 신호가 약하면 이 시간 뒤 저장본으로
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const LIB = /cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/;
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (SUB.some(p => u.pathname.startsWith(p))) return; // old/·v2/는 건드리지 않음
    if (u.pathname.startsWith(BASE + "__ph/")) { // 인터넷 없을 때 사진: 전에 본 사진 저장본
      e.respondWith(caches.open(A).then(c => c.match(u.pathname)).then(m => m || new Response("", {status: 504}))); return;
    }
    if (u.pathname.includes("/models/") || /\/journal\/(img|pop|models)\//.test(u.pathname) || /\.(glb|webp|jpg|jpeg|png)$/i.test(u.pathname)) { // 그림·모델: 한 번 받으면 저장본 사용
      e.respondWith(caches.open(A).then(c => c.match(r, {ignoreSearch: true}).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })))); return;
    }
    // 앱·일정: 인터넷 되면 새로 받고, 안 되거나 느리면 저장본
    const root = u.pathname.endsWith("/"), k = root ? "index.html" : r;
    e.respondWith((async () => {
      const f = fetch(r, {cache: "no-cache"}).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(k, cp)); } return res; });
      const m = await caches.match(k, {ignoreSearch: r.mode === "navigate"}) || (r.mode === "navigate" ? await caches.match("index.html") : null);
      if (!m) return f.catch(() => r.mode === "navigate" ? caches.match("index.html") : new Response("", {status: 504}));
      e.waitUntil(f.then(() => {}, () => {}));
      return Promise.race([f.catch(() => m), new Promise(ok => setTimeout(() => ok(m), WAIT))]);
    })());
    return;
  }
  const ph = u.hostname.endsWith(".supabase.co") && u.pathname.match(/\/storage\/v1\/object\/(?:sign|public)\/photos\/(.+)$/);
  if (ph) { // 우리 사진: 주소의 열쇠(token)는 매번 바뀌니 사진 경로로 저장
    const key = BASE + "__ph/" + ph[1];
    e.respondWith(caches.open(A).then(c => c.match(key).then(m => m || fetch(r.url, {mode: "cors"}).then(res => { if (res.ok) c.put(key, res.clone()); return res; }).catch(() => fetch(r))))); return;
  }
  if (LIB.test(u.host)) e.respondWith(caches.match(r).then(m => { const f = fetch(r).then(res => { if (res.ok || res.type === "opaque") caches.open(C).then(c => c.put(r, res.clone())); return res; }).catch(() => m); return m || f; }));
});
