// 시험판 정리: 저장본을 지우고 스스로 해제해요.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => { e.waitUntil(caches.delete("trip3d-test-v2").then(() => self.registration.unregister())); });
