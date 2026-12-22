// EVIDENCIA · portail installable (v12, 21/12/2026).
// Réseau d'abord : la version en ligne est toujours servie quand la connexion marche (aucune page périmée),
// la dernière copie sert seulement si le Mac est hors ligne. Les appels à Supabase ne passent jamais par ici.
const CACHE = 'evidencia-portail';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(rep => {
    if (rep.ok && rep.type === 'basic') { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)).catch(() => {}); }
    return rep;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(x => x || caches.match('./', { ignoreSearch: true })).then(x => x || new Response('Pas de connexion internet : reconnectez-vous puis rouvrez EVIDENCIA.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))));
});
// v30 : clic sur l'alerte d'appel = revenir à l'application ouverte
self.addEventListener('notificationclick', e => { e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.length ? L[0].focus() : self.clients.openWindow('./'))); });
