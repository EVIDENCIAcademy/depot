/* Application EVIDENCIA · appels audio d'application à application (22/12/2026)
   La voix passe directement d'un appareil à l'autre (WebRTC, chiffré) ; rien n'est enregistré.
   La base sert seulement à sonner et à mettre les deux appareils en relation : sql p_appel_* (réservées aux deux participants).
   portail.js appelle EVA.demarrer(outils) une fois la personne connectée, et EVA.arreter() à la déconnexion.
   Aucune donnée n'est injectée en HTML (textContent seulement). */
(() => {
  'use strict';
  const SONNERIE = 50000, LIAISON = 25000, COUPURE = 15000;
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
  addEventListener('pointerdown', () => { debloquer(); const m = boite && boite.querySelector('.ap-muet'); if (m) m.remove(); }, { capture: true }); addEventListener('keydown', debloquer, { capture: true });
  function notes(L, vol) {
    if (!ac || ac.state !== 'running') return; const t0 = ac.currentTime + 0.03;
    for (const [fq, dt, d] of L) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fq;
      g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(vol, t0 + dt + 0.03); g.gain.setValueAtTime(vol, t0 + dt + d - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + d);
      o.connect(g).connect(ac.destination); o.start(t0 + dt); o.stop(t0 + dt + d + 0.05); }
  }
  function sonner(genre) {
    taire(); debloquer();
    const jouer = () => genre === 'recu' ? (vibrer(), notes([[660, 0, .3], [880, .32, .3], [660, .64, .3], [880, .96, .45]], .32)) : notes([[440, 0, 1.2]], .09);
    jouer(); sonneT = setInterval(jouer, genre === 'recu' ? 2400 : 4000);
  }
  function vibrer() { try { if (navigator.vibrate) navigator.vibrate([600, 250, 600]); } catch (e) {} }
  function taire() { try { if (sonneT && navigator.vibrate) navigator.vibrate(0); } catch (e) {} clearInterval(sonneT); sonneT = null; }

  // ---------- Fenêtre d'appel ----------
  // v32 : même parcours que les messageries connues. Une grande carte au centre, des boutons ronds, puis une barre réduite pour continuer à travailler.
  const SVG = d => '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor">' + d + '</svg>', COMBINE = '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.300 0 .700-.2 1z"/>';
  const ICO = { oui: SVG(COMBINE), non: SVG('<g transform="rotate(135 12 12)">' + COMBINE + '</g>'), fermer: SVG('<path d="M18.300 5.700 12 12l6.300 6.300-1.400 1.400L10.600 13.400 4.300 19.700 2.900 18.300 9.200 12 2.900 5.700 4.300 4.300l6.300 6.300 6.300-6.300z" transform="translate(1.400 0)"/>'),
    micro: SVG('<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V21h2v-3.100A7 7 0 0 0 19 11z"/>'), coupe: SVG('<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V21h2v-3.100A7 7 0 0 0 19 11z"/><path d="M3 4.300 4.300 3 21 19.700 19.700 21z"/>'),
    msg: SVG('<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4v-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>'), cam: SVG('<path d="M4 6h10a2 2 0 0 1 2 2v2.500l5-3.500v10l-5-3.500V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/>'), camnon: SVG('<path d="M4 6h10a2 2 0 0 1 2 2v2.500l5-3.500v10l-5-3.500V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M3 4.300 4.300 3 21 19.700 19.700 21z"/>'), tourne: SVG('<path d="M12 5a7 7 0 0 1 6.300 4H16v2h6V5h-2v2.500A9 9 0 0 0 3 12h2a7 7 0 0 1 7-7zm7 7a7 7 0 0 1-13.300 3H8v-2H2v6h2v-2.500A9 9 0 0 0 21 12z"/>'), son: SVG('<path d="M4 9v6h4l5 5V4L8 9zm12 3a4 4 0 0 0-2-3.500v7a4 4 0 0 0 2-3.500z"/>') };
  const TITRE = document.title; let titreT = null; // l'onglet clignote pendant qu'on vous appelle
  function titre() { clearInterval(titreT); titreT = null; document.title = TITRE; if (A && O && A.etat === 'recu') { const t = '📞 ' + O.nom(A.avec) + ' vous appelle'; document.title = t; titreT = setInterval(() => { document.title = document.title === t ? TITRE : t; }, 1000); } }
  function dessiner() {
    if (boite) { boite.remove(); boite = null; }
    titre(); if (!A || !O) return;
    if (A.video && !A.vAutre) ecrans(A);
    const h = O.h, x = A, qui = O.nom(x.avec), recu = x.etat === 'recu', fini = x.etat === 'fini', parle = !!x.t0 && !fini;
    const bt = (cls, ico, lib, f) => { const i = h('i', { 'aria-hidden': 'true' }); i.innerHTML = ICO[ico]; return h('button', { type: 'button', class: 'ap-bt ' + cls, onclick: f }, i, h('span', {}, lib)); };
    const fermer = () => { A = null; dessiner(); }, reduire = oui => () => { x.reduit = oui; dessiner(); };
    x.zEtat = h('p', { class: 'ap-etat', role: 'status' }, x.texte || '');
    x.zTemps = h('b', { class: 'ap-temps' }, x.t0 ? duree((Date.now() - x.t0) / 1000) : '');
    const boutons = recu ? [bt('non', 'non', 'Raccrocher', refuser), x.video ? bt('gris', 'oui', 'Sans caméra', () => { x.camNon = true; decrocher(); }) : null, bt('oui', x.video ? 'cam' : 'oui', 'Décrocher', () => decrocher())]
      : fini ? [bt('gris', 'fermer', 'Fermer', fermer), O.ouvrir ? bt('gris', 'msg', 'Message', () => { const k = x.avec; fermer(); O.ouvrir('p:' + k); }) : null, x.sens === 'sortant' || x.echec || x.manque ? bt('oui', 'oui', 'Rappeler', () => { const k = x.avec; A = null; appeler(k, x.video); }) : null]
      : [x.micro ? bt(x.muet ? 'gris on' : 'gris', x.muet ? 'coupe' : 'micro', x.muet ? 'Micro coupé' : 'Couper le micro', muet) : null, x.video ? bt(x.cam ? 'gris' : 'gris on', x.cam ? 'cam' : 'camnon', x.cam ? 'Couper la caméra' : 'Caméra', basculerCam) : null, x.video && x.cam && matchMedia('(pointer:coarse)').matches ? bt('gris tourner', 'tourne', 'Retourner', retourner) : null, x.bloque ? bt('oui', 'son', 'Activer le son', () => { x.audio.play().then(() => { x.bloque = false; dessiner(); }).catch(() => {}); }) : null, bt('non', 'non', 'Raccrocher', () => raccrocher())];
    const petit = (x.reduit && !recu) || x.manque;
    boite = h('div', { class: 'ap-boite ' + (recu ? 'recu' : fini ? 'fini' : 'actif') + (petit ? ' petit' : '') + (x.video && !fini ? ' video' : '') + (!recu && !fini && !parle ? ' attente' : ''), role: 'dialog', 'aria-label': 'Appel avec ' + qui },
      !recu && !fini ? h('button', { type: 'button', class: 'ap-reduire', onclick: reduire(!petit) }, petit ? 'Agrandir' : 'Réduire') : null,
      x.scene = x.video && !fini && !recu ? h('div', { class: 'ap-scene' }, x.vAutre, x.vMoi) : null,
      h('div', { class: 'ap-tete' }, h('div', { class: 'ap-photo' }, O.avatar(x.avec)), h('div', { class: 'ap-qui' }, h('b', {}, qui), x.zEtat, x.zTemps)),
      x.aide ? h('p', { class: 'ap-aide' }, x.aide) : null,
      h('div', { class: 'ap-bts' }, boutons), fini && !petit ? h('div', { class: 'ap-secours' }, secours(x)) : null,
      recu && !(ac && ac.state === 'running') ? h('p', { class: 'ap-muet' }, 'Cliquez n\'importe où pour entendre la sonnerie') : null);
    if (!petit) boite = h('div', { class: 'ap-voile' }, boite);
    document.body.append(boite); if (x.scene) { vue(x); for (const e of [x.vAutre, x.vMoi]) if (e.srcObject) e.play().catch(() => {}); } if (recu) { const b = boite.querySelector('.ap-bt.oui'); if (b && !/^(TEXTAREA|INPUT|SELECT)$/.test((document.activeElement || {}).tagName)) b.focus(); }
  }
  function secours(x) { if (!x.echec) return []; const t = O.secours(x.avec); return t ? [t] : []; }
  function etat(txt) { if (!A) return; A.texte = txt; if (A.zEtat) A.zEtat.textContent = txt; }

  // ---------- Caméra (22/12) ----------
  const IMAGE = () => ({ width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 }, facingMode: { ideal: (A && A.face) || 'user' } });
  const accorde = async () => { try { return (await Promise.all(['microphone', 'camera'].map(name => navigator.permissions.query({ name })))).every(p => p.state === 'granted'); } catch (e) { return false; } };
  // Micro et caméra : une seule demande la première fois ; ensuite la voix part sans attendre la caméra. Sans caméra, l'appel continue avec la voix.
  async function medias(x) {
    if (!x.video || x.camNon) return micro();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return micro();
    if (await accorde()) { camera(x); return micro(); }
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: IMAGE() }); }
    catch (e) { const m = await micro(); sansCamera(x, e); return m; }
    recevoirCam(x, s.getVideoTracks()[0]); return new MediaStream(s.getAudioTracks());
  }
  async function camera(x) {
    if (x.camAttend) return; x.camAttend = true;
    try { const s = await navigator.mediaDevices.getUserMedia({ video: IMAGE() }); x.camNon = false; if (/caméra/.test(x.aide || '')) x.aide = ''; recevoirCam(x, s.getVideoTracks()[0]); } catch (e) { sansCamera(x, e); } finally { x.camAttend = false; }
  }
  function sansCamera(x, e) { x.camNon = true; if (A !== x || x.etat === 'fini') return;
    x.aide = e && e.name === 'NotAllowedError' ? 'La caméra n\'est pas autorisée : on vous entend, mais on ne vous voit pas. Cliquez sur l\'icône à gauche de l\'adresse, autorisez la caméra, puis cliquez sur « Caméra ».' : e && e.name === 'NotReadableError' ? 'La caméra est prise par une autre application (Zoom, Teams…). Fermez-la, puis cliquez sur « Caméra ».' : 'Aucune caméra trouvée sur cet appareil : l\'appel continue avec la voix.'; dessiner(); }
  function recevoirCam(x, t) {
    if (!t) return; if (A !== x || x.etat === 'fini' || !x.video) return t.stop();
    if (x.cam && x.cam !== t) x.cam.stop(); x.cam = t; t.contentHint = 'motion'; // fluidité d'abord
    t.onended = () => { if (A === x && x.cam === t) { x.cam = null; direCam(x); dessiner(); } };
    x.vMoi.srcObject = new MediaStream([t]); dessiner(); poserCam(x).catch(() => {});
  }
  async function poserCam(x) {
    if (!x.tv || !x.cam) return; const s = x.tv.sender; await s.replaceTrack(x.cam); direCam(x);
    try { const p = s.getParameters(); if (p.encodings && p.encodings.length) { p.encodings[0].maxBitrate = 1800000; p.encodings[0].maxFramerate = 30; p.degradationPreference = 'maintain-framerate'; await s.setParameters(p); } } catch (e) {}
  }
  function direCam(x) { try { if (x.canal && x.canal.readyState === 'open') x.canal.send('cam:' + (x.cam ? 1 : 0)); } catch (e) {} }
  function basculerCam() { const x = A; if (!x || !x.video) return; if (x.cam) { x.cam.onended = null; x.cam.stop(); x.cam = null; x.vMoi.srcObject = null; if (x.tv) x.tv.sender.replaceTrack(null).catch(() => {}); direCam(x); dessiner(); } else camera(x); }
  function retourner() { const x = A; if (!x || !x.cam) return; x.face = x.face === 'environment' ? 'user' : 'environment'; x.cam.onended = null; x.cam.stop(); camera(x); } // téléphone : avant / arrière
  function ecrans(x) { // une image par personne, conservée d'un dessin à l'autre
    for (const k of ['vAutre', 'vMoi']) { const e = x[k] = document.createElement('video'); e.muted = true; e.autoplay = true; e.playsInline = true; e.setAttribute('playsinline', ''); e.className = k === 'vMoi' ? 'ap-moi' : 'ap-autre'; }
    const voir = () => { if (A === x) vue(x); }; x.vAutre.addEventListener('resize', voir); x.vAutre.addEventListener('playing', voir);
  }
  const visibleAutre = x => !!x.t0 && x.camAutre && x.vAutre.videoWidth > 0;
  function vue(x) { const z = x.scene; if (!z) return; const oui = visibleAutre(x); z.classList.toggle('vue', oui); z.classList.toggle('avec-moi', !!x.cam); z.classList.toggle('arriere', x.face === 'environment'); { const w = x.vAutre.videoWidth / (x.vAutre.videoHeight || 1), b = z.clientWidth / (z.clientHeight || 1), e = w / b; z.classList.toggle('entier', e > 1.7 || e < 1 / 1.7); } if (oui && !x.tImage) x.tImage = Date.now(); }

  // ---------- Micro et liaison ----------
  async function micro() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('micro indisponible'), { name: 'NotFoundError' });
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  }
  function liaison(x) {
    const pc = x.pc = new RTCPeerConnection({ iceServers: relais, ...(x.video ? { bundlePolicy: 'max-bundle' } : {}) });
    x.audio = new Audio(); x.audio.autoplay = true; x.audio.setAttribute('playsinline', '');
    pc.ontrack = e => { if (e.track.kind === 'video') { if (x.vAutre) { x.vAutre.srcObject = new MediaStream([e.track]); x.vAutre.play().catch(() => {}); } return; } x.audio.srcObject = x.video ? new MediaStream([e.track]) : e.streams[0] || new MediaStream([e.track]); if (x.etat !== 'recu') x.audio.play().catch(() => { x.bloque = true; if (A === x) dessiner(); }); };
    pc.ondatachannel = e => canal(x, e.channel);
    pc.onconnectionstatechange = () => {
      if (A !== x || x.pc !== pc || x.etat === 'fini' || x.etat === 'recu') return; const s = pc.connectionState;
      if (s === 'connected') { clearTimeout(x.tCoupure); x.tCoupure = null; clearTimeout(x.tLiaison); taire();
        if (!x.t0) { x.t0 = Date.now(); x.etat = 'enligne'; x.chrono = setInterval(() => { if (x.zTemps) x.zTemps.textContent = duree((Date.now() - x.t0) / 1000); }, 500); veiller(x); }
        x.texte = 'En ligne'; dessiner(); }
      else if (s === 'disconnected') { etat('Réseau instable, reprise en cours…'); clearTimeout(x.tCoupure); x.tCoupure = setTimeout(() => { if (A === x) terminer('Appel coupé : la connexion a été perdue.', !x.t0, true); }, COUPURE); }
      else if (s === 'failed') terminer(x.t0 ? 'Appel coupé : la connexion a été perdue.' : '', !x.t0, true);
    };
    return pc;
  }
  // Le micro rejoint la liaison dès qu'il est autorisé, sans la retarder
  async function poserMicro(x) { const t = x.micro.getAudioTracks()[0]; t.enabled = !x.muet; t.onended = () => { if (A === x && x.etat === 'enligne') etat('Votre micro s\'est arrêté : raccrochez puis rappelez.'); }; await x.tx.sender.replaceTrack(t); }
  function canal(x, c) { x.canal = c; const dire = () => { if (x.sens === 'entrant' && !x.micro) c.send('micro:0'); if (x.video && x.cam) direCam(x); }; if (c.readyState === 'open') dire(); else c.onopen = dire;
    c.onmessage = e => { if (e.data === 'fin' && A === x) terminer('Appel terminé', false, true); else if (A === x && /^micro:[01]$/.test(e.data)) { x.texte = e.data === 'micro:0' ? O.nom(x.avec) + ' a décroché et autorise son micro…' : 'En ligne'; etat(x.texte); } else if (A === x && x.video && /^cam:[01]$/.test(e.data)) { x.camAutre = e.data === 'cam:1'; vue(x); if (x.t0) etat(x.camAutre ? 'En ligne' : O.nom(x.avec) + ' a coupé sa caméra'); } else if (A === x && /^muet:[01]$/.test(e.data)) etat(e.data === 'muet:1' ? O.nom(x.avec) + ' a coupé son micro' : 'En ligne'); }; }
  // Tous les chemins possibles sont réunis avant l'envoi : une seule offre, une seule réponse.
  function chemins(pc) {
    return new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); let vu = null; const fini = () => { clearTimeout(max); clearTimeout(vu); ok(); };
      const max = setTimeout(fini, 2500);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') fini(); });
      pc.addEventListener('icecandidate', e => { if (e.candidate && e.candidate.type === (relais.some(r => /^turns?:/.test([].concat(r.urls)[0])) ? 'relay' : 'srflx') && !vu) vu = setTimeout(fini, 150); }); });
  }
  async function veiller(x) { try { if (navigator.wakeLock) x.veille = await navigator.wakeLock.request('screen'); if (A !== x && x.veille) x.veille.release(); } catch (e) {} }
  function liberer(x) {
    taire(); for (const k of ['tCoupure', 'tLiaison', 'tSonne']) clearTimeout(x[k]); clearInterval(x.chrono);
    try { if (x.micro) x.micro.getTracks().forEach(t => t.stop()); } catch (e) {} x.micro = null;
    try { if (x.cam) { x.cam.onended = null; x.cam.stop(); } } catch (e) {} x.cam = null; for (const e of [x.vMoi, x.vAutre]) if (e) e.srcObject = null;
    const pc = x.pc; x.pc = null; if (pc) { pc.onconnectionstatechange = pc.ontrack = pc.ondatachannel = null; setTimeout(() => { try { pc.close(); } catch (e) {} }, 300); }
    if (x.audio) x.audio.srcObject = null; if (x.veille) x.veille.release().catch(() => {}); x.veille = null; if (x.notif) { try { x.notif.close(); } catch (e) {} x.notif = null; } if (x.id && window.EVN) EVN.fini(x.id); fermerNotifs();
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
  async function appeler(cle, video) {
    if (!O || !dispo) return; if (A && A.etat !== 'fini') { O.toast('Un appel est déjà en cours.'); return; }
    debloquer(); demanderAlertes();
    const x = A = { sens: 'sortant', avec: cle, video: !!video, etat: 'prepare', texte: 'Préparation de l\'appel…' }; dessiner();
    const pc = liaison(x); const flux = x.video ? { streams: [new MediaStream()] } : {}; x.tx = pc.addTransceiver('audio', { direction: 'sendrecv', ...flux }); if (x.video) x.tv = pc.addTransceiver('video', { direction: 'sendrecv', ...flux }); // même flux : voix et image synchronisées
    canal(x, pc.createDataChannel('ctl'));
    const offre = (async () => { await pc.setLocalDescription(await pc.createOffer()); await chemins(pc); })(); offre.catch(() => {}); // en même temps que le micro
    try { x.micro = await medias(x); } catch (e) { return sansMicro(x, e); }
    if (A !== x) { x.micro.getTracks().forEach(t => t.stop()); return; }
    try {
      await poserMicro(x); await offre;
      if (A !== x || x.etat === 'fini') return;
      const r = await rpc('p_appel_lancer', { p_a: cle, p_offre: pc.localDescription.sdp });
      if (A !== x || x.etat === 'fini') { if (r && r.etat === 'sonne') rpc('p_appel_finir', { p_id: r.id }).catch(() => {}); return; }
      if (r.etat === 'occupe') { x.garder = 9000; return terminer(O.nom(cle) + ' est déjà en ligne. Un appel manqué lui est laissé.', false, false); }
      if (r.etat === 'croise') { const m = x.micro, cam = x.cam; x.micro = null; x.cam = null; liberer(x); A = null; const L = await rpc('p_appel_moi'), y = L.find(z => z.id === r.id); if (!y) { if (cam) cam.stop(); m.getTracks().forEach(t => t.stop()); dessiner(); return O.toast('L\'appel a été annulé, réessayez.'); } A = entrant(y); A.micro = m; if (A.video && !x.video) A.camNon = true; if (cam) { if (!A.vAutre) ecrans(A); } if (cam) recevoirCam(A, cam); return decrocher(); }
      x.id = r.id; x.etat = 'sonne'; x.tAppel = Date.now(); etat('Appel en cours…'); dessiner();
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
        } else if (x.sens === 'sortant' && x.etat === 'sonne' && r.etat === 'sonne') { etat(ouSonne(x, r)); if ((r.recu || !('recu' in r)) && !x.tonalite) { x.tonalite = true; sonner('sortant'); } } // la tonalité commence quand ça sonne vraiment en face
        else if (r.etat === 'refuse') { x.garder = 9000; return terminer(O.nom(x.avec) + ' ne peut pas répondre maintenant.', false, false); }
        else if (!['sonne', 'decroche'].includes(r.etat)) return terminer('Appel terminé', r.etat === 'echec' && !x.t0, false);
      }
      await Promise.race([attendre(x.etat === 'enligne' ? 20000 : 700), new Promise(ok => { x.reveil = ok; })]);
    }
  }
  // Ce que l'appelant lit : « ça sonne » seulement quand l'application de l'autre a vraiment reçu l'appel
  function ouSonne(x, r) { const n = O.nom(x.avec); if (!('recu' in r)) return window.EVpres && EVpres.etat(x.avec) === 'hors' ? n + ' n\'est pas en ligne : un appel manqué lui sera laissé.' : 'Ça sonne…'; if (r.recu === 'ecran') return 'Ça sonne chez ' + n + '…'; if (r.recu === 'alerte') return 'Ça sonne : ' + n + ' a reçu l\'alerte…';
    if (Date.now() - x.tAppel < 7000) return 'Appel en cours…'; return r.alertes ? 'Application fermée : une alerte est envoyée à ' + n + '…' : 'L\'application de ' + n + ' est fermée. Un appel manqué lui sera laissé.'; }
  function limite(x) { clearTimeout(x.tLiaison); x.tLiaison = setTimeout(() => { if (A === x && !x.t0) terminer('', true, true); }, LIAISON); }

  // ---------- Recevoir ----------
  const entrant = y => ({ video: /^m=video /m.test(y.offre || ''), sens: 'entrant', id: y.id, avec: y.de, pour: y.a, offre: y.offre, etat: 'recu', texte: /^m=video /m.test(y.offre || '') ? '🎥 Appel vidéo…' : 'Appel audio…' });
  async function tour() { // y a-t-il un appel pour moi ?
    if (!O || enTour) return; enTour = true; dernierTour = Date.now(); const g = generation;
    try {
      const L = await rpc('p_appel_moi'); if (g !== generation || !O) return;
      if (!dispo) { dispo = true; O.pret(); rpc('p_appel_relais').then(r => { if (Array.isArray(r) && r.length) relais = r; }).catch(() => {}); brancher(); }
      if (A && A.etat === 'recu' && !L.some(y => y.id === A.id)) { const x = A; liberer(x); let r = null; try { r = await rpc('p_appel_etat', { p_id: x.id }); } catch (e) {} if (A === x) { if (r && r.etat === 'manque') { x.etat = 'fini'; x.manque = true; x.texte = 'Appel manqué'; } else A = null; dessiner(); } O.rafraichir(); }
      const y = L.filter(z => !refuses.has(z.id)).pop();
      if (y && (!A || A.etat === 'fini')) { A = entrant(y); sonner('recu'); dessiner(); alerter(A); preparer(A); }
    } catch (e) { if (/Could not find|schema cache|404/i.test(e.message)) dispo = false; } finally { enTour = false; }
  }
  // Pendant la sonnerie : la réponse est préparée sans micro et sans contacter l'autre appareil (ses adresses sont mises de côté)
  function preparer(x) {
    if (x.pc) { const v = x.pc; x.pc = null; try { v.close(); } catch (e) {} }
    x.pret = (async () => {
      const pc = liaison(x), L = x.offre.split('\r\n'); x.adresses = L.filter(l => l.startsWith('a=candidate:')).map(l => l.slice(2)); x.mid = (/a=mid:(\S+)/.exec(x.offre) || [])[1] || '0';
      await pc.setRemoteDescription({ type: 'offer', sdp: L.filter(l => !/^a=(candidate:|end-of-candidates)/.test(l)).join('\r\n') });
      x.tx = pc.getTransceivers()[0]; x.tx.direction = 'sendrecv'; if (x.video) { x.tv = pc.getTransceivers().find(t => t.receiver.track.kind === 'video'); if (x.tv) { x.tv.direction = 'sendrecv'; const f = new MediaStream(); for (const t of [x.tx, x.tv]) if (t.sender.setStreams) t.sender.setStreams(f); } } await pc.setLocalDescription(await pc.createAnswer()); await chemins(pc);
    })(); x.pret.catch(() => { x.pret = null; });
  }
  async function decrocher() {
    const x = A; if (!x || x.etat !== 'recu') return; x.etat = 'liaison'; x.texte = 'Mise en relation…'; taire(); debloquer();
    const m = x.micro ? Promise.resolve(x.micro) : medias(x); m.catch(() => {}); x.micro = null; // demandé dans le clic
    const rappel = setTimeout(() => { if (A === x && !x.micro && x.etat !== 'fini') { x.aide = 'Cliquez sur « Autoriser » en haut de la fenêtre pour que l\'on vous entende' + (x.video && !x.camNon ? ' et que l\'on vous voie.' : '.'); dessiner(); } }, 900);
    dessiner();
    try {
      if (!x.pret || !x.pc || ['failed', 'closed'].includes(x.pc.connectionState)) preparer(x);
      if (x.audio) x.audio.play().catch(() => {}); await x.pret; if (A !== x || x.etat === 'fini') return m.then(s => s.getTracks().forEach(t => t.stop())).catch(() => {});
      poserCam(x).catch(() => {}); const pc = x.pc; for (const c of x.adresses) pc.addIceCandidate({ candidate: c, sdpMid: x.mid, sdpMLineIndex: 0 }).catch(() => {});
      const ok = await rpc('p_appel_decrocher', { p_id: x.id, p_reponse: pc.localDescription.sdp });
      if (!ok) { clearTimeout(rappel); m.then(s => s.getTracks().forEach(t => t.stop())).catch(() => {}); return terminer('L\'appel n\'est plus disponible (raccroché, ou pris sur un autre appareil).', false, false); }
      if (A === x && x.etat !== 'fini') { if (!x.t0) limite(x); if (x.audio.srcObject) x.audio.play().then(() => { x.bloque = false; }).catch(() => { x.bloque = true; if (A === x) dessiner(); }); suivre(x); }
    } catch (e) { clearTimeout(rappel); m.then(s => s.getTracks().forEach(t => t.stop())).catch(() => {}); if (A === x) terminer('', true, true); return; }
    let s; try { s = await m; } catch (e) { clearTimeout(rappel); if (A === x && x.etat !== 'fini') { rpc('p_appel_finir', { p_id: x.id }).catch(() => {}); clearTimeout(x.tLiaison); try { x.canal.send('fin'); } catch (z) {} x.t0 = null; sansMicro(x, e); } return; }
    clearTimeout(rappel); if (A !== x || x.etat === 'fini') return s.getTracks().forEach(t => t.stop());
    x.micro = s; if (!/caméra/.test(x.aide || '')) x.aide = ''; try { await poserMicro(x); } catch (e) {} try { if (x.canal && x.canal.readyState === 'open') x.canal.send('micro:1'); } catch (e) {} if (A === x) dessiner(); demanderAlertes();
  }
  function refuser() { const x = A; if (!x) return; refuses.add(x.id); liberer(x); rpc('p_appel_finir', { p_id: x.id }).catch(() => {}).then(() => O && O.rafraichir()); A = null; dessiner(); }
  function raccrocher() { const x = A; if (!x) return; try { if (x.canal && x.canal.readyState === 'open') x.canal.send('fin'); } catch (e) {} if (!x.id) { liberer(x); A = null; dessiner(); return; } terminer(x.t0 ? 'Appel terminé' : 'Appel annulé', false, true); }
  function muet() { const x = A; if (!x || !x.micro) return; x.muet = !x.muet; x.micro.getAudioTracks().forEach(t => { t.enabled = !x.muet; }); try { x.canal.send('muet:' + (x.muet ? 1 : 0)); } catch (e) {} dessiner(); }

  // ---------- Alertes quand la fenêtre est cachée ----------
  function demanderAlertes() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(() => O && O.pret()).catch(() => {}); } catch (e) {} }
  async function alerter(x) {
    try { if (window.EVN && EVN.abonne()) return; if (document.visibilityState === 'visible' || !('Notification' in window) || Notification.permission !== 'granted') return;
      const titre = (x.video ? '🎥 ' : '📞 ') + O.nom(x.avec) + ' vous appelle' + (x.video ? ' en vidéo' : ''), opt = { body: 'Cliquez pour répondre dans l\'application EVIDENCIA', tag: 'ev-appel', requireInteraction: true, icon: 'icone-192.png' };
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
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'message') O.rafraichir();
        else if (m.event === 'broadcast') { tour(); if (A && A.reveil) A.reveil(); }
        else if (m.event === 'phx_close' || m.event === 'phx_error') s.close(); };
      s.onclose = () => { clearInterval(coeur); if (ws === s) { ws = null; wsOk = false; } if (g === generation) setTimeout(() => { if (g === generation) brancher(); }, Math.min(300000, 5000 * 2 ** Math.min(6, wsEssais++))); };
    } catch (e) { ws = null; }
  }
  const pas = () => { if (O && Date.now() - dernierTour >= (!dispo ? 60000 : wsOk ? 20000 : A && A.etat === 'recu' ? 1000 : 2000) - 200) tour(); };
  document.addEventListener('visibilitychange', () => { if (O && document.visibilityState === 'visible') tour(); });
  addEventListener('online', () => { if (O) tour(); });
  addEventListener('beforeunload', e => { if (A && A.t0) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('pagehide', () => { const x = A; if (!x || !x.id || x.etat === 'fini' || x.etat === 'recu' || !O) return; try { if (x.canal && x.canal.readyState === 'open') x.canal.send('fin'); } catch (e) {} O.dernier('rpc/p_appel_finir', { p_id: x.id }); });

  window.EVA = {
    demarrer(outils) { if (O) return; O = outils; generation++; tour();
      if (!tic) { try { tic = new Worker('appels-tic.js'); tic.onmessage = pas; tic.onerror = () => { tic.onerror = null; setInterval(pas, 2000); }; } catch (e) { tic = setInterval(pas, 2000); } } },
    arreter() { if (A) { if (A.etat !== 'recu') raccrocher(); if (A) liberer(A); A = null; dessiner(); } generation++; dispo = false; wsOk = false; if (ws) { const s = ws; ws = null; s.close(); } O = null; },
    dispo: () => dispo, enAppel: () => !!A && A.etat !== 'fini', appeler, delais: () => A && { t0: A.t0, image: A.tImage, tv: A.tv },
    // Lien venant de l'application de la direction : attend que les appels soient prêts (12 s au plus), puis appelle ou décroche seul.
    async lancer(cle, repondre, video) {
      const g = generation, t0 = Date.now(); while (!dispo && Date.now() - t0 < 12000 && g === generation) await attendre(200);
      if (g !== generation || !O) return; if (!dispo) return O.toast('Les appels ne répondent pas pour l\'instant : réessayez avec « 📞 Appeler ».');
      if (!repondre) { if (!A) appeler(cle, video); return; }
      while (g === generation && Date.now() - t0 < 12000) { if (A && A.etat === 'recu' && A.avec === cle) return decrocher(); if (A && A.etat !== 'fini') return; await tour(); await attendre(700); }
      if (O && !A) O.toast('Cet appel n\'est plus en attente. Cliquez sur « 📞 Appeler » pour rappeler.');
    },
    proposer(cle, video) { if (!dispo) return setTimeout(() => O && dispo && window.EVA.proposer(cle, video), 2500); if (A) return; const x = A = { sens: 'sortant', avec: cle, video: !!video, etat: 'fini', texte: video ? 'Prêt pour l\'appel vidéo' : 'Prêt à appeler', garder: 0 }; dessiner(); const b = boite && boite.querySelector('.ap-bt.oui span'); if (b) b.textContent = 'Appeler'; }
  };
})();
