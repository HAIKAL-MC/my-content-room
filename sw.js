self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('Sedang offline')))})
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('push',e=>{const d=e.data.json();e.waitUntil(self.registration.showNotification('MY CONTENT ROOM',{body:d.text,data:d.link}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow(self.registration.scope+'#'+e.notification.data))});
