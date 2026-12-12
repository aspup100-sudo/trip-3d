// 인터넷 없을 때도 앱 화면·일정(trip.bin)·글꼴을 보여 주기 위한 저장. 지도 타일은 저장하지 않음.
const C = "trip3d-v3";
const KEEP = [C, "trip3d-old", "trip3d-test-v2"]; // old/·v2/ 폴더는 자기 저장소를 따로 씀
const BASE = new URL("./", location).pathname; // 예: /trip-3d/
const SUB = [BASE + "old/", BASE + "v2/"];       // 이 폴더들은 각자 서비스 워커가 맡음
const SHELL = ["./", "index.html", "trip.bin", "manifest.json", "icon180.png", "icon512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const LIB = /cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/;
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (SUB.some(p => u.pathname.startsWith(p))) return; // old/·v2/는 건드리지 않음
    if (u.pathname.includes("/models/")) { // 사람 모델: 한 번 받으면 저장본 사용
      e.respondWith(caches.match(r, {cacheName: C}).then(m => m || fetch(r).then(res => { if (res.ok) caches.open(C).then(c => c.put(r, res.clone())); return res; }))); return;
    }
    // 앱·일정: 인터넷 되면 새로 받고, 안 되면 저장본
    e.respondWith(fetch(r, {cache: "no-cache"}).then(res => { if (res.ok) { const k = u.pathname.endsWith("/") ? "index.html" : r; caches.open(C).then(c => c.put(k, res.clone())); } return res; })
      .catch(() => caches.open(C).then(c => c.match(r, {ignoreSearch: true}).then(m => m || c.match("index.html")))));
    return;
  }
  if (LIB.test(u.host)) e.respondWith(caches.match(r).then(m => { const f = fetch(r).then(res => { if (res.ok || res.type === "opaque") caches.open(C).then(c => c.put(r, res.clone())); return res; }).catch(() => m); return m || f; }));
});
