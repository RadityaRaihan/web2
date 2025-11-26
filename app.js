if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered successfully:', registration);
      })
      .catch(err => {
        console.error('Service Worker registration failed:', err);
      });
  });
} else {
    console.log('Browser does not support Service Workers.');
}
// Function untuk meminta izin dan subscribe
function subscribeUserToPush() {
    return navigator.serviceWorker.ready
        .then(registration => {
            const subscribeOptions = {
                userVisibleOnly: true, // Notifikasi selalu terlihat
                applicationServerKey: urlBase64ToUint8Array('BEmxYtY2216sI5vR-tD-W8PqD0L196Y8t-W0PqD0L196Y8t') // Ganti dengan kunci VAPID Anda yang sebenarnya
            };

            return registration.pushManager.subscribe(subscribeOptions);
        })
        .then(pushSubscription => {
            console.log('Received PushSubscription:', pushSubscription);
            // Di lingkungan nyata, objek pushSubscription ini akan dikirim ke server Anda.
            return pushSubscription;
        })
        .catch(error => {
            console.error('Push subscription failed:', error);
        });
}

// Fungsi helper untuk mengkonversi string VAPID key
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base66 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base66);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// Panggil fungsi subscribe saat Service Worker berhasil didaftarkan
if ('serviceWorker' in navigator && 'PushManager' in window) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered successfully:', registration);
        
        // Panggil fungsi subscribe
        subscribeUserToPush(); 

      })
      .catch(err => {
        console.error('Service Worker registration failed:', err);
      });
  });
}