// Naikkan versi cache untuk memuat aset baru (Tugas 1)
const CACHE_NAME = 'pwa-cache-v2'; 
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/offline.html',
  // Menambahkan about.html ke dalam cache (Tugas 1)
  '/about.html' 
];

// Install Service Worker: Menyimpan aset penting ke cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Opened cache and pre-caching assets');
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting(); // Memaksa Service Worker baru segera aktif
});

// Activate Service Worker: Membersihkan cache lama
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  return self.clients.claim(); // Mengambil kendali dari Service Worker lama
});

// Fetch: Strategi Cache First, then Network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Jika ditemukan di cache, kembalikan response cache
      return response || fetch(event.request).catch(() => 
          // Jika jaringan gagal, kembalikan halaman offline.html
          caches.match('/offline.html')
      );
    })
  );
});
// Event listener untuk menerima Push Notification
self.addEventListener('push', function(event) {
  // Cek apakah data notifikasi tersedia
  const payload = event.data ? event.data.text() : 'No payload'; 
  
  // Asumsikan payload adalah JSON untuk notifikasi yang lebih kaya
  let notificationData;
  try {
      notificationData = event.data.json();
  } catch (e) {
      // Jika bukan JSON, gunakan default
      notificationData = { title: 'Pesan Baru!', body: payload };
  }

  const title = notificationData.title || 'PWA Notification';
  const options = {
    body: notificationData.body || 'Anda memiliki pesan baru.',
    icon: '/images/icons/icon-192x192.png', // Ikon notifikasi
    badge: '/images/icons/icon-192x192.png' // Badge notifikasi
    // Anda bisa menambahkan 'data' di sini untuk dikirim saat notifikasi diklik
  };

  // 'event.waitUntil' memastikan Service Worker tidak dimatikan 
  // sebelum notifikasi ditampilkan
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Event listener saat notifikasi diklik
self.addEventListener('notificationclick', function(event) {
  console.log('Notifikasi diklik');
  event.notification.close(); // Tutup notifikasi

  // Contoh: membuka jendela atau tab baru saat notifikasi diklik
  event.waitUntil(
    clients.openWindow('/')
  );
});