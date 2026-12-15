const CACHE_NAME = 'doga-saglik-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png'
];

// Firebase Cloud Messaging (Arka Plan Bildirimleri)
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyADChkTDWdzPhO5Q1Z2IgwnDf3CzpSAHug",
  authDomain: "dogatakip.firebaseapp.com",
  databaseURL: "https://dogatakip-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "dogatakip",
  storageBucket: "dogatakip.firebasestorage.app",
  messagingSenderId: "789327931960",
  appId: "1:789327931960:web:8aa938f258716e370d14cd",
  measurementId: "G-ZJG0G8PY64"
});

const VAPID_PUBLIC_KEY = "BFtZ_Eflnq_82-pkgUGB7otuPXaqsySX9yvDHJ3wbSt6ugrXM7vIP5AhJ_20TiRL3Q7100ImUotc_DJ76YpXGTQ";
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || '🩺 Doğa Sağlık Takip';
  const options = {
    body: (payload.notification && payload.notification.body) || 'Hatırlatma zamanı geldi.',
    icon: './icon-512.png',
    badge: './icon-512.png',
    tag: (payload.data && payload.data.tag) || 'doga-fcm-' + Date.now(),
    renotify: true,
    vibrate: [200, 100, 200]
  };
  self.registration.showNotification(title, options);
});

// Kurulum ve önbelleğe alma
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Eski önbellekleri temizleme
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Ağ öncelikli (Firebase verileri güncel kalsın diye), çevrimdışıysa önbellekten getir
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('firebasedatabase.app') || event.request.url.includes('googleapis.com')) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Bildirime tıklanınca uygulamayı aç
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) return clientList[0].focus();
      return clients.openWindow('./index.html');
    })
  );
});
