self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  if (!event.data) {
    console.error('Received an empty LifeOS push message.');
    return;
  }

  let payload;
  try {
    payload = event.data.json();
  } catch (error) {
    console.error('Could not parse LifeOS push payload.', error);
    payload = {
      title: 'LifeOS',
      body: 'Hay una actualización de cuidados en tu hogar.',
      url: './index.html',
    };
  }

  const icon = new URL('./img/logo.png', self.registration.scope).href;
  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body,
    icon,
    badge: icon,
    tag: payload.tag,
    data: { url: payload.url || './index.html' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const destination = new URL(event.notification.data?.url || './index.html', self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appWindow = windows.find((client) => client.url.startsWith(self.registration.scope));
    if (appWindow) {
      await appWindow.navigate(destination);
      return appWindow.focus();
    }
    return self.clients.openWindow(destination);
  })());
});
