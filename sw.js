const CACHE_NAME = "wagecalc-v2";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-128.png",
  "./icon-192.png",
  "./icon-512.png"
];

// 1. تثبيت ملفات التطبيق في ذاكرة الهاتف عند أول تشغيل
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// 2. حذف الملفات القديمة وتفعيل الجديد
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// 3. تشغيل التطبيق بدون إنترنت (جلب الملفات من الذاكرة)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse; // إذا كان الملف محفوظاً، استخدمه فوراً
      }
      return fetch(event.request).then((networkResponse) => {
        // إذا تم جلبه من الإنترنت، احفظ نسخة منه للمرة القادمة
        const responseCopy = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseCopy);
        });
        return networkResponse;
      }).catch(() => {
        // في حال انقطاع الإنترنت وعدم وجود الملف، لا تفعل شيئاً
      });
    })
  );
});