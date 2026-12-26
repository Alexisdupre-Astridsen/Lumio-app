/* Réflexe en ligne (portée : reflexe/) : notifications push (chiffrées de bout en bout, déchiffrées par le téléphone).
   Ce service ne fait que ça : il ne met rien en cache et ne touche pas au reste de LUMIO en ligne. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const base = () => self.registration.scope;
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification((d.title || 'Réflexe').slice(0, 120), {
    body: (d.body || '').slice(0, 240), icon: base() + 'icone-180.png',
    tag: d.tag || undefined, renotify: !!d.tag, lang: 'fr', data: { url: d.url || base() },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const voulu = new URL((e.notification.data && e.notification.data.url) || base(), base());
  const cible = voulu.href.startsWith(base()) ? voulu.href : base();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(liste => {
    const c = liste.find(w => w.url.startsWith(base()));
    if (c) { c.postMessage({ type: 'reflexe-ouvrir', url: cible }); return c.focus(); }
    return self.clients.openWindow(cible);
  }));
});
