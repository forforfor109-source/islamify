const CACHE_NAME = 'islamic-verify-v1';
const urlsToCache = [
  '/',
  '/ask',
  '/prayers',
  '/ramadan',
  '/scholars',
  '/hadith-checker',
  '/manifest.json',
  '/logo.svg'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request).then((response) => {
          // Don't cache non-successful responses
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clone the response
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        });
      })
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Push notification event
self.addEventListener('push', (event) => {
  const options = {
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      { action: 'open', title: 'Open App' },
      { action: 'close', title: 'Dismiss' }
    ]
  };

  if (event.data) {
    const data = event.data.json();
    options.body = data.body;
    
    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Background sync for reminders
self.addEventListener('sync', (event) => {
  if (event.tag === 'prayer-reminder') {
    event.waitUntil(sendPrayerReminder());
  }
  if (event.tag === 'ramadan-reminder') {
    event.waitUntil(sendRamadanReminder());
  }
});

async function sendPrayerReminder() {
  // This will be triggered by background sync
  const options = {
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100]
  };
  
  return self.registration.showNotification('Prayer Time', {
    ...options,
    body: 'It\'s time for prayer. Remember Allah.'
  });
}

async function sendRamadanReminder() {
  const options = {
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100]
  };
  
  return self.registration.showNotification('Ramadan Reminder', {
    ...options,
    body: 'Suhoor/Iftar time is approaching.'
  });
}
