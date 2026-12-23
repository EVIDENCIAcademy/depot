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
// v32 : clic sur une alerte = ouvrir la bonne discussion, décrocher ou raccrocher
const ALERTER = 'https://kmjmmyymmkczlaauyzlx.supabase.co/functions/v1/alerter', finis = new Set();
const dire = c => fetch(ALERTER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }).catch(() => {});
const patience = ms => new Promise(r => setTimeout(r, ms));
async function ouvrir(hash) {
  let moi = ''; try { const r = await (await caches.open('evidencia-reglages')).match('moi'); moi = r ? await r.text() : ''; } catch (e) {} // v42 : l'accès auquel les alertes sont destinées
  const L = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(x => (new URL(x.url).searchParams.get('moi') || '') === moi), c = L.find(x => x.focused) || L.find(x => x.visibilityState === 'visible') || L[0];
  if (!c) return self.clients.openWindow('./' + (moi ? '?moi=' + moi : '') + hash);
  c.postMessage({ ev: 'ouvrir', hash }); try { await c.focus(); } catch (e) {}
}
self.addEventListener('notificationclick', e => {
  const n = e.notification, d = n.data || {}; n.close(); if (d.id && d.t === 'appel') finis.add(d.id);
  if (d.t === 'appel' && e.action === 'non') return e.waitUntil(dire({ refus: d.id, n: d.n }));
  const lien = d.t === 'session' ? '#s-' + d.s : d.k ? '#msg=' + encodeURIComponent(d.k) : '';
  e.waitUntil(ouvrir(d.t === 'appel' ? lien + '&rep=' + Date.now() : d.t === 'manque' && e.action === 'rappeler' ? lien + '&app=' + Date.now() : lien));
});
self.addEventListener('message', e => { if (e.data && e.data.ev === 'fini') finis.add(e.data.id); });
// Alertes reçues même quand l'application est fermée
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) {} e.waitUntil(alerter(d)); });
// Total sur l'icône (Dock, écran d'accueil) quand l'application est fermée ; la page remet le vrai compte à son ouverture
async function compter() { try { const c = await caches.open('evidencia-reglages'), r = await c.match('total'), n = (r ? +await r.text() || 0 : 0) + 1; await c.put('total', new Response(String(n))); if (self.navigator.setAppBadge) await self.navigator.setAppBadge(n); } catch (e) {} }
async function alerter(d) {
  const nom = String(d.nom || 'EVIDENCIA').replace(/^Dr /, '').split(' ')[0].slice(0, 60), base = { icon: 'icone-192.png', badge: 'icone-192.png', lang: 'fr', data: d };
  if (d.t === 'appel' && Date.now() - d.ts < 55000) {
    dire({ accuse: d.id, n: d.n });
    const opt = { ...base, body: d.video ? 'Appel vidéo dans l\'application EVIDENCIA' : 'Appel audio dans l\'application EVIDENCIA', tag: 'ev-appel', renotify: true, silent: false, requireInteraction: true, vibrate: [600, 300, 600, 300, 600, 300, 600], actions: [{ action: 'oui', title: 'Décrocher' }, { action: 'non', title: 'Raccrocher' }] };
    // Sonne à nouveau toutes les 6 s tant que l'appel attend et que l'alerte n'a pas été fermée
    for (let i = 0; i < 7 && !finis.has(d.id) && Date.now() - d.ts < 44000; i++) {
      await self.registration.showNotification(d.video ? '🎥 ' + nom + ' vous appelle en vidéo' : '📞 ' + nom + ' vous appelle', opt); await patience(6000);
      if (!(await self.registration.getNotifications({ tag: 'ev-appel' })).length) break;
    }
    return;
  }
  if (d.t === 'session') { // v48 : nouvelle session à valider
    const j = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.debut || ''); let muet = false; try { const r = await (await caches.open('evidencia-reglages')).match('son'); muet = !!r && await r.text() === 'non'; } catch (x) {}
    return self.registration.showNotification('📅 Nouvelle session à valider', { ...base, body: [String(d.client || '').slice(0, 60), j ? 'le ' + j[3] + '/' + j[2] + '/' + j[1] : ''].filter(Boolean).join(', ') + '. Cliquez pour ouvrir la fiche.', tag: 'ev-session-' + d.id, silent: muet });
  }
  if (d.t === 'manque') await compter();
  if (d.t === 'appel' || d.t === 'manque') {
    (await self.registration.getNotifications({ tag: 'ev-appel' })).forEach(n => { if (n.data && n.data.id) finis.add(n.data.id); });
    return self.registration.showNotification('📞 Appel manqué de ' + nom, { ...base, data: { ...d, t: 'manque' }, body: 'Cliquez pour ouvrir la discussion', tag: 'ev-appel', renotify: false, silent: true, actions: [{ action: 'rappeler', title: 'Rappeler' }] });
  }
  const L = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); const vue = L.some(c => c.visibilityState === 'visible'); if (vue && /Chrome\//.test(navigator.userAgent)) return; // l'application est à l'écran : elle prévient elle-même. Safari, lui, coupe les alertes d'un site qui en reçoit sans rien montrer
  if (!vue) await compter(); let muet = vue; if (!vue) try { const r = await (await caches.open('evidencia-reglages')).match('son'); muet = !!r && await r.text() === 'non'; } catch (x) {}
  return self.registration.showNotification('💬 Nouveau message de ' + nom, { ...base, body: d.ou === 'groupe' ? 'Dans un groupe' : d.ou === 'equipe' ? 'À toute l\'équipe' : 'Cliquez pour le lire', tag: 'ev-msg-' + (d.k || 'x'), renotify: !muet, silent: muet, ...(muet ? {} : { vibrate: [200, 100, 200] }) });
}
self.addEventListener('pushsubscriptionchange', () => {}); // l'application se réabonne seule à sa prochaine ouverture
