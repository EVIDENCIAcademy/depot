/* Portail équipe EVIDENCIA (20/12/2026)
   Lecture : copies des données de l'appli (tables p_*), filtrées par la base selon le profil de la personne.
   Écriture : uniquement des « retours » (tâche commencée, achevée, bloquée, note, remarque sur une session),
   intégrés ensuite dans l'appli par la synchronisation. Aucune donnée n'est injectée en HTML (textContent seulement). */
(function () {
  'use strict';
  const C = window.PORTAIL;
  const CLE_AUTH = 'evp-auth';
  const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MOIS_L = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const MODULES = {
    journee: 'Ma journée', sessions: 'Sessions', planning: 'Planning', taches: 'Mes tâches',
    logistique: 'Logistique', rapports: 'Rapports', repertoire: 'Répertoire'
  };
  const $ = id => document.getElementById(id);

  // ---------- Outils d'affichage ----------
  function h(tag, attrs, ...enfants) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of enfants.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }
  const ajout = (e, ...x) => { for (const c of x.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c))); return e; };
  const vider = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const auj = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const ajoutJours = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  function dateFr(iso, long) {
    if (!iso) return '';
    const d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d)) return String(iso);
    const s = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + (long ? ' ' + d.getFullYear() : '');
    return String(iso).length > 10 ? s + ' à ' + String(d.getHours()).padStart(2, '0') + ' h ' + String(d.getMinutes()).padStart(2, '0') : s;
  }
  const periode = s => s.debut && s.fin && s.fin !== s.debut ? 'du ' + dateFr(s.debut) + ' au ' + dateFr(s.fin, true) : dateFr(s.debut, true);
  function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3500); }

  // ---------- Connexion et accès à la base ----------
  let auth = null;
  try { auth = JSON.parse(localStorage.getItem(CLE_AUTH) || 'null'); } catch (e) { auth = null; }
  const garder = a => { auth = a; if (a) localStorage.setItem(CLE_AUTH, JSON.stringify(a)); else localStorage.removeItem(CLE_AUTH); };
  const enTetes = jeton => ({ apikey: C.cle, Authorization: 'Bearer ' + (jeton || C.cle), 'Content-Type': 'application/json' });

  async function jeton(grant, corps) {
    const r = await fetch(C.url + '/auth/v1/token?grant_type=' + grant, { method: 'POST', headers: enTetes(), body: JSON.stringify(corps) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'Connexion refusée');
    return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600) };
  }
  async function valide() {
    if (!auth) throw new Error('non connecté');
    if (auth.expires_at - 60 < Date.now() / 1000) {
      try { garder(await jeton('refresh_token', { refresh_token: auth.refresh_token })); }
      catch (e) { garder(null); throw new Error('session expirée'); }
    }
    return auth.access_token;
  }
  async function api(chemin, opts) {
    const t = await valide();
    const r = await fetch(C.url + '/rest/v1/' + chemin, Object.assign({ headers: Object.assign(enTetes(t), (opts && opts.headers) || {}) }, opts && { method: opts.method, body: opts.body }));
    if (r.status === 401) { garder(null); afficherConnexion('Votre session a expiré, reconnectez-vous.'); throw new Error('401'); }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || ('Erreur ' + r.status)); }
    return r.status === 204 || r.status === 201 ? null : r.json();
  }

  // ---------- État ----------
  const E = { profil: null, sessions: [], taches: [], retours: [], rep: null, logi: null, rapports: null, sync: null,
    vue: null, filtres: { q: '', per: 'avenir', pf: 'moi' }, repCat: 'intervenant', repQ: '', mois: null };
  const a = m => E.profil && E.profil.modules.includes(m);

  async function charger() {
    const [p] = await api('p_profils?select=cle,nom,email,pf,scope,modules');
    if (!p) { garder(null); afficherConnexion("Votre compte n'est pas encore activé. Contactez la direction."); return false; }
    E.profil = p;
    const att = [];
    att.push(api('p_sync?select=dernier,details').then(r => E.sync = r[0] || null));
    if (a('sessions') || a('journee') || a('planning')) att.push(api('p_sessions?select=id,esp,pf,debut,fin,data&order=debut.asc').then(r => E.sessions = r));
    if (a('taches') || a('journee')) att.push(api('p_taches?select=id,pour,data').then(r => E.taches = r));
    att.push(api('p_retours?select=id,type,cible,texte,cree,traite,resultat&order=id.desc&limit=300').then(r => E.retours = r));
    await Promise.all(att);
    return true;
  }

  // ---------- Écrans ----------
  function afficherConnexion(msg) {
    $('ecran-portail').hidden = true; $('ecran-connexion').hidden = false;
    $('c-msg').textContent = msg || ''; $('c-mdp').value = '';
  }
  async function demarrer() {
    if (!auth) return afficherConnexion();
    try {
      if (!(await charger())) return;
    } catch (e) { if (e.message !== '401') afficherConnexion(e.message === 'session expirée' ? 'Votre session a expiré, reconnectez-vous.' : 'Connexion impossible : ' + e.message); return; }
    $('ecran-connexion').hidden = true; $('ecran-portail').hidden = false;
    $('moi-nom').textContent = E.profil.nom;
    const menu = vider($('menu'));
    for (const [m, lib] of Object.entries(MODULES)) if (a(m)) menu.append(h('button', { 'data-v': m, onclick: () => aller(m) }, lib));
    const s = E.sync && E.sync.dernier;
    $('synchro').textContent = s ? 'Données de l\'application au ' + dateFr(s, true) : 'Première synchronisation en attente';
    const voulu = (location.hash || '').slice(1);
    aller(a(voulu) ? voulu : E.profil.modules.find(m => MODULES[m]) || 'journee');
  }
  function aller(v) {
    E.vue = v; history.replaceState(null, '', '#' + v);
    for (const b of $('menu').children) b.classList.toggle('actif', b.dataset.v === v);
    const c = vider($('contenu'));
    ({ journee: vJournee, sessions: vSessions, planning: vPlanning, taches: vTaches, repertoire: vRepertoire, logistique: vLogistique, rapports: vRapports }[v] || vJournee)(c);
    window.scrollTo(0, 0);
  }

  // ---------- Sessions ----------
  const enCours = s => s.debut <= auj() && (s.fin || s.debut) >= auj();
  const monPf = () => E.profil.pf || '';
  function filtrerPf(liste, pf) {
    if (pf === 'tous' || !pf) return liste;
    if (pf === 'moi') return monPf() ? liste.filter(s => s.pf === monPf()) : liste;
    if (pf === 'hors') return liste.filter(s => !s.pf && s.esp === 'fc');
    if (pf === 'mba') return liste.filter(s => s.esp === 'mba');
    return liste.filter(s => s.pf === pf);
  }
  function puceStatut(st) {
    st = st || '—';
    return h('span', { class: 'statut ' + (['Programmée', 'Réalisée'].includes(st) ? 'st-' + st : st === 'En cours' ? 'st-En' : 'st-autre') }, st);
  }
  function pucesDocs(d) {
    const p = [];
    const oui = (v, lib) => { if (v === 'Oui') p.push(h('span', { class: 'puce ok' }, lib)); else if (v === 'Non') p.push(h('span', { class: 'puce non' }, lib + ' : non')); };
    if (d.j7env) p.push(h('span', { class: 'puce ok' }, 'E-mail J-7 envoyé'));
    if (d.fpenv) p.push(h('span', { class: 'puce ok' }, 'Feuille de présence envoyée'));
    if (d.qrenv) p.push(h('span', { class: 'puce ok' }, 'Évaluation envoyée'));
    if (d.rprecu) p.push(h('span', { class: 'puce ok' }, 'Rapport intervenant reçu'));
    else if (d.rpenv) p.push(h('span', { class: 'puce' }, 'Rapport intervenant demandé'));
    if (d.fprecu) p.push(h('span', { class: 'puce ok' }, 'Feuille signée reçue'));
    oui(d.pres, 'Présence'); oui(d.form, 'Évaluations'); oui(d.attest, 'Attestations'); oui(d.logist, 'Logistique');
    return p;
  }
  function ligneSession(s) {
    const d = s.data, dt = new Date((s.debut || auj()) + 'T12:00:00');
    return h('div', { class: 'ligne', onclick: () => ficheSession(s.id) },
      h('div', { class: 'date' }, h('small', {}, JOURS[dt.getDay()]), dt.getDate(), h('small', {}, MOIS[dt.getMonth()])),
      h('div', { class: 'corps' },
        h('div', { class: 't' }, d.titre || d.ref || s.id),
        h('div', { class: 's' }, [d.client, d.formateur, d.lieu ? String(d.lieu).split(/[;\n]/)[0].slice(0, 70) : ''].filter(Boolean).join(' · ')),
        h('div', { class: 's' }, periode(s) + (s.pf ? ' · Portefeuille ' + s.pf : s.esp === 'mba' ? ' · MBA Corporate' : '')),
        h('div', { class: 'puces' }, pucesDocs(d))),
      puceStatut(d.statut));
  }
  function ficheSession(id) {
    const s = E.sessions.find(x => x.id === id); if (!s) return;
    const d = s.data, c = vider($('p-corps'));
    const ch = [['Référence', d.ref || s.id], ['Client', d.client], ['Dates', periode(s)], ['Lieu', d.lieu], ['Intervenant', d.formateur],
      ['Parcours', d.parcours], ['Apprenants', d.nbapp], ['Chargé(e) de compte', s.pf || d.coord], ['Statut', d.statut], ['Documents', d.docs]];
    ajout(c, h('h2', {}, d.titre || s.id),
      h('dl', { class: 'champs' }, ch.filter(x => x[1] != null && x[1] !== '').map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])),
      h('h3', {}, 'Suivi des documents'), h('div', { class: 'puces' }, pucesDocs(d).length ? pucesDocs(d) : h('span', { class: 'vide' }, 'Rien d\'enregistré pour le moment.')));
    const rem = (d.remarques || []).map(r => h('div', { class: 'histo' }, h('small', {}, dateFr(r.le, true)), r.quoi));
    const att = E.retours.filter(r => r.type === 'remarque' && r.cible === id && !r.traite).map(r =>
      h('div', { class: 'histo' }, h('small', {}, dateFr(r.cree, true) + ' · en attente d\'intégration dans l\'application'), r.texte));
    ajout(c, h('h3', { style: null }, 'Remarques de l\'équipe'), rem.length || att.length ? [...att, ...rem.reverse()] : h('p', { class: 'vide' }, 'Aucune remarque.'));
    const ta = h('textarea', { maxlength: '1000', placeholder: 'Votre remarque (elle sera ajoutée à l\'historique de la session dans l\'application)' });
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      const t = ta.value.trim(); if (!t) return toast('Écrivez d\'abord votre remarque.');
      b.disabled = true;
      try { await envoyerRetour('remarque', id, t); toast('Remarque enregistrée.'); ficheSession(id); }
      catch (e) { toast('Échec : ' + e.message); b.disabled = false; }
    } }, 'Ajouter la remarque');
    ajout(c, h('label', {}, 'Nouvelle remarque', ta), b);
    $('voile').hidden = false;
  }
  function vJournee(c) {
    const p = E.profil, aj = auj(), sem = ajoutJours(aj, 7);
    let L = filtrerPf(E.sessions, monPf() ? 'moi' : 'tous');
    const ajd = L.filter(enCours), prochaines = L.filter(s => s.debut > aj && s.debut <= sem);
    const ouvertes = E.taches.filter(t => !['fait', 'confirme'].includes(t.data.st));
    const h0 = new Date().getHours();
    ajout(c, h('div', { class: 'bonjour' }, h('h2', {}, (h0 < 18 ? 'Bonjour ' : 'Bonsoir ') + p.nom.split(' ')[0]),
      h('p', {}, dateFr(aj, true).replace(/^./, x => x.toUpperCase()) + (monPf() ? ' · Portefeuille ' + monPf() : ''))));
    const tu = (n, lib, v) => h('div', { class: 'tuile', onclick: () => v && aller(v) }, h('b', {}, n), h('span', {}, lib));
    ajout(c, h('div', { class: 'tuiles' },
      tu(ajd.length, 'session(s) en cours aujourd\'hui', a('sessions') && 'sessions'),
      tu(prochaines.length, 'session(s) dans les 7 jours', a('sessions') && 'sessions'),
      a('taches') ? tu(ouvertes.length, 'tâche(s) à traiter', 'taches') : null));
    const bloc = (titre, liste, vide) => h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, titre)),
      liste.length ? h('div', { class: 'liste' }, liste) : h('p', { class: 'vide' }, vide));
    ajout(c, bloc('Aujourd\'hui', ajd.map(ligneSession), 'Aucune session aujourd\'hui.'));
    ajout(c, bloc('Les 7 prochains jours', prochaines.map(ligneSession), 'Aucune session prévue dans les 7 prochains jours.'));
    if (a('taches')) ajout(c, bloc('Mes tâches à traiter', ouvertes.slice(0, 6).map(carteTache), 'Aucune tâche en attente.'));
  }
  function vSessions(c) {
    const f = E.filtres;
    const q = h('input', { type: 'search', placeholder: 'Rechercher : client, intitulé, intervenant, référence…', value: f.q });
    const per = h('select', {}, [['avenir', 'En cours et à venir'], ['passees', 'Passées (depuis le 1er novembre)'], ['toutes', 'Toutes']].map(([v, l]) => h('option', { value: v, selected: f.per === v }, l)));
    const opts = [['moi', monPf() ? 'Mon portefeuille (' + monPf() + ')' : 'Toutes'], ['tous', 'Tous les portefeuilles'], ['Sabrina', 'Sabrina'], ['Rahim', 'Rahim'], ['hors', 'Hors portefeuille'], ['mba', 'MBA Corporate']];
    const pf = h('select', {}, opts.filter(o => monPf() || o[0] !== 'moi').map(([v, l]) => h('option', { value: v, selected: f.pf === v }, l)));
    if (!monPf() && f.pf === 'moi') f.pf = 'tous';
    const zone = h('div', { class: 'liste' }), compte = h('span', { class: 's' });
    const maj = () => {
      f.q = q.value; f.per = per.value; f.pf = pf.value;
      let L = filtrerPf(E.sessions, f.pf);
      if (f.per === 'avenir') L = L.filter(s => (s.fin || s.debut) >= auj());
      if (f.per === 'passees') L = L.filter(s => (s.fin || s.debut) < auj()).reverse();
      const t = nrm(f.q); if (t) L = L.filter(s => nrm([s.id, s.data.titre, s.data.client, s.data.formateur, s.data.lieu, s.data.parcours].join(' ')).includes(t));
      vider(zone).append(...(L.length ? L.map(ligneSession) : [h('p', { class: 'vide' }, 'Aucune session ne correspond.')]));
      compte.textContent = L.length + ' session(s)';
    };
    for (const e of [q, per, pf]) e.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h2', {}, 'Sessions'), compte), h('div', { class: 'outils' }, q, per, E.profil.scope === 'mba' ? null : pf), zone));
    maj();
  }
  function vPlanning(c) {
    const now = new Date(); if (!E.mois) E.mois = [now.getFullYear(), now.getMonth()];
    const [an, mo] = E.mois, prem = new Date(an, mo, 1), nb = new Date(an, mo + 1, 0).getDate();
    const iso = j => an + '-' + String(mo + 1).padStart(2, '0') + '-' + String(j).padStart(2, '0');
    const L = E.sessions.filter(s => s.debut && (s.fin || s.debut) >= iso(1) && s.debut <= iso(nb));
    // Conflits : même intervenant sur deux sessions qui se chevauchent
    const conflit = new Set();
    for (const x of L) for (const y of L) if (x !== y && x.data.formateur && nrm(x.data.formateur) === nrm(y.data.formateur) && x.debut <= (y.fin || y.debut) && y.debut <= (x.fin || x.debut)) conflit.add(x.id);
    const cal = h('div', { class: 'cal' });
    const dec = (prem.getDay() + 6) % 7;
    for (let i = 0; i < dec; i++) cal.append(h('div', { class: 'j hors' }));
    for (let j = 1; j <= nb; j++) {
      const d = iso(j), jour = L.filter(s => s.debut <= d && (s.fin || s.debut) >= d);
      cal.append(h('div', { class: 'j' + (d === auj() ? ' auj' : '') }, h('div', { class: 'n' }, j),
        jour.map(s => h('span', { class: 'ev' + (s.esp === 'mba' ? ' mba' : '') + (conflit.has(s.id) ? ' conflit' : ''), title: (s.data.titre || '') + ' · ' + (s.data.formateur || ''), onclick: () => ficheSession(s.id) }, s.data.client || s.data.titre || s.id))));
    }
    const nav = n => { const d = new Date(an, mo + n, 1); E.mois = [d.getFullYear(), d.getMonth()]; aller('planning'); };
    ajout(c, h('div', { class: 'bloc' },
      h('div', { class: 'bloc-titre' }, h('h2', {}, 'Planning · ' + MOIS_L[mo] + ' ' + an),
        h('div', {}, h('button', { class: 'btn btn-petit', onclick: () => nav(-1) }, '‹ Mois précédent'), ' ',
          h('button', { class: 'btn btn-petit', onclick: () => { E.mois = null; aller('planning'); } }, 'Ce mois'), ' ',
          h('button', { class: 'btn btn-petit', onclick: () => nav(1) }, 'Mois suivant ›'))),
      conflit.size ? h('p', { class: 'puce alerte' }, conflit.size + ' session(s) en rouge : le même intervenant est prévu sur deux sessions en même temps.') : null,
      h('div', { class: 'cal-entete' }, ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(x => h('div', {}, x))), cal));
  }

  // ---------- Tâches ----------
  const LIB_ST = { cours: 'En cours', fait: 'Achevée (à confirmer par la direction)', confirme: 'Achevée et confirmée', bloq: 'Bloquée' };
  function carteTache(t) {
    const d = t.data, att = E.retours.filter(r => r.cible === t.id && r.type.startsWith('tache_') && !r.traite);
    const fini = ['fait', 'confirme'].includes(d.st) || att.some(r => r.type === 'tache_fait');
    const s = E.sessions.find(x => x.id === d.sess);
    const envoi = async texte => {
      try { await envoyerRetour(type0, t.id, texte); $('voile').hidden = true; toast('C\'est noté. L\'application sera mise à jour à la prochaine synchronisation.'); aller(E.vue); }
      catch (e) { toast('Échec : ' + e.message); }
    };
    let type0 = '';
    const act = (type, besoinTexte, question) => {
      type0 = type;
      if (!besoinTexte && !question) return envoi('');
      const c = vider($('p-corps')), ta = h('textarea', { maxlength: '1000' }), msg = h('p', { class: 'msg' });
      const b = h('button', { class: 'btn btn-plein', onclick: () => {
        const v = ta.value.trim(); if (besoinTexte && !v) { msg.textContent = 'Un message est nécessaire.'; return; }
        b.disabled = true; envoi(v);
      } }, 'Envoyer');
      ajout(c, h('h2', {}, d.titre || 'Tâche'), h('label', {}, question || 'Votre commentaire', ta), b, msg);
      $('voile').hidden = false; ta.focus();
    };
    return h('div', { class: 'tache' + (fini ? ' fini' : '') },
      h('div', { class: 't' }, d.titre || t.id),
      h('div', { class: 's' }, [d.ech ? 'Échéance : ' + dateFr(d.ech, true) : '', d.parM ? 'Confiée par : ' + (d.parM === 'direction' ? 'la direction' : d.parM) : '', LIB_ST[d.st] || 'À faire'].filter(Boolean).join(' · ')),
      s ? h('div', { class: 's' }, h('a', { href: '#', onclick: e => { e.preventDefault(); ficheSession(s.id); } }, 'Voir la session : ' + (s.data.titre || s.id))) : null,
      d.note ? h('div', { class: 's' }, 'Note : ' + d.note) : null,
      att.length ? h('div', { class: 'attente' }, att.length + ' action(s) en attente d\'intégration dans l\'application') : null,
      fini ? null : h('div', { class: 'actions' },
        d.st === 'cours' ? null : h('button', { class: 'btn btn-petit', onclick: () => act('tache_cours') }, 'Je commence'),
        h('button', { class: 'btn btn-petit btn-plein', onclick: () => act('tache_fait', false, 'Achevée : un commentaire pour la direction ? (facultatif)') }, 'Achevée'),
        h('button', { class: 'btn btn-petit', onclick: () => act('tache_bloq', true, 'Qu\'est-ce qui bloque ?') }, 'Bloquée'),
        h('button', { class: 'btn btn-petit btn-lien', onclick: () => act('tache_note', true, 'Votre note') }, 'Ajouter une note')));
  }
  function vTaches(c) {
    const ouv = E.taches.filter(t => !['fait', 'confirme'].includes(t.data.st)).sort((x, y) => (x.data.ech || '9').localeCompare(y.data.ech || '9'));
    const fin = E.taches.filter(t => ['fait', 'confirme'].includes(t.data.st)).sort((x, y) => (y.data.fait || '').localeCompare(x.data.fait || ''));
    ajout(c, h('div', { class: 'bloc' }, h('h2', {}, 'Mes tâches à traiter'), ouv.length ? h('div', { class: 'liste' }, ouv.map(carteTache)) : h('p', { class: 'vide' }, 'Aucune tâche en attente.')),
      h('div', { class: 'bloc' }, h('h3', {}, 'Tâches achevées'), fin.length ? h('div', { class: 'liste' }, fin.slice(0, 30).map(carteTache)) : h('p', { class: 'vide' }, 'Aucune.')));
  }
  async function envoyerRetour(type, cible, texte) {
    await api('p_retours', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ cle: E.profil.cle, type, cible, texte: texte || '' }) });
    E.retours = await api('p_retours?select=id,type,cible,texte,cree,traite,resultat&order=id.desc&limit=300');
  }

  // ---------- Répertoire ----------
  async function vRepertoire(c) {
    if (!E.rep) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); E.rep = await api('p_repertoire?select=id,cat,data'); return aller('repertoire'); }
    const cats = [['intervenant', 'Intervenants'], ['contact', 'Contacts clients'], ['prestataire', 'Prestataires']];
    const q = h('input', { type: 'search', placeholder: 'Rechercher un nom, une entreprise, une ville…', value: E.repQ });
    const sel = h('select', {}, cats.map(([v, l]) => h('option', { value: v, selected: E.repCat === v }, l)));
    const zone = h('div', { class: 'defile' });
    const lien = (pre, v) => v ? h('a', { href: pre + String(v).split(/[\/;,]/)[0].replace(/\s+/g, '') }, v) : '';
    const maj = () => {
      E.repQ = q.value; E.repCat = sel.value; const t = nrm(q.value);
      const L = E.rep.filter(r => r.cat === E.repCat && (!t || nrm(Object.values(r.data).join(' ')).includes(t)))
        .sort((x, y) => nrm(x.data.entreprise || x.data.domaine || '').localeCompare(nrm(y.data.entreprise || y.data.domaine || '')) || nrm(x.data.nom).localeCompare(nrm(y.data.nom)));
      const intv = E.repCat === 'intervenant';
      vider(zone).append(L.length ? h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, [intv ? 'Domaine' : 'Entreprise', 'Nom', intv ? 'Spécialités' : 'Fonction', 'Téléphone', 'E-mail', 'Ville'].map(x => h('th', {}, x)))),
        h('tbody', {}, L.map(r => h('tr', {}, h('td', {}, (intv ? r.data.domaine : r.data.entreprise) || ''), h('td', {}, h('b', {}, r.data.nom || '')),
          h('td', {}, (intv ? r.data.spec : r.data.fonction || r.data.note) || ''), h('td', {}, lien('tel:', r.data.tel)), h('td', {}, lien('mailto:', r.data.email)), h('td', {}, r.data.ville || ''))))) :
        h('p', { class: 'vide' }, 'Aucun résultat.'));
    };
    q.addEventListener('input', maj); sel.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('h2', {}, 'Répertoire'), h('div', { class: 'outils' }, sel, q), zone)); maj();
  }

  // ---------- Logistique ----------
  const LIB_L = { designation: 'Désignation', prestataire: 'Prestataire', date: 'Date', statut: 'Statut', paiement: 'Paiement', ville: 'Ville',
    hotel: 'Hôtel', vol: 'Vol', four: 'Fournitures', mode: 'Mode de remise', trajet: 'Trajet', compagnie: 'Compagnie', heure: 'Heure',
    dateRetour: 'Date de retour', interv: 'Intervenant', suivi: 'Suivi', obs: 'Observations', client: 'Client', formation: 'Formation', cat: 'Catégorie' };
  async function vLogistique(c) {
    if (!E.logi) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); E.logi = await api('p_logistique?select=id,sess,data'); return aller('logistique'); }
    const q = h('input', { type: 'search', placeholder: 'Rechercher : session, prestataire, ville…' }), zone = h('div', { class: 'liste' });
    const titreSess = id => { const s = E.sessions.find(x => x.id === id); return s ? (s.data.titre || id) + ' · ' + periode(s) : id; };
    const maj = () => {
      const t = nrm(q.value);
      const L = E.logi.filter(x => !t || nrm(JSON.stringify(x.data) + ' ' + (x.sess ? titreSess(x.sess) : '')).includes(t))
        .sort((x, y) => String(y.data.date || y.sess || '').localeCompare(String(x.data.date || x.sess || '')));
      vider(zone).append(...(L.length ? L.map(x => h('div', { class: 'ligne', onclick: () => ficheLogi(x, titreSess) },
        h('div', { class: 'corps' }, h('div', { class: 't' }, x.sess ? titreSess(x.sess) : (x.data.designation || x.data.formation || x.id)),
          h('div', { class: 's' }, [x.data.client, x.data.prestataire, x.data.ville, x.data.date ? dateFr(x.data.date, true) : ''].filter(Boolean).join(' · ')),
          h('div', { class: 'puces' }, ['hotel', 'vol', 'four'].filter(k => x.data[k] === 'Oui').map(k => h('span', { class: 'puce' }, LIB_L[k])),
            x.data.statut ? h('span', { class: 'puce nuit' }, x.data.statut) : null)))) : [h('p', { class: 'vide' }, 'Aucune fiche.')]));
    };
    q.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('h2', {}, 'Logistique'), h('div', { class: 'outils' }, q), zone)); maj();
  }
  function ficheLogi(x, titreSess) {
    const c = vider($('p-corps'));
    ajout(c, h('h2', {}, x.sess ? titreSess(x.sess) : (x.data.designation || x.id)),
      h('dl', { class: 'champs' }, Object.entries(x.data).filter(([k, v]) => LIB_L[k] && v !== '' && v != null && typeof v !== 'object')
        .map(([k, v]) => [h('dt', {}, LIB_L[k]), h('dd', {}, String(v))])),
      x.sess ? h('button', { class: 'btn', onclick: () => ficheSession(x.sess) }, 'Ouvrir la session (et y laisser une remarque)') : null);
    $('voile').hidden = false;
  }

  // ---------- Rapports des intervenants ----------
  async function vRapports(c) {
    if (!E.rapports) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); E.rapports = await api('rapports?select=*&order=created_at.desc&limit=200'); return aller('rapports'); }
    const L = E.rapports;
    ajout(c, h('div', { class: 'bloc' }, h('h2', {}, 'Rapports des intervenants'),
      h('p', { class: 's' }, L.length + ' rapport(s) reçu(s), du plus récent au plus ancien.'),
      L.length ? h('div', { class: 'liste' }, L.map(r => h('div', { class: 'ligne', onclick: () => ficheRapport(r) },
        h('div', { class: 'corps' }, h('div', { class: 't' }, r.formation || r.session), h('div', { class: 's' }, [r.client, r.formateur, 'reçu le ' + dateFr(r.created_at, true)].filter(Boolean).join(' · ')))))) :
        h('p', { class: 'vide' }, 'Aucun rapport pour le moment.')));
  }
  function ficheRapport(r) {
    const c = vider($('p-corps'));
    const ch = [['Session', r.session], ['Client', r.client], ['Intervenant', r.formateur], ['Dates', [r.date_debut, r.date_fin].filter(Boolean).join(' → ') || r.dates_prevues],
      ['Objectifs', r.objectifs], ['Atteinte des objectifs', r.atteinte], ['Ateliers', r.ateliers], ['Approche', r.approche], ['Outils', r.outils],
      ['QCM', [r.qcm, r.qcm_detail].filter(Boolean).join(' · ')], ['Commentaires', r.commentaires], ['Recommandations', r.recommandations]];
    ajout(c, h('h2', {}, r.formation || 'Rapport'), h('p', { class: 's' }, 'Reçu le ' + dateFr(r.created_at, true)),
      h('dl', { class: 'champs' }, ch.filter(x => x[1]).map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])));
    $('voile').hidden = false;
  }

  // ---------- Mot de passe ----------
  function fenetreMdp() {
    const c = vider($('p-corps'));
    const m1 = h('input', { type: 'password', autocomplete: 'new-password', minlength: '10' }), m2 = h('input', { type: 'password', autocomplete: 'new-password' });
    const msg = h('p', { class: 'msg' });
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      if (m1.value.length < 10) return msg.textContent = 'Au moins 10 caractères.';
      if (m1.value !== m2.value) return msg.textContent = 'Les deux mots de passe sont différents.';
      b.disabled = true;
      try {
        const t = await valide();
        const r = await fetch(C.url + '/auth/v1/user', { method: 'PUT', headers: enTetes(t), body: JSON.stringify({ password: m1.value }) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.msg || j.message || 'refusé'); }
        $('voile').hidden = true; toast('Mot de passe changé.');
      } catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, 'Enregistrer');
    ajout(c, h('h2', {}, 'Changer mon mot de passe'), h('label', {}, 'Nouveau mot de passe (10 caractères minimum)', m1), h('label', {}, 'Confirmer', m2), b, msg);
    $('voile').hidden = false;
  }

  // ---------- Événements ----------
  $('f-connexion').addEventListener('submit', async e => {
    e.preventDefault();
    const b = $('c-btn'); b.disabled = true; $('c-msg').textContent = '';
    try { garder(await jeton('password', { email: $('c-email').value.trim(), password: $('c-mdp').value })); await demarrer(); }
    catch (err) { $('c-msg').textContent = /invalid/i.test(err.message) ? 'Adresse ou mot de passe incorrect.' : err.message; }
    b.disabled = false;
  });
  $('b-deco').addEventListener('click', async () => {
    try { const t = await valide(); await fetch(C.url + '/auth/v1/logout', { method: 'POST', headers: enTetes(t) }); } catch (e) {}
    garder(null); location.hash = ''; afficherConnexion('Vous êtes déconnecté(e).');
  });
  $('b-mdp').addEventListener('click', fenetreMdp);
  $('p-fermer').addEventListener('click', () => $('voile').hidden = true);
  $('voile').addEventListener('click', e => { if (e.target === $('voile')) $('voile').hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('voile').hidden = true; });
  // Rafraîchissement discret toutes les 5 minutes si la page reste ouverte
  setInterval(async () => { if (E.profil && document.visibilityState === 'visible' && $('voile').hidden) { try { await charger(); E.rep = null; E.logi = null; E.rapports = null; aller(E.vue); } catch (e) {} } }, 300000);
  demarrer();
})();
