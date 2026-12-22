/* Application EVIDENCIA · appels audio d'application à application (22/12/2026)
   La voix passe directement d'un appareil à l'autre (WebRTC, chiffré) ; rien n'est enregistré.
   La base sert seulement à sonner et à mettre les deux appareils en relation : sql p_appel_* (réservées aux deux participants).
   portail.js appelle EVA.demarrer(outils) une fois la personne connectée, et EVA.arreter() à la déconnexion.
   Aucune donnée n'est injectée en HTML (textContent seulement). */
(() => {
  'use strict';
  const SONNERIE = 45000, LIAISON = 25000, COUPURE = 15000;
  let O = null;          // outils prêtés par portail.js
  let dispo = false;     // les fonctions existent dans la base
  let relais = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
  let A = null;          // appel en cours : { sens, id, avec, etat, pc, micro, ... }
  let boite = null, ws = null, wsOk = false, wsRef = 0, wsEssais = 0, tic = null, dernierTour = 0, enTour = false, generation = 0;
  const refuses = new Set();
  const rpc = (f, corps) => O.api('rpc/' + f, { method: 'POST', body: JSON.stringify(corps || {}) });
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const duree = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ---------- Sonneries (aucun fichier : sons fabriqués par le navigateur) ----------
  let ac = null, sonneT = null;
  const debloquer = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) {} };
  addEventListener('pointerdown', debloquer, { capture: true }); addEventListener('keydown', debloquer, { capture: true });
  function notes(L, vol) {
    if (!ac || ac.state !== 'running') return; const t0 = ac.currentTime + 0.03;
    for (const [fq, dt, d] of L) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fq;
      g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(vol, t0 + dt + 0.03); g.gain.setValueAtTime(vol, t0 + dt + d - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + d);
      o.connect(g).connect(ac.destination); o.start(t0 + dt); o.stop(t0 + dt + d + 0.05); }
  }
  function sonner(genre) {
    taire(); debloquer();
    const jouer = () => genre === 'recu' ? notes([[660, 0, .3], [880, .32, .3], [660, .64, .3], [880, .96, .45]], .32) : notes([[440, 0, 1.2]], .09);
    jouer(); sonneT = setInterval(jouer, genre === 'recu' ? 2400 : 4000);
    if (genre === 'recu' && navigator.vibrate) { try { navigator.vibrate([400, 250, 400]); } catch (e) {} }
  }
  function taire() { clearInterval(sonneT); sonneT = null; }

  // ---------- Fenêtre d'appel ----------
  function dessiner() {
    if (boite) { boite.remove(); boite = null; }
    if (!A || !O) return;
    const h = O.h, x = A, qui = O.nom(x.avec), recu = x.etat === 'recu', fini = x.etat === 'fini';
    const bt = (cls, ico, lib, f) => h('button', { type: 'button', class: 'ap-bt ' + cls, onclick: f }, h('i', { 'aria-hidden': 'true' }, ico), h('span', {}, lib));
    x.zEtat = h('p', { class: 'ap-etat', role: 'status' }, x.texte || '');
    x.zTemps = h('b', { class: 'ap-temps' }, x.t0 ? duree((Date.now() - x.t0) / 1000) : '');
    const boutons = recu ? [bt('non', '✕', 'Refuser', refuser), bt('oui', '📞', 'Décrocher', decrocher)]
      : fini ? [...secours(x), bt('gris', '✕', 'Fermer', () => { A = null; dessiner(); }), x.sens === 'sortant' || x.echec ? bt('oui', '📞', 'Rappeler', () => { const k = x.avec; A = null; appeler(k); }) : null]
      : [x.micro ? bt(x.muet ? 'gris on' : 'gris', x.muet ? '🔇' : '🎙', x.muet ? 'Micro coupé' : 'Couper le micro', muet) : null, x.bloque ? bt('oui', '🔊', 'Activer le son', () => { x.audio.play().then(() => { x.bloque = false; dessiner(); }).catch(() => {}); }) : null, bt('non', '✕', 'Raccrocher', () => raccrocher())];
    boite = h('div', { class: 'ap-boite ' + (recu ? 'recu' : fini ? 'fini' : 'actif'), role: 'dialog', 'aria-label': 'Appel avec ' + qui },
      h('div', { class: 'ap-tete' }, O.avatar(x.avec), h('div', {}, h('b', {}, qui), x.zEtat), x.zTemps),
      x.aide ? h('p', { class: 'ap-aide' }, x.aide) : null,
      h('div', { class: 'ap-bts' }, boutons));
    document.body.append(boite);
  }
  function secours(x) { if (!x.echec) return []; const t = O.secours(x.avec); return t ? [t] : []; }
  function etat(txt) { if (!A) return; A.texte = txt; if (A.zEtat) A.zEtat.textContent = txt; }

  // ---------- Micro et liaison ----------
  async function micro() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('micro indisponible'), { name: 'NotFoundError' });
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  }
  function liaison(x) {
    const pc = x.pc = new RTCPeerConnection({ iceServers: relais });
    for (const t of x.micro.getTracks()) { pc.addTrack(t, x.micro); t.onended = () => { if (A === x && x.etat === 'enligne') etat('Votre micro s\'est arrêté : raccrochez puis rappelez.'); }; }
    x.audio = new Audio(); x.audio.autoplay = true; x.audio.setAttribute('playsinline', '');
    pc.ontrack = e => { x.audio.srcObject = e.streams[0] || new MediaStream([e.track]); x.audio.play().catch(() => { x.bloque = true; if (A === x) dessiner(); }); };
    pc.ondatachannel = e => canal(x, e.channel);
    pc.onconnectionstatechange = () => {
      if (A !== x || x.etat === 'fini') return; const s = pc.connectionState;
      if (s === 'connected') { clearTimeout(x.tCoupure); x.tCoupure = null; clearTimeout(x.tLiaison); taire();
        if (!x.t0) { x.t0 = Date.now(); x.etat = 'enligne'; x.chrono = setInterval(() => { if (x.zTemps) x.zTemps.textContent = duree((Date.now() - x.t0) / 1000); }, 500); veiller(x); }
        x.texte = 'En ligne'; dessiner(); }
      else if (s === 'disconnected') { etat('Réseau instable, reprise en cours…'); clearTimeout(x.tCoupure); x.tCoupure = setTimeout(() => { if (A === x) terminer('Appel coupé : la connexion a été perdue.', !x.t0, true); }, COUPURE); }
      else if (s === 'failed') terminer(x.t0 ? 'Appel coupé : la connexion a été perdue.' : '', !x.t0, true);
    };
    return pc;
  }
  function canal(x, c) { x.canal = c; c.onmessage = e => { if (e.data === 'fin' && A === x) terminer('Appel terminé', false, true); else if (A === x && /^muet:[01]$/.test(e.data)) etat(e.data === 'muet:1' ? O.nom(x.avec) + ' a coupé son micro' : 'En ligne'); }; }
  // Tous les chemins possibles sont réunis avant l'envoi : une seule offre, une seule réponse.
  function chemins(pc) {
    return new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); let vu = null; const fini = () => { clearTimeout(max); clearTimeout(vu); ok(); };
      const max = setTimeout(fini, 4000);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') fini(); });
      pc.addEventListener('icecandidate', e => { if (e.candidate && e.candidate.type === (relais.some(r => /^turns?:/.test([].concat(r.urls)[0])) ? 'relay' : 'srflx') && !vu) vu = setTimeout(fini, 400); }); });
  }
  async function veiller(x) { try { if (navigator.wakeLock) x.veille = await navigator.wakeLock.request('screen'); if (A !== x && x.veille) x.veille.release(); } catch (e) {} }
  function liberer(x) {
    taire(); for (const k of ['tCoupure', 'tLiaison', 'tSonne']) clearTimeout(x[k]); clearInterval(x.chrono);
    try { if (x.micro) x.micro.getTracks().forEach(t => t.stop()); } catch (e) {} x.micro = null;
    const pc = x.pc; x.pc = null; if (pc) { pc.onconnectionstatechange = pc.ontrack = pc.ondatachannel = null; setTimeout(() => { try { pc.close(); } catch (e) {} }, 300); }
    if (x.audio) x.audio.srcObject = null; if (x.veille) x.veille.release().catch(() => {}); x.veille = null; if (x.notif) { try { x.notif.close(); } catch (e) {} x.notif = null; } fermerNotifs();
  }
  // Fin locale : prévenir = l'annoncer aussi à la base (sans effet si l'autre l'a déjà fait)
  function terminer(texte, echec, prevenir) {
    const x = A; if (!x || x.etat === 'fini') return; liberer(x);
    if (prevenir && x.id) rpc('p_appel_finir', { p_id: x.id, p_echec: !!echec }).catch(() => {}).then(() => setTimeout(() => O && O.rafraichir(), 300)); else setTimeout(() => O && O.rafraichir(), 600);
    x.etat = 'fini'; x.echec = !!echec; x.texte = echec ? 'La liaison n\'a pas pu s\'établir' : texte + (x.t0 ? ' · ' + duree((Date.now() - x.t0) / 1000) : '');
    if (echec) x.aide = 'Le réseau de l\'un de vous deux bloque les appels directs. Essayez un autre réseau (Wi-Fi ou 4G), ou le téléphone.';
    x.t0 = null; dessiner(); if (!echec) setTimeout(() => { if (A === x) { A = null; dessiner(); } }, x.garder || 6000);
  }

  // ---------- Appeler ----------
  async function appeler(cle) {
    if (!O || !dispo) return; if (A && A.etat !== 'fini') { O.toast('Un appel est déjà en cours.'); return; }
    debloquer(); demanderAlertes();
    const x = A = { sens: 'sortant', avec: cle, etat: 'prepare', texte: 'Préparation de l\'appel…' }; dessiner();
    try { x.micro = await micro(); } catch (e) { return sansMicro(x, e); }
    if (A !== x) { x.micro.getTracks().forEach(t => t.stop()); return; }
    try {
      const pc = liaison(x); canal(x, pc.createDataChannel('ctl')); await pc.setLocalDescription(await pc.createOffer()); await chemins(pc);
      if (A !== x || x.etat === 'fini') return;
      const r = await rpc('p_appel_lancer', { p_a: cle, p_offre: pc.localDescription.sdp });
      if (A !== x || x.etat === 'fini') { if (r && r.etat === 'sonne') rpc('p_appel_finir', { p_id: r.id }).catch(() => {}); return; }
      if (r.etat === 'occupe') { x.garder = 9000; return terminer(O.nom(cle) + ' est déjà en ligne. Un appel manqué lui est laissé.', false, false); }
      if (r.etat === 'croise') { const m = x.micro; x.micro = null; liberer(x); A = null; const L = await rpc('p_appel_moi'), y = L.find(z => z.id === r.id); if (!y) { m.getTracks().forEach(t => t.stop()); dessiner(); return O.toast('L\'appel a été annulé, réessayez.'); } A = entrant(y); A.micro = m; return decrocher(); }
      x.id = r.id; x.etat = 'sonne'; etat('Ça sonne…'); sonner('sortant'); dessiner();
      x.tSonne = setTimeout(() => { if (A === x && x.etat === 'sonne') { x.garder = 9000; terminer('Pas de réponse. Un appel manqué lui est laissé dans la discussion.', false, true); } }, SONNERIE);
      suivre(x);
    } catch (e) { if (A === x) { liberer(x); x.etat = 'fini'; x.texte = 'Appel impossible : ' + e.message; dessiner(); } }
  }
  function sansMicro(x, e) { if (A !== x) return; liberer(x); x.etat = 'fini'; x.texte = 'Le micro n\'est pas autorisé'; x.aide = O.aideMicro(e); dessiner(); }
  // Suivi de l'appel : rapide pendant la sonnerie, puis toutes les 20 s (garde l'appel ouvert et voit un raccrochage)
  async function suivre(x) {
    while (A === x && x.id && x.etat !== 'fini') {
      let r; try { r = await rpc('p_appel_etat', { p_id: x.id }); } catch (e) { r = undefined; }
      if (A !== x || x.etat === 'fini') return;
      if (r === null) return terminer('Appel terminé', false, false);
      if (r) {
        if (x.sens === 'sortant' && x.etat === 'sonne' && r.etat === 'decroche' && r.reponse) {
          x.etat = 'liaison'; clearTimeout(x.tSonne); taire(); etat('Mise en relation…'); limite(x);
          try { await x.pc.setRemoteDescription({ type: 'answer', sdp: r.reponse }); } catch (e) { return terminer('', true, true); }
        } else if (r.etat === 'refuse') { x.garder = 9000; return terminer(O.nom(x.avec) + ' ne peut pas répondre maintenant.', false, false); }
        else if (!['sonne', 'decroche'].includes(r.etat)) return terminer('Appel terminé', false, false);
      }
      await Promise.race([attendre(x.etat === 'sonne' ? 1500 : 20000), new Promise(ok => { x.reveil = ok; })]);
    }
  }
  function limite(x) { clearTimeout(x.tLiaison); x.tLiaison = setTimeout(() => { if (A === x && !x.t0) terminer('', true, true); }, LIAISON); }

  // ---------- Recevoir ----------
  const entrant = y => ({ sens: 'entrant', id: y.id, avec: y.de, pour: y.a, offre: y.offre, etat: 'recu', texte: y.a === 'fethi' ? 'Appel audio pour le Dr FERHANE' : 'Appel audio…' });
  async function tour() { // y a-t-il un appel pour moi ?
    if (!O || enTour) return; enTour = true; dernierTour = Date.now(); const g = generation;
    try {
      const L = await rpc('p_appel_moi'); if (g !== generation || !O) return;
      if (!dispo) { dispo = true; O.pret(); rpc('p_appel_relais').then(r => { if (Array.isArray(r) && r.length) relais = r; }).catch(() => {}); brancher(); }
      if (A && A.etat === 'recu' && !L.some(y => y.id === A.id)) { liberer(A); A = null; dessiner(); O.rafraichir(); }
      const y = L.filter(z => !refuses.has(z.id)).pop();
      if (y && (!A || A.etat === 'fini')) { A = entrant(y); sonner('recu'); dessiner(); alerter(A); }
    } catch (e) { if (/Could not find|schema cache|404/i.test(e.message)) dispo = false; } finally { enTour = false; }
  }
  async function decrocher() {
    const x = A; if (!x || x.etat !== 'recu') return; x.etat = 'liaison'; x.texte = 'Mise en relation…'; taire(); debloquer(); demanderAlertes(); dessiner();
    try { x.micro = x.micro || await micro(); } catch (e) { rpc('p_appel_finir', { p_id: x.id }).catch(() => {}); return sansMicro(x, e); }
    if (A !== x || x.etat === 'fini') { if (x.micro) x.micro.getTracks().forEach(t => t.stop()); return; }
    try {
      const pc = liaison(x); await pc.setRemoteDescription({ type: 'offer', sdp: x.offre }); await pc.setLocalDescription(await pc.createAnswer()); await chemins(pc);
      if (A !== x || x.etat === 'fini') return;
      const ok = await rpc('p_appel_decrocher', { p_id: x.id, p_reponse: pc.localDescription.sdp });
      if (!ok) return terminer('L\'appel n\'est plus disponible (raccroché, ou pris sur un autre appareil).', false, false);
      dessiner(); if (!x.t0) limite(x); suivre(x);
    } catch (e) { if (A === x) terminer('', true, true); }
  }
  function refuser() { const x = A; if (!x) return; refuses.add(x.id); liberer(x); rpc('p_appel_finir', { p_id: x.id }).catch(() => {}).then(() => O && O.rafraichir()); A = null; dessiner(); }
  function raccrocher() { const x = A; if (!x) return; try { if (x.canal && x.canal.readyState === 'open') x.canal.send('fin'); } catch (e) {} if (!x.id) { liberer(x); A = null; dessiner(); return; } terminer(x.t0 ? 'Appel terminé' : 'Appel annulé', false, true); }
  function muet() { const x = A; if (!x || !x.micro) return; x.muet = !x.muet; x.micro.getAudioTracks().forEach(t => { t.enabled = !x.muet; }); try { x.canal.send('muet:' + (x.muet ? 1 : 0)); } catch (e) {} dessiner(); }

  // ---------- Alertes quand la fenêtre est cachée ----------
  function demanderAlertes() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(() => O && O.pret()).catch(() => {}); } catch (e) {} }
  async function alerter(x) {
    try { if (document.visibilityState === 'visible' || !('Notification' in window) || Notification.permission !== 'granted') return;
      const titre = '📞 ' + O.nom(x.avec) + ' vous appelle', opt = { body: 'Cliquez pour répondre dans l\'application EVIDENCIA', tag: 'ev-appel', requireInteraction: true, icon: 'icone-192.png' };
      const sw = navigator.serviceWorker && await navigator.serviceWorker.getRegistration().catch(() => null);
      if (A !== x) return;
      if (sw && sw.showNotification) await sw.showNotification(titre, opt); else { x.notif = new Notification(titre, opt); x.notif.onclick = () => { focus(); x.notif && x.notif.close(); }; }
      if (A !== x) fermerNotifs();
    } catch (e) {}
  }
  async function fermerNotifs() { try { const sw = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (sw && sw.getNotifications) (await sw.getNotifications({ tag: 'ev-appel' })).forEach(n => n.close()); } catch (e) {} }

  // ---------- Sonnette instantanée (Supabase Realtime, canal privé) ; à défaut, vérification toutes les 4 s ----------
  async function brancher() {
    if (!O || ws || !dispo) return; const g = generation;
    try {
      const jeton = await O.jeton(); if (g !== generation || ws) return;
      const s = ws = new WebSocket(O.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(O.cle) + '&vsn=1.0.0'), sujet = 'realtime:appel:' + O.moi();
      const dire = (topic, event, payload) => { if (s.readyState === 1) s.send(JSON.stringify({ topic, event, payload, ref: String(++wsRef), join_ref: topic === 'phoenix' ? null : '1' })); };
      let coeur = null, jetonVu = jeton;
      s.onopen = () => { dire(sujet, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [], private: true }, access_token: jeton });
        coeur = setInterval(async () => { dire('phoenix', 'heartbeat', {}); try { const j = await O.jeton(); if (j !== jetonVu) { jetonVu = j; dire(sujet, 'access_token', { access_token: j }); } } catch (e) {} }, 25000); };
      s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== sujet) return;
        if (m.event === 'phx_reply' && m.payload) { if (m.payload.status === 'ok') { wsOk = true; wsEssais = 0; } else s.close(); }
        else if (m.event === 'broadcast') { tour(); if (A && A.reveil) A.reveil(); }
        else if (m.event === 'phx_close' || m.event === 'phx_error') s.close(); };
      s.onclose = () => { clearInterval(coeur); if (ws === s) { ws = null; wsOk = false; } if (g === generation) setTimeout(() => { if (g === generation) brancher(); }, Math.min(300000, 5000 * 2 ** Math.min(6, wsEssais++))); };
    } catch (e) { ws = null; }
  }
  const pas = () => { if (O && Date.now() - dernierTour >= (!dispo ? 60000 : wsOk ? 20000 : A && A.etat === 'recu' ? 2000 : 4000) - 200) tour(); };
  document.addEventListener('visibilitychange', () => { if (O && document.visibilityState === 'visible') tour(); });
  addEventListener('online', () => { if (O) tour(); });
  addEventListener('beforeunload', e => { if (A && A.t0) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('pagehide', () => { const x = A; if (!x || !x.id || x.etat === 'fini' || x.etat === 'recu' || !O) return; try { if (x.canal && x.canal.readyState === 'open') x.canal.send('fin'); } catch (e) {} O.dernier('rpc/p_appel_finir', { p_id: x.id }); });

  window.EVA = {
    demarrer(outils) { if (O) return; O = outils; generation++; tour();
      if (!tic) { try { tic = new Worker('appels-tic.js'); tic.onmessage = pas; tic.onerror = () => { tic.onerror = null; setInterval(pas, 2000); }; } catch (e) { tic = setInterval(pas, 2000); } } },
    arreter() { if (A) { if (A.etat !== 'recu') raccrocher(); if (A) liberer(A); A = null; dessiner(); } generation++; dispo = false; wsOk = false; if (ws) { const s = ws; ws = null; s.close(); } O = null; },
    dispo: () => dispo, enAppel: () => !!A && A.etat !== 'fini', appeler,
    // Lien venant de l'application de la direction : attend que les appels soient prêts (12 s au plus), puis appelle ou décroche seul.
    async lancer(cle, repondre) {
      const g = generation, t0 = Date.now(); while (!dispo && Date.now() - t0 < 12000 && g === generation) await attendre(200);
      if (g !== generation || !O) return; if (!dispo) return O.toast('Les appels ne répondent pas pour l\'instant : réessayez avec « 📞 Appeler ».');
      if (!repondre) { if (!A) appeler(cle); return; }
      while (g === generation && Date.now() - t0 < 12000) { if (A && A.etat === 'recu' && A.avec === cle) return decrocher(); if (A && A.etat !== 'fini') return; await tour(); await attendre(700); }
      if (O && !A) O.toast('Cet appel n\'est plus en attente. Cliquez sur « 📞 Appeler » pour rappeler.');
    },
    proposer(cle) { if (!dispo) return setTimeout(() => O && dispo && window.EVA.proposer(cle), 2500); if (A) return; const x = A = { sens: 'sortant', avec: cle, etat: 'fini', texte: 'Prêt à appeler', garder: 0 }; dessiner(); const b = boite && boite.querySelector('.ap-bt.oui span'); if (b) b.textContent = 'Appeler'; }
  };
})();
