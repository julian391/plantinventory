const CACHE_NAME = 'plant-inventory-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/manifest.json',
    '/styles/main.css',
    '/js/utils/db.js',
    '/js/utils/gps.js',
    '/js/utils/plantnet.js',
    '/js/utils/session.js',
    '/js/utils/export.js',
    '/js/components/Header.js',
    '/js/components/SessionManager.js',
    '/js/components/Camera.js',
    '/js/components/PlantForm.js',
    '/js/components/PlantList.js',
    '/js/components/BatchOperations.js',
    '/js/app.js',
    'https://resource.trickle.so/vendor_lib/unpkg/react@18/umd/react.production.min.js',
    'https://resource.trickle.so/vendor_lib/unpkg/react-dom@18/umd/react-dom.production.min.js',
    'https://resource.trickle.so/vendor_lib/unpkg/@babel/standalone/babel.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                return fetch(event.request).then(
                    (response) => {
                        if(!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }

                        const responseToCache = response.clone();

                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    }
                );
            })
    );
});
