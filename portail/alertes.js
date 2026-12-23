/* Application EVIDENCIA · alertes d'appel et de message, même application fermée (22/12/2026, v32)
   Une seule carte, un seul bouton : autorise les notifications puis le micro, et abonne cet appareil.
   portail.js appelle EVN.demarrer(outils) une fois la personne connectée, EVN.arreter() avant la déconnexion. */
(() => {
  'use strict';
  const possible = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installe = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const PLUS_TARD = 'ev-alertes-plus-tard'; let O = null, carte = null, abonne = false, question = null, derniere = 0, tRevenir = 0;
  const rpc = (f, c) => O.api('rpc/' + f, { method: 'POST', body: JSON.stringify(c || {}) });
  const oct = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pret = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, ko) => setTimeout(() => ko(new Error('l\'application n\'est pas encore prête, réessayez')), 10000))]);
  const appareil = () => { const u = navigator.userAgent; return (iphone() ? 'iPhone ou iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Autre') + ' · ' + (/Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : 'Safari') + (installe() ? ' · installée' : ''); };
  async function abonner() {
    const cle = await rpc('p_push_cle'); if (!cle) throw new Error('les alertes ne sont pas encore ouvertes'); const pm = (await pret()).pushManager, opt = { userVisibleOnly: true, applicationServerKey: oct(cle) };
    let s; try { s = await pm.subscribe(opt); } catch (e) { const vieux = await pm.getSubscription(); if (!vieux) throw e; await vieux.unsubscribe(); s = await pm.subscribe(opt); }
    const j = s.toJSON(); await rpc('p_push_abonner', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_appareil: appareil() }); abonne = true;
  }
  function montrer(genre, detail) {
    clearTimeout(tRevenir); if (carte) carte.remove(); carte = null; if (!genre || !O) return; const h = O.h, zone = document.querySelector('.principal'); if (!zone) return;
    const centre = genre === 'demande' || genre === 'refus'; if (centre && document.querySelector('.ap-boite')) { tRevenir = setTimeout(voir, 20000); return; } // jamais par-dessus un appel
    const b = (l, f, plein) => h('button', { type: 'button', class: plein ? 'al-oui' : 'al-non', onclick: f }, l);
    const T = { demande: ['Soyez prévenu(e) des appels et des messages', 'Même quand l\'application est fermée, tant que le Mac est allumé. Cliquez sur « Activer », puis sur « Autoriser » aux questions du navigateur. Une seule fois sur cet appareil.'],
      refus: ['Les notifications sont bloquées sur cet appareil', /Android/.test(navigator.userAgent) ? 'Appui long sur l\'icône EVIDENCIA, « Infos sur l\'appli », « Notifications », puis activez-les.' : iphone() ? 'Réglages de l\'iPhone, « Notifications », « EVIDENCIA », puis activez-les.' : /Chrome\//.test(navigator.userAgent) ? 'Cliquez sur l\'icône à gauche de l\'adresse (ou ⋮ en haut), « Paramètres du site », puis « Notifications : Autoriser ».' : 'Menu « Réglages » de l\'application ou de Safari, « Notifications », puis autorisez EVIDENCIA.'],
      iphone: ['Pour être prévenu(e) sur votre iPhone', 'Touchez Partager, puis « Sur l\'écran d\'accueil ». Ouvrez ensuite EVIDENCIA depuis cette icône.'],
      souci: ['Les alertes n\'ont pas pu être activées', detail || ''] }[genre];
    carte = h('div', { class: 'al-carte', role: 'region', 'aria-label': 'Alertes' }, h('i', { 'aria-hidden': 'true' }, '🔔'), h('div', {}, h('b', {}, T[0]), h('p', {}, T[1])),
      h('div', { class: 'al-bts' }, b(centre ? 'Pas maintenant' : 'Plus tard', () => { if (centre) { montrer(null); tRevenir = setTimeout(voir, 3600e3); return; } try { localStorage.setItem(PLUS_TARD, String(Date.now())); } catch (e) {} montrer(null); }), genre === 'demande' || genre === 'souci' ? b(genre === 'souci' ? 'Réessayer' : 'Activer', activer, true) : genre === 'refus' ? b('C\'est fait', () => { montrer(null); voir(); }, true) : null));
    if (centre) { const c = carte; carte = h('div', { class: 'al-voile', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Activer les notifications' }, c); document.body.append(carte); const o = c.querySelector('.al-oui'); if (o) o.focus();
      const g = setInterval(() => { if (!carte || !carte.isConnected || !carte.classList.contains('al-voile')) clearInterval(g); else if (document.querySelector('.ap-boite')) { clearInterval(g); montrer(null); tRevenir = setTimeout(voir, 20000); } }, 300); return; }
    const m = document.getElementById('contenu'); zone.insertBefore(carte, m && m.parentNode === zone ? m : zone.firstChild);
  }
  async function activer(ev) {
    const bt = ev && ev.currentTarget; if (bt) { bt.disabled = true; bt.textContent = 'Un instant…'; }
    try {
      const p = await Notification.requestPermission(); if (p === 'denied') return montrer('refus'); if (p !== 'granted') return montrer('demande');
      try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); } catch (e) {} // pour que le premier appel parte sans question
      await abonner(); montrer(null); O.toast('🔔 C\'est activé : appels et messages vous préviendront sur cet appareil.');
      (await pret()).showNotification('✓ Alertes activées', { body: 'Voici à quoi ressemblera une alerte EVIDENCIA.', icon: 'icone-192.png', tag: 'ev-essai' }).catch(() => {});
    } catch (e) { montrer('souci', String(e && e.message || e).slice(0, 140)); }
  }
  // Le clic sur « Se connecter » suffit pour que le navigateur pose sa question
  function demander() { try { if (possible() && Notification.permission === 'default' && !(iphone() && !installe())) question = Promise.resolve(Notification.requestPermission()).catch(() => {}); } catch (e) {} }
  // Abonnement refait en silence : il ne peut pas rester perdu tant que l'application est utilisée
  async function entretenir() { if (!O || !possible() || document.visibilityState !== 'visible' || Date.now() - derniere < 600e3) return; derniere = Date.now(); if (Notification.permission === 'granted') { try { await abonner(); } catch (e) {} } }
  document.addEventListener('visibilitychange', entretenir); setInterval(entretenir, 1800e3);
  try { navigator.permissions.query({ name: 'notifications' }).then(p => { p.onchange = () => { if (O && !abonne && p.state === 'granted') { montrer(null); voir(); } }; }).catch(() => {}); } catch (e) {}
  async function voir() {
    if (question) { await Promise.race([question, new Promise(ok => setTimeout(ok, 20000))]); question = null; }
    if (!O) return; derniere = Date.now(); let tard = 0; try { tard = +localStorage.getItem(PLUS_TARD) || 0; } catch (e) {} const attendre = Date.now() - tard < 20 * 3600e3;
    if (!possible()) { if (iphone() && !installe() && !attendre) montrer('iphone'); return; }
    try { if (!await rpc('p_push_cle')) return; } catch (e) { return; } // la base n'est pas prête : on ne demande rien
    if (!O) return; if (Notification.permission === 'granted') { try { await abonner(); } catch (e) { if (!attendre) montrer('souci', String(e && e.message || e).slice(0, 140)); } return; }
    await new Promise(ok => setTimeout(ok, 1500)); if (!O || abonne) return; // un appel lancé par un lien passe d'abord
    montrer(Notification.permission === 'denied' ? 'refus' : 'demande');
  }
  window.EVN = {
    demander,
    demarrer(outils) { if (O) return; O = outils; voir(); },
    async arreter(garder) { const o = O; montrer(null); if (garder || !o || !possible()) { // garder : déconnexion en restant prévenu(e) sur ce Mac
      O = null; return; } try { const r = await navigator.serviceWorker.getRegistration(), s = r && await r.pushManager.getSubscription(); if (s) { await Promise.race([rpc('p_push_retirer', { p_endpoint: s.endpoint }), new Promise(ok => setTimeout(ok, 3000))]); await s.unsubscribe(); } } catch (e) {} abonne = false; O = null; },
    abonne: () => abonne,
    son(actif) { try { caches.open('evidencia-reglages').then(c => c.put('son', new Response(actif ? 'oui' : 'non'))).catch(() => {}); } catch (e) {} },
    total(n) { try { caches.open('evidencia-reglages').then(c => c.put('total', new Response(String(n)))).catch(() => {}); } catch (e) {} },
    fini(id) { try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ ev: 'fini', id }); } catch (e) {} }
  };
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.ev === 'ouvrir' && !O) location.hash = String(e.data.hash || ''); /* déconnecté(e) : la discussion s'ouvrira après la connexion */ else if (e.data && e.data.ev === 'ouvrir' && O.ouvrir) O.ouvrir(String(e.data.hash || '').replace(/^#/, '')); });
})();
