/* Portail équipe EVIDENCIA · version 3 (20/12/2026)
   Même langage que l'application : barre latérale bleu nuit, code couleur par portefeuille et par collaborateur, logos clients,
   alertes, notifications, suivi des documents et des envois, tâches de toute l'équipe.
   Lecture : copies des données de l'appli (tables p_*), filtrées par la base selon le profil de la personne.
   Écriture : uniquement des « retours » sur SES tâches et des remarques de session, intégrés dans l'appli par la synchronisation.
   Aucune donnée n'est injectée en HTML (textContent seulement). */
(function () {
  'use strict';
  const C = window.PORTAIL;
  const CLE_AUTH = 'evp-auth';
  const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const JOURS_L = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MOIS_L = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  // Menu : [clé, libellé, icône, module requis]
  // v83 : les produits du CRM, pour la direction et pour qui a le CRM complet (E.crmTout, décidé par la base)
  const PRODS = { am: ['Assessment MBA Corporate', 'assess', ['asmpas', 'asmrap']], mg: ['MBA Management', 'promotions', ['accmg', 'mgplan', 'mgint', 'mgpart', 'mgcas', 'mgpfe', 'mgel', 'mgavis', 'mgmsg', 'mgacc']], cert: ['Certificats', 'attestations', ['acccert', 'crm_cert', 'cat_cert', 'prod_cert']], el: ['E-learning', 'sessions', ['accel', 'crm_el', 'cat_el', 'prod_el']], as: ['Assessments', 'evaluations', ['accas', 'crm_as', 'cat_as', 'prod_as']] };
  const VOL_AM = PRODS.am[2], VOL_PR = ['crm_mba', 'crm_fc', ...Object.values(PRODS).flatMap(x => x[2]).filter(v => !VOL_AM.includes(v))], prodDe = v => Object.keys(PRODS).find(k => PRODS[k][2].includes(v));
  const MENU = [
    ['accueil', 'Accueil', '🏠', '*'], ['choix', 'Choix du volet', '🏠', '*'], ['journee', 'Ma journée', '🏠', 'journee'], ['monplanning', 'Mon planning', '📅', 'planning'], ['taches', 'Mes tâches', '✅', 'taches'], ['messages', 'Messagerie', '💬', '*'],
    ['sessions', 'Sessions', '📚', 'sessions'], ['prospection', 'Prospection MBA Corporate', '📈', 'prospection'], ['planning', 'Planning', '🗓️', 'planning'], ['documents', 'Suivi des documents', '📨', 'documents'], ['equipe', 'Tâches de l\'équipe', '👥', 'equipe'], ['monrapport', 'Mon rapport', '📊', '*'],
    ['logistique', 'Logistique', '✈️', 'logistique'], ['traiteur', 'Traiteur', '🍽️', 'logistique'], ['hebergement', 'Hébergement', '🏨', 'logistique'], ['rapports', 'Rapport post-formation', '📝', 'rapports'], ['evaluations', 'Évaluations à chaud', '⭐', 'evaluations'], ['dossiers', 'Dossiers post-formation', '🗂️', 'dossiers'], ['envois', 'Envois de la semaine', '📤', 'envois'], ['attestations', 'Attestations', '🎓', 'attestations'], ['repertoire', 'Répertoire', '📇', 'repertoire'],
    ...['crmacc', 'crm', 'crmj', 'crmrap', 'crmcel', 'crmdoc', 'crmcamp', 'crmoff', ...VOL_PR].map(v => [v, 'CRM', '👥', 'crm']), ['asmpas', 'Assessment Corporate', '🎯', 'crm'], ['asmrap', 'Rapport Assessment', '🎯', 'crm'], ...['facfac', 'facav', 'facdev', 'facbc', 'faccli', 'facfour', 'facrap'].map(v => [v, 'Facturation EVIDENCIA', '🧾', '*'])]; // v68 : la facturation s'ouvre quand la base répond oui (E.fac) ; CRM : module 'crm', donné personne par personne
  // Code couleur de l'application (option B) : collaborateurs et portefeuilles
  const EQUIPE = {
    sabrina: ['Sabrina', '#38B6FF', 'Chargée de compte'], rahim: ['Rahim', '#072F61', 'Chargé de compte'],
    ouarda: ['Ouarda', '#7281A4', 'Organisation et logistique'], loudmila: ['Loudmila', '#A7B4CC', 'Rapports et qualité'],
    mohamed: ['Mohamed', '#1F4E9C', 'Conseiller MBA Corporate'], akila: ['Akila', '#0FA3A3', 'Conseillère MBA Corporate'], radia: ['Radia', '#7B61D9', 'Conseillère MBA Corporate'], imene: ['Imene', '#38B6FF', 'Digital et suivi MBA Corporate'], lynda: ['Lynda', '#C3CCDA', 'Suivi des sessions'], amine: ['Amine', '#5B8DEF', ''], direction: ['Hafida', '#1F5FA8', 'Direction'], fethi: ['Fethi', '#0B2A55', 'Direction'], essai: ['Compte d\'essai', '#94A3BF', 'Essai']
  };
  // Outil interne : l'équipe s'affiche par son prénom. Les initiales (pastilles sans photo) restent sur deux lettres.
  const INITIALES = { sabrina: 'SA', rahim: 'RB', ouarda: 'OR', loudmila: 'LD', mohamed: 'MM', akila: 'AB', radia: 'RB', imene: 'IE', lynda: 'LB', amine: 'AB', direction: 'HK', fethi: 'FF' };
  const PF_COUL = { Sabrina: '#38B6FF', Rahim: '#072F61', hors: '#7281A4', mba: '#1F4E9C' };
  const coulSession = s => s.esp === 'mba' ? PF_COUL.mba : PF_COUL[s.pf] || PF_COUL.hors;
  // Logos clients : mêmes clés et alias que l'application
  const ALIAS = [['djezzy', 'djezzy'], ['hamoud', 'hamoud'], ['mosta', 'mosta'], ['oravio', 'mosta'], ['az grand', 'az'], ['az hotel', 'az'], ['amidor', 'amidor'], ['baraka', 'baraka'], ['rail log', 'rail'], ['stellantis', 'stellantis'], ['profert', 'profert'], ['holiday', 'holiday'], ['biolux', 'biolux'], ['ccbo', 'ccbo'], ['agb', 'agb'], ['ovitale', 'ovitale'], ['housing', 'housing'], ['ayrade', 'ayrade'], ['cosider', 'cosider'], ['afia', 'afia'], ['setram', 'setram'], ['jvgas', 'jvgas'], ['seor', 'seor'], ['top glove', 'topgloves'], ['sheraton', 'sheraton'], ['renaissance', 'renaissance'], ['dekinsan', 'dekinsan'], ['amir 2000', 'amir'], ['amir2000', 'amir'], ['mht', 'mht'], ['handassa', 'mht'], ['evidencia', 'evidencia']];
  const LOGO_EXT = { afia: 'png', agb: 'png', amidor: 'webp', amir: 'png', ayrade: 'png', az: 'webp', baraka: 'webp', biolux: 'png', ccbo: 'png', cosider: 'png', dekinsan: 'png', djezzy: 'webp', evidencia: 'png', hamoud: 'svg', holiday: 'webp', housing: 'png', jvgas: 'png', mht: 'png', mosta: 'webp', ovitale: 'png', profert: 'webp', rail: 'webp', renaissance: 'png', seor: 'png', setram: 'png', sheraton: 'png', stellantis: 'webp', topgloves: 'png' };
  const $ = id => document.getElementById(id);

  // ---------- Outils d'affichage ----------
  function h(tag, attrs, ...enfants) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') Object.assign(e.style, v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    return ajout(e, enfants);
  }
  const ajout = (e, ...x) => { for (const c of x.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c))); return e; };
  const viderBrut = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const auj = () => ymd(new Date());
  const ajoutJours = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const ecart = iso => iso ? Math.round((new Date(String(iso).slice(0, 10) + 'T12:00:00') - new Date(auj() + 'T12:00:00')) / 864e5) : null;
  function dateFr(iso, long) {
    if (!iso) return '';
    const d = new Date(String(iso).length <= 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d)) return String(iso);
    const s = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + (long ? ' ' + d.getFullYear() : '');
    return String(iso).length > 10 ? s + ' à ' + String(d.getHours()).padStart(2, '0') + ' h ' + String(d.getMinutes()).padStart(2, '0') : s;
  }
  const dCourt = iso => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return isNaN(d) ? '' : d.getDate() + ' ' + MOIS[d.getMonth()]; };
  const periode = s => s.debut && s.fin && s.fin !== s.debut ? 'du ' + dateFr(s.debut) + ' au ' + dateFr(s.fin, true) : dateFr(s.debut, true);
  const ilYa = iso => { const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'à l\'instant' : m < 60 ? 'il y a ' + m + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : 'il y a ' + Math.round(m / 1440) + ' j'; };
  const jx = n => n === 0 ? 'aujourd\'hui' : n > 0 ? 'J-' + n : 'J+' + (-n);
  function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3800); }
  const initiales = n => String(n || '?').split(/[\s\-–]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  function logoCle(client) { const c = nrm(client); const a = ALIAS.find(([m]) => c.includes(m)); return a ? a[1] : null; }
  function logo(client, petit) {
    const k = logoCle(client);
    if (k && LOGO_EXT[k]) return h('span', { class: 'logo-c' }, h('img', { src: 'logos/' + k + '.' + LOGO_EXT[k], alt: '', loading: 'lazy' }));
    return petit ? null : h('span', { class: 'logo-c sans' }, initiales(client).slice(0, 3));
  }
  // v15 (22/12) : photo de profil (annuaire p_equipe.photo, lu une fois connecté), sinon initiales
  const photoDe = cle => { const x = E.annu && E.annu.get(cle); return x && /^data:image\/(jpeg|png|webp);base64,/.test(x.photo || '') ? x.photo : null; };
  const avatar = (cle, cls) => { const e = EQUIPE[cle] || [cle, '#7281A4'], ph = photoDe(cle);
    return h('span', { class: 'avatar' + (ph ? ' photo' : '') + (cls ? ' ' + cls : ''), 'data-cle': cle, style: { background: e[1], color: ['#A7B4CC', '#C3CCDA', '#94A3BF'].includes(e[1]) ? '#072F61' : '#fff', boxShadow: '0 0 0 2px ' + e[1] }, title: e[0] }, ph ? h('img', { src: ph, alt: '' }) : INITIALES[cle] || initiales(e[0])); };
  const rafraichirPhotos = () => { [document, window.CRM && CRM._.rac].forEach(z => z && z.querySelectorAll('.vph-i[data-moi]').forEach(a => { const ph = photoDe(a.dataset.moi); if (ph && !a.querySelector('img')) a.replaceChildren(h('img', { src: ph, alt: nomDe(a.dataset.moi) })); })); document.querySelectorAll('.avatar[data-cle]').forEach(a => { const ph = photoDe(a.dataset.cle); if (ph && !a.querySelector('img')) { a.textContent = ''; a.classList.add('photo'); a.append(h('img', { src: ph, alt: '' })); } }); };
  const nomDe = cle => cle === 'direction' ? 'Hafida' : cle === 'fethi' ? 'Fethi' : (EQUIPE[cle] ? EQUIPE[cle][0].split(' ')[0] : cle);

  // ---------- Thème clair / sombre ----------
  const theme = t => { document.documentElement.classList.toggle('sombre', t === 'sombre'); localStorage.setItem('evp-theme', t); };
  theme(localStorage.getItem('evp-theme') || 'clair');

  // ---------- Connexion et accès à la base ----------
  let auth = null;
  // v42 : page réservée à une personne (?moi=direction). Sa connexion est gardée à part ; à défaut, on essaie la connexion ordinaire, utilisée seulement si c'est bien la sienne.
  const MOI = (/[?&]moi=([a-z]{2,20})(?:&|$)/.exec(location.search) || [])[1] || '', CLE_MOI = MOI ? CLE_AUTH + '-' + MOI : CLE_AUTH;
  let cleAuth = CLE_MOI;
  const lireAuth = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  auth = lireAuth(CLE_MOI); if (!auth && MOI) { auth = lireAuth(CLE_AUTH); if (auth) cleAuth = CLE_AUTH; }
  const garder = a => { auth = a; if (a) localStorage.setItem(cleAuth, JSON.stringify(a)); else localStorage.removeItem(cleAuth); };
  const autreAcces = p => { // la connexion trouvée est celle d'une autre personne : on n'y touche pas, et on demande la bonne
    const saisie = cleAuth === CLE_MOI, jet = auth && auth.access_token, qui = nomComplet(p.cle);
    if (saisie) { garder(null); if (jet) fetch(C.url + '/auth/v1/logout?scope=local', { method: 'POST', headers: enTetes(jet) }).catch(() => {}); }
    auth = null; cleAuth = CLE_MOI; E.profil = null;
    afficherConnexion(saisie ? 'Vous avez saisi l\'accès de ' + qui + '. Cette page est réservée à ' + nomComplet(MOI) + ' : entrez son adresse.' : '');
    $('c-moi').textContent = saisie ? '' : 'Ce navigateur est ouvert sur l\'accès de ' + qui + '. Connectez-vous une fois avec le vôtre : il restera séparé.';
  };
  const enTetes = jeton => ({ apikey: C.cle, Authorization: 'Bearer ' + (jeton || C.cle), 'Content-Type': 'application/json' });
  async function jeton(grant, corps) {
    const r = await fetch(C.url + '/auth/v1/token?grant_type=' + grant, { method: 'POST', headers: enTetes(), body: JSON.stringify(corps) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error_description || j.msg || j.message || 'Connexion refusée'), { statut: r.status });
    return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600) };
  }
  // v62 (25/12) : une coupure de réseau (Mac qui se réveille, Wi-Fi coupé) n'efface plus la connexion ; un seul renouvellement à la fois, partagé entre les onglets.
  // Seul un vrai refus du serveur ferme la session, et l'écran de connexion s'affiche alors tout de suite.
  const HORS_LIGNE = 'pas de connexion Internet pour le moment. Rien n\'est perdu : réessayez dans quelques secondes.';
  const aQui = x => { try { return JSON.parse(atob(x.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || ''; } catch (e) { return ''; } };
  const bonne = x => !!x && x.expires_at - 60 >= Date.now() / 1000;
  const autreOnglet = () => { const x = lireAuth(cleAuth); return x && x.refresh_token && auth && x.refresh_token !== auth.refresh_token && aQui(x) === aQui(auth) ? x : null; };
  let renouvele = null;
  async function renouveler() {
    const x = autreOnglet(); if (x) { auth = x; if (bonne(x)) return; }
    try { garder(await jeton('refresh_token', { refresh_token: auth.refresh_token })); }
    catch (e) {
      if (!(e.statut >= 400 && e.statut < 500) || e.statut === 408 || e.statut === 429) throw new Error(HORS_LIGNE);
      const y = autreOnglet(); if (bonne(y)) { auth = y; return; }
      garder(null); fermerPanneau(); afficherConnexion('Votre session a expiré, reconnectez-vous.'); throw new Error('session expirée');
    }
  }
  async function valide(force) {
    if (!auth) { if (E.profil && $('ecran-connexion').hidden) afficherConnexion('Votre session a expiré, reconnectez-vous.'); throw new Error('non connecté'); }
    if (force === true || !bonne(auth)) await (renouvele = renouvele || renouveler().finally(() => { renouvele = null; }));
    return auth.access_token;
  }
  async function api(chemin, opts) {
    const lancer = t => fetch(C.url + '/rest/v1/' + chemin, Object.assign({ headers: Object.assign(enTetes(t), (opts && opts.headers) || {}) }, opts && { method: opts.method, body: opts.body })).catch(() => { throw new Error(HORS_LIGNE); });
    let r = await lancer(await valide()); if (r.status === 401 && auth) r = await lancer(await valide(true)); // v62 : jeton périmé, on le renouvelle une fois avant de redemander le mot de passe
    if (r.status === 401) { garder(null); afficherConnexion('Votre session a expiré, reconnectez-vous.'); throw new Error('401'); }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || ('Erreur ' + r.status)); }
    if (r.status === 204) return null;
    if (r.status === 201) { const x = await r.text().catch(() => ''); try { return x ? JSON.parse(x) : null; } catch (e) { return null; } } // v21 : 201 + return=representation renvoie la ligne créée
    return r.json();
  }

  // v62 : l'écran ne se redessine jamais sous la souris (le clic en cours serait perdu) ni sous une liste ouverte
  let appui = false, geste = 0; const attenteAppui = [];
  addEventListener('pointerdown', () => { appui = true; geste = Date.now(); }, true);
  for (const k of ['pointerup', 'pointercancel', 'blur', 'dragend']) addEventListener(k, e => { if (k === 'blur' && e.target !== window) return; if (!appui) return; appui = false; geste = Date.now(); setTimeout(() => { if (!appui) for (const f of attenteAppui.splice(0)) f(); }, 60); }, true);
  addEventListener('keydown', () => { geste = Date.now(); }, true);
  const libre = () => appui ? new Promise(ok => { attenteAppui.push(ok); setTimeout(ok, 4000); }) : Promise.resolve();
  const enListe = () => { let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return !!a && (a.tagName === 'SELECT' || a.type === 'date') && Date.now() - geste < 15000; };
  const CONTENU = ['brut', 'taches', 'retours', 'rf', 'rapfin', 'rapports', 'evals', 'attest', 'mba', 'nouv', 'ouv'];
  const empreinte = () => JSON.stringify(CONTENU.map(k => E[k]));

  // ---------- État ----------
  const E = { profil: null, tout: [], sessions: [], lus: new Map(), msgs: [], fil: {}, taches: [], retours: [], rep: null, logi: null, rapports: null, evals: null, sync: null, vue: null,
    filtres: { q: '', per: 'avenir', pf: null }, docs: { tab: 'sem', q: '', todo: false }, tq: { st: 'ouvertes', qui: 'tous', q: '' },
    repCat: 'intervenant', repQ: '', mois: null, pile: [] };
  const a = m => E.profil && E.profil.modules.includes(m);
  const visible = v => { const m = MENU.find(x => x[0] === v); return !!m && !(v === 'hebergement' && !['ouarda', 'direction', 'fethi'].includes(E.profil.cle)) && (m[3] === '*' || a(m[3])) && !(VOL_PR.includes(v) && !E.crmTout) && !(VOL_AM.includes(v) && !a('prospection')) && !(/^fac/.test(v) && !E.fac) && !(v === 'choix' && !deux()) && !(v === 'monrapport' && ['direction', 'fethi'].includes(E.profil.cle)) && !(v === 'documents' && SC() === 'mba') && !(v === 'prospection' && SC() === 'fc'); };
  const mesTaches = () => E.taches.filter(t => t.pour === E.profil.cle);
  const cleVu = () => 'evp-vu-' + E.profil.cle;
  // Périmètre du poste (sessions où l'on agit) ; le planning, lui, montre l'agenda complet
  // v14 (22/12) : double volet (Mohamed) : module « esp:fc » ou « esp:mba » = second espace, bouton de bascule
  const autreEsp = () => E.profil && (E.profil.scope === 'mba' ? 'fc' : E.profil.scope === 'fc' ? 'mba' : null);
  const double = () => !!autreEsp() && E.profil.modules.includes('esp:' + autreEsp());
  const SC = () => (deux() && E.volet) || E.profil.scope;
  const ecoleBZ = s => /bab ?ez+ouar|rezig kadda/i.test((s.data && s.data.lieu) || ''); // école EVIDENCIA de Bab Ezzouar
  const dansPerim = s => (SC() === 'tout' || s.esp === SC()) && (E.total || !E.profil.pf || s.pf === E.profil.pf) && (E.profil.scope === 'tout' || s.esp === E.profil.scope || s.esp === 'mba' || E.arch || ecoleBZ(s)); // v41 : second volet sans limite (la base l'autorise)
  const dansEcole = s => SC() === 'tout' || s.esp === SC(); // v10 : programme commun de l'école
  const sessionDe = id => E.tout.find(x => x.id === id) || E.sessions.find(x => x.id === id) || (E.brut || []).find(x => x.id === id);
  const coupure = () => E.lus.get('tout') || localStorage.getItem(cleVu()) || new Date(Date.now() - 7 * 864e5).toISOString();
  const nomComplet = cle => cle === 'tous' ? 'toute l\'équipe' : EQUIPE[cle] ? EQUIPE[cle][0] : cle;

  // v55 : réponses reçues avant le 16/12 par l'ancien circuit (table p_complements, lecture seule, mêmes droits que les rubriques)
  const complements = g => api('p_complements?select=data&genre=eq.' + g).then(L => L.flatMap(x => x.data.lignes || [])).catch(() => []);
  const parDate = (r, x) => [...r, ...x].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  async function charger() {
    const [p] = await api('p_profils?select=cle,nom,email,pf,scope,modules');
    if (!p) { garder(null); afficherConnexion("Votre compte n'est pas encore activé. Contactez la direction."); return false; }
    if (MOI && p.cle !== MOI) { autreAcces(p); return false; }
    E.profil = p; { const vp = await api('p_portail?select=version').then(r => r[0] ? r[0].version : 0).catch(() => 0); E.total = vp >= 24; E.direct = vp >= 26; E.arch = vp >= 41; E.lt = vp >= 44; } E.volet = deux() ? (localStorage.getItem('ev-volet-' + p.cle) || (p.scope === 'tout' ? 'fc' : p.scope)) : null;
    if (!E.filtres.pf) E.filtres.pf = 'tous'; if (!E.filtres.pfj) E.filtres.pfj = p.pf ? 'moi' : 'tous';
    const att = [];
    att.push(api('p_sync?select=dernier,details').then(r => E.sync = r[0] || null));
    if (a('sessions') || a('journee') || a('planning')) att.push(api('p_sessions?select=id,esp,pf,debut,fin,data&order=debut.asc').then(r => { E.brut = r; E.tout = r.filter(dansEcole); E.sessions = E.tout; }));
    att.push(chargerEchanges());
    if (a('taches') || a('journee') || a('equipe')) att.push(api('p_taches?select=id,pour,data').then(r => E.taches = r));
    att.push(api('p_retours?select=id,type,cible,texte,cree,traite,resultat&order=id.desc&limit=300').then(r => E.retours = r));
    if (a('rapports')) att.push(api('p_rapfinal?select=*&order=maj.desc&limit=500').then(r => E.rf = r).catch(() => E.rf = E.rf || []));
    if (a('rapports')) att.push(rxCharger().catch(() => {}));
    if (a('rapports')) att.push(Promise.all([api('rapports?select=*&order=created_at.desc&limit=200'), complements('rapport')]).then(([r, x]) => E.rapports = parDate(r, x)).catch(() => E.rapports = E.rapports || []));
    if (a('evaluations')) att.push(Promise.all([api('evaluations?select=*&order=created_at.desc&limit=2000'), complements('evaluation')]).then(([r, x]) => E.evals = parDate(r, x)).catch(() => E.evals = E.evals || []));
    if (a('attestations')) att.push(api('p_attestations?select=id,sid,data').then(r => E.attest = r).catch(() => E.attest = E.attest || []));
    if (a('prospection')) att.push(api('p_mba?select=data,maj').then(r => { E.mba = r[0] || null; }).catch(() => {}));
    att.push(api('p_nouvelles?select=id,sess,par,cree&order=id.desc&limit=300').then(r => E.nouv = r).catch(() => E.nouv = E.nouv || []));
    if (a('envois')) att.push(api('ouvertures?select=session,page,created_at&order=id.desc&limit=3000').then(r => E.ouv = r).catch(() => E.ouv = E.ouv || []));
    // (une rubrique secondaire indisponible ne bloque jamais la connexion)
    await Promise.all(att); annoncerNouvelles();
    return true;
  }

  // v52 : messages que j'ai supprimés pour moi seul
  async function chargerMasq() { E.masq = E.masq || new Set(); try { for (const x of await api('p_msg_masque?select=msg&order=msg.desc&limit=2000') || []) E.masq.add(x.msg); } catch (e) {} }
  // v52 : messages modifiés ou supprimés par leur auteur, et fichiers arrivés après leur message. Renvoie true si l'affichage doit changer.
  async function relireMsgs() {
    let ch = false; const n0 = E.masq ? E.masq.size : 0; await chargerMasq();
    if (E.masq.size !== n0) { const n = E.msgs.length; E.msgs = E.msgs.filter(x => !E.masq.has(x.id)); ch = E.msgs.length !== n; }
    // supprimés pour tous : la base ne les montre plus, ils disparaissent aussi des écrans ouverts
    const avant = new Set(E.msgs.map(x => x.id)), vus = await api('p_messages?select=id&order=id.desc&limit=600');
    if (vus && vus.length) { const S = new Set(vus.map(x => x.id)), min = vus.length < 600 ? 0 : Math.min(...S), n = E.msgs.length; E.msgs = E.msgs.filter(x => !avant.has(x.id) || x.id < min || S.has(x.id)); if (E.msgs.length !== n) ch = true; }
    for (const x of await api('p_messages?select=id,texte,modifie,supprime&or=(modifie.not.is.null,supprime.not.is.null)&order=id.desc&limit=500') || []) {
      const m = E.msgs.find(y => y.id === x.id); if (m && (m.texte !== x.texte || m.modifie !== x.modifie || m.supprime !== x.supprime)) { Object.assign(m, x); if (x.supprime && E.pj) E.pj.delete(m.id); ch = true; } }
    if (!E.pj) await chargerPj();
    else { let mx = 0; for (const L of E.pj.values()) for (const p of L) mx = Math.max(mx, +p.id); mx = Math.max(mx, E.pjMax || 0);
      for (const p of await api('p_pj?select=id,msg,nom,type,taille&order=id.asc&limit=200&id=gt.' + mx) || []) { E.pjMax = Math.max(E.pjMax || 0, +p.id); const L = E.pj.get(p.msg) || []; if (!L.some(y => y.id === p.id)) { L.push(p); E.pj.set(p.msg, L); ch = true; } } }
    return ch;
  }
  async function chargerEchanges() {
    const [l, m] = await Promise.all([api('p_lus?select=nid,lu').catch(() => null), api('p_messages?select=id,de,a,sess,tache,texte,cree,tags,conv,repond,modifie,supprime&order=id.desc&limit=500').catch(() => null), chargerGroupes(), chargerMasq()]);
    if (l) E.lus = new Map(l.map(x => [x.nid, x.lu]));
    if (m) E.msgs = m.filter(x => !E.masq.has(x.id));
    await chargerGifs(); await chargerReac(); await chargerVu(); await chargerPj(); await chargerFichiers();
    if (!E.annu) api('p_equipe?select=cle,nom,fonction,tel,photo').then(a => { E.annu = new Map(a.map(x => [x.cle, x])); rafraichirPhotos(); evBarre(); }).catch(() => {});
  }
  async function marquerLu(nids) {
    const L = nids.filter(n => !E.lus.has(n)); if (!L.length) return;
    await api('p_lus', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(L.map(nid => ({ nid }))) });
    const t = new Date().toISOString(); for (const n of L) E.lus.set(n, t);
  }
  async function toutLu() {
    const t = new Date().toISOString();
    await api('p_lus?nid=eq.tout', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    await api('p_lus', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([{ nid: 'tout', lu: t }]) });
    E.lus.set('tout', t); localStorage.setItem(cleVu(), t);
  }

  // ---------- Règles des documents (mêmes étapes que l'écran « Suivi des documents » de l'application) ----------
  // États : ok (fait), part (en cours), todo (à faire maintenant), wait (prévu plus tard), na (non concerné)
  const DOCS = [['j7', 'E-mail J-7', 'support, feuille de présence, QR'], ['j2', 'Rappel J-2', 'mêmes documents'], ['fp', 'Feuille de présence', 'archive signée'], ['pl', 'Présence en ligne', 'QR et code du jour'], ['ev', 'Évaluations à chaud', 'QR remis aux apprenants'],
    ['rp', 'Rapport de l\'intervenant', 'lien envoyé le dernier jour'], ['sp', 'Support de l\'intervenant', 'version finale'], ['at', 'Attestations', 'remises au partenaire']];
  const ICO = { ok: '✓', part: '…', todo: '!', wait: '○', na: '—' };
  // v46 (23/12/2026) : rouge seulement si le délai est dépassé ET que rien n'est coché ; chacun n'est alerté que pour sa mission.
  // Avant la session : 2 jours avant le début. À récupérer : 3 jours après la fin. À transmettre (rapport, attestations, facture) : 7 jours après la fin.
  const DELAI = { avant: 2, recup: 3, transmis: 7 };
  const echEtape = (s, k) => ['bc', 'form', 'liste', 'docs', 'logist'].includes(k) ? ajoutJours(s.debut, -DELAI.avant) : ajoutJours(s.fin || s.debut, k === 'pres' ? DELAI.recup : DELAI.transmis);
  const echDoc = (s, k, ph) => ['j7', 'j2', 'ev'].includes(k) || (k === 'fp' && ph !== 'apres') ? ajoutJours(s.debut, -DELAI.avant) : ajoutJours(s.fin || s.debut, k === 'at' ? DELAI.transmis : DELAI.recup);
  const DOCS_CPT = ['j7', 'j2', 'fp', 'ev'], ET_CPT = ['bc', 'form', 'liste', 'docs', 'pres', 'factenv'];
  const MIS_DOCS = { sabrina: DOCS_CPT, rahim: DOCS_CPT, loudmila: ['rp', 'ev'], ouarda: ['at'], akila: [], radia: [], imene: [] }, MIS_ET = { sabrina: ET_CPT, rahim: ET_CPT, loudmila: ['pres', 'rapport'], ouarda: ['attest', 'factenv'], akila: [], radia: [], imene: [] };
  const maMissionDoc = k => { const m = MIS_DOCS[E.profil.cle]; return m ? m.includes(k) : k !== 'at'; };
  const maMissionEt = k => { const m = MIS_ET[E.profil.cle]; return m ? m.includes(k) : k !== 'attest'; };
  const suiviPar = (s, k) => 'Suivi par ' + (s.esp === 'mba' ? 'Mohamed' : ['rapport'].includes(k) ? 'Loudmila' : ['at', 'attest', 'rp', 'sp', 'logist'].includes(k) || (k === 'ev' || k === 'pres') && !s.pf ? 'Ouarda' : s.pf || 'Ouarda');
  // « Documents envoyés » : coché par l'équipe, ou réellement parti de l'application
  const docsPartis = s => { const v = valEtape(s, 'docs').v, x = s.data; return faitEtape('docs', v) ? 'coche' : v !== 'N/A' && (x.j7env || (x.fpenv && x.qrenv)) ? 'auto' : ''; };
  const etapeOk = (s, k) => faitEtape(k, valEtape(s, k).v) || (k === 'docs' && !!docsPartis(s));
  // Tâches créées avec la session (« Prendre en charge », « Logistique ») : elles suivent la session, sans la clôturer
  const tacheLiee = t => { const m = /^(Prendre en charge|Logistique) : /.exec(t.data.titre || ''); return m && t.data.sess ? (m[1] === 'Logistique' ? 'logist' : 'docs') : ''; };
  const tacheAuto = t => { const k = tacheLiee(t); if (!k || (t.data.st && t.data.st !== 'cours')) return false; const s = sessionDe(t.data.sess); return !!s && etapeOk(s, k); };
  const echTache = t => { const s = tacheLiee(t) && sessionDe(t.data.sess); if (!s) return t.data.ech || ''; if (exclue(s)) return ''; const e = echEtape(s, 'docs'); return (t.data.ech || '') > e ? t.data.ech : e; };
  const exclue = s => ['Annulée', 'Reportée'].includes(s.data.statut) || /^(DEMO|TEST)/i.test(s.id) || /\bTEST\b/.test(s.data.titre || '') || !s.debut;
  function docs(s) {
    const x = s.data, d = ecart(s.debut), e = ecart(s.fin || s.debut), mba = s.esp === 'mba';
    const ph = d > 0 ? 'avant' : e >= 0 ? 'pendant' : 'apres';
    const R = {}, put = (k, st, txt) => R[k] = { st, txt };
    const j2le = x.j2env || (x.envx && x.envx.j2 && String(x.envx.j2.le).slice(0, 10)) || '';
    if (mba) put('j2', 'na', 'Non concerné (MBA)');
    else if (j2le) put('j2', 'ok', 'Rappel envoyé le ' + dCourt(j2le));
    else if (ph !== 'avant') put('j2', 'na', 'Pas de rappel J-2 envoyé');
    else if (x.j7env && Math.round((new Date(s.debut) - new Date(x.j7env)) / 864e5) < 3) put('j2', 'na', 'Pas de rappel : l\'e-mail J-7 est parti moins de 3 jours avant');
    else if (d <= 1 && x.envx) put('j2', 'todo', 'Rappel J-2 à envoyer');
    else put('j2', 'wait', 'Envoi automatique, 48 h avant la session');
    if (ph === 'avant') put('pl', 'wait', 'S\'ouvre chaque jour de la session (QR et code du jour)');
    else if (ph === 'pendant') put('pl', 'part', 'Ouverte pendant la session · signatures dans « Résultats de la session »');
    else put('pl', 'na', 'Voir « Résultats de la session »');
    if (mba || x.form === 'N/A') put('sp', 'na', 'Non concerné');
    else if (x.suprecu) put('sp', 'ok', 'Support reçu le ' + dCourt(x.suprecu));
    else if (ph !== 'apres') put('sp', 'wait', 'Demandé à l\'intervenant à la fin de la session');
    else if (x.spenv) put('sp', 'part', 'Rappel envoyé le ' + dCourt(x.spenv) + ' · support attendu');
    else put('sp', e < -2 ? 'todo' : 'part', 'Support attendu (48 h après la fin)');
    if (mba) put('j7', 'na', 'Non concerné (MBA)');
    else if (x.j7env) put('j7', 'ok', 'Envoyé à l\'intervenant le ' + dCourt(x.j7env));
    else if (x.fpenv || x.qrenv) put('j7', 'ok', 'Documents envoyés séparément');
    else if (ph !== 'avant') put('j7', 'na', 'Pas d\'e-mail J-7 pour cette session');
    else if (!x.formateur) put('j7', 'todo', 'Intervenant à renseigner pour que l\'e-mail parte');
    else if (d <= 7) put('j7', 'todo', 'À envoyer : la session est dans ' + d + ' jour' + (d > 1 ? 's' : ''));
    else put('j7', 'wait', 'Envoi automatique prévu le ' + dCourt(ajoutJours(s.debut, -7)));
    if (x.fprecu) put('fp', 'ok', 'Feuille signée récupérée le ' + dCourt(x.fprecu));
    else if (x.fpenv) put('fp', ph === 'apres' ? 'todo' : 'part', 'Envoyée le ' + dCourt(x.fpenv) + (ph === 'apres' ? ' · feuille signée à récupérer' : ' · à faire signer pendant la session'));
    else if (ph === 'avant' && d > 7) put('fp', 'wait', 'Partira avec l\'e-mail J-7');
    else if (mba) put('fp', ph === 'apres' ? 'todo' : 'wait', ph === 'apres' ? 'Feuille signée à récupérer' : 'À faire signer pendant la session');
    else put('fp', 'todo', ph === 'apres' ? 'Feuille signée à récupérer' : 'Feuille à transmettre à l\'intervenant');
    if (mba || x.pres === 'N/A') put('ev', 'na', 'Non concerné');
    else if (x.qrenv) put('ev', 'ok', 'QR envoyé le ' + dCourt(x.qrenv) + (ph === 'avant' ? ' · à faire remplir le dernier jour' : ''));
    else if (ph === 'avant') put('ev', 'wait', 'QR envoyé avec l\'e-mail J-7');
    else put('ev', 'todo', 'QR d\'évaluation pas encore envoyé');
    if (mba || x.form === 'N/A') put('rp', 'na', 'Non concerné');
    else if (x.rprecu) put('rp', 'ok', 'Rapport reçu le ' + dCourt(x.rprecu));
    else if (x.rpenv) put('rp', e < -2 ? 'todo' : 'part', 'Lien envoyé le ' + dCourt(x.rpenv) + (e < -2 ? ' · rapport pas reçu, à relancer' : ' · en attente du rapport'));
    else if (ph !== 'apres') put('rp', 'wait', 'Lien envoyé automatiquement le dernier jour');
    else put('rp', 'todo', 'Lien du rapport pas encore envoyé');
    if (mba) put('at', 'na', 'Non concerné (diplôme MBA)');
    else if (x.attest === 'N/A') put('at', 'na', 'Sans attestation');
    else if (x.attest === 'Oui') put('at', 'ok', 'Attestations remises');
    else if (ph === 'apres') put('at', 'todo', 'À préparer et remettre au partenaire');
    else put('at', 'wait', 'Préparées après la session');
    // v46 : ce qui est coché ou réellement parti est « Fait » ; dans les délais, pas de rouge ; hors de ma mission, pas d'alerte
    const parti = docsPartis(s), fait = (k, txt) => { if (R[k].st !== 'ok' && R[k].st !== 'na') put(k, 'ok', txt); };
    if (parti === 'coche' && !mba) { const auto = R.j7.st === 'wait' ? ' · ' + R.j7.txt.replace('Envoi', 'l\'envoi').replace(' prévu', ' reste prévu') : ''; fait('j7', 'Documents envoyés (coché par l\'équipe)' + auto); if (R.j2.st === 'todo') fait('j2', 'Documents déjà envoyés'); fait('ev', 'QR transmis avec les documents'); if (ph !== 'apres') fait('fp', 'Transmise avec les documents'); }
    if (valEtape(s, 'pres').v === 'Oui') { if (ph === 'apres') fait('fp', 'Présence et évaluations récupérées (coché par l\'équipe)'); fait('ev', 'Présence et évaluations récupérées (coché par l\'équipe)'); }
    if (valEtape(s, 'rapport').v === 'Oui') fait('rp', 'Rapport transmis au client');
    for (const [k] of DOCS) { const v = R[k]; if (v.st !== 'todo') continue; v.afaire = maMissionDoc(k); const ech = echDoc(s, k, ph);
      if (auj() <= ech) { v.st = 'part'; v.lib = 'À faire'; v.txt += ' · dans les délais, jusqu\'au ' + dCourt(ech); }
      else if (!v.afaire) { v.st = 'wait'; v.lib = suiviPar(s, k); }
      else v.lib = 'En retard'; }
    const vals = Object.values(R), utiles = vals.filter(v => v.st !== 'na');
    const p1 = DOCS.find(([k]) => R[k].st === 'todo') || DOCS.find(([k]) => R[k].afaire);
    return { R, ph, d, e, faits: utiles.filter(v => v.st === 'ok').length, total: utiles.length, todo: vals.filter(v => v.st === 'todo').length, reste: vals.filter(v => v.afaire).length, parti,
      action: p1 ? p1[1] + ' : ' + R[p1[0]].txt.split(' · ')[0] : '' };
  }
  const cacheDocs = new Map();
  const D = s => { if (!cacheDocs.has(s.id)) cacheDocs.set(s.id, docs(s)); return cacheDocs.get(s.id); };

  // ---------- Périmètre, conflits, alertes, notifications ----------
  const monPf = () => E.profil.pf || '';
  function filtrerPf(liste, pf) {
    if (pf === 'tous' || !pf) return liste;
    if (pf === 'moi') return monPf() ? liste.filter(s => s.pf === monPf()) : liste;
    if (pf === 'hors') return liste.filter(s => !s.pf && s.esp === 'fc');
    if (pf === 'mba') return liste.filter(s => s.esp === 'mba');
    return liste.filter(s => s.pf === pf);
  }
  const enCours = s => s.debut <= auj() && (s.fin || s.debut) >= auj();
  // même signature que cfSig dans l'application de la direction (patch139) : l'alerte revient si l'intervenant ou les dates changent
  const cfTok = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w.length > 2).join(' ');
  const cfOk = (a, b) => { const g = [a, b].sort((x, y) => x.id < y.id ? -1 : 1).map(s => [s.id, cfTok(s.data.formateur), s.debut, s.fin || s.debut].join('~')).join('|');
    return [[a, b], [b, a]].some(([x, y]) => { const o = x.data.cfok && x.data.cfok[y.id]; return !!o && o.sig === g; }); };
  // v62 : si le champ « intervenant » est vide, le nom écrit dans le titre « (Intervention de …) » compte aussi
  const cfNom = (f, t) => { const x = String(f || '').trim(); if (x && !/définir|confirmer|\?/i.test(x)) return x; const m = /intervention\s+(?:de\s+|d['’]\s*)([^()|]{4,60})/i.exec(String(t || '')); return m && !/définir|confirmer|\?/i.test(m[1]) ? m[1].trim().replace(/^(?:(?:dr|pr|prof|mr|mme|mlle|madame|monsieur|docteur|m)(?:\s*\.\s*|\s+))+/i, '') : ''; };
  const inter = s => cfNom(s.data.formateur, s.data.titre), memeInt = (a, b) => { const A = cfTok(inter(a)).split(' ').filter(Boolean), B = cfTok(inter(b)).split(' ').filter(Boolean); if (!A.length || !B.length) return false; const [x, y] = A.length <= B.length ? [A, B] : [B, A]; return x.length >= 2 ? x.every(w => y.includes(w)) : A.join(' ') === B.join(' '); };
  const doublon = (a, b) => { const n = s => nrm(s.data.titre).replace(/[^a-z0-9]+/g, ' ').trim(); return n(a) === n(b) && a.debut === b.debut; };
  function conflits() {
    const L = E.sessions.filter(s => !exclue(s) && (s.fin || s.debut) >= auj() && inter(s)), c = new Map(); let n = 0;
    for (const x of L) for (const y of L) if (x !== y && memeInt(x, y) && x.debut <= (y.fin || y.debut) && y.debut <= (x.fin || x.debut) && !cfOk(x, y)) { c.set(x.id, y); n++; }
    c.paires = n / 2; return c; // un conflit = deux sessions : même nombre que dans l'écran Planning et chez la direction
  }
  function alertes() {
    const A = [], aj = auj(), pf = monPf() ? 'moi' : 'tous';
    // 1. Documents de formation : une alerte par session (pas une par document), sessions de mon périmètre
    //    qui commencent dans les 7 jours, en cours, ou finies depuis moins de 21 jours
    for (const s of filtrerPf(E.sessions, pf)) {
      if (exclue(s) || s.debut > ajoutJours(aj, 7) || (s.fin || s.debut) < ajoutJours(aj, -21)) continue;
      const x = D(s), todoK = DOCS.filter(([k]) => x.R[k].st === 'todo');
      if (!todoK.length) continue;
      const libs = todoK.map(([, l]) => l.replace(' de l\'intervenant', ' intervenant').replace(' à chaud', ''));
      const avant = x.ph === 'avant', rouge = true; // v46 : il ne reste ici que les délais dépassés
      A.push({ niv: rouge ? 'rouge' : 'orange', pic: '!', titre: (s.data.client || '') + ' · ' + (libs.length > 1 ? libs.length + ' documents à compléter' : libs[0].toLowerCase().replace(/^./, c => c.toUpperCase())),
        sous: (libs.length > 1 ? libs.join(', ') + ' · ' : x.R[todoK[0][0]].txt + ' · ') + (s.data.titre || s.id),
        quand: x.ph === 'apres' ? 'finie il y a ' + (-x.e) + ' j' : x.ph === 'pendant' ? 'en cours' : jx(x.d), ordre: avant ? x.d : x.ph === 'pendant' ? 0 : 10 - x.e, go: () => ficheSession(s.id) });
    }
    // 2. Conflits d'intervenant
    if (!['loudmila', 'akila', 'radia', 'imene'].includes(E.profil.cle)) for (const [id, y] of conflits()) { const s = E.sessions.find(z => z.id === id); if (!filtrerPf([s], pf).length || id > y.id) continue;
      A.push({ niv: 'rouge', pic: '⚠', titre: (doublon(s, y) ? 'Session saisie deux fois : ' : 'Conflit : ') + inter(s), sous: doublon(s, y) ? (s.data.client || '') + ' · mêmes dates et même titre, une des deux fiches est à retirer' : (s.data.client || '') + ' et ' + (y.data.client || '') + ' se chevauchent', quand: jx(ecart(s.debut)), ordre: ecart(s.debut), go: () => ficheSession(s.id) }); }
    // 3. Mes tâches : en retard, pour aujourd'hui, bloquées
    for (const t of mesTaches()) { const d = t.data; if (estFini(t)) continue;
      const n = ecart(echTache(t));
      if (d.st === 'bloq') A.push({ niv: 'orange', pic: '⏸', titre: 'Tâche bloquée : ' + (d.titre || ''), sous: d.bloqMsg || 'Bloquée', quand: n === null ? '' : jx(n), ordre: 5, go: () => aller('taches') });
      else if (n !== null && n <= 0) A.push({ niv: n < 0 ? 'rouge' : 'orange', pic: '✓', titre: (n < 0 ? 'Tâche en retard : ' : 'Tâche pour aujourd\'hui : ') + (d.titre || ''), sous: 'Confiée par ' + nomDe(d.parM || 'direction'), quand: n < 0 ? 'retard ' + (-n) + ' j' : 'aujourd\'hui', ordre: n, go: () => aller('taches') });
    }
    return A.sort((x, y) => (x.niv === 'rouge' ? 0 : 1) - (y.niv === 'rouge' ? 0 : 1) || x.ordre - y.ordre);
  }
  // v48 (23/12/2026) : nouvelles sessions. Elles sont déjà dans le planning ; chacun valide pour dire « j'ai vu ».
  // Validation = p_lus « sesv:<id> », propre à chacun, sans effet sur la session. « Tout marquer comme lu » ne valide pas à sa place.
  const aValider = () => ['direction', 'fethi'].includes(E.profil.cle) ? [] : (E.nouv || []).filter(n => n.par !== E.profil.cle && !E.lus.has('sesv:' + n.id)).map(n => ({ n, s: (E.brut || []).find(x => x.id === n.sess) }))
    .filter(({ n, s }) => s && !exclue(s) && (s.fin || s.debut) >= auj() && !(E.nouv || []).some(x => x.sess === n.sess && +x.id > +n.id)).sort((x, y) => x.s.debut.localeCompare(y.s.debut));
  const quiCree = n => n.par ? 'Ajoutée par ' + nomDe(n.par) : 'Validée par la direction';
  async function validerNouvelles(L) { await marquerLu(L.map(x => 'sesv:' + x.n.id)); toast(L.length > 1 ? '✓ ' + L.length + ' nouvelles sessions validées.' : '✓ Validé : ' + (L[0].s.data.client || 'session') + ', ' + periode(L[0].s) + '.'); }
  function annoncerNouvelles() { // bip et message quand une session arrive pendant que l'application est ouverte
    const L = aValider(), vues = E.nouvVues; E.nouvVues = new Set(L.map(x => x.n.id)); if (!vues) return;
    const N = L.filter(x => !vues.has(x.n.id)); if (!N.length) return;
    setTimeout(() => { bip(); toast(N.length > 1 ? '📅 ' + N.length + ' nouvelles sessions à valider.' : '📅 Nouvelle session à valider : ' + (N[0].s.data.client || '') + ', ' + periode(N[0].s) + '.'); }, 600);
  }
  function blocNouvelles() {
    const L = aValider(); if (!L.length) return null;
    const faire = async (X, e) => { e.target.disabled = true; try { await validerNouvelles(X); aller(E.vue, !E.pile.length); } catch (er) { e.target.disabled = false; toast('Échec : ' + er.message); } };
    return h('div', { class: 'nvs', role: 'region', 'aria-label': 'Nouvelles sessions à valider' },
      h('div', { class: 'nvs-t' }, h('b', {}, '📅 ' + (L.length > 1 ? L.length + ' nouvelles sessions à valider' : 'Nouvelle session à valider')), h('small', {}, L.length > 1 ? 'Elles sont déjà dans votre planning.' : 'Elle est déjà dans votre planning.'),
        L.length > 1 ? h('button', { type: 'button', class: 'btn btn-petit', onclick: e => faire(L, e) }, '✓ Tout valider') : null),
      L.slice(0, 6).map(x => h('div', { class: 'nvs-l' }, h('button', { type: 'button', class: 'nvs-s', title: 'Ouvrir la fiche', onclick: () => ficheSession(x.s.id) }, h('b', {}, (x.s.data.client || 'Session') + ' · ' + periode(x.s)),
        h('small', {}, [x.s.data.titre, x.s.data.formateur, x.s.data.lieu].filter(Boolean).join(' · ')), h('small', {}, quiCree(x.n) + ' · ' + dateFr(x.n.cree, true))),
        h('button', { type: 'button', class: 'btn btn-plein', onclick: e => faire([x], e) }, '✓ Valider'))),
      L.length > 6 ? h('button', { type: 'button', class: 'btn btn-petit', onclick: ouvrirNotifications }, 'Voir les ' + (L.length - 6) + ' autres') : null);
  }
  // Notifications : chacune a un identifiant ; elle reste « non lue » jusqu'à ce qu'on la coche (gardé d'un appareil à l'autre)
  function nouveautes(toutes) {
    const cut = coupure(), me = E.profil.cle, N = [];
    const lxT = new Set(window.LX ? (E.msgs || []).filter(m => m.tache && LX.lire(m)).map(m => m.tache) : []);
    for (const t of mesTaches()) if (t.data.cree && t.data.parM !== me && !lxT.has(t.id)) N.push({ nid: 'tache:' + t.id, le: t.data.cree, pic: '✓', titre: 'Nouvelle tâche confiée par ' + nomDe(t.data.parM || 'direction'), sous: t.data.titre || '', go: () => aller('taches'),
      reagir: !t.data.recu && !E.retours.some(r => r.cible === t.id && r.type === 'tache_recu') && !estFini(t) ? ['👍 Bien reçue', async () => { await envoyerRetour('tache_recu', t.id, ''); }] : null });
    for (const x of aValider()) N.push({ nid: 'sesv:' + x.n.id, val: true, le: x.n.cree, pic: '📅', titre: 'Nouvelle session : ' + (x.s.data.client || '') + ' · ' + periode(x.s), sous: [x.s.data.titre, 'déjà dans votre planning'].filter(Boolean).join(' · '), go: () => ficheSession(x.s.id), reagir: ['✓ Valider', async () => {}] });
    if (E.lt) for (const t of E.taches) if (t.data.parM === me && t.pour !== me && ['fait', 'bloq'].includes(t.data.st) && !(t.data.st === 'fait' && lxT.has(t.id) && (LX.etatTache(t.id) || {}).k === 'fait')) { const e = (t.data.ev || []).filter(x => x.t === t.data.st).pop(); if (e) N.push({ nid: 'tconf:' + t.id + ':' + t.data.st, le: e.le, pic: t.data.st === 'fait' ? '✓' : '⏸', titre: nomDe(t.pour) + (t.data.st === 'fait' ? ' a achevé une tâche que vous avez confiée' : ' signale un blocage'), sous: [t.data.titre, e.msg].filter(Boolean).join(' · '), go: () => { E.tq.cote = 'conf'; E.tq.stMoi = 'toutes'; aller('taches'); } }); }
    // v46 : une mise à jour bien intégrée ne dérange plus personne, seul un refus est signalé
    { const x = mbaEtat(me); if (x && x.st === 'ok') N.push({ nid: 'mbafait:' + x.D, le: x.le, pic: '✓', titre: 'Fait : tous vos prospects primaires ont été contactés', sous: 'Bravo, votre portefeuille est à jour au relevé Fenekio du ' + dateFr(x.le, true) + '.', go: () => aller('prospection') }); }
    for (const r of E.retours) if (r.traite && /refus/i.test(r.resultat || '')) N.push({ nid: 'ret:' + r.id, le: r.traite, pic: /refus/i.test(r.resultat || '') ? '✕' : '⟳', titre: /refus/i.test(r.resultat || '') ? 'Votre mise à jour n\'a pas été intégrée' : 'Votre mise à jour est intégrée dans l\'application',
      sous: (r.type === 'champ' && lireJ(r.texte).at ? 'Attestations' : LIB_RET[r.type] || r.type) + (['logi', 'tnouv', 'tmod'].includes(r.type) ? (j => j.titre ? ' · ' + j.titre : '')(lireJ(r.texte)) : ['etape', 'renvoi', 'doc', 'champ'].includes(r.type) ? (x => x && x.data ? ' · ' + (x.data.client || '') + ' · ' + (x.data.titre || '') : '')(sessionDe(r.cible)) : r.texte ? ' · ' + r.texte : '') + (r.resultat ? ' · ' + r.resultat : ''), go: () => r.type.startsWith('tache_') || r.type === 'tnouv' || r.type === 'tmod' ? aller('taches') : r.type === 'logi' ? aller('logistique') : ficheSession(r.cible) });
    for (const m of E.msgs) if (!estMoi(m.de)) { const q = window.LX && LX.notif(m); if (q) { N.push({ nid: 'msg:' + m.id, le: m.cree, pic: '📌', lx: q, titre: q.titre, sous: q.sous, go: () => { (E.wa || (E.wa = { q: '', mode: '' })).k = cleConv(m); aller('messages'); } }); continue; }
      const s = m.sess && sessionDe(m.sess), tag = (m.tags || []).some(estMoi), g = m.conv && groupeDe(m.conv);
      N.push({ nid: 'msg:' + m.id, le: m.cree, pic: tag ? '🏷' : '💬', titre: tag ? nomComplet(m.de) + ' vous a tagué' + (g ? ' dans « ' + g.nom + ' »' : m.a === 'tous' ? ' dans un message à l\'équipe' : '') : 'Message de ' + nomComplet(m.de) + (g ? ' dans « ' + g.nom + ' »' : m.a === 'tous' ? ' à l\'équipe' : estMoi(m.a) ? ' (privé)' : ' à ' + nomComplet(m.a)), sous: (s ? (s.data.client || '') + ' · ' : '') + apercu(m.texte).slice(0, 140),
        go: () => { (E.wa || (E.wa = { q: '', mode: '' })).k = cleConv(m); aller('messages'); }, reagir: ['↩ Répondre', () => repondre(m)] }); }
    { const parS = {};
      for (const r of E.evals || []) { const k = r.session + ':' + String(r.created_at || '').slice(0, 10); (parS[k] = parS[k] || []).push(r); }
      for (const [k, L] of Object.entries(parS)) N.push({ nid: 'ev:' + k, le: L[0].created_at, pic: '★', titre: L.length + ' évaluation(s) à chaud reçue(s)', sous: [L[0].client, L[0].formation].filter(Boolean).join(' · '), go: () => ficheEval(L[0].session) }); }
    for (const e of rxPrets()) if (!estMoi('loudmila')) N.push({ nid: 'rapfin:' + e.sid + ':' + e.final_le, le: e.final_le, pic: '✓', titre: 'Rapport corrigé et final : prêt pour le client', sous: [(sessionDe(e.sid).data.client || ''), sessionDe(e.sid).data.titre, 'coché par ' + e.final_par].filter(Boolean).join(' · '), go: () => JM.ri2Go(e.sid, 'def') });
    if (RX.aCocher && estMoi('loudmila')) for (const z of RX.aCocher()) if (z.par !== 'Loudmila' && sessionDe(z.sid)) N.push({ nid: 'rapdep:' + z.id, le: z.cree, pic: '⇧', titre: 'Rapport final importé par ' + z.par + ' : à relire et à cocher', sous: [sessionDe(z.sid).data.client || '', sessionDe(z.sid).data.titre].filter(Boolean).join(' · '), go: () => JM.ri2Go(z.sid, 'def') });
    for (const f of rfFinaux()) if (!RX.etat(f.sid)) N.push({ nid: 'rapf:' + f.sid + ':' + f.version, le: f.mail_le || f.maj, pic: '✎', titre: rfJuge() && rfEtat(f) === 'val' ? 'Rapport post-formation IA à relire' : 'Rapport post-formation IA préparé, en relecture chez Loudmila', sous: [f.meta.client, f.meta.titre, f.version > 1 ? 'version ' + f.version : ''].filter(Boolean).join(' · '), go: () => ficheFinal(f.sid) });
    for (const r of E.rapports || []) N.push({ nid: 'rap:' + r.id, le: r.created_at, pic: '✎', titre: 'Nouveau rapport d\'intervenant', sous: [r.client, r.formation || r.session, r.formateur].filter(Boolean).join(' · '), go: () => ficheRapport(r) });
    for (const x of E.crmCloche || []) N.push({ ...x, go: () => { E.crmFiche = x.id; aller('crm'); } });
    const L = N.filter(n => n.le).sort((x, y) => String(y.le).localeCompare(String(x.le)));
    for (const n of L) n.lu = E.lus.has(n.nid) || (!n.val && String(n.le) <= cut);
    return toutes ? L : L.filter(n => !n.lu);
  }
  // v47 : la cloche de Hafida ne porte que sur ses messages (privés, groupes, équipe, réponses, mentions, appels manqués) ; les autres profils ne changent pas
  const CLOCHE_DES = '2026-12-23T11:10:00.000Z'; // compteur remis à zéro à cette date ; les messages plus anciens restent dans la Messagerie
  const clocheMsg = () => !!E.profil && E.profil.cle === 'direction';
  function cloche(toutes) {
    if (!clocheMsg()) return nouveautes(toutes);
    const L = nouveautes(true).filter(n => /^(msg|crmr|crmia):/.test(n.nid)).map(n => ({ ...n, lu: n.lu || Date.parse(n.le) <= Date.parse(CLOCHE_DES) }));
    return toutes ? L : L.filter(n => !n.lu);
  }
  // v46 : prospects primaires d'un conseiller MBA, d'après le relevé Fenekio du matin
  function mbaEtat(k) {
    const D = E.mba && E.mba.data, x = D && D.conseillers && D.conseillers[k]; if (!x || !MBA_CONS.includes(k)) return null;
    const rc = x.recus || {}, rl = x.relances || {}, tot = +((x.portefeuille || {}).total) || 0, le = D.genere || E.mba.maj, b = { D: D.D || '', le, n: +rc.en_attente || 0, tard: +rc.en_attente_48h || 0, rappels: +rl.en_retard || 0 };
    return { ...b, st: !tot && !x.actifs_total ? 'vide' : b.tard ? 'retard' : b.n ? 'delai' : tot ? 'ok' : 'vide' };
  }
  const mbaPhrase = x => x.st === 'ok' ? ['vert', '✓', 'Fait : tous les prospects primaires ont été contactés', x.rappels ? 'Il reste ' + x.rappels + ' rappel(s) à honorer dans Fenekio.' : 'Aucun rappel en attente. Bravo, le portefeuille est à jour.']
    : x.st === 'delai' ? ['bleu', '○', x.n + ' nouveau(x) prospect(s) à appeler, dans les délais', 'Reçus depuis moins de 48 heures.']
    : x.st === 'retard' ? ['rouge', '!', x.tard + ' prospect(s) primaire(s) pas encore contacté(s) après 48 heures', 'Dès que tous sont appelés et notés dans Fenekio, cette ligne passe au vert au relevé du matin suivant.'] : null;
  // v46 : la mission de chacun, au nom d'EVIDENCIA (« Learn Today, Lead Tomorrow »)
  const MISSION = {
    sabrina: ['Vous êtes la voix d\'EVIDENCIA auprès de vos partenaires.', 'Bon de commande, intervenant confirmé, documents envoyés deux jours avant : la session part sur de bonnes bases.'],
    rahim: ['Vous êtes la voix d\'EVIDENCIA auprès de vos partenaires.', 'Bon de commande, intervenant confirmé, documents envoyés deux jours avant : la session part sur de bonnes bases.'],
    ouarda: ['Vous veillez à ce que chaque apprenant et chaque intervenant soit bien accueilli.', 'L\'hôtel et le transport avant la session, puis les attestations et la facture : la reconnaissance du travail accompli.'],
    loudmila: ['Vous transformez chaque session en preuve de qualité.', 'Les évaluations et les rapports montrent à nos partenaires ce que leurs équipes ont appris.'],
    lynda: ['Vous gardez la vue d\'ensemble de la Formation continue.', 'Un coup d\'œil aux sessions du jour et un appui à l\'équipe quand un délai approche.'],
    mohamed: ['Vous ouvrez la porte du MBA à de futurs dirigeants.', 'Chaque prospect rappelé à temps est une carrière qui peut avancer.'], akila: ['Vous ouvrez la porte du MBA à de futurs dirigeants.', 'Chaque prospect rappelé à temps est une carrière qui peut avancer.'], radia: ['Vous ouvrez la porte du MBA à de futurs dirigeants.', 'Chaque prospect rappelé à temps est une carrière qui peut avancer.'],
    imene: ['Vous faites connaître EVIDENCIA et le MBA Corporate.', 'Ce que vous publiez donne envie d\'apprendre et de nous rejoindre.'], amine: ['Vous faites le lien entre le MBA Corporate et la Formation continue.', 'Un appui à chaque équipe, au bon moment.'],
    direction: ['Vous donnez le cap de l\'école.', 'Ici, seulement ce qui mérite votre attention.'], fethi: ['Vous portez l\'exigence pédagogique de l\'école.', 'Ici, seulement ce qui mérite votre attention.'] };
  function blocMission() {
    const m = MISSION[E.profil.cle]; if (!m) return null;
    const n = alertes().filter(x => x.niv === 'rouge').length, x = SC() !== 'fc' && mbaEtat(E.profil.cle), p = x && mbaPhrase(x);
    return h('div', { class: 'mission' }, h('div', { class: 'mi-t' }, h('b', {}, m[0]), h('span', {}, m[1]), h('i', {}, 'EVIDENCIA · Learn Today, Lead Tomorrow')),
      h('div', { class: 'mi-e' }, h('button', { type: 'button', class: 'etat ' + (n ? 'rouge' : 'vert'), onclick: () => { const z = E.vue === 'journee' && document.querySelector('.alertes'); if (z) z.scrollIntoView({ behavior: 'smooth' }); else aller('journee'); } }, n ? n + ' à traiter maintenant' : '✓ Tout est dans les délais'),
        p ? h('button', { type: 'button', class: 'etat ' + p[0], onclick: () => aller('prospection') }, p[1] + ' ' + p[2]) : null));
  }
  const LIB_RET = { tache_cours: 'Tâche commencée', tache_fait: 'Tâche achevée', tache_bloq: 'Tâche bloquée', tache_note: 'Note sur une tâche', tache_recu: 'Tâche bien reçue', remarque: 'Remarque de session', champ: 'Modification de la fiche session', nouvelle: 'Session créée', interv: 'Intervenant ajouté', corrige: 'Coordonnées corrigées', etape: 'Action de session cochée', doc: 'Document marqué envoyé ou reçu', renvoi: 'Renvoi à l\'intervenant', logi: 'Fiche logistique', tnouv: 'Tâche confiée', tmod: 'Tâche modifiée' };

  // ---------- Écrans et navigation ----------
  // v30 (22/12) : appels audio dans l'application (appels.js) ; ce que ce fichier lui prête
  const outilsAppel = { ouvrir: k => ouvrirLien('msg=' + encodeURIComponent(k)), api, h, toast, avatar: k => avatar(k), nom: k => nomComplet(k), moi: () => E.profil.cle, jeton: valide, url: C.url, cle: C.cle, secours: k => { const x = boutonsAppel(k); if (!x || !x.querySelector('a')) return null; x.querySelectorAll('.ap-app').forEach(b => b.remove()); return x; },
    aideMicro: e => { const d = h('div'); aideMicro(e, d); d.querySelectorAll('li').forEach(l => { l.textContent = l.textContent.replace(/(cliquez|touchez)( à nouveau)?( sur)? 🎤/i, 'cliquez sur « Rappeler »'); }); return d; },
    pret: () => { document.querySelectorAll('.appel[data-pour]').forEach(z => z.replaceWith(boutonsAppel(z.dataset.pour))); }, // sans redessiner l'écran ni la saisie
    rafraichir: () => veillerMsg(),
    dernier: (chemin, corps) => { if (auth) fetch(C.url + '/rest/v1/' + chemin, { method: 'POST', headers: enTetes(auth.access_token), body: JSON.stringify(corps), keepalive: true }).catch(() => {}); } };
  function afficherConnexion(msg) {
    if (window.EVA && !auth) EVA.arreter();
    $('ecran-portail').hidden = true; $('ecran-connexion').hidden = false;
    $('c-msg').textContent = msg || ''; $('c-mdp').value = '';
    if (MOI) { document.querySelector('#ecran-connexion h1').textContent = 'Accès de ' + nomComplet(MOI); let m = ''; try { m = localStorage.getItem('evp-adresse-' + MOI) || ''; } catch (e) {} $('c-email').value = m; }
  }
  function ouvrirLien(voulu) { // v32 : clic sur une alerte alors que l'application est déjà ouverte
    const l = /^msg=([^&]+)(?:&(app|rep|vid)=\d{13})?$/.exec(voulu); if (!E.profil) return; if (/^s-/.test(voulu)) { const id = voulu.slice(2), va = () => lienSession(id); if (!E.voc && !va()) charger().then(va).catch(() => {}); return; } if (!l) { if (visible('messages')) aller('messages', true); return; }
    const k = decodeURIComponent(l[1]); if (l[2] && k.startsWith('p:') && window.EVA) EVA.lancer(k.slice(2), l[2] === 'rep', l[2] === 'vid');
    if (/^(equipe|p:[a-z]+|g:\d+)$/.test(k) && !(k.startsWith('g:') && !groupeDe(k.slice(2))) && !(k.startsWith('p:') && (!EQUIPE[k.slice(2)] || estMoi(k.slice(2)))) && !E.voc) { fermerPanneau(); E.wa = { ...(E.wa || {}), k, q: '', mode: '' }; aller('messages', true); }
  }
  async function demarrer() {
    if (!auth) return afficherConnexion();
    try { if (!(await charger())) return; }
    catch (e) { if (auth && e.message === HORS_LIGNE) { afficherConnexion('Pas de connexion Internet : l\'application s\'ouvrira toute seule dès son retour.'); setTimeout(() => { if (auth && !$('ecran-connexion').hidden && !$('c-mdp').value) demarrer(); }, 5000); return; } if (e.message !== '401') afficherConnexion(e.message === 'session expirée' ? 'Votre session a expiré, reconnectez-vous.' : 'Connexion impossible : ' + e.message); return; }
    $('c-moi').textContent = ''; try { caches.open('evidencia-reglages').then(c => c.put('moi', new Response(MOI))).catch(() => {}); } catch (e) {} // v42 : les alertes rouvrent le bon accès
    $('ecran-connexion').hidden = true; $('ecran-portail').hidden = false; if (window.EVA) EVA.demarrer(outilsAppel); if (window.EVN) EVN.demarrer({ api, h, toast, ouvrir: ouvrirLien }); E.crmTout = dirU() && !!window.CRM && a('crm'); VOL_V.crm[0] = E.crmTout ? 'Tous les prospects' : 'Mes prospects'; { const v = (location.hash || '').slice(1); E.crmVoulu = VOL_PR.includes(v) ? v : ''; } if (window.CRM && a('crm')) CRM.demarrer(outilsCrm()); ouvrirFac((location.hash || '').slice(1));
    const eq = EQUIPE[E.profil.cle] || [E.profil.nom, '#7281A4', ''];
    vider($('moi')).append(avatar(E.profil.cle), h('div', {}, h('b', {}, eq[0]), h('small', {}, eq[2] + (monPf() ? ' · portefeuille ' + monPf() : ''))));
    const voulu = (location.hash || '').slice(1), sid = /^s-/.test(voulu) ? voulu.slice(2) : '';
    const lien = /^msg=([^&]+)(&voc=1|&app=1|&vid=1|&(?:app|rep|vid)=\d{13})?$/.exec(voulu); // v27, v31
    if (lien) { const k = decodeURIComponent(lien[1]); if (/^(equipe|p:[a-z]+|g:\d+)$/.test(k) && !(k.startsWith('g:') && !groupeDe(k.slice(2))) && !(k.startsWith('p:') && (!EQUIPE[k.slice(2)] || estMoi(k.slice(2))))) { E.wa = { k, q: '', mode: '' }; aller('messages', true);
      const vif = /^&(app|rep|vid)=(\d{13})$/.exec(lien[2] || ''); // v31 : lien daté, valable 2 min ; un vieux lien propose l'appel sans le lancer
      if (vif && k.startsWith('p:') && window.EVA) { if (Math.abs(Date.now() - +vif[2]) < 120000) EVA.lancer(k.slice(2), vif[1] === 'rep', vif[1] === 'vid'); else if (vif[1] !== 'rep') EVA.proposer(k.slice(2), vif[1] === 'vid'); }
      if (/^&(app|vid)=1$/.test(lien[2] || '') && k.startsWith('p:') && window.EVA) EVA.proposer(k.slice(2), lien[2] === '&vid=1');
      if (lien[2] === '&voc=1') setTimeout(() => { const b = document.querySelector('.wa-outils button[aria-label="Enregistrer un message vocal"]'); if (b) { b.classList.add('voc-appel'); b.focus(); toast('🎤 Cliquez sur le micro pour enregistrer votre message vocal.'); } }, 400);
      history.replaceState(null, '', location.pathname + location.search); return; } }
    aller(visible(voulu) || (deux() && MENU.some(m => m[0] === voulu && (m[3] === '*' || a(m[3])))) ? voulu : E.profil.cle === 'ouarda' && visible('logistique') ? 'logistique' : deux() ? 'choix' : MENU.map(m => m[0]).find(visible) || 'journee', true);
    if (sid) lienSession(sid); const bon = /^traiteur-(\d{4}-\d\d-\d\d)-([\w-]{1,60})$/.exec(voulu); if (bon && visible('logistique')) { aller('traiteur', true); EC().ouvrirBon(bon[1], bon[2]); }
  }
  // ---------- v35 : ce que vous avez raté, toujours visible en bas de l'écran ----------
  function placerWa() { // la messagerie s'arrête juste au-dessus du bandeau : la zone d'écriture n'est jamais couverte
    const r = $('rates'); document.documentElement.style.setProperty('--h-rates', r ? Math.max(0, Math.round(innerHeight - r.getBoundingClientRect().top)) + 'px' : '0px'); // v72 : hauteur du bandeau, pour les boutons ronds du bas
    const w = document.querySelector('.wa'); if (!w) return; if (innerWidth <= 900) { w.style.height = w.style.minHeight = ''; return; }
    const cp = w.querySelector('.wa-comp'), tt = w.querySelector('.wa-tete'), mn = Math.max(400, cp ? cp.offsetHeight + (tt ? tt.offsetHeight : 0) + 170 : 0); // v62 : le bouton d'envoi reste entier, même dans une petite fenêtre
    w.style.minHeight = mn + 'px'; if (!r) { w.style.height = ''; return; } w.style.height = Math.max(mn, innerHeight - (w.getBoundingClientRect().top + scrollY) - r.offsetHeight - 24) + 'px';
  }
  addEventListener('resize', placerWa);
  function majRates() {
    let z = $('rates'); const L = E.profil ? E.msgs.filter(nonLu) : [], ap = L.filter(m => /^📞 Appel manqué/.test(m.texte || '')), ms = L.filter(m => !/^📞 /.test(m.texte || '')), n = ap.length + ms.length;
    document.body.classList.toggle('a-rates', n > 0);
    setTimeout(placerWa, 0);
    try { if (n) navigator.setAppBadge && navigator.setAppBadge(n).catch(() => {}); else navigator.clearAppBadge && navigator.clearAppBadge().catch(() => {}); if (window.EVN && EVN.total) EVN.total(n); } catch (e) {}
    if (!n) { if (z) z.remove(); return; }
    if (!z) { z = h('div', { id: 'rates', role: 'status', 'aria-label': 'Appels et messages manqués' }); document.querySelector('.principal').append(z); }
    const qui = X => { const N = [...new Set([...X].sort((x, y) => y.id - x.id).map(m => nomMsg(m.de)))]; return N.slice(0, 2).join(', ') + (N.length > 2 ? ' +' + (N.length - 2) : ''); };
    const bt = (X, ico, un, plus, cls, suite) => X.length ? h('button', { type: 'button', class: 'rt ' + cls, onclick: () => { if (E.voc) return toast('Terminez d\'abord votre message vocal.'); const d = X.reduce((x, m) => +m.id > +x.id ? m : x); fermerPanneau(); E.wa = { ...(E.wa || {}), k: cleConv(d), q: '', mode: '' }; aller('messages', E.vue === 'messages'); } },
      h('i', { 'aria-hidden': 'true' }, ico), h('b', {}, X.length + ' ' + (X.length > 1 ? plus : un), suite ? h('span', { class: 'rt-l' }, X.length > 1 ? suite + 's' : suite) : null), h('small', {}, qui(X))) : null;
    ajout(vider(z), bt(ap, '📞', 'appel manqué', 'appels manqués', 'rt-ap'), bt(ms, '💬', 'message', 'messages', 'rt-ms', ' non lu'),
      h('button', { type: 'button', class: 'rt rt-ok', title: 'Marquer comme vus', onclick: () => { const nids = [...ap, ...ms].map(m => 'msg:' + m.id), tl = new Date().toISOString(); nids.forEach(x => E.lus.set(x, tl)); api('p_lus', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(nids.map(nid => ({ nid }))) }).catch(() => {}); lateral(); } }, '✓', h('span', { class: 'rt-l' }, '\u00a0Tout vu')));
  }
  // Checklist d'Ouarda : seulement ce qui est en instance, avec trois réponses possibles
  let instPret = null; const instOuarda = () => { if (!E.profil || E.profil.cle !== 'ouarda' || !peutLogi()) return []; if (!E.logi || !E.rep) { instPret = instPret || Promise.all([E.logi ? null : chargerLogi(), E.rep ? null : api('p_repertoire?select=id,cat,data').then(r => { E.rep = r; })]).then(() => lateral()).catch(() => {}).then(() => { instPret = null; }); return []; }
    try { return EC().instances(); } catch (e) { console.error(e); return []; } };
  // déjà dans « En instance » : pas une deuxième fois dans « Alertes en cours »
  const horsListe = L => E.profil && E.profil.cle === 'ouarda' ? L.filter(x => !/ · (attestations?|facture)/i.test(x.titre)) : L;
  function blocInstances(rafr, max) { const L = instOuarda(), n = max || 5; if (!L.length) return null; const rep = (x, v, l) => h('button', { type: 'button', class: 'inst-' + v, onclick: async e => { e.currentTarget.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; }); const p = EC().repondre(x.c, v); toast('Noté : ' + l.toLowerCase() + '.'); await p; rafr(); } }, l);
    const z = h('div', { class: 'inst', role: 'region', 'aria-label': 'En instance' }, h('h3', {}, 'En instance', h('span', { class: 'nb rouge' }, L.length > 9 ? '9+' : L.length)), L.slice(0, n).map(x => h('div', { class: 'inst-l' }, h('span', { class: 'pic' }, EC().icone(x.k)), h('div', { class: 'inst-t' }, h('b', {}, x.titre), h('small', {}, x.sous)), h('div', { class: 'inst-b' }, x.k === 'trait' ? h('button', { type: 'button', class: 'inst-cours', onclick: () => { fermerPanneau(); EC().ouvrirCase(x.c); aller('logistique', E.vue === 'logistique'); } }, 'Ouvrir') : [rep(x, 'fait', 'Fait'), rep(x, 'cours', 'En cours'), rep(x, 'todo', 'Non fait')]))));
    if (L.length > n) z.append(h('button', { type: 'button', class: 'btn btn-petit', onclick: () => z.replaceWith(blocInstances(rafr, n + 10)) }, 'Voir la suite (' + (L.length - n) + ')')); return z; }
  function lateral() {
    try { lxVeille(true); } catch (e) {} evBarre();
    cacheDocs.clear(); majRates();
    const s = E.sync && E.sync.dernier, frais = s && Date.now() - Date.parse(s) < 3 * 3600e3;
    const es = $('etat-synchro'); es.className = 'etat-synchro' + (frais ? '' : ' vieux');
    vider(es).append(h('span', { class: 'nuage' }, '☁'), h('div', { class: 'es-txt' }, h('b', {}, s ? (frais ? 'À jour' : 'Données anciennes') : 'En attente'), h('small', {}, s ? ilYa(s) : 'première synchronisation')), h('span', { class: 'es-fl' }, '▾'));
    es.onclick = () => { const c = vider($('p-corps'));
      ajout(c, h('h2', {}, '☁ Synchronisation avec l\'application'), h('dl', { class: 'champs' },
        [['Dernière mise à jour', s ? dateFr(s, true) + ' (' + ilYa(s) + ')' : 'en attente'], ['Entre collègues', E.direct ? 'ce que vous enregistrez est visible aussitôt par toute l\'équipe (20 secondes au plus sur un écran ouvert)' : 'à la synchronisation'], ['Avec la direction', 'chaque minute quand son application est ouverte ; sinon deux fois par heure, du dimanche au jeudi, de 8 h 17 à 18 h 37 (heure d\'Alger)'],
         ['Ce qui descend', 'sessions, planning, documents et envois, tâches, logistique, répertoire'], ['Ce qui remonte', 'tâches (bien reçue, commencée, achevée, bloquée, note), actions de session cochées, documents marqués envoyés ou reçus, modifications de la fiche, supports et scans, rapport transmis au client, renvois aux intervenants et remarques : intégrés à la synchronisation suivante'], ['Messagerie et notifications', 'en direct, sans attendre la synchronisation'],
         ['Envois automatiques', 'faits par l\'application chaque matin : e-mail J-7, rappel J-2, feuille de présence, QR d\'évaluation, lien du rapport le dernier jour'],
         ['Rapports et évaluations', 'lus en direct dès qu\'un intervenant ou un apprenant répond']].map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])),
        h('button', { class: 'btn btn-plein', onclick: async () => { try { await charger(); fermerPanneau(); aller(E.vue, !E.pile.length); toast('Données rechargées.'); } catch (e) { toast('Échec : ' + e.message); } } }, '⟳ Recharger maintenant'));
      ouvrirPanneau(); };
    const al = alertes(), rouges = al.filter(x => x.niv === 'rouge').length, nvx = nouveautes(), nv = cloche().length, rg = (clocheMsg() ? 0 : horsListe(al).filter(x => x.niv === 'rouge').length) + Math.min(9, instOuarda().length); // v47
    const nb = $('nb-notif'); nb.textContent = nv + rg; nb.className = 'compteur' + (nv + rg ? ' rouge' : '');
    $('nb-notif-m').textContent = nv + rg; $('nb-notif-m').hidden = !(nv + rg);
    document.title = (nv + rg ? '(' + (nv + rg) + ') ' : '') + 'Application EVIDENCIA';
    const ouv = mesTaches().filter(t => !estFini(t)), retard = ouv.some(t => etatTache(t)[0] === 'retard');
    const docTodo = filtrerPf(E.sessions, monPf() ? 'moi' : 'tous').filter(x => !exclue(x) && x.debut <= ajoutJours(auj(), 14) && (x.fin || x.debut) >= ajoutJours(auj(), -7) && D(x).todo).length;
    const cpt = { journee: [al.length, rouges ? 'rouge' : ''], taches: [ouv.length, retard ? 'rouge' : ''], documents: [docTodo, docTodo ? 'rouge' : ''], planning: [conflits().paires, 'rouge'], monplanning: [mesSessions().filter(s => (s.fin || s.debut) >= auj() && s.debut <= ajoutJours(auj(), 7) && D(s).todo).length, 'rouge'],
      rapports: [nvx.filter(n => n.nid.startsWith('rap:')).length, 'orange'], evaluations: [nvx.filter(n => n.nid.startsWith('ev:')).length, 'orange'],
      messages: [nvx.filter(n => n.nid.startsWith('msg:')).length, 'rouge'] };
    const menu = vider($('menu'));
    try { presBloc(); } catch (e) {} // v38
    menuVolets(menu, cpt); // volets
  }
  // ---------- Volets (22/12/2026) : MBA Corporate et Formation continue, chacun avec son équipe et un accueil à icônes ----------
  const VOL_ICO = {"assess": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 12h.01", "heberg": "M3 20V6M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6M7 13.500a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600z", "traiteur": "M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10z", "accueil": "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5", "afaire": "M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10", "sessions": "M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h14v-4M9 7h7M9 11h5", "planning": "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h3M13 14h3M8 17.5h3", "rapports": "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7", "evaluations": "M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.400 20l1.200-6.200L3 9.500l6.300-.8z", "evenements": "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", "documents": "M3 6h6l2 3h10v11H3zM8 14.500l2.500 2.500L15.500 12", "logistique": "M2 7h12v10H2zM14 10h4l4 4v3h-8zM6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "attestations": "M12 14a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11zM8.500 13L7 22l5-3 5 3-1.500-9", "envois": "M21 3L10 14M21 3l-7 18-4-7-7-4z", "dossiers": "M4 4h16v4H4zM5 8v12h14V8M10 12h4", "clients": "M4 21V4h10v17M14 9h6v12M2 21h20M7.500 8h3M7.500 12h3M7.500 16h3", "pipeline": "M3 4h18l-7 9v7l-4-2v-5z", "facturation": "M5 3h14v18l-2.500-2-2.300 2-2.200-2-2.200 2-2.300-2L5 21zM9 8h6M9 12h6", "repertoire": "M5 3h14v18H5zM12 11a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 17c.5-2.500 2-3.500 4-3.500s3.500 1 4 3.500", "pilotage": "M4 20V10M10 20V4M16 20v-7M22 20H2", "prospects": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c.6-4.500 3-7 7-7s6.400 2.500 7 7M18 8v6M21 11h-6", "promotions": "M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500M22 9v6", "appels": "M5 3h4l2 5-2.500 2a12 12 0 0 0 5.500 5.500L16 13l5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2z", "direction": "M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6zM9 12l2 2 4-4", "reglages": "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z", "hebdo": "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 18v-3M12 18v-5M16 18v-2", "finances": "M3 7h18v12H3zM3 11h18M7 15h4", "messages": "M4 4h16v12H9l-5 4z", "taches": "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2", "equipe": "M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20c.5-4 2.700-6 6-6s5.500 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17 14c3 .4 4.600 2.500 5 6"};
  const volIco = (k, s) => { const n = 'http://www.w3.org/2000/svg', g = document.createElementNS(n, 'svg'), p = document.createElementNS(n, 'path'); for (const [a, v] of Object.entries({ viewBox: '0 0 24 24', width: s || 20, height: s || 20, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) g.setAttribute(a, v); p.setAttribute('d', VOL_ICO[k] || VOL_ICO.sessions); g.append(p); return g; };
  const VOL_V = { choix: ['Choix du volet', 'accueil'], accueil: ['Accueil', 'accueil'], journee: ['Ma journée', 'afaire'], monplanning: ['Mon planning', 'planning'], taches: ['Mes tâches', 'taches'], messages: ['Messagerie', 'messages'], equipe: ['Tâches de l\'équipe', 'equipe'], monrapport: ['Mon rapport', 'rapports'],
    sessions: ['Sessions', 'sessions', 'Toutes les formations de l\'école'], planning: ['Planning', 'planning', 'Le calendrier commun et la recherche'], rapports: ['Rapport post-formation', 'rapports', 'Rapport de l\'intervenant et rapport final'], evaluations: ['Évaluations à chaud', 'evaluations', 'Les notes et avis des apprenants'],
    prospection: ['Prospection', 'prospects', 'Les appels et le suivi des conseillers'], documents: ['Suivi des documents', 'documents', 'Ce qui est envoyé, reçu ou manquant'], traiteur: ['Traiteur', 'traiteur', 'Menus, bons de commande et factures du traiteur'], hebergement: ['Hébergement', 'heberg', 'Bons de commande des hôtels pour les intervenants'], logistique: ['Logistique', 'logistique', 'Hôtels, vols et fournitures'], attestations: ['Attestations', 'attestations', 'Numéros, étapes et envois'],
    envois: ['Envois de la semaine', 'envois'], dossiers: ['Dossiers post-formation', 'dossiers', 'Le dossier complet de chaque session'], repertoire: ['Répertoire', 'repertoire', 'Intervenants et contacts'],
    asmpas: ['Assessment Corporate', 'assess', 'Inviter un prospect et suivre son assessment'], asmrap: ['Rapport Assessment', 'rapports', 'Retrouver, confirmer et envoyer'],
    crmacc: ['Accueil et chiffres', 'pilotage'], crm: ['Mes prospects', 'prospects'], crmj: ['Rappels', 'evenements'], crmrap: ['Rapport du jour', 'rapports'], crmcel: ['Appels de Célia', 'appels'], crmdoc: ['Offres et devis', 'facturation'], crmcamp: ['Campagnes', 'envois'], crmoff: ['Offres standard', 'dossiers'], crm_mba: ['Prospects (CRM)', 'prospects', 'Les prospects MBA Corporate'], crm_fc: ['Prospects (CRM)', 'prospects', 'Les prospects de la formation continue'],
    accmg: ['Accueil', 'accueil'], mgplan: ['Planning', 'planning'], mgint: ['Intervenants', 'equipe'], mgpart: ['Participants', 'repertoire'], mgcas: ['Mini-cas', 'documents'], mgpfe: ['Projets de fin d\'études', 'promotions'], mgel: ['E-learning', 'sessions'], mgavis: ['Avis', 'evaluations'], mgmsg: ['Messagerie', 'messages'], mgacc: ['Accès', 'dossiers'],
    acccert: ['Accueil', 'accueil'], crm_cert: ['Prospects', 'prospects'], cat_cert: ['Certificats', 'dossiers'], prod_cert: ['Sessions de certificats', 'planning'], accel: ['Accueil', 'accueil'], crm_el: ['Prospects', 'prospects'], cat_el: ['Parcours e-learning', 'dossiers'], prod_el: ['Déploiements clients', 'planning'], accas: ['Accueil', 'accueil'], crm_as: ['Prospects', 'prospects'], cat_as: ['Types d\'assessments', 'dossiers'], prod_as: ['Évaluations', 'planning'],
    facdev: ['Devis', 'documents'], facbc: ['Bons de commande', 'logistique'], facfac: ['Factures', 'facturation'], facav: ['Factures d\'avoir', 'facturation'], faccli: ['Clients', 'clients'], facfour: ['Fournisseurs', 'logistique'], facrap: ['Rapports', 'facturation'] }; // v68
  const VOL_CRM = ['crmacc', 'crm', 'crmj', 'crmrap', 'crmcel', 'crmdoc', 'crmcamp', 'crmoff'], VOL_FAC = ['facfac', 'facav', 'facdev', 'facbc', 'faccli', 'facfour', 'facrap'];
  const VOLS = { mba: { nom: 'MBA Corporate', ico: 'promotions', eq: ['mohamed', 'akila', 'imene', 'radia', 'amine'], main: ['prospection', 'crm_mba', 'sessions', 'planning', 'repertoire'], plus: ['rapports', 'evaluations', 'attestations', 'envois', 'dossiers', 'logistique'] },
    fc: { nom: 'Formation continue', ico: 'sessions', eq: ['sabrina', 'rahim', 'ouarda', 'loudmila', 'lynda', 'mohamed', 'amine'], main: ['sessions', 'planning', 'rapports', 'evaluations', 'documents', 'crm_fc'], plus: ['logistique', 'traiteur', 'hebergement', 'attestations', 'envois', 'dossiers', 'repertoire'] } };
  const VOL_POSTE = { ouarda: ['logistique', 'traiteur', 'hebergement', 'attestations'], loudmila: ['dossiers', 'attestations'], sabrina: ['attestations'], rahim: ['attestations'] }; // les écrans du poste restent toujours visibles
  const VOL_COMMUN = ['journee', 'monplanning', 'taches', 'messages', 'equipe', 'monrapport'];
  const deux = () => !!E.profil && (E.profil.scope === 'tout' || double());
  const volListe = e => { const V = VOLS[e] || VOLS.fc, pr = (VOL_POSTE[E.profil.cle] || []).filter(v => e === 'fc' || v === 'attestations'); return { main: [...V.main, ...V.plus.filter(v => pr.includes(v))].filter(visible), plus: V.plus.filter(v => !pr.includes(v)).filter(visible) }; };
  // v81 : direction seulement. Deux modules, CRM (produits et prospects) et Direction ; les écrans et les droits sont inchangés.
  const dirU = () => !!E.profil && ['direction', 'fethi'].includes(E.profil.cle);
  const grpDe = v => VOL_FAC.includes(v) || v === 'equipe' ? 'dir' : ['repertoire', 'choix'].includes(v) || VOL_COMMUN.includes(v) ? E.grp || 'crm' : 'crm';
  const dirSous = () => [['equipe', 'Tâches de l\'équipe', 'equipe', 'Ce qui est confié à chacun'], ['facfour', 'Fournisseurs', 'logistique', 'Hôtels, traiteurs, prestataires'], ['repertoire', 'Intervenants', 'repertoire', 'Le répertoire complet'], ['facfac', 'Facturation', 'facturation', 'Factures, devis, bons de commande']].filter(x => VOL_FAC.includes(x[0]) ? E.fac : visible(x[0]));
  const versDir = v => { E.grp = 'dir'; aller(v); }, versCrm = () => { E.grp = 'crm'; aller(window.CRM && a('crm') ? 'crmacc' : 'accueil'); };
  const tetePr = (k, bt) => { const [nom, ico, L] = PRODS[k], on = L.includes(E.vue); return [h('button', { class: 'vtete' + (k === 'mg' ? ' mg' : ''), type: 'button', 'data-volet': 'p-' + k, 'aria-pressed': String(on), onclick: () => { E.grp = 'crm'; aller(L[0]); } }, h('span', { class: 'vti' }, volIco(ico, 17)), h('b', {}, nom)), on ? h('div', { class: 'vme vsous', role: 'group', 'aria-label': nom }, L.map(bt)) : null]; };
  function menuDirection(menu, bt) {
    const g = E.grp = grpDe(E.vue), pr = prodDe(E.vue), crmV = VOL_CRM.includes(E.vue), fac = VOL_FAC.includes(E.vue);
    const tete = (id, nom, ico, on, go, t = 20) => h('button', { class: 'vtete', type: 'button', 'data-volet': id, 'aria-pressed': String(on), onclick: go }, h('span', { class: 'vti' }, volIco(ico, t)), h('b', {}, nom));
    const prod = ['mba', 'fc'].map(e => tete(e, VOLS[e].nom, VOLS[e].ico, !crmV && !pr && SC() === e && !VOL_COMMUN.includes(E.vue), () => { E.grp = 'crm'; ouvrirVolet(e); }, 17)); if (visible('asmpas')) prod.splice(1, 0, ...tetePr('am', bt)); if (E.crmTout) { prod.splice(visible('asmpas') ? 3 : 1, 0, ...tetePr('mg', bt)); for (const k of ['cert', 'el', 'as']) prod.push(...tetePr(k, bt)); }
    const sous = dirSous().map(([v, l, i]) => tete('d-' + v, l, i, v === 'facfac' ? fac && E.vue !== 'facfour' : E.vue === v, () => versDir(v), 17));
    menu.append(h('div', { class: 'vsel', role: 'group', 'aria-label': 'Choisir le volet' }, tete('crm', 'CRM', 'prospects', g === 'crm' && crmV, versCrm), g === 'crm' ? h('div', { class: 'vprod', role: 'group', 'aria-label': 'CRM' }, prod) : null,
      tete('dir', 'Direction', 'pilotage', false, () => versDir((dirSous().at(-1) || ['equipe'])[0])), g === 'dir' ? h('div', { class: 'vprod', role: 'group', 'aria-label': 'Direction' }, sous) : null));
    if (g === 'dir') { if (fac) menu.append(h('div', { class: 'vme', role: 'group', 'aria-label': 'Facturation' }, VOL_FAC.map(bt))); return true; }
    if (pr) return true;
    if (crmV) { menu.append(h('div', { class: 'vme', role: 'group', 'aria-label': 'CRM' }, VOL_CRM.map(bt))); return true; }
    return false;
  }
  const volPlus = () => localStorage.getItem('ev-vol-plus') === '1';
  function menuVolets(menu, cpt) {
    E.volDoc = (cpt.documents || [])[0] || 0;
    const nb = v => { const c = cpt[v]; return c && c[0] ? h('span', { class: 'compteur ' + c[1] }, c[0]) : null; };
    const bt = v => h('button', { 'data-v': v, class: E.vue === v ? 'actif' : null, 'aria-current': E.vue === v ? 'page' : null, onclick: () => aller(v) }, h('span', { class: 'vl' }, volIco(VOL_V[v][1], 18), VOL_V[v][0]), nb(v));
    const VV = deux() ? ['mba', 'fc'] : [SC() === 'mba' ? 'mba' : 'fc'], L = volListe(VV.find(e => e === SC()) || VV[0]), ouv = volPlus() || L.plus.includes(E.vue);
    const range = dirU() && menuDirection(menu, bt);
    if (!dirU()) menu.append(h('div', { class: 'vsel', role: 'group', 'aria-label': 'Volet' }, VV.map(e => h('button', { class: 'vtete', type: 'button', 'data-volet': e, 'aria-pressed': String(SC() === e), onclick: () => ouvrirVolet(e) }, h('span', { class: 'vti' }, volIco(VOLS[e].ico, 20)), h('b', {}, VOLS[e].nom)))));
    if (!range) menu.append(h('div', { class: 'vme' }, bt('accueil'), L.main.map(bt), L.plus.length ? h('button', { class: 'vplus', type: 'button', 'aria-expanded': String(ouv), onclick: () => { localStorage.setItem('ev-vol-plus', ouv ? '0' : '1'); if (ouv && L.plus.includes(E.vue)) aller('accueil'); else lateral(); } }, ouv ? '▾ Moins' : '▸ Suivi et gestion (' + L.plus.length + ')') : null, ouv ? L.plus.map(bt) : null));
    if (!dirU() && window.CRM && a('crm')) menu.append(h('div', { class: 'vme', role: 'group', 'aria-label': 'CRM' }, h('div', { class: 'grp' }, 'CRM'), VOL_CRM.map(bt)), ...(visible('asmpas') ? [h('div', { class: 'vme', role: 'group', 'aria-label': PRODS.am[0] }, h('div', { class: 'grp' }, PRODS.am[0]), VOL_AM.map(bt))] : []), ...(E.crmTout ? [h('div', { class: 'vsel', role: 'group', 'aria-label': 'Produits du CRM' }, h('div', { class: 'grp' }, 'Produits'), h('div', { class: 'vprod' }, ['mg', 'cert', 'el', 'as'].map(k => tetePr(k, bt))), visible('crm_fc') && !L.main.includes('crm_fc') ? h('div', { class: 'vme' }, h('button', { 'data-v': 'crm_fc', class: E.vue === 'crm_fc' ? 'actif' : null, onclick: () => aller('crm_fc') }, h('span', { class: 'vl' }, volIco('sessions', 18), 'Prospects formation continue'))) : null)] : []));
    if (!dirU() && E.fac) menu.append(h('div', { class: 'vme', role: 'group', 'aria-label': 'Facturation EVIDENCIA' }, h('div', { class: 'grp' }, 'Facturation EVIDENCIA'), VOL_FAC.map(bt)));
    menu.append(h('div', { class: 'vperso' }, VOL_COMMUN.filter(visible).map(v => h('button', { 'data-v': v, class: E.vue === v ? 'actif' : null, onclick: () => aller(v) }, volIco(VOL_V[v][1], 20), h('span', {}, VOL_V[v][0]), nb(v)))));
    $('ecran-portail').classList.toggle('en-choix', E.vue === 'choix');
    const lg = document.querySelector('.lateral .marque'); if (lg) { lg.style.cursor = deux() ? 'pointer' : ''; lg.onclick = deux() ? () => aller('choix') : null; }
    const pb = document.querySelector('.pres-bloc'); if (pb && menu.nextElementSibling !== pb) menu.after(pb); // « Qui est en ligne » : sous les volets
  }
  function ouvrirVolet(e) { if (deux() && SC() !== e) { choisirVolet(e); E.pile = []; } aller('accueil'); }
  function choisirVolet(e, passage) { E.volet = e; if (!passage) localStorage.setItem('ev-volet-' + E.profil.cle, e); E.tout = (E.brut || []).filter(dansEcole); E.sessions = E.tout; E.filtres.pf = 'tous'; }
  // À l'ouverture, pour qui travaille dans les deux volets : on choisit, on y va directement
  function vChoix(c) {
    const aj = auj(), n = (E.brut || []).filter(s => s.esp === 'fc' && !exclue(s) && (s.fin || s.debut) >= aj && s.debut <= ajoutJours(aj, 7)).length, nl = E.msgs ? E.msgs.filter(nonLu).length : 0;
    const carte = e => { const V = VOLS[e]; return h('button', { type: 'button', class: 'cxc', 'data-choix': e, onclick: () => ouvrirVolet(e) }, h('span', { class: 'cxi' }, volIco(V.ico, 44)), h('b', {}, V.nom), e === 'fc' && n ? h('em', {}, n + (n > 1 ? ' sessions' : ' session') + ' dans les 7 jours') : null,
      h('span', { class: 'cxe' }, V.eq.map(k => h('span', {}, avatar(k), h('small', {}, nomDe(k))))), h('span', { class: 'cxg' }, 'Ouvrir')); };
    const module = (nom, ico, txt, go, X) => h('section', { class: 'cxm', 'aria-label': nom }, h('button', { type: 'button', class: 'cxch', onclick: go }, h('span', { class: 'cxi' }, volIco(ico, 32)), h('span', { class: 'cxt' }, h('b', {}, nom), h('em', {}, txt)), h('span', { class: 'cxg' }, 'Ouvrir')),
      h('div', { class: 'cxpr n' + X.length }, X.map(([id, l, i, t, g]) => h('button', { type: 'button', 'data-choix': id, onclick: g }, volIco(i, 26), h('b', {}, l), h('small', {}, t)))));
    const modules = () => h('div', { class: 'cxs un' }, module('CRM', 'prospects', 'Prospects et produits', versCrm, [['mba', VOLS.mba.nom, VOLS.mba.ico, 'Entreprises et particuliers', () => { E.grp = 'crm'; ouvrirVolet('mba'); }], ['fc', VOLS.fc.nom, VOLS.fc.ico, n ? n + (n > 1 ? ' sessions' : ' session') + ' dans les 7 jours' : 'Entreprises', () => { E.grp = 'crm'; ouvrirVolet('fc'); }], ...(E.crmTout ? Object.keys(PRODS).filter(k => k !== 'am' || visible('asmpas')).map(k => [k, PRODS[k][0], PRODS[k][1], { am: 'Évaluer et orienter', mg: 'Gestion des promotions', cert: 'Entreprises et particuliers', el: 'Entreprises', as: 'Entreprises et particuliers' }[k], () => { E.grp = 'crm'; aller(PRODS[k][2][0]); }]) : [])]),
      module('Direction', 'pilotage', 'Équipe, intervenants et facturation', () => versDir((dirSous().at(-1) || ['equipe'])[0]), dirSous().map(([v, l, i, t]) => ['d-' + v, l, i, t, () => versDir(v)])));
    const petit = (v, l, nb) => visible(v) ? h('button', { type: 'button', class: 'cxp', onclick: () => aller(v) }, volIco(VOL_V[v][1], 20), h('span', {}, l), nb ? h('em', {}, nb) : null) : null;
    ajout(c, h('div', { class: 'cx' }, h('img', { class: 'cxl', src: 'logo.png', alt: 'EVIDENCIA' }), h('h1', {}, 'Bonjour ' + nomDe(E.profil.cle)), h('p', {}, 'Où souhaitez-vous travailler ?'), dirU() ? modules() : h('div', { class: 'cxs' }, ['mba', 'fc'].map(carte)), h('div', { class: 'cxb' }, petit('messages', 'Messagerie', nl), petit('taches', 'Mes tâches'))));
  }
  function vAccueil(c) {
    const e = SC() === 'mba' ? 'mba' : 'fc', V = VOLS[e], L = volListe(e), aj = auj(), A = E.sessions.filter(s => !exclue(s) && s.esp === e && (s.fin || s.debut) >= aj).sort((x, y) => x.debut.localeCompare(y.debut)), sem = A.filter(s => s.debut <= ajoutJours(aj, 7)), N = nouveautes();
    const pl = (n, un, des) => n ? n + ' ' + (n > 1 ? des : un) : '';
    const nb = { sessions: pl(sem.length, 'dans les 7 jours', 'dans les 7 jours'), planning: pl(conflits().paires, 'conflit', 'conflits'), documents: pl(E.volDoc, 'en retard', 'en retard'), rapports: pl(N.filter(n => n.nid.startsWith('rap:')).length, 'nouveau', 'nouveaux'), evaluations: pl(N.filter(n => n.nid.startsWith('ev:')).length, 'nouvelle', 'nouvelles') };
    const tu = (ico, lib, sous, n, go, chaud, v) => h('button', { type: 'button', class: 'vtu' + (chaud ? ' chaud' : ''), 'data-tuile': v, onclick: go }, h('span', { class: 'vtu-i' }, volIco(ico, 28)), h('b', {}, lib), h('small', {}, sous || ''), n ? h('em', {}, n) : null);
    enteteMoi(c, V.nom, [h('b', {}, salut()), ' · ' + JOURS_L[new Date().getDay()] + ' ' + dateFr(aj, true).replace(/^\S+ /, '')], 'Accueil');
    ajout(c, blocNouvelles(), blocMission());
    if (deux()) { const o = e === 'mba' ? 'fc' : 'mba'; ajout(c, h('button', { type: 'button', class: 'vbasc', onclick: () => ouvrirVolet(o) }, volIco(VOLS[o].ico, 18), 'Passer à ' + (o === 'fc' ? 'la Formation continue' : 'MBA Corporate'))); }
    ajout(c, h('div', { class: 'veq' }, V.eq.map(k => h('button', { type: 'button', class: 'veq-p', disabled: estMoi(k), title: estMoi(k) ? 'Vous' : 'Écrire à ' + nomComplet(k), onclick: () => { E.wa = { ...(E.wa || {}), k: 'p:' + k, q: '', mode: '' }; aller('messages'); } }, avatar(k), h('span', {}, nomDe(k))))));
    ajout(c, h('div', { class: 'vtus' }, L.main.map(v => tu(VOL_V[v][1], VOL_V[v][0], v === 'sessions' && e === 'mba' ? 'Les sessions du MBA Corporate' : VOL_V[v][2], nb[v], () => aller(v), v === 'planning', v)), tu('evenements', 'Nouveautés', 'Tâches, rapports, avis et messages reçus', pl(N.length, 'non lue', 'non lues'), ouvrirNotifications, true, 'nouveautes')));
    if (L.plus.length) ajout(c, h('h2', { class: 'vh2' }, 'Suivi et gestion'), h('div', { class: 'vpts' }, L.plus.map(v => h('button', { type: 'button', class: 'vpt', 'data-tuile': v, onclick: () => aller(v) }, h('span', { class: 'vtu-i' }, volIco(VOL_V[v][1], 20)), h('b', {}, VOL_V[v][0])))));
    ajout(c, h('h2', { class: 'vh2' }, 'Prochaines sessions'), e === 'mba' ? tableSessions(A.slice(0, 5)) : A.length ? h('div', { class: 'psa' }, A.slice(0, 6).map(s => h('button', { type: 'button', 'data-psa': s.id, onclick: () => ficheSession(s.id) }, h('span', { class: 'psa-d' }, enCours(s) ? (s.debut === aj ? 'Aujourd\'hui' : 'En cours') : s.debut === aj ? 'Aujourd\'hui' : dateFr(s.debut, true).replace(/^\S+ /, '')), h('span', { class: 'psa-t' }, logo(s.data.client), h('span', {}, h('b', {}, s.data.client || '—'), ' · ' + (s.data.titre || s.id))), h('span', { class: 'psa-f' }, s.data.formateur || '')))) : h('p', { class: 'vide' }, 'Aucune session à venir.'));
  }

  // v55 : une étape = l'écran, le dossier ouvert, la fenêtre et la hauteur de lecture. « ← Retour » revient exactement là où l'on était.
  function empiler() { const f = PAN.ferme || (!$('voile').hidden ? figer() : null); PAN.ferme = null; if (E.vue) E.pile.push({ v: E.vue, jm: JM.etat(), ec: EC0 && EC0.etat(), pan: f, y: scrollY }); if (E.pile.length > 60) E.pile.shift(); }
  function reculer() {
    const p = E.pile.pop(); fermerPanneau(); PAN.ferme = null; if (!p) return aller('accueil', true);
    JM.remettre(p.jm); if (EC0) EC0.remettre(p.ec); aller(p.v, false, true); if (p.pan) rouvrir(p.pan); window.scrollTo(0, p.y || 0);
  }
  const boutonRetour = () => E.vue === 'accueil' && !E.pile.length ? null : h('button', { type: 'button', class: 'btn btn-petit', 'data-retour': '1', title: 'Revenir à l\'écran précédent (Alt + ←)', onclick: reculer }, '← Retour');
  function aller(v, racine, empile) {
    if (v === 'attestations' && double() && SC() === 'mba' && (VOL_POSTE[E.profil.cle] || []).includes(v)) choisirVolet('fc', true); // v129 : les attestations se travaillent dans le volet Formation continue
    if (deux() && !visible(v)) { const e = SC() === 'fc' ? 'mba' : 'fc', av = E.volet; choisirVolet(e); if (!visible(v)) choisirVolet(av); } // un lien ouvre aussi son volet
    const meme = E.vue === v, y0 = scrollY; if (!meme && E.perime) { E.rep = null; E.perime = false; if (E.logi) relireLogi(); }
    if (!racine && !empile && E.vue && !meme) empiler();
    if (!empile && !meme) { JM.remettre(null); if (EC0) EC0.remettre(null); }
    if (racine) E.pile = [];
    E.vue = v; history.replaceState(null, '', '#' + v);
    $('ecran-portail').classList.remove('menu-ouvert');
    lateral();
    const ae = document.activeElement, foc = ae && ae.closest && ae.closest('#composeur, .rp') ? ae : null, sel = foc && (foc.tagName === 'TEXTAREA' || foc.id === 'rp-q') ? [foc.selectionStart, foc.selectionEnd] : null; // v29
    const ecS = EC0 && meme ? EC0.saisie() : null, c = vider($('contenu'));
    ({ accueil: vAccueil, choix: vChoix, evaluations: vEvaluations, journee: vJournee, monplanning: vMonPlanning, sessions: vSessions, documents: vDocuments, planning: vPlanning, taches: vTaches, messages: vMessages, prospection: vProspection, equipe: vEquipe, monrapport: vMonRapport, repertoire: vRepertoire, logistique: vLogistique, traiteur: c => EC().vue(c, 'traiteur'), hebergement: c => EC().vue(c, 'hebergement'), rapports: vRapports, dossiers: vDossiers, envois: vEnvois, attestations: vAttestations, ...Object.fromEntries([...VOL_CRM, ...VOL_AM, ...VOL_PR].map(k => [k, vCrmEcran])), ...Object.fromEntries(VOL_FAC.map(k => [k, vFacturation])) }[v] || vJournee)(c);
    try { if (E.profil && !EVP.dernier) presTic(); else presMaj(); } catch (e) {} // v32
    if (ecS) EC0.refocus(ecS.id, ecS.sel);
    if (foc && foc.isConnected) { if (document.activeElement !== foc) try { foc.focus({ preventScroll: true }); if (sel) foc.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
    else window.scrollTo(0, meme ? y0 : 0);
  }
  // ---------- CRM : l'écran vient de crm.js ; la base ne donne à chacun que ses propres prospects ----------
  function vCrmEcran(c) { if (!window.CRM || !a('crm')) return vJournee(c); const id = E.crmFiche; E.crmFiche = ''; ajout(c, h('div', { class: 'fil' }, boutonRetour(), h('span', {}, 'CRM › ', h('b', {}, { crmacc: 'Accueil et chiffres', crm: VOL_V.crm[0], crmj: 'Rappels', crmrap: 'Rapport du jour', crmcel: 'Appels de Célia', crmdoc: 'Offres et devis', crmcamp: 'Campagnes', crmoff: 'Offres standard', crm_mba: 'Prospects MBA Corporate', crm_fc: 'Prospects formation continue' }[E.vue] || (prodDe(E.vue) ? PRODS[prodDe(E.vue)][0] + ' › ' + VOL_V[E.vue][0] : 'CRM'))))); CRM.afficher(c, E.vue, id); }
  function crmRappel(L) { // un rappel arrive à l'heure choisie, sur n'importe quel écran
    let z = $('crm-rappels'); if (!z) { z = h('div', { id: 'crm-rappels', role: 'alert' }); $('contenu').before(z); } bip(); setTimeout(bip, 650);
    try { if (document.visibilityState !== 'visible' && sonActif() && 'Notification' in window && Notification.permission === 'granted') { const n = new Notification((L[0].ia ? '🤖 Appel de l\'assistant : ' : '⏰ Rappel : ') + L[0].nom + (L.length > 1 ? ' (+' + (L.length - 1) + ')' : ''), { body: L[0].sous || '', tag: 'ev-crm' }); n.onclick = () => { focus(); E.crmFiche = L[0].id; aller('crm'); n.close(); }; } } catch (e) {}
    const liste = L.length > 2; if (liste) z.replaceChildren(); // beaucoup à la fois : une seule carte
    for (const x of liste ? [{ nom: L.length + (L[0].ia ? ' appels de l\'assistant IA' : ' rappels à faire'), sous: L.slice(0, 3).map(y => y.nom).join(', ') + '…', ia: L[0].ia }] : L) { const n = h('div', { class: 'crm-rp' }, h('b', {}, (x.ia ? '🤖 Appel de l\'assistant : ' : '⏰ ') + x.nom), h('small', {}, x.sous), h('div', {}, h('button', { type: 'button', class: 'btn btn-petit btn-plein', onclick: () => { n.remove(); if (liste) return aller(x.ia ? 'crm' : 'crmj'); E.crmFiche = x.id; aller('crm'); } }, liste ? (x.ia ? 'Voir les prospects' : 'Voir les rappels') : 'Ouvrir la fiche'), h('button', { type: 'button', class: 'btn btn-petit', onclick: () => n.remove() }, 'Fermer'))); z.append(n); }
  }
  // ---------- v68 : Facturation EVIDENCIA (facturation.js). La base décide des droits : devis et bons de commande à créer, factures à consulter ----------
  function vFacturation(c) { if (!window.FACT || !E.fac) return vJournee(c); FACT.afficher(c, E.vue); } // v70 : le volet a son propre cadre, comme Fatoura
  const outilsFac = () => ({ api, h, toast, nomDe, cle: E.profil.cle, logo: n => logo(n), lib: cloPdf, sessions: () => E.brut || [], fermer: fermerPanneau, aller: v => aller(v), panneau: (...x) => { ajout(vider($('p-corps')), ...x); ouvrirPanneau(); } });
  const ouvrirFac = voulu => { E.fac = false; if (!window.FACT) return; const moi = E.profil.cle; FACT.demarrer(outilsFac()).then(ok => { if (!E.profil || E.profil.cle !== moi) return; E.fac = ok; if (!ok) return; if (dirU() && E.vue === 'choix') aller('choix', true); if (VOL_FAC.includes(voulu) && !E.pile.length) aller(voulu, true); else lateral(); }); };
  const outilsCrm = () => ({ deposer: deposerPj, api, toast, libre, nomDe, couleur: k => (EQUIPE[k] || [0, '#7281A4'])[1], photoDe, cle: E.profil.cle, courriel: o => ecrireMail(null, o), montrer: v => aller(v), rappel: crmRappel, clocheCrm: J => { const av = (E.crmCloche || []).map(x => x.nid).join(); E.crmCloche = J; if (E.profil && av !== J.map(x => x.nid).join()) lateral(); }, dir: dirU(), complet: v => { E.crmTout = v || dirU(); VOL_V.crm[0] = E.crmTout ? 'Tous les prospects' : 'Mes prospects'; if (!E.profil) return; const x = E.crmVoulu; E.crmVoulu = ''; if (v && x && !E.pile.length && visible(x)) aller(x, true); else lateral(); } });
  // La photo de la personne en tête de son volet (photo d'origine de l'annuaire, jamais retouchée) ; ses initiales tant qu'elle n'est pas là
  function maPhoto() { const k = E.profil.cle, ph = photoDe(k); return h('span', { class: 'vph-i', 'data-moi': k }, ph ? h('img', { src: ph, alt: nomDe(k) }) : initiales(nomComplet(k))); }
  const salut = () => (new Date().getHours() < 18 ? 'Bonjour ' : 'Bonsoir ') + nomDe(E.profil.cle);
  function enteteMoi(c, titre, chapo, rubrique) {
    entete(c, titre, chapo, rubrique); const t = c.querySelector('h1'), p = t.nextElementSibling, z = h('div', { class: 'vph' }, maPhoto()); t.before(z); z.append(h('div', {}, t, p));
  }
  function entete(c, titre, chapo, rubrique) {
    const ret = boutonRetour();
    ajout(c, h('div', { class: 'fil' }, ret, h('span', {}, rubrique || (SC() === 'mba' ? 'MBA Corporate' : 'Formation continue'), ' › ', h('b', {}, titre))), h('h1', {}, titre), chapo ? h('p', { class: 'chapo' }, chapo) : null);
  }
  const kpi = (n, lib, v, cls) => h('div', { class: 'kpi ' + (cls || '') + (v ? '' : ' fixe'), onclick: v ? () => typeof v === 'function' ? v() : aller(v) : null }, h('b', {}, n), h('span', {}, lib));
  function puce(x) {
    if (exclue(x)) return h('span', { class: 'etat gris' }, x.data.statut || '—');
    const r = D(x), n = x.debut > auj() ? jx(ecart(x.debut)) : enCours(x) ? 'en cours' : '';
    if (r.todo) return h('span', { class: 'etat rouge' }, h('i'), 'En retard · ' + r.todo, n ? h('small', {}, ' ' + n) : null);
    if (r.faits === r.total && r.total) return h('span', { class: 'etat vert' }, '✓ OK', n ? h('small', {}, ' ' + n) : null);
    if (r.parti && r.ph === 'avant') return h('span', { class: 'etat vert' }, '✓ Documents envoyés', n ? h('small', {}, ' ' + n) : null);
    return h('span', { class: 'etat bleu' }, h('i'), 'Dans les délais', n ? h('small', {}, ' ' + n) : null);
  }
  function ligneSession(s) {
    const d = s.data, r = D(s), n = ecart(s.debut), pct = r.total ? Math.round(r.faits / r.total * 100) : 0, ex = exclue(s);
    const quand = enCours(s) ? 'En cours' : n > 0 ? (n === 1 ? 'Demain' : 'Dans ' + n + ' j') : n === 0 ? 'Aujourd\'hui' : 'Finie ' + (s.fin && s.fin !== s.debut ? 'le ' + dCourt(s.fin) : '');
    const manq = r.total - r.faits; // v46
    return h('div', { class: 'ls', style: { borderLeftColor: coulSession(s) }, onclick: () => ficheSession(s.id) },
      h('div', { class: 'dt' }, dateFr(s.debut), h('small', {}, quand)),
      h('div', { class: 'ti' },
        h('div', { class: 'cl' }, logo(d.client), h('b', {}, d.client || '—'), h('span', { class: 'pt-pf', style: { background: coulSession(s) }, title: s.esp === 'mba' ? 'MBA Corporate' : s.pf ? 'Portefeuille ' + s.pf : 'Hors portefeuille' })),
        h('div', { class: 'titre-s' }, d.titre || d.ref || s.id),
        h('div', { class: 'sous-t' }, [d.formateur, d.lieu ? String(d.lieu).split(/[;\n]/)[0] : ''].filter(Boolean).join(' · '))),
      h('div', { class: 'et' }, ex ? h('span', { class: 'etat gris' }, d.statut || '—') : r.todo ? h('span', { class: 'etat rouge' }, r.todo + ' en retard') : manq && r.parti && r.ph === 'avant' ? h('span', { class: 'etat vert' }, '✓ Documents envoyés') : manq ? h('span', { class: 'etat bleu' }, 'Dans les délais') : h('span', { class: 'etat vert' }, '✓ Complet')),
      h('div', { class: 'prog' }, ex ? null : [h('div', { class: 'barre-p' }, h('span', { style: { width: pct + '%' } })), h('small', {}, pct + ' %')]));
  }
  const tableSessions = L => L.length ? h('div', { class: 'tab-sessions' }, L.map(ligneSession)) : h('p', { class: 'vide' }, 'Aucune session.');
  function pucesPf(courant, liste, chg) {
    const p = E.profil, opts = [];
    if (SC() !== 'mba') opts.push(['tous', 'Tous', null], ...(monPf() ? [['moi', 'Mon portefeuille', PF_COUL[monPf()]]] : []), ['Sabrina', 'Sabrina', PF_COUL.Sabrina], ['Rahim', 'Rahim', PF_COUL.Rahim], ['hors', 'Hors portefeuille', PF_COUL.hors]);
    if (SC() === 'tout') opts.push(['mba', 'MBA Corporate', PF_COUL.mba]);
    if (opts.length < 2) return null;
    return h('div', { class: 'puces-filtre' }, h('span', { class: 'lib' }, 'Portefeuille'),
      opts.map(([v, l, col]) => h('button', { class: 'chip' + (courant === v ? ' actif' : ''), onclick: () => chg(v) }, col ? h('span', { class: 'pt', style: { background: col } }) : null, l, h('small', {}, filtrerPf(liste, v).length))));
  }

  // ---------- Ma journée ----------
  function vJournee(c) {
    const p = E.profil, aj = auj(), h0 = new Date().getHours(), pf = E.filtres.pfj;
    const base = E.sessions.filter(s => !exclue(s));
    const L = filtrerPf(base, pf), ajd = L.filter(enCours), sem = L.filter(s => s.debut > aj && s.debut <= ajoutJours(aj, 7));
    const al = alertes(), rouges = al.filter(x => x.niv === 'rouge');
    const ouv = mesTaches().filter(t => !estFini(t));
    const docTodo = L.filter(x => x.debut <= ajoutJours(aj, 14) && (x.fin || x.debut) >= ajoutJours(aj, -7) && D(x).todo).length;
    enteteMoi(c, (h0 < 18 ? 'Bonjour ' : 'Bonsoir ') + (EQUIPE[p.cle] || [p.nom])[0].split(' ')[0], 'ⓘ ' + JOURS_L[new Date().getDay()] + ' ' + dateFr(aj, true).replace(/^\S+ /, '') + ' · suivi des sessions de la formation continue depuis le 1er novembre et à venir · cliquez sur une ligne pour ouvrir la fiche.', 'Ma journée');
    ajout(c, blocNouvelles(), blocMission(), pucesPf(pf, base, v => { E.filtres.pfj = v; aller('journee', true); }));
    ajout(c, h('div', { class: 'kpis' },
      kpi(rouges.length, 'à traiter maintenant', () => document.querySelector('.alertes') && document.querySelector('.alertes').scrollIntoView({ behavior: 'smooth' }), rouges.length ? 'urgent' : 'ok'),
      kpi(ajd.length, 'session(s) en cours aujourd\'hui', 'sessions'),
      kpi(sem.length, 'session(s) dans les 7 jours', 'sessions'),
      visible('documents') ? kpi(docTodo, 'session(s) avec un document en retard', 'documents', docTodo ? 'urgent' : 'ok') : null,
      a('taches') ? kpi(ouv.length, 'tâche(s) à traiter', 'taches', ouv.some(t => etatTache(t)[0] === 'retard') ? 'urgent' : '') : null));
    const zA = h('div', {});
    const voir = (n) => { vider(zA).append(...al.slice(0, n).map(ligneAlerte)); if (al.length > n) zA.append(h('button', { class: 'btn btn-petit', onclick: () => voir(al.length) }, 'Voir les ' + al.length + ' alertes')); };
    ajout(c, h('div', { class: 'alertes' + (rouges.length ? ' rouges' : '') }, h('div', { class: 'bloc-titre' }, h('h3', {}, '🔔 À traiter maintenant', h('span', { class: 'nb' }, al.length))),
      al.length ? zA : h('p', { class: 'vide-ok' }, '✓ Tout est dans les délais. Merci pour votre suivi, et belle journée !')));
    if (al.length) voir(6);
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, 'Aujourd\'hui', h('span', { class: 'nb' }, ajd.length))), ajd.length ? tableSessions(ajd) : h('p', { class: 'vide' }, 'Aucune session aujourd\'hui.')));
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, 'Les 7 prochains jours', h('span', { class: 'nb' }, sem.length))), sem.length ? tableSessions(sem) : h('p', { class: 'vide' }, 'Aucune session prévue dans les 7 prochains jours.')));
    if (a('taches')) ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, 'Mes tâches à traiter', h('span', { class: 'nb' }, ouv.length)), h('button', { class: 'btn btn-petit', onclick: () => aller('taches') }, 'Toutes mes tâches →')),
      ouv.length ? h('div', { class: 'liste' }, trierTaches(ouv).slice(0, 5).map(t => carteTache(t))) : h('p', { class: 'vide-ok' }, '✓ Toutes vos tâches sont faites. Merci !')));
  }
  const ligneAlerte = x => h('div', { class: 'alerte ' + x.niv, onclick: x.go }, h('span', { class: 'pic' }, x.pic), h('div', { class: 'txt' }, h('b', {}, x.titre), h('small', {}, x.sous)), h('span', { class: 'quand' }, x.quand));

  // ---------- Sessions ----------
  function bandeauPartenaires(c, base, choisir) {
    const P = {};
    for (const x of base) { const k = (x.data.client || '—').trim(); const kk = logoCle(k) || nrm(k); (P[kk] = P[kk] || { nom: k, L: [] }).L.push(x); }
    const aj = auj(), liste = Object.values(P).map(p => ({ ...p, proch: p.L.filter(x => (x.fin || x.debut) >= aj).map(x => x.debut).sort()[0] || null }))
      .sort((x, y) => (x.proch ? 0 : 1) - (y.proch ? 0 : 1) || String(x.proch || '').localeCompare(String(y.proch || '')) || y.L.length - x.L.length);
    const q = h('input', { type: 'search', placeholder: 'Tapez le nom d\'un partenaire (ex. Djezzy, AGB, Biolux…)', value: E.filtres.q });
    const piste = h('div', { class: 'piste' });
    const remplir = () => { const t = nrm(q.value); vider(piste).append(...liste.filter(p => !t || nrm(p.nom).includes(t)).map(p => h('button', { class: 'tuile-p', onclick: () => choisir(p.nom) },
      h('div', { class: 'tp-logo' }, logo(p.nom)), h('b', {}, p.nom), h('small', {}, p.L.length + ' session' + (p.L.length > 1 ? 's' : '') + (p.proch ? ' · Prochaine le ' + dateFr(p.proch, true).replace(/^\S+ /, '') : ''))))); };
    q.addEventListener('input', () => { remplir(); E.filtres.q = q.value; if (E.majListe) E.majListe(q.value); });
    const fl = n => h('button', { class: 'fleche', 'aria-label': n < 0 ? 'Défiler vers la gauche' : 'Défiler vers la droite', onclick: () => piste.scrollBy({ left: n * 520, behavior: 'smooth' }) }, n < 0 ? '‹' : '›');
    ajout(c, h('div', { class: 'bandeau-p' }, h('div', { class: 'bp-haut' }, h('h3', {}, '🔎 Rechercher par partenaire'), q, fl(-1), fl(1)), piste,
      h('p', {}, liste.length + (liste.length > 1 ? ' partenaires' : ' partenaire') + ' · ceux qui ont une session à venir passent en premier · touchez un logo pour voir toutes ses sessions, y compris les précédentes.')));
    remplir();
  }
  function vSessions(c) {
    if (SC() !== 'mba') return EC().vue(c, 'sessions'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    const f = E.filtres, base = E.sessions, aj = auj(), dl = new Date(aj + 'T12:00:00'), dim = ajoutJours(aj, -dl.getDay()), sam = ajoutJours(dim, 6);
    const L0 = filtrerPf(base, f.pf);
    entete(c, 'Sessions', 'ⓘ Toutes les sessions de l\'école, tous portefeuilles confondus : ' + L0.filter(s => s.debut >= '2026-11-01' || (s.fin || s.debut) >= aj).length + ' session(s) · depuis le 1er novembre 2026 et à venir' + '. Le point de couleur indique le portefeuille.');
    if (E.total) ajout(c, h('div', { class: 'puces', style: { margin: '6px 0 14px' } }, h('button', { class: 'btn btn-plein', onclick: nouvelleSession }, '＋ Nouvelle session')), creationsEnAttente());
    ajout(c, pucesPf(f.pf, base.filter(s => (s.fin || s.debut) >= aj), v => { f.pf = v; aller('sessions', !E.pile.length); }));
    bandeauPartenaires(c, L0, nom => { f.q = nom; f.per = 'toutes'; aller('sessions', !E.pile.length); });
    // Sessions prioritaires de la semaine
    const prio = L0.filter(s => !exclue(s) && s.debut <= sam && (s.fin || s.debut) >= aj);
    const urg = prio.filter(s => D(s).todo).length;
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h2', {}, '🎯 Sessions prioritaires')),
      h('p', { class: 'chapo' }, 'Ce qu\'il reste à préparer, session par session. Cliquez sur une ligne pour ouvrir la fiche. Rouge : le délai est dépassé et ce n\'est pas coché. Tout le reste est dans les délais.'),
      h('h3', {}, 'Cette semaine ', h('small', { class: 'gris' }, 'du ' + dCourt(dim) + ' au ' + dCourt(sam) + ' · ' + prio.length + ' session(s)'), urg ? h('small', { class: 'rouge-t' }, ' · ' + urg + ' en retard') : null),
      prio.length ? tableSessions(prio) : h('p', { class: 'vide' }, 'Aucune session cette semaine.')));
    const q = h('input', { type: 'search', placeholder: 'Rechercher : partenaire, intitulé, intervenant, référence…', value: f.q });
    const per = h('select', {}, [['avenir', 'En cours et à venir'], ['passees', 'Passées (depuis le 1er novembre)'], ['toutes', 'Toutes']].map(([v, l]) => h('option', { value: v, selected: f.per === v }, l)));
    const zone = h('div', {}), compte = h('span', { class: 'nb' });
    const maj = () => {
      f.q = q.value; f.per = per.value;
      let L = L0;
      if (f.per === 'avenir') L = L.filter(s => (s.fin || s.debut) >= aj);
      if (f.per === 'passees') L = L.filter(s => (s.fin || s.debut) < aj).reverse();
      const t = nrm(f.q); if (t) L = L.filter(s => nrm([s.id, s.data.titre, s.data.client, s.data.formateur, s.data.lieu, s.data.parcours].join(' ')).includes(t));
      vider(zone);
      let mois = '';
      const lignes = [];
      for (const s of L) { const m = String(s.debut).slice(0, 7); if (m !== mois) { mois = m; const d = new Date(m + '-01T12:00:00'); lignes.push(h('div', { class: 'jour-sep' }, MOIS_L[d.getMonth()] + ' ' + d.getFullYear())); } lignes.push(ligneSession(s)); }
      zone.append(L.length ? h('div', { class: 'tab-sessions' }, lignes) : h('p', { class: 'vide' }, 'Aucune session ne correspond.'));
      compte.textContent = L.length;
    };
    E.majListe = v => { q.value = v; maj(); };
    for (const e of [q, per]) e.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc', id: 'toutes' }, h('div', { class: 'bloc-titre' }, h('h2', {}, 'Toutes les sessions', compte), f.q ? h('button', { class: 'btn btn-petit', onclick: () => { f.q = ''; f.per = 'avenir'; aller('sessions', !E.pile.length); } }, '✕ ' + f.q) : null), h('div', { class: 'outils' }, q, per), zone,
      h('div', { class: 'legende' }, (SC() === 'mba' ? [['MBA Corporate', PF_COUL.mba]] : [['Sabrina', PF_COUL.Sabrina], ['Rahim', PF_COUL.Rahim], ['Hors portefeuille', PF_COUL.hors], SC() !== 'fc' ? ['MBA Corporate', PF_COUL.mba] : null]).filter(Boolean).map(([l, col]) => h('span', {}, h('i', { style: { background: col } }), l)))));
    maj();
    if (f.q) setTimeout(() => { const z = document.getElementById('toutes'); if (z) z.scrollIntoView({ behavior: 'smooth' }); }, 50);
  }
  // ---------- Actions de la session (mêmes étapes et mêmes boutons que « Sessions prioritaires » dans l'application) ----------
  const AVANT = [['bc', 'BC reçu'], ['form', 'Formateur confirmé'], ['liste', 'Liste apprenants'], ['docs', 'Documents envoyés']];
  const APRES = [['pres', 'Présence & évaluations'], ['rapport', 'Rapport transmis'], ['attest', 'Attestations envoyées'], ['factenv', 'Facture envoyée']];
  const MODES_DOCS = ['Mail', 'Physique', 'Mail + physique', 'FedEx', 'Remis sur place'];
  /* tri de « Mon planning » seulement */ const ETAPES_POSTE = { loudmila: ['pres', 'rapport'] };
  const lireJ = t => { try { return JSON.parse(t || '{}') || {}; } catch (e) { return {}; } };
  const reflete = r => E.direct && +r.id <= +((E.sync && E.sync.details && E.sync.details.reflet) || 0); // v41
  function valEtape(s, k) {
    const att = E.retours.filter(r => r.type === 'etape' && r.cible === s.id && !r.traite && lireJ(r.texte).k === k);
    return att.length ? { v: (reflete(att[0]) ? s.data[k] : lireJ(att[0].texte).v) || '', attente: true } : { v: s.data[k] || '', attente: false };
  }
  const faitEtape = (k, v) => k === 'docs' ? !!v && v !== 'N/A' : v === 'Oui';
  const etapesSession = s => D(s).ph === 'avant' ? AVANT : [...AVANT, ...APRES];
  const etapesManquantes = s => exclue(s) ? 0 : etapesSession(s).filter(([k]) => valEtape(s, k).v !== 'N/A' && !etapeOk(s, k)).length;
  const etapesTard = s => exclue(s) ? 0 : etapesSession(s).filter(([k]) => valEtape(s, k).v !== 'N/A' && !etapeOk(s, k) && maMissionEt(k) && auj() > echEtape(s, k)).length;
  function blocEtapes(s) {
    if (exclue(s)) return null;
    const peut = dansPerim(s), lim = null, r = D(s), L = etapesSession(s), manq = etapesManquantes(s), tard = etapesTard(s);
    const ligne = ([k, l]) => {
      const { v, attente } = valEtape(s, k), na = v === 'N/A', coche = faitEtape(k, v), ok = etapeOk(s, k), ech = echEtape(s, k), passe = auj() > ech, mien = maMissionEt(k), autorise = peut && (!lim || lim.includes(k));
      const poser = async (val, b) => {
        if (b) b.disabled = true;
        try { await envoyerRetour('etape', s.id, JSON.stringify({ k, v: val })); toast('C\'est noté : « ' + l + ' » ' + (val === '' ? 'remis à faire' : val === 'N/A' ? 'non applicable' : 'fait') + '. ' + txtFait()); ficheSession(s.id); lateral(); }
        catch (e) { toast('Échec : ' + e.message); if (b) b.disabled = false; }
      };
      const acts = !autorise ? null : coche || na
        ? h('button', { class: 'btn btn-petit', onclick: e => { const b = e.currentTarget; if (b.dataset.ok) return poser('', b); b.dataset.ok = '1'; b.textContent = 'Confirmer l\'annulation'; } }, 'Annuler')
        : [...(k === 'docs' ? MODES_DOCS.map(m => h('button', { class: 'btn btn-petit', onclick: e => poser(m, e.currentTarget) }, m)) : [h('button', { class: 'btn btn-petit btn-plein', onclick: e => poser('Oui', e.currentTarget) }, '✓ Fait')]),
          h('button', { class: 'btn btn-petit btn-lien', onclick: e => poser('N/A', e.currentTarget) }, 'Non applicable')];
      const col = na ? 'gris' : ok ? 'vert' : !passe ? 'bleu' : mien ? 'rouge' : 'gris';
      return h('div', { class: 'etape ' + col },
        h('span', { class: 'etat ' + col }, na ? 'Non applicable' : ok ? '✓ Fait' + (k === 'docs' ? ' · ' + (coche ? v : 'envoi de l\'application') : '') : passe && !mien ? suiviPar(s, k) : passe ? 'En retard' : 'À faire'),
        h('b', {}, l), ok || na ? null : h('small', { class: 'delai' }, (passe ? 'délai dépassé, prévu le ' : 'dans les délais, jusqu\'au ') + dateFr(ech, true)), attente ? h('small', { class: 'att' }, txtAtt()) : null, h('span', { class: 'acts' }, acts));
    };
    const sec = (t, X) => X.length ? [h('div', { class: 'sec-et' }, t), X.map(ligne)] : null;
    return h('div', { class: 'bloc-etapes' },
      h('h3', {}, '✔ Actions de la session', h('span', { class: 'nb' + (tard ? ' rouge' : '') }, tard ? tard + ' en retard' : manq ? manq + ' à venir, dans les délais' : '✓ tout est fait')),
      sec('Avant la formation', L.filter(x => AVANT.includes(x))), sec('Après la formation', L.filter(x => APRES.includes(x))),
      r.ph === 'avant' ? h('p', { class: 'chapo' }, 'Les actions « Après la formation » seront contrôlées à partir du ' + dateFr(s.debut, true) + '.') : null,
      !peut ? h('p', { class: 'chapo' }, 'Session de l\'autre espace : consultation seulement.') : lim ? h('p', { class: 'chapo' }, 'Votre poste vous permet de cocher : ' + [...AVANT, ...APRES].filter(([k]) => lim.includes(k)).map(x => x[1]).join(', ') + '.') : null);
  }

  // ---------- Renvoi d'un document à l'intervenant (confirmé par le collaborateur, envoyé à la synchronisation suivante) ----------
  const LIB_RENVOI = { j7: 'l\'e-mail J-7 complet (support, feuille de présence, QR)', j2: 'l\'aimable rappel J-2 (mêmes documents)', pl: 'les QR et codes du jour de la présence en ligne', sp: 'la relance du support final', fp: 'la feuille de présence', ev: 'le QR code d\'évaluation à chaud', rp: 'le lien du rapport de l\'intervenant' };
  const renvoiEnAttente = (s, k) => { const r = E.retours.find(x => x.type === 'renvoi' && x.cible === s.id && !x.traite && lireJ(x.texte).doc === k); if (r) return { le: r.cree, par: 'vous', ici: true };
    const d = (Array.isArray(s.data.renvdem) ? s.data.renvdem : []).find(x => x && x.k === k && !x.fait && !x.bloque); return d ? { le: d.le, par: d.par || '' } : null; };
  const renvoiBloque = (s, k) => (Array.isArray(s.data.renvdem) ? s.data.renvdem : []).filter(x => x && x.k === k && x.bloque && !x.fait).pop() || null;
  const dernierRenvoi = (s, k) => (Array.isArray(s.data.renvois) ? s.data.renvois : []).filter(x => x && x.k === k && x.le).sort((x, y) => String(y.le).localeCompare(String(x.le)))[0] || null;
  const TXT_RENVOI = 'Votre confirmation est transmise à l\'application de la direction : elle part dans la minute si celle-ci est ouverte, sinon en moins de deux heures (du dimanche au jeudi, de 8 h à 19 h). L\'application fait alors le contrôle qualité et envoie l\'e-mail depuis ia@evidencia.dz, avec les copies habituelles, exactement comme un renvoi demandé dans l\'application.';
  // ---------- Main complète (22/12) : dates corrigibles, tous les renvois, fiche modifiable, support et scan déposés par l'équipe ----------
  const DEJA = { j7: 'j7env', j2: 'j2env', fp: 'fpenv', ev: 'qrenv', rp: 'rpenv', sp: 'spenv' };
  const ENVX_K = { j7: 'j7', j2: 'j2', fp: 'fp', ev: 'qr', rp: 'rp', sp: 'sp' };
  const LIB_MARQ = { j7env: 'E-mail J-7 envoyé', j2env: 'Rappel J-2 envoyé', fpenv: 'Feuille de présence envoyée', fprecu: 'Feuille de présence signée reçue', qrenv: 'QR d\'évaluation envoyé', rpenv: 'Lien du rapport envoyé', rprecu: 'Rapport de l\'intervenant reçu', spenv: 'Relance du support envoyée', suprecu: 'Support de l\'intervenant reçu' };
  const DOC_MARQ = { j7: ['j7env'], j2: ['j2env'], fp: ['fprecu', 'fpenv'], ev: ['qrenv'], rp: ['rprecu', 'rpenv'], sp: ['suprecu', 'spenv'] }; // le premier est le bouton direct
  const BTN_MARQ = { j7env: 'Marquer envoyé', j2env: 'Marquer envoyé', fprecu: 'Marquer la feuille signée reçue', qrenv: 'Marquer le QR envoyé', rprecu: 'Marquer le rapport reçu', suprecu: 'Marquer le support reçu' };
  const MBA_DOCS = ['fp', 'pl']; // MBA Corporate : feuille papier et présence en ligne, comme dans l'application de la direction
  // Date du dernier envoi connu : champ de la fiche, sinon journal des envois automatiques
  const dejaEnvoye = (s, k) => { const v = s.data.envx && ENVX_K[k] && s.data.envx[ENVX_K[k]], r = dernierRenvoi(s, k), L = [s.data[DEJA[k]], v && v.le, r && r.le].filter(Boolean).map(x => String(x).slice(0, 10)).sort(); return L.pop() || ''; };
  const peutRenvoyer = (s, k) => dansPerim(s) && !exclue(s) && !!LIB_RENVOI[k] && (s.esp !== 'mba' || MBA_DOCS.includes(k)) && !(['j7', 'j2'].includes(k) && D(s).ph === 'apres');
  const docEnAttente = (s, champ) => E.retours.find(x => x.type === 'doc' && x.cible === s.id && !x.traite && lireJ(x.texte).k === champ) || null;
  const peutMarquer = (s, champ) => dansPerim(s) && (s.esp !== 'mba' || ['fpenv', 'fprecu'].includes(champ));
  const valMarq = (s, champ) => { const a = docEnAttente(s, champ); return a ? { v: (reflete(a) ? s.data[champ] : lireJ(a.texte).v) || '', att: true } : { v: s.data[champ] || '', att: false }; };
  const rafraichir = s => { lateral(); if (!$('voile').hidden) ficheSession(s.id); else aller(E.vue, !E.pile.length); };
  async function marquer(s, champ, val, b) {
    if (b) b.disabled = true;
    try { await envoyerRetour('doc', s.id, JSON.stringify({ k: champ, v: val })); toast('C\'est noté : « ' + LIB_MARQ[champ] + ' » ' + (val ? 'le ' + dateFr(val, true) : 'annulé') + '. ' + txtFait()); rafraichir(s); return true; }
    catch (e) { toast('Échec : ' + e.message); if (b) b.disabled = false; return false; }
  }
  function boutonMarquer(s, k) {
    const champ = (DOC_MARQ[k] || [])[0]; if (!champ || !peutMarquer(s, champ)) return null;
    const { v, att } = valMarq(s, champ), recu = /recu$/.test(champ);
    if (att && !E.direct) return h('small', { class: 'att' }, '⟳ ' + (v ? LIB_MARQ[champ] + ' (' + dateFr(v) + ')' : 'annulation') + ' · en attente de synchronisation');
    const conf = (lib, val) => h('button', { class: 'btn btn-petit' + (val ? ' btn-plein' : ''), onclick: e => { e.stopPropagation(); const b = e.currentTarget; if (b.dataset.ok) return marquer(s, champ, val, b); b.dataset.ok = '1'; b.textContent = val ? 'Confirmer : ' + LIB_MARQ[champ].toLowerCase() + ' aujourd\'hui ?' : recu ? 'Confirmer : pas encore reçu ?' : 'Confirmer : pas encore envoyé ?'; } }, lib);
    return v ? conf('Annuler', '') : conf('✓ ' + BTN_MARQ[champ], auj());
  }
  // « Dates » : choisir une autre date que le jour même, ou corriger une date déjà notée
  function editeurDates(s, k) {
    return h('div', { class: 'ed-dates' }, (DOC_MARQ[k] || []).filter(c => peutMarquer(s, c)).map(c => {
      const { v, att } = valMarq(s, c), i = h('input', { type: 'date', value: v, max: auj(), min: '2026-01-01', 'aria-label': LIB_MARQ[c] });
      return h('div', { class: 'ed-l' }, h('span', {}, LIB_MARQ[c], att ? h('small', { class: 'att' }, E.direct ? ' ✓ enregistré' : ' ⟳ en attente') : null), i,
        h('button', { class: 'btn btn-petit btn-plein', onclick: e => { if (!i.value) return toast('Choisissez d\'abord une date.'); if (i.value > auj()) return toast('La date ne peut pas être dans le futur.'); if (i.value === v) return toast('Cette date est déjà enregistrée.'); marquer(s, c, i.value, e.currentTarget); } }, 'Enregistrer'),
        v ? h('button', { class: 'btn btn-petit', onclick: e => { const b = e.currentTarget; if (b.dataset.ok) return marquer(s, c, '', b); b.dataset.ok = '1'; b.textContent = 'Confirmer ?'; } }, 'Effacer la date') : null);
    }));
  }

  // --- Fichiers déposés par l'équipe : support complété par l'intervenant, scan de la feuille signée
  const GENRE = { sp: 'support', fp: 'feuille' }, F_MAX = 8 * 1024 * 1024;
  async function chargerFichiers() { try { E.fich = await api('p_fichiers?select=id,sess,genre,nom,type,taille,cle,cree,traite,resultat,retire,retire_par&order=id.desc&limit=2000'); } catch (e) { E.fich = null; } }
  const fichiersDe = (s, k) => (E.fich || []).filter(f => f.sess === s.id && f.genre === GENRE[k] && !f.retire);
  // Supprimer un dépôt : confirmation, corbeille, rétablissement (28/12/2026)
  const pjConf = (nom, note) => new Promise(res => {
    const av = document.activeElement, fin = v => { document.removeEventListener('keydown', kd, true); ov.remove(); if (av && av.isConnected) av.focus(); res(v); }, kd = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(false); } };
    const non = h('button', { type: 'button', class: 'btn btn-petit', onclick: () => fin(false) }, 'Annuler'), ov = h('div', { class: 'pjc-f', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Supprimer cette pièce jointe ?', onclick: e => { if (e.target === ov) fin(false); } }, h('div', { class: 'pjc' }, h('b', {}, 'Supprimer cette pièce jointe ?'), h('p', {}, '« ' + nom + ' »'), h('p', { class: 'pjc-n' }, 'Elle ira à la corbeille : vous pourrez la rétablir.' + (note ? ' ' + note : '')), h('div', { class: 'pjc-b' }, non, h('button', { type: 'button', class: 'pj-s pj-oui', onclick: () => fin(true) }, 'Oui, supprimer'))));
    document.addEventListener('keydown', kd, true); document.body.append(ov); non.focus();
  });
  const corbeilleFic = async (s, f, retablir) => { try { await api('rpc/p_fichier_corbeille', { method: 'POST', body: JSON.stringify({ p_id: f.id, p_retablir: !!retablir }) }); await chargerFichiers(); toast(retablir ? '« ' + f.nom + ' » est rétabli.' : '« ' + f.nom + ' » est à la corbeille : vous pouvez le rétablir.'); rafraichir(s); } catch (e) { toast((retablir ? 'Pas rétabli : ' : 'Pas supprimé : ') + e.message); } };
  const btSup = (s, f) => !dansPerim(s) ? null : h('button', { type: 'button', class: 'pj-s', 'aria-label': 'Supprimer ' + f.nom, onclick: async e => { e.preventDefault(); e.stopPropagation(); if (await pjConf(f.nom, f.traite && !/^refus/.test(f.resultat || '') ? 'Elle quittera aussi la fiche dans l\'application de la direction.' : '')) corbeilleFic(s, f); } }, 'Supprimer');
  const corbDe = (s, k) => { const L = !dansPerim(s) ? [] : (E.fich || []).filter(f => f.sess === s.id && f.genre === GENRE[k] && f.retire).slice(0, 5); return L.length ? [h('details', { class: 'pj-co', onclick: e => e.stopPropagation() }, h('summary', {}, '🗑 Corbeille (' + L.length + ')'), ...L.map(f => h('div', {}, h('span', {}, f.nom), h('button', { type: 'button', class: 'btn btn-petit', onclick: () => corbeilleFic(s, f, true) }, 'Rétablir'))))] : []; };
  const lire64 = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => ko(new Error('lecture du fichier impossible')); r.readAsDataURL(f); });
  // Le scan est réduit comme dans l'application de la direction (photo 1 600 px, PDF 700 Ko au plus)
  async function preparerFichier(genre, f) {
    if (genre === 'support') {
      if (!/\.(pptx|ppt|pdf)$/i.test(f.name)) throw new Error('format accepté : PowerPoint (.pptx, .ppt) ou PDF');
      if (f.size > F_MAX) throw new Error('fichier trop lourd (8 Mo maximum) : enregistrez-le en PDF ou compressez les images');
      return { nom: f.name.slice(-200), type: f.type || 'application/octet-stream', taille: f.size, data: await lire64(f) };
    }
    if (f.type === 'application/pdf') { if (f.size > 700000) throw new Error('PDF trop lourd (700 Ko maximum) : prenez plutôt une photo'); return { nom: f.name.slice(-200), type: f.type, taille: f.size, data: await lire64(f) }; }
    if (!/^image\//.test(f.type)) throw new Error('format accepté : photo (JPG, PNG) ou PDF');
    const u = await lire64(f), im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('photo illisible : enregistrez-la en JPG')); i.src = u; });
    const z = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    let q = .72, d = c.toDataURL('image/jpeg', q); while (d.length > 900000 && q > .3) { q -= .12; d = c.toDataURL('image/jpeg', q); }
    return { nom: f.name.replace(/\.[^.]+$/, '').slice(-180) + '.jpg', type: 'image/jpeg', taille: Math.round((d.length - 23) * .75), data: d };
  }
  function boutonDeposer(s, k) {
    if (!GENRE[k] || !E.fich || !dansPerim(s) || (s.esp === 'mba' && k !== 'fp')) return null;
    const i = h('input', { type: 'file', accept: k === 'sp' ? '.pptx,.ppt,.pdf' : 'image/*,application/pdf', hidden: true }), lib = k === 'sp' ? '📎 Déposer le support' : '📎 Joindre le scan ou la photo';
    const b = h('button', { class: 'btn btn-petit', onclick: () => i.click() }, lib);
    i.addEventListener('change', async () => {
      const f = i.files && i.files[0]; if (!f) return; b.disabled = true; b.textContent = '⏳ Dépôt en cours…'; const vg = VGN.noeud(VGN.fichier(f)); b.before(vg);
      try {
        const p = await preparerFichier(GENRE[k], f), champ = DOC_MARQ[k][0];
        await api('p_fichiers', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(Object.assign({ sess: s.id, genre: GENRE[k], cle: E.profil.cle }, p)) });
        await chargerFichiers();
        let note = true; if (!valMarq(s, champ).v) try { await envoyerRetour('doc', s.id, JSON.stringify({ k: champ, v: auj() })); } catch (e) { note = false; }
        toast(note ? '📎 « ' + p.nom + ' » déposé, document marqué reçu.' : '📎 « ' + p.nom + ' » est déposé, mais pas encore marqué reçu : cliquez sur « ' + BTN_MARQ[champ] + ' ».'); rafraichir(s);
      } catch (e) { toast('Dépôt impossible : ' + e.message); b.disabled = false; b.textContent = lib; vg.remove(); }
    });
    return [b, i];
  }
  const listeFichiers = (s, k) => [...fichiersDe(s, k).slice(0, 5).map(f => h('small', { class: 'fic vgn-l' }, VGN.noeud(VGN.html('fic:' + f.id, f.nom, f.type, async () => (await api('p_fichiers?select=data&id=eq.' + f.id))[0].data)), h('span', {}, h('a', { href: '#', onclick: async e => { e.preventDefault(); e.stopPropagation();
    try { const [x] = await api('p_fichiers?select=data&id=eq.' + f.id), d = x.data, bin = atob(d.slice(d.indexOf(',') + 1)), u8 = new Uint8Array(bin.length); for (let j = 0; j < bin.length; j++) u8[j] = bin.charCodeAt(j);
      const url = URL.createObjectURL(new Blob([u8], { type: f.type })), a = h('a', { href: url, download: f.nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
    catch (er) { toast('Téléchargement impossible : ' + er.message); } } }, f.nom), ' · déposé le ' + dateFr(f.cree, true) + ' par ' + nomDe(f.cle) + (f.traite ? /^refus/.test(f.resultat || '') ? ' · ⚠ ' + f.resultat : ' · rangé dans l\'application' : ' · sera rangé dans l\'application dès qu\'elle est ouverte')), btSup(s, f))), ...corbDe(s, k)];

  // --- Modifier la fiche de la session (hors client, portefeuille et facturation)
  const OUI = ['', 'Oui', 'Non', 'N/A'];
  const CHAMPS_MOD = [['client', 'Client', 'client', 120], ['coord', 'Portefeuille', 'coord'], ['titre', 'Formation', 'text', 300], ['parcours', 'Parcours / module / groupe', 'text', 300], ['formateur', 'Intervenant', 'interv', 120], ['lieu', 'Lieu', 'text', 300], ['debut', 'Début', 'date'], ['fin', 'Fin', 'date'], ['nbapp', 'Nombre d\'apprenants', 'number'],
    ['statut', 'Statut', 'statut'], ['prep', 'Documents préparés', 'oui'], ['logist', 'Logistique validée', 'oui'], ['rapred', 'Rapport post-formation rédigé', 'oui'], ['daterap', 'Date d\'envoi du rapport au client', 'date'],
    ['attdeb', 'N° de la 1re attestation', 'text', 20], ['attfin', 'N° de la dernière attestation', 'text', 20], ['dateatt', 'Date d\'envoi des attestations', 'date'], ['obs', 'Observations', 'long', 5000]];
  const LIB_CHAMP = Object.fromEntries(CHAMPS_MOD.map(x => [x[0], x[1]]));
  const ST_MAIN = ['À programmer', 'Reportée', 'Annulée', 'Clôturée'];
  const champsEnAttente = s => E.retours.filter(r => r.type === 'champ' && r.cible === s.id && !r.traite).map(r => lireJ(r.texte).m).filter(Boolean);
  const numAtt = x => { const m = /^\s*(\d{4})\s*[|\/-]\s*(\d{1,6})\s*$/.exec(x || ''); return m ? [+m[1], +m[2]] : null; };
  function controleFiche(f) { // mêmes contrôles que l'application de la direction
    const dOk = x => !x || (/^\d{4}-\d{2}-\d{2}$/.test(x) && x >= '2020-01-01' && x <= '2035-12-31');
    if (!f.titre) return 'L\'intitulé de la formation est obligatoire.';
    if (['debut', 'fin', 'daterap', 'dateatt'].some(k => !dOk(f[k]))) return 'Une date n\'est pas valide (entre 2020 et 2035).';
    if (!f.debut) return 'Indiquez la date de début.';
    if (f.fin && f.fin < f.debut) return 'La date de fin est avant la date de début.';
    if (f.nbapp && !/^\d{1,3}$/.test(f.nbapp)) return 'Le nombre d\'apprenants doit être compris entre 0 et 999.';
    const a = numAtt(f.attdeb), b = numAtt(f.attfin);
    if ((f.attdeb && !a) || (f.attfin && !b)) return 'Numéro d\'attestation non valide (format 2026|408).';
    if (a && b && (a[0] !== b[0] || b[1] < a[1])) return 'La dernière attestation doit suivre la première, la même année.';
    return '';
  }
  // ---------- La main à 100 % (22/12) : créer une session, ajouter un intervenant, toutes les sessions de son espace ----------
  const monEspace = () => SC() === 'tout' ? '' : SC();
  const clientsDe = s => { const esp = s.neuve ? monEspace() : s.esp; return [...new Set(E.tout.filter(x => !esp || x.esp === esp).map(x => x.data.client).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')).map(x => [x, x]); };
  const alea = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => (x % 36).toString(36)).join('');
  function nouvelleSession(client) { const id = 'EQ-' + auj().slice(2).replace(/-/g, '') + '-' + alea(6); modifierFiche(id, { id, neuve: true, esp: monEspace() || 'fc', pf: '', debut: '', fin: '', data: typeof client === 'string' && client ? { client } : {} }); }
  function creationsEnAttente() {
    const L = E.retours.filter(r => r.type === 'nouvelle' && !r.traite && !sessionDe(r.cible)); if (!L.length) return null;
    return h('div', { class: 'alerte orange' }, h('span', { class: 'pic' }, '⟳'), h('div', { class: 'txt' }, h('b', {}, L.length + (L.length > 1 ? ' sessions créées' : ' session créée') + ', en attente de synchronisation'), h('small', {}, L.map(r => { const m = lireJ(r.texte).m || {}; return [m.client, m.titre, m.debut ? dateFr(m.debut) : ''].filter(Boolean).join(' · '); }).join(' | '))));
  }
  function nouvelIntervenant(nom) {
    const c = vider($('p-corps')), I = {}, msg = h('p', { class: 'msg' }), L = [['nom', 'Nom et prénom *'], ['email', 'Adresse e-mail'], ['tel', 'Téléphone'], ['ville', 'Ville'], ['domaine', 'Domaine'], ['spec', 'Spécialités']];
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      const v = Object.fromEntries(L.map(([k]) => [k, I[k].value.trim()])); msg.textContent = '';
      if (!v.nom) { msg.textContent = 'Le nom est obligatoire.'; return; }
      if (v.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)) { msg.textContent = 'Adresse e-mail non valide.'; return; }
      if ((E.rep || []).some(x => x.cat === 'intervenant' && nrm(x.data.nom) === nrm(v.nom))) { msg.textContent = 'Cet intervenant existe déjà au Répertoire.'; return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer l\'ajout de ' + v.nom; return; }
      b.disabled = true;
      try { await envoyerRetour('interv', 'RP-EQ-' + alea(10), JSON.stringify(v)); fermerPanneau(); toast(v.nom + ' est ajouté(e)' + (E.direct ? ' : la fiche est au Répertoire pour toute l\'équipe.' : '. La fiche apparaîtra au Répertoire à la prochaine synchronisation horaire.')); if (E.vue === 'repertoire') aller('repertoire', !E.pile.length); }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, 'Ajouter au Répertoire');
    ajout(c, h('h2', {}, '＋ Ajouter un intervenant'), h('div', { class: 'form-fiche', oninput: () => { delete b.dataset.ok; b.textContent = 'Ajouter au Répertoire'; } }, L.map(([k, l]) => { I[k] = h('input', { type: k === 'email' ? 'email' : 'text', maxlength: 140 }); if (k === 'nom') I[k].value = nom || ''; I[k].dataset.champ = 'i-' + k; return h('label', {}, l, I[k]); })), msg,
      h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: fermerPanneau }, 'Annuler')), h('p', { class: 'chapo' }, 'L\'adresse e-mail sert à envoyer les documents de formation : vérifiez-la bien.'));
    ouvrirPanneau();
  }
  // v71 : contact d'un partenaire ou prestataire ajouté par l'équipe
  function nouveauContact(cat, ent, retour) {
    const pr = cat === 'prestataire', c = vider($('p-corps')), I = {}, msg = h('p', { class: 'msg' }), L = [['entreprise', pr ? 'Prestataire *' : 'Partenaire (entreprise) *'], ['nom', 'Nom et prénom du contact *'], ...(pr ? [] : [['fonction', 'Fonction']]), ['email', 'Adresse e-mail'], ['tel', 'Téléphone'], ['ville', 'Ville'], ...(pr ? [['note', 'Observations']] : [])];
    const lib = pr ? 'Ajouter le prestataire' : 'Ajouter le contact', noms = [...new Set([...(E.rep || []).filter(x => x.cat === cat).map(x => x.data.entreprise), ...(pr ? [] : E.tout.filter(x => x.esp !== 'mba').map(x => x.data.client))].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      const v = Object.fromEntries(L.map(([k]) => [k, I[k].value.replace(/\s+/g, ' ').trim()])); msg.textContent = '';
      if (!v.entreprise || !v.nom) { msg.textContent = 'L\'entreprise et le nom sont obligatoires.'; return; }
      v.entreprise = noms.find(x => nrm(x) === nrm(v.entreprise)) || v.entreprise;
      if (v.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)) { msg.textContent = 'Adresse e-mail non valide.'; return; }
      if ((E.rep || []).some(x => x.cat === cat && nrm(x.data.nom) === nrm(v.nom) && nrm(x.data.entreprise) === nrm(v.entreprise))) { msg.textContent = 'Cette personne existe déjà au Répertoire pour cette entreprise.'; return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer l\'ajout de ' + v.nom + ' (' + v.entreprise + ')'; return; }
      b.disabled = true;
      try { const id = 'RP-EQ-' + alea(10), d = Object.fromEntries(Object.entries(v).filter(x => x[1])); await envoyerRetour('interv', id, JSON.stringify({ cat, ...d })); if (E.rep && !E.rep.some(x => x.id === id)) E.rep.push({ id, cat, data: d });
        toast(v.nom + ' est ajouté(e) au Répertoire pour toute l\'équipe.'); if (retour) retour(); else { fermerPanneau(); if (E.vue === 'repertoire') aller('repertoire', !E.pile.length); } }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, lib);
    ajout(c, h('h2', {}, pr ? '＋ Ajouter un prestataire' : '＋ Ajouter un contact'), h('datalist', { id: 'l-ent' }, noms.map(x => h('option', { value: x }))), h('div', { class: 'form-fiche', oninput: () => { delete b.dataset.ok; b.textContent = lib; } }, L.map(([k, l]) => { I[k] = h('input', { type: k === 'email' ? 'email' : 'text', maxlength: 140, list: k === 'entreprise' ? 'l-ent' : null }); if (k === 'entreprise') I[k].value = ent || ''; I[k].dataset.champ = 'k-' + k; return h('label', {}, l, I[k]); })), msg,
      h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: retour || fermerPanneau }, 'Annuler')), h('p', { class: 'chapo' }, 'Rien n\'est envoyé à cette personne : la fiche sert au suivi de l\'équipe.'));
    ouvrirPanneau();
  }
  // v71 : fiche du partenaire, sans montant ni facture ; tout y est modifiable par l'équipe
  async function fichePartenaire(nom) {
    const c = vider($('p-corps')); ajout(c, h('p', { class: 'vide' }, 'Chargement…')); ouvrirPanneau();
    if (!E.rep) { try { E.rep = await api('p_repertoire?select=id,cat,data'); } catch (e) { E.rep = null; } }
    const aj = auj(), moi = () => fichePartenaire(nom), S = E.tout.filter(s => s.esp !== 'mba' && s.data.client === nom).sort((a, b) => a.debut < b.debut ? 1 : -1), V = S.filter(s => (s.fin || s.debut) >= aj).reverse(), A = S.filter(s => (s.fin || s.debut) < aj);
    const K = (E.rep || []).filter(r => r.cat === 'contact' && (nrm(r.data.entreprise) === nrm(nom) || (logoCle(nom) && logoCle(r.data.entreprise || '') === logoCle(nom))));
    const ligne = s => h('button', { type: 'button', class: 'fp71-l', onclick: () => ficheSession(s.id) }, h('b', {}, s.data.titre || s.id), h('small', {}, [periode(s), s.data.formateur, s.data.statut].filter(Boolean).join(' · ')));
    const bloc = (t, L) => [h('h3', {}, t + ' (' + L.length + ')'), L.length ? h('div', { class: 'fp71' }, L) : h('p', { class: 'chapo' }, 'Aucune pour l\'instant.')];
    ajout(vider(c), h('h2', {}, nom), h('p', { class: 'chapo' }, S.length + (S.length > 1 ? ' sessions' : ' session') + ' de formation continue. Toute l\'équipe peut tout modifier ici.'),
      E.total ? h('div', { class: 'puces' }, h('button', { class: 'btn btn-plein', onclick: () => nouvelleSession(nom) }, '＋ Nouvelle session'), h('button', { class: 'btn', onclick: () => nouveauContact('contact', nom, moi) }, '＋ Ajouter un contact')) : null,
      h('h3', {}, 'Contacts (' + K.length + ')'), K.length ? h('div', { class: 'fp71' }, K.map(r => h('button', { type: 'button', class: 'fp71-l', title: 'Modifier la fiche', onclick: () => corrigerFiche(r, moi) }, h('b', {}, '✏️ ' + (r.data.nom || 'Contact')), h('small', {}, [r.data.fonction, r.data.tel, r.data.email, r.data.ville].filter(Boolean).join(' · ') || 'Aucune coordonnée')))) : h('p', { class: 'chapo' }, 'Aucun contact au Répertoire.'),
      bloc('À venir et en cours', V.map(ligne)), bloc('Sessions précédentes', A.map(ligne)));
  }
  // v26 : coordonnées d'une fiche existante (le nom reste la clé : sessions, photos, Google Sheet)
  const CORR = { intervenant: [['email', 'Adresse e-mail'], ['tel', 'Téléphone'], ['ville', 'Ville'], ['domaine', 'Domaine'], ['spec', 'Spécialités']], contact: [['entreprise', 'Partenaire (entreprise)'], ['nom', 'Nom et prénom'], ['fonction', 'Fonction'], ['email', 'Adresse e-mail'], ['tel', 'Téléphone'], ['ville', 'Ville']], prestataire: [['entreprise', 'Prestataire'], ['nom', 'Nom et prénom du contact'], ['email', 'Adresse e-mail'], ['tel', 'Téléphone'], ['ville', 'Ville'], ['note', 'Observations']] };
  function corrigerFiche(r, retour) {
    const c = vider($('p-corps')), I = {}, L = CORR[r.cat], d = r.data, msg = h('p', { class: 'msg' }), recap = h('div', {}), av = k => String(d[k] || '').trim();
    const b = h('button', { class: 'btn btn-plein' }, 'Vérifier la correction'), raz = () => { delete b.dataset.ok; b.textContent = 'Vérifier la correction'; vider(recap); msg.textContent = ''; };
    b.addEventListener('click', async () => {
      const f = Object.fromEntries(L.map(([k]) => [k, I[k].value.trim()])), K = L.filter(([k]) => f[k] !== av(k)); vider(recap); msg.textContent = '';
      if (!K.length) { msg.textContent = 'Aucune modification.'; return; }
      if (K.some(([k]) => ['nom', 'entreprise'].includes(k) && !f[k])) { delete b.dataset.ok; msg.textContent = 'Le nom et l\'entreprise ne peuvent pas être vides.'; return; }
      if (f.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(f.email)) { delete b.dataset.ok; msg.textContent = 'Adresse e-mail non valide.'; return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer et enregistrer'; ajout(recap, h('div', { class: 'recap' }, h('b', {}, 'À confirmer'), h('ul', {}, K.map(([k, l]) => h('li', {}, l + ' : ' + (av(k) || 'vide') + ' → ', h('b', {}, f[k] || 'vide')))))); return; }
      b.disabled = true;
      try { await envoyerRetour('corrige', r.id, JSON.stringify({ cat: r.cat, n: d.nom, g: d.entreprise || '', e: d.email || '', m: Object.fromEntries(K.map(([k]) => [k, f[k]])), a: Object.fromEntries(K.map(([k]) => [k, av(k)])) }));
        toast('Fiche de ' + d.nom + ' corrigée. Toute l\'équipe la voit déjà.'); for (const [k] of K) if (f[k]) d[k] = f[k]; else delete d[k]; if (retour) retour(); else { fermerPanneau(); aller(E.vue, !E.pile.length); } }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    });
    ajout(c, h('h2', {}, '✏️ Corriger la fiche'), h('p', { class: 'chapo' }, [d.nom, d.entreprise].filter(Boolean).join(' · ')), h('div', { class: 'form-fiche', oninput: raz }, L.map(([k, l]) => { I[k] = h('input', { type: k === 'email' ? 'email' : 'text', maxlength: 300 }); I[k].value = av(k); I[k].dataset.champ = 'c-' + k; return h('label', {}, l, I[k]); })), recap, msg,
      h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: retour || fermerPanneau }, 'Annuler')), h('p', { class: 'chapo' }, 'La correction est inscrite avec votre nom et l\'ancienne valeur. Le Google Sheet ne l\'écrase pas.'));
    ouvrirPanneau();
  }
  async function modifierFiche(id, neuve) {
    const s = neuve || sessionDe(id); if (!s || (!neuve && !dansPerim(s))) return; const d = Object.assign({}, s.data, ...champsEnAttente(s).reverse()), c = vider($('p-corps')), I = {};
    if (!E.rep) { try { E.rep = await api('p_repertoire?select=id,cat,data'); } catch (e) { E.rep = []; } }
    if (neuve) d.lieu = d.lieu || ''; const manuel = ST_MAIN.includes(d.statut), avant = k => k === 'statut' ? (manuel ? d.statut : '__auto') : String(d[k] == null ? '' : d[k]).trim();
    const lib = (k, v) => k === 'statut' ? (v === '__auto' ? 'automatique selon les dates' : v) : /^\d{4}-\d\d-\d\d$/.test(v) ? dateFr(v, true) : v || 'vide';
    const champ = ([k, l, ty, mx]) => { const v = avant(k); let e;
      if (ty === 'long') { e = h('textarea', { maxlength: mx, rows: '4' }); e.value = v; }
      else if (ty === 'client' || ty === 'coord') { const O = ty === 'client' ? clientsDe(s) : [['', 'Selon le client'], ['Sabrina', 'Sabrina'], ['Rahim', 'Rahim']]; if (!O.some(x => x[0] === v)) O.unshift([v, v || 'À choisir']); e = h('select', {}, O.map(([x, l2]) => h('option', { value: x }, l2)));
        if (ty === 'client' && s.esp !== 'mba') { // v71 : un partenaire qui n'est pas encore dans la liste
          e.append(h('option', { value: '__nouv' }, '＋ Nouveau partenaire…')); const n = h('input', { type: 'text', maxlength: mx, placeholder: 'Nom du nouveau partenaire', 'aria-label': 'Nom du nouveau partenaire' }), voir = () => { n.style.display = e.value === '__nouv' ? '' : 'none'; };
          e.value = v; voir(); e.addEventListener('change', () => { voir(); if (e.value === '__nouv') n.focus(); }); e.dataset.champ = k;
          I[k] = { get value() { if (e.value !== '__nouv') return e.value; const t = n.value.replace(/\s+/g, ' ').trim(), x = O.find(y => nrm(y[0]) === nrm(t)); return x ? x[0] : t; } };
          return h('label', {}, l, e, n); }
        e.value = v; }
      else if (ty === 'oui' || ty === 'statut') { e = h('select', {}, (ty === 'oui' ? OUI.map(x => [x, x || 'Non renseigné']) : [['__auto', 'Automatique (selon les dates)'], ...ST_MAIN.map(x => [x, x])]).map(([x, t]) => h('option', { value: x }, t))); e.value = v; }
      else { e = h('input', { type: ty === 'interv' ? 'text' : ty, maxlength: mx, list: ty === 'interv' ? 'l-interv' : null, min: ty === 'number' ? '0' : null, max: ty === 'number' ? '999' : null }); e.value = v; }
      I[k] = e; e.dataset.champ = k; return h('label', { class: ['titre', 'lieu', 'obs', 'parcours'].includes(k) ? 'large' : null }, l, e); };
    const msg = h('p', { class: 'msg' }), recap = h('div', {}), b = h('button', { class: 'btn btn-plein' }, 'Vérifier les modifications');
    const lire = () => Object.fromEntries(CHAMPS_MOD.map(([k]) => [k, I[k].value.trim()]));
    const diff = f => CHAMPS_MOD.map(x => x[0]).filter(k => f[k] !== avant(k) || (neuve && k === 'client' && f[k]));
    const raz = () => { delete b.dataset.ok; b.textContent = 'Vérifier les modifications'; vider(recap); msg.textContent = ''; };
    b.addEventListener('click', async () => {
      const f = lire(), K = diff(f), er = (!f.client ? 'Choisissez le client.' : '') || controleFiche(f) || (neuve && E.sessions.some(x => x.data.client === f.client && nrm(x.data.titre) === nrm(f.titre) && x.debut === f.debut && nrm(x.data.parcours || '') === nrm(f.parcours)) ? 'Cette session existe déjà.' : ''); vider(recap); msg.textContent = '';
      if (er) { delete b.dataset.ok; msg.textContent = er; return; } if (!K.length) { msg.textContent = 'Aucune modification.'; return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer et enregistrer';
        const connu = !f.formateur || (E.rep || []).some(x => x.cat === 'intervenant' && nrm(x.data.nom) === nrm(f.formateur));
        ajout(recap, h('div', { class: 'recap' }, h('b', {}, K.length + (K.length > 1 ? ' modifications à confirmer' : ' modification à confirmer')), h('ul', {}, K.map(k => h('li', {}, LIB_CHAMP[k] + ' : ' + lib(k, avant(k)).slice(0, 160) + ' → ', h('b', {}, lib(k, f[k]).slice(0, 160))))),
          K.includes('attdeb') || K.includes('attfin') ? h('p', { class: 'chapo' }, 'Les numéros seront mis à jour dans la session et dans le registre des attestations.') : null,
          K.includes('formateur') && !connu ? h('p', { class: 'chapo' }, '⚠ Cet intervenant n\'est pas au Répertoire : les envois seront bloqués tant que sa fiche n\'existe pas.') : null,
          K.some(k => ['debut', 'fin', 'formateur', 'lieu'].includes(k)) && dejaEnvoye(s, 'j7') ? h('p', { class: 'chapo' }, '⚠ Le dossier J-7 est déjà parti le ' + dateFr(dejaEnvoye(s, 'j7'), true) + ' : après l\'enregistrement, renvoyez-le depuis la fiche.') : null,
          !neuve && K.some(k => ['debut', 'fin'].includes(k)) ? h('p', { class: 'chapo' }, E.direct && /^EQ-/.test(s.id) ? 'L\'événement Google Agenda sera corrigé tout seul.' : 'Pensez aussi à corriger l\'événement dans Google Agenda.') : null)); recap.scrollIntoView({ block: 'nearest' }); return; }
      b.disabled = true;
      try { const m = {}, a = {}; for (const k of K) { m[k] = f[k]; a[k] = avant(k); }
        if (neuve) { await envoyerRetour('nouvelle', s.id, JSON.stringify({ m })); toast(E.direct ? 'Session créée : toute l\'équipe la voit. Elle s\'ajoute à Google Agenda dans l\'heure (du dimanche au jeudi, de 8 h à 19 h).' : 'Session créée. Elle apparaîtra dans les Sessions à la prochaine synchronisation.'); fermerPanneau(); lateral(); if (E.direct) aller(E.vue, !E.pile.length); return; }
        await envoyerRetour('champ', s.id, JSON.stringify({ m, a })); toast('Modifications enregistrées. ' + txtFait()); ficheSession(id); lateral(); }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    });
    ajout(c, h('h2', {}, neuve ? '＋ Nouvelle session' : '✏️ Modifier la session'), h('p', { class: 'chapo' }, [d.client, d.titre || s.id, periode(s)].filter(Boolean).join(' · ')),
      h('datalist', { id: 'l-interv' }, (E.rep || []).filter(x => x.cat === 'intervenant').map(x => h('option', { value: x.data.nom }))),
      h('div', { class: 'form-fiche', oninput: raz, onchange: raz }, CHAMPS_MOD.map(champ)), recap, msg,
      h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: () => neuve ? fermerPanneau() : ficheSession(id) }, 'Annuler')),
      neuve ? h('p', { class: 'chapo' }, E.direct ? 'La session s\'ajoute toute seule à Google Agenda, sans invité. Si l\'événement y est déjà, elle s\'y rattache : pas de doublon.' : 'Si la session est aussi dans Google Agenda, ne validez pas une seconde fois l\'événement : ce serait un doublon.') : null,
      h('p', { class: 'chapo' }, 'Chaque modification est inscrite dans l\'historique avec votre nom et l\'ancienne valeur. Les montants et la facturation restent gérés par la direction.'));
    ouvrirPanneau();
  }
  async function renvoyer(s, k) {
    const c = vider($('p-corps')), d = s.data;
    ajout(c, h('p', { class: 'vide' }, 'Vérification de l\'intervenant…')); ouvrirPanneau();
    if (!E.rep) { try { E.rep = await api('p_repertoire?select=id,cat,data'); } catch (e) { E.rep = []; } }
    const it = E.rep.filter(x => x.cat === 'intervenant' && d.formateur && nrm(x.data.nom) === nrm(d.formateur));
    const mail = it.length === 1 ? (it[0].data.email || '') : '', deja = dejaEnvoye(s, k), att = renvoiEnAttente(s, k), futur = D(s).R[k] && D(s).R[k].st === 'wait';
    const auto = !futur ? '' : ['j7', 'j2', 'rp'].includes(k) ? 'Cet e-mail est prévu en automatique. Si vous l\'envoyez maintenant, l\'envoi automatique ne partira pas une seconde fois.' : ['fp', 'ev'].includes(k) ? 'Ce document est aussi compris dans le dossier J-7 automatique, qui partira quand même à sa date.' : '';
    const cb = h('input', { type: 'checkbox' }), msg = h('p', { class: 'msg' });
    const b = h('button', { class: 'btn btn-plein', disabled: !d.formateur, onclick: async () => {
      if (!cb.checked) { msg.textContent = 'Cochez d\'abord la vérification ci-dessus.'; return; }
      b.disabled = true;
      try { await envoyerRetour('renvoi', s.id, JSON.stringify({ doc: k, a: d.formateur || '', email: mail })); fermerPanneau(); toast('Envoi confirmé. L\'e-mail part après le contrôle qualité : dans la minute ou, au plus tard, en moins de deux heures (du dimanche au jeudi, de 8 h à 19 h).'); aller(E.vue, !E.pile.length); }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, deja ? 'Oui, renvoyer à nouveau' : 'Oui, envoyer');
    vider(c);
    ajout(c, h('h2', {}, (deja ? '↻ Renvoyer' : '✉ Envoyer') + ' à l\'intervenant'), h('p', { class: 'chapo' }, [d.client, d.titre || s.id, periode(s)].filter(Boolean).join(' · ')),
      h('dl', { class: 'champs' }, [['Document', LIB_RENVOI[k]], ['Intervenant', d.formateur || '— non renseigné dans l\'application'],
        ['Adresse e-mail', mail || (it.length > 1 ? 'plusieurs fiches au Répertoire : le contrôle qualité choisira' : 'introuvable au Répertoire : l\'envoi sera bloqué par le contrôle qualité')],
        ['Déjà envoyé', deja ? 'oui, le ' + dateFr(deja, true) : 'non']].map(([x, y]) => [h('dt', {}, x), h('dd', {}, y)])),
      E.direct && it.length === 1 ? h('div', { class: 'puces' }, h('button', { class: 'btn btn-petit', onclick: () => corrigerFiche(it[0], () => renvoyer(s, k)) }, '✏️ Corriger ses coordonnées')) : null,
      deja ? h('div', { class: 'alerte orange' }, h('span', { class: 'pic' }, '⚠'), h('div', { class: 'txt' }, h('b', {}, 'Déjà envoyé le ' + dateFr(deja, true) + '.'), h('small', {}, 'Voulez-vous renvoyer à nouveau ?'))) : null,
      att ? h('div', { class: 'alerte orange' }, h('span', { class: 'pic' }, '⟳'), h('div', { class: 'txt' }, h('b', {}, 'Un renvoi est déjà demandé'), h('small', {}, 'le ' + dateFr(att.le, true) + (att.par ? ' par ' + att.par : '') + ' : il est en cours de traitement.'))) : null,
      auto ? h('div', { class: 'alerte bleu' }, h('span', { class: 'pic' }, 'ⓘ'), h('div', { class: 'txt' }, h('small', {}, auto))) : null,
      h('label', { class: 'case-v' }, cb, h('span', {}, 'J\'ai vérifié l\'intervenant, son adresse e-mail et la session : ce n\'est pas une erreur de frappe.')),
      h('p', { class: 'chapo' }, TXT_RENVOI),
      b, msg);
  }

  // ---------- v65 (27/12/2026) : dossier de clôture = rapport final + feuille de présence avec le cachet de l'école ----------
  // cloture.js est le même fichier que dans l'application de la direction. Rien ne part au partenaire d'ici : une personne télécharge et transmet.
  let cloLib = null, cloSceau = '';
  const cloPdf = () => window.jspdf && window.CRM_POLICE ? Promise.resolve() : cloLib = cloLib || new Promise((ok, ko) => { const x = h('script', { src: 'crm-pdf.js?v=' + VERSION_PORTAIL }); x.onload = () => ok(); x.onerror = () => { cloLib = null; x.remove(); ko(new Error('réessayez dans un instant')); }; document.head.append(x); });
  const cloA = {
    cls: 'btn btn-petit', logoEvi: 'logo_nuit.png', toast, libre, peutValider: s => dansPerim(sessionDe(s.id) || {}),
    logoClient: s => { const k = logoCle(s.client); return k && k !== 'evidencia' && LOGO_EXT[k] ? 'logos/' + k + '.' + LOGO_EXT[k] : ''; },
    telecharger: async (blob, nom) => { const url = URL.createObjectURL(blob), l = h('a', { href: url, download: nom }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast('📥 « ' + nom + ' » enregistré dans vos Téléchargements.'); },
    presences: sid => api('presences?session=eq.' + encodeURIComponent(sid) + '&select=id,jour,nom,prenom,poste&order=id.asc'),
    lire: async sid => (await api('p_feuilles?sid=eq.' + encodeURIComponent(sid) + '&select=data,n,par,le'))[0] || null,
    valider: (sid, data, n) => api('rpc/feuille_valider', { method: 'POST', body: JSON.stringify({ p_sid: sid, p_data: data, p_n: n }) }),
    cachet: async sid => cloSceau = cloSceau || await api('rpc/feuille_cachet', { method: 'POST', body: JSON.stringify({ p_sid: sid }) }),
    async jsPDF() { await cloPdf(); const P = window.CRM_POLICE, x = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape', compress: true }); x.addFileToVFS('N.ttf', P.r); x.addFont('N.ttf', 'N', 'normal'); x.addFileToVFS('B.ttf', P.b); x.addFont('B.ttf', 'N', 'bold'); return x; },
    rapport(s) {
      const f = rfDe(s.id), e = f ? rfEtat(f) : '', x = sessionDe(s.id);
      { const z = RX.fini(s.id), v = RX.source(s.id), tr = !!x && valEtape(x, 'rapport').v === 'Oui'; // version finale de Loudmila
        if (z) return { st: 'ok', lib: tr ? 'Transmis' : 'Prêt', txt: 'Rapport corrigé et final, par ' + z.final_par + (tr ? ' · déjà transmis au client' : ''), voir: () => RX.lireFinal(s.id), telecharger: () => RX.dlFinal(s.id) };
        if (v && !tr) return { st: 'wait', lib: 'À cocher', txt: 'Version finale déposée : Loudmila doit cocher « Rapport corrigé et final ».', voir: () => JM.ri2Go(s.id, 'def') };
        if (f && !tr && e === 'conf') return { st: 'wait', lib: 'En relecture', txt: 'Loudmila prépare la version finale. Attendez la coche « Rapport corrigé et final ».', voir: () => JM.ri2Go(s.id, 'def'), telecharger: () => rfPdf(f) }; }
      if (!f) return x && valEtape(x, 'rapport').v === 'Oui' ? { st: 'ok', lib: 'Transmis', txt: 'Transmis au partenaire, en dehors de l\'application.' } : { st: 'wait', lib: 'Attendu', txt: rapportsDe(s.id).length ? 'En préparation.' : 'Il sera conçu dès réception du rapport en ligne de l\'intervenant.' };
      const voir = () => ficheFinal(f.sid), telecharger = () => rfPdf(f);
      if (e === 'corr') return { st: 'bad', lib: 'À corriger', txt: 'Une nouvelle version est attendue : ne pas transmettre celle-ci.', voir };
      if (e === 'val') return { st: 'wait', lib: 'À valider', txt: 'Le rapport est prêt. Loudmila ou Hafida le déclare conforme avant l\'envoi.', voir, telecharger, avis: rfJuge() ? voir : null };
      return { st: 'ok', lib: e === 'trans' ? 'Transmis' : 'Conforme', txt: rfVirg(f.meta.taux) + ' % de satisfaction' + (e === 'trans' ? ' · déjà transmis au partenaire' : ''), voir, telecharger };
    }
  };
  function blocCloture(s) {
    const C = window.EVIDENCIA_CLOTURE, x = { ...s.data, id: s.id, debut: s.debut, fin: s.fin };
    return C && a('presences') && C.concernee(x, s.esp === 'mba') ? C.bloc(cloA, x) : null;
  }

  // ---------- v85 : modèles d'attestations et de certificats (attestations.js, chargé à la demande) ----------
  let modLib = null, MODELES = null;
  const modeles = async () => { if (!window.EVIDENCIA_MODELES) await (modLib = modLib || new Promise((ok, ko) => { const x = h('script', { src: 'attestations.js?v=' + VERSION_PORTAIL }); x.onload = () => ok(); x.onerror = () => { modLib = null; x.remove(); ko(new Error('réessayez dans un instant')); }; document.head.append(x); }));
    return MODELES = MODELES || window.EVIDENCIA_MODELES({ E, h, ajout, vider, toast, api, ouvrirPanneau, logoCle, LOGO_EXT, rangAttest, cibleAt, attModifiable, attRaison, envoyerAttest, ficheAttest, boutonNumeros, telechargerBlob: cloA.telecharger, auj, estOuarda }); };
  const genAttest = async (sid, propose) => { try { (await modeles()).ouvrir(sid, propose); } catch (e) { toast('Modèles indisponibles : ' + e.message); } };
  const pdfAttest = async (sid, cles) => { try { return await (await modeles()).generer(sid, cles); } catch (e) { toast('Génération impossible : ' + e.message); return false; } };

  // v86 : lien reçu par e-mail « #s-<session>~<modèle> » : la session s'ouvre sur le modèle proposé
  const lienSession = v => { const [id, mod] = String(v).split('~'); if (!sessionDe(id)) return false; ficheSession(id); if (mod && sessionDe(id).esp === 'fc' && a('attestations')) genAttest(id, mod); return true; };
  // v86 : le dossier de la session réunit documents, support, attestations et résultats
  function blocDossier(s) {
    if (s.esp !== 'fc') return null; const r = D(s), ic = { ok: '✓', todo: '!', part: '…', wait: '○' }, vers = t => () => { const e = [...$('p-corps').querySelectorAll('h3')].find(x => x.textContent.includes(t)); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const ligne = (st, titre, sous, ...b) => h('div', { class: 'doc-l ' + st }, h('span', { class: 'ic ' + st }, ic[st]), h('div', { class: 'tx' }, h('b', {}, titre), h('small', {}, sous.filter(x => typeof x === 'string').join(' · ')), sous.filter(x => x && typeof x !== 'string')), h('div', { class: 'res-btn' }, b));
    const sp = r.R.sp, fSp = fichiersDe(s, 'sp'), at = a('attestations') ? rangAttest(s.id) : null, num = at ? at.tousAp.filter(x => !x.ann && x.ref) : [], gen = num.filter(x => x.gen).length, nR = rapportsDe(s.id).length, nE = (E.evals || []).filter(x => x.session === s.id).length, apres = (s.fin || s.debut) < auj();
    const noms = { classique: 'attestation n° 1', arche_attestation: 'attestation n° 6', laureat: 'attestation n° 7', ruban: 'certificat n° 4', arche: 'certificat n° 5' };
    return h('section', { class: 'dossier-s', 'aria-label': 'Dossier de la session' }, h('h3', {}, '📁 Dossier de la session'), h('div', { class: 'doc-lignes' },
      ligne(r.faits >= r.total ? 'ok' : Object.values(r.R).some(x => x.st === 'todo') ? 'todo' : 'part', 'Documents', [r.faits + ' sur ' + r.total + ' à jour', listeFichiers(s, 'fp')], h('button', { class: 'btn btn-petit', onclick: vers('Documents et envois') }, 'Voir')),
      ligne(fSp.length || sp.st === 'ok' ? 'ok' : sp.st === 'na' ? 'wait' : sp.st, 'Support de formation', [fSp.length ? null : sp.txt, listeFichiers(s, 'sp')], boutonDeposer(s, 'sp')),
      at ? ligne(['env', 'recu'].includes(at.st) || (num.length && gen === num.length) ? 'ok' : num.length ? 'part' : 'wait', 'Attestations et certificats', [at.d.modele ? 'Modèle choisi : ' + noms[at.d.modele] : 'Modèle à choisir', num.length ? num.length + ' numéro(s), ' + gen + ' document(s) généré(s)' : at.refs ? 'Numéros : ' + at.refs : 'Aucun numéro attribué'], h('button', { class: 'btn btn-petit btn-plein', onclick: () => genAttest(s.id) }, 'Modèle et génération'), num.length ? h('button', { class: 'btn btn-petit', onclick: async e => { const b = e.currentTarget; b.disabled = true; await pdfAttest(s.id); b.disabled = false; } }, '⇩ PDF HD') : null) : null,
      ligne(['todo', 'part', 'wait'].find(k => [r.R.rp.st, r.R.ev.st].includes(k)) || 'ok', 'Rapport et évaluations', [r.R.rp.st === 'na' && !nR ? null : nR && r.R.rp.st !== 'ok' ? 'Rapport de l\'intervenant reçu' : r.R.rp.txt, nE ? nE + ' évaluation(s) reçue(s)' : r.R.ev.st === 'na' ? null : r.R.ev.txt], h('button', { class: 'btn btn-petit', onclick: vers('Résultats') }, 'Voir'))));
  }

  function ficheSession(id) {
    const s = sessionDe(id); if (!s) return;
    const d = s.data, c = vider($('p-corps')), r = D(s), peut = dansPerim(s);
    ajout(c, h('div', { class: 'tete-fiche' }, logo(d.client), h('div', {}, h('small', {}, d.client || ''), h('h2', {}, d.titre || s.id))),
      h('div', { class: 'puces' }, h('span', { class: 'etat', style: { background: coulSession(s), color: '#fff' } }, s.esp === 'mba' ? 'MBA Corporate' : s.pf ? 'Portefeuille ' + s.pf : 'Hors portefeuille'), puce(s), d.statut ? h('span', { class: 'etat gris' }, d.statut) : null,
        h('button', { class: 'btn btn-petit', onclick: () => { E.fil = { a: 'tous', sess: s.id }; fermerPanneau(); aller('messages'); } }, '💬 Écrire à l\'équipe sur cette session')));
    if (!peut) ajout(c, h('div', { class: 'alerte bleu' }, h('span', { class: 'pic' }, '👁'), h('div', { class: 'txt' }, h('b', {}, 'Consultation'), h('small', {}, E.total ? 'Cette session relève de l\'autre espace (formation continue ou MBA Corporate) : vous voyez tout, sans pouvoir la modifier.' : 'Cette session est suivie par un autre portefeuille : vous voyez tout, sans pouvoir la modifier.'))));
    ajout(c, blocDossier(s));
    ajout(c, blocCloture(s));
    ajout(c, blocEtapes(s));
    ajout(c, h('h3', { style: { marginTop: '18px' } }, '📨 Documents et envois', h('span', { class: 'nb' }, r.faits + '/' + r.total)),
      h('div', { class: 'doc-lignes' }, DOCS.filter(([k]) => r.R[k].st !== 'na').map(([k, lib]) => { const att = renvoiEnAttente(s, k); let ed = null;
        const ligne = h('div', { class: 'doc-l ' + r.R[k].st },
          h('span', { class: 'ic ' + r.R[k].st }, ICO[r.R[k].st]), h('div', { class: 'tx' }, h('b', {}, lib), h('small', {}, r.R[k].txt), att ? h('small', { class: 'att' }, '⟳ Renvoi demandé le ' + dateFr(att.le, true) + (att.par ? ' par ' + att.par : '') + (att.ici ? (E.direct ? ' · contrôle qualité puis envoi' : ' · remonte à la prochaine synchronisation') : ' · contrôle qualité puis envoi')) : null,
            !att && renvoiBloque(s, k) ? h('small', { class: 'att' }, '⚠ Renvoi bloqué par le contrôle qualité : ' + renvoiBloque(s, k).bloque) : null,
            dernierRenvoi(s, k) ? h('small', {}, '↻ Dernier renvoi le ' + dateFr(dernierRenvoi(s, k).le, true) + (dernierRenvoi(s, k).par ? ' (demandé par ' + dernierRenvoi(s, k).par + ')' : '')) : null,
            GENRE[k] ? listeFichiers(s, k) : null),
          h('span', { class: 'etat ' + { ok: 'vert', todo: 'rouge', part: 'bleu', wait: 'gris' }[r.R[k].st] }, r.R[k].lib || { ok: '✓ Fait', todo: 'En retard', part: 'En cours', wait: 'Prévu' }[r.R[k].st]),
          h('span', { class: 'acts-doc' }, k === 'at' ? null : boutonMarquer(s, k),
            (DOC_MARQ[k] || []).some(x => peutMarquer(s, x)) ? h('button', { class: 'btn btn-petit', title: 'Choisir une autre date ou corriger une date', onclick: () => { if (ed) { ed.remove(); ed = null; } else ligne.append(ed = editeurDates(s, k)); } }, '📅 Dates') : null,
            boutonDeposer(s, k),
            peutRenvoyer(s, k) ? h('button', { class: 'btn btn-petit', onclick: () => renvoyer(s, k) }, dejaEnvoye(s, k) ? '↻ Renvoyer' : k === 'sp' ? '✉ Relancer' : '✉ Envoyer') : null));
        return ligne; })),
      h('p', { class: 'chapo' }, 'Les envois partent automatiquement de l\'application (adresse de la direction). « Envoyer » et « Renvoyer » servent en plus, à la main, avec votre confirmation : un document envoyé à la main ne repart pas en double. « Marquer » note un envoi ou une réception faits en dehors ; « Dates » permet de choisir un autre jour ou de corriger.'));
    ajout(c, blocResultats(s));
    ajout(c, blocAttestations(s));
    const ch = [['Référence', d.ref || s.id], ['Dates', periode(s)], ['Lieu', d.lieu], ['Intervenant', d.formateur], ['Coordinateur', d.coord], ['Parcours', d.parcours], ['Nombre d\'apprenants', d.nbapp],
      ['Chargé(e) de compte', s.pf || (s.esp === 'mba' ? 'MBA Corporate' : 'Hors portefeuille')], ['Statut', d.statut], ['Remise des documents', d.docs], ['Documents préparés', d.prep], ['Logistique validée', d.logist],
      ['Rapport rédigé', d.rapred], ['Date d\'envoi du rapport', d.daterap ? dateFr(d.daterap, true) : ''], ['1re attestation', d.attdeb], ['Dernière attestation', d.attfin], ['Date d\'envoi des attestations', d.dateatt ? dateFr(d.dateatt, true) : ''],
      ['N° devis', d.devis], ['N° BC', d.bcnum], ['N° facture', d.facture], ['Date de facture', d.datefact ? dateFr(d.datefact, true) : ''], ['Réglée', d.regle], ['Observations', d.obs]];
    const modifs = champsEnAttente(s);
    ajout(c, h('div', { class: 'bloc-titre' }, h('h3', {}, '📋 Fiche'), peut ? h('button', { class: 'btn btn-petit btn-plein', onclick: () => modifierFiche(id) }, '✏️ Modifier la fiche') : null),
      modifs.length ? h('p', { class: 'att' }, (E.direct ? '✓ Modification enregistrée, visible par toute l\'équipe : ' : '⟳ Modification en attente de synchronisation : ') + [...new Set(modifs.flatMap(m => Object.keys(m)))].map(k => LIB_CHAMP[k] || k).join(', ')) : null, h('dl', { class: 'champs' }, ch.filter(x => x[1] != null && x[1] !== '').map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])));
    ajout(c, blocLogi(s));
    if (E.lt && a('taches') && peut) ajout(c, h('div', { class: 'puces', style: { marginTop: '12px' } }, h('button', { class: 'btn btn-petit', 'data-ts': '1', onclick: () => formTache({ sess: id }) }, '✅ Confier une tâche sur cette session')));
    const taches = E.taches.filter(t => t.data.sess === id);
    if (taches.length) ajout(c, h('h3', {}, '✅ Tâches liées', h('span', { class: 'nb' }, taches.length)), h('div', { class: 'liste' }, taches.map(t => carteTache(t, true))));
    // Échanges de l'équipe sur la session
    const M = E.msgs.filter(m => m.sess === id).slice().reverse();
    ajout(c, h('h3', { style: { marginTop: '16px' } }, '💬 Échanges sur cette session', h('span', { class: 'nb' }, M.length)),
      M.length ? h('div', { class: 'fil-msg' }, M.map(carteMsg)) : h('p', { class: 'vide' }, 'Aucun échange pour l\'instant.'),
      composeur({ a: 'tous', sess: id }, () => ficheSession(id)));
    marquerLu(M.filter(m => m.de !== E.profil.cle).map(m => 'msg:' + m.id)).then(lateral).catch(() => {});
    const rem = (d.remarques || []).map(x => h('div', { class: 'histo' }, h('small', {}, dateFr(x.le, true)), x.quoi));
    const att = E.retours.filter(x => x.type === 'remarque' && x.cible === id && !x.traite && !(d.remarques || []).some(y => y.rid === x.id)).map(x =>
      h('div', { class: 'histo' }, h('small', {}, dateFr(x.cree, true) + ' · en attente d\'intégration dans l\'application'), x.texte));
    ajout(c, h('h3', { style: { marginTop: '16px' } }, '🕘 Historique (remarques ajoutées à la fiche)'), rem.length || att.length ? [...att, ...rem.reverse()] : h('p', { class: 'vide' }, 'Aucune remarque.'));
    const ta = h('textarea', { maxlength: '1000', placeholder: 'Remarque à inscrire dans l\'historique de la session (dans l\'application)' });
    const b = h('button', { class: 'btn', onclick: async () => {
      const t = ta.value.trim(); if (!t) return toast('Écrivez d\'abord votre remarque.');
      b.disabled = true;
      try { await envoyerRetour('remarque', id, t); toast('Remarque enregistrée.'); ficheSession(id); }
      catch (e) { toast('Échec : ' + e.message); b.disabled = false; }
    } }, 'Ajouter à l\'historique');
    ajout(c, h('label', {}, 'Nouvelle remarque', ta), b);
    PAN.prochain = () => ficheSession(id); ouvrirPanneau();
  }

  // ---------- Suivi des documents et des envois ----------
  function vDocuments(c) {
    if (SC() !== 'mba') return EC().vue(c, 'documents'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    const o = E.docs, aj = auj(), dl = new Date(aj + 'T12:00:00'), lundi = ajoutJours(aj, -((dl.getDay() + 6) % 7));
    // Semaine de travail : du dimanche au samedi (comme dans l'application)
    const dim = ajoutJours(aj, -dl.getDay()), sam = ajoutJours(dim, 6), dim2 = ajoutJours(dim, 7), sam2 = ajoutJours(dim, 13);
    void lundi;
    const base = filtrerPf(E.sessions.filter(s => !exclue(s) && s.esp === 'fc'), E.filtres.pf);
    const T = {
      sem: ['Cette semaine', base.filter(s => s.debut <= sam && (s.fin || s.debut) >= dim), 'du ' + dateFr(dim) + ' au ' + dateFr(sam, true)],
      proch: ['Semaine prochaine', base.filter(s => s.debut >= dim2 && s.debut <= sam2), 'du ' + dateFr(dim2) + ' au ' + dateFr(sam2, true)],
      fin: ['Terminées · à récupérer', base.filter(s => (s.fin || s.debut) < aj && s.debut >= '2026-11-01' && D(s).reste).reverse(), 'sessions finies dont un document manque'],
      j30: ['30 prochains jours', base.filter(s => s.debut > aj && s.debut <= ajoutJours(aj, 30)), 'du ' + dateFr(ajoutJours(aj, 1)) + ' au ' + dateFr(ajoutJours(aj, 30), true)]
    };
    const tous = [...new Set(Object.values(T).flatMap(x => x[1]))];
    const enCoursS = T.sem[1], aFaire = tous.filter(s => D(s).reste);
    entete(c, 'Suivi des documents', 'Vos sessions en un coup d\'œil : ce qui est parti aux intervenants, ce qui reste à recevoir et la prochaine action. Cliquez sur une ligne pour ouvrir la fiche.');
    ajout(c, pucesPf(E.filtres.pf, E.sessions.filter(s => !exclue(s) && s.esp === 'fc' && (s.fin || s.debut) >= ajoutJours(aj, -30)), v => { E.filtres.pf = v; aller('documents', !E.pile.length); }));
    ajout(c, h('div', { class: 'kpis' }, kpi(enCoursS.length, 'sessions cette semaine', () => { o.tab = 'sem'; aller('documents', !E.pile.length); }),
      kpi(T.proch[1].length, 'semaine prochaine', () => { o.tab = 'proch'; aller('documents', !E.pile.length); }),
      (n => kpi(n, 'envois aux intervenants en retard', () => { o.todo = true; aller('documents', !E.pile.length); }, n ? 'urgent' : 'ok'))(tous.filter(s => s.debut >= aj && D(s).R.j7.st === 'todo').length), // v46 : délai dépassé seulement
      kpi(T.fin[1].length, 'dossiers à compléter (sessions finies)', () => { o.tab = 'fin'; aller('documents', !E.pile.length); }, T.fin[1].some(s => D(s).todo) ? 'urgent' : T.fin[1].length ? '' : 'ok')));
    ajout(c, h('div', { class: 'onglets' }, Object.entries(T).map(([k, [lib, L]]) => { const n = L.filter(s => D(s).todo).length;
      return h('button', { class: 'chip' + (o.tab === k ? ' actif' : ''), onclick: () => { o.tab = k; aller('documents', !E.pile.length); } }, lib, h('small', {}, L.length), n ? h('span', { class: 'rouge' }, n + ' en retard') : null); })));
    // Envois faits et prévus de la période
    const [lib, L, sous] = T[o.tab];
    const faits = [], prevus = [];
    for (const s of L) { const x = s.data, r = D(s);
      for (const [cle, l] of [['j7env', 'E-mail J-7'], ['fpenv', 'Feuille de présence'], ['qrenv', 'QR évaluation'], ['rpenv', 'Lien du rapport'], ['spenv', 'Rappel du support']]) if (x[cle]) faits.push([x[cle], l, s]);
      if (r.R.j7.st === 'wait' || r.R.j7.st === 'todo') prevus.push([r.R.j7.st === 'todo' ? aj : ajoutJours(s.debut, -7), 'E-mail J-7', s, r.R.j7.st]);
      if (r.R.rp.st === 'wait' && r.ph !== 'apres') prevus.push([s.fin || s.debut, 'Lien du rapport', s, 'wait']); }
    faits.sort((x, y) => y[0].localeCompare(x[0])); prevus.sort((x, y) => x[0].localeCompare(y[0]));
    const lEnv = (dt, l, s, st) => h('div', { class: 'alerte ' + (st === 'todo' ? 'rouge' : 'bleu'), onclick: () => ficheSession(s.id) }, h('span', { class: 'pic' }, st === 'todo' ? '!' : st === 'wait' ? '○' : '✓'),
      h('div', { class: 'txt' }, h('b', {}, l), h('small', {}, (s.data.client || '') + ' · ' + (s.data.formateur || 'intervenant à renseigner'))), h('span', { class: 'quand' }, st === 'todo' ? 'à envoyer' : dateFr(dt)));
    ajout(c, h('p', { class: 'chapo' }, h('b', {}, lib), ' · ' + sous));
    ajout(c, h('div', { class: 'deux' },
      h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, '✓ Envois faits', h('span', { class: 'nb' }, faits.length))), faits.length ? faits.slice(0, 12).map(x => lEnv(...x)) : h('p', { class: 'vide' }, 'Aucun envoi enregistré.')),
      h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h3', {}, '○ Envois prévus', h('span', { class: 'nb' }, prevus.length))), prevus.length ? prevus.slice(0, 12).map(x => lEnv(...x)) : h('p', { class: 'vide' }, 'Rien de prévu sur cette période.'))));
    // Tableau par session
    const q = h('input', { type: 'search', placeholder: 'Rechercher un partenaire, une formation, un intervenant…', value: o.q });
    const cb = h('input', { type: 'checkbox', checked: o.todo });
    const zone = h('div', { class: 'defile' });
    const maj = () => {
      o.q = q.value; o.todo = cb.checked; const t = nrm(o.q);
      const M = L.filter(s => (!o.todo || D(s).reste) && (!t || nrm([s.id, s.data.titre, s.data.client, s.data.formateur].join(' ')).includes(t)));
      const lignes = []; let jour = '';
      for (const s of M) {
        if (s.debut !== jour) { jour = s.debut; const d = new Date(jour + 'T12:00:00'); lignes.push(h('tr', { class: 'jour' }, h('td', { colspan: String(DOCS.length + 3) }, JOURS_L[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS_L[d.getMonth()]))); }
        const r = D(s);
        lignes.push(h('tr', { onclick: () => ficheSession(s.id) },
          h('td', {}, h('b', {}, dCourt(s.debut)), h('span', { class: 'ic-d' }, r.ph === 'apres' ? 'finie ' + (r.e < 0 ? 'il y a ' + (-r.e) + ' j' : '') : r.ph === 'pendant' ? 'en cours' : 'dans ' + r.d + ' j')),
          h('td', {}, h('div', { class: 'sess-c' }, logo(s.data.client), h('div', {}, h('b', {}, s.data.client || '—'), h('small', {}, s.data.titre || s.id), h('small', {}, '👤 ' + (s.data.formateur || 'intervenant à renseigner'))))),
          DOCS.map(([k]) => h('td', { title: r.R[k].txt }, h('span', { class: 'ic ' + r.R[k].st }, ICO[r.R[k].st]))),
          h('td', {}, r.action ? h('span', { class: 'action' + (r.todo ? '' : ' calme') }, r.action) : h('span', { class: 'action ok' }, r.faits === r.total ? '✓ Dossier complet' : 'Rien à faire pour l\'instant'))));
      }
      vider(zone).append(M.length ? h('table', { class: 'docs-tab' }, h('thead', {}, h('tr', {}, h('th', {}, 'Date'), h('th', {}, 'Session'), DOCS.map(([, l]) => h('th', {}, l.replace(' de l\'intervenant', '').replace(' à chaud', ''))), h('th', {}, 'Prochaine action'))), h('tbody', {}, lignes)) : h('p', { class: 'vide' }, 'Aucune session.'));
    };
    q.addEventListener('input', maj); cb.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'outils' }, q, h('label', { class: 'case' }, cb, 'Seulement les sessions avec quelque chose à faire')), zone,
      h('div', { class: 'legende' }, [['ok', 'fait'], ['todo', 'en retard'], ['part', 'à faire ou en cours, dans les délais'], ['wait', 'prévu plus tard'], ['na', 'non concerné']].map(([k, l]) => h('span', {}, h('span', { class: 'ic ' + k }, ICO[k]), l)))));
    maj();
  }

  // ---------- Planning ----------
  // v10 : « Mon planning » = mes sessions (mon portefeuille, mes tâches, mes actions de poste) + mes échéances
  function mesSessions() {
    const ids = new Set(mesTaches().filter(t => !estFini(t) && t.data.sess).map(t => t.data.sess)), lim = ETAPES_POSTE[E.profil.cle];
    return E.sessions.filter(s => !exclue(s) && (ids.has(s.id) || (monPf() ? s.pf === monPf() : dansPerim(s) && (!lim || lim.some(k => !etapeOk(s, k) && valEtape(s, k).v !== 'N/A') && (s.fin || s.debut) <= auj() || !lim))));
  }
  function vMonPlanning(c) {
    const aj = auj(), M = mesSessions(), avenir = M.filter(s => (s.fin || s.debut) >= aj), ech = mesTaches().filter(t => !estFini(t) && echTache(t)).sort((x, y) => echTache(x).localeCompare(echTache(y)));
    entete(c, 'Mon planning', 'ⓘ ' + (monPf() ? 'Les sessions de votre portefeuille (' + monPf() + ')' : ETAPES_POSTE[E.profil.cle] ? 'Les sessions où il vous reste une action (présence, rapport)' : 'Les sessions dont vous assurez le suivi') + ', celles liées à vos tâches, et vos échéances. L\'agenda de toute l\'école est dans « Planning commun ».', 'Mon espace');
    ajout(c, h('div', { class: 'kpis' }, kpi(avenir.filter(enCours).length, 'en cours'), kpi(avenir.filter(s => s.debut > aj && s.debut <= ajoutJours(aj, 7)).length, 'dans les 7 jours'), kpi(avenir.filter(s => D(s).todo).length, 'avec un délai dépassé', null, avenir.some(s => D(s).todo) ? 'urgent' : 'ok'), kpi(ech.length, 'échéance(s) de tâches', 'taches')));
    E.planListe = M; vPlanning(c, true); E.planListe = null;
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h2', {}, '📌 Mes prochaines échéances')),
      ech.length ? h('div', { class: 'tab-sessions' }, ech.slice(0, 15).map(t => { const s = t.data.sess && sessionDe(t.data.sess), n = ecart(echTache(t));
        return h('div', { class: 'ls', style: { borderLeftColor: n < 0 ? '#D63A2F' : '#38B6FF' }, onclick: () => s ? ficheSession(s.id) : aller('taches') }, h('div', { class: 'dt' }, dateFr(echTache(t)), h('small', {}, n < 0 ? 'en retard' : n === 0 ? 'aujourd\'hui' : 'dans ' + n + ' j')), h('div', { class: 'ti' }, h('div', { class: 'titre-s' }, '✅ ' + (t.data.titre || t.id)), h('div', { class: 'sous-t' }, s ? (s.data.client || '') + ' · ' + (s.data.titre || '') : 'Tâche')), h('div', { class: 'et' }), h('div', { class: 'prog' })); }))
        : h('p', { class: 'vide' }, 'Aucune échéance en cours.')),
      h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h2', {}, '📚 Mes sessions en cours et à venir'), h('span', { class: 'nb' }, avenir.length)), tableSessions(avenir)));
  }
  // ---------- Recherche dans le planning (22/12/2026) : client, thème, intervenant ou date ----------
  // Moteur de recherche du planning (22/12/2026), identique dans l'application de la direction et sur le site de l'équipe.
  // Entrée : texte libre (client, thème, intervenant, lieu, date) + jour choisi (AAAA-MM-JJ) + sessions {id, client, alias, titre, formateur, lieu, parcours, debut, fin}.
  const PLQ = (() => {
    const nz = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’']/g, ' ');
    const MOIS = { janvier: 1, janv: 1, jan: 1, fevrier: 2, fevr: 2, fev: 2, mars: 3, avril: 4, avr: 4, mai: 5, juin: 6, juillet: 7, juil: 7, aout: 8, septembre: 9, sept: 9, octobre: 10, oct: 10, novembre: 11, nov: 11, decembre: 12, dec: 12 };
    const NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const VIDES = new Set('le la les l un une du de des d en a au aux et ou chez pour sur par avec dans session sessions formation formations client partenaire theme date'.split(' '));
    const JOURS = /\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/g;
    const p2 = n => String(n).padStart(2, '0'), iso = (y, m, d) => y + '-' + p2(m) + '-' + p2(d);
    const dernier = (y, m) => new Date(y, m, 0).getDate(), dJs = x => new Date(x + 'T12:00:00'), deJs = d => iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const plus = (x, n) => { const d = dJs(x); d.setDate(d.getDate() + n); return deJs(d); };
    const an = y => !y ? 0 : +y < 100 ? 2000 + +y : +y, bon = (d, m) => m >= 1 && m <= 12 && d >= 1 && d <= dernier(2028, m);
    const M = '(' + Object.keys(MOIS).sort((a, b) => b.length - a.length).join('|') + ')', Y = '(?:\\s+(20[2-3]\\d))?';
    const SEP = '\\s*(?:au|et|a|-|–)\\s*', FIN = '(?![\\w/])', DEB = '(?<![\\w/.])';
    // Chaque forme rend {d1, m1, d2, m2, y1, y2} ; une année absente vaut 0 (toutes les années)
    const FORMES = [
      [/(?<!\d)(20[2-3]\d)-(\d\d?)-(\d\d?)(?!\d)/, r => [+r[3], +r[2], +r[3], +r[2], +r[1], +r[1]]],
      [new RegExp(DEB + '(\\d\\d?)[/.](\\d\\d?)(?:[/.](\\d{4}|\\d\\d))?' + SEP + '(\\d\\d?)[/.](\\d\\d?)(?:[/.](\\d{4}|\\d\\d))?' + FIN), r => [+r[1], +r[2], +r[4], +r[5], an(r[3] || r[6]), an(r[6] || r[3])]],
      [new RegExp(DEB + '(\\d\\d?)' + SEP + '(\\d\\d?)[/.](\\d\\d?)(?:[/.](\\d{4}|\\d\\d))?' + FIN), r => [+r[1], +r[3], +r[2], +r[3], an(r[4]), an(r[4])]],
      [new RegExp(DEB + '(\\d\\d?)-(\\d\\d?)-(\\d{4}|\\d\\d)' + FIN), r => [+r[1], +r[2], +r[1], +r[2], an(r[3]), an(r[3])]],
      [new RegExp(DEB + '(\\d\\d?)[/.](\\d\\d?)(?:[/.](\\d{4}|\\d\\d))?' + FIN), r => [+r[1], +r[2], +r[1], +r[2], an(r[3]), an(r[3])]],
      [new RegExp('\\b(\\d\\d?)(?:er)?\\s+' + M + '\\b' + Y + SEP + '(\\d\\d?)(?:er)?\\s+' + M + '\\b\\.?' + Y), r => [+r[1], MOIS[r[2]], +r[4], MOIS[r[5]], an(r[3] || r[6]), an(r[6] || r[3])]],
      [new RegExp('\\b(\\d\\d?)(?:er)?' + SEP + '(\\d\\d?)\\s+' + M + '\\b\\.?' + Y), r => [+r[1], MOIS[r[3]], +r[2], MOIS[r[3]], an(r[4]), an(r[4])]],
      [new RegExp('\\b(\\d\\d?)(?:er)?\\s+' + M + '\\b\\.?' + Y), r => [+r[1], MOIS[r[2]], +r[1], MOIS[r[2]], an(r[3]), an(r[3])]],
      [new RegExp('\\b' + M + '\\b\\.?' + Y), r => [1, MOIS[r[1]], 31, MOIS[r[1]], an(r[2]), an(r[2])]],
      [/(?<![\w\/.-])(20[2-3]\d)(?![\w\/.-])/, r => [1, 1, 31, 12, +r[1], +r[1]]]];
    // Lit une date dans le texte. Rend null, ou { reste, iv(année) → [début, fin], an, lib }
    function lire(q, jour) {
      let t = nz(q); const dim = plus(jour, -dJs(jour).getDay()), fixe = (a, b) => ({ iv: () => [a, b], an: +a.slice(0, 4) });
      const m0 = jour.slice(0, 7) + '-01', ms = plus(plus(m0, 31).slice(0, 7) + '-01', 0), bout = x => iso(+x.slice(0, 4), +x.slice(5, 7), dernier(+x.slice(0, 4), +x.slice(5, 7)));
      for (const [re, a, b] of [[/\bapres[ -]demain\b/, plus(jour, 2)], [/\bdemain\b/, plus(jour, 1)], [/\baujourd ?hui\b/, jour], [/\bhier\b/, plus(jour, -1)],
        [/\bcette semaine\b/, dim, plus(dim, 6)], [/\bsemaine (?:prochaine|suivante)\b/, plus(dim, 7), plus(dim, 13)], [/\bsemaine (?:derniere|passee)\b/, plus(dim, -7), plus(dim, -1)],
        [/\bce mois(?:[ -]ci)?\b/, m0, bout(m0)], [/\bmois (?:prochain|suivant)\b/, ms, bout(ms)]]) if (re.test(t)) return { reste: t.replace(re, ' '), ...fixe(a, b || a), jour: !b };
      for (const [re, f] of FORMES) { const r = re.exec(t); if (!r) continue; const [d1, m1, d2, m2, y1, y2] = f(r); if (!bon(d1, m1) || !(d2 === 31 || bon(d2, m2))) continue;
        const iv = y => { const a = y1 || y, b = y2 || (m2 < m1 ? a + 1 : a); return [iso(a, m1, Math.min(d1, dernier(a, m1))), iso(b, m2, Math.min(d2, dernier(b, m2)))]; };
        return { reste: (t.slice(0, r.index) + ' ' + t.slice(r.index + r[0].length)).replace(JOURS, ' '), iv, an: y1, jour: d1 === d2 && m1 === m2 }; }
      return null;
    }
    const mots = t => { const L = nz(t).split(/[^a-z0-9]+/).filter(Boolean), u = L.filter(w => !VIDES.has(w)); return u.length ? u : L; };
    const dans = (s, d) => { if (!s.debut) return false; const f = s.fin && s.fin > s.debut ? s.fin : s.debut, y0 = d.an || +s.debut.slice(0, 4) - 1, y1 = d.an || +f.slice(0, 4);
      for (let y = y0; y <= y1; y++) { const [a, b] = d.iv(y); if (s.debut <= b && f >= a) return true; } return false; };
    function ecart(a, b, max) { if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
    function foin(s) { const c = nz([s.client, s.alias].join(' ')), t = nz([s.client, s.alias, s.titre, s.formateur, s.lieu, s.parcours].join(' ')); return { t, w: t.split(/[^a-z0-9]+/).filter(Boolean), c: c.split(/[^a-z0-9]+/).filter(Boolean), id: nz(s.id).replace(/[^a-z0-9]/g, '') }; }
    const juste = (T, h) => T.every(t => /^\d+$/.test(t) ? h.w.includes(t) : t.length < 3 ? h.w.some(w => w.startsWith(t)) : h.t.includes(t));
    const proche = (T, h) => T.every(t => juste([t], h) || t.length >= 5 && !/\d/.test(t) && (h.c.some(w => w.length >= 5 && ecart(t, w, 2) <= 2) || h.w.some(w => w.length >= 5 && ecart(t, w, 2) <= (t.length >= 8 ? 2 : 1))));
    // Résultat : { L: sessions trouvées (à venir d'abord), n1: nombre à venir, date: [début, fin] ou null, jour, approx, voisines }
    function chercher(q, choisi, sessions, jour) {
      q = String(q || '').trim(); if (!q && !choisi) return null;
      const lu = choisi ? null : lire(q, jour), d = choisi ? { reste: q, iv: () => [choisi, choisi], an: +choisi.slice(0, 4), jour: true } : lu;
      const T = mots(q), R = d ? mots(d.reste).filter(w => !VIDES.has(w)) : T, H = sessions.map(s => [s, foin(s)]), idq = nz(q).replace(/[^a-z0-9]/g, '');
      const tri = L => { const f = s => s.fin && s.fin > s.debut ? s.fin : s.debut || '', av = L.filter(s => !s.debut || f(s) >= jour).sort((x, y) => (x.debut || '9').localeCompare(y.debut || '9')), ap = L.filter(s => s.debut && f(s) < jour).sort((x, y) => y.debut.localeCompare(x.debut)); return [av.concat(ap), av.length]; };
      let approx = false, L = H.filter(([s, h]) => d && dans(s, d) && juste(R, h) || !choisi && T.length && juste(T, h) || idq.length >= 5 && /[a-z]/.test(idq) && /\d/.test(idq) && h.id.includes(idq)).map(x => x[0]);
      if (!L.length && R.length) { L = H.filter(([s, h]) => (!d || dans(s, d)) && proche(R, h)).map(x => x[0]); approx = L.length > 0; }
      let date = null; if (d) { const y = +jour.slice(0, 4), C = d.an ? [d.iv(d.an)] : [y - 1, y, y + 1].map(d.iv); date = C.sort((a, b) => Math.abs(dJs(a[0]) - dJs(jour)) - Math.abs(dJs(b[0]) - dJs(jour)))[0]; }
      let voisines = []; if (!L.length && date) { const base = H.filter(([s, h]) => s.debut && (!R.length || juste(R, h))).map(x => x[0]).sort((x, y) => x.debut.localeCompare(y.debut)); const av = base.filter(s => s.debut < date[0]).slice(-1), ap = base.filter(s => s.debut > date[1]).slice(0, 1); voisines = av.concat(ap); }
      const [LL, n1] = tri(L); return { L: LL, n1, date, jour: !!(d && d.jour), approx, voisines };
    }
    const dateL = x => { const d = dJs(x); return ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][d.getDay()] + ' ' + d.getDate() + ' ' + NOMS[d.getMonth()] + ' ' + d.getFullYear(); };
    // Phrase d'état affichée sous la barre
    function phrase(r, total) {
      const n = r.L.length, s = n > 1 ? 's' : '', per = r.date ? (r.date[0] === r.date[1] ? 'le ' + dateL(r.date[0]) : 'du ' + dateL(r.date[0]) + ' au ' + dateL(r.date[1])) : '';
      if (!n) return per ? 'Aucune session ' + per + (r.voisines.length ? '. Les plus proches :' : '.') : 'Aucune session trouvée. Essayez une partie du nom du client, un mot du thème ou une date (22/12).';
      return (r.approx ? 'Pas de correspondance exacte. ' + n + ' résultat' + s + ' proche' + s : n + ' session' + s + ' trouvée' + s) + ' · ' + r.n1 + ' à venir ou en cours, ' + (n - r.n1) + ' passée' + (n - r.n1 > 1 ? 's' : '');
    }
    return { chercher, phrase, lire, dateL };
  })();
  // La barre est un seul élément conservé d'un affichage à l'autre : le texte saisi et le curseur ne sautent pas pendant les synchronisations
  const RP = { q: '', d: '', sid: '', plus: false, el: null, mien: false };
  const rpSess = s => ({ id: s.id, client: s.data.client, alias: logoCle(s.data.client) || '', titre: s.data.titre, formateur: s.data.formateur, lieu: s.data.lieu, parcours: s.data.parcours, debut: s.debut, fin: s.fin });
  const rpBase = L => L.filter(s => !/^(DEMO|TEST)/i.test(s.id) && !/\bTEST\b/.test(s.data.titre || ''));
  const rpCherche = mien => PLQ.chercher(RP.q, RP.d, rpBase(mien ? mesSessions() : E.tout).map(rpSess), auj());
  function rpBarre(mien) {
    RP.mien = !!mien;
    if (!RP.el) {
      const q = h('input', { id: 'rp-q', type: 'text', inputmode: 'search', enterkeyhint: 'search', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Rechercher une session par client, thème, intervenant ou date', placeholder: 'Client, thème, intervenant ou date (ex. AGB, management, 22/12)' });
      const d = h('input', { id: 'rp-d', type: 'date', min: '2020-01-01', max: '2039-12-31', 'aria-label': 'Choisir une date' });
      q.addEventListener('input', () => { RP.q = q.value; RP.sid = ''; RP.plus = false; rpMaj(); });
      q.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); rpEffacer(); } if (e.key === 'Enter') { e.preventDefault(); rpPremier(); } });
      d.addEventListener('change', () => { if (d.value && d.value < '2020') return; RP.d = d.value; RP.sid = ''; RP.plus = false; if (d.value) { d.blur(); rpMois(d.value); } else rpMaj(); });
      RP.el = h('div', { class: 'rp', role: 'search' }, h('div', { class: 'rp-l' }, h('span', { class: 'rp-ic', 'aria-hidden': 'true' }, '🔎'), q, h('label', { class: 'rp-dl' }, h('span', {}, 'Date'), d),
        h('button', { type: 'button', class: 'btn btn-petit rp-x', onclick: rpEffacer }, '✕ Effacer')), h('div', { class: 'rp-res' }));
    }
    RP.el.querySelector('#rp-q').value = RP.q; if (document.activeElement !== RP.el.querySelector('#rp-d')) RP.el.querySelector('#rp-d').value = RP.d;
    return RP.el;
  }
  const rpAller = () => aller(RP.mien ? 'monplanning' : 'planning', !E.pile.length);
  function rpEffacer() { RP.q = RP.d = RP.sid = ''; RP.plus = false; RP.el.querySelector('#rp-q').value = ''; RP.el.querySelector('#rp-d').value = ''; rpAller(); RP.el.querySelector('#rp-q').focus({ preventScroll: true }); }
  function rpMois(iso) { E.mois = [+iso.slice(0, 4), +iso.slice(5, 7) - 1]; rpAller(); }
  function rpPremier() { const r = rpCherche(RP.mien); if (!r) return; if (r.L.length) rpVoir(r.L[0].id); else if (r.date) rpMois(r.date[0]); }
  // Mène à la session dans l'agenda ; une session annulée, reportée ou sans date s'ouvre directement en fiche
  function rpVoir(id) {
    const s = sessionDe(id); if (!s) return; if (exclue(s)) { ficheSession(id); return; }
    RP.sid = id; if (!RP.mien && !filtrerPf([s], E.filtres.plan || 'tous').length) E.filtres.plan = 'tous';
    const r = rpCherche(RP.mien), dd = r && r.date && r.date[0] > s.debut && r.date[0] <= (s.fin || s.debut) ? r.date[0] : s.debut;
    document.activeElement && document.activeElement.blur(); rpMois(dd);
    const b = document.querySelector('.cal-barres .barre.rp-ici'); if (b) b.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function rpLigne(x) {
    const s = sessionDe(x.id), d = s.data, passe = s.debut && (s.fin || s.debut) < auj();
    return h('div', { class: 'rp-li' + (RP.sid === s.id ? ' ici' : '') + (passe ? ' passe' : ''), style: { borderLeftColor: coulSession(s) } },
      h('button', { type: 'button', class: 'rp-go', title: 'Voir dans l\'agenda', onclick: () => rpVoir(s.id) }, logo(d.client),
        h('span', { class: 'rp-tx' }, h('b', {}, d.client || '—'), h('span', {}, d.titre || s.id), h('small', {}, [s.debut ? periode(s) : 'Date à fixer', d.formateur, ['Annulée', 'Reportée'].includes(d.statut) ? d.statut : passe ? 'Passée' : ''].filter(Boolean).join(' · ')))),
      h('button', { type: 'button', class: 'btn btn-petit', onclick: () => ficheSession(s.id) }, 'Fiche'));
  }
  // Met à jour les résultats et les repères de l'agenda sans redessiner la page
  function rpMaj() {
    if (!RP.el) return; const z = vider(RP.el.querySelector('.rp-res')), r = rpCherche(RP.mien); RP.el.classList.toggle('actif', !!r);
    const T = new Set(r ? r.L.map(s => s.id) : []);
    document.querySelectorAll('.cal-barres .barre[data-sid]').forEach(b => { b.classList.toggle('rp-oui', T.has(b.dataset.sid)); b.classList.toggle('rp-non', !!r && T.size > 0 && !T.has(b.dataset.sid) && b.dataset.sid !== RP.sid); b.classList.toggle('rp-ici', b.dataset.sid === RP.sid); });
    document.querySelectorAll('.cal-barres .j[data-j]').forEach(j => j.classList.toggle('rp-jour', !!(r && r.date && r.jour && j.dataset.j >= r.date[0] && j.dataset.j <= r.date[1])));
    if (!r) return;
    const L = r.L.length ? r.L : r.voisines, MAX = innerWidth <= 700 ? 3 : 6, vus = RP.plus ? L : L.slice(0, MAX);
    ajout(z, h('p', { class: 'rp-etat', role: 'status' }, PLQ.phrase(r)), L.length ? h('div', { class: 'rp-liste' }, vus.map(rpLigne)) : null,
      h('div', { class: 'rp-bas' }, L.length > vus.length ? h('button', { type: 'button', class: 'btn btn-petit', onclick: () => { RP.plus = true; rpMaj(); } }, 'Afficher les ' + (L.length - vus.length) + ' autres') : null,
        !r.L.length && r.date ? h('button', { type: 'button', class: 'btn btn-petit', onclick: () => rpMois(r.date[0]) }, 'Voir cette date dans l\'agenda') : null,
        RP.mien ? (n => n ? h('button', { type: 'button', class: 'btn btn-petit', onclick: () => { RP.sid = ''; aller('planning'); } }, n + ' autre' + (n > 1 ? 's' : '') + ' dans le planning commun ›') : null)(Math.max(0, rpCherche(false).L.length - r.L.length)) : null));
  }

  function vPlanning(c, mien) {
    if (!mien && SC() !== 'mba') return EC().vue(c, 'planning'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    const now = new Date(); if (!E.mois) E.mois = [now.getFullYear(), now.getMonth()];
    const [an, mo] = E.mois, prem = new Date(an, mo, 1), nb = new Date(an, mo + 1, 0).getDate();
    const iso = j => an + '-' + String(mo + 1).padStart(2, '0') + '-' + String(j).padStart(2, '0');
    const pl = mien ? 'tous' : E.filtres.plan || 'tous', T0 = (mien ? E.planListe : E.tout).filter(s => !exclue(s) && (s.fin || s.debut) >= iso(1) && s.debut <= iso(nb)), L = filtrerPf(T0, pl);
    const conflit = new Set();
    for (const x of L) for (const y of L) if (x !== y && memeInt(x, y) && x.debut <= (y.fin || y.debut) && y.debut <= (x.fin || x.debut) && !cfOk(x, y)) conflit.add(x.id);
    if (!mien) entete(c, 'Planning · ' + MOIS_L[mo] + ' ' + an, 'Agenda de toute l\'école, ou par portefeuille client. Chaque session porte le logo du partenaire et la couleur de son portefeuille ; une session de plusieurs jours forme une seule barre, avec son nombre de jours. En rouge : le même intervenant est prévu sur deux sessions en même temps.');
    const oP = SC() === 'mba' ? [['tous', 'Agenda complet', null]] : [['tous', 'Agenda complet', null], ...(monPf() ? [['moi', 'Mon portefeuille', PF_COUL[monPf()]]] : []), ['Sabrina', 'Sabrina', PF_COUL.Sabrina], ['Rahim', 'Rahim', PF_COUL.Rahim], ['hors', 'Hors portefeuille', PF_COUL.hors], ...(SC() === 'tout' ? [['mba', 'MBA Corporate', PF_COUL.mba]] : [])];
    if (!mien) ajout(c, h('div', { class: 'puces-filtre' }, h('span', { class: 'lib' }, 'Agenda'), oP.map(([v, l, col]) => h('button', { class: 'chip' + (pl === v ? ' actif' : ''), onclick: () => { E.filtres.plan = v; aller('planning', !E.pile.length); } }, col ? h('span', { class: 'pt', style: { background: col } }) : null, l, h('small', {}, filtrerPf(T0, v).length)))));
    // v11 (21/12) : une session de plusieurs jours = UNE seule barre (logo + « n jours »), coupée en fin de semaine avec ◂ / ▸
    const cal = h('div', { class: 'cal cal-barres' });
    const dec = prem.getDay(), nSem = Math.ceil((dec + nb) / 7), MAXL = E.planTout ? 99 : 4;
    const nbJ = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) + 1;
    for (let w = 0; w < nSem; w++) {
      const K = Array.from({ length: 7 }, (_, x) => { const n = w * 7 + x - dec + 1; return n >= 1 && n <= nb ? iso(n) : null; });
      const ks = K.filter(Boolean), a = ks[0], b = ks[ks.length - 1];
      const segs = L.map(s => { const f = s.fin && s.fin > s.debut ? s.fin : s.debut; if (s.debut > b || f < a) return null;
        const c0 = K.indexOf(s.debut < a ? a : s.debut), c1 = K.indexOf(f > b ? b : f);
        return c0 < 0 || c1 < c0 ? null : { s, c0, c1, g: s.debut < a, d: f > b, n: nbJ(s.debut, f), f }; }).filter(Boolean)
        .sort((x, y) => (y.s.id === RP.sid) - (x.s.id === RP.sid) || x.c0 - y.c0 || (y.c1 - y.c0) - (x.c1 - x.c0) || String(x.s.data.client || '').localeCompare(String(y.s.data.client || '')));
      const lanes = [], cache = [0, 0, 0, 0, 0, 0, 0];
      for (const g of segs) { let l = lanes.findIndex(u => !u.some(c => c >= g.c0 && c <= g.c1)); if (l < 0) { l = lanes.length; lanes.push([]); }
        if (l >= MAXL) { g.l = -1; for (let c = g.c0; c <= g.c1; c++) cache[c]++; continue; } g.l = l; for (let c = g.c0; c <= g.c1; c++) lanes[l].push(c); }
      const NL = Math.min(lanes.length, MAXL);
      const sem = h('div', { class: 'sem', style: { gridTemplateRows: '22px repeat(' + NL + ', auto) auto minmax(0, 1fr)' } });
      K.forEach((d, x) => { const pos = { gridColumn: String(x + 1), gridRow: '1 / -1' };
        if (!d) { sem.append(h('div', { class: 'j hors', style: pos })); return; }
        const wd = new Date(d + 'T12:00:00').getDay();
        sem.append(h('div', { class: 'j' + (d === auj() ? ' auj' : '') + (wd === 5 || wd === 6 ? ' we' : ''), 'data-j': d, style: pos }, h('div', { class: 'n' }, +d.slice(8)))); });
      for (const g of segs) { if (g.l < 0) continue; const s = g.s, k = logoCle(s.data.client), cf = conflit.has(s.id);
        sem.append(h('span', { 'data-sid': s.id, class: 'ev barre' + (cf ? ' conflit' : '') + (g.g ? ' suite-g' : '') + (g.d ? ' suite-d' : ''), style: { borderLeftColor: coulSession(s), gridColumn: (g.c0 + 1) + ' / ' + (g.c1 + 2), gridRow: String(g.l + 2) },
          title: (s.data.client || '') + ' · ' + (s.data.titre || '') + ' · ' + (s.data.formateur || '') + ' · ' + (g.n > 1 ? 'du ' + dateFr(s.debut) + ' au ' + dateFr(g.f) + ' (' + g.n + ' jours)' : dateFr(s.debut)), onclick: () => ficheSession(s.id) },
          g.g ? h('span', { class: 'b-fl' }, '◂') : null, k ? h('img', { src: 'logos/' + k + '.' + LOGO_EXT[k], alt: '' }) : null, cf ? '⚠ ' : '',
          h('span', { class: 'b-cl' }, s.data.client || s.data.titre || s.id), g.n > 1 ? h('span', { class: 'b-nj', title: g.n + ' jours d\'intervention' }, g.n, h('span', { class: 'b-nj-l' }, ' jours')) : null,
          h('span', { class: 'b-ti' }, s.data.titre ? ' · ' + s.data.titre : ''), g.d ? h('span', { class: 'b-fl' }, '▸') : null)); }
      cache.forEach((n, x) => { if (n) sem.append(h('button', { type: 'button', class: 'plus', title: 'Voir toutes les sessions de la semaine', style: { gridColumn: String(x + 1), gridRow: String(NL + 2) }, onclick: () => { E.planTout = true; aller(vv, !E.pile.length); } }, '+ ' + n + ' autre(s)')); });
      cal.append(sem);
    }
    const vv = mien ? 'monplanning' : 'planning', nav = n => { const x = new Date(an, mo + n, 1); E.mois = [x.getFullYear(), x.getMonth()]; aller(vv, !E.pile.length); };
    ajout(c, rpBarre(mien));
    ajout(c, h('div', { class: 'bloc' },
      h('div', { class: 'bloc-titre' }, h('h3', {}, (mien ? MOIS_L[mo] + ' ' + an + ' · ' : '') + L.length + ' session(s) ce mois-ci'),
        h('div', {}, h('button', { class: 'btn btn-petit', onclick: () => nav(-1) }, '‹ Mois précédent'), ' ',
          h('button', { class: 'btn btn-petit', onclick: () => { E.mois = null; aller(vv, !E.pile.length); } }, 'Ce mois'), ' ',
          h('button', { class: 'btn btn-petit', onclick: () => nav(1) }, 'Mois suivant ›'))),
      conflit.size ? h('div', { class: 'alerte rouge', onclick: () => aller('planning') }, h('span', { class: 'pic' }, '⚠'), h('div', { class: 'txt' }, h('b', {}, conflit.size + ' session(s) en conflit d\'intervenant'), h('small', {}, 'Ouvrez la session pour voir le détail et prévenir le chargé de compte.'))) : null,
      h('div', { class: 'cal-entete' }, ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(x => h('div', {}, x))), cal,
      h('div', { class: 'legende' }, [['Sabrina', PF_COUL.Sabrina], ['Rahim', PF_COUL.Rahim], ['Hors portefeuille', PF_COUL.hors], ['MBA Corporate', PF_COUL.mba], ['Conflit', '#D63A2F']].filter(Boolean).map(([l, col]) => h('span', {}, h('i', { style: { background: col } }), l)))));
    rpMaj();
  }

  // ---------- Tâches ----------
  const LIB_ST = { cours: 'En cours', fait: 'Achevée · à confirmer par la direction', confirme: 'Achevée et confirmée', bloq: 'Bloquée' };
  const lxTache = t => { const q = window.LX && t.data.st !== 'confirme' && LX.etatTache(t.id, t.data.ev); return q ? q.k : ''; };
  const estFini = t => ['fait', 'confirme'].includes(t.data.st) || lxTache(t) === 'fait' || tacheAuto(t);
  const trierTaches = L => L.slice().sort((x, y) => (echTache(x) || '9').localeCompare(echTache(y) || '9'));
  function etatTache(t) {
    const d = t.data, n = ecart(echTache(t)), att = E.retours.filter(r => r.cible === t.id && r.type.startsWith('tache_') && !r.traite);
    if (d.st === 'confirme') return ['fini', 'vert', '✓ Confirmée'];
    if (d.st === 'fait' || lxTache(t) === 'fait' || att.some(r => r.type === 'tache_fait')) return ['fini', 'vert', '✓ Achevée'];
    if (d.st === 'bloq' || att.some(r => r.type === 'tache_bloq')) return ['bloq', 'orange', '⏸ Bloquée'];
    if (tacheAuto(t)) return ['fini', 'vert', '✓ Fait · ' + (tacheLiee(t) === 'docs' ? 'documents envoyés' : 'logistique validée')]; // v46
    if (n !== null && n < 0) return ['retard', 'rouge', 'En retard de ' + (-n) + ' j'];
    if (d.st === 'cours' || lxTache(t) === 'cours' || att.some(r => r.type === 'tache_cours')) return ['cours', 'bleu', 'En cours'];
    if (n === 0) return ['', 'orange', 'Pour aujourd\'hui'];
    return ['', 'bleu', 'Dans les délais'];
  }
  function carteTache(t, compacte) {
    const d = t.data, att = E.retours.filter(r => r.cible === t.id && r.type.startsWith('tache_') && !r.traite);
    const [cls, col, lib] = etatTache(t), moi = t.pour === E.profil.cle, fini = cls === 'fini';
    const s = E.sessions.find(x => x.id === d.sess);
    const act = (type, besoinTexte, question) => {
      const envoi = async texte => {
        try { await envoyerRetour(type, t.id, texte); fermerPanneau(); toast('C\'est noté.'); aller(E.vue, !E.pile.length); }
        catch (e) { toast('Échec : ' + e.message); }
      };
      if (!besoinTexte && !question) return envoi('');
      const c = vider($('p-corps')), ta = h('textarea', { maxlength: '1000' }), msg = h('p', { class: 'msg' });
      const b = h('button', { class: 'btn btn-plein', onclick: () => {
        const v = ta.value.trim(); if (besoinTexte && !v) { msg.textContent = 'Un message est nécessaire.'; return; }
        b.disabled = true; envoi(v);
      } }, 'Envoyer');
      ajout(c, h('h2', {}, d.titre || 'Tâche'), h('label', {}, question || 'Votre commentaire', ta), b, msg);
      ouvrirPanneau(); ta.focus();
    };
    const mienne = E.lt && d.parM === E.profil.cle && d.st !== 'confirme';
    return h('div', { class: 'tache ' + cls },
      h('div', { class: 'haut' }, h('div', { class: 't' }, d.titre || t.id), h('span', { class: 'etat ' + col }, lib)),
      h('div', { class: 's' }, [echTache(t) ? (tacheLiee(t) ? 'À faire avant le ' : 'Échéance : ') + dateFr(echTache(t), true) : 'Sans échéance', 'Confiée par ' + (E.lt && d.parM === E.profil.cle ? 'vous' : nomDe(d.parM || 'direction')) + ' à ' + (moi ? 'vous' : nomDe(t.pour))].join(' · ')),
      d.tags && d.tags.length ? h('div', { class: 'puces' }, d.tags.map(x => h('span', { class: 'tag' + (/urgent/i.test(x) ? ' urgent' : '') }, x))) : null,
      s && !compacte ? h('div', { class: 's' }, h('a', { href: '#', onclick: e => { e.preventDefault(); ficheSession(s.id); } }, '↗ ' + (s.data.client || '') + ' · ' + (s.data.titre || s.id))) : null,
      window.EVR && EVR.puces(t.id) ? lxEl(EVR.puces(t.id)) : null,
      d.note && !compacte ? h('div', { class: 's' }, 'Note : ' + d.note) : null,
      d.bloqMsg && d.st === 'bloq' ? h('div', { class: 's' }, 'Blocage : ' + d.bloqMsg) : null,
      d.recu || att.some(r => r.type === 'tache_recu') ? h('div', { class: 's recu' }, '👍 Bien reçue' + (d.recu ? ' le ' + dateFr(d.recu, true) : ' (en attente de synchronisation)')) : !fini ? h('div', { class: 's nonrecu' }, moi ? '● Confirmez la réception de cette tâche' : '● Réception pas encore confirmée') : null,
      att.length ? h('div', { class: 'attente' }, '⟳ ' + att.length + ' mise(s) à jour en attente d\'intégration (dans l\'heure)') : null,
      mienne && !fini ? h('div', { class: 'actions' }, h('button', { class: 'btn btn-petit', onclick: () => formTache(t) }, '✏️ Modifier la tâche')) : null,
      fini || !moi ? null : h('div', { class: 'actions' },
        d.recu || att.some(r => r.type === 'tache_recu') ? null : h('button', { class: 'btn btn-petit btn-plein', onclick: () => act('tache_recu') }, '👍 Bien reçue'),
        d.st === 'cours' || att.some(r => r.type === 'tache_cours') ? null : h('button', { class: 'btn btn-petit', onclick: () => act('tache_cours') }, '▶ Je commence'),
        h('button', { class: 'btn btn-petit btn-plein', onclick: () => act('tache_fait', false, 'Achevée : un commentaire pour la direction ? (facultatif)') }, '✓ Achevée'),
        h('button', { class: 'btn btn-petit', onclick: () => act('tache_bloq', true, 'Qu\'est-ce qui bloque ?') }, '⏸ Bloquée'),
        h('button', { class: 'btn btn-petit btn-lien', onclick: () => act('tache_note', true, 'Votre note') }, '+ Ajouter une note'),
        h('button', { class: 'btn btn-petit btn-lien', onclick: () => { E.fil = { a: d.parM || 'direction', sess: d.sess || '', tache: t.id }; fermerPanneau(); aller('messages'); } }, '💬 Écrire à ' + nomDe(d.parM || 'direction'))));
  }
  function filtreStatut(L, st) {
    if (st === 'ouvertes') return L.filter(t => !estFini(t));
    if (st === 'retard') return L.filter(t => etatTache(t)[0] === 'retard');
    if (st === 'bloq') return L.filter(t => etatTache(t)[0] === 'bloq');
    if (st === 'cours') return L.filter(t => etatTache(t)[0] === 'cours');
    if (st === 'finies') return L.filter(t => etatTache(t)[0] === 'fini');
    return L;
  }
  const pucesStatut = (L, cur, chg) => h('div', { class: 'puces-filtre' }, h('span', { class: 'lib' }, 'État'),
    [['ouvertes', 'À traiter'], ['retard', 'En retard'], ['cours', 'En cours'], ['bloq', 'Bloquées'], ['finies', 'Achevées'], ['toutes', 'Toutes']].map(([v, l]) =>
      h('button', { class: 'chip' + (cur === v ? ' actif' : ''), onclick: () => chg(v) }, l, h('small', {}, filtreStatut(L, v).length))));
  function vTaches(c) {
    if (SC() !== 'mba') return EC().vue(c, 'taches'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    const conf = E.lt && E.tq.cote === 'conf', C = E.lt ? E.taches.filter(t => t.data.parM === E.profil.cle && t.pour !== E.profil.cle) : [], L = conf ? C : mesTaches(), st = E.tq.stMoi || 'ouvertes';
    const ouv = L.filter(t => !estFini(t)), ret = L.filter(t => etatTache(t)[0] === 'retard');
    entete(c, 'Mes tâches', conf ? 'Les tâches que vous avez confiées à vos collègues, et où elles en sont.' : E.lt ? 'Les tâches qui vous sont confiées. Indiquez quand vous commencez, quand c\'est achevé ou si quelque chose bloque.' : 'Les tâches qui vous sont confiées dans l\'application. Indiquez quand vous commencez, quand c\'est achevé ou si quelque chose bloque : l\'application est mise à jour à la synchronisation suivante (toutes les heures, du dimanche au jeudi).');
    if (E.lt) ajout(c, h('div', { class: 'puces-filtre' }, [['moi', 'Mes tâches', mesTaches().filter(x => !estFini(x)).length], ['conf', 'Confiées par moi', C.filter(x => !estFini(x)).length]].map(([v, l, n]) => h('button', { class: 'chip' + ((conf ? 'conf' : 'moi') === v ? ' actif' : ''), 'data-cote': v, onclick: () => { E.tq.cote = v; aller('taches', !E.pile.length); } }, l, h('small', {}, n))), h('button', { class: 'btn btn-plein', 'data-nt': '1', onclick: () => formTache({}) }, '＋ Confier une tâche')));
    ajout(c, h('div', { class: 'kpis' }, kpi(ouv.length, 'tâches à traiter', () => { E.tq.stMoi = 'ouvertes'; aller('taches', !E.pile.length); }),
      kpi(ret.length, 'en retard', () => { E.tq.stMoi = 'retard'; aller('taches', !E.pile.length); }, ret.length ? 'urgent' : 'ok'),
      kpi(filtreStatut(L, 'bloq').length, 'bloquées', () => { E.tq.stMoi = 'bloq'; aller('taches', !E.pile.length); }),
      kpi(filtreStatut(L, 'finies').length, 'achevées', () => { E.tq.stMoi = 'finies'; aller('taches', !E.pile.length); })));
    ajout(c, pucesStatut(L, st, v => { E.tq.stMoi = v; aller('taches', !E.pile.length); }));
    const M = filtreStatut(L, st), M2 = st === 'finies' ? M.sort((x, y) => (y.data.fait || '').localeCompare(x.data.fait || '')) : trierTaches(M);
    ajout(c, h('div', { class: 'bloc' }, M2.length ? h('div', { class: 'liste' }, M2.slice(0, 60).map(t => carteTache(t))) : h('p', { class: 'vide-ok' }, st === 'retard' ? '✓ Aucun retard. Merci pour votre suivi !' : '✓ Rien ici pour le moment.')));
  }
  function vEquipe(c) {
    const L = E.taches, o = E.tq;
    const qui = [...new Set(L.map(t => t.pour))].sort((x, y) => nomDe(x).localeCompare(nomDe(y)));
    const parM = [...new Set(L.map(t => t.data.parM || 'direction'))];
    entete(c, 'Tâches de l\'équipe', 'Vue d\'ensemble des tâches confiées dans l\'application, par collaborateur et par personne qui les a attribuées. Chacun met à jour ses propres tâches.');
    const par = h('select', {}, [['tous', 'Attribuées par : tout le monde'], ...parM.map(p => [p, 'Attribuées par : ' + nomDe(p)])].map(([v, l]) => h('option', { value: v, selected: o.par === v }, l)));
    const q = h('input', { type: 'search', placeholder: 'Rechercher une tâche, un partenaire…', value: o.q });
    // Cartes par collaborateur (charge et retards)
    ajout(c, h('div', { class: 'kpis' }, qui.map(k => { const M = L.filter(t => t.pour === k), ouv = M.filter(t => !estFini(t)), r = M.filter(t => etatTache(t)[0] === 'retard').length;
      return h('div', { class: 'kpi' + (o.qui === k ? ' urgent' : ''), onclick: () => { o.qui = o.qui === k ? 'tous' : k; aller('equipe', !E.pile.length); } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, avatar(k), h('div', {}, h('b', { style: { fontSize: '1.6rem' } }, ouv.length), h('span', {}, nomDe(k) + ' · à traiter'))),
        r ? h('span', { class: 'etat rouge', style: { marginTop: '8px' } }, r + ' en retard') : h('span', { class: 'etat vert', style: { marginTop: '8px' } }, 'à jour')); })));
    const base = L.filter(t => (o.qui === 'tous' || t.pour === o.qui) && (!o.par || o.par === 'tous' || (t.data.parM || 'direction') === o.par));
    ajout(c, pucesStatut(base, o.st, v => { o.st = v; aller('equipe', !E.pile.length); }));
    const zone = h('div', {});
    const maj = () => {
      o.q = q.value; o.par = par.value; const t = nrm(o.q);
      const b2 = L.filter(x => (o.qui === 'tous' || x.pour === o.qui) && (o.par === 'tous' || (x.data.parM || 'direction') === o.par));
      const M = trierTaches(filtreStatut(b2, o.st)).filter(x => !t || nrm(JSON.stringify(x.data)).includes(t));
      vider(zone);
      if (!M.length) return zone.append(h('p', { class: 'vide-ok' }, '✓ Aucune tâche dans cette catégorie.'));
      for (const k of qui) { const N = M.filter(x => x.pour === k); if (!N.length) continue;
        zone.append(h('div', { class: 'bloc-titre', style: { marginTop: '12px' } }, h('h3', {}, avatar(k), EQUIPE[k] ? EQUIPE[k][0] : k, h('span', { class: 'nb' }, N.length))), h('div', { class: 'liste' }, N.slice(0, 40).map(x => carteTache(x)))); }
    };
    if (!o.par) o.par = 'tous';
    q.addEventListener('input', maj); par.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'outils' }, q, par, o.qui !== 'tous' ? h('button', { class: 'btn btn-petit', onclick: () => { o.qui = 'tous'; aller('equipe', !E.pile.length); } }, '✕ ' + nomDe(o.qui)) : null), zone));
    maj();
  }
  async function envoyerRetour(type, cible, texte, deLx) {
    await api('p_retours', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ cle: E.profil.cle, type, cible, texte: texte || '' }) });
    E.retours = await api('p_retours?select=id,type,cible,texte,cree,traite,resultat&order=id.desc&limit=300');
    cacheDocs.clear(); if (window.LX && !deLx && type.startsWith('tache_')) await LX.suivreTache(cible, type, texte).catch(() => {});
    if (E.direct && !type.startsWith('tache_')) try { // v26 : visible aussitôt
      if (type === 'interv' || type === 'corrige') E.rep = null;
      else if (type === 'logi') await chargerLogi();
      else if (type === 'tnouv' || type === 'tmod') E.taches = await api('p_taches?select=id,pour,data');
      else { const r = await api('p_sessions?select=id,esp,pf,debut,fin,data&order=debut.asc'); E.brut = r; E.tout = r.filter(dansEcole); E.sessions = E.tout; }
      if (type === 'champ' && lireJ(texte).at) E.attest = await api('p_attestations?select=id,sid,data');
      const [sy] = await api('p_sync?select=dernier,details'); if (sy) E.sync = sy;
    } catch (e) {}
  }
  const txtAtt = () => E.direct ? '✓ enregistré, visible par toute l\'équipe' : '⟳ en attente de synchronisation';
  const txtFait = () => E.direct ? 'Toute l\'équipe le voit déjà.' : 'L\'application sera mise à jour à la synchronisation (une minute si elle est ouverte).';

  // ---------- Notifications ----------
  const lxEl = html => { const z = document.createElement('div'); z.innerHTML = html; return z.firstElementChild; };
  function ouvrirNotifications() {
    const c = vider($('p-corps')), T = cloche(true), N = T.filter(n => !n.lu), lues = T.filter(n => n.lu).slice(0, 8), al = horsListe(alertes()), seul = clocheMsg();
    const rafr = () => { lateral(); ouvrirNotifications(); };
    const ligne = n => h('div', { class: 'notif' + (n.lu ? '' : ' nouv') },
      h('button', { class: 'coche' + (n.lu ? ' faite' : ''), title: n.lu ? 'Lue' : n.val ? 'Valider' : 'Marquer comme lue', onclick: async e => { e.stopPropagation(); if (n.lu) return; try { await marquerLu([n.nid]); rafr(); } catch (er) { toast('Échec : ' + er.message); } } }, n.lu ? '✓' : ''),
      n.lx ? lxEl(n.lx.pic) : h('span', { class: 'pic' }, n.pic),
      h('div', { class: 'nt', onclick: async () => { if (!n.val) try { await marquerLu([n.nid]); } catch (e) {} fermerPanneau(); lateral(); n.go(); } }, h('b', {}, n.titre), h('small', {}, n.sous), h('small', {}, dateFr(n.le, true)), n.lx && n.lx.rep ? lxEl(n.lx.rep) : null),
      n.reagir && !n.lu ? h('button', { class: 'btn btn-petit', onclick: async e => { e.stopPropagation(); try { await marquerLu([n.nid]); await n.reagir[1](); if (E.vue !== 'messages') { toast(n.val ? '✓ Session validée.' : 'C\'est noté.'); rafr(); if (n.val) aller(E.vue, !E.pile.length); } } catch (er) { toast('Échec : ' + er.message); } } }, n.reagir[0]) : null);
    ajout(c, h('h2', {}, '🔔 Notifications'), h('p', { class: 'chapo' }, seul ? 'Vos messages, les réponses, les mentions, les appels manqués et les rappels du CRM. Le suivi de l\'équipe se trouve dans « À faire » et « Tâches ».' : 'Cochez une notification quand vous l\'avez traitée ; elle reste non lue tant qu\'elle n\'est pas cochée, sur tous vos appareils. Les alertes en cours, elles, disparaissent quand le problème est réglé.'));
    ajout(c, blocInstances(rafr));
    ajout(c, h('div', { class: 'bloc-titre' }, h('h3', {}, 'Non lues', h('span', { class: 'nb' + (N.length ? ' rouge' : '') }, N.length)),
      N.length ? h('button', { class: 'btn btn-petit', onclick: async () => { try { if (seul) await marquerLu(N.map(n => n.nid)); else await toutLu(); rafr(); } catch (e) { toast('Échec : ' + e.message); } } }, '✓ Tout marquer comme lu') : null),
      N.length ? N.slice(0, 60).map(ligne) : h('p', { class: 'vide-ok' }, '✓ Tout est lu.'));
    if (lues.length) ajout(c, h('h3', { style: { marginTop: '14px' } }, 'Déjà lues (récentes)'), lues.map(ligne));
    if (!seul) ajout(c, h('h3', { style: { marginTop: '16px' } }, 'Alertes en cours', h('span', { class: 'nb' }, al.length)), al.length ? al.map(ligneAlerte) : h('p', { class: 'vide-ok' }, '✓ Aucune alerte.'));
    ouvrirPanneau();
  }

  // ---------- Messagerie interne (liée aux sessions et aux tâches) ----------
  const DEST = () => Object.keys(EQUIPE).filter(k => k !== 'essai' && k !== E.profil.cle);
  function composeur(pre, apres) {
    const aSel = h('select', { 'aria-label': 'Destinataire' }, [['tous', 'À : toute l\'équipe'], ...DEST().map(k => [k, 'À : ' + EQUIPE[k][0]])].map(([v, l]) => h('option', { value: v, selected: (pre.a || 'tous') === v }, l)));
    const ss = E.tout.filter(s => !exclue(s) && ((s.fin || s.debut) >= ajoutJours(auj(), -45) || s.id === pre.sess)).sort((x, y) => x.debut.localeCompare(y.debut));
    const sSel = h('select', { 'aria-label': 'Session liée' }, [['', 'Session liée : aucune'], ...ss.map(s => [s.id, dCourt(s.debut) + ' · ' + (s.data.client || '') + ' · ' + (s.data.titre || s.id)])].map(([v, l]) => h('option', { value: v, selected: (pre.sess || '') === v }, l.slice(0, 110))));
    const tt = (E.profil.scope === 'tout' ? E.taches : mesTaches()).filter(t => !estFini(t) || t.id === pre.tache);
    const tSel = h('select', { 'aria-label': 'Tâche liée' }, [['', 'Tâche liée : aucune'], ...tt.map(t => [t.id, (t.data.titre || t.id) + (t.pour !== E.profil.cle ? ' (' + nomDe(t.pour) + ')' : '')])].map(([v, l]) => h('option', { value: v, selected: (pre.tache || '') === v }, l.slice(0, 110))));
    if (pre.sess) sSel.hidden = !!apres; // dans la fiche d'une session, la session est déjà choisie
    const ta = h('textarea', { maxlength: '2000', placeholder: 'Votre message : instruction, question, précision sur une session ou une tâche…' }), msg = h('p', { class: 'msg' });
    // v13 : taguer une ou plusieurs personnes (elles reçoivent une notification « vous a tagué » et un bip)
    const tags = new Set(pre.tags || []);
    const zTags = h('div', { class: 'tags-comp' }, h('span', { class: 'tags-lib' }, '🏷 Taguer :'), DEST().filter(k => k !== 'direction' || E.profil.cle !== 'direction').map(k => { const bt = h('button', { type: 'button', class: 'chip tag' + (tags.has(k) ? ' actif' : ''), title: EQUIPE[k][2] }, avatar(k, 'mini'),
      '@' + EQUIPE[k][0].replace(/^Dr /, '').split(' ')[0]); bt.addEventListener('click', () => { tags.has(k) ? tags.delete(k) : tags.add(k); bt.classList.toggle('actif', tags.has(k)); }); return bt; }));
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      const t = ta.value.trim(); if (!t) { msg.textContent = 'Écrivez d\'abord votre message.'; return; }
      b.disabled = true;
      try {
        await api('p_messages', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ de: E.profil.cle, a: aSel.value, sess: sSel.value || null, tache: tSel.value || null, texte: t, tags: [...tags] }) });
        await chargerEchanges(); E.fil = {}; toast('Message envoyé à ' + nomComplet(aSel.value) + (tags.size ? ', en taguant ' + [...tags].map(nomComplet).join(', ') : '') + '.');
        apres ? apres() : aller('messages', !E.pile.length);
      } catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, '➤ Envoyer');
    return h('div', { class: 'composeur', id: 'composeur' }, h('div', { class: 'outils' }, aSel, sSel, tSel), zTags, ta, h('div', { class: 'bas-comp' }, b, msg));
  }
  function carteMsg(m) {
    const s = m.sess && sessionDe(m.sess), t = m.tache && E.taches.find(x => x.id === m.tache), moi = m.de === E.profil.cle;
    const nl = !moi && !E.lus.has('msg:' + m.id) && String(m.cree) > coupure();
    return h('div', { class: 'msg-c' + (moi ? ' moi' : '') + (nl ? ' nonlu' : '') }, avatar(m.de),
      h('div', { class: 'mc' },
        h('div', { class: 'mh' }, h('b', {}, moi ? 'Vous' : nomComplet(m.de)), h('span', {}, ' → ' + (m.a === E.profil.cle ? 'vous' : nomComplet(m.a))), h('small', {}, dateFr(m.cree, true)), moi ? null : boutonsAppel(m.de)),
        (m.tags || []).length ? h('div', { class: 'tags-msg' }, m.tags.map(k => h('span', { class: 'tag-m' + (k === E.profil.cle ? ' moi' : '') }, avatar(k, 'mini'), '@' + (k === E.profil.cle ? 'vous' : nomComplet(k))))) : null,
        s ? h('a', { href: '#', class: 'lien-s', style: { borderLeftColor: coulSession(s) }, onclick: e => { e.preventDefault(); ficheSession(s.id); } }, logo(s.data.client, true), h('span', {}, (s.data.client || '') + ' · ' + (s.data.titre || s.id) + ' · ' + dateFr(s.debut))) : null,
        t ? h('div', { class: 'lien-t' }, '✅ Tâche : ' + (t.data.titre || t.id)) : null,
        h('div', { class: 'mt' }, avecLiens(m.texte)),
        h('div', { class: 'actions' }, moi ? null : h('button', { class: 'btn btn-petit', onclick: () => repondre(m) }, '↩ Répondre'),
          nl ? h('button', { class: 'btn btn-petit btn-lien', onclick: async e => { e.stopPropagation(); try { await marquerLu(['msg:' + m.id]); lateral(); e.target.closest('.msg-c').classList.remove('nonlu'); e.target.remove(); } catch (er) { toast('Échec : ' + er.message); } } }, '✓ Marquer comme lu') : null)));
  }
  // v13 : appeler un collègue (téléphone ou WhatsApp) si son numéro est dans l'annuaire de l'équipe
  function boutonsAppel(cle) {
    const app = window.EVA && EVA.dispo() && cle !== E.profil.cle && !estMoi(cle) && EQUIPE[cle] ? h('button', { type: 'button', class: 'btn btn-petit ap-app', title: 'Appeler ' + nomComplet(cle) + ' dans l\'application', onclick: e => { e.stopPropagation(); EVA.appeler(cle); } }, '📞 Appeler') : null, vid = app ? h('button', { type: 'button', class: 'btn btn-petit ap-app ap-vid', title: 'Appel vidéo avec ' + nomComplet(cle), 'aria-label': 'Appel vidéo avec ' + nomComplet(cle), onclick: e => { e.stopPropagation(); EVA.appeler(cle, true); } }, '🎥 Vidéo') : null; // v30 : appel dans l'application
    const a = E.annu && E.annu.get(cle), tel = a && String(a.tel || '').replace(/[^\d+]/g, ''); if (!tel) return app ? h('span', { class: 'appel', 'data-pour': cle }, app, vid) : h('span', { class: 'appel', 'data-pour': cle, hidden: true });
    const intl = tel.startsWith('+') ? tel.slice(1) : tel.startsWith('00') ? tel.slice(2) : tel.startsWith('0') ? '213' + tel.slice(1) : tel;
    return h('span', { class: 'appel', 'data-pour': cle }, app, vid, h('a', { class: 'btn btn-petit', 'data-ico': app ? '📱' : '📞', href: 'tel:+' + intl, title: 'Appeler ' + nomComplet(cle) + ' par téléphone' }, app ? '📱 Téléphone' : '📞 Appeler'),
      h('a', { class: 'btn btn-petit', 'data-ico': '🟢', href: 'https://wa.me/' + intl, target: '_blank', rel: 'noopener', title: 'WhatsApp avec ' + nomComplet(cle) }, '🟢 WhatsApp'));
  }
  function repondre(m) { // v16 : ouvre la discussion concernée (privée, groupe ou équipe)
    (E.wa || (E.wa = { q: '', mode: '' })).k = cleConv(m) === 'mentions' ? 'p:' + m.de : cleConv(m); E.wa.mode = '';
    fermerPanneau(); aller('messages');
    setTimeout(() => { const z = document.querySelector('.wa-fil textarea'); if (z) z.focus(); }, 80);
  }
  // ---------- v16 (22/12) : messagerie façon WhatsApp : Toute l'équipe, groupes, discussions privées ----------
  // Privé = messages directs (lisibles seulement par les 2 personnes, règle appliquée dans la base) ; groupe = table p_conv.
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const estMoi = k => k === E.profil.cle; // v34 : deux personnes, deux comptes (Hafida KEDDARI et Dr FERHANE)
  const nomMsg = c => c === 'direction' ? 'Hafida' : nomDe(c);
  const cleConv = m => m.conv ? 'g:' + m.conv : m.a === 'tous' ? 'equipe' : estMoi(m.de) ? 'p:' + m.a : estMoi(m.a) ? 'p:' + m.de : 'mentions';
  const groupeDe = id => (E.groupes || []).find(g => String(g.id) === String(id));
  const nonLu = m => !estMoi(m.de) && !E.lus.has('msg:' + m.id) && String(m.cree) > coupure();
  function infoConv(k) {
    if (k === 'equipe') return { titre: 'Toute l\'équipe', sous: 'Annonces et échanges avec tout le monde', ico: '👥', membres: Object.keys(EQUIPE).filter(x => x !== 'essai') };
    if (k === 'mentions') return { titre: 'Mentions', sous: 'Messages où l\'on vous a tagué', ico: '🏷', membres: [] };
    if (k.startsWith('g:')) { const g = groupeDe(k.slice(2)); return g ? { titre: g.nom, sous: g.membres.map(x => estMoi(x) ? 'vous' : nomMsg(x)).join(', '), ico: '👥', membres: g.membres, g } : { titre: 'Groupe', sous: '', ico: '👥', membres: [] }; }
    const c = k.slice(2), e = EQUIPE[c] || [c, '#7281A4', '']; return { titre: e[0], sous: e[2] || '', perso: c, membres: [E.profil.cle, c] };
  }
  function listeConvs() {
    const M = new Map(); for (const m of E.msgs) { const k = cleConv(m); if (!M.has(k)) M.set(k, []); M.get(k).push(m); }
    const L = [['equipe', M.get('equipe') || []], ...(E.groupes || []).map(g => ['g:' + g.id, M.get('g:' + g.id) || []]), ...[...M].filter(([k]) => k.startsWith('p:')), ...(M.has('mentions') ? [['mentions', M.get('mentions')]] : [])];
    const dern = ms => ms.length ? ms[0].cree : '';
    return L.map(([k, ms]) => ({ k, ms, dern: dern(ms) || (k.startsWith('g:') ? (groupeDe(k.slice(2)) || {}).cree || '' : ''), nl: ms.filter(nonLu).length }))
      .sort((x, y) => (x.k === 'equipe' ? -1 : y.k === 'equipe' ? 1 : String(y.dern).localeCompare(String(x.dern))));
  }

  // ---------- v32 : présence « en ligne » (table p_presence) ----------
  const EVP = { m: new Map(), dec: 0, act: Date.now(), dernier: 0, etat: '' };
  const presCles = c => [c]; // v34
  function presEtat(c) { let r0 = 'hors'; for (const k of presCles(c)) { const r = EVP.m.get(k); if (!r) continue; const age = Date.now() + EVP.dec - Date.parse(r.vu); if (r.etat === 'hors' || age > 150000) continue; if (r.etat === 'actif') return 'enligne'; r0 = 'inactif'; } return r0; }
  function presVu(c) { let v = 0; for (const k of presCles(c)) { const r = EVP.m.get(k); if (r) v = Math.max(v, Date.parse(r.vu)); } return v ? v - EVP.dec : 0; }
  function presTexte(c) { const e = presEtat(c); if (e === 'enligne') return 'En ligne'; if (e === 'inactif') return 'En ligne · inactif'; const v = presVu(c); if (!v) return 'Hors ligne';
    const d = new Date(v), hh = d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'), auj = new Date(), hier = new Date(Date.now() - 864e5);
    return d.toDateString() === auj.toDateString() ? 'Vu(e) à ' + hh : d.toDateString() === hier.toDateString() ? 'Vu(e) hier à ' + hh : 'Vu(e) le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  const presMonEtat = () => document.visibilityState === 'visible' && Date.now() - EVP.act < 300000 ? 'actif' : 'inactif';
  async function presTic() {
    if (!E.profil) return; EVP.dernier = Date.now(); EVP.etat = presMonEtat();
    try { await api('rpc/p_je_suis_la', { method: 'POST', body: JSON.stringify({ p_etat: EVP.etat }) }); } catch (e) {}
    try { const t0 = Date.now(), L = await api('p_presence?select=cle,vu,etat,depuis,actif_le'); EVP.m = new Map((L || []).map(r => [r.cle, r])); const moi = EVP.m.get(E.profil.cle); if (moi) EVP.dec = Date.parse(moi.vu) - t0; } catch (e) {}
    presMaj();
  }
  function presMaj() {
    try { presBloc(); } catch (e) {} // v38
    { const sig = [...EVP.m.keys()].map(k => k + ':' + presEtat(k)).join(','); if (sig !== presSig) { presSig = sig; presCb.forEach(f => { try { f(); } catch (e) {} }); } }
    document.querySelectorAll('.avatar[data-cle]').forEach(a => { const c = a.dataset.cle; if (!c || !EQUIPE[c] || estMoi(c)) { delete a.dataset.pres; return; } const e = presEtat(c); if (a.dataset.pres !== e) a.dataset.pres = e; const n = (EQUIPE[c] || [c])[0]; a.title = n + ' · ' + presTexte(c); });
    document.querySelectorAll('[data-prestx]').forEach(s => { const c = s.dataset.prestx, e = presEtat(c); s.textContent = presTexte(c); s.className = 'pres-tx ' + e; });
    document.querySelectorAll('.pres-rangee').forEach(z => {
      const L = DEST().filter(k => !estMoi(k)).map(k => [k, presEtat(k)]).filter(([, e]) => e !== 'hors').sort((x, y) => (x[1] === 'enligne' ? 0 : 1) - (y[1] === 'enligne' ? 0 : 1) || EQUIPE[x[0]][0].localeCompare(EQUIPE[y[0]][0]));
      const sig = L.map(x => x.join(':')).join(','); if (z.dataset.sig === sig) return; z.dataset.sig = sig; vider(z);
      if (!L.length) { z.append(h('small', { class: 'pres-vide' }, '⚪ Personne d\'autre n\'est en ligne pour l\'instant')); return; }
      z.append(h('small', { class: 'pres-titre' }, '🟢 En ligne maintenant (' + L.length + ')'), h('div', { class: 'pres-l' }, L.map(([k]) => h('button', { type: 'button', class: 'pres-p', title: 'Écrire à ' + EQUIPE[k][0] + ' · ' + presTexte(k), onclick: () => { (E.wa || (E.wa = { q: '', mode: '' })).k = 'p:' + k; E.wa.mode = ''; aller('messages', !E.pile.length); } }, avatar(k), h('span', {}, EQUIPE[k][0].replace(/^Dr /, '').split(' ')[0])))));
      presMaj();
    });
  }
  const presDuree = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : Math.floor(m / 1440) + ' j'; }; // v38
  const presPrenom = k => (EQUIPE[k] || [k])[0].replace(/^Dr /, '').split(' ')[0];
  function presDetail(k) { const e = presEtat(k), r = EVP.m.get(k);
    if (e !== 'hors') { const d = r && r.depuis ? Date.now() + EVP.dec - Date.parse(r.depuis) : -1; return (e === 'inactif' ? 'inactif · ' : '') + (d < 0 ? 'en ligne' : d < 60000 ? 'à l\'instant' : 'depuis ' + presDuree(d)); }
    const v = presVu(k); return v ? 'vu(e) ' + ilYa(new Date(v).toISOString()) : 'pas encore connecté(e)'; }
  function presBloc() { // v38 : qui est en ligne, visible sur tous les écrans
    if (!E.profil || !$('menu')) return; let z = $('pres-bloc'); if (!z) { z = h('div', { class: 'pres-bloc', id: 'pres-bloc' }); $('menu').before(z); } // élément à part : peut être déplacé ailleurs dans la colonne
    const tous = DEST().filter(k => !estMoi(k)), rang = k => presEtat(k) === 'enligne' ? 0 : 1;
    const on = tous.filter(k => presEtat(k) !== 'hors').sort((a, b) => rang(a) - rang(b) || presPrenom(a).localeCompare(presPrenom(b))), off = tous.filter(k => presEtat(k) === 'hors').sort((a, b) => presVu(b) - presVu(a));
    const ouv = localStorage.getItem('ev-pres-abs') === '1', sig = [...on, '|', ...off].map(k => k + ':' + presEtat(k) + ':' + presDetail(k)).join(',') + ouv; if (z.dataset.sig === sig) return; z.dataset.sig = sig; vider(z);
    const ligne = k => h('button', { type: 'button', class: 'pres-li', title: 'Écrire à ' + (EQUIPE[k] || [k])[0], onclick: () => { (E.wa || (E.wa = { q: '', mode: '' })).k = 'p:' + k; E.wa.mode = ''; document.querySelector('.portail')?.classList.remove('menu-ouvert'); aller('messages', !E.pile.length); } },
      avatar(k), h('span', { class: 'pres-nm' }, h('b', {}, presPrenom(k)), h('small', { class: 'pres-dt ' + presEtat(k) }, presDetail(k))));
    z.append(h('div', { class: 'pres-bt' }, h('span', {}, '🟢 En ligne'), h('span', { class: 'pres-nb' }, String(on.length))), on.length ? h('div', { class: 'pres-on' }, on.map(ligne)) : h('small', { class: 'pres-vide' }, 'Personne d\'autre pour l\'instant'));
    const det = h('details', { class: 'pres-abs' }); det.open = ouv; det.addEventListener('toggle', () => { localStorage.setItem('ev-pres-abs', det.open ? '1' : '0'); z.dataset.sig = ''; });
    det.append(h('summary', {}, '⚪ Hors ligne (' + off.length + ')'), ...off.map(ligne)); z.append(det);
  }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, () => { EVP.act = Date.now(); if (E.profil && EVP.etat !== 'actif' && Date.now() - EVP.dernier > 3000) presTic(); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (E.profil && Date.now() - EVP.dernier > 3000) presTic(); });
  const presCb = []; let presSig = '';
  addEventListener('pagehide', () => { try { if (E.profil && auth && auth.access_token) fetch(C.url + '/rest/v1/rpc/p_je_suis_la', { method: 'POST', keepalive: true, headers: enTetes(auth.access_token), body: JSON.stringify({ p_etat: 'hors' }) }); } catch (e) {} }); // fermeture : hors ligne aussitôt
  const presActif = c => { let v = 0; for (const k of presCles(c)) { const r = EVP.m.get(k); if (r) v = Math.max(v, Date.parse(r.actif_le || r.vu)); } return v ? v - EVP.dec : 0; };
  window.EVpres = { etat: presEtat, actif: presActif, texte: presTexte, vu: presVu, maj: () => presTic(), surChange: fn => { if (typeof fn === 'function') presCb.push(fn); } }; // pour les appels : savoir si la personne peut décrocher
  function avatarConv(k, inf) { return inf.perso ? avatar(inf.perso) : h('span', { class: 'avatar groupe' }, inf.ico); }
  function vMessages(c) {
    const o = E.wa || (E.wa = { k: 'equipe', q: '', mode: '' }); if (!o.k) o.k = 'equipe';
    if (o.k.startsWith('g:') && !groupeDe(o.k.slice(2))) o.k = 'equipe';
    if (!(window.EVM && EVM.listeSeule())) { const aLire = E.msgs.filter(m => cleConv(m) === o.k && nonLu(m)).map(m => 'msg:' + m.id); // lus dès l'ouverture de la discussion
      if (aLire.length) { api('p_lus', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(aLire.map(nid => ({ nid }))) }).catch(() => {}); const tl = new Date().toISOString(); aLire.forEach(n => E.lus.set(n, tl)); setTimeout(lateral, 0); } }
    marquerVu(o.k);
    const convs = listeConvs();
    entete(c, 'Messagerie', '🔒 Une discussion privée n\'est lisible que par vous deux ; un groupe, que par ses membres.', 'Équipe');
    const wa = h('div', { class: 'wa' }), liste = h('aside', { class: 'wa-liste' }), fil = h('section', { class: 'wa-fil' });
    // --- colonne de gauche
    const q = h('input', { type: 'search', placeholder: '🔎 Rechercher une discussion ou une personne', value: o.q });
    q.addEventListener('input', () => { o.q = q.value; dessinerListe(); });
    const actions = h('div', { class: 'wa-actions' },
      h('button', { class: 'btn btn-petit', onclick: () => { o.mode = o.mode === 'prive' ? '' : 'prive'; dessinerListe(); } }, '＋ Discussion privée'),
      h('button', { class: 'btn btn-petit bt-grp', title: 'Seules les personnes choisies verront ce groupe', onclick: () => { o.mode = o.mode === 'groupe' ? '' : 'groupe'; o.fg = null; dessinerListe(); } }, '＋ Groupe privé'),
      h('button', { class: 'btn btn-petit btn-plein bt-mail-l', onclick: () => ecrireMail(o.k) }, '✉ Écrire un e-mail'));
    const zl = h('div', { class: 'wa-items' });
    liste.append(q, h('div', { class: 'pres-rangee' }), actions, zl);
    function dessinerListe() {
      vider(zl); const qq = norm(o.q);
      if (o.mode === 'prive') {
        zl.append(h('p', { class: 'wa-aide' }, 'Choisissez la personne :'));
        for (const k of DEST()) if (!qq || norm(EQUIPE[k][0] + ' ' + (((E.annu && E.annu.get(k)) || {}).nom || '')).includes(qq)) zl.append(h('button', { class: 'wa-item', onclick: () => { o.k = 'p:' + k; o.mode = ''; aller('messages', !E.pile.length); } }, avatar(k), h('span', { class: 'wa-tx' }, h('b', {}, EQUIPE[k][0]), h('small', {}, EQUIPE[k][2] || ''))));
        return;
      }
      if (o.mode === 'modif' && !infoConv(o.k).g) o.mode = '';
      if (o.mode === 'groupe' || o.mode === 'modif') { zl.append(formGroupe(o.mode === 'modif' ? infoConv(o.k).g : null)); return; }
      for (const x of convs) { const inf = infoConv(x.k), m = x.ms[0];
        if (qq && !norm(inf.titre + ' ' + inf.sous).includes(qq)) continue;
        zl.append(h('button', { class: 'wa-item' + (o.k === x.k ? ' actif' : ''), onclick: () => { o.k = x.k; aller('messages', !E.pile.length); } }, avatarConv(x.k, inf),
          h('span', { class: 'wa-tx' }, h('b', {}, inf.titre), h('small', {}, m ? (estMoi(m.de) ? 'Vous : ' : x.k.startsWith('p:') ? '' : nomMsg(m.de) + ' : ') + apercu(m.texte).slice(0, 60) : inf.sous)),
          h('span', { class: 'wa-meta' }, m ? h('small', {}, heureCourte(m.cree)) : null, x.nl ? h('span', { class: 'wa-nl' }, x.nl) : null))); }
    }
    function formGroupe(g) {
      const cleF = g ? g.id : 'nouveau'; if (!o.fg || o.fg.id !== cleF) o.fg = { id: cleF, nom: g ? g.nom : '', qui: new Set(g ? g.membres.filter(x => !estMoi(x)) : []) }; // la saisie survit au rafraîchissement
      const nom = h('input', { type: 'text', maxlength: '60', placeholder: 'Nom du groupe (ex. Session AGB janvier)', value: o.fg.nom }), choisis = o.fg.qui, msg = h('p', { class: 'msg' }); nom.addEventListener('input', () => { o.fg.nom = nom.value; });
      const chips = h('div', { class: 'wa-membres' }, DEST().map(k => { const b = h('button', { type: 'button', class: 'chip tag' + (choisis.has(k) ? ' actif' : '') }, avatar(k, 'mini'), EQUIPE[k][0].replace(/^Dr /, '').split(' ')[0]);
        b.addEventListener('click', () => { choisis.has(k) ? choisis.delete(k) : choisis.add(k); b.classList.toggle('actif', choisis.has(k)); }); return b; }));
      const ok = h('button', { class: 'btn btn-plein', onclick: async () => {
        const n = nom.value.trim(); if (!n) { msg.textContent = 'Donnez un nom au groupe.'; return; } if (!choisis.size) { msg.textContent = 'Choisissez au moins une personne.'; return; }
        ok.disabled = true; const membres = [E.profil.cle, ...choisis];
        try {
          if (g) await api('p_conv?id=eq.' + g.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ nom: n, membres, maj: new Date().toISOString() }) });
          else await api('p_conv', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ nom: n, membres, cree_par: E.profil.cle }) });
          await chargerGroupes(); if (!g) { const nv = (E.groupes || []).filter(x => x.nom === n && x.cree_par === E.profil.cle).pop(); if (nv) o.k = 'g:' + nv.id; } o.mode = ''; o.fg = null; toast(g ? 'Groupe « ' + n + ' » mis à jour.' : 'Groupe « ' + n + ' » créé avec ' + [...choisis].map(nomDe).join(', ') + '.'); aller('messages', !E.pile.length);
        } catch (e) { msg.textContent = 'Échec : ' + e.message; ok.disabled = false; }
      } }, g ? '✓ Enregistrer' : '✓ Créer le groupe');
      return h('div', { class: 'wa-form' }, h('b', {}, g ? 'Modifier le groupe' : 'Nouveau groupe privé'), nom, h('small', {}, '🔒 Seules les personnes choisies le verront. Vous en faites partie.'), chips, h('div', { class: 'bas-comp' }, ok, h('button', { class: 'btn btn-petit btn-lien', onclick: () => { o.mode = ''; o.fg = null; aller('messages', !E.pile.length); } }, 'Annuler'), msg), g ? h('button', { type: 'button', class: 'btn btn-petit bt-supg', onclick: () => supprimerGroupe(g) }, '🗑 Supprimer le groupe') : null);
    }
    dessinerListe();
    // --- fil de la discussion
    const inf = infoConv(o.k), cur = convs.find(x => x.k === o.k), ms = (cur ? cur.ms : []).slice(0, 200).reverse();
    const peutModif = inf.g && (inf.g.cree_par === E.profil.cle || E.profil.scope === 'tout');
    fil.append(h('div', { class: 'wa-tete' }, avatarConv(o.k, inf), h('div', { class: 'wa-tx' }, h('b', {}, inf.titre), inf.perso && !estMoi(inf.perso) ? h('small', {}, h('span', { 'data-prestx': inf.perso, class: 'pres-tx ' + presEtat(inf.perso) }, presTexte(inf.perso)), inf.sous ? ' · ' + inf.sous : '') : h('small', {}, inf.sous)),
      inf.perso ? boutonsAppel(inf.perso) : null,
      peutModif ? h('button', { class: 'btn btn-petit', 'data-ico': '✎', 'aria-label': 'Modifier les membres ou le nom', onclick: () => { o.mode = 'modif'; o.fg = null; dessinerListe(); } }, '✎ Membres / nom') : null,
      peutModif ? h('button', { class: 'btn btn-petit bt-supg', 'data-ico': '🗑', 'aria-label': 'Supprimer le groupe', title: 'Supprimer le groupe pour tous ses membres', onclick: () => supprimerGroupe(inf.g) }, '🗑 Supprimer le groupe') : null));
    const zm = h('div', { class: 'wa-msgs' }); let jour = '';
    if (!ms.length) zm.append(h('p', { class: 'vide' }, o.k.startsWith('p:') ? 'Aucun message avec ' + inf.titre + ' pour l\'instant. Écrivez le premier ci-dessous : lui seul (elle seule) le lira.' : 'Aucun message pour l\'instant.'));
    const vusPar = dernierVu(ms, o.k);
    for (const m of ms) { const j = String(m.cree).slice(0, 10); if (j !== jour) { jour = j; zm.append(h('div', { class: 'wa-jour' }, h('span', {}, dateFr(j)))); } zm.append(bulle(m, o.k)); const qui = vusPar.get(m.id); if (qui) zm.append(rangeeVu(qui, estMoi(m.de))); }
    fil.append(zm);
    if (o.k !== 'mentions') fil.append(composeurWa(o.k, inf)); else fil.append(h('p', { class: 'wa-aide' }, 'Pour répondre, ouvrez la discussion avec la personne (↩ sur le message).'));
    wa.append(liste, fil); ajout(c, wa);
    const pos = E.wa.pos && E.wa.pos.k === o.k && E.wa.pos.haut != null ? E.wa.pos.haut : null; if (pos == null) E.wa.pos = { k: o.k, haut: null };
    requestAnimationFrame(() => { zm.scrollTop = pos == null ? zm.scrollHeight : pos; zm.addEventListener('scroll', () => { if (zm.isConnected) E.wa.pos = { k: o.k, haut: zm.scrollHeight - zm.scrollTop - zm.clientHeight > 60 ? zm.scrollTop : null }; }); });
    if (o.k !== 'mentions' && E.wa.kFoc !== o.k) { E.wa.kFoc = o.k; requestAnimationFrame(() => { const a = document.activeElement, z = document.querySelector('#composeur textarea'); if (z && !(a && a !== z && /TEXTAREA|INPUT|SELECT/.test(a.tagName))) z.focus({ preventScroll: true }); }); } // v29
  }
  const caler = () => { const z = document.querySelector('.wa-msgs'); if (z && !(E.wa && E.wa.pos && E.wa.pos.haut != null)) z.scrollTop = z.scrollHeight; };
  const heureCourte = d => { const x = new Date(d), aj = new Date(); return x.toDateString() === aj.toDateString() ? x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };
  // v36 : adresses web et e-mail cliquables dans les messages
  const RX_LIEN = /https?:\/\/[^\s<>"«»]+|www\.[^\s<>"«»]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:[a-z0-9-]+\.)+(?:dz|com|fr|org|net|ai|io|app)(?![\w-])(?:\/[^\s<>"«»]*)?/gi;
  function avecLiens(tx) {
    tx = String(tx || ''); const S = []; let i = 0;
    for (const r of tx.matchAll(RX_LIEN)) {
      let u = r[0].replace(/[.,;:!?'’*]+$/, ''); while (/[)\]]$/.test(u) && u.split(/[(\[]/).length < u.split(/[)\]]/).length) u = u.slice(0, -1).replace(/[.,;:!?'’*]+$/, '');
      const mel = !/^(https?:|www\.)/i.test(u) && /^[^\/]+@/.test(u); let href; try { href = new URL(mel ? 'mailto:' + u : /^https?:/i.test(u) ? u : 'https://' + u); } catch (e) { continue; }
      if (!/^(https?|mailto):$/.test(href.protocol)) continue;
      S.push(tx.slice(i, r.index), h('a', { class: 'lien-m', href: href.href, target: mel ? null : '_blank', rel: 'noopener noreferrer' }, u)); i = r.index + u.length;
    }
    S.push(tx.slice(i)); return S.filter(x => x !== '');
  }
  function bulle(m, k) {
    const moi = estMoi(m.de), s = m.sess && sessionDe(m.sess), t = m.tache && E.taches.find(x => x.id === m.tache), stk = autocollant(m.texte, m.de);
    if (m.supprime) { const x = h('div', { class: 'wa-b' + (moi ? ' moi' : ''), id: 'm-' + m.id }, moi ? null : avatar(m.de, 'mini')), z = h('div', { class: 'wa-bc wa-supp' }, barreReac(m, true), h('div', { class: 'mt' }, '🚫 ' + (m.de === E.profil.cle ? 'Vous avez' : nomComplet(m.de) + ' a') + ' supprimé un message'), h('div', { class: 'wa-pied' }, h('small', {}, new Date(m.cree).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))));
      z.addEventListener('click', e => { if (!e.target.closest('button')) { document.querySelectorAll('.wa-b.rb-ouvert').forEach(y => y !== x && y.classList.remove('rb-ouvert')); x.classList.toggle('rb-ouvert'); } }); x.append(z); return x; }
    const bc = h('div', { class: 'wa-bc' + (stk ? ' wa-stk' : '') },
        barreReac(m),
        m.repond ? citation(E.msgs.find(x => x.id === m.repond)) : null,
        !moi && !k.startsWith('p:') ? h('b', { class: 'wa-auteur', style: { color: (EQUIPE[m.de] || [0, '#1F5FA8'])[1] } }, nomComplet(m.de)) : moi && (!k.startsWith('p:') || stk || pjDe(m).length) ? h('b', { class: 'wa-auteur wa-moi' }, avatar(m.de, 'mini'), nomComplet(m.de) + (m.de === E.profil.cle ? ' (vous)' : '')) : null,
        (m.tags || []).length ? h('div', { class: 'tags-msg' }, m.tags.map(x => h('span', { class: 'tag-m' + (estMoi(x) ? ' moi' : '') }, '@' + (estMoi(x) ? 'vous' : nomMsg(x))))) : null,
        s ? h('a', { href: '#', class: 'lien-s', style: { borderLeftColor: coulSession(s) }, onclick: e => { e.preventDefault(); ficheSession(s.id); } }, logo(s.data.client, true), h('span', {}, (s.data.client || '') + ' · ' + (s.data.titre || s.id) + ' · ' + dateFr(s.debut))) : null,
        t && !(window.LX && LX.lire(m)) ? h('div', { class: 'lien-t' }, '✅ Tâche : ' + (t.data.titre || t.id)) : null,
        stk || (E.wa.edit && E.wa.edit.id === m.id ? editeur(m) : pjDe(m).length && /^(📎|🎤) /.test(m.texte) ? null : window.LX && LX.lire(m) ? lxEl(LX.bulle(m)) : h('div', { class: 'mt' }, avecLiens(m.texte))),
        lignePj(m),
        ligneReac(m),
        h('div', { class: 'wa-pied' }, moi && m.de === E.profil.cle ? h('button', { type: 'button', class: 'wa-corb', title: 'Supprimer ce message', 'aria-label': 'Supprimer ce message', onclick: e => { e.stopPropagation(); demanderSuppr(m, e.currentTarget); } }, '🗑') : null, /^📞 Appel (manqué|non abouti)/.test(m.texte) && k.startsWith('p:') && window.EVA && EVA.dispo() ? h('button', { class: 'btn-lien', onclick: e => { e.stopPropagation(); EVA.appeler(k.slice(2)); } }, '📞 Rappeler') : null, k === 'mentions' || (k !== 'equipe' && !k.startsWith('p:') && !moi) ? h('button', { class: 'btn-lien', title: 'Répondre en privé', onclick: () => { E.wa.k = 'p:' + m.de; aller('messages', !E.pile.length); } }, '↩ en privé') : null,
          h('small', {}, (m.modifie ? 'modifié · ' : '') + new Date(m.cree).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })), moi && k !== 'mentions' ? coches(m, k) : null));
    const b = h('div', { class: 'wa-b' + (moi ? ' moi' : ''), id: 'm-' + m.id }, moi ? null : avatar(m.de, 'mini'), bc);
    bc.addEventListener('click', e => { if (!e.target.closest('button,a,select,textarea,input')) { document.querySelectorAll('.wa-b.rb-ouvert').forEach(x => x !== b && x.classList.remove('rb-ouvert')); b.classList.toggle('rb-ouvert'); } });
    return b;
  }
  // ---------- v17 (22/12) : émojis, réactions, autocollants animés, réponse citée ----------
  const EMO = [["😀", "Smileys", "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😌 😍 🥰 😘 😋 😜 🤪 😎 🤩 🥳 😏 🤔 🤨 😐 😶 🙄 😬 😴 🤗 🤭 🫡 😮 😯 😲 😳 🥺 😢 😭 😤 😡 🤯 😱 😓 🤒 🤧 😷 🙃 🫠"], ["👍", "Gestes", "👍 👎 👌 ✌️ 🤞 🤝 🙏 👏 🙌 👐 🤲 💪 👋 🤚 ✋ 👊 ✊ 🤛 🤜 👉 👈 👆 👇 ☝️ 🫶 🤙 ✍️ 👀 🧠 🫵"], ["❤️", "Cœurs", "❤️ 🧡 💛 💚 💙 💜 🤍 🖤 🤎 💖 💗 💓 💞 💕 💝 💯 ✨ ⭐ 🌟 💫 🔥 💥"], ["💼", "Travail", "💼 📅 🗓️ 📌 📎 📝 ✅ ☑️ ❌ ⚠️ ❗ ❓ 📊 📈 📉 💡 🔔 📣 📢 📧 📨 📞 📱 💻 🖨️ 📄 📁 🗂️ 🔒 🔑 ⏰ ⏳ 🚀 🎯 🏆 🥇 🎓 📚 🏢 ✈️ 🚗 ☕"], ["🎉", "Fête", "🎉 🎊 🥂 🍾 🎁 🎈 🎂 🍰 🌹 💐 🌸 🌺 ☀️ 🌙 🌈 ❄️ 🌍 🇩🇿 🕌 🤲 🍵 🥐 🍽️ ⚽"]], REAC = ["👍", "❤️", "😂", "😮", "😢", "🙏"], STK = [["bravo", "👏", "Bravo !", "pop"], ["merci", "🙏", "Merci !", "pulse"], ["felicitations", "🎉", "Félicitations !", "tada"], ["top", "👍", "Top !", "bounce"], ["fait", "✅", "C'est fait", "pop"], ["plaisir", "❤️", "Avec plaisir", "pulse"], ["bonjour", "👋", "Bonjour !", "wave"], ["journee", "☀️", "Bonne journée", "spin"], ["courage", "💪", "Courage !", "shake"], ["parti", "🚀", "C'est parti !", "fly"], ["champion", "🏆", "Champion !", "tada"], ["regarde", "🤔", "Je regarde", "tilt"], ["urgent", "🚨", "Urgent", "flash"], ["cafe", "☕", "Pause café", "float"], ["rire", "😂", "Mort de rire", "shake"], ["bienvenue", "🌟", "Bienvenue !", "spin"], ["bravo_evidencia", "👏", "Bravo EVIDENCIA", "gif"]];
  const stkDe = id => STK.find(x => x[0] === id);
  const idStk = tx => { const r = /^::stk:([a-z_]+)::$/.exec(String(tx || '').trim()); return r && stkDe(r[1]) ? r[1] : null; };
  const apercu = tx => { const i = idStk(tx); return i ? stkDe(i)[1] + ' Autocollant « ' + stkDe(i)[2] + ' »' : String(tx || ''); };
  // v52 : on confirme avant d'envoyer un GIF ou un autocollant ; la fenêtre se ferme au premier clic, donc un seul envoi
  function confirmerStk(x, k, envoi) { document.querySelector('.stk-conf')?.remove(); const avant = document.activeElement, fermer = () => { z.remove(); avant && avant.isConnected && avant.focus(); };
    const oui = h('button', { type: 'button', class: 'oui', onclick: () => { if (oui.disabled) return; oui.disabled = true; z.remove(); envoi(); } }, 'Envoyer');
    const z = h('div', { class: 'stk-conf', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Confirmer avant envoi' }, h('div', {}, h('p', {}, 'Envoyer à ', h('b', {}, infoConv(k).titre), ' ?'), h('div', { class: 'skc-v' }, dessinStk(x, E.profil.cle)), h('div', { class: 'skc-b' }, h('button', { type: 'button', class: 'non', onclick: fermer }, 'Annuler'), oui)));
    z.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); }); document.body.append(z); oui.focus(); }
  // v52 : GIF de la personne qui envoie (photo et prénom), lus dans la base une fois connecté ; sans photo sinon.
  // Nouveaux GIF sans remise en ligne : une ligne dans p_gif_cat (id, emoji, titre, ordre) et les images dans p_gif sous « id:personne » et « id:sans_photo ».
  const GIF_DE = new Map(), GIF_SEUL = 'bravo_sans_photo.gif', BRAVO = 'bravo_evidencia', lesGif = () => STK.filter(x => x[3] === 'gif');
  async function chargerGifs() { if (E.gifCat && !E.msgs.some(m => { const q = /^::stk:([a-z_]+)::$/.exec(m.texte || ''); return q && !stkDe(q[1]); })) return;
    try { for (const g of await api('p_gif_cat?select=id,emoji,titre,rubrique&order=ordre') || []) if (!stkDe(g.id)) STK.push([g.id, g.emoji, g.titre, 'gif', g.rubrique || '']); E.gifCat = 1; } catch (e) {} }
  const lireGif = c => api('p_gif?select=data&cle=eq.' + encodeURIComponent(c)).then(L => (L && L[0] && L[0].data) || null);
  function imgGif(x, de, zoom, vig) { const id = x[0], fin = vig ? ':v' : '', c = id === BRAVO ? de : id + ':' + (de || 'sans_photo') + fin;
    const im = h('img', { class: 'stk-gif' + (id === BRAVO ? '' : ' stk-libre'), alt: x[2], title: x[2] }); im.addEventListener('load', caler);
    if (zoom) im.addEventListener('click', e => { e.stopPropagation(); const fond = h('div', { class: 'pj-zoom', title: 'Fermer' }, h('img', { src: im.src, alt: im.alt })); fond.addEventListener('click', () => fond.remove()); document.body.append(fond); });
    if (!c) { im.src = GIF_SEUL; return im; } if (typeof GIF_DE.get(c) === 'string') { im.src = GIF_DE.get(c); return im; }
    if (!GIF_DE.has(c)) GIF_DE.set(c, lireGif(c).then(d => d || (id === BRAVO ? GIF_SEUL : lireGif(id + ':sans_photo' + fin))).then(d => { if (!d) throw new Error('GIF absent'); GIF_DE.set(c, d); return d; }).catch(() => { GIF_DE.delete(c); return id === BRAVO ? GIF_SEUL : ''; }));
    GIF_DE.get(c).then(d => { if (d) im.src = d; }); return im; }
  function panneauGif(choisir) { return h('div', { class: 'emo-pan' }, h('div', { class: 'emo-tabs' }, h('span', { class: 'emo-tlib', style: { marginLeft: 0 } }, 'Vos GIF : choisissez, puis confirmez')),
      [['Entre nous', lesGif().filter(x => !x[4])], ['Au travail', lesGif().filter(x => x[4])]].filter(g => g[1].length).map(g => h('div', {}, h('b', { class: 'gif-rub' }, g[0]), h('div', { class: 'stk-grille' }, g[1].map(x => h('button', { type: 'button', title: x[2], onclick: () => choisir(x) }, dessinStk(x, E.profil.cle, false, true))))))); }
  function dessinStk(x, de, zoom, vig) { if (x[3] === 'gif') return imgGif(x, de, zoom, vig); return h('span', { class: 'stk a-' + x[3], title: x[2] }, h('i', { 'aria-hidden': 'true' }, x[1]), h('b', {}, x[2])); }
  function autocollant(tx, de) { const i = idStk(tx); return i ? dessinStk(stkDe(i), de, true) : null; }
  function citation(c) {
    if (!c) return h('div', { class: 'cite' }, h('b', {}, 'Message cité'), h('span', {}, 'Message non disponible'));
    return h('button', { type: 'button', class: 'cite', title: 'Voir le message cité', onclick: () => { const z = document.getElementById('m-' + c.id); if (z) { z.scrollIntoView({ block: 'center', behavior: 'smooth' }); const bc = z.querySelector('.wa-bc'); bc.classList.remove('wa-flash'); void bc.offsetWidth; bc.classList.add('wa-flash'); } } },
      h('b', {}, estMoi(c.de) ? 'Vous' : nomComplet(c.de)), h('span', {}, apercu(c.texte).slice(0, 120)));
  }
  // ---------- v21 (22/12) : pièces jointes ----------
  const PJ_NB = 20;
  // Petites images des vidéos et gros fichiers : chacune n'est lue qu'une fois
  const PJ_VIG = new Map(); async function chargerVig() { const L = await api('p_pj?select=id,vignette&vignette=not.is.null&id=gt.' + Math.max(0, ...PJ_VIG.keys()) + '&order=id.asc&limit=1000'); for (const r of L || []) PJ_VIG.set(r.id, r.vignette); }
  async function chargerPj() { try { const L = await api('p_pj?select=id,msg,nom,type,taille,chemin,poids&order=id.desc&limit=4000'); await chargerVig().catch(() => {}); const M = new Map(); for (const r of (L || []).reverse()) { if (r.poids) r.taille = r.poids; r.vignette = PJ_VIG.get(r.id); if (!M.has(r.msg)) M.set(r.msg, []); M.get(r.msg).push(r); } E.pj = M; } catch (e) { E.pj = E.pj || new Map(); } }
  const pjDe = m => (E.pj && E.pj.get(m.id)) || [];
  const taillePj = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
  const iconePj = (ty, nom) => /^image\//.test(ty) ? '🖼' : /pdf/.test(ty) || /\.pdf$/i.test(nom) ? '📕' : /sheet|excel|csv/.test(ty) || /\.(xlsx?|csv)$/i.test(nom) ? '📗' : /word|document/.test(ty) || /\.docx?$/i.test(nom) ? '📘' : /presentation|powerpoint/.test(ty) || /\.pptx?$/i.test(nom) ? '📙' : /zip|compressed/.test(ty) ? '🗜' : /^audio\//.test(ty) ? '🎵' : /^video\//.test(ty) ? '🎬' : '📄';
  const PJ_DATA = new Map();
  // Gros fichiers : lus par un lien signé, valable quelques heures et donné par la base aux seuls participants
  const PJ_LIEN = new Map();
  async function lienPj(p, dl) { let x = PJ_LIEN.get(p.id); if (!x || Date.now() - x.t > 3 * 3600e3) { const j = await api('rpc/p_fichier_lien', { method: 'POST', body: JSON.stringify({ p_id: p.id }) }); if (!j) throw new Error('fichier non accessible'); PJ_LIEN.set(p.id, x = { t: Date.now(), u: C.url + '/functions/v1/fichiers?j=' + encodeURIComponent(j) }); } return x.u + (dl ? '&dl=1' : ''); }
  async function dataGros(p) { const q = await fetch(await lienPj(p)); if (!q.ok) throw new Error('fichier non lu, réessayez'); const b = await q.blob(); return lirePj(new Blob([b], { type: p.type || b.type })); }
  // Dépôt d'un gros fichier par morceaux de 6 Mo, chacun réessayé ; rien n'est visible tant que le message n'est pas parti
  async function deposerPj(f, dire) {
    if (f.size > 200e6) throw new Error('« ' + f.name + ' » pèse ' + EVR.poids(f.size) + ' ; le maximum actuel est de 200 Mo par fichier');
    const place = await api('rpc/p_fichiers_place', { method: 'POST', body: '{}' }).catch(() => null); if (place && place.utilise + f.size > place.total) throw new Error('l\'espace de stockage est plein, prévenez la direction');
    const M = 6000000, n = Math.ceil(f.size / M), chemin = E.profil.cle + '/' + crypto.randomUUID(), fait = new Array(n).fill(0), maj = () => dire(fait.reduce((a, b) => a + b, 0) / f.size); let i = 0;
    const un = async k => { const bout = f.slice(k * M, (k + 1) * M); for (let e = 1; ; e++) { const t = await valide(); const s = await new Promise(ok => { const x = new XMLHttpRequest(); x.open('POST', C.url + '/storage/v1/object/messagerie/' + chemin + '/' + k); x.setRequestHeader('apikey', C.cle); x.setRequestHeader('Authorization', 'Bearer ' + t); x.setRequestHeader('Content-Type', 'application/octet-stream'); x.upload.onprogress = y => { fait[k] = Math.min(bout.size, y.loaded); maj(); }; x.onload = () => ok(x.status === 400 && /"409"|Duplicate/.test(x.responseText) ? 409 : x.status); x.onerror = x.onabort = () => ok(0); x.send(bout); });
      if ((s >= 200 && s < 300) || s === 409) { fait[k] = bout.size; maj(); return; } if (e >= 5) throw new Error(s ? 'le dépôt du fichier a été refusé (' + s + ')' : 'la connexion a coupé pendant l\'envoi'); fait[k] = 0; await new Promise(ok => setTimeout(ok, 1000 * e * e)); } };
    await Promise.all([0, 1].map(async () => { while (i < n) await un(i++); })); return { chemin, parts: n, morceau: M };
  }
  const poserPj = (id, d) => api('p_pj', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ msg: id, cle: E.profil.cle, nom: d.nom, type: d.type, ...(d.chemin ? { taille: Math.min(d.taille, 8388608), data: '', chemin: d.chemin, parts: d.parts, morceau: d.morceau, poids: d.poids, vignette: d.vignette || null, empreinte: d.empreinte || null } : { taille: d.taille, data: d.data, ...(d.vignette ? { vignette: d.vignette } : {}) }) }) });
  async function ouvrirPj(p) { const g = EVR.genre(p); if (g === 'doc' && !(estDoc(p) && p.taille <= 60 * 1048576)) return telechargerPj(p); if (g === 'doc') { toast('Ouverture de « ' + p.nom + ' »…'); return APD.voir(await dataPj(p), p.type, p.nom); } EVR.grand(g, p.chemin && g !== 'image' ? lienPj(p) : dataPj(p), p.nom, p.vignette); }
  async function dataPj(p) { if (PJ_DATA.has(p.id)) return PJ_DATA.get(p.id); if (p.chemin) { const d = await dataGros(p); if (p.taille < 30 * 1048576) PJ_DATA.set(p.id, d); return d; } const L = await api('p_pj?select=data&id=eq.' + p.id); if (!L || !L[0]) throw new Error('Fichier introuvable'); PJ_DATA.set(p.id, L[0].data); return L[0].data; }
  async function telechargerPj(p, bt) {
    const av = bt && bt.textContent; if (bt) { bt.disabled = true; bt.textContent = '⏳'; }
    try { if (p.chemin) { const a = h('a', { href: await lienPj(p, true), download: p.nom, rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); toast('📥 « ' + p.nom + ' » arrive dans vos Téléchargements.'); return; } const d = await dataPj(p), b64 = d.slice(d.indexOf(',') + 1), bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u8], { type: p.type || 'application/octet-stream' })), a = h('a', { href: url, download: p.nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast('📥 « ' + p.nom + ' » enregistré dans vos Téléchargements.'); }
    catch (e) { toast('Téléchargement impossible : ' + e.message); } finally { if (bt) { bt.disabled = false; bt.textContent = av; } }
  }
  const estDoc = p => !/^(image|audio|video)\//.test(p.type || '') && window.APD && APD.peut(p.type, p.nom || p.name);
  if (window.APD) { const js = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('lecteur PDF indisponible')); document.head.append(s); }); let L = null; APD.pdfjs = () => L || (L = js('pdfjs/pdf.min.js').then(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs/pdf.worker.min.js'; return pdfjsLib; }).catch(e => { L = null; throw e; })); }
  const NOM_BRAVO = 'Bravo EVIDENCIA.gif'; // v52
  const OBS = 'IntersectionObserver' in window ? new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { OBS.unobserve(x.target); x.target.__voir(); } }, { rootMargin: '300px' }) : null;
  function quandVisible(el, f, vite) { if (vite || !OBS) return f(); el.__voir = f; OBS.observe(el); }
  // v54 : vidéo lue dans la discussion ; la même balise est gardée au redessin, la lecture continue
  const VIDS = new Map(), sansExt = n => String(n || '').replace(/\.\w+$/, ''), estVideo = p => /^video\//.test(p.type || ''), estImg = p => /^image\/(png|jpe?g|gif|webp)$/.test(p.type || '');
  function creerVideo(p, d) {
    const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.title = p.nom; let essai = 0;
    const b = p.chemin ? '' : atob(d.slice(d.indexOf(',') + 1)), u8 = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
    v.addEventListener('play', () => { v.__joue = true; VOC_AU.forEach(a => { try { a.pause(); } catch (e) {} }); VIDS.forEach(x => { if (x !== v) x.pause(); }); }); v.addEventListener('pause', () => { v.__joue = false; }); v.addEventListener('loadedmetadata', caler);
    v.addEventListener('error', () => { if (!essai++) { v.src = d; v.play().catch(() => {}); return; } VIDS.delete(p.id); const z = v.parentNode; if (z) { vider(z); z.textContent = '🎬 Lecture impossible ici : téléchargez avec ⬇'; } });
    v.src = p.chemin ? d : URL.createObjectURL(new Blob([u8], { type: /quicktime/.test(p.type) ? 'video/mp4' : p.type.split(';')[0] })); VIDS.set(p.id, v); return v;
  }
  function lecteurVideo(p, aff, dl) {
    const z = h('div', { class: 'pj-vid' + (aff ? ' aff' : '') }), lib = aff ? '▶ Musique' : '▶', carte = h('div', { class: 'pj-c pj-img' }, z, h('div', { class: 'pj-t' }, h('b', { title: p.nom }, sansExt(p.nom)), h('small', {}, '🎬 Vidéo avec le son · ' + taillePj(p.taille))), dl), deja = VIDS.get(p.id);
    z.addEventListener('click', e => { e.stopPropagation(); const b = z.querySelector('.vid-bt'); if (aff && b && !b.contains(e.target)) b.click(); }); // toute l'image lance la musique
    if (deja) { const joue = deja.__joue; z.append(deja); if (joue) setTimeout(() => { if (deja.isConnected) deja.play().catch(() => {}); }, 0); return carte; }
    const bt = h('button', { type: 'button', class: 'vid-bt', title: 'Lire la vidéo avec le son', 'aria-label': 'Lire la vidéo « ' + sansExt(p.nom) + ' »' }, lib); z.append(bt);
    bt.addEventListener('click', async () => { if (bt.disabled) return; bt.disabled = true; bt.textContent = '⏳';
      try { const d = p.chemin ? await lienPj(p) : PJ_DATA.get(p.id) || await dataPj(p), v = VIDS.get(p.id) || creerVideo(p, d), ici = bt.isConnected ? bt.parentNode : document.querySelector('.pj-vid[data-vid="' + p.id + '"]'); if (!ici) return; const im = ici.querySelector('img'); if (im) v.addEventListener('ended', () => { VIDS.delete(p.id); bt.disabled = false; bt.textContent = lib; if (v.parentNode) v.parentNode.replaceChildren(im, bt); }); /* fin : le GIF revient */ vider(ici); ici.append(v); v.play().catch(() => {}); }
      catch (e) { toast('Vidéo indisponible : ' + e.message); bt.disabled = false; bt.textContent = lib; } });
    z.dataset.vid = p.id; if (!aff && p.vignette) z.prepend(h('img', { alt: '', src: p.vignette }));
    quandVisible(carte, async () => { if (aff) try { const d = await dataPj(aff); if (!z.querySelector('video,img')) { const im = h('img', { alt: sansExt(p.nom) }); im.addEventListener('load', caler); im.src = d; z.prepend(im); } } catch (e) {} if (!p.chemin && p.taille <= 3 * 1048576) dataPj(p).catch(() => {}); }, !!aff && PJ_DATA.has(aff.id)); // chargée d'avance : la lecture part au premier clic, Safari compris
    return carte;
  }
  function lignePj(m) {
    const T = pjDe(m); if (!T.length) return null; const afficheDe = p => T.find(x => estImg(x) && sansExt(x.nom) === sansExt(p.nom)), L = T.filter(p => !(estImg(p) && T.some(x => estVideo(x) && sansExt(x.nom) === sansExt(p.nom))));
    return h('div', { class: 'pj-l' }, L.map(p => { if (/^audio\//.test(p.type)) return lecteurVocal(p); if (p.nom === NOM_BRAVO) return imgGif(stkDe(BRAVO), m.de, true); const img = /^image\/(png|jpe?g|gif|webp)$/.test(p.type), doc = !img && estDoc(p);
      const dl = h('button', { type: 'button', class: 'pj-dl', title: 'Télécharger « ' + p.nom + ' »' }, '⬇'); dl.addEventListener('click', e => { e.stopPropagation(); telechargerPj(p, dl); }); if (estVideo(p)) return lecteurVideo(p, afficheDe(p), dl);
      const carte = h('div', { class: 'pj-c' + (img ? ' pj-img' : '') + (doc ? ' pj-img pj-doc' : '') }, img || doc ? h('div', { class: 'pj-ap' }, '⏳') : h('span', { class: 'pj-ic' }, iconePj(p.type, p.nom)), h('div', { class: 'pj-t' }, h('b', { title: p.nom }, p.nom), h('small', {}, taillePj(p.taille))), dl);
      if (doc) { const z = carte.querySelector('.pj-ap'), poser = x => { const im = h('img', { alt: 'Aperçu de ' + p.nom }); im.addEventListener('load', caler); im.src = x; vider(z); z.append(im); }; z.title = 'Voir le contenu';
        const mini = () => dataPj(p).then(d => APD.mini(p.id, d, p.type, p.nom)).then(poser).catch(() => { z.textContent = '👁 Aperçu impossible pour ce fichier'; });
        z.addEventListener('click', async e => { e.stopPropagation(); try { const d = await dataPj(p); if (!z.querySelector('img')) mini(); APD.voir(d, p.type, p.nom); } catch (x) { toast('Fichier indisponible : ' + x.message); } });
        if (p.vignette) poser(p.vignette); else if (p.taille > 3 * 1048576 && !PJ_DATA.has(p.id)) z.textContent = '👁 Voir le contenu'; else quandVisible(carte, mini, PJ_DATA.has(p.id)); }
      if (img && p.chemin && p.vignette) { const z = carte.querySelector('.pj-ap'), im = h('img', { src: p.vignette, alt: p.nom }); im.addEventListener('load', caler); vider(z).append(im); z.title = 'Agrandir'; z.addEventListener('click', e => { e.stopPropagation(); ouvrirPj(p); }); }
      else if (img) quandVisible(carte, () => dataPj(p).then(d => { const z = carte.querySelector('.pj-ap'); if (z) { vider(z); const im = h('img', { src: d, alt: p.nom }); im.addEventListener('load', caler); im.addEventListener('error', () => { vider(z); z.textContent = '🖼 Aperçu impossible : téléchargez avec ⬇'; }); z.append(im); z.title = 'Agrandir'; z.addEventListener('click', e => { e.stopPropagation(); const fond = h('div', { class: 'pj-zoom', title: 'Fermer' }, h('img', { src: d, alt: p.nom })); fond.addEventListener('click', () => fond.remove()); document.body.append(fond); }); } }).catch(() => { const z = carte.querySelector('.pj-ap'); if (z) z.textContent = '🖼'; }), PJ_DATA.has(p.id));
      return carte; }));
  }
  // ---------- v22 (22/12) : messages vocaux ----------
  const dureeTxt = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const dureeNom = nom => { const r = /(\d+)-(\d\d)\.\w+$/.exec(nom || ''); return r ? +r[1] * 60 + +r[2] : 0; };
  const VOC_AU = new Map(), VOC_VIT = { v: 1 }; // v52 : le son survit au redessin de l'écran
  function lecteurVocal(p, dataDirecte) {
    const bt = h('button', { type: 'button', class: 'voc-bt', title: 'Écouter', 'aria-label': 'Écouter le message vocal' }, '▶');
    const barre = h('input', { type: 'range', class: 'voc-barre', min: '0', max: '1000', value: '0', 'aria-label': 'Position' });
    const tps = h('small', { class: 'voc-t' }, dureeTxt(dureeNom(p.nom)));
    const z = h('div', { class: 'voc', 'data-pj': p.id || '' }, bt, barre, tps, p.id ? h('button', { type: 'button', class: 'voc-dl', title: 'Télécharger', onclick: e => { e.stopPropagation(); telechargerPj(p, e.currentTarget); } }, '⬇') : null);
    const vit = h('button', { type: 'button', class: 'voc-vit', title: 'Vitesse de lecture', 'aria-label': 'Vitesse de lecture' }, '1×'); tps.after(vit);
    const cle = p.id || Symbol('vocal'); let au = VOC_AU.get(cle) || null;
    const duree = () => au && isFinite(au.duration) && au.duration ? au.duration : dureeNom(p.nom);
    const maj = () => { const joue = !!au && !au.paused && !au.ended, dur = duree(); bt.textContent = joue ? '⏸' : '▶'; bt.title = joue ? 'Pause' : 'Écouter'; z.classList.toggle('lit', joue); vit.textContent = String(VOC_VIT.v).replace('.', ',') + '×';
      const c = au && !au.ended ? au.currentTime : 0; barre.value = String(dur ? Math.round(c / dur * 1000) : 0); tps.textContent = (c > 0 ? dureeTxt(c) + ' / ' : '') + dureeTxt(dur); };
    const prep = async () => { if (au) return au; const d = dataDirecte || await dataPj(p); if (VOC_AU.has(cle)) { au = VOC_AU.get(cle); au.__maj = maj; return au; }
      const bin = atob(d.slice(d.indexOf(',') + 1)), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      au = new Audio(); au.preload = 'auto'; au.src = URL.createObjectURL(new Blob([u8], { type: (p.type || 'audio/mp4').split(';')[0] })); VOC_AU.set(cle, au); au.__maj = maj;
      const a = au; for (const ev of ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata']) a.addEventListener(ev, () => a.__maj());
      a.addEventListener('error', () => { a.__maj(); toast('Ce navigateur ne lit pas ce vocal : téléchargez-le (⬇) ou ouvrez-le dans Safari / Chrome à jour.'); });
      return a; };
    if (au) { au.__maj = maj; } maj();
    bt.addEventListener('click', async e => { e.stopPropagation(); try { if (!au) bt.textContent = '⏳'; const a = await prep();
      if (a.paused) { for (const x of VOC_AU.values()) if (x !== a && !x.paused) x.pause(); a.playbackRate = VOC_VIT.v; await a.play(); } else a.pause(); a.__maj(); } catch (er) { maj(); toast('Lecture impossible : ' + er.message); } });
    vit.addEventListener('click', e => { e.stopPropagation(); VOC_VIT.v = VOC_VIT.v === 1 ? 1.5 : VOC_VIT.v === 1.5 ? 2 : 1; if (au) au.playbackRate = VOC_VIT.v; maj(); });
    barre.addEventListener('click', e => e.stopPropagation());
    barre.addEventListener('input', async () => { const v = +barre.value, a = await prep(), dur = duree(); if (dur) a.currentTime = v / 1000 * dur; });
    return z;
  }
  const FORMATS_VOC = [['audio/mp4;codecs=mp4a.40.2', 'm4a'], ['audio/mp4', 'm4a'], ['audio/webm;codecs=opus', 'webm'], ['audio/webm', 'webm'], ['audio/ogg;codecs=opus', 'ogg']];
  function aideMicro(e, msg) { // v27 : explique comment autoriser le micro, selon l'appareil
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), andr = /Android/.test(ua), dock = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const chrome = /Chrome\/|CriOS\//.test(ua) && !/Edg\//.test(ua), safari = /Safari\//.test(ua) && !chrome && !/Edg\//.test(ua);
    if (e && e.name === 'NotFoundError') { msg.textContent = '🎤 Aucun micro détecté sur cet appareil. Branchez un micro ou un casque, puis réessayez.'; return; }
    const etapes = ios ? ['Ouvrez l\'app Réglages de l\'iPhone, puis « Applications » > « Safari » > « Microphone » : choisissez « Demander » ou « Autoriser ».', 'Ou, dans Safari : touchez « aA » (ou ⋯) à gauche de l\'adresse > « Réglages du site web » > Microphone > « Autoriser ».', 'Revenez ici et touchez 🎤.']
      : andr ? ['Dans Chrome : touchez ⋮ > « Paramètres » > « Paramètres des sites » > « Micro », puis autorisez evidencia.dz.', 'Ou touchez l\'icône à gauche de l\'adresse > « Autorisations » > Micro.', 'Revenez ici et touchez 🎤.']
      : dock && safari ? ['Dans le menu en haut de l\'écran, cliquez sur le nom de l\'application (EVIDENCIA) > « Réglages… » > « Sites web » > « Microphone ».', 'Pour evidencia.dz, choisissez « Autoriser ».', 'Refermez les réglages et cliquez sur 🎤.']
      : safari ? ['Menu Safari > « Réglages pour evidencia.dz… » (ou Safari > Réglages > Sites web > Microphone).', 'Pour evidencia.dz, choisissez « Autoriser ».', 'Cliquez à nouveau sur 🎤.']
      : chrome ? ['Cliquez sur l\'icône ⚙/🔒 à gauche de l\'adresse (dans l\'appli du Dock : menu ⋮ > « Infos sur l\'application » > « Paramètres du site »).', 'À la ligne « Micro », choisissez « Autoriser », puis rechargez la page (Cmd + R).', 'Cliquez à nouveau sur 🎤.']
      : ['Autorisez le micro pour evidencia.dz dans les réglages de votre navigateur, puis cliquez à nouveau sur 🎤.'];
    const mac = /Macintosh/.test(ua) && !ios;
    vider(msg); msg.append(h('b', {}, '🎤 Le micro est bloqué pour evidencia.dz. Pour l\'autoriser :'), h('ol', { class: 'voc-aide' }, etapes.map(x => h('li', {}, x))),
      mac ? h('small', {}, 'Si rien ne change : Réglages Système du Mac > « Confidentialité et sécurité » > « Microphone » : activez ' + (chrome ? 'Google Chrome' : 'Safari') + '.') : '');
  }
  function enregistreur(k, surFini, msg) { // v29 : l'enregistrement vit dans E.voc et survit au redessin de l'écran
    const zone = h('div', { class: 'voc-rec', hidden: true }), bt = h('button', { type: 'button', title: 'Message vocal : cliquez, parlez, puis ➤ pour envoyer', 'aria-label': 'Enregistrer un message vocal' }, '🎤');
    let chrono = null;
    const afficher = () => { const v = E.voc; clearInterval(chrono); vider(zone); if (!v || v.k !== k) { zone.hidden = true; bt.classList.remove('on'); bt.textContent = '🎤'; return; }
      zone.hidden = false; bt.classList.add('on'); bt.textContent = '■';
      const tps = h('b', {}, dureeTxt((Date.now() - v.t0) / 1000));
      zone.append(h('span', { class: 'voc-point' }), h('span', {}, 'Enregistrement… '), tps, h('small', {}, ' · ➤ pour envoyer'),
        h('button', { type: 'button', class: 'btn btn-petit', onclick: () => arreter(true) }, '✕ Annuler'),
        h('button', { type: 'button', class: 'btn btn-petit', title: 'Arrêter pour réécouter avant d\'envoyer', onclick: () => arreter(false) }, '■ Réécouter'));
      chrono = setInterval(() => { if (!zone.isConnected || E.voc !== v) { clearInterval(chrono); return; } const s = (Date.now() - v.t0) / 1000; tps.textContent = dureeTxt(s); }, 250); };
    const arreter = annule => { const v = E.voc; if (!v) return Promise.resolve(null); v.annule = !!annule; try { if (v.rec.state !== 'inactive') v.rec.stop(); } catch (e) { v.terminer(); } return v.fini; };
    bt.addEventListener('click', async () => {
      bt.classList.remove('voc-appel');
      if (E.voc) { if (E.voc.k === k) arreter(false); else msg.textContent = '🎤 Un vocal est déjà en cours dans une autre discussion : terminez-le d\'abord.'; return; }
      if (bt.disabled) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { msg.textContent = '🎤 Ce navigateur ne permet pas d\'enregistrer : utilisez Safari ou Chrome à jour.'; return; }
      bt.disabled = true; bt.textContent = '⏳'; msg.textContent = '';
      let flux; try { flux = await Promise.race([navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), new Promise((_, ko) => setTimeout(() => ko({ name: 'Delai' }), 15000))]); }
      catch (e) { bt.disabled = false; bt.textContent = '🎤'; if (e && e.name === 'Delai') msg.textContent = '🎤 Le navigateur n\'a pas répondu à la demande de micro. Cliquez à nouveau sur 🎤.'; else aideMicro(e, msg); return; }
      bt.disabled = false;
      const f = FORMATS_VOC.find(([ty]) => { try { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(ty); } catch (e) { return false; } }) || ['', 'webm'];
      let rec; try { rec = new MediaRecorder(flux, f[0] ? { mimeType: f[0], audioBitsPerSecond: 64000 } : {}); } catch (e) { try { rec = new MediaRecorder(flux); } catch (e2) { flux.getTracks().forEach(x => x.stop()); bt.textContent = '🎤'; msg.textContent = '🎤 Enregistrement impossible sur ce navigateur (' + (e2.name || 'erreur') + ') : utilisez Safari ou Chrome à jour.'; return; } }
      const v = { k, rec, flux, t0: Date.now(), morceaux: [], annule: false }; let fin;
      v.fini = new Promise(ok => { fin = ok; });
      v.terminer = () => { if (E.voc !== v) return; E.voc = null; try { flux.getTracks().forEach(x => x.stop()); } catch (e) {}
        const dur = (Date.now() - v.t0) / 1000, ty = (rec.mimeType || f[0] || 'audio/webm').split(';')[0], ext = /mp4|aac/.test(ty) ? 'm4a' : /ogg/.test(ty) ? 'ogg' : 'webm', s = Math.max(1, Math.round(dur));
        let fi = null;
        if (!v.annule && v.morceaux.length && dur >= 0.7) { fi = new File(v.morceaux, 'Message vocal ' + Math.floor(s / 60) + '-' + String(s % 60).padStart(2, '0') + '.' + ext, { type: ty }); fi.__duree = s; surFini(fi); }
        else if (!v.annule) { const m = document.querySelector('.wa-comp .msg') || msg; m.textContent = '🎤 Vocal trop court ou vide : parlez au moins une seconde avant d\'envoyer.'; }
        document.querySelectorAll('.voc-rec').forEach(z => { z.hidden = true; vider(z); }); document.querySelectorAll('.wa-outils button.on').forEach(x => { x.classList.remove('on'); if (x.textContent === '■') x.textContent = '🎤'; });
        fin(fi); };
      rec.addEventListener('dataavailable', e => { if (e.data && e.data.size) v.morceaux.push(e.data); });
      rec.addEventListener('stop', () => setTimeout(v.terminer, 0));
      flux.getTracks().forEach(tr => tr.addEventListener('ended', () => { if (rec.state === 'recording') { const m = document.querySelector('.wa-comp .msg') || msg; try { rec.stop(); } catch (x) { v.terminer(); } setTimeout(() => { m.textContent = '🎤 Le micro s\'est coupé (autorisation retirée ou micro débranché) : ce qui a été dit est gardé, cliquez sur ➤ pour l\'envoyer.'; }, 50); } }));
      rec.addEventListener('error', e => { const m = document.querySelector('.wa-comp .msg') || msg; m.textContent = '🎤 Erreur d\'enregistrement : ' + ((e.error && e.error.name) || 'inconnue') + '. Ce qui a été dit est conservé si possible.'; try { rec.stop(); } catch (x) { v.terminer(); } });
      try { rec.start(250); } catch (e) { flux.getTracks().forEach(x => x.stop()); bt.textContent = '🎤'; msg.textContent = '🎤 Le micro n\'a pas pu démarrer (' + (e.name || 'erreur') + '). Réessayez.'; return; }
      E.voc = v; afficher();
    });
    if (E.voc && E.voc.k === k) afficher(); // l'écran a été redessiné pendant l'enregistrement : on reprend l'affichage
    return { bt, zone, actif: () => !!(E.voc && E.voc.k === k), finir: () => arreter(false) };
  }
  function lirePj(f) { return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(new Error('lecture impossible')); r.readAsDataURL(f); }); }
  async function chargerReac() { try { const L = await api('p_reac?select=msg,cle,emoji,cree&order=cree.asc&limit=4000'); const M = new Map(); for (const r of L || []) { if (!M.has(r.msg)) M.set(r.msg, []); M.get(r.msg).push(r); } E.reac = M; } catch (e) { E.reac = E.reac || new Map(); } }
  function ligneReac(m) {
    const L = (E.reac && E.reac.get(m.id)) || [], G = new Map();
    for (const r of L) { if (!G.has(r.emoji)) G.set(r.emoji, []); G.get(r.emoji).push(r.cle); }
    const z = h('div', { class: 'reac-l', 'data-m': m.id }, [...G].map(([em, cles]) => h('button', { type: 'button', class: 'reac-c' + (cles.some(estMoi) ? ' moi' : ''), title: em + ' ' + cles.map(x => estMoi(x) ? 'Vous' : nomComplet(x)).join(', ') + ' (cliquez pour voir qui a réagi)', onclick: e => { e.stopPropagation(); listeReac(m, z); } },
      h('span', { class: 'rc-em' }, em), h('span', { class: 'rc-ph' }, cles.slice(0, 3).map(c => pastille(c))), cles.length > 3 ? h('span', { class: 'rc-n' }, '+' + (cles.length - 3)) : null)));
    return z;
  }
  function pastille(c) { const ph = photoDe(c === 'fethi' ? 'fethi' : c), col = (EQUIPE[c] || [0, '#1F5FA8'])[1], ini = INITIALES[c] || initiales(nomComplet(c)); return h('span', { class: 'vu-p', style: { background: col } }, ph ? h('img', { src: ph, alt: '' }) : ini); }
  function listeReac(m, z) { // à la manière de WhatsApp / Messenger : qui a réagi, avec quoi
    const bc = z.closest('.wa-bc'), x = bc.querySelector('.reac-pan'); if (x) { x.remove(); return; }
    const L = (E.reac.get(m.id) || []).slice().sort((a, b) => String(a.cree).localeCompare(String(b.cree))), ems = [...new Set(L.map(r => r.emoji))];
    const corps = h('div', {}), onglets = h('div', { class: 'emo-tabs' });
    const dessiner = f => { vider(corps); onglets.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.f === f)); for (const r of L.filter(r => f === '*' || r.emoji === f)) corps.append(h('div', { class: 'rp-l' }, avatar(r.cle, 'mini'), h('span', {}, estMoi(r.cle) ? 'Vous' : nomComplet(r.cle)), h('span', { class: 'rp-em' }, r.emoji), estMoi(r.cle) && r.cle === E.profil.cle ? h('button', { type: 'button', class: 'btn-lien', onclick: async e => { e.stopPropagation(); await basculerReac(m, r.emoji); } }, 'Retirer') : null)); };
    onglets.append(h('button', { type: 'button', 'data-f': '*', onclick: e => { e.stopPropagation(); dessiner('*'); } }, 'Tous ' + L.length), ...ems.map(em => h('button', { type: 'button', 'data-f': em, onclick: e => { e.stopPropagation(); dessiner(em); } }, em + ' ' + L.filter(r => r.emoji === em).length)));
    dessiner('*'); bc.append(h('div', { class: 'reac-pan' }, onglets, corps));
  }
  function majReac(id) { const z = document.querySelector('.reac-l[data-m="' + id + '"]'), m = E.msgs.find(x => x.id === id); if (z && m) { const p = z.closest('.wa-bc') && z.closest('.wa-bc').querySelector('.reac-pan'), nz = ligneReac(m); z.replaceWith(nz); if (p) { p.remove(); if ((E.reac.get(id) || []).length) listeReac(m, nz); } } }
  async function basculerReac(m, em) {
    const L = (E.reac.get(m.id) || []), moiR = L.find(r => r.cle === E.profil.cle && r.emoji === em);
    try {
      if (moiR) { await api('p_reac?msg=eq.' + m.id + '&cle=eq.' + encodeURIComponent(E.profil.cle) + '&emoji=eq.' + encodeURIComponent(em), { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); E.reac.set(m.id, L.filter(r => r !== moiR)); }
      else { await api('p_reac', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify({ msg: m.id, cle: E.profil.cle, emoji: em }) }); E.reac.set(m.id, [...L, { msg: m.id, cle: E.profil.cle, emoji: em, cree: new Date().toISOString() }]); }
      majReac(m.id);
    } catch (e) { toast('Réaction non enregistrée : ' + e.message); }
  }
  // v52 : modifier son message, le supprimer pour soi ou pour tous
  const redessiner = () => { if (E.vue === 'messages') aller('messages', !E.pile.length); };
  function editeur(m) {
    const ta = h('textarea', { maxlength: '2000', rows: '2', 'aria-label': 'Modifier le message' }), er = h('small', { class: 'ed-err' });
    ta.value = E.wa.edit.texte; ta.addEventListener('input', () => { if (E.wa.edit) E.wa.edit.texte = ta.value; });
    const fermer = () => { E.wa.edit = null; redessiner(); };
    const ok = h('button', { type: 'button', class: 'btn btn-petit btn-plein', onclick: async () => {
      const x = ta.value.trim(); if (!x) { er.textContent = 'Écrivez un texte, ou supprimez le message.'; return; } if (x === m.texte) return fermer();
      ok.disabled = true; try { Object.assign(m, await api('rpc/p_msg_action', { method: 'POST', body: JSON.stringify({ p_id: m.id, p_action: 'modifier', p_texte: x }) })); fermer(); } catch (e) { ok.disabled = false; er.textContent = '⚠ Non modifié : ' + e.message; } } }, '✓ Enregistrer');
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ok.click(); } else if (e.key === 'Escape') { e.stopPropagation(); fermer(); } });
    setTimeout(() => { if (ta.isConnected) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); ta.scrollIntoView({ block: 'nearest' }); } }, 60);
    return h('div', { class: 'wa-ed' }, ta, h('div', { class: 'ed-b' }, ok, h('button', { type: 'button', class: 'btn btn-petit', onclick: fermer }, 'Annuler')), er);
  }
  function demanderSuppr(m, bar) {
    const bc = bar.closest('.wa-bc'), x = bc.querySelector('.sup-pan'); if (x) { x.remove(); return; }
    const er = h('small', { class: 'ed-err' }), pan = h('div', { class: 'reac-pan sup-pan' }, h('b', {}, 'Supprimer ce message ?'));
    const agir = (tx, f) => h('button', { type: 'button', class: 'btn btn-petit', onclick: async e => { e.stopPropagation(); pan.querySelectorAll('button').forEach(y => { y.disabled = true; }); try { await f(); redessiner(); lateral(); } catch (z) { pan.querySelectorAll('button').forEach(y => { y.disabled = false; }); er.textContent = '⚠ Non supprimé : ' + z.message; } } }, tx);
    if (m.de === E.profil.cle && !m.supprime) pan.append(agir('🗑 Supprimer pour tous', async () => { const r = await api('rpc/p_msg_action', { method: 'POST', body: JSON.stringify({ p_id: m.id, p_action: 'supprimer', p_texte: null }) }); if (E.pj) E.pj.delete(m.id); if (r && r.sans_trace) E.msgs = E.msgs.filter(y => y.id !== m.id); else Object.assign(m, r); }));
    pan.append(agir('Supprimer pour moi', async () => { await api('p_msg_masque', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ msg: m.id, cle: E.profil.cle }) }); (E.masq = E.masq || new Set()).add(m.id); E.msgs = E.msgs.filter(y => y.id !== m.id); }),
      h('button', { type: 'button', class: 'btn-lien', onclick: e => { e.stopPropagation(); pan.remove(); } }, 'Annuler'), er, m.de === E.profil.cle && !m.supprime && m.de !== 'direction' ? h('small', { class: 'sup-note' }, 'Pour tous : le contenu disparaît, une ligne indique que vous avez supprimé un message.') : null);
    bc.append(pan); bar.closest('.wa-b').classList.remove('rb-ouvert'); pan.scrollIntoView({ block: 'nearest' });
  }
  function barreReac(m, supp) {
    const bSup = h('button', { type: 'button', class: 'rb-txt', title: 'Supprimer pour moi ou pour tous', 'aria-label': 'Supprimer', onclick: () => demanderSuppr(m, bar) }, '🗑');
    if (supp) { const bar2 = h('div', { class: 'reac-bar' }, h('button', { type: 'button', class: 'rb-txt', onclick: () => demanderSuppr(m, bar2) }, '🗑 Supprimer')); return bar2; }
    const auto = pjDe(m).length && /^(📎|🎤) /.test(m.texte), modif = m.de === E.profil.cle && !idStk(m.texte) && !auto && !/^(🎤 Message vocal|📞 )/.test(m.texte);
    const bar = h('div', { class: 'reac-bar', role: 'toolbar', 'aria-label': 'Réagir' }, REAC.map(em => h('button', { type: 'button', title: 'Réagir ' + em, onclick: () => { basculerReac(m, em); bar.closest('.wa-b').classList.remove('rb-ouvert'); } }, em)),
      h('button', { type: 'button', title: 'Autre émoji', onclick: () => { const b = bar.closest('.wa-bc'); let p = b.querySelector('.emo-pan'); if (p) { p.remove(); return; } p = panneauEmo(em => { basculerReac(m, em); p.remove(); bar.closest('.wa-b').classList.remove('rb-ouvert'); }); b.append(p); } }, '＋'),
      h('button', { type: 'button', class: 'rb-txt', title: 'Répondre en citant ce message', onclick: () => { E.wa.rep = m.id; aller('messages', !E.pile.length); } }, '↩ Répondre'),
      modif ? h('button', { type: 'button', class: 'rb-txt', title: 'Modifier ce message', 'aria-label': 'Modifier', onclick: () => { E.wa.edit = { id: m.id, texte: m.texte }; redessiner(); } }, '✎ Modifier') : null, bSup);
    return bar;
  }
  function panneauEmo(choisir) {
    let cat = 0; const grille = h('div', { class: 'emo-grille' }), lib = h('span', { class: 'emo-tlib' });
    const tabs = h('div', { class: 'emo-tabs' }, EMO.map((c, i) => h('button', { type: 'button', title: c[1], class: i === 0 ? 'on' : '', onclick: e => { cat = i; tabs.querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', j === i)); dessiner(); } }, c[0])), lib);
    function dessiner() { vider(grille); lib.textContent = EMO[cat][1]; for (const em of EMO[cat][2].split(' ')) grille.append(h('button', { type: 'button', title: em, onclick: () => choisir(em) }, em)); }
    dessiner(); return h('div', { class: 'emo-pan' }, tabs, grille);
  }
  function panneauStk(envoyer) {
    return h('div', { class: 'emo-pan' }, h('div', { class: 'emo-tabs' }, h('span', { class: 'emo-tlib', style: { marginLeft: 0 } }, '🎞 Autocollants animés : choisissez, puis confirmez')),
      h('div', { class: 'stk-grille' }, STK.filter(x => x[3] !== 'gif' || lesGif().length < 2).map(x => h('button', { type: 'button', title: 'Envoyer « ' + x[2] + ' »', onclick: () => envoyer('::stk:' + x[0] + '::') }, dessinStk(x)))));
  }
  async function rafraichirReac() {
    const avant = new Set([...(E.reac || new Map()).values()].flat().map(r => r.msg + '|' + r.cle + '|' + r.emoji)); const prem = !E.reac;
    await chargerReac(); if (prem) return;
    const nv = [...E.reac.values()].flat().filter(r => !avant.has(r.msg + '|' + r.cle + '|' + r.emoji));
    const pourMoi = nv.filter(r => !estMoi(r.cle) && estMoi((E.msgs.find(x => x.id === r.msg) || {}).de));
    if (E.vue === 'messages') { const ids = new Set([...avant].map(x => +x.split('|')[0]).concat([...E.reac.keys()])); ids.forEach(majReac); }
    if (pourMoi.length) { const r = pourMoi[0], mm = E.msgs.find(x => x.id === r.msg); toast(nomComplet(r.cle) + ' a réagi ' + r.emoji + ' à votre message' + (mm ? ' « ' + apercu(mm.texte).slice(0, 40) + ' »' : '') + (pourMoi.length > 1 ? ' (+' + (pourMoi.length - 1) + ' autre' + (pourMoi.length > 2 ? 's' : '') + ')' : '') + '.'); if (sonActif && sonActif()) bip(); }
  }
  // ---------- v18 (22/12) : accusés de lecture ----------
  const LECTEURS = ['direction', 'fethi', 'ouarda', 'sabrina', 'rahim', 'loudmila', 'mohamed', 'lynda', 'imene', 'akila', 'radia', 'amine'];
  const uni = c => c; // v34 : deux personnes, deux lectures
  async function chargerVu() { try { const min = E.msgs.reduce((x, m) => Math.min(x, +m.id), Infinity); const L = await api('p_vu?select=msg,cle,vu&order=vu.asc&limit=8000' + (isFinite(min) ? '&msg=gte.' + min : '')); const M = new Map(); for (const r of L || []) { if (!M.has(r.msg)) M.set(r.msg, []); M.get(r.msg).push(r); } E.vu = M; } catch (e) { E.vu = E.vu || new Map(); } }
  function marquerVu(k) {
    if (document.visibilityState !== 'visible' || !E.vu || (window.EVM && EVM.listeSeule())) return; // téléphone : la liste seule ne vaut pas lecture
    const moi = E.profil.cle, L = E.msgs.filter(m => cleConv(m) === k && !estMoi(m.de) && !(E.vu.get(m.id) || []).some(r => uni(r.cle) === uni(moi)));
    if (!L.length) return; const tl = new Date().toISOString();
    L.forEach(m => { if (!E.vu.has(m.id)) E.vu.set(m.id, []); E.vu.get(m.id).push({ msg: m.id, cle: moi, vu: tl }); });
    api('p_vu', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(L.map(m => ({ msg: m.id, cle: moi }))) }).catch(() => {});
  }
  function destinataires(m, k) {
    const moi = uni(m.de); let L;
    if (k.startsWith('p:')) L = [k.slice(2)]; else if (k.startsWith('g:')) L = (groupeDe(k.slice(2)) || { membres: [] }).membres; else L = LECTEURS;
    return [...new Set(L.map(uni))].filter(x => x !== moi && LECTEURS.includes(x));
  }
  const vusDe = m => new Map((E.vu.get(m.id) || []).map(r => [uni(r.cle), r.vu]));
  function coches(m, k) {
    const D = destinataires(m, k), V = vusDe(m), n = D.filter(x => V.has(x)).length, tous = D.length && n === D.length;
    const bt = h('button', { type: 'button', class: 'vu-t' + (tous ? ' bleu' : ''), title: tous ? 'Vu' + (D.length > 1 ? ' par tous' : '') : n ? 'Vu par ' + n + ' sur ' + D.length : 'Envoyé' }, n ? '✓✓' : '✓');
    bt.addEventListener('click', e => { e.stopPropagation(); const bc = bt.closest('.wa-bc'), x = bc.querySelector('.vu-pan'); if (x) { x.remove(); return; }
      const lig = c => h('div', {}, avatar(c === 'direction' ? 'direction' : c, 'mini'), nomComplet(c), V.has(c) ? h('small', {}, heureCourte(V.get(c))) : null);
      bc.append(h('div', { class: 'vu-pan' }, h('b', {}, '✓✓ Vu par (' + n + ')'), ...D.filter(c => V.has(c)).sort((a, b) => String(V.get(a)).localeCompare(String(V.get(b)))).map(lig), D.length > n ? h('b', {}, '✓ Pas encore vu (' + (D.length - n) + ')') : null, ...D.filter(c => !V.has(c)).map(lig))); });
    return bt;
  }
  function dernierVu(ms, k) { // à la manière de Messenger : chaque personne apparaît sous le dernier message qu'elle a vu
    const R = new Map(), moi = uni(E.profil.cle), deja = new Set();
    for (let i = ms.length - 1; i >= 0; i--) { const m = ms[i], V = vusDe(m);
      for (const c of destinataires(m, k).concat([uni(m.de)])) { if (c === moi || deja.has(c) || !LECTEURS.includes(c)) continue; if (V.has(c) || uni(m.de) === c) { deja.add(c); if (uni(m.de) !== c) { if (!R.has(m.id)) R.set(m.id, []); R.get(m.id).push(c); } } } }
    return R;
  }
  function rangeeVu(qui, moi) {
    const max = 8, pt = c => { const ph = photoDe(c), col = (EQUIPE[c] || [0, '#1F5FA8'])[1], ini = INITIALES[c] || initiales(nomComplet(c)); return h('span', { class: 'vu-p', title: 'Vu par ' + nomComplet(c), style: { background: col } }, ph ? h('img', { src: ph, alt: '' }) : ini); };
    return h('div', { class: 'vu-av' + (moi ? '' : ' g'), 'aria-label': 'Vu par ' + qui.map(nomComplet).join(', ') }, qui.slice(0, max).map(pt), qui.length > max ? h('span', { class: 'vu-plus' }, '+' + (qui.length - max)) : null);
  }
  // v53 : e-mail depuis la messagerie, envoyé depuis la boîte de la personne connectée
  const ecrireMail = (k, plus) => COURRIEL.ouvrir({ ...plus, toast, lien: null, pour: k && k.startsWith('p:') ? k.slice(2) : null, appel: (action, p) => api('rpc/p_courriel', { method: 'POST', body: JSON.stringify({ p_action: action, p }) }),
    boite: async mdp => { const x = await fetch(C.url + '/functions/v1/courriel', { method: 'POST', headers: enTetes(await valide()), body: JSON.stringify({ action: 'boite', mdp }) }), j = await x.json().catch(() => ({})); if (!x.ok) throw new Error(j.erreur || 'service indisponible, réessayez'); return j; } });
  function composeurWa(k, inf) {
    const CW = E.wa.comps || (E.wa.comps = {}), BR = E.wa.brou || (E.wa.brou = {}), repId = E.wa.rep || null; // v29
    if (CW[k] && CW[k].__rep === repId) return CW[k];
    const ta = h('textarea', { maxlength: '2000', rows: '2', placeholder: 'Écrire un message… (Entrée pour envoyer, Maj + Entrée pour aller à la ligne)' }), msg = h('p', { class: 'msg' });
    const taille = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, Math.round(innerHeight * (innerWidth < 760 ? 0.38 : 0.58))) + 'px'; }; // v29.1 : la zone grandit avec le texte
    ta.value = BR[k] || ''; ta.addEventListener('input', () => { BR[k] = ta.value; taille(); }); if (ta.value) requestAnimationFrame(taille);
    const tags = new Set(), peutTaguer = !k.startsWith('p:');
    const candidats = (k === 'equipe' ? DEST() : inf.membres.filter(x => !estMoi(x))).filter(x => EQUIPE[x]);
    const zTags = peutTaguer && candidats.length ? h('div', { class: 'tags-comp' }, h('span', { class: 'tags-lib' }, '🏷'), candidats.map(x => { const bt = h('button', { type: 'button', class: 'chip tag' }, avatar(x, 'mini'), '@' + EQUIPE[x][0].replace(/^Dr /, '').split(' ')[0]);
      bt.addEventListener('click', () => { tags.has(x) ? tags.delete(x) : tags.add(x); bt.classList.toggle('actif', tags.has(x)); }); return bt; })) : null;
    const ss = E.tout.filter(s => !exclue(s) && (s.fin || s.debut) >= ajoutJours(auj(), -45)).sort((x, y) => x.debut.localeCompare(y.debut));
    const sSel = h('select', { 'aria-label': 'Session liée' }, [['', 'Aucune session liée'], ...ss.map(s => [s.id, dCourt(s.debut) + ' · ' + (s.data.client || '') + ' · ' + (s.data.titre || s.id)])].map(([v, l]) => h('option', { value: v }, l.slice(0, 110))));
    const tt = (E.profil.scope === 'tout' ? E.taches : mesTaches()).filter(t => !estFini(t));
    const tSel = h('select', { 'aria-label': 'Tâche liée' }, [['', 'Aucune tâche liée'], ...tt.map(t => [t.id, (t.data.titre || t.id) + (t.pour !== E.profil.cle ? ' (' + nomDe(t.pour) + ')' : '')])].map(([v, l]) => h('option', { value: v }, l.slice(0, 110))));
    const lier = h('details', { class: 'wa-lier' }, h('summary', {}, '📎 Lier à une session ou une tâche'), h('div', { class: 'outils' }, sSel, tSel));
    const rep = E.wa.rep && E.msgs.find(x => x.id === E.wa.rep && cleConv(x) === k);
    const fichiers = ((E.wa.fich || (E.wa.fich = {}))[k] || (E.wa.fich[k] = [])), zPj = h('div', { class: 'pj-choix' }); // v29 : gardés si l'écran est redessiné
    const majPj = () => { vider(zPj); fichiers.forEach((f, i) => { const x = h('button', { type: 'button', class: 'pj-s', title: 'Supprimer', onclick: () => { fichiers.splice(i, 1); majPj(); } }, 'Supprimer');
      if (f.__duree != null) { const ch = h('span', { class: 'pj-chip voc-chip' }, '🎤 Vocal ' + dureeTxt(f.__duree) + ' · réécoutez avant d\'envoyer'); lirePj(f).then(d => ch.insertBefore(lecteurVocal({ nom: f.name, type: f.type }, d), ch.firstChild)); ch.append(x); zPj.append(ch); }
      });
      const zG = h('div', {}); if (fichiers.some(f => f.__duree == null)) { zPj.append(zG); EVR.choix(zG, fichiers.filter(f => f.__duree == null), f => { fichiers.splice(fichiers.indexOf(f), 1); majPj(); }); } };
    const ajouterPj = L => { for (const f of L) { if (fichiers.length >= PJ_NB) { msg.textContent = PJ_NB + ' fichiers au maximum par message.'; break; } if (!f.size) continue; fichiers.push(f); } majPj(); ta.focus(); };
    const envoyer = async (texteForce) => {
      if (typeof texteForce !== 'string' && voc.actif()) { b.disabled = true; msg.textContent = '🎤 Fin de l\'enregistrement…'; await voc.finir(); b.disabled = false; msg.textContent = ''; } // v29 : ➤ pendant l'enregistrement = arrêter et envoyer
      let t = typeof texteForce === 'string' ? texteForce : ta.value.trim(); const pj = typeof texteForce === 'string' ? [] : fichiers.slice();
      if (!t && pj.length) t = pj.length === 1 && pj[0].__duree != null ? '🎤 Message vocal (' + dureeTxt(pj[0].__duree) + ')' : '📎 ' + pj.map(f => f.name).join(', ');
      if (!t || b.disabled) return; b.disabled = true; msg.textContent = pj.length ? 'Envoi de ' + pj.length + ' fichier(s)…' : '';
      const brut = typeof texteForce === 'string' ? null : ta.value; if (brut !== null) { ta.value = ''; ta.style.height = ''; } // v29 : la zone se vide aussitôt
      const corps = { de: E.profil.cle, texte: t, tags: [...tags], sess: sSel.value || null, tache: tSel.value || null };
      if (rep) corps.repond = rep.id;
      if (k === 'equipe') corps.a = 'tous'; else if (k.startsWith('g:')) { corps.a = 'groupe'; corps.conv = +k.slice(2); } else corps.a = k.slice(2);
      try { const PR = []; for (const f of pj) PR.push(await EVR.deposer(f.__p || (f.__p = EVR.piece(f)), 1, x => { msg.textContent = 'Envoi de « ' + f.name + ' » : ' + Math.round(x * 100) + ' %'; })); // les fichiers d'abord : si l'un échoue, rien n'est parti
        const cree = await api('p_messages', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(corps) }), id = cree && cree[0] && cree[0].id;
        if (pj.length) { if (!id) throw new Error('message créé sans numéro'); const rates = [], gardes = [];
          for (const [i, f] of pj.entries()) { try { await poserPj(id, PR[i]); } catch (e) { rates.push(f.name); gardes.push(f); } }
          if (gardes.length === pj.length && /^(📎|🎤) /.test(t) && !(brut || '').trim()) { // rien n'est passé : on retire le message vide et on garde le vocal ou le fichier
            try { await api('rpc/p_msg_action', { method: 'POST', body: JSON.stringify({ p_id: id, p_action: 'annuler', p_texte: null }) }); await api('p_msg_masque', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ msg: id, cle: E.profil.cle }) }).catch(() => {}); (E.masq = E.masq || new Set()).add(id); E.msgs = E.msgs.filter(x => x.id !== id); } catch (e) {}
            throw new Error('le fichier n\'est pas passé'); }
          if (rates.length) toast('⚠ Non joint(s) : ' + rates.join(', ') + '. Ils restent sous la zone de saisie : réessayez avec ➤.'); fichiers.splice(0, fichiers.length, ...gardes); }
        BR[k] = ''; delete CW[k]; E.wa.rep = null; // v29 : affiché aussitôt, rechargé ensuite en arrière-plan
        E.wa.pos = null; if (cree && cree[0] && !E.msgs.some(x => x.id === cree[0].id)) E.msgs = [cree[0], ...E.msgs];
        if (pj.length) await chargerPj().catch(() => {});
        aller('messages', !E.pile.length); setTimeout(() => { const z = document.querySelector('#composeur textarea'); z && z.focus({ preventScroll: true }); }, 30);
        chargerEchanges().then(() => { if (E.vue === 'messages' && !E.voc) aller('messages', !E.pile.length); }).catch(() => {}); }
      catch (e) { if (brut !== null && !ta.value) ta.value = brut; msg.textContent = '⚠ Message non envoyé : ' + e.message + '. Votre texte est conservé, réessayez avec ➤.'; b.disabled = false; }
    };
    const b = h('button', { class: 'btn btn-plein wa-env', title: 'Envoyer', onclick: () => envoyer() }, '➤');
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoyer(); } });
    const zPan = h('div', {});
    const insererEmo = em => { const d = ta.selectionStart ?? ta.value.length, f = ta.selectionEnd ?? d; ta.value = ta.value.slice(0, d) + em + ta.value.slice(f); ta.focus(); ta.setSelectionRange(d + em.length, d + em.length); };
    const inPj = h('input', { type: 'file', multiple: true, hidden: true }); inPj.addEventListener('change', () => { ajouterPj([...inPj.files]); inPj.value = ''; });
    const bPj = h('button', { type: 'button', title: 'Joindre un fichier, une photo ou une vidéo', 'aria-label': 'Joindre un fichier' }, '📎'); bPj.addEventListener('click', () => inPj.click());
    const voc = enregistreur(k, fi => { const i = fichiers.findIndex(x => x.__duree != null); if (i >= 0) fichiers.splice(i, 1); fichiers.push(fi); majPj(); b.focus(); }, msg);
    const bEmo = h('button', { type: 'button', title: 'Émojis', 'aria-label': 'Émojis' }, '😊'), bStk = h('button', { type: 'button', title: 'Autocollants animés (GIF)', 'aria-label': 'Autocollants animés' }, '🎞');
    const bBravo = h('button', { type: 'button', class: 'bt-bravo', title: 'Envoyer le GIF « Bravo ! » EVIDENCIA', 'aria-label': 'Envoyer le GIF Bravo EVIDENCIA' }, lesGif().length > 1 ? '👏 GIF' : '👏 GIF Bravo');
    const partir = x => confirmerStk(x, k, () => envoyer('::stk:' + x[0] + '::')); bBravo.addEventListener('click', () => lesGif().length > 1 ? ouvrir(bBravo, () => panneauGif(partir)) : partir(stkDe(BRAVO)));
    const ouvrir = (bt, fab) => { const on = !bt.classList.contains('on'); vider(zPan); bBravo.classList.remove('on'); bEmo.classList.remove('on'); bStk.classList.remove('on'); if (on) { zPan.append(fab()); bt.classList.add('on'); } };
    bEmo.addEventListener('click', () => ouvrir(bEmo, () => panneauEmo(insererEmo)));
    bStk.addEventListener('click', () => ouvrir(bStk, () => panneauStk(tx => confirmerStk(stkDe(idStk(tx)), k, () => envoyer(tx)))));
    const banRep = rep ? h('div', { class: 'rep-ban' }, h('span', {}, '↩'), citation(rep), h('button', { type: 'button', title: 'Annuler la réponse', onclick: () => { E.wa.rep = null; banRep.remove(); } }, '✕')) : null;
    if (rep) setTimeout(() => ta.focus(), 60);
    if (fichiers.length) majPj();
    const saisie = h('div', { class: 'wa-saisie' }, h('div', { class: 'wa-outils' }, bPj, voc.bt, bEmo, bStk, bBravo, h('button', { type: 'button', class: 'bt-bravo bt-mail', title: 'Écrire un e-mail, par écrit ou à la voix', onclick: () => ecrireMail(k) }, '✉ E-mail')), inPj, ta, b);
    saisie.addEventListener('mousedown', e => { if (!e.target.closest('button,textarea,input,a,audio,select')) { e.preventDefault(); ta.focus(); } }); // v29 : toute la barre donne le curseur
    const comp = h('div', { class: 'wa-comp', id: 'composeur' }, banRep, zTags, lier, zPan, zPj, voc.zone, saisie, msg);
    comp.__rep = repId; CW[k] = comp;
    comp.addEventListener('dragover', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); comp.classList.add('pj-survol'); } });
    comp.addEventListener('dragleave', e => { if (!comp.contains(e.relatedTarget)) comp.classList.remove('pj-survol'); });
    comp.addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); comp.classList.remove('pj-survol'); ajouterPj([...e.dataTransfer.files]); } });
    ta.addEventListener('paste', e => { const L = [...(e.clipboardData && e.clipboardData.files || [])]; if (L.length) { e.preventDefault(); ajouterPj(L); } });
    return comp;
  }
  // 24/12 : un groupe créé, modifié ou supprimé par un collègue apparaît ou disparaît sans recharger
  async function suivreGroupes() {
    const av = E.groupes, sg = L => JSON.stringify((L || []).map(g => [g.id, g.nom, g.membres])); await chargerGroupes(); if (!av || sg(av) === sg(E.groupes)) return false;
    const ici = new Set(E.groupes.map(g => g.id)), nv = E.groupes.filter(g => !av.some(x => x.id === g.id) && !estMoi(g.cree_par)), partis = av.filter(g => !ici.has(g.id));
    if (nv.length) { bip(); toast('👥 ' + nomDe(nv[0].cree_par) + ' vous a ajouté au groupe « ' + nv[0].nom + ' ».'); }
    if (partis.length) { oublierGroupes(partis); toast('Le groupe « ' + partis[0].nom + ' » n\'est plus disponible : il a été supprimé, ou vous n\'en faites plus partie.'); }
    lateral(); return true;
  }
  function oublierGroupes(L) {
    const S = new Set(L.map(g => String(g.id))); E.msgs = E.msgs.filter(m => !m.conv || !S.has(String(m.conv)));
    if (E.wa && S.has(String(E.wa.k).slice(2)) && E.wa.k.startsWith('g:')) { if (document.body.classList.contains('m-conv')) document.querySelector('.m-retour')?.click(); E.wa.k = 'equipe'; if (E.wa.mode === 'modif') E.wa.mode = ''; }
  }
  function supprimerGroupe(g) { // toujours une validation ; « Annuler » est présélectionné
    document.querySelector('.stk-conf')?.remove(); const avant = document.activeElement, fermer = () => { z.remove(); avant && avant.isConnected && avant.focus(); };
    const err = h('p', { class: 'skc-err', role: 'alert', hidden: true }), non = h('button', { type: 'button', class: 'non', onclick: fermer }, 'Annuler');
    const oui = h('button', { type: 'button', class: 'oui danger', onclick: async () => { if (oui.disabled) return; oui.disabled = non.disabled = true; oui.textContent = 'Suppression…'; err.hidden = true;
      try { await api('rpc/p_groupe_supprimer', { method: 'POST', body: JSON.stringify({ p_id: g.id }) }); E.groupes = (E.groupes || []).filter(x => x.id !== g.id); z.remove(); oublierGroupes([g]); if (E.wa) { E.wa.mode = ''; E.wa.fg = null; } toast('🗑 Groupe « ' + g.nom + ' » supprimé pour tous ses membres.'); lateral(); aller('messages', !E.pile.length); }
      catch (e) { err.textContent = 'Groupe non supprimé : ' + e.message; err.hidden = false; oui.disabled = non.disabled = false; oui.textContent = 'Réessayer'; } } }, 'Supprimer');
    const z = h('div', { class: 'stk-conf', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Confirmer la suppression du groupe' }, h('div', {}, h('p', {}, 'Supprimer le groupe ', h('b', {}, '« ' + g.nom + ' »'), ' ?'),
      h('p', { class: 'skc-n' }, 'Le groupe et tous ses messages disparaîtront pour ses ' + g.membres.length + ' membres : ' + g.membres.map(x => estMoi(x) ? 'vous' : nomMsg(x)).join(', ') + '.'), h('div', { class: 'skc-b' }, non, oui), err));
    z.addEventListener('keydown', e => { if (e.key === 'Escape' && !oui.disabled) fermer(); }); document.body.append(z); non.focus();
  }
  async function chargerGroupes() { try { E.groupes = await api('p_conv?select=id,nom,membres,cree_par,cree,maj&order=id'); } catch (e) { E.groupes = E.groupes || []; } }

  // ---------- Mon rapport (24/12/2026) : se remplit seul, même code couleur que « Rapports de l'équipe » côté direction ----------
// ==== Rapport d'un collaborateur (24/12/2026) : même calcul dans l'application de la direction et dans celle de l'équipe ====
// Deux sources réunies sans doublon : le journal de l'application et les actions faites sur evidencia.dz/app (p_retours).
// Une même étape d'une même session ne compte qu'une fois ; une case décochée ou « N/A » ne compte pas.
const BIL_FAM = {prep: 'Préparer', clot: 'Clôturer', prosp: 'Prospecter', tach: 'Tâches et mises à jour'};
const BIL_L = {bc: ['Bons de commande reçus', 'prep'], form: ['Intervenants confirmés', 'prep'], liste: ['Listes d\'apprenants reçues', 'prep'], docs: ['Documents envoyés', 'prep'], prep: ['Documents préparés', 'prep'], logist: ['Logistiques validées', 'prep'],
  sess_new: ['Sessions créées', 'prep'], pipe_new: ['Demandes créées', 'prep'], pipe_suivi: ['Demandes avancées', 'prep'], logi: ['Fiches de logistique remplies', 'prep'], champ: ['Fiches de session complétées', 'prep'], renvoi: ['Documents renvoyés aux intervenants', 'prep'], envoi: ['Envois aux intervenants suivis', 'prep'],
  pres: ['Présences et évaluations', 'clot'], fprecu: ['Feuilles de présence reçues', 'clot'], qrenv: ['QR d\'évaluation transmis', 'clot'], rprecu: ['Rapports d\'intervenants reçus', 'clot'], suprecu: ['Supports reçus', 'clot'], rapred: ['Rapports rédigés', 'clot'], rapport: ['Rapports transmis aux clients', 'clot'],
  at: ['Étapes d\'attestations', 'clot'], attest: ['Attestations envoyées', 'clot'], factenv: ['Factures envoyées', 'clot'], regle: ['Règlements saisis', 'clot'],
  appel: ['Prospects contactés', 'prosp'], etape: ['Prospects avancés d\'une étape', 'prosp'],
  tache_fait: ['Tâches achevées', 'tach'], tnouv: ['Tâches confiées', 'tach'], remarque: ['Remarques ajoutées', 'tach'], corrige: ['Fiches du Répertoire corrigées', 'tach'], interv: ['Intervenants ajoutés', 'tach']};
// « 1 liste d'apprenants reçue », « 2 listes d'apprenants reçues »
const bilLib = (l, n, deb) => { const t = n > 1 ? l : l.replace(/(^|d'|aux |\s)([\p{L}]+)/gu, (z, p, m) => p === "d'" || p === 'aux ' || /^transmis$/.test(m) ? z : p + m.replace(/s$/, '')); return deb || /^\p{Lu}{2}/u.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); };
function bilanCalc(ev, rets, a, b, jourDe){
  const M = new Map(), lire = t => { try { return JSON.parse(t) || {}; } catch(e){ return {}; } }; let i = 0, neufs = 0, dir = 0;
  const pose = (k, ref, ok, jour, un) => { if (!BIL_L[k]) return; const c = un ? k + '|' + ref + '|' + (i++) : k + '|' + ref, o = M.get(c) || {k, ref, n: 0}; o.n = ok; o.jour = jour; M.set(c, o); };
  for (const e of ev){ if (e.jour < a || e.jour > b) continue; const s = +e.s || 0;
    if (e.t === 'prosp_new'){ neufs += s; continue; } // un prospect reçu n'est pas une action
    if (e.t === 'appel' || e.t === 'etape' || e.t === 'pipe_suivi'){ if (s > 0) pose(e.t, e.ref || e.cl || '', 1, e.jour, 1); continue; }
    pose(e.t, e.ref || '', s > 0 ? (e.pour ? 2 : 1) : 0, e.jour); }
  for (const r of rets.slice().sort((x, y) => x.id - y.id)){ const j = jourDe(r.cree); if (j < a || j > b || /^refus/i.test(r.resultat || '')) continue;
    if (r.type === 'etape' || r.type === 'doc'){ const x = lire(r.texte), ok = x.v && x.v !== 'N/A' && x.v !== 'Non' ? 1 : 0; pose(r.type === 'doc' && !BIL_L[x.k] ? 'envoi' : x.k, r.cible, ok, j); }
    else if (r.type === 'champ'){ const at = lire(r.texte).at; if (at) pose('at', r.cible + '~' + at.k, at.v === false ? 0 : 1, j); else pose('champ', r.cible, 1, j); }
    else pose(r.type === 'nouvelle' ? 'sess_new' : r.type, r.cible, 1, j); }
  const L = {}, fam = {}, jours = {}; let n = 0;
  for (const o of M.values()){ if (!o.n) continue; n++; if (o.n === 2) dir++; const [lib, f] = BIL_L[o.k]; fam[f] = (fam[f] || 0) + 1; jours[o.jour] = (jours[o.jour] || 0) + 1;
    (L[o.k] ||= {k: o.k, lib, fam: f, n: 0, refs: []}).n++; const ref = String(o.ref).split('~')[0]; if (ref && !L[o.k].refs.includes(ref)) L[o.k].refs.push(ref); }
  return {n, fam, jours, dir, neufs, lignes: Object.values(L).sort((x, y) => y.n - x.n)};
}
  const bilTxt = t => String(t).replace(/\s+\([^)]{4,}\)/g, '').replace(/plus de 48 h/, 'plus de 2 jours').replace(/^(\d+) (.*)$/, (z, n, r) => n + ' ' + r.replace(/\((s|x|es)\)/g, +n > 1 ? '$1' : ''));
  const RQ_ET = { r: 'À traiter', o: 'À surveiller', g: 'Tout va bien' };
  async function vMonRapport(c) {
    if (!E.mr || Date.now() - E.mr.le > 60000) {
      const neuf = !E.mr; if (neuf) ajout(c, h('p', { class: 'vide' }, 'Chargement…'));
      try { E.mr = { le: Date.now(), L: await api('p_retours?select=id,type,cible,texte,cree,resultat&cree=gte.' + ajoutJours(auj(), -70) + '&order=id.desc&limit=1000') }; } catch (e) { E.mr = { le: Date.now(), L: E.retours || [], err: 1 }; }
      if (a('prospection') && E.mba === undefined) try { const L = await api('p_mba?select=data,maj'); E.mba = L[0] || null; } catch (e) { E.mba = null; }
      if (E.vue !== 'monrapport') return; vider(c);
    }
    const off = E.mrOff || 0, d0 = new Date(auj() + 'T12:00:00'), deb = o => ajoutJours(auj(), -d0.getDay() + 7 * o), cal = o => bilanCalc([], E.mr.L, deb(o), ajoutJours(deb(o), 6), x => ymd(new Date(x)));
    const b = cal(off), av = cal(off - 1).n, me = E.profil.cle, mb = E.mba && E.mba.data && (E.mba.data.conseillers || {})[me], va = o => { E.mrOff = o; aller('monrapport', !E.pile.length); };
    const al = off ? [] : [...alertes().map(x => [x.niv === 'rouge' ? 'r' : 'o', x.titre, x.go]), ...((mb && mb.alertes) || []).filter(x => x[0] >= 2).map(x => [x[0] >= 3 ? 'r' : 'o', bilTxt(x[1]), () => aller('prospection')])].sort((x, y) => (x[0] === 'r' ? 0 : 1) - (y[0] === 'r' ? 0 : 1));
    const e = off ? 'x' : al.some(x => x[0] === 'r') ? 'r' : al.length ? 'o' : 'g', coul = f => 'var(--f-' + f + ')', J = [0, 1, 2, 3, 4, 5, 6].map(i => ajoutJours(deb(off), i)).filter((d, i) => i < 5 || b.jours[d]), mx = Math.max(1, ...J.map(d => b.jours[d] || 0));
    entete(c, 'Mon rapport', 'Il se remplit seul, à partir de ce que vous faites ici. Vous et la direction êtes seuls à le voir.', 'Mon espace');
    const li = l => { const Q = l.refs.map(r => (E.brut || E.tout).find(x => x.id === r)).filter(Boolean), t = [h('i', { style: { background: coul(l.fam) } }), bilLib(l.lib, l.n, 1), h('b', {}, l.n)];
      return Q.length ? h('details', { class: 'rqx-li' }, h('summary', {}, t), h('ul', {}, Q.map(s => h('li', {}, h('button', { type: 'button', onclick: () => ficheSession(s.id) }, (s.data.client || '') + ' · ' + (s.data.titre || s.id)))))) : h('div', { class: 'rqx-li' }, h('p', {}, t)); };
    ajout(c, h('div', { class: 'rqx' },
      h('div', { class: 'rqx-b' }, h('button', { type: 'button', class: 'btn btn-petit', 'aria-label': 'Semaine précédente', onclick: () => va(off - 1) }, '‹'), h('b', {}, 'Semaine du ' + dateFr(deb(off)) + ' au ' + dateFr(ajoutJours(deb(off), 4))), h('button', { type: 'button', class: 'btn btn-petit', 'aria-label': 'Semaine suivante', disabled: off >= 0, onclick: () => va(off + 1) }, '›')),
      E.mr.err ? h('p', { class: 'rqx-w', role: 'status' }, 'Vos actions n\'ont pas pu être relues : les chiffres peuvent être incomplets.') : null,
      h('div', { class: 'rqx-c ' + e, style: { marginBottom: '16px' } }, h('div', { class: 'rqx-h' }, avatar(me), h('div', {}, h('b', {}, nomDe(me)), h('small', {}, (EQUIPE[me] || [])[2] || '')), off ? null : h('span', { class: 'rqx-p' }, RQ_ET[e])),
        h('div', { class: 'rqx-n' }, h('b', {}, b.n), h('span', {}, 'action' + (b.n > 1 ? 's' : '')), h('small', {}, av + (off ? ' la semaine d\'avant' : ' la semaine dernière'))),
        h('div', { class: 'rqx-m', role: 'img', 'aria-label': Object.keys(BIL_FAM).filter(f => b.fam[f]).map(f => BIL_FAM[f] + ' ' + b.fam[f]).join(', ') || 'Aucune action' }, Object.keys(BIL_FAM).filter(f => b.fam[f]).map(f => h('i', { title: BIL_FAM[f] + ' : ' + b.fam[f], style: { flex: String(b.fam[f]), background: coul(f) } }))),
        al.length ? h('div', { class: 'rqx-a' }, al.slice(0, 3).map(([k, t, go]) => h('button', { type: 'button', class: k, onclick: go }, t)), al.length > 3 ? h('button', { type: 'button', class: 'x', onclick: () => aller('journee') }, al.length === 4 ? 'Voir l\'autre point dans Ma journée' : 'Voir les ' + (al.length - 3) + ' autres dans Ma journée') : null) : off ? null : h('p', { class: 'rqx-t' }, 'Rien en retard.')),
      h('div', { class: 'rqx-d' }, h('div', {}, h('h3', {}, 'Ce que vous avez fait'), b.lignes.length ? b.lignes.map(li) : h('p', { class: 'rqx-t v' }, 'Aucune action enregistrée ici cette semaine-là.')),
        h('div', {}, h('h3', {}, 'Jour par jour'), h('div', { class: 'rqx-j' }, J.map(d => { const n = b.jours[d] || 0; return h('div', { class: n ? '' : 'z' }, h('b', {}, d > auj() ? '' : n), h('i', { style: { height: (n ? Math.max(8, Math.round(90 * n / mx)) : 3) + 'px' } }), new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })); })),
          mb && mb.semaine && !off ? h('p', { class: 'rqx-t' }, 'Fenekio, 7 derniers jours lus : ' + (+mb.semaine.tent || 0) + ' tentatives d\'appel, ' + (+mb.semaine.joints || 0) + ' prospects joints.') : null)),
      h('div', { class: 'rqx-lg' }, [['prep', 'Préparer la session'], ['clot', 'Clôturer la session'], ['tach', 'Tâches et mises à jour']].map(([f, l]) => h('span', {}, h('i', { style: { background: coul(f) } }), l)))));
  }

  // ---------- Prospection MBA Corporate (v14, 22/12) : chiffres Fenekio du matin, lecture seule ----------
  const MBA_CONS = ['mohamed', 'akila', 'radia', 'amine'];
  async function vProspection(c) {
    if (E.mba === undefined) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); try { const L = await api('p_mba?select=data,maj'); E.mba = L[0] || null; } catch (e) { E.mba = null; } return aller('prospection', !E.pile.length); }
    const D = E.mba && E.mba.data, me = E.profil.cle, toutVoir = !MBA_CONS.includes(me);
    entete(c, 'Prospection MBA Corporate', 'Le suivi des conseillers, d\'après Fenekio (lecture seule, mise à jour chaque matin vers 8 h 30). Les appels et les notes se font dans Fenekio.', 'MBA Corporate');
    if (!D) return ajout(c, h('p', { class: 'vide' }, 'Pas encore de chiffres Fenekio : ils arrivent avec le rapport du matin.'));
    const C = D.conseillers || {}, ids = MBA_CONS.filter(k => C[k] && (toutVoir || k === me));
    const vieux = Date.now() - Date.parse(D.genere || E.mba.maj) > 36 * 3600e3;
    ajout(c, h('div', { class: 'alerte fixe ' + (vieux ? 'orange' : 'bleu') }, h('span', { class: 'pic' }, vieux ? '⚠' : 'ⓘ'), h('div', { class: 'txt' }, h('b', {}, 'Données Fenekio : ' + (D.periode || '') + (D.promo ? ' · promotion ' + D.promo : '')), h('small', {}, 'Lues le ' + dateFr(D.genere || E.mba.maj, true) + (vieux ? ' : le Mac de la direction n\'a pas pu relire Fenekio depuis.' : '') + (D.note ? ' · ' + D.note : '')))));
    const n = v => v === null || v === undefined ? '—' : String(v);
    if (toutVoir && ids.length > 1) {
      const S = k => ids.reduce((x, i) => x + (+((C[i].jour || {})[k]) || 0), 0);
      ajout(c, h('div', { class: 'kpis' }, kpi(S('tent'), 'tentatives d\'appel (équipe)'), kpi(S('joints'), 'prospects joints'), kpi(ids.reduce((x, i) => x + (+((C[i].relances || {}).en_retard) || 0), 0), 'rappels en retard', null, 'urgent'),
        kpi(ids.reduce((x, i) => x + (+((C[i].recus || {}).en_attente_48h) || 0), 0), 'nouveaux jamais appelés (> 48 h)', null, 'urgent')));
    }
    for (const k of ids) { const x = C[k], j = x.jour || {}, p = x.portefeuille || {}, st = p.st || {}, rel = x.relances || {}, rc = x.recus || {}, m4 = x.moy4s || {}, sem = x.semaine || {};
      const lignes = [['Tentatives d\'appel', n(j.tent), 'moyenne ' + n(m4.tent) + ' / jour'], ['Prospects joints', n(j.joints), 'moyenne ' + n(m4.joints) + ' / jour'], ['Non joints', n(j.non_joints), ''], ['Rendez-vous / sessions d\'info', n(j.rdv), ''],
        ['Documentation envoyée', n(j.doc), ''], ['Progressions d\'étape', n(j.progressions), ''], ['Rappels créés', n(j.rappels_crees), ''], ['Perdus', n(j.perdus), '']];
      const etM = mbaEtat(k), phM = etM && mbaPhrase(etM);
      ajout(c, h('div', { class: 'bloc mba-c' }, phM ? h('div', { class: 'alerte fixe ' + phM[0], 'data-mbaetat': k }, h('span', { class: 'pic' }, phM[1]), h('div', { class: 'txt' }, h('b', {}, phM[2]), h('small', {}, phM[3]))) : null, h('div', { class: 'bloc-titre' }, h('h3', {}, avatar(k), nomComplet(k), h('span', { class: 'nb' }, (p.total || 0) + ' prospects ' + (p.promo || ''))), boutonsAppel(k)),
        h('div', { class: 'kpis' }, kpi(n(j.tent), 'tentatives (jour)'), kpi(n(sem.tent), 'tentatives (7 jours)'), kpi(n(rel.en_retard), 'rappels en retard', null, rel.en_retard ? 'urgent' : 'ok'),
          kpi(n(rc.en_attente_48h), 'nouveaux prospects jamais appelés (> 48 h)', null, rc.en_attente_48h ? 'urgent' : 'ok'), kpi(n(st['Prospect - Primaire']), 'en « Primaire » à travailler'), kpi(n(x.chauds_froids), 'chauds sans contact > 7 j', null, x.chauds_froids ? 'urgent' : 'ok')),
        h('div', { class: 'mba-grille' },
          h('table', { class: 'table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Activité de la journée'), h('th', {}, ''), h('th', {}, ''))), h('tbody', {}, lignes.map(([a, b, cc]) => h('tr', {}, h('td', {}, a), h('td', {}, h('b', {}, b)), h('td', { class: 'gris' }, cc))))),
          h('table', { class: 'table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Portefeuille par étape'), h('th', {}, ''))), h('tbody', {}, Object.keys(st).length ? Object.entries(st).map(([a, b]) => h('tr', {}, h('td', {}, a.replace('Prospect - ', '')), h('td', {}, h('b', {}, b)))) : h('tr', {}, h('td', { colspan: '2', class: 'gris' }, 'Aucun prospect attribué dans Fenekio'))))),
        (x.alertes || []).length ? h('div', { class: 'mba-al' }, h('h4', {}, '🔔 À faire en priorité'), x.alertes.map(([niv, a, b]) => h('div', { class: 'alerte ' + (niv >= 3 ? 'rouge' : niv === 2 ? 'orange' : 'bleu') }, h('span', { class: 'pic' }, niv >= 3 ? '!' : '•'), h('div', { class: 'txt' }, h('b', {}, a), h('small', {}, b))))) : h('p', { class: 'vide-ok' }, '✓ Aucune alerte.'))); }
    if (!ids.length) ajout(c, h('p', { class: 'vide' }, 'Aucun chiffre pour votre compte dans le dernier relevé Fenekio.'));
  }

  // ---------- Répertoire (24/12/2026 : une couleur par rubrique, cartes ou liste ; mêmes couleurs que la direction) ----------
  async function vRepertoire(c) {
    if (!E.rep) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); E.rep = await api('p_repertoire?select=id,cat,data'); return aller('repertoire', !E.pile.length); }
    entete(c, 'Répertoire', 'Intervenants, chargés de formation chez les clients et partenaires, et prestataires.', 'Ressources');
    const R = { intervenant: ['f', 'Intervenants', 'Les formateurs et consultants', '🎓'], contact: ['c', 'Chargés de formation', 'Les contacts chez les clients et partenaires', '🏢'], prestataire: ['p', 'Prestataires', 'Traiteurs, hôtels, transport et autres', '🚚'] };
    const ORD = Object.keys(R), PATHS = { tel: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2', wa: 'M21 11.500a8.500 8.500 0 0 1-12.600 7.400L3 21l2.100-5.400A8.500 8.500 0 1 1 21 11.500z', mail: 'M3 6h18v12H3zM3 7l9 6 9-6', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
      intervenant: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.500a4 4 0 0 1 0 7M18 14.500a7 7 0 0 1 4 6.500', contact: 'M4 21V4h10v17M14 9h6v12M2 21h20M7 8h1M10 8h1M7 12h1M10 12h1M7 16h1M10 16h1M17 13h1M17 17h1', prestataire: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' };
    const ic = (k, n) => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); for (const [a, b] of Object.entries({ width: n || 16, height: n || 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(a, b); p.setAttribute('d', PATHS[k]); s.append(p); return s; };
    const emo = n => { const t = nrm(n); return /traiteur|restaur/.test(t) ? '🍽️' : /hotel/.test(t) ? '🏨' : /fedex|express|transport/.test(t) ? '📦' : /billet|fly|voyage/.test(t) ? '✈️' : /impression|abcom/.test(t) ? '🖨️' : /achat|courses/.test(t) ? '🛒' : '🤝'; };
    const intl = v => { const t = String(v || '').split(/\s*(?:\/|;|,|\bou\b)\s*/)[0].replace(/[^\d+]/g, '').replace(/^(?:\+|00)?2130(?=\d{8,9}$)/, '+213'); return !t ? '' : t.startsWith('+') ? t.slice(1) : t.startsWith('00') ? t.slice(2) : t.startsWith('0') ? '213' + t.slice(1) : /^[567]\d{8}$/.test(t) ? '213' + t : t; };
    if (!R[E.repCat]) E.repCat = 'intervenant'; E.repVille = E.repVille || ''; let vue = localStorage.getItem('ev-rep-vue') === 'liste' ? 'liste' : 'cartes';
    const q = h('input', { type: 'search', placeholder: 'Rechercher un nom, une entreprise, une spécialité, une ville…', 'aria-label': 'Rechercher dans le Répertoire', value: E.repQ });
    const rac = h('div', { class: 'rpx' }), tu = h('div', { class: 'rpx-tu' }), fi = h('div', { class: 'rpx-fi' }), au = h('div', { class: 'rpx-au' }), zone = h('div', {});
    const bouton = (l, on, f, d) => h('button', { type: 'button', 'aria-pressed': String(on), 'data-r': d, onclick: f }, l);
    const cherche = (cat, t) => E.rep.filter(r => { if (r.cat !== cat || (t && !nrm(Object.values(r.data).join(' ')).includes(t))) return false; const v = nrm(r.data.ville || ''), a = v.includes('alger'), o = v.includes('oran'); return !E.repVille || (E.repVille === 'alger' ? a : E.repVille === 'oran' ? o : !!v && !a && !o); });
    const fiche = r => { const d = r.data, n = intl(d.tel), ml = String(d.email || '').trim(), mob = /^213[567]\d{8}$/.test(n) || (n && !n.startsWith('213') && n.length > 9);
      const B = [n ? h('a', { href: 'tel:+' + n, title: 'Appeler ' + (d.nom || '') }, ic('tel'), 'Appeler') : null, mob ? h('a', { href: 'https://wa.me/' + n, target: '_blank', rel: 'noopener', title: 'WhatsApp avec ' + (d.nom || '') }, ic('wa'), 'WhatsApp') : null,
        /^[^\s@<>"]+@[^\s@<>"]+$/.test(ml) ? h('a', { href: 'mailto:' + ml, title: 'Écrire à ' + (d.nom || '') }, ic('mail'), 'E-mail') : null].filter(Boolean);
      return [h('div', { class: 'rpx-c' }, d.tel ? h('span', {}, d.tel) : null, ml ? h('span', {}, ml) : null, d.tel || ml ? null : h('span', { class: 'v' }, 'Aucune coordonnée'), d.ville ? h('span', { class: 'v' }, d.ville) : null), B.length ? h('div', { class: 'rpx-b' }, B) : null]; };
    const mod = r => E.direct ? h('button', { type: 'button', class: 'rpx-m', title: 'Corriger les coordonnées de ' + (r.data.nom || ''), 'aria-label': 'Corriger les coordonnées de ' + (r.data.nom || ''), onclick: () => corrigerFiche(r) }, ic('edit')) : null;
    const plus = E.total ? h('button', { type: 'button', class: 'rpx-add', onclick: () => E.repCat === 'intervenant' ? nouvelIntervenant('') : nouveauContact(E.repCat, '') }, '+ Ajouter un intervenant') : null;
    const tri = (a, b) => nrm(a || '').localeCompare(nrm(b || ''), 'fr'), ent = r => r.data.entreprise || r.data.nom || '';
    const cartes = (L, cat) => {
      if (cat === 'intervenant') return L.slice().sort((a, b) => tri(a.data.nom, b.data.nom)).map(r => h('article', { class: 'rpx-k' }, h('div', { class: 'rpx-r' }, h('div', { class: 'rpx-n' }, h('span', { class: 'rpx-i', 'aria-hidden': 'true' }, initiales(r.data.nom)), h('div', {}, h('b', {}, r.data.nom || ''), r.data.spec ? h('small', {}, r.data.spec) : null), mod(r)), r.data.domaine ? h('span', { class: 'rpx-d' }, r.data.domaine) : null, fiche(r))));
      const G = new Map(); for (const r of L) { const k = nrm(ent(r)); if (!G.has(k)) G.set(k, []); G.get(k).push(r); }
      return [...G.values()].sort((a, b) => tri(ent(a[0]), ent(b[0]))).map(g => h('article', { class: 'rpx-k' }, h('div', { class: 'rpx-h' }, cat === 'contact' ? logo(ent(g[0])) : h('span', { class: 'rpx-e', 'aria-hidden': 'true' }, emo(ent(g[0]))), h('b', {}, ent(g[0])), g.length > 1 ? h('em', {}, g.length + ' contacts') : null),
        g.map(r => { const f = r.data.fonction || r.data.note; return h('div', { class: 'rpx-r' }, h('div', { class: 'rpx-n' }, h('div', {}, h('b', {}, r.data.nom || 'Contact'), f ? h('small', {}, f) : null), mod(r)), fiche(r)); }))); };
    const liste = (L, cat) => { const i = cat === 'intervenant'; return h('div', { class: 'rpx-t' }, h('table', {}, h('thead', {}, h('tr', {}, [i ? 'Domaine' : 'Entreprise', 'Nom', i ? 'Spécialités' : 'Fonction', 'Téléphone', 'E-mail', 'Ville'].map(x => h('th', {}, x)))),
      h('tbody', {}, L.slice().sort((a, b) => tri(i ? a.data.domaine : ent(a), i ? b.data.domaine : ent(b)) || tri(a.data.nom, b.data.nom)).map(r => h('tr', E.direct ? { 'data-rpe': r.id, title: 'Corriger la fiche', onclick: () => corrigerFiche(r) } : {}, h('td', {}, i ? r.data.domaine || '' : ent(r)), h('td', {}, h('b', {}, r.data.nom || '')), h('td', {}, (i ? r.data.spec : r.data.fonction || r.data.note) || ''), h('td', {}, r.data.tel || ''), h('td', {}, r.data.email || ''), h('td', {}, r.data.ville || '')))))); };
    const choisir = k => { E.repCat = k; maj(); };
    const maj = () => {
      E.repQ = q.value; const t = nrm(q.value), T = Object.fromEntries(ORD.map(k => [k, cherche(k, t)])), cat = E.repCat, L = T[cat], autres = t ? ORD.filter(k => k !== cat && T[k].length) : [];
      rac.className = 'rpx rx-' + R[cat][0]; if (plus) plus.textContent = { intervenant: '+ Ajouter un intervenant', contact: '+ Ajouter un contact', prestataire: '+ Ajouter un prestataire' }[cat];
      vider(tu).append(...ORD.map(k => h('button', { type: 'button', class: 'rx-' + R[k][0], 'data-rt': R[k][0], 'aria-pressed': String(k === cat), onclick: () => choisir(k) }, h('i', { 'aria-hidden': 'true' }, ic(k, 28)), h('span', {}, h('b', {}, R[k][1]), h('small', {}, R[k][2])), h('em', { title: t || E.repVille ? 'fiches trouvées' : 'fiches' }, String(T[k].length)))));
      vider(fi).append(...[['', 'Toutes les villes'], ['alger', 'Alger'], ['oran', 'Oran'], ['autre', 'Autres villes']].map(([v, l]) => bouton(l, v === E.repVille, () => { E.repVille = v; maj(); }, 'v-' + v)), h('span', { class: 'rpx-vu' }, [['cartes', '▦ Cartes'], ['liste', '☰ Liste']].map(([v, l]) => bouton(l, v === vue, () => { vue = v; localStorage.setItem('ev-rep-vue', v); maj(); }, v))));
      au.hidden = !autres.length; vider(au).append('Aussi trouvé :', ...autres.map(k => h('button', { type: 'button', class: 'rx-' + R[k][0], onclick: () => choisir(k) }, T[k].length + ' dans ' + R[k][1])));
      vider(zone); if (!L.length) zone.append(h('p', { class: 'rpx-0' }, 'Aucune fiche ne correspond dans cette rubrique.')); else zone.append(vue === 'liste' ? liste(L, cat) : h('div', { class: 'rpx-g' }, cartes(L, cat)));
    };
    q.addEventListener('input', maj);
    ajout(rac, tu, h('div', { class: 'rpx-ba' }, q, plus), fi, au, zone); ajout(c, rac); maj();
  }

  // ---------- Logistique (v44 : modifiable par toute l'équipe, chacun dans son volet ; les montants restent à la direction) ----------
  const LG_R = { besoins: ['📋', 'Besoins'], hotel: ['🏨', 'Hôtel'], vol: ['✈️', 'Déplacement'], resto: ['🍽', 'Restauration'], four: ['🧰', 'Fournitures'], exp: ['📦', 'Envoi'] };
  const LG_CAT = { 'Restauration et traiteur': 'resto', 'Hébergement': 'hotel', 'Expéditions et envois physiques': 'exp', 'Transport et déplacements': 'vol' };
  const LG_ST = { hotel: ['À réserver', 'Réservation demandée', 'En attente de confirmation', 'Confirmée', 'Annulée'], exp: ['À préparer', 'Prêt à expédier', 'Expédié', 'En transit', 'Livré', 'Incident'], resto: ['À réserver', 'En attente de confirmation', 'Confirmée', 'Réalisée', 'Annulée'], billet: ['À réserver', 'Option identifiée', 'Réservé', 'Billet transmis'] };
  const LG_TM = { avion: 'Avion, réservation nécessaire', avionI: 'Avion, billet pris par l\'intervenant', perso: 'Route, véhicule personnel', orga: 'Route, transport organisé par EVIDENCIA', aucun: 'Aucun déplacement', tbd: 'À déterminer' };
  const LG_MODES = ['Sur place', 'Remise en main propre', 'Expédition'], LG_NAT = ['Fournitures', 'Factures originales', 'Documents administratifs', 'Attestations de formation', 'Certificats', 'Supports de formation', 'Autres documents ou matériels'];
  const LG_FOUR = ['Blocs-notes', 'Stylos', 'Chemises', 'Supports imprimés', 'Feuilles de présence', 'Fiches d\'évaluation', 'Badges', 'Marqueurs', 'Autres'], LG_OUI = ['', 'Oui', 'Non', 'À confirmer'];
  const OBS_L = ['obs', 'Observations', 'long'];
  // [champ, libellé, type, choix]
  const LG_F = {
    besoins: [['hotel', 'Hôtel', 'sel', LG_OUI], ['vol', 'Déplacement', 'sel', LG_OUI], ['four', 'Fournitures', 'sel', LG_OUI], ['mode', 'Remise des fournitures', 'sel', ['', ...LG_MODES]], ['ville', 'Ville de la formation'], ['autre', 'Autre besoin', 'sel', LG_OUI], ['autreTxt', 'Précision sur l\'autre besoin', 'large']],
    hotel: [['interv', 'Intervenant', 'interv'], ['hotel', 'Nom de l\'hôtel'], ['ville', 'Ville'], ['chambre', 'Type de chambre', 'sel', ['', 'Single', 'Double', 'Twin', 'Suite', 'Autre']], ['date', 'Date d\'arrivée', 'date'], ['fin', 'Date de départ', 'date'], ['formule', 'Formule', 'sel', ['', 'Chambre seule', 'Petit-déjeuner inclus', 'Demi-pension', 'Pension complète']], ['ref', 'Référence de réservation'], ['contactH', 'Contact à l\'hôtel'], ['reconf', 'Reconfirmée le', 'date'], ['statut', 'Statut', 'sel', LG_ST.hotel], OBS_L],
    exp: [['destNom', 'Destinataire'], ['destCoord', 'Téléphone, e-mail'], ['adresse', 'Adresse de livraison', 'large'], ['natures', 'Nature de l\'envoi', 'choix', LG_NAT], ['contenu', 'Contenu détaillé', 'large'], ['quantite', 'Quantité', 'number'], ['transp', 'Transporteur', 'sel', ['', 'FedEx', 'Autre transporteur', 'Remise en main propre']], ['transpNom', 'Nom du transporteur, ou remis par'], ['date', 'Date d\'envoi', 'date'], ['suivi', 'Numéro de suivi'], ['dateRecep', 'Date de réception', 'date'], ['statut', 'Statut', 'sel', LG_ST.exp], OBS_L],
    resto: [['traiteur', 'Traiteur', 'large'], ['prest', 'Prestations, jour par jour', 'prest'], ['nPart', 'Participants', 'number'], ['nInt', 'Intervenants', 'number'], ['nSup', 'Personnes en plus', 'number'], ['hAM', 'Pause du matin', 'time'], ['hDej', 'Déjeuner', 'time'], ['hPM', 'Pause de l\'après-midi', 'time'], ['prise', 'Prise en charge', 'sel', ['', 'EVIDENCIA', 'Client']], ['statut', 'Statut', 'sel', LG_ST.resto], ['instr', 'Instructions particulières', 'large'], OBS_L],
    four: [['mode', 'Mode de remise', 'sel', ['', ...LG_MODES]], ['items', 'Articles', 'items']],
    vol: [['interv', 'Intervenant', 'interv'], OBS_L] };
  const LG_JAMBE = [['mode', 'Mode', 'tm'], ['date', 'Date', 'date'], ['de', 'Départ de'], ['vers', 'Arrivée à'], ['heure', 'Heure de départ', 'time'], ['harr', 'Heure d\'arrivée', 'time'], ['comp', 'Compagnie'], ['ref', 'Référence'], ['st', 'Billet', 'sel', LG_ST.billet], ['presta', 'Chauffeur ou prestataire']];
  const LG_ETAPE = [['de', 'Départ de'], ['vers', 'Arrivée à'], ['date', 'Date', 'date'], ['hdep', 'Heure de départ', 'time'], ['harr', 'Heure d\'arrivée', 'time'], ['comp', 'Compagnie'], ['st', 'Réservation', 'sel', LG_ST.billet]];
  const LG_LIB = Object.assign({ statut: 'Statut', date: 'Date', heure: 'Heure', dateRetour: 'Date de retour', heureRetour: 'Heure de retour', compagnie: 'Compagnie', trajet: 'Trajet', fin: 'Fin', designation: 'Désignation', prestataire: 'Prestataire', client: 'Client', formation: 'Formation' }, ...Object.values(LG_F).map(L => Object.fromEntries(L.map(x => [x[0], x[1]]))), Object.fromEntries(['A', 'R'].flatMap(J => LG_JAMBE.map(x => [x[0] === 'mode' ? 'mode' + J : J + '_' + x[0], (J === 'A' ? 'Aller' : 'Retour') + ' : ' + x[1].toLowerCase()]))));
  const LG_DERIVE = ['statut', 'date', 'heure', 'dateRetour', 'heureRetour', 'compagnie', 'trajet', 'ref', 'ville', 'fin', 'participants', 'pauseAM', 'dej', 'pausePM', 'A_tx', 'R_tx', 'A_date', 'A_de', 'A_vers', 'A_heure', 'R_date', 'R_de', 'R_vers', 'R_heure', 'sdeb', 'client', 'formation', 'sess', 'rub', 'nec'];
  const rubDe = x => LG_R[x.data.rub] ? x.data.rub : LG_CAT[x.data.cat] || 'exp';
  const sidLogi = x => x.sess || x.data.sess || x.data.formation || '';
  const espLogi = x => { const s = sessionDe(sidLogi(x)); return s ? s.esp : /mba corporate/i.test(x.data.client || '') ? 'mba' : 'fc'; };
  const logisVus = () => (E.logi || []).filter(x => !['cfg', 'fact'].includes(x.data.rub) && (SC() === 'tout' || espLogi(x) === SC()));
  const chargerLogi = async () => { E.logi = await api('p_logistique?select=id,sess,data'); };
  const relireLogi = () => chargerLogi().then(() => libre()).then(() => { if (E.vue === 'logistique' && $('voile').hidden && !occupe()) aller('logistique', !E.pile.length); else lateral(); }).catch(() => { E.perime = true; });
  const peutLogi = () => E.lt && a('logistique');
  const titreLogi = x => { const d = x.data, r = rubDe(x); return { hotel: d.hotel, vol: d.trajet || [d.A_de, d.A_vers].filter(Boolean).join(' → '), resto: d.traiteur, exp: d.contenu || d.designation, besoins: ['hotel', 'vol', 'four', 'autre'].filter(k => d[k] === 'Oui').map(k => ({ hotel: 'Hôtel', vol: 'Déplacement', four: 'Fournitures', autre: d.autreTxt || 'Autre' })[k]).join(', '), four: (d.items || []).filter(i => +i.q > 0).length ? (d.items || []).filter(i => +i.q > 0 && +i.qp >= +i.q).length + '/' + (d.items || []).filter(i => +i.q > 0).length + ' articles prêts' : '' }[r] || d.designation || d.prestataire || LG_R[r][1]; };
  const etatLogi = x => { const s = x.data.statut; return s ? h('span', { class: 'etat ' + (/livr|confirm|réserv(é|ée)$|transmis|organis|réalis/i.test(s) ? 'vert' : /annul/i.test(s) ? 'gris' : /incident/i.test(s) ? 'rouge' : /réserver|préparer/i.test(s) ? 'orange' : 'bleu') }, s) : null; };
  const ligneLogi = (x, retour) => { const s = sessionDe(sidLogi(x)), d = x.data, r = rubDe(x), cl = s ? s.data.client : d.client, dt = d.date || (s && s.debut);
    return h('div', { class: 'ls ls2', 'data-logi': x.id, style: { borderLeftColor: s ? coulSession(s) : '#94A3BF' }, onclick: () => ficheLogi(x, retour) },
      h('div', { class: 'dt' }, dt ? dCourt(dt) : 'Sans date', h('small', {}, LG_R[r][0] + ' ' + LG_R[r][1])), logo(cl || d.prestataire),
      h('div', { class: 'ti' }, h('div', {}, h('b', {}, titreLogi(x))), h('div', { class: 'sous-t' }, [cl, s ? s.data.titre : d.formation, d.interv || d.prestataire, d.ville].filter(Boolean).join(' · '))),
      h('div', { class: 'et' }, etatLogi(x))); };
  async function vLogistique(c) {
    if (SC() !== 'mba') return EC().vue(c, 'logistique'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    if (!E.logi) { ajout(c, h('p', { class: 'vide' }, 'Chargement…')); await chargerLogi(); if (E.vue === 'logistique') aller('logistique', !E.pile.length); return; }
    entete(c, 'Logistique', peutLogi() ? 'Hôtels, déplacements, restauration, fournitures et envois de chaque session. Ouvrez une fiche pour la modifier : toute l\'équipe voit le changement aussitôt.' : 'Hôtels, vols, fournitures et prestataires de chaque session.');
    const o = E.lgF = E.lgF || { r: '', q: '' }, zone = h('div', { class: 'liste' }), q = h('input', { type: 'search', placeholder: 'Rechercher : session, prestataire, ville…', value: o.q }), T = logisVus();
    const maj = () => { o.q = q.value; const t = nrm(o.q), dl = x => { const s = sessionDe(sidLogi(x)); return x.data.date || (s && s.debut) || ''; };
      const L = T.filter(x => (!o.r || rubDe(x) === o.r) && (!t || (s => nrm(JSON.stringify(x.data) + ' ' + (s ? s.data.titre + ' ' + s.data.client + ' ' + s.data.formateur : '')).includes(t))(sessionDe(sidLogi(x))))).sort((x, y) => dl(y).localeCompare(dl(x)));
      vider(zone).append(...(L.length ? [h('div', { class: 'tab-sessions' }, L.map(x => ligneLogi(x)))] : [h('p', { class: 'vide' }, 'Aucune fiche.')])); };
    q.addEventListener('input', maj);
    ajout(c, h('div', { class: 'puces-filtre' }, [['', 'Toutes'], ...Object.entries(LG_R).map(([k, v]) => [k, v[0] + ' ' + v[1]])].map(([k, l]) => h('button', { class: 'chip' + (o.r === k ? ' actif' : ''), onclick: () => { o.r = k; aller('logistique', !E.pile.length); } }, l, h('small', {}, k ? T.filter(x => rubDe(x) === k).length : T.length)))),
      h('div', { class: 'bloc' }, h('div', { class: 'outils' }, q, peutLogi() ? h('button', { class: 'btn btn-plein', onclick: () => nouvelleLogi('', o.r) }, '＋ Nouvelle fiche') : null), zone)); maj();
  }
  function ficheLogi(x, retour) {
    if (peutLogi()) return modifierLogi(x, retour);
    const c = vider($('p-corps')), s = sessionDe(sidLogi(x));
    ajout(c, h('div', { class: 'tete-fiche' }, logo(s ? s.data.client : x.data.client), h('div', {}, h('small', {}, 'Logistique'), h('h2', {}, titreLogi(x)))),
      h('dl', { class: 'champs' }, Object.entries(x.data).filter(([k, v]) => LG_LIB[k] && v !== '' && v != null && typeof v !== 'object').map(([k, v]) => [h('dt', {}, LG_LIB[k]), h('dd', {}, String(v))])),
      s ? h('button', { class: 'btn', onclick: () => ficheSession(s.id) }, 'Ouvrir la session') : null);
    ouvrirPanneau();
  }
  const joursDe = s => { const L = []; if (!s || !s.debut) return L; for (let j = s.debut; j <= (s.fin || s.debut) && L.length < 15; j = ajoutJours(j, 1)) L.push(j); return L; };
  // Choix du type et de la session, puis ouverture de la fiche
  function nouvelleLogi(sid, rub, retour) {
    if (sid && rub) { const s = sessionDe(sid), id = rub === 'besoins' ? 'LB-' + sid : rub === 'four' ? 'LF-' + sid : 'L-EQ-' + auj().slice(2).replace(/-/g, '') + '-' + alea(6), ex = (E.logi || []).find(x => x.id === id);
      return modifierLogi(ex || { id, sess: ['besoins', 'four'].includes(rub) ? sid : null, neuve: true, data: ['besoins', 'four'].includes(rub) ? { rub, sess: sid } : { rub, formation: sid, client: s.data.client || '', sdeb: s.debut || '' } }, retour); }
    const c = vider($('p-corps')), msg = h('p', { class: 'msg' }), R = h('select', {}, Object.entries(LG_R).map(([k, v]) => h('option', { value: k, selected: k === rub }, v[0] + ' ' + v[1]))), ss = E.tout.filter(s => !exclue(s) && dansPerim(s) && (s.fin || s.debut) >= ajoutJours(auj(), -30)).sort((x, y) => x.debut.localeCompare(y.debut));
    const S = h('select', {}, h('option', { value: '' }, 'Choisir la session'), ss.map(s => h('option', { value: s.id, selected: s.id === sid }, dateFr(s.debut) + ' · ' + (s.data.client || '') + ' · ' + (s.data.titre || s.id)))); R.dataset.champ = 'lg-rub'; S.dataset.champ = 'lg-sess';
    ajout(c, h('h2', {}, '＋ Nouvelle fiche logistique'), h('div', { class: 'form-fiche' }, h('label', {}, 'Type', R), h('label', { class: 'large' }, 'Session', S)), msg,
      h('div', { class: 'puces' }, h('button', { class: 'btn btn-plein', onclick: () => { if (!S.value) { msg.textContent = 'Choisissez la session.'; return; } nouvelleLogi(S.value, R.value, retour); } }, 'Continuer'), h('button', { class: 'btn', onclick: retour || fermerPanneau }, 'Annuler')));
    ouvrirPanneau();
  }
  // Anciennes fiches (billet simple, restauration à cases) : lues dans le format actuel, écrites seulement si l'on enregistre
  function lgLire(x, s) {
    const d = JSON.parse(JSON.stringify(x.data)), r = rubDe(x);
    if (r === 'vol' && !d.modeA && !d.modeR) {
      if (x.neuve) { const v = '', av = s && s.debut ? ajoutJours(s.debut, -1) : ''; Object.assign(d, { interv: (s && s.data.formateur) || '', modeA: 'tbd', modeR: 'tbd', A_date: av, R_date: (s && (s.fin || s.debut)) || '', A_st: 'À réserver', R_st: 'À réserver', A_vers: v }); }
      else { const [de, vers] = String(d.trajet || '').split(/\s*(?:→|->)\s*/), st = LG_ST.billet.includes(d.statut) ? d.statut : /confirm|réalis/i.test(d.statut || '') ? 'Billet transmis' : 'À réserver', co = d.compagnie || d.prestataire || '';
        Object.assign(d, { modeA: 'avion', modeR: 'avion', A_date: d.date || '', A_heure: d.heure || '', A_de: de || '', A_vers: vers || '', A_comp: co, A_ref: d.ref || '', A_st: st, R_date: d.dateRetour || '', R_heure: d.heureRetour || '', R_de: vers || '', R_vers: de || '', R_comp: co, R_st: st }); } }
    if (r === 'resto' && !Array.isArray(d.prest)) { const J = joursDe(s); d.prest = (J.length ? J : [d.date, d.fin].filter(Boolean)).map(j => ({ d: j, am: d.pauseAM === 'Oui', dej: d.dej === 'Oui', pm: d.pausePM === 'Oui' })); if (d.nPart == null) d.nPart = +d.participants ? Math.max(0, +d.participants - 1) : s && +s.data.nbapp || ''; if (d.nInt == null) d.nInt = 1; if (x.neuve) d.statut = 'À réserver'; }
    if (r === 'four' && !(Array.isArray(d.items) && d.items.length)) { const n = s && +s.data.nbapp || 0, j = joursDe(s).length || 1; d.items = LG_FOUR.map(k => ({ n: k, q: k === 'Feuilles de présence' ? j : k === 'Marqueurs' ? 4 : k === 'Autres' ? 0 : n, qp: 0, qe: 0 })); }
    if (r === 'hotel' && x.neuve) Object.assign(d, { interv: (s && s.data.formateur) || '', statut: 'À réserver', date: s && s.debut ? ajoutJours(s.debut, -1) : '', fin: (s && (s.fin || s.debut)) || '', ville: '', nec: 'Oui' });
    if (r === 'exp') { if (!Array.isArray(d.natures)) d.natures = []; if (x.neuve) d.statut = 'À préparer'; if (d.contenu == null && d.designation) d.contenu = d.designation;
      if (d.transp == null && d.prestataire) { d.transp = /fedex/i.test(d.prestataire) ? 'FedEx' : /^remise/i.test(d.prestataire) ? 'Remise en main propre' : 'Autre transporteur'; if (d.transpNom == null && d.transp !== 'FedEx') d.transpNom = (d.prestataire.match(/\(([^)]+)\)/) || [])[1] || (d.transp === 'Autre transporteur' ? d.prestataire : ''); }
      if (!LG_ST.exp.includes(d.statut)) d.statut = { 'Expédiée': 'Expédié', 'Livrée': 'Livré', 'Réalisée': 'Livré', 'À expédier': 'Prêt à expédier' }[d.statut] || d.statut; }
    return d;
  }
  const lgEtapes = (d, J) => d[J + '_esc'] === 'Oui' && Array.isArray(d[J + '_steps']) && d[J + '_steps'].length > 0;
  // Champs communs, calculés comme dans l'application de la direction
  function lgCalcul(r, d) {
    if (r === 'vol') {
      for (const J of ['A', 'R']) { if (lgEtapes(d, J)) { const S = d[J + '_steps'], z = S[S.length - 1]; Object.assign(d, { [J + '_date']: S[0].date || d[J + '_date'] || '', [J + '_de']: S[0].de || '', [J + '_vers']: z.vers || '', [J + '_heure']: S[0].hdep || '' }); } d[J + '_tx'] = d[J + '_st'] === 'Billet transmis' ? 'Oui' : ''; }
      const B = LG_ST.billet, av = ['A', 'R'].flatMap(J => lgEtapes(d, J) ? d[J + '_steps'].filter(z => z.resa === 'Oui' && z.prise !== 'Intervenant').map(z => Math.max(0, B.indexOf(z.st))) : d['mode' + J] === 'avion' ? [Math.max(0, B.indexOf(d[J + '_st']))] : []);
      const uni = L => [...new Set(L.filter(Boolean))].join(' / ');
      Object.assign(d, { nec: 'Oui', statut: av.length ? B[Math.min(...av)] : ['A', 'R'].some(J => !lgEtapes(d, J) && (d['mode' + J] || 'tbd') === 'tbd') ? 'À déterminer' : 'Organisé', date: d.A_date || d.R_date || '', heure: d.A_heure || '', dateRetour: d.R_date || '', heureRetour: d.R_heure || '', compagnie: uni(['A', 'R'].filter(J => d['mode' + J] === 'avion').map(J => d[J + '_comp'])), trajet: [d.A_de, d.A_vers].filter(Boolean).join(' → '), ref: uni([d.A_ref, d.R_ref]), ville: d.A_vers || d.ville || '' });
    }
    if (r === 'resto') { const P = d.prest || [], on = P.filter(j => j.am || j.dej || j.pm).map(j => j.d).sort(), o = k => P.some(j => j[k]) ? 'Oui' : 'Non'; Object.assign(d, { nec: 'Oui', date: on[0] || d.date || '', fin: on[on.length - 1] || d.fin || '', participants: (+d.nPart || 0) + (+d.nInt || 0) + (+d.nSup || 0), pauseAM: o('am'), dej: o('dej'), pausePM: o('pm') }); }
    return d;
  }
  const lgCan = v => v == null || v === '' || Array.isArray(v) && !v.length ? '' : Array.isArray(v) ? JSON.stringify(v.map(z => z && typeof z === 'object' ? Object.keys(z).sort().map(k => [k, z[k]]) : z)) : String(v);
  const lgTxt = (k, v) => v == null || v === '' ? 'vide' : k === 'items' ? v.filter(i => +i.q > 0).map(i => i.n + ' ' + i.q + (+i.qp >= +i.q ? ' (prêt)' : '')).join(', ') || 'vide' : k === 'prest' ? v.map(j => dateFr(j.d) + ' ' + ([j.am && 'pause matin', j.dej && 'déjeuner', j.pm && 'pause après-midi'].filter(Boolean).join(' + ') || 'rien')).join(' ; ') : Array.isArray(v) ? v.join(', ') || 'vide' : /^mode[AR]$/.test(k) ? LG_TM[v] || v : /^\d{4}-\d\d-\d\d$/.test(v) ? dateFr(v, true) : String(v);
  async function modifierLogi(x, retour) {
    const s = sessionDe(sidLogi(x)), r = rubDe(x), c = vider($('p-corps')), brut = x.data;
    if (!E.rep) { try { E.rep = await api('p_repertoire?select=id,cat,data'); } catch (e) { E.rep = []; } }
    const base = lgLire(x, s), d = JSON.parse(JSON.stringify(base)), msg = h('p', { class: 'msg' }), recap = h('div', {}), b = h('button', { class: 'btn btn-plein' }, 'Vérifier'), raz = () => { delete b.dataset.ok; b.textContent = 'Vérifier'; vider(recap); msg.textContent = ''; };
    const ok = !s || dansPerim(s), fin = retour || fermerPanneau;
    // un champ simple, lu et écrit par lire / poser
    const champ = (cle, l, ty, ch, lire, poser) => { let e; const v = lire() == null ? '' : lire(); ty = ty || 'text';
      if (ty === 'long') { e = h('textarea', { maxlength: 1500, rows: '3' }); e.value = v; }
      else if (ty === 'sel' || ty === 'tm') { const O = ty === 'tm' ? Object.entries(LG_TM) : ch.map(z => [z, z || 'Non renseigné']); if (!O.some(z => z[0] === v)) O.unshift([v, v || 'Non renseigné']); e = h('select', {}, O.map(([z, t]) => h('option', { value: z }, t))); e.value = v; }
      else { e = h('input', { type: ['date', 'time', 'number'].includes(ty) ? ty : 'text', maxlength: 300, min: ty === 'number' ? '0' : null, list: ty === 'interv' ? 'l-interv-lg' : null }); e.value = v; }
      e.dataset.champ = 'lg-' + cle; if (!ok) e.disabled = true;
      e.addEventListener('input', () => { poser(ty === 'number' ? (e.value === '' ? '' : +e.value) : e.value.trim()); raz(); });
      if (ty === 'tm') e.addEventListener('change', dessine);
      return h('label', { class: ['large', 'long'].includes(ty) ? 'large' : null }, l, e); };
    const simple = ([k, l, ty, ch]) => champ(k, l, ty, ch, () => d[k], v => { d[k] = v; });
    const coche = (val, chg, lib) => { const e = h('input', { type: 'checkbox', checked: val ? 'checked' : null, 'aria-label': lib, disabled: ok ? null : 'disabled' }); e.addEventListener('change', () => { chg(e.checked); raz(); }); return e; };
    const special = ([k, l, ty, ch]) => ty === 'choix' ? h('div', { class: 'large lg-choix' }, h('b', {}, l), ch.map(z => h('label', {}, coche(d[k].includes(z), v => { d[k] = ch.filter(y => y === z ? v : d[k].includes(y)); }, z), z)))
      : ty === 'prest' ? h('div', { class: 'large' }, h('b', {}, l), h('table', { class: 'table lg-t' }, h('thead', {}, h('tr', {}, ['Journée', 'Pause matin', 'Déjeuner', 'Pause après-midi'].map(z => h('th', {}, z)))), h('tbody', {}, d.prest.map(j => h('tr', {}, h('td', {}, dateFr(j.d)), [['am', 'Pause matin'], ['dej', 'Déjeuner'], ['pm', 'Pause après-midi']].map(([z, t]) => h('td', {}, coche(j[z], v => { j[z] = v; }, t + ' ' + dateFr(j.d)))))))))
      : h('div', { class: 'large' }, h('b', {}, l), h('table', { class: 'table lg-t' }, h('thead', {}, h('tr', {}, ['Article', 'Nécessaire', 'Préparé', 'Expédié ou remis'].map(z => h('th', {}, z)))), h('tbody', {}, d.items.map(i => h('tr', {}, h('td', {}, i.n), ['q', 'qp', 'qe'].map(z => { const e = h('input', { type: 'number', min: '0', max: '9999', value: String(+i[z] || 0), 'aria-label': i.n + ' ' + { q: 'nécessaire', qp: 'préparé', qe: 'expédié' }[z], disabled: ok ? null : 'disabled' }); e.addEventListener('input', () => { i[z] = Math.max(0, Math.round(+e.value || 0)); raz(); }); return h('td', {}, e); }))))),
        ok ? h('div', { class: 'puces' }, h('button', { class: 'btn btn-petit', onclick: () => { d.items.forEach(i => { i.qp = +i.q || 0; }); raz(); dessine(); } }, '✓ Tout est préparé'), h('button', { class: 'btn btn-petit', onclick: () => { d.items.forEach(i => { i.qp = i.qe = +i.q || 0; }); raz(); dessine(); } }, '✓ Tout est remis')) : null);
    const jambe = J => h('div', { class: 'large lg-j' }, h('h3', {}, J === 'A' ? 'Aller' : 'Retour'), lgEtapes(d, J)
      ? d[J + '_steps'].map((z, i) => h('div', {}, h('b', {}, 'Étape ' + (i + 1) + (z.mode === 'avion' ? ' · avion' : ' · route')), h('div', { class: 'form-fiche' }, LG_ETAPE.map(([k, l, ty, ch]) => champ(J + '_steps.' + i + '.' + k, l, ty, ch, () => z[k], v => { z[k] = v; })))))
      : h('div', { class: 'form-fiche' }, LG_JAMBE.filter(([k]) => { const m = d['mode' + J]; return k === 'mode' || !['tbd', 'aucun', '', undefined].includes(m) && (k === 'st' ? m === 'avion' : k === 'comp' || k === 'ref' ? /^avion/.test(m) : k === 'presta' ? m === 'orga' : true); }).map(([k, l, ty, ch]) => { const kk = k === 'mode' ? 'mode' + J : J + '_' + k; return champ(kk, l, ty, ch, () => d[kk], v => { d[kk] = v; }); })));
    const corps = h('div', { class: 'form-fiche' }), dessine = () => ajout(vider(corps), LG_F[r].filter(f => f !== OBS_L).map(f => ['choix', 'prest', 'items'].includes(f[2]) ? special(f) : simple(f)), r === 'vol' ? ['A', 'R'].map(jambe) : null, LG_F[r].includes(OBS_L) ? simple(OBS_L) : null);
    const plat = o => { const p = {}; for (const [k, v] of Object.entries(o)) if (/^[AR]_steps$/.test(k) && Array.isArray(v)) v.forEach((z, i) => LG_ETAPE.forEach(([q]) => { p[k + '.' + i + '.' + q] = z[q]; })); else p[k] = v; return p; };
    b.addEventListener('click', async () => {
      const N = plat(lgCalcul(r, JSON.parse(JSON.stringify(d)))), B = plat(brut), D0 = plat(base), touche = Object.keys(N).filter(k => lgCan(N[k]) !== lgCan(D0[k]) && !LG_DERIVE.includes(k) || k === 'statut' && r !== 'vol' && lgCan(d.statut) !== lgCan(base.statut) || ['date', 'fin', 'ref', 'ville'].includes(k) && r !== 'vol' && r !== 'resto' && lgCan(d[k]) !== lgCan(base[k]) || /^[AR]_(date|de|vers|heure)$/.test(k) && lgCan(d[k]) !== lgCan(base[k])); vider(recap); msg.textContent = '';
      if (!touche.length && !x.neuve) { delete b.dataset.ok; msg.textContent = 'Aucune modification.'; return; }
      const er = r === 'hotel' && d.date && d.fin && d.fin < d.date ? 'La date de départ précède la date d\'arrivée.' : r === 'vol' && d.A_date && d.R_date && d.R_date < d.A_date ? 'Le retour précède l\'aller.' : r === 'exp' && d.date && d.dateRecep && d.dateRecep < d.date ? 'La réception précède l\'envoi.' : r === 'resto' && x.neuve && !d.prest.some(j => j.am || j.dej || j.pm) ? 'Cochez au moins une prestation.' : '';
      if (er) { delete b.dataset.ok; msg.textContent = er; return; }
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer et enregistrer'; const V = x.neuve ? Object.keys(N).filter(k => LG_LIB[k] && !LG_DERIVE.includes(k) && lgCan(N[k]) && !(k === 'statut')) : touche, lb = k => LG_LIB[k] || (m => m ? (m[1] === 'A' ? 'Aller' : 'Retour') + ', étape ' + (+m[2] + 1) + ' : ' + (LG_ETAPE.find(z => z[0] === m[3]) || ['', m[3]])[1].toLowerCase() : k)(/^([AR])_steps\.(\d)\.(\w+)$/.exec(k));
        ajout(recap, h('div', { class: 'recap' }, h('b', {}, x.neuve ? 'Fiche à créer' : 'À confirmer'), h('ul', {}, V.map(k => h('li', {}, lb(k) + ' : ', x.neuve ? null : lgTxt(k, D0[k]).slice(0, 140) + ' → ', h('b', {}, lgTxt(k, N[k]).slice(0, 200))))))); recap.scrollIntoView({ block: 'nearest' }); return; }
      b.disabled = true; const m = {}, av = {};
      for (const k of Object.keys(N)) { if (['cat', 'designation', 'prestataire', 'pj', 'A_pj', 'R_pj', 'hist', 'maj', 'source', 'noteReprise', 'factures', 'paiement', 'souscat', 'projet', 'facture'].includes(k) || /_(steps|esc)$/.test(k) || !x.neuve && k === 'rub') continue; if (lgCan(N[k]) === lgCan(B[k]) && !(x.neuve && lgCan(N[k]))) continue; m[k] = N[k] == null ? '' : N[k]; if (!x.neuve) av[k] = B[k] == null ? '' : B[k]; }
      try { await envoyerRetour('logi', x.id, JSON.stringify({ m, ...(x.neuve ? {} : { a: av }) })); toast((x.neuve ? 'Fiche créée. ' : 'Modification enregistrée. ') + 'Toute l\'équipe la voit déjà.'); if (E.vue === 'logistique') aller('logistique', !E.pile.length); fin(); }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    });
    dessine();
    ajout(c, h('div', { class: 'tete-fiche' }, logo(s ? s.data.client : brut.client), h('div', {}, h('small', {}, LG_R[r][0] + ' ' + LG_R[r][1] + (x.neuve ? ' · nouvelle fiche' : '')), h('h2', {}, s ? (s.data.client || '') + ' · ' + (s.data.titre || '') : titreLogi(x)))),
      h('div', { class: 'puces' }, etatLogi(x), s ? h('button', { class: 'btn btn-petit', onclick: () => ficheSession(s.id) }, '↗ ' + periode(s)) : null, a('taches') && s ? h('button', { class: 'btn btn-petit', onclick: () => formTache({ sess: s.id, titre: LG_R[r][1] + ' : ' }) }, '✅ Confier une tâche') : null),
      h('datalist', { id: 'l-interv-lg' }, (E.rep || []).filter(z => z.cat === 'intervenant').map(z => h('option', { value: z.data.nom }))), corps, recap, msg,
      ok ? h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: fin }, 'Annuler')) : h('p', { class: 'chapo' }, 'Cette session relève de l\'autre volet : consultation seule.'),
      (x.data.hist || []).length ? h('details', {}, h('summary', {}, 'Historique'), x.data.hist.slice().reverse().map(z => h('div', { class: 'histo' }, h('small', {}, dateFr(z.le, true)), z.quoi))) : null,
      h('p', { class: 'chapo' }, 'Chaque changement garde votre nom et l\'ancienne valeur. Les montants et la facturation restent gérés par la direction.'));
    ouvrirPanneau();
  }
  // Dans la fiche d'une session
  function blocLogi(s) {
    if (!peutLogi()) return null; const z = h('div', {}), L = (E.logi || []).filter(x => sidLogi(x) === s.id && !['cfg', 'fact'].includes(x.data.rub)), re = () => ficheSession(s.id);
    if (!E.logi) chargerLogi().then(() => { if (z.isConnected) z.replaceWith(blocLogi(s)); }).catch(() => {});
    return ajout(z, h('h3', { style: { marginTop: '16px' } }, '✈️ Logistique', h('span', { class: 'nb' }, L.length)), L.length ? h('div', { class: 'tab-sessions' }, L.map(x => ligneLogi(x, re))) : null,
      dansPerim(s) ? h('div', { class: 'puces' }, Object.entries(LG_R).filter(([k]) => !['besoins', 'four'].includes(k) || !L.some(x => rubDe(x) === k)).map(([k, v]) => h('button', { class: 'btn btn-petit', 'data-lgn': k, onclick: () => nouvelleLogi(s.id, k, re) }, '＋ ' + v[1]))) : null), z;
  }
  // ---------- Confier une tâche (v44) ----------
  function formTache(pre) {
    const t = pre.id ? pre : null, d = t ? t.data : pre, c = vider($('p-corps')), msg = h('p', { class: 'msg' }), V = [...VOLS[SC() === 'mba' ? 'mba' : 'fc'].eq, ...DEST()], ss = E.tout.filter(s => !exclue(s) && dansPerim(s) && ((s.fin || s.debut) >= ajoutJours(auj(), -30) || s.id === d.sess)).sort((x, y) => x.debut.localeCompare(y.debut));
    const I = { pour: h('select', {}, h('option', { value: '' }, 'Choisir'), [...new Set([...V, ...(t ? [t.pour] : [])])].map(k => h('option', { value: k, selected: k === (t ? t.pour : d.pour) }, estMoi(k) ? 'Moi-même' : nomComplet(k)))), titre: h('input', { type: 'text', maxlength: 200 }), ech: h('input', { type: 'date' }), sess: h('select', {}, h('option', { value: '' }, 'Aucune'), ss.map(s => h('option', { value: s.id, selected: s.id === d.sess }, dateFr(s.debut) + ' · ' + (s.data.client || '') + ' · ' + (s.data.titre || s.id)))), note: h('textarea', { maxlength: 1000, rows: '3' }) };
    for (const [k, e] of Object.entries(I)) { e.dataset.champ = 't-' + k; if (['titre', 'ech', 'note'].includes(k)) e.value = d[k] || ''; } if (t) I.pour.disabled = I.sess.disabled = true;
    const b = h('button', { class: 'btn btn-plein', onclick: async () => {
      const f = Object.fromEntries(Object.entries(I).map(([k, e]) => [k, e.value.trim()])); msg.textContent = '';
      if (!f.pour) { msg.textContent = 'Choisissez la personne.'; return; } if (!f.titre) { msg.textContent = 'Indiquez la tâche.'; return; }
      const K = t ? ['titre', 'ech', 'note'].filter(k => f[k] !== (d[k] || '')) : []; if (t && !K.length) { msg.textContent = 'Aucune modification.'; return; } b.disabled = true;
      try { if (t) await envoyerRetour('tmod', t.id, JSON.stringify({ m: Object.fromEntries(K.map(k => [k, f[k]])), a: Object.fromEntries(K.map(k => [k, d[k] || ''])) })); else await envoyerRetour('tnouv', 'T-eq' + alea(10), JSON.stringify(f));
        fermerPanneau(); toast(t ? 'Tâche modifiée.' : estMoi(f.pour) ? 'Tâche ajoutée à votre liste.' : 'Tâche confiée à ' + nomDe(f.pour) + ' : elle apparaît dans son application.'); if (['taches', 'equipe', 'journee'].includes(E.vue)) { if (!t) E.tq.cote = estMoi(f.pour) ? 'moi' : 'conf'; aller(E.vue, !E.pile.length); } else lateral(); }
      catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; } } }, t ? 'Enregistrer' : 'Confier la tâche');
    ajout(c, h('h2', {}, t ? '✏️ Modifier la tâche' : '＋ Confier une tâche'), h('div', { class: 'form-fiche' }, h('label', { class: 'large' }, 'Tâche *', I.titre), h('label', {}, 'Pour *', I.pour), h('label', {}, 'Échéance', I.ech), h('label', { class: 'large' }, 'Session', I.sess), h('label', { class: 'large' }, 'Note', I.note)), msg, h('div', { class: 'puces' }, b, h('button', { class: 'btn', onclick: fermerPanneau }, 'Annuler')));
    ouvrirPanneau(); I.titre.focus();
  }

  // ---------- Rapports des intervenants ----------
  function vRapports(c) { JM.vue(c, 'rapports'); } // v55 : même écran que l'application de la direction

  // ---------- Évaluations à chaud (taux de satisfaction = moyenne des 5 critères sur 5, ramenée en %) ----------
  const CRIT = [['q1', 'Appréciation globale de la formation'], ['q2', 'Réponse à vos attentes'], ['q3', 'Pédagogie de l\'animateur'], ['q4', 'Exemples utilisés'], ['q5', 'Interaction et participation']];
  const NOTE_C = { 5: '#072F61', 4: '#1F5FA8', 3: '#38B6FF', 2: '#D07A00', 1: '#D63A2F' };
  const fr1 = n => n.toFixed(1).replace('.', ',');
  function statsEval(L) {
    const crit = CRIT.map(([k, l]) => { const v = L.map(r => +r[k]).filter(n => n >= 1 && n <= 5); return { k, l, moy: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, nb: [5, 4, 3, 2, 1].map(n => [n, v.filter(x => x === n).length]) }; });
    const ok = crit.filter(x => x.moy), moy = ok.length ? ok.reduce((a, b) => a + b.moy, 0) / ok.length : 0;
    const T = CRIT.flatMap(([k]) => L.map(r => +r[k]).filter(n => n >= 1 && n <= 5)); // v67 : même calcul et même arrondi que evStat() de l'application
    return { n: L.length, moy, taux: T.length ? Math.round(100 * T.reduce((a, b) => a + b, 0) / (5 * T.length)) : 0, crit };
  }
  function groupesEval() {
    const G = {};
    for (const r of E.evals || []) (G[r.session || '?'] = G[r.session || '?'] || []).push(r);
    return Object.entries(G).map(([sid, L]) => ({ sid, L, s: E.sessions.find(x => x.id === sid), st: statsEval(L), der: L[0].created_at })).sort((x, y) => String(y.der).localeCompare(String(x.der)));
  }
  function vEvaluations(c) { JM.vue(c, 'evaluations'); }
  function ficheEval(sid) { JM.evGo(sid); }
  // « Rapport final transmis au client » = étape « rapport » de la session (comme la case de l'appli)
  function boutonTransmis(s) {
    if (!s || !dansPerim(s) || exclue(s)) return null;
    const { v, attente } = valEtape(s, 'rapport');
    if (attente && !E.direct) return h('small', { class: 'att' }, '⟳ en attente de synchronisation');
    const go = async (val, b) => { b.disabled = true; try { await envoyerRetour('etape', s.id, JSON.stringify({ k: 'rapport', v: val })); toast(val ? 'C\'est noté : rapport transmis au client.' : 'C\'est noté : rapport remis à faire.'); aller(E.vue, !E.pile.length); } catch (e) { toast('Échec : ' + e.message); b.disabled = false; } };
    return v === 'Oui' ? h('span', { class: 'etat vert', title: 'Rapport final transmis au client' }, '📤 Transmis au client')
      : h('button', { class: 'btn btn-petit btn-plein', onclick: e => { e.stopPropagation(); const b = e.currentTarget; if (b.dataset.ok) return go('Oui', b); b.dataset.ok = '1'; b.textContent = 'Confirmer : transmis au client ?'; } }, '📤 Marquer transmis au client');
  }
  function ficheRapport(r) {
    { const d = JM.dernier(r.session); if (d && d._r.id === r.id) return JM.ri2Go(r.session, 'int'); } // une version plus ancienne reste en fenêtre
    const c = vider($('p-corps'));
    const ch = [['Session', r.session], ['Intervenant', r.formateur], ['Dates', [r.date_debut, r.date_fin].filter(Boolean).join(' → ') || r.dates_prevues],
      ['Objectifs', r.objectifs], ['Atteinte des objectifs', r.atteinte], ['Ateliers', r.ateliers], ['Approche', r.approche], ['Outils', r.outils],
      ['QCM', [r.qcm, r.qcm_detail].filter(Boolean).join(' · ')], ['Commentaires', r.commentaires], ['Recommandations', r.recommandations]];
    ajout(c, h('div', { class: 'tete-fiche' }, logo(r.client), h('div', {}, h('small', {}, (r.client || '') + ' · reçu le ' + dateFr(r.created_at, true)), h('h2', {}, r.formation || 'Rapport'))),
      h('dl', { class: 'champs' }, ch.filter(x => x[1]).map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])),
      h('div', { class: 'puces', style: { marginTop: '14px' } }, h('button', { class: 'btn', onclick: () => pdfRapport(r) }, '⬇ Télécharger en PDF'),
        sessionDe(r.session) ? h('button', { class: 'btn btn-petit', onclick: () => ficheSession(r.session) }, 'Ouvrir la fiche session') : null,
        boutonTransmis(sessionDe(r.session)), sessionDe(r.session) && dansPerim(sessionDe(r.session)) ? h('button', { class: 'btn btn-petit', onclick: () => renvoyer(sessionDe(r.session), 'rp') }, '↻ Renvoyer le lien à l\'intervenant') : null));
    ouvrirPanneau();
  }

  // ---------- Rapport final corrigé par Loudmila (30/12/2026) : rapport-final.js, même fichier que dans l'application de la direction ----------
  const rxLien = async (f, dl) => { const j = await api('rpc/rapfin_lien', { method: 'POST', body: JSON.stringify({ p_id: f.id }) }); if (!j) throw new Error('fichier non accessible'); return C.url + '/functions/v1/fichiers?j=' + encodeURIComponent(j) + (dl ? '&dl=1' : ''); };
  const rxData = async f => { const q = await fetch(await rxLien(f)); if (!q.ok) throw new Error('fichier non lu'); return lirePj(new Blob([await q.blob()], { type: 'application/pdf' })); };
  const RX = window.EVIDENCIA_RAPFIN({ p: 'jf', btn: 'jbtn', vide: 'jvide', dlg: 'jm', max: 200e6, esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), toast: t => toast(t),
    juge: () => ['loudmila', 'direction', 'fethi'].includes(E.profil.cle), importe: () => ['rahim', 'sabrina', 'ouarda'].includes(E.profil.cle), ia: sid => { const f = rfDe(sid); return f ? { ...f.meta, version: f.version, avis: f.avis || '' } : null; },
    nom: sid => { const s = sessionDe(sid), f = rfDe(sid); return [s ? s.data.client : f && f.meta.client, s ? s.data.titre : f && f.meta.titre].filter(Boolean).join(' · ') || sid; },
    rendre: () => JM.rafraichir(), ouvrir: sid => JM.ri2Go(sid, 'def'), lireIA: sid => JM.lire(sid), dlIA: sid => { const f = rfDe(sid); if (f) { toast('Préparation du téléchargement…'); return rfPdf(f); } },
    lireFichier: (sid, f) => JM.lire(sid, f), dlFichier: async (sid, f) => { try { const l = h('a', { href: await rxLien(f, true), download: f.nom, rel: 'noopener' }); document.body.append(l); l.click(); l.remove(); toast('📥 « ' + f.nom + ' » arrive dans vos Téléchargements.'); } catch (e) { toast('Téléchargement impossible : ' + e.message); } },
    deposer: (f, dire) => deposerPj(f, dire), transmis: () => '<div class="ev2-acts"><span data-trans="1"></span></div>',
    agir: (sid, action, p) => api('rpc/rapfin_agir', { method: 'POST', body: JSON.stringify({ p_sid: sid, p_action: action, p }) }).then(r => { setTimeout(() => { rxCharger().catch(() => {}); lateral(); }, 0); return r; }) });
  async function rxCharger() { const [e, f] = await Promise.all([api('p_rapfin?select=sid,garde_version,garde_par,garde_le,ia_retire_version,ia_retire_par,ia_retire_le,final_par,final_le,final_source,maj&limit=2000'), api('p_rapfin_fichiers?select=id,sid,genre,version,n,nom,type,poids,par,cree,retire,retire_par&order=id.asc&limit=5000')]); E.rapfin = [e, f]; RX.poser(e, f); }
  // Coche de Loudmila : la personne chargée de compte est prévenue
  const rxPrets = () => RX.tous().filter(e => { const s = sessionDe(e.sid); return s && dansPerim(s) && !exclue(s) && valEtape(s, 'rapport').v !== 'Oui'; });
  // ---------- v50 (23/12/2026) : rapport post-formation FINAL ----------
  // Conçu par la tâche de conception, déposé dans p_rapfinal (PDF dans p_rapfinal_pdf). mail_le n'est rempli que par l'envoi réel.
  // Seules Loudmila et Hafida confirment (contrôlé aussi par la base). Rien ne part au partenaire d'ici.
  const RF_L = { trans: ['Transmis au partenaire', 'vert'], conf: ['Conforme', 'vert'], corr: ['À corriger', 'orange'], val: ['À confirmer', 'nuit'] };
  const rfVirg = n => String(n == null ? '' : n).replace('.', ',');
  const rfFinaux = () => (E.rf || []).filter(f => f.version > 0 && f.meta);
  const rfDe = sid => rfFinaux().find(f => f.sid === sid) || null;
  const rfJuge = () => ['loudmila', 'direction'].includes(E.profil.cle);
  function rfEtat(f) { const s = sessionDe(f.sid); return s && valEtape(s, 'rapport').v === 'Oui' ? 'trans' : f.avis === 'conforme' ? 'conf' : f.avis === 'corriger' ? 'corr' : 'val'; }
  const rfTag = f => { const [t, k] = RF_L[rfEtat(f)]; return h('span', { class: 'etat ' + k }, h('i'), t); };
  const rfPuce = sid => { const f = rfDe(sid); return f ? h('button', { class: 'btn btn-petit rf-b', onclick: e => { e.stopPropagation(); ficheFinal(sid); } }, 'Rapport final') : null; };
  const rfCase = f => h('span', { class: 'rf-tr' }, h('span', { class: 'rf-ck' + (f.mail_le ? ' on' : '') }, f.mail_le ? '✓' : ''), f.mail_le ? 'Transmis à Loudmila et à Hafida' : 'Envoi à Loudmila et à Hafida en cours');
  async function rfPdf(f, b) {
    if (b) b.disabled = true;
    try {
      const [x] = await api('p_rapfinal_pdf?select=nom,data&sid=eq.' + encodeURIComponent(f.sid) + '&version=eq.' + f.version); if (!x) throw new Error('fichier introuvable');
      const bin = atob(x.data), u8 = new Uint8Array(bin.length); for (let j = 0; j < bin.length; j++) u8[j] = bin.charCodeAt(j);
      const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })), l = h('a', { href: url, download: x.nom }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { toast('Téléchargement impossible : ' + e.message); }
    if (b) b.disabled = false;
  }
  function ficheFinal(sid) { if (rfDe(sid)) JM.ri2Go(sid, 'fin'); }

  // ---------- Résultats de la session : rapport, évaluations, présence en ligne (consulter et télécharger) ----------
  const CHAMPS_RAP = r => [['Session', r.session], ['Intervenant', r.formateur], ['Type de session', r.type_session], ['Dates', [r.date_debut, r.date_fin].filter(Boolean).join(' → ') || r.dates_prevues], ['Nombre de jours', r.nb_jours],
    ['Objectifs', r.objectifs], ['Atteinte des objectifs', r.atteinte], ['Ateliers', r.ateliers], ['Approche', r.approche], ['Outils', r.outils],
    ['QCM', [r.qcm, r.qcm_detail].filter(Boolean).join(' · ')], ['Commentaires', r.commentaires], ['Recommandations', r.recommandations]];
  const rapportsDe = id => (E.rapports || []).filter(x => x.session === id).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const PRES = {};
  async function presencesDe(id, signatures) {
    const k = id + (signatures ? '#s' : '');
    if (!PRES[k]) PRES[k] = await api('presences?session=eq.' + encodeURIComponent(id) + '&select=id,created_at,jour,nom,prenom,poste,entreprise,telephone,email,mode' /* pres27 */ + (signatures ? ',signature' : '') + '&order=jour.asc,nom.asc');
    return PRES[k];
  }
  function blocResultats(s) {
    const id = s.id, d = s.data, R = rapportsDe(id), ev = (E.evals || []).filter(x => x.session === id), st = statsEval(ev);
    const nbApp = parseInt(d.nbapp, 10) > 0 ? parseInt(d.nbapp, 10) : 0, finie = (s.fin || s.debut) < auj();
    const ligne = (ic, etat, titre, sous, ...btn) => h('div', { class: 'doc-l ' + etat }, h('span', { class: 'ic ' + etat }, ic), h('div', { class: 'tx' }, h('b', {}, titre), sous.filter(Boolean).map(x => h('small', {}, x))),
      h('span', { class: 'etat ' + { ok: 'vert', todo: 'rouge', wait: 'gris' }[etat] }, { ok: 'Reçu', todo: 'Manquant', wait: 'Pas encore' }[etat]), h('div', { class: 'res-btn' }, btn));
    const zPres = h('div', {}, ligne('…', 'wait', 'Feuille de présence en ligne', ['Chargement…']));
    presencesDe(id).then(P => {
      const J = {}; for (const p of P) J[p.jour] = (J[p.jour] || 0) + 1;
      vider(zPres).append(P.length ? ligne('✓', 'ok', 'Feuille de présence en ligne', [Object.keys(J).sort().map(j => 'Jour ' + j + ' : ' + J[j] + ' signature' + (J[j] > 1 ? 's' : '')).join(' · '), nbApp ? nbApp + ' apprenants prévus' : null],
          h('button', { class: 'btn btn-petit', onclick: () => fichePresence(s) }, '👁 Voir'), h('button', { class: 'btn btn-petit', onclick: () => pdfPresence(s) }, '⬇ PDF signé'), h('button', { class: 'btn btn-petit', onclick: () => csvPresence(s) }, '⬇ Excel'))
        : ligne('○', finie ? 'todo' : 'wait', 'Feuille de présence en ligne', [finie ? 'Aucune signature en ligne (feuille papier seulement, ou émargement non ouvert).' : 'Les apprenants signent en ligne le jour de la formation (QR du jour).']));
    }).catch(e => vider(zPres).append(ligne('!', 'todo', 'Feuille de présence en ligne', ['Lecture impossible : ' + e.message])));
    return h('div', { class: 'bloc-res' }, h('h3', { style: { marginTop: '18px' } }, '📂 Résultats de la session', h('span', { class: 'nb' }, 'consulter et télécharger')),
      h('div', { class: 'doc-lignes' },
        R.length ? ligne('✓', 'ok', 'Rapport de l\'intervenant', ['Reçu ' + dateFr(R[0].created_at, true) + (R[0].formateur ? ' · ' + R[0].formateur : ''), R.length > 1 ? R.length + ' versions reçues : la plus récente est affichée en premier' : null],
            R.map((r, i) => [h('button', { class: 'btn btn-petit', onclick: () => ficheRapport(r) }, '👁 Voir' + (R.length > 1 ? ' v' + (R.length - i) : '')), h('button', { class: 'btn btn-petit', onclick: () => pdfRapport(r) }, '⬇ PDF' + (R.length > 1 ? ' v' + (R.length - i) : ''))]), boutonTransmis(s))
          : ligne('○', finie ? 'todo' : 'wait', 'Rapport de l\'intervenant', [finie ? 'Pas encore reçu : le lien part le dernier jour de la session.' : 'Le lien part automatiquement le dernier jour de la session.'],
            finie ? boutonMarquer(s, 'rp') : null, finie && dansPerim(s) && s.esp !== 'mba' ? h('button', { class: 'btn btn-petit', onclick: () => renvoyer(s, 'rp') }, d.rpenv ? '↻ Relancer l\'intervenant' : '↻ Envoyer le lien') : null),
        (z => z || RX.source(id) ? ligne(z ? '✓' : '○', z ? 'ok' : 'wait', 'Rapport final', [z ? 'Corrigé et final, par ' + z.final_par + ' ' + RX.le(z.final_le) + ' : prêt pour le client' : 'Déposé : Loudmila doit cocher « Rapport corrigé et final »'], h('button', { class: 'btn btn-petit', onclick: () => JM.ri2Go(id, 'def') }, '👁 Voir'), z ? h('button', { class: 'btn btn-petit', onclick: () => RX.dlFinal(id) }, '⬇ PDF') : null) : null)(RX.fini(id)),
        (f => f && !RX.source(id) ? ligne('✓', 'ok', 'Rapport post-formation IA', [RF_L[rfEtat(f)][0] + ' · ' + rfVirg(f.meta.taux) + ' % de satisfaction', f.mail_le ? '☑ Transmis à Loudmila et à Hafida le ' + dateFr(f.mail_le, true) : 'Envoi à Loudmila et à Hafida en cours'],
            h('button', { class: 'btn btn-petit', onclick: () => ficheFinal(f.sid) }, '👁 Voir'), h('button', { class: 'btn btn-petit', onclick: e => rfPdf(f, e.currentTarget) }, '⬇ PDF')) : null)(rfDe(id)),
        ev.length ? ligne('✓', 'ok', 'Évaluations à chaud (questionnaire en ligne)', [st.n + (nbApp ? ' / ' + nbApp : '') + ' réponse' + (st.n > 1 ? 's' : '') + ' · satisfaction ' + st.taux + ' % (' + fr1(st.moy) + ' / 5)'],
            h('button', { class: 'btn btn-petit', onclick: () => ficheEval(id) }, '👁 Voir'), h('button', { class: 'btn btn-petit', onclick: () => pdfEval(id) }, '⬇ PDF'), h('button', { class: 'btn btn-petit', onclick: () => csvEval(id) }, '⬇ Excel'))
          : ligne('○', finie ? 'todo' : 'wait', 'Évaluations à chaud (questionnaire en ligne)', [finie ? 'Aucune réponse en ligne pour cette session.' : 'Les apprenants répondent le dernier jour (QR de l\'évaluation).'],
            peutRenvoyer(s, 'ev') ? h('button', { class: 'btn btn-petit', onclick: () => renvoyer(s, 'ev') }, '↻ ' + (d.qrenv ? 'Renvoyer' : 'Envoyer') + ' le QR') : null),
        zPres));
  }
  async function fichePresence(s) {
    const c = vider($('p-corps')); ajout(c, h('p', { class: 'vide' }, 'Chargement…')); ouvrirPanneau();
    let P; try { P = await presencesDe(s.id, true); } catch (e) { vider(c).append(h('p', { class: 'vide' }, 'Lecture impossible : ' + e.message)); return; }
    const J = [...new Set(P.map(p => p.jour))].sort();
    vider(c); ajout(c, h('div', { class: 'tete-fiche' }, logo(s.data.client), h('div', {}, h('small', {}, [s.data.client, periode(s), s.data.formateur].filter(Boolean).join(' · ')), h('h2', {}, 'Feuille de présence en ligne'))),
      h('div', { class: 'puces' }, h('button', { class: 'btn', onclick: () => pdfPresence(s) }, '⬇ Télécharger la feuille signée (PDF)'), h('button', { class: 'btn btn-petit', onclick: () => csvPresence(s) }, '⬇ Excel (CSV)'), h('button', { class: 'btn btn-petit', onclick: () => ficheSession(s.id) }, 'Ouvrir la fiche session')),
      J.map(j => { const L = P.filter(p => p.jour === j);
        return [h('h3', { style: { marginTop: '16px' } }, 'Jour ' + j, h('span', { class: 'nb' }, L.length + ' signature' + (L.length > 1 ? 's' : ''))),
          h('table', { class: 'tab-pres' }, h('thead', {}, h('tr', {}, ['N°', 'Nom', 'Prénom', 'Entreprise', 'Poste', 'Signé le', 'Signature'].map(t => h('th', {}, t)))),
            h('tbody', {}, L.map((p, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, String(p.nom || '').toUpperCase()), h('td', {}, p.prenom || ''), h('td', {}, p.entreprise || ''), h('td', {}, p.poste || ''), h('td', {}, dateFr(p.created_at)),
              h('td', {}, /^data:image\/png;base64,/.test(p.signature || '') ? h('img', { src: p.signature, alt: 'signature', class: 'sig' }) : '—')))))]; }));
  }
  // Impression en PDF : une page propre, sans l'interface (choisir « Enregistrer en PDF » dans la fenêtre d'impression)
  function imprimer(titre, s, client, ...contenu) {
    let z = $('impression'); if (!z) { z = h('div', { id: 'impression' }); document.body.append(z); }
    ajout(vider(z), h('div', { class: 'imp-tete' }, h('img', { src: 'logos/evidencia.png', alt: 'EVIDENCIA' }), h('div', { class: 'imp-t' }, h('b', {}, titre), h('small', {}, [client, s ? periode(s) : null].filter(Boolean).join(' · '))), logo(client, true)),
      contenu, h('p', { class: 'imp-pied' }, 'EVIDENCIA Business Academy · document généré depuis l\'application EVIDENCIA le ' + dateFr(new Date().toISOString(), true)));
    const t0 = document.title; document.title = titre.replace(/[\\/:*?"<>|]+/g, '-');
    document.body.classList.add('imprime');
    const fin = () => { document.body.classList.remove('imprime'); document.title = t0; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    const imgs = [...z.querySelectorAll('img')].filter(i => !i.complete);
    Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => window.print(), 50));
  }
  function pdfRapport(r) {
    const s = sessionDe(r.session);
    imprimer('Rapport de l\'intervenant – ' + (r.client || '') + ' – ' + (r.formation || r.session), s, r.client,
      h('p', { class: 'imp-sous' }, (r.formation || '') + ' · reçu le ' + dateFr(r.created_at, true)),
      h('dl', { class: 'champs' }, CHAMPS_RAP(r).filter(x => x[1]).map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])));
  }
  function pdfEval(sid) {
    const L = (E.evals || []).filter(r => (r.session || '?') === sid); if (!L.length) return toast('Aucune évaluation pour cette session.');
    const st = statsEval(L), d = L[0], s = sessionDe(sid), nbApp = s && parseInt(s.data.nbapp, 10) > 0 ? parseInt(s.data.nbapp, 10) : 0;
    const bloc = (titre, k) => { const T = L.map(r => String(r[k] || '').trim()).filter(t => t && !/^(ras|rien|néant|neant|-|\.)$/i.test(t)); return T.length ? [h('h3', {}, titre + ' (' + T.length + ')'), h('ul', {}, T.map(t => h('li', {}, t)))] : null; };
    imprimer('Évaluations à chaud – ' + (d.client || '') + ' – ' + (d.formation || sid), s, d.client,
      h('p', { class: 'imp-sous' }, [d.formation, d.formateur ? 'Intervenant : ' + d.formateur : null].filter(Boolean).join(' · ')),
      h('div', { class: 'imp-kpis' }, h('div', {}, h('b', {}, st.n + (nbApp ? ' / ' + nbApp : '')), 'réponses'), h('div', {}, h('b', {}, fr1(st.moy) + ' / 5'), 'note moyenne'), h('div', {}, h('b', {}, st.taux + ' %'), 'taux de satisfaction')),
      h('table', { class: 'tab-pres' }, h('thead', {}, h('tr', {}, ['Critère', 'Moyenne / 5', 'Notes 5', '4', '3', '2', '1'].map(t => h('th', {}, t)))),
        h('tbody', {}, st.crit.map(x => h('tr', {}, h('td', {}, x.l), h('td', {}, x.moy ? fr1(x.moy) : '—'), x.nb.map(([, n]) => h('td', {}, String(n))))))),
      h('p', { class: 'imp-note' }, 'Taux de satisfaction = moyenne des cinq critères sur 5, ramenée en pourcentage.'),
      bloc('Suggestions d\'amélioration', 'suggestions'), bloc('Formations souhaitées', 'souhaits'), bloc('Commentaires', 'commentaires'));
  }
  async function pdfPresence(s) {
    let P; try { toast('Préparation de la feuille signée…'); P = await presencesDe(s.id, true); } catch (e) { return toast('Lecture impossible : ' + e.message); }
    if (!P.length) return toast('Aucune signature en ligne pour cette session.');
    const J = [...new Set(P.map(p => p.jour))].sort();
    imprimer('Feuille de présence – ' + (s.data.client || '') + ' – ' + (s.data.titre || s.id), s, s.data.client,
      h('p', { class: 'imp-sous' }, [s.data.titre, s.data.formateur ? 'Intervenant : ' + s.data.formateur : null, s.data.lieu].filter(Boolean).join(' · ')),
      J.map((j, n) => { const L = P.filter(p => p.jour === j);
        return h('div', { class: 'imp-jour' + (n ? ' saut' : '') }, h('h3', {}, 'Jour ' + j + ' · ' + L.length + ' présent' + (L.length > 1 ? 's' : '')),
          h('table', { class: 'tab-pres' }, h('thead', {}, h('tr', {}, ['N°', 'Nom', 'Prénom', 'Entreprise', 'Poste', 'Heure', 'Signature'].map(t => h('th', {}, t)))),
            h('tbody', {}, L.map((p, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, String(p.nom || '').toUpperCase()), h('td', {}, p.prenom || ''), h('td', {}, p.entreprise || ''), h('td', {}, p.poste || ''),
              h('td', {}, new Date(p.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })),
              h('td', {}, /^data:image\/png;base64,/.test(p.signature || '') ? h('img', { src: p.signature, alt: '', class: 'sig' }) : '—')))))); }),
      h('p', { class: 'imp-note' }, 'Signatures recueillies en ligne (téléphone personnel ou partagé). Données protégées (loi 18-07) : usage interne et pédagogique uniquement.'));
  }
  function telecharger(nom, lignes) {
    const q = v => { const t = String(v == null ? '' : v); return /[";\n\r]/.test(t) || /^[=+\-@]/.test(t) ? '"' + (/^[=+\-@]/.test(t) ? '\'' : '') + t.replace(/"/g, '""') + '"' : t; };
    const b = new Blob(['\ufeff' + lignes.map(l => l.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = h('a', { href: URL.createObjectURL(b), download: nom.replace(/[\\/:*?"<>|]+/g, '-') + '.csv' }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  async function csvPresence(s) {
    let P; try { P = await presencesDe(s.id); } catch (e) { return toast('Lecture impossible : ' + e.message); }
    telecharger('Presence_' + s.id, [['Session', 'Partenaire', 'Jour', 'Nom', 'Prénom', 'Entreprise', 'Poste', 'Téléphone', 'E-mail', 'Signé le'], ...P.map(p => [s.id, s.data.client, p.jour, String(p.nom || '').toUpperCase(), p.prenom, p.entreprise, p.poste, p.telephone, p.email, p.created_at])]);
  }
  function csvEval(sid) {
    const L = (E.evals || []).filter(r => (r.session || '?') === sid);
    telecharger('Evaluations_' + sid, [['Session', 'Partenaire', 'Formation', 'Intervenant', 'Langue', ...CRIT.map(x => x[1]), 'Suggestions', 'Formations souhaitées', 'Commentaires', 'Reçue le'], ...L.map(r => [sid, r.client, r.formation, r.formateur, r.langue, r.q1, r.q2, r.q3, r.q4, r.q5, r.suggestions, r.souhaits, r.commentaires, r.created_at])]);
  }

  // ---------- Dossiers post-formation (comme l'appli) ----------
  const ouvres = (iso, n) => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5 && d.getDay() !== 6) k++; } return ymd(d); };
  const debSem = iso => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() - d.getDay()); return ymd(d); };
  function vDossiers(c) {
    if (SC() !== 'mba') return EC().vue(c, 'dossiers'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    const aj = auj(), f = E.dpf = E.dpf || 'todo', w0 = debSem(aj), lo = ajoutJours(w0, -49), hi = ajoutJours(w0, 13);
    const fin = s => s.fin || s.debut || '', finie = s => fin(s) < aj;
    const base = filtrerPf(E.sessions.filter(s => s.esp === 'fc' && !exclue(s) && fin(s) >= '2026-11-01' && s.data.form !== 'N/A' && s.data.rapport !== 'N/A' && fin(s) >= lo && (s.debut || fin(s)) <= hi), E.filtres.pf);
    const R = s => { const r = rapportsDe(s.id)[0]; return r ? r.created_at : ''; };
    const Ev = s => { const L = (E.evals || []).filter(x => x.session === s.id); return L.length && finie(s) ? L.map(x => x.created_at).sort().pop() : ''; };
    const F = s => s.data.fprecu || '', fait = s => s.data.rapport === 'Oui', complet = s => !!(R(s) && Ev(s) && F(s));
    const ech = s => complet(s) ? ouvres([R(s), Ev(s), F(s)].sort().pop(), 3) : '';
    const k = { att: 0, comp: 0, late: 0, done: 0 };
    for (const s of base) { if (fait(s)) k.done++; else if (complet(s)) { k.comp++; if (ech(s) < aj) k.late++; } else if (finie(s)) k.att++; }
    const L = base.filter(s => f === 'all' ? true : f === 'done' ? fait(s) : f === 'comp' ? complet(s) && !fait(s) : !fait(s));
    entete(c, 'Dossiers post-formation', 'Pour chaque session, les trois documents qui permettent de rédiger le rapport final, puis sa transmission au client. Une ligne par session, regroupées par semaine de fin.', 'Qualité');
    ajout(c, pucesPf(E.filtres.pf, E.sessions.filter(s => s.esp === 'fc'), v => { E.filtres.pf = v; aller('dossiers', !E.pile.length); }));
    ajout(c, h('div', { class: 'kpis' }, kpi(k.att, 'en attente de documents', null, k.att ? 'urgent' : 'ok'), kpi(k.comp, 'dossiers complets à finaliser', null), kpi(k.late, 'rapports finaux en retard', null, k.late ? 'urgent' : 'ok'), kpi(k.done, 'transmis au client', null, 'ok')));
    ajout(c, h('div', { class: 'onglets' }, [['todo', 'À traiter', base.filter(s => !fait(s)).length], ['comp', 'Complets à finaliser', k.comp], ['done', 'Transmis', k.done], ['all', 'Toutes', base.length]].map(([v, l, n]) =>
      h('button', { class: 'chip' + (f === v ? ' actif' : ''), onclick: () => { E.dpf = v; aller('dossiers', !E.pile.length); } }, l, h('small', {}, n)))));
    const cel = (st, main, sub, ...btn) => h('td', { class: 'dpc ' + st }, h('div', { class: 'dpst' }, h('i'), h('b', {}, main)), sub ? h('div', { class: 'dpsub' }, sub) : null, btn.length ? h('div', { class: 'dpbt' }, btn) : null);
    const stop = fn => e => { e.stopPropagation(); fn(); };
    const ligne = s => { const d = s.data, ended = finie(s), enCours = !ended && s.debut <= aj, dEnd = ended ? -ecart(fin(s)) : 0, st = statsEval((E.evals || []).filter(x => x.session === s.id)), r = rapportsDe(s.id)[0], comp = complet(s), late = comp && !fait(s) && ech(s) < aj;
      const cF = F(s) ? cel('ok', 'Reçue', 'le ' + dateFr(F(s)), h('button', { class: 'btn btn-petit', onclick: stop(() => pdfPresence(s)) }, 'PDF en ligne'))
        : ended ? cel(dEnd > 3 ? 'ko' : 'wait', 'À récupérer', 'auprès de l\'intervenant', h('button', { class: 'btn btn-petit', onclick: stop(() => fichePresence(s)) }, 'Présence en ligne'))
        : cel('soon', enCours ? 'Session en cours' : 'À venir', d.fpenv ? 'feuille envoyée le ' + dateFr(d.fpenv) : 'feuille vierge non envoyée');
      const cE = st.n ? cel(ended ? 'ok' : 'wait', st.n + ' réponse' + (st.n > 1 ? 's' : ''), fr1(st.moy) + ' / 5 · ' + st.taux + ' % de satisfaction', h('button', { class: 'btn btn-petit', onclick: stop(() => ficheEval(s.id)) }, 'Voir'), h('button', { class: 'btn btn-petit', onclick: stop(() => pdfEval(s.id)) }, 'PDF'))
        : ended ? cel(dEnd > 2 ? 'ko' : 'wait', 'Aucune réponse', d.qrenv ? 'QR envoyé le ' + dateFr(d.qrenv) : 'QR code non envoyé')
        : cel('soon', enCours ? 'Session en cours' : 'À venir', d.qrenv ? 'QR envoyé le ' + dateFr(d.qrenv) : 'QR à envoyer');
      const cR = r ? cel('ok', 'Reçu', 'le ' + dateFr(r.created_at), h('button', { class: 'btn btn-petit', onclick: stop(() => ficheRapport(r)) }, 'Lire'), h('button', { class: 'btn btn-petit', onclick: stop(() => pdfRapport(r)) }, 'PDF'))
        : ended ? cel(dEnd > 3 ? 'ko' : 'wait', 'En attente', d.rpenv ? 'lien envoyé le ' + dateFr(d.rpenv) : 'lien non envoyé')
        : cel('soon', enCours ? 'Session en cours' : 'À venir', 'lien envoyé le dernier jour');
      const cT = fait(s) ? cel('ok', 'Transmis au client', d.daterap ? 'le ' + dateFr(d.daterap) : '')
        : !ended && !comp ? cel('soon', enCours ? 'Session en cours' : 'À venir', 'après réception des 3 documents')
        : cel(late ? 'ko' : comp ? 'go' : 'soon', comp ? (late ? 'En retard' : 'À finaliser') : 'Dossier incomplet', comp ? 'avant le ' + dateFr(ech(s)) : [F(s), st.n && ended, r].filter(Boolean).length + ' document(s) sur 3');
      return h('tr', { class: fait(s) ? 'dpdone' : late ? 'dplate' : comp ? 'dpcomp' : '', onclick: () => ficheSession(s.id) },
        h('td', { class: 'dps' }, h('div', { class: 'sess-c' }, logo(d.client), h('div', {}, h('b', {}, d.client || '—'), h('small', {}, d.titre || s.id), h('small', {}, periode(s) + (d.formateur ? ' · ' + d.formateur : ''))))), cF, cE, cR, cT); };
    const sem = {}; for (const s of L) (sem[debSem(fin(s))] = sem[debSem(fin(s))] || []).push(s);
    const lib = a => { const e = ajoutJours(a, 4), w = a === w0 ? ' · cette semaine' : a === ajoutJours(w0, 7) ? ' · semaine prochaine' : a === ajoutJours(w0, -7) ? ' · semaine dernière' : '';
      const dd = new Date(a + 'T12:00:00'), de = new Date(e + 'T12:00:00'); return 'Semaine du ' + dd.getDate() + ' ' + MOIS_L[dd.getMonth()].toLowerCase() + ' au ' + de.getDate() + ' ' + MOIS_L[de.getMonth()].toLowerCase() + w; };
    const sems = Object.keys(sem).sort().reverse();
    ajout(c, sems.length ? sems.map(a => h('div', { class: 'bloc' }, h('div', { class: 'bloc-titre' }, h('h2', {}, lib(a)), h('span', { class: 'nb' }, sem[a].length + ' session' + (sem[a].length > 1 ? 's' : ''))),
      h('div', { class: 'defile' }, h('table', { class: 'docs-tab dpt' }, h('thead', {}, h('tr', {}, ['Session', 'Feuille de présence signée', 'Évaluations à chaud', 'Rapport de l\'intervenant', 'Rapport final au client'].map(t => h('th', {}, t)))),
        h('tbody', {}, sem[a].sort((x, y) => fin(x).localeCompare(fin(y))).map(ligne))))))
      : h('div', { class: 'bloc' }, h('p', { class: 'vide' }, 'Aucune session dans cette rubrique.')));
    ajout(c, h('p', { class: 'chapo' }, 'Vert : reçu · orange : en attente · rouge : en retard · gris : session à venir. Les sessions des 8 dernières semaines et de la semaine prochaine sont affichées. Cliquez sur une ligne pour ouvrir la fiche.'));
  }

  // ---------- Envois de la semaine (comme l'appli) ----------
  const ES_LIB = { j7: 'E-mail J-7 (support, feuille, QR)', j2: 'Aimable rappel J-2', rp: 'Rapport intervenant' };
  function esEtat(s) {
    const x = s.data, d = ecart(s.debut), e = ecart(s.fin || s.debut), J = new Date().getDay() === 4;
    const sent = k => { const v = x.envx && x.envx[k]; if (v && v.le) return { le: v.le.slice(0, 10), auto: v.auto };
      const f = { fp: x.fpenv, qr: x.qrenv, j7: x.j7env, j2: x.j2env, rp: x.rpenv }[k]; return f ? { le: f, auto: false } : null; };
    const iv = (E.rep || []).find(r => r.cat === 'intervenant' && x.formateur && nrm(r.data.nom) === nrm(x.formateur)), mail = iv && /@/.test(iv.data.email || '') ? iv.data.email : '';
    const manque = []; if (!x.formateur) manque.push('intervenant non renseigné'); else if (E.rep && !mail) manque.push('e-mail de « ' + x.formateur + ' » absent du Répertoire');
    const r = {};
    { const j7 = sent('j7'), ancien = !j7 && (sent('fp') || sent('qr')), due = d !== null && d >= 1 && (d <= 7 || (J && d <= 9));
      r.j7 = j7 ? { st: 'envoye', ...j7 } : ancien ? { st: 'ancien', fp: sent('fp'), qr: sent('qr') } : d === null || d <= 0 ? { st: 'retard' } : due ? (manque.length ? { st: 'bloque', why: manque } : { st: 'a_envoyer' }) : { st: 'prevu', quand: 'J-7', why: manque }; }
    { const j7 = sent('j7'), j2 = sent('j2'), due = d !== null && d >= 1 && (d <= 2 || (J && d <= 4));
      r.j2 = j2 ? { st: 'envoye', ...j2 } : !j7 ? (r.j7.st === 'ancien' || r.j7.st === 'retard' ? { st: 'na' } : { st: 'prevu', quand: 'J-2' }) : ecart(j7.le) > -3 ? { st: 'na' } : d === null || d <= 0 ? { st: 'retard' } : due ? (manque.length ? { st: 'bloque', why: manque } : { st: 'a_envoyer' }) : { st: 'prevu', quand: 'J-2' }; }
    { const due = e !== null && ((e <= 0 && e >= -2) || (J && e >= 0 && e <= 2)), se = sent('rp');
      r.rp = se ? { st: 'envoye', ...se } : x.form === 'N/A' ? { st: 'na' } : e !== null && e < -2 ? { st: 'retard' } : due ? (manque.length ? { st: 'bloque', why: manque } : { st: 'a_envoyer' }) : { st: 'prevu', quand: 'dernier jour', why: manque }; }
    const O = (E.ouv || []).filter(o => o.session === s.id), oEv = O.filter(o => /eval/i.test(o.page || '')).length, oRp = O.filter(o => /rapport/i.test(o.page || '')).length, nEv = (E.evals || []).filter(v => v.session === s.id).length;
    if (r.j7.st === 'envoye' || r.j7.st === 'ancien') { if (oEv) r.j7.ouv = oEv; if (nEv) r.j7.recu = nEv + ' évaluation' + (nEv > 1 ? 's' : ''); }
    if (r.rp.st === 'envoye') { if (oRp) r.rp.ouv = oRp; if (rapportsDe(s.id).length) r.rp.recu = 'rapport reçu'; }
    return r;
  }
  function esCell(c) {
    const sm = t => h('small', {}, t);
    if (c.st === 'envoye') return h('td', { class: 'es ok' }, h('b', {}, '✓ Envoyé'), ' ' + dCourt(c.le) + (c.auto ? ' · auto' : ''), c.ouv ? sm('👁 Lien ouvert' + (c.ouv > 1 ? ' (' + c.ouv + ' fois)' : '')) : null, c.recu ? sm('📥 ' + c.recu) : null);
    if (c.st === 'bloque') return h('td', { class: 'es ko' }, h('b', {}, '⛔ Bloqué'), sm(c.why.join(' · ')));
    if (c.st === 'a_envoyer') return h('td', { class: 'es go' }, h('b', {}, '➜ Part au prochain envoi'), sm('7 h 53, du dimanche au jeudi'));
    if (c.st === 'ancien') return h('td', { class: 'es ok' }, h('b', {}, 'Envoi en plusieurs e-mails'), sm((c.fp ? 'Feuille ✓ ' + dCourt(c.fp.le) : 'Feuille : à J-3') + ' · ' + (c.qr ? 'Évaluation ✓ ' + dCourt(c.qr.le) : 'Évaluation : à J-1')), c.recu ? sm('📥 ' + c.recu) : null);
    if (c.st === 'retard') return h('td', { class: 'es late' }, h('b', {}, '⏰ Non envoyé'), sm('échéance dépassée'));
    if (c.st === 'prevu') return h('td', { class: 'es' }, h('b', {}, '○ Prévu ' + c.quand), c.why && c.why.length ? h('small', { class: 'warn' }, '⚠ ' + c.why.join(' · ')) : null);
    return h('td', { class: 'es na' }, c.st === 'na' ? 'Non requis' : '—');
  }
  async function vEnvois(c) {
    if (SC() !== 'mba') return EC().vue(c, 'envois'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    if (!E.rep) { try { E.rep = await api('p_repertoire?select=id,cat,data'); } catch (e) { E.rep = []; } }
    const f = E.esf = E.esf || 'tous';
    const L = filtrerPf(E.sessions.filter(s => s.esp === 'fc' && !exclue(s) && s.data.statut !== 'Clôturée'), E.filtres.pf).filter(s => { const d = ecart(s.debut), e = ecart(s.fin || s.debut); return d !== null && d <= 13 && e >= -2; })
      .sort((a, b) => (a.debut + (a.data.client || '')).localeCompare(b.debut + (b.data.client || ''))).map(s => ({ s, r: esEtat(s) }));
    const tous = L.flatMap(x => ['j7', 'j2', 'rp'].map(k => x.r[k])), n = st => tous.filter(c => c.st === st).length;
    const F = { tous: () => true, semaine: x => ecart(x.s.debut) <= 6, bloque: x => ['j7', 'j2', 'rp'].some(k => x.r[k].st === 'bloque' || x.r[k].st === 'retard' || (x.r[k].why && x.r[k].why.length)) };
    entete(c, 'Envois de la semaine', 'Un seul e-mail à l\'intervenant 7 jours avant (support PowerPoint, feuille de présence, QR de l\'évaluation et du rapport), un aimable rappel 48 h avant, puis le rapport le dernier jour. Copie à la direction et à Ouarda. Les envois partent seuls chaque matin à 7 h 53 (du dimanche au jeudi). Une session à laquelle il manque une information est bloquée, jamais envoyée incomplète.', 'Qualité');
    ajout(c, pucesPf(E.filtres.pf, E.sessions.filter(s => s.esp === 'fc'), v => { E.filtres.pf = v; aller('envois', !E.pile.length); }));
    ajout(c, h('div', { class: 'kpis' }, kpi(n('envoye'), 'envoyés', null, 'ok'), kpi(tous.filter(x => x.ouv).length, 'liens ouverts', null), kpi(tous.filter(x => x.recu).length, 'retours reçus', null, 'ok'),
      kpi(n('a_envoyer'), 'au prochain envoi', null), kpi(n('bloque'), 'bloqués', null, n('bloque') ? 'urgent' : 'ok'), kpi(n('retard'), 'non envoyés à temps', null, n('retard') ? 'urgent' : 'ok')));
    ajout(c, h('div', { class: 'onglets' }, [['tous', 'Deux semaines'], ['semaine', '7 prochains jours'], ['bloque', 'À compléter (' + L.filter(F.bloque).length + ')']].map(([v, l]) =>
      h('button', { class: 'chip' + (f === v ? ' actif' : ''), onclick: () => { E.esf = v; aller('envois', !E.pile.length); } }, l))));
    const rows = L.filter(F[f] || F.tous), lignes = []; let jour = '';
    for (const x of rows) { const s = x.s, d = s.data;
      if (s.debut !== jour) { jour = s.debut; const dd = new Date(jour + 'T12:00:00'); lignes.push(h('tr', { class: 'jour' }, h('td', { colspan: '4' }, JOURS_L[dd.getDay()] + ' ' + dd.getDate() + ' ' + MOIS_L[dd.getMonth()]))); }
      lignes.push(h('tr', { onclick: () => ficheSession(s.id) }, h('td', {}, h('div', { class: 'sess-c' }, logo(d.client), h('div', {}, h('b', {}, d.client || '—'), h('small', {}, d.titre || s.id), h('small', {}, (d.formateur || 'intervenant à préciser') + ' · ' + periode(s) + (d.nbapp ? ' · ' + d.nbapp + ' apprenants' : ''))))),
        esCell(x.r.j7), esCell(x.r.j2), esCell(x.r.rp))); }
    ajout(c, h('div', { class: 'bloc' }, rows.length ? h('div', { class: 'defile' }, h('table', { class: 'docs-tab estab' }, h('thead', {}, h('tr', {}, h('th', {}, 'Session'), h('th', {}, ES_LIB.j7), h('th', {}, ES_LIB.j2), h('th', {}, ES_LIB.rp))), h('tbody', {}, lignes)))
      : h('p', { class: 'vide' }, 'Aucune session dans cette période.')));
  }

  // ---------- Attestations : un numéro de série par attestation (v25) ----------
  // Les numéros sont attribués par l'application de la direction seulement (compteur unique) : ici on demande, on voit, on suit.
  const AT_ET = [['prep', 'Préparées', 'Prép.'], ['envimp', 'Envoyées à l\'impression', 'Envoi impr.'], ['imp', 'Imprimées', 'Impr.'], ['fedex', 'Envoyées via FedEx', 'FedEx'], ['envcli', 'Envoyées au client', 'Client'], ['recu', 'Reçues par le client', 'Reçues']];
  const AT_ST = { non: ['Non traitées', 'gris'], prep: ['En préparation', 'orange'], envimp: ['À l\'impression', 'violet'], imp: ['Imprimées', 'bleu'], env: ['Envoyées', 'nuit'], recu: ['Réception confirmée', 'vert'] };
  const refTxt = (an, n) => n == null ? '' : (an ? an + '|' : 'n° ') + String(n).padStart(3, '0');
  const refLit = v => { const m = String(v || '').trim().match(/^(?:(20\d\d)\s*[|/-]\s*)?(\d{1,6})$/); return m ? { an: m[1] || '', n: +m[2] } : null; };
  const plageTxt = (an, a, b) => a == null ? '' : a === b ? refTxt(an, a) : refTxt(an, a) + ' à ' + refTxt(an, b);
  function lignesAttest() {
    const out = [], vus = new Set(), aj = auj();
    for (const a of E.attest || []) { const d = a.data || {}, s = sessionDe(d.sid || a.sid) || (d.liees || []).map(sessionDe).find(Boolean), et = d.et || {};
      const tousAp = (d.ap || []).filter(Boolean), ap = tousAp.filter(x => !x.ann), v = k => ap.length ? ap.every(x => x.et && x.et[k]) : !!(et[k] && et[k].v);
      const vc = v('envcli') || !!(s && s.data.attest === 'Oui');
      const st = v('recu') ? 'recu' : vc || v('fedex') ? 'env' : v('imp') ? 'imp' : v('envimp') ? 'envimp' : v('prep') ? 'prep' : 'non';
      const nums = ap.map(x => refLit(x.ref)).filter(Boolean).sort((x, y) => x.n - y.n), f1 = s && (d.liees || []).length <= 1 ? refLit(s.data.attdeb) || refLit(s.data.attfin) : null, f2 = f1 && (refLit(s.data.attfin) || f1);
      const an = nums.length ? nums[0].an : f1 ? f1.an : d.an || '', rmin = nums.length ? nums[0].n : f1 ? f1.n : d.deb, rmax = nums.length ? nums[nums.length - 1].n : f1 ? f2.n : d.fin_n;
      const suivis = nums.length && rmax - rmin + 1 !== nums.length;
      (d.liees || [a.id]).forEach(x => vus.add(x)); vus.add(a.id);
      out.push({ id: a.id, s, d, client: s ? s.data.client : (d.pdf && d.pdf.client) || '', titre: s ? s.data.titre : (d.pdf && d.pdf.titre) || a.id, debut: s ? s.debut : '', fin: s ? s.fin || s.debut : '',
        nb: ap.length || d.nb || (s && +s.data.nbapp) || 0, refs: suivis ? nums.map(x => refTxt(x.an, x.n)).join(', ') : plageTxt(an, rmin, rmax), an, rmin, rmax, numerotes: nums.length > 0,
        et: Object.fromEntries(AT_ET.map(([k]) => [k, k === 'envcli' ? vc : v(k)])), st, an_: d.anom ? [d.anom] : [], ap, tousAp, hist: d.src === 'pdf', liees: d.liees || [] }); }
    for (const s of E.sessions.filter(x => x.esp === 'fc' && !exclue(x) && !vus.has(x.id))) { const a = refLit(s.data.attdeb) || refLit(s.data.attfin), b = a && (refLit(s.data.attfin) || a);
      out.push({ id: s.id, s, d: {}, client: s.data.client, titre: s.data.titre, debut: s.debut, fin: s.fin || s.debut, nb: +s.data.nbapp || 0, refs: a ? plageTxt(a.an, a.n, b.n) : '', an: a ? a.an : '', rmin: a ? a.n : null, rmax: b ? b.n : null, numerotes: false,
        et: Object.fromEntries(AT_ET.map(([k]) => [k, k === 'envcli' && s.data.attest === 'Oui'])), st: s.data.attest === 'Oui' ? 'env' : 'non', an_: [], ap: [], tousAp: [], fut: (s.fin || s.debut) >= aj, liees: [] }); }
    return out;
  }
  // Lot déjà numéroté (reprise du tableau PDF ou plage saisie dans la fiche) : un numéro par ligne, avec le nom s'il est connu
  function lotNumeros(r) {
    if (r.numerotes || r.rmin == null || r.rmax == null || r.rmax < r.rmin || r.rmax - r.rmin >= 400) return [];
    const N = r.d.noms || {}; return Array.from({ length: r.rmax - r.rmin + 1 }, (_, i) => { const n = r.rmin + i, x = N[n] || {}; return { n, ref: refTxt(r.an, n), nom: x.nom || '', pre: x.pre || '' }; });
  }
  const dernierNumero = L => { const an = auj().slice(0, 4), dt = (E.sync && E.sync.details) || {}, anD = String(dt.genere || '').slice(0, 4) || '2026'; let m = anD === an ? +dt.compteur || 0 : 0; for (const r of L) { const ar = (/20\d\d/.exec(r.refs || '') || [])[0] || r.d.an || '2026'; if (ar === an) { if (r.rmax > m) m = r.rmax; if (r.d.fin_n > m) m = r.d.fin_n; } for (const a of r.tousAp) { const x = refLit(a.ref); if (x && (x.an || '2026') === an && x.n > m) m = x.n; } } return m; };
  const attEnAttente = sid => { const vus = new Set(), out = []; // du plus récent au plus ancien : pour une même case, seule la dernière saisie compte
    for (const x of E.retours) { if (x.type !== 'champ' || x.cible !== sid || x.traite) continue; const a = lireJ(x.texte).at; if (!a) continue;
      if (['mod', 'gen', 'ap', 'num', 'nom', 'corr', 'ann'].includes(a.op)) { if (!reflete(x)) out.push(a); continue; } // v85
      if (['et', 'champ'].includes(a.op)) { const k = a.op + ':' + (a.k || a.f); if (vus.has(k)) continue; vus.add(k); if (reflete(x) || dejaDansFiche(sid, a)) continue; }
      out.push(a); }
    return out; };
  const dejaDansFiche = (sid, x) => { // v28 : étape, FedEx ou observation que la base a déjà reportée dans la fiche : plus rien à attendre
    if (!['et', 'champ'].includes(x.op)) return false; const r = rangAttest(sid); return !!r && (x.op === 'et' ? !!r.et[x.k] === !!x.v : (r.d[x.f] || '') === (x.v || '')); };
  const attRefus = sid => E.retours.filter(x => x.type === 'champ' && x.cible === sid && x.traite && Date.now() - Date.parse(x.traite) < 2 * 864e5 && lireJ(x.texte).at && /refusé|non attribués/.test(x.resultat || ''));
  const attArchive = r => !r.s && (E.attest || []).some(a => a.id === r.id); // lot antérieur aux sessions suivies ici
  const attModifiable = r => r.s ? r.s.esp === 'fc' && dansPerim(r.s) && r.s.data.attest !== 'N/A' : attArchive(r) && !!E.arch && SC() !== 'mba';
  const cibleAt = r => r.s ? r.s.id : r.d.sid || r.id;
  const attRaison = r => SC() === 'mba' ? 'Attestation de la Formation continue : consultation depuis le volet MBA Corporate.' : !r.s ? 'Lot archivé : il s\'ouvre à la modification avec la mise à jour en cours.' : r.s.data.attest === 'N/A' ? 'Cette session est notée « sans attestation » : dans sa fiche, annulez « Non applicable » sur « Attestations envoyées ».' : 'Cette session relève de l\'autre volet.';
  const rangAttest = sid => { const L = lignesAttest(); return L.find(r => r.id === sid || (r.s && r.s.id === sid)) || L.find(r => r.liees.includes(sid)); };
  const LIB_AT = { mod: () => 'modèle ou mentions', gen: () => 'attestations générées', ap: x => (x.l || []).length + ' apprenant(s)' + (x.num ? ', numéros à attribuer' : ''), num: () => 'numéros à attribuer', nom: x => 'nom du n° ' + x.n, corr: () => 'nom corrigé', ann: () => 'apprenant retiré', et: x => (AT_ET.find(e => e[0] === x.k) || [])[1] + (x.v ? ' : oui' : ' : non'), champ: x => x.f === 'fedex' ? 'n° FedEx' : 'observations' };
  const noteAttente = sid => { const A = attEnAttente(sid); return A.length ? h('p', { class: 'att' }, '⟳ Enregistrement en cours : ' + A.map(x => (LIB_AT[x.op] || (() => 'modification'))(x)).join(' · ') + '. Le résultat s\'affiche dans la minute si l\'application de la direction est ouverte, sinon dès son ouverture.') : null; };
  function tableNumeros(r, modif) { // modif(type, élément) : boutons d'action, facultatifs
    const L = lotNumeros(r);
    if (r.tousAp.length) return h('table', { class: 'tab-pres at-num' }, h('thead', {}, h('tr', {}, ['N° de série', 'Nom', 'Prénom', ''].map(x => h('th', {}, x)))), h('tbody', {}, r.tousAp.map(a => h('tr', { class: a.ann ? 'at-ann' : '' },
      h('td', { class: 'at-no' }, a.ref || h('small', {}, 'à attribuer')), h('td', {}, String(a.nom || '').toUpperCase()), h('td', {}, a.pre || ''), h('td', {}, a.ann ? h('small', {}, 'annulée · numéro conservé') : modif ? modif('ap', a) : null)))));
    if (L.length) return h('table', { class: 'tab-pres at-num' }, h('thead', {}, h('tr', {}, ['N° de série', 'Nom', 'Prénom', ''].map(x => h('th', {}, x)))), h('tbody', {}, L.map(x => h('tr', {},
      h('td', { class: 'at-no' }, x.ref), h('td', {}, x.nom || h('small', {}, 'nom non renseigné')), h('td', {}, x.pre), h('td', {}, modif ? modif('lot', x) : null)))));
    return h('p', { class: 'vide' }, r.refs ? 'Numéros ' + r.refs + ' : plage à confirmer.' : 'Aucun numéro attribué pour le moment.');
  }
  function lireListe(txt) { // un apprenant par ligne : « NOM Prénom », « Nom ; Prénom » ou deux colonnes copiées d'Excel
    const out = [], cap = w => w.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    for (const l0 of txt.split(/\r?\n/)) { const l = l0.replace(/\u00a0/g, ' ').replace(/^\s*(?:n°\s*)?\d{1,3}\s*[.)\-–:]?\s+/i, '').trim(); if (!l || !/\p{L}/u.test(l) || /^(nom|noms|pr[ée]nom|liste|n°)\b/i.test(l) && /pr[ée]nom|liste|apprenant/i.test(l)) continue;
      let P = l.split(/\t|;|,|\s{3,}/).map(x => x.trim()).filter(Boolean);
      if (P.length < 2) { const w = l.split(/\s+/), up = x => x.length > 1 && x === x.toUpperCase() && /\p{Lu}/u.test(x), N = w.filter(up), Q = w.filter(x => !up(x)); P = N.length && Q.length ? [N.join(' '), Q.join(' ')] : [w[0], w.slice(1).join(' ')]; }
      out.push({ nom: P[0].toUpperCase().slice(0, 60), pre: cap(P[1] || '').slice(0, 60) }); }
    return out;
  }
  const canonAp = (n, p) => (nrm(n) + ' ' + nrm(p)).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').sort().join(' ');
  const estOuarda = () => !!E.profil && E.profil.cle === 'ouarda', peutPrep = () => !!E.profil && ['ouarda', 'sabrina', 'loudmila', 'rahim'].includes(E.profil.cle); // qui coche « Préparées » (direction, 30/12)
  function prepAilleurs(r, on) { if (on) return toast('La case « Préparées » n\'est pas ouverte à votre compte.'); toast('La case « Préparées » n\'est pas ouverte à votre compte.'); genAttest(r.id); }
  async function envoyerAttest(sid, o, dit) { if (o.op === 'et' && o.k === 'prep' && !peutPrep()) { prepAilleurs({ id: sid }, !o.v); return false; } try { await envoyerRetour('champ', sid, JSON.stringify({ at: o })); toast(dit || 'C\'est noté.'); lateral(); return true; } catch (e) { toast('Échec : ' + e.message); return false; } }
  // v88 : le prochain numéro vient du registre commun ; la base le donne aussitôt, à la suite, et jamais deux fois
  async function suiteNumeros(r, n) { await registreAtt().charger(); const an = String(r.fin || r.debut).slice(0, 4), d = registreAtt().dernier(an) + 1; return refTxt(an, d) + (n > 1 ? ' à ' + refTxt(an, d + n - 1) : ''); }
  function boutonNumeros(r, n, apres) {
    const cible = cibleAt(r), txt = h('b', {}, '…'), LIB = 'Attribuer ' + (n > 1 ? 'les ' + n + ' numéros' : 'le numéro'); let ok = false; suiteNumeros(r, n).then(t => { txt.textContent = t; }).catch(() => { txt.textContent = 'à la suite du dernier'; });
    return h('div', { class: 'at-suite' }, h('span', {}, n > 1 ? 'Prochains numéros : ' : 'Prochain numéro : ', txt), h('button', { class: 'btn btn-plein', onclick: async e => { const b = e.currentTarget; if (!ok) { ok = true; b.textContent = 'Confirmer : numéros définitifs'; return; } b.disabled = true; if (await envoyerAttest(cible, { op: 'num' }, 'Numéros attribués.')) apres(); else { b.disabled = false; ok = false; b.textContent = LIB; } } }, LIB)); }
  function ficheAttest(sid) {
    const r = rangAttest(sid); if (!r) return; const cible = cibleAt(r), arch = !r.s, c = vider($('p-corps')), peut = attModifiable(r), L = lotNumeros(r), rouvrir = () => ficheAttest(sid);
    const commence = r.debut && r.debut <= auj(), sans = r.ap.filter(a => !a.ref), attente = cible ? attEnAttente(cible) : [], numAtt = attente.some(x => x.num || x.op === 'num');
    ajout(c, h('div', { class: 'tete-fiche' }, logo(r.client), h('div', {}, h('small', {}, r.client || ''), h('h2', {}, 'Attestations · ' + (r.titre || r.id)))),
      h('div', { class: 'puces' }, h('span', { class: 'etat ' + AT_ST[r.st][1] }, AT_ST[r.st][0]), r.debut ? h('span', { class: 'etat gris' }, periode({ debut: r.debut, fin: r.fin })) : null, arch ? h('span', { class: 'etat gris' }, 'Archive') : [h('button', { class: 'btn btn-petit btn-plein', onclick: () => genAttest(sid) }, '🎓 Modèle et génération'), h('button', { class: 'btn btn-petit', onclick: () => ficheSession(cible) }, '📋 Fiche de la session')]));
    if (!peut) ajout(c, h('div', { class: 'alerte bleu' }, h('span', { class: 'pic' }, '👁'), h('div', { class: 'txt' }, h('b', {}, 'Consultation'), h('small', {}, attRaison(r)))));
    ajout(c, cible ? noteAttente(cible) : null, cible ? attRefus(cible).slice(0, 3).map(x => h('p', { class: 'msg' }, '⚠ ' + x.resultat)) : null);
    // 1) Numéros
    const edNom = (tr, x, envoi) => { const n = h('input', { type: 'text', maxlength: '60', value: x.nom || '', placeholder: 'NOM', 'aria-label': 'Nom' }), p = h('input', { type: 'text', maxlength: '60', value: x.pre || '', placeholder: 'Prénom', 'aria-label': 'Prénom' });
      const t = h('tr', { class: 'at-ed' }, h('td', { colspan: '4' }, h('div', { class: 'outils' }, n, p, h('button', { class: 'btn btn-plein btn-petit', onclick: async e => { if (!n.value.trim() && envoi !== 'nom') return toast('Indiquez le nom.'); e.target.disabled = true;
        if (await envoyerAttest(cible, envoi === 'nom' ? { op: 'nom', n: x.n, nom: n.value.trim(), pre: p.value.trim() } : { op: 'corr', k: x.k, nom: n.value.trim(), pre: p.value.trim() }, 'C\'est noté. Le numéro ne change pas.')) rouvrir(); else e.target.disabled = false; } }, 'Enregistrer'), h('button', { class: 'btn btn-petit', onclick: () => t.remove() }, 'Annuler')))); tr.after(t); n.focus(); };
    const modif = !peut ? null : (ty, x) => ty === 'lot' ? h('button', { class: 'btn btn-petit', onclick: e => edNom(e.target.closest('tr'), x, 'nom') }, x.nom ? '✏️ Corriger' : '＋ Nom')
      : [h('button', { class: 'btn btn-petit', onclick: e => edNom(e.target.closest('tr'), x, 'corr') }, '✏️ Corriger'), ' ', h('button', { class: 'btn btn-petit', onclick: async e => { const b = e.target; if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = x.ref ? 'Confirmer : annuler le n° ' + x.ref + ' (jamais réutilisé)' : 'Confirmer le retrait'; return; } b.disabled = true; if (await envoyerAttest(cible, { op: 'ann', k: x.k })) rouvrir(); } }, x.ref ? 'Annuler' : 'Retirer')];
    ajout(c, h('h3', { style: { marginTop: '16px' } }, '🔢 Numéros de série', h('span', { class: 'nb' }, String(r.tousAp.length || L.length))), r.refs ? h('p', { class: 'chapo' }, (L.length ? L.length + ' numéro(s) déjà attribué(s) : ' : 'Attribués : ') + r.refs + (L.length && r.nb && r.nb !== L.length ? ' · ' + r.nb + ' attestation(s) indiquée(s), écart à vérifier' : '')) : null, h('div', { class: 'defile' }, tableNumeros(r, modif)));
    // 2) Apprenants et attribution
    if (peut && !arch && !L.length) { // un lot archivé garde ses numéros : pas de nouvelle attribution
      if (sans.length && commence && !numAtt) ajout(c, boutonNumeros(r, sans.length, rouvrir));
      const ta = h('textarea', { rows: '6', placeholder: 'BENALI Amina\nKHIATI Djilali\n…', 'aria-label': 'Liste des apprenants' }), zone = h('div', {});
      const voir = () => { const deja = new Set(r.tousAp.map(a => canonAp(a.nom, a.pre))), vu = new Set(), P = lireListe(ta.value).map(x => { const k = canonAp(x.nom, x.pre), dup = deja.has(k) ? 'déjà dans la liste' : vu.has(k) ? 'en double' : ''; vu.add(k); return { ...x, dup }; }); vider(zone);
        if (!P.length) return ajout(zone, h('p', { class: 'msg' }, 'Aucun nom reconnu. Écrivez un apprenant par ligne.')); if (P.length > 120) return ajout(zone, h('p', { class: 'msg' }, '120 apprenants au maximum à la fois.'));
        const I = P.map(x => ({ x, n: h('input', { type: 'text', value: x.nom, maxlength: '60', 'aria-label': 'Nom' }), p: h('input', { type: 'text', value: x.pre, maxlength: '60', 'aria-label': 'Prénom' }), g: h('input', { type: 'checkbox', checked: !x.dup, 'aria-label': 'Garder' }) }));
        const lire = () => I.filter(i => i.g.checked && i.n.value.trim()).map(i => [i.n.value.trim(), i.p.value.trim()]); let sur = false; const LIB = 'Enregistrer et attribuer les numéros', pn = h('b', {}, '…'), prevoir = () => { const n = lire().length + sans.length; if (commence && n) suiteNumeros(r, n).then(t => { pn.textContent = t; }).catch(() => {}); };
        const go = num => async e => { const l = lire(), b = e.target; if (!l.length) return toast('Aucun apprenant coché.'); if (num) { const cle = JSON.stringify(l); if (sur !== cle) { sur = cle; b.textContent = 'Confirmer : numéros définitifs'; return; } }
          b.disabled = true; if (await envoyerAttest(cible, { op: 'ap', l, num }, num ? 'Numéros attribués.' : 'Liste enregistrée.')) rouvrir(); else b.disabled = false; };
        const btAp = h('button', { class: 'btn btn-plein', onclick: go(true) }, LIB); I.forEach(i => [i.g, i.n].forEach(x => x.addEventListener('change', () => { sur = false; btAp.textContent = LIB; prevoir(); }))); prevoir();
        ajout(zone, h('p', { class: 'chapo' }, 'Vérifiez l\'orthographe : c\'est elle qui figurera sur l\'attestation.'), h('div', { class: 'defile' }, h('table', { class: 'tab-pres at-num' }, h('thead', {}, h('tr', {}, ['', 'Nom', 'Prénom', 'Contrôle'].map(x => h('th', {}, x)))), h('tbody', {}, I.map(i => h('tr', {}, h('td', {}, i.g), h('td', {}, i.n), h('td', {}, i.p), h('td', {}, i.x.dup ? h('span', { class: 'etat rouge' }, i.x.dup) : h('span', { class: 'etat vert' }, 'nouveau'))))))),
          commence ? h('p', { class: 'at-suite' }, h('span', {}, 'Prochains numéros : ', pn)) : null,
          h('div', { class: 'puces' }, commence ? btAp : null, h('button', { class: 'btn' + (commence ? '' : ' btn-plein'), onclick: go(false) }, 'Enregistrer la liste seulement')),
          commence ? null : h('p', { class: 'chapo' }, 'Les numéros s\'attribuent à partir du premier jour de la formation.')); };
      ajout(c, h('h3', { style: { marginTop: '16px' } }, '👥 Ajouter des apprenants'), h('label', {}, 'Collez la liste, un apprenant par ligne (NOM Prénom), ou deux colonnes copiées d\'Excel', ta), h('button', { class: 'btn', onclick: voir }, 'Vérifier la liste'), zone);
    }
    // 3) Étapes, FedEx, observations
    if (peut) {
      ajout(c, h('h3', { style: { marginTop: '16px' } }, '✅ Étapes'), h('div', { class: 'puces' }, AT_ET.map(([k, l]) => { const att = attente.find(x => x.op === 'et' && x.k === k), on = att ? !!att.v : r.et[k]; let ok = false;
        return h('button', { class: 'chip' + (on ? ' actif' : ''), onclick: async e => { if (k === 'prep' && !peutPrep()) return prepAilleurs(r, on); if (on && !ok) { ok = true; e.currentTarget.textContent = 'Décocher « ' + l + ' » ?'; return; } e.currentTarget.disabled = true; await envoyerAttest(cible, { op: 'et', k, v: !on }, l + (on ? ' : décoché.' : ' : noté.')); rouvrir(); } }, (on ? '✓ ' : '○ ') + l + (att ? ' ⟳' : '')); })));
      for (const [f, l, m] of [['fedex', 'N° de suivi FedEx', 40], ['obs', 'Observations', 400]]) { const att = attente.find(x => x.op === 'champ' && x.f === f), i = h('input', { type: 'text', maxlength: String(m), value: att ? att.v : r.d[f] || '' });
        ajout(c, h('label', {}, l, i), h('button', { class: 'btn btn-petit', onclick: async e => { const v = i.value.trim(); if (v === (r.d[f] || '')) return toast('Aucun changement.'); e.target.disabled = true; if (await envoyerAttest(cible, { op: 'champ', f, v, a: r.d[f] || '' })) rouvrir(); else e.target.disabled = false; } }, 'Enregistrer')); }
    }
    ouvrirPanneau();
  }
  function blocAttestations(s) { // dans la fiche de la session
    if (s.esp !== 'fc') return null; const r = rangAttest(s.id); if (!r) return null; const n = r.tousAp.length || lotNumeros(r).length;
    return [h('div', { class: 'bloc-titre', style: { marginTop: '16px' } }, h('h3', {}, '🎓 Attestations', h('span', { class: 'nb' }, String(n))), h('button', { class: 'btn btn-petit btn-plein', onclick: () => genAttest(s.id) }, 'Modèle et génération'), h('button', { class: 'btn btn-petit', onclick: () => ficheAttest(s.id) }, n ? 'Voir chaque numéro' : attModifiable(r) ? 'Apprenants et numéros' : 'Voir')),
      h('p', { class: 'chapo' }, r.refs ? 'Numéros de série : ' + r.refs + '.' : 'Aucun numéro de série attribué pour le moment.'), noteAttente(s.id)];
  }
  // v87 : registre des attestations, repris du fichier Drive ; toute l'équipe le remplit, la base refuse un numéro déjà pris
  let RGM = null;
  function registreAtt() { if (RGM) return RGM; const rpc = (f, x) => api('rpc/' + f, { method: 'POST', body: JSON.stringify(x) });
    RGM = window.EVIDENCIA_REGISTRE({ direct: false, lire: async () => { const x = await rpc('p_registre_lire', {}); E.rgDer = x.dernier; return x; }, ecrire: p => rpc('p_registre_ecrire', { p }), confirmer: async t => confirm(t), toast, prep: peutPrep,
      sessions: () => { const j = new Date().toLocaleDateString('fr-CA', { timeZone: 'Africa/Algiers' }); return E.sessions.filter(s => s.esp === 'fc' && dansPerim(s) && s.debut && s.debut <= j && (s.fin || s.debut) >= '2026-11-01' && !s.data.attdeb && !s.data.attfin && s.data.attest !== 'N/A' && !['Annulée', 'Reportée'].includes(s.data.statut) && !(rangAttest(s.id) || {}).refs).sort((a, b) => String(b.debut).localeCompare(String(a.debut))).map(s => ({ id: s.id, client: s.data.client, titre: s.data.titre, debut: s.debut, fin: s.fin, nb: s.data.nbapp })); },
      nomSes: id => { const s = (E.brut || E.sessions).find(x => x.id === id); return s ? [s.data.client, s.data.titre].filter(Boolean).join(' · ') : id; },
      apres: async (r, p) => { if (!r.ses && !p.lier && !(p.c && ('prep' in p.c || 'env' in p.c))) return; const b = await api('p_sessions?select=id,esp,pf,debut,fin,data&order=debut.asc'); E.brut = b; E.tout = b.filter(dansEcole); E.sessions = E.tout; E.attest = await api('p_attestations?select=id,sid,data'); } });
    setInterval(() => { if (RGM.el.isConnected && !document.hidden) RGM.charger(); }, 30000); return RGM; }
  function poserRegistre(z) { const M = registreAtt(); M.theme(document.documentElement.classList.contains('sombre') ? 'dark' : 'light'); M.attacher(z); M.charger(); }
  function vAttestations(c) {
    if (SC() !== 'mba') return EC().vue(c, 'attestations'); // v57 : même écran que l'application ; la suite ne sert plus qu'au volet MBA
    if (!E.rgDer && E.atv !== 'reg') registreAtt().charger().then(x => { if (x && E.vue === 'attestations' && E.atv !== 'reg') aller('attestations', !E.pile.length); });
    const ong = () => h('div', { class: 'rg-ong', role: 'tablist' }, [['', 'Attestations des sessions'], ['reg', 'Registre des attestations']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String((E.atv || '') === k), onclick: () => { E.atv = k; aller('attestations', !E.pile.length); } }, t)));
    if (E.atv === 'reg') { entete(c, 'Attestations', 'Toutes les attestations et tous les certificats, numéro par numéro, comme dans le fichier Drive. Chacun le remplit ici.', 'Qualité'); const z = h('div', {}); ajout(c, ong(), z); return poserRegistre(z); }
    const o = E.at = E.at || { q: '', cli: '', st: '', avenir: false, open: new Set(), lim: 60 };
    const brut = lignesAttest(), tous = filtrerPf(brut.map(r => Object.assign(r, { pf: r.s ? r.s.pf : null, esp: 'fc' })), E.filtres.pf === 'moi' && !monPf() ? 'tous' : E.filtres.pf);
    const K = [['tot', 'Total des attestations', r => !r.fut, r => r.nb], ['aenv', 'Formations terminées, attestations à envoyer', r => !r.fut && r.fin && r.fin < auj() && !['env', 'recu'].includes(r.st), () => 1],
      ['prep', 'Préparées', r => r.et.prep, r => r.nb], ['imp', 'Imprimées', r => r.et.imp, r => r.nb], ['envcli', 'Envoyées au client', r => r.et.envcli || r.et.fedex, r => r.nb], ['recu', 'Reçues par les clients', r => r.et.recu, r => r.nb]];
    entete(c, 'Attestations', 'Un numéro de série par attestation, de la liste des apprenants à la réception par le client. Cliquez directement sur un rond pour cocher une étape, sur ▸ pour voir chaque numéro, sur « Gérer » pour les apprenants, les numéros, le suivi FedEx et les observations.', 'Qualité');
    const der = Math.max(dernierNumero(brut), E.rgDer || 0), an = auj().slice(0, 4); ajout(c, ong());
    if (SC() === 'mba') ajout(c, h('div', { class: 'alerte bleu' }, h('span', { class: 'pic' }, '👁'), h('div', { class: 'txt' }, h('b', {}, 'Consultation'), h('small', {}, 'Ces attestations sont celles de la Formation continue.' + (deux() ? ' Passez au volet Formation continue pour les cocher.' : '')))));
    const refaire = k => { const y = window.scrollY, z = c.querySelector('.at-zone'), x = z ? z.scrollLeft : 0; aller('attestations', !E.pile.length); window.scrollTo(0, y); const z2 = document.querySelector('.at-zone'); if (z2) z2.scrollLeft = x; const b = [...document.querySelectorAll('.at-b')].find(q => q.dataset.k === k); if (b) b.focus({ preventScroll: true }); };
    const caseAt = (r, k, l) => { const on = r.et[k], qui = r.titre || r.id;
      if (!attModifiable(r)) return h('span', { class: 'ic ' + (on ? 'ok' : 'wait'), title: attRaison(r), onclick: () => toast(attRaison(r)) }, on ? '✓' : '○');
      return h('button', { type: 'button', class: 'ic at-b ' + (on ? 'ok' : 'wait'), 'data-k': r.id + ':' + k, 'aria-pressed': String(!!on), 'aria-label': l + ' : ' + qui, title: on ? l + ' : cliquez deux fois pour décocher' : 'Cocher « ' + l + ' »', onclick: async e => { const b = e.currentTarget; e.stopPropagation(); if (k === 'prep' && !peutPrep()) return prepAilleurs(r, on);
        if (on && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = '✕'; b.classList.add('at-sur'); toast('Cliquez encore une fois pour décocher « ' + l + ' ».'); setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.ok; b.textContent = '✓'; b.classList.remove('at-sur'); } }, 5000); return; }
        b.disabled = true; b.textContent = '…';
        if (await envoyerAttest(cibleAt(r), { op: 'et', k, v: !on }, l + (on ? ' : décoché.' : ' : noté.'))) { if (E.vue === 'attestations') refaire(r.id + ':' + k); } else { b.disabled = false; b.textContent = on ? '✓' : '○'; } } }, on ? '✓' : '○'); };
    ajout(c, h('div', { class: 'at-cpt' }, h('div', {}, h('span', {}, 'Dernier numéro attribué'), h('b', {}, der ? refTxt(an, der) : '—')), h('div', {}, h('span', {}, 'Prochain numéro'), h('b', {}, refTxt(an, der + 1))), h('p', {}, 'Une seule série par année pour les attestations et les certificats : elle repart à 1 en janvier. Aucun numéro n\'est réutilisé, même après une annulation.')));
    ajout(c, pucesPf(E.filtres.pf, E.sessions.filter(s => s.esp === 'fc'), v => { E.filtres.pf = v; aller('attestations', !E.pile.length); }));
    ajout(c, h('div', { class: 'kpis' }, K.map(([k, l, f, v]) => kpi(tous.filter(f).reduce((n, r) => n + Math.max(0, v(r) || 0), 0), l, null, k === 'aenv' ? 'urgent' : null))));
    const q = h('input', { type: 'search', placeholder: 'Rechercher : partenaire, formation, numéro, apprenant…', value: o.q });
    const cli = h('select', {}, h('option', { value: '' }, 'Tous les partenaires'), [...new Set(tous.map(r => r.client).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')).map(x => h('option', { value: x, selected: o.cli === x }, x)));
    const st = h('select', {}, h('option', { value: '' }, 'Tous les états'), Object.entries(AT_ST).map(([k, [l]]) => h('option', { value: k, selected: o.st === k }, l)), h('option', { value: 'anom', selected: o.st === 'anom' }, '⚠ Anomalies'));
    const av = h('input', { type: 'checkbox', checked: o.avenir });
    const zone = h('div', { class: 'defile at-zone' });
    const maj = () => { o.q = q.value; o.cli = cli.value; o.st = st.value; o.avenir = av.checked; const t = nrm(o.q), n = (refLit(o.q) || {}).n;
      const L = tous.filter(r => (o.avenir || !r.fut) && (!o.cli || r.client === o.cli) && (o.st === 'anom' ? r.an_.length : !o.st || r.st === o.st)
        && (!t || nrm([r.titre, r.client, r.refs, r.id, ...r.tousAp.map(a => (a.nom || '') + ' ' + (a.pre || '') + ' ' + (a.ref || '')), ...Object.values(r.d.noms || {}).map(a => a.nom + ' ' + a.pre)].join(' ')).includes(t) || (n && r.rmin != null && n >= r.rmin && n <= r.rmax)))
        .sort((a, b) => String(b.fin || b.debut || '0').localeCompare(String(a.fin || a.debut || '0')) || (b.rmax || 0) - (a.rmax || 0));
      const lignes = [];
      for (const r of L.slice(0, o.lim)) { const ouvert = o.open.has(r.id), [lib, coul] = AT_ST[r.st], bascule = () => { ouvert ? o.open.delete(r.id) : o.open.add(r.id); maj(); };
        lignes.push(h('tr', { class: 'at-r' + (r.an_.length ? ' rouge' : '') }, h('td', {}, h('button', { class: 'btn btn-petit', 'aria-label': ouvert ? 'Replier' : 'Voir chaque numéro', onclick: bascule }, ouvert ? '▾' : '▸')),
          h('td', { onclick: () => r.s && ficheSession(r.s.id) }, h('div', { class: 'sess-c' }, logo(r.client), h('div', {}, h('b', {}, r.titre || r.id), h('small', {}, [r.client, r.debut ? periode({ debut: r.debut, fin: r.fin }) : null].filter(Boolean).join(' · ')), r.hist ? h('small', {}, 'Historique PDF') : null, r.an_.length ? h('small', { class: 'rouge-t' }, '⚠ ' + r.an_.join(' · ')) : null))),
          h('td', { class: 'at-no' }, r.refs || '—', h('div', {}, attModifiable(r) ? h('button', { class: 'btn btn-petit btn-plein', onclick: () => ficheAttest(cibleAt(r)) }, 'Gérer') : r.refs ? h('button', { class: 'btn btn-petit', onclick: bascule }, ouvert ? 'Masquer' : 'Voir') : null), attEnAttente(cibleAt(r)).length ? h('small', { class: 'att' }, '⟳ en cours') : null),
          h('td', {}, String(r.nb || '—')), AT_ET.map(([k, l]) => h('td', { class: 'at-c' }, caseAt(r, k, l))),
          h('td', {}, h('span', { class: 'etat ' + coul }, lib))));
        if (ouvert) lignes.push(h('tr', { class: 'at-ap' }, h('td', { colspan: String(AT_ET.length + 5) }, tableNumeros(r)))); }
      vider(zone).append(L.length ? h('table', { class: 'docs-tab at-tab' }, h('thead', {}, h('tr', {}, h('th', {}), h('th', {}, 'Formation'), h('th', {}, 'N° de série'), h('th', {}, 'Nb'), AT_ET.map(([, l, cc]) => h('th', { title: l }, cc)), h('th', {}, 'État'))), h('tbody', {}, lignes))
        : h('p', { class: 'vide' }, 'Aucune attestation pour ces critères.'));
      if (L.length > o.lim) zone.append(h('button', { class: 'btn', onclick: () => { o.lim += 60; maj(); } }, 'Afficher plus (' + (L.length - o.lim) + ' restantes)'));
    };
    for (const e of [q, cli, st, av]) e.addEventListener('input', maj);
    ajout(c, h('div', { class: 'bloc' }, h('div', { class: 'outils' }, q, cli, st, h('label', { class: 'case' }, av, 'Inclure les sessions à venir')), zone,
      h('div', { class: 'legende' }, AT_ET.map(([, l, cc]) => h('span', {}, h('b', {}, cc), ' ' + l)))));
    maj();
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
        fermerPanneau(); toast('Mot de passe changé.');
      } catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; }
    } }, 'Enregistrer');
    ajout(c, h('h2', {}, 'Changer mon mot de passe'), h('label', {}, 'Nouveau mot de passe (10 caractères minimum)', m1), h('label', {}, 'Confirmer', m2), b, msg);
    ouvrirPanneau();
  }

  // ---------- v55 : écrans jumeaux de l'application de la direction (Évaluations à chaud, Rapport post-formation) ----------
  // Le code d'affichage entre les deux repères est REPRIS TEL QUEL de l'application par patch_v55.py : ne pas le modifier ici, corriger l'application puis relancer le script.
  const JM = (() => {
    let S = [], EVAL = {}, RI = {}, RF = {};
    const ROLE = { own: true }, REF = { logos: Object.fromEntries(Object.entries(LOGO_EXT).map(([k, x]) => [k, 'logos/' + k + '.' + x])) };
    const logoKey = c => { const k = logoCle(c); return k && LOGO_EXT[k] ? k : null; };
    const PERF_REL = '2026-12-12T21:00:00Z', RFV = { tab: '', corr: false, busy: false, note: '' }, EVQ = { sel: '', busy: false, err: '', last: '' };
    const iso = x => { const d = new Date(x); return isNaN(d) ? '' : d.toISOString(); };
    const peutTrans = s => !!(s && s._s && dansPerim(s._s) && !exclue(s._s));
    const closeD = () => fermerPanneau();
    // Données du portail → même forme que dans l'application
    function lire() {
      S = (E.brut || []).filter(s => s.esp === 'fc').map(s => ({ ...s.data, id: s.id, debut: s.debut, fin: s.fin, statut: s.data.statut || '', rapport: valEtape(s, 'rapport').v, _s: s }));
      const par = id => S.find(s => s.id === id);
      EVAL = {}; for (const r of (E.evals || []).slice().reverse()) { const k = r.session; if (!k) continue; const q = [1, 2, 3, 4, 5].map(i => +r['q' + i]); if (q.some(v => !(v >= 1 && v <= 5))) continue;
        const e = EVAL[k] = EVAL[k] || { sid: k, client: r.client, formation: r.formation, formateur: r.formateur, dates: r.dates, rep: {} }; e.rep['e' + r.id] = { t: iso(r.created_at), q, sug: r.suggestions || '', sou: r.souhaits || '', com: r.commentaires || '' }; }
      RI = {}; for (const r of (E.rapports || []).slice().reverse()) { const k = r.session; if (!k) continue; const s = par(k), x = RI[k] = RI[k] || { sid: k, client: r.client, formation: r.formation, formateur: r.formateur, type: r.type_session, debut: s ? s.debut : '', fin: s ? s.fin || s.debut : '', rep: {} };
        x.rep['r' + r.id] = { t: iso(r.created_at), d1: riIso(r.date_debut), d2: riIso(r.date_fin), nj: r.nb_jours || '', mail: 'relais', _r: r, ...Object.fromEntries(RF_RUB.concat('qcm_detail').map(c => [c, r[c] || ''])) }; }
      RF = {}; for (const f of E.rf || []) RF[f.sid] = { ...(f.meta || {}), sid: f.sid, version: f.version, blocage: f.blocage || '', mailLe: f.mail_le ? iso(f.mail_le) : '', avis: f.avis || '', avisNote: f.avis_note || '', avisPar: f.avis_par || '', avisLe: f.avis_le ? iso(f.avis_le) : '' };
    }
    // ==== DÉBUT DU CODE REPRIS DE L'APPLICATION ====
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const pd = s => { if (!s || typeof s !== 'string') return null; const [y,m,d] = s.split('-').map(Number); if (!y || !m || !d) return null; return new Date(y, m-1, d); };
const fd = s => { const d = pd(s); return d ? d.toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'}) : '—'; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const tnD = x => { const d = pd(x); return d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : '—'; };
const qrDates = s => { const a = pd(s.debut), b = pd(s.fin || s.debut); if (!a) return ''; const f = d => d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}); return b && +b !== +a ? `du ${a.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'})} au ${f(b)}` : `le ${f(a)}`; };
const EV_ITEMS = ['Appréciation globale de la formation', 'Réponse aux attentes', "Pédagogie de l'animateur", 'Exemples utilisés', 'Interaction et participation'];
function evStat(sid){
  const e = EVAL[sid]; if (!e) return null;
  const reps = Object.entries(e.rep).map(([id, r]) => ({id, ...r})).filter(r => Array.isArray(r.q) && r.q.length === 5).sort((a, b) => String(b.t).localeCompare(String(a.t)));
  const n = reps.length; if (!n) return {n: 0, reps, e};
  const moy = [0, 1, 2, 3, 4].map(i => reps.reduce((a, r) => a + (+r.q[i] || 0), 0) / n);
  const all = reps.flatMap(r => r.q.map(Number)), glob = all.reduce((a, b) => a + b, 0) / all.length;
  const sat = Math.round(100 * all.reduce((a, b) => a + b, 0) / (5 * all.length)); // taux = moyenne des 5 critères, jamais la part des notes 4 et 5
  return {n, reps, e, moy, glob, sat, last: reps[0].t};
}
function evSynth(sid){
  const st = evStat(sid), s = S.find(x => x.id === sid), e = st.e;
  const head = s ? `${s.titre} · ${s.client} · ${s.formateur || ''} · ${qrDates(s)}` : `${e.formation} · ${e.client} · ${e.formateur} · ${e.dates}`;
  const f1 = v => v.toFixed(1).replace('.', ',');
  const coms = (k, lib) => { const l = st.reps.map(r => r[k]).filter(v => evPlein(v)); return l.length ? `\n${lib} :\n` + l.map(x => '- ' + x).join('\n') : ''; };
  return `ÉVALUATION À CHAUD\n${head}\nRépondants : ${st.n}${s?.nbapp ? ' sur ' + s.nbapp + ' apprenants (' + Math.round(100 * st.n / s.nbapp) + ' %)' : ''}\nNote moyenne : ${f1(st.glob)} / 5 · Taux de satisfaction (moyenne des notes) : ${st.sat} %\n`
    + EV_ITEMS.map((l, i) => `- ${l} : ${f1(st.moy[i])} / 5`).join('\n')
    + coms('sug', 'Suggestions d\'amélioration') + coms('sou', 'Formations souhaitées') + coms('com', 'Commentaires');
}
const EV2_VIDE = /^(ras|r\.a\.s|rien|non|aucun|aucune|néant|neant|bien|all|ok|merci|nr|n\/a|\/|-|\.|…)?$/i;
const evClean = t => String(t || '').trim().replace(/[\s.!…🙏]+$/u, '').trim();
const evPlein = t => { const v = evClean(t); return v.length > 2 && !EV2_VIDE.test(v); };
const evF1 = v => v.toFixed(1).replace('.', ',');
const EV2_ETATS = {res: ['Résultats disponibles', 'Cliquez sur une session pour voir le détail'], cours: ['Collecte en cours', 'QR envoyé, session en cours'],
  relance: ['À relancer', 'QR envoyé, session terminée, aucune réponse reçue'], avenir: ['À venir', 'Sessions des 14 prochains jours : le QR part avec l’e-mail J-7']};
const EV2_LAB = {res: 'Résultats', cours: 'En cours', relance: 'À relancer', avenir: 'À venir'};
const EV2_THEMES = [['Durée', /jour|durée|dure\b|temps|longue|période|court/i], ['Moyens et outils', /moyen|compte|payant|\bpro\b|prise|outil|matériel|salle/i],
  ['Groupes et échanges', /groupe|table ronde|échange|partage/i], ['Pratique et exercices', /exercice|pratique|cas |atelier|exemple/i]];
const EV2_COLS = ['var(--ev5)', '#1F5FA8', '#38B6FF', '#e0a040', '#c0362c'];
Object.assign(EVQ, {cli: '', etat: '', tests: false, show: false, slide: 0, play: true, t0: 0, tab: 'sug', fs: false, tmr: null, kb: false});
const evIsTest = (sid, s) => /^TEST/i.test(sid) || /\btest\b/i.test(s?.titre || '');
function evDt(s){ const a = pd(s?.debut), b = pd(s?.fin || s?.debut); if (!a) return '';
  const m = d => d.toLocaleDateString('fr-FR', {month: 'short'}), y = d => d.getFullYear();
  if (!b || +a === +b) return `${a.getDate()} ${m(a)} ${y(a)}`;
  return a.getMonth() === b.getMonth() ? `${a.getDate()}-${b.getDate()} ${m(b)} ${y(b)}` : `${a.getDate()} ${m(a)} - ${b.getDate()} ${m(b)} ${y(b)}`; }
function evLg(c, cls){ const k = typeof logoKey === 'function' ? logoKey(c) : null;
  if (k) return `<span class="ev2-lg ${cls || ''}"><img src="${REF.logos[k]}" alt="Logo ${esc(c)}"></span>`;
  const ini = String(c || '?').replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  return `<span class="ev2-lg mono ${cls || ''}"><b>${esc(ini)}</b><small>${esc(String(c || '').slice(0, 28))}</small></span>`; }
function evList(){
  const t = ymd(today()), lim = new Date(today()); lim.setDate(lim.getDate() + 14); const t14 = ymd(lim);
  const old = new Date(today()); old.setDate(old.getDate() - 21); const t21 = ymd(old);
  const vu = evVu(), out = [];
  for (const sid of Object.keys(EVAL)){ const st = evStat(sid); if (!st || !st.n) continue; const s = S.find(x => x.id === sid), e = st.e;
    out.push({sid, s, st, etat: 'res', test: evIsTest(sid, s), client: s ? s.client : e.client, titre: s ? s.titre : e.formation, form: s ? s.formateur : e.formateur,
      dates: s ? evDt(s) : e.dates, nw: st.reps.filter(r => String(r.t) > vu).length}); }
  const has = new Set(out.map(x => x.sid));
  for (const s of S){ if (has.has(s.id) || !s.debut || ['Annulée', 'Reportée'].includes(s.statut)) continue;
    const deb = s.debut, fin = s.fin || deb, sent = s.qrenv || s.j7env; let etat = '';
    if (sent && deb <= t && fin >= t) etat = 'cours'; else if (sent && fin < t && fin >= t21) etat = 'relance'; else if (deb > t && deb <= t14) etat = 'avenir';
    if (etat) out.push({sid: s.id, s, st: null, etat, test: evIsTest(s.id, s), client: s.client, titre: s.titre, form: s.formateur, dates: evDt(s), nw: 0, sent}); }
  const ord = {res: 0, cours: 1, relance: 2, avenir: 3};
  return out.sort((a, b) => ord[a.etat] - ord[b.etat] || (a.etat === 'avenir' ? String(a.s?.debut).localeCompare(String(b.s?.debut)) : String(b.st?.last || b.s?.fin || '').localeCompare(String(a.st?.last || a.s?.fin || ''))));
}
const evVis = L => L.filter(x => EVQ.tests || !x.test);
const evCliKey = x => (typeof logoKey === 'function' && logoKey(x.client)) || String(x.client || '').toLowerCase().trim();
function evTile(x){
  const {st, s} = x, nb = s?.nbapp ? +s.nbapp : 0, pct = st && nb ? Math.min(100, Math.round(100 * st.n / nb)) : null;
  const ft = st ? `<span class="ev2-sc">${evF1(st.glob)}<small> / 5</small></span><span class="ev2-pg">${st.n} réponse${st.n > 1 ? 's' : ''}${nb ? ' sur ' + nb : ''}${pct != null ? `<i><em style="width:${pct}%"></em></i>` : ''}</span>`
    : x.etat === 'avenir' ? `<span class="ev2-pg">${x.sent ? 'QR déjà envoyé' : 'QR prévu à J-7'} · ${esc(x.form || 'intervenant à préciser')}</span>`
    : `<span class="ev2-pg">0 réponse${nb ? ' sur ' + nb : ''}${s?.qrenv ? ' · QR envoyé le ' + esc(fd(s.qrenv)) : ''}</span>`;
  return `<button type="button" class="ev2-tile ${x.etat}${x.nw ? ' nw' : ''}" data-evsel="${esc(x.sid)}" aria-label="${esc((x.client || '') + ' · ' + (x.titre || ''))}">
    <span class="ev2-st ${x.etat}">${x.nw ? x.nw + ' nouvelle' + (x.nw > 1 ? 's' : '') : EV2_LAB[x.etat]}</span>${x.test ? '<span class="ev2-test">Test</span>' : ''}
    <span class="ev2-tl">${evLg(x.client)}</span>
    <span class="ev2-bd"><b class="ev2-ti">${esc(x.titre || 'Session')}</b><span class="note">${esc(x.client || '')} · ${esc(x.dates || '')}${s ? '' : ` · <em>session non reconnue (${esc(x.sid)})</em>`}</span><span class="ev2-ft">${ft}</span></span></button>`;
}
function evGrid(L){
  const V = evVis(L), R = V.filter(x => x.etat === 'res'), nT = L.filter(x => x.test).length;
  const clis = [...new Map(V.map(x => [evCliKey(x), x])).values()].sort((a, b) => String(a.client).localeCompare(String(b.client)));
  const F = V.filter(x => (!EVQ.cli || evCliKey(x) === EVQ.cli) && (!EVQ.etat || x.etat === EVQ.etat));
  const reps = R.flatMap(x => x.st.reps.flatMap(r => r.q.map(Number))), tot = R.reduce((a, x) => a + x.st.n, 0);
  const groups = Object.keys(EV2_ETATS).map(k => [k, F.filter(x => x.etat === k)]).filter(g => g[1].length);
  const nNew = R.reduce((a, x) => a + x.nw, 0), nRel = V.filter(x => x.etat === 'relance').length;
  return `<div class="ev2-kpi"><div><b>${tot}</b><span>réponses reçues</span></div><div><b>${R.length}</b><span>session${R.length > 1 ? 's' : ''} évaluée${R.length > 1 ? 's' : ''}</span></div>
    <div><b>${reps.length ? evF1(reps.reduce((a, b) => a + b, 0) / reps.length) : '—'}</b><span>note moyenne / 5</span></div>
    <div><b>${reps.length ? Math.round(100 * reps.reduce((a, b) => a + b, 0) / (5 * reps.length)) + ' %' : '—'}</b><span>taux de satisfaction</span></div>
    <div class="${nRel ? 'hot' : ''}"><b>${nRel}</b><span>à relancer</span></div>${nNew ? `<div class="new"><b>${nNew}</b><span>nouvelles réponses</span></div>` : ''}</div>
  <div class="ev2-chips" role="group" aria-label="Filtrer par client"><button type="button" class="ev2-chip" data-evcli="" aria-pressed="${!EVQ.cli}">Tous les clients <small>${V.length}</small></button>
    ${clis.map(x => { const k = evCliKey(x); return `<button type="button" class="ev2-chip" data-evcli="${esc(k)}" aria-pressed="${EVQ.cli === k}">${evLg(x.client, 's')}${esc(String(x.client || '').slice(0, 26))} <small>${V.filter(y => evCliKey(y) === k).length}</small></button>`; }).join('')}</div>
  <div class="ev2-seg" role="group" aria-label="Filtrer par état"><button type="button" data-evetat="" aria-pressed="${!EVQ.etat}">Toutes</button>${Object.keys(EV2_ETATS).map(k => `<button type="button" data-evetat="${k}" aria-pressed="${EVQ.etat === k}">${EV2_LAB[k]} (${V.filter(x => x.etat === k).length})</button>`).join('')}
    ${nT ? `<button type="button" class="ev2-tg" data-evtests="1" aria-pressed="${EVQ.tests}">${EVQ.tests ? 'Masquer' : 'Afficher'} les tests (${nT})</button>` : ''}</div>
  ${groups.length ? groups.map(([k, l]) => `<div class="ev2-grp"><h3>${EV2_ETATS[k][0]}</h3><span class="note">${EV2_ETATS[k][1]}</span></div><div class="ev2-grid">${l.map(evTile).join('')}</div>`).join('')
    : `<div class="card"><p>${V.length ? 'Aucune session pour ce filtre.' : "Aucune réponse pour le moment. Dès qu'un apprenant remplit le questionnaire du QR code, sa session apparaît ici."}</p></div>`}`;
}
function evDetail(L, x){
  const V = evVis(L), i = V.findIndex(y => y.sid === x.sid), {st, s} = x, nb = s?.nbapp ? +s.nbapp : 0;
  const prev = V[i - 1], next = V[i + 1];
  const nav = `<div class="ev2-nav"><button type="button" class="jbtn sm alt" id="ev-all">← Toutes les sessions</button><span class="sp"></span>
    <button type="button" class="jbtn sm alt" ${prev ? `data-evsel="${esc(prev.sid)}"` : 'disabled'} aria-label="Session précédente">‹ Précédente</button>${i >= 0 ? `<span class="note">${i + 1} / ${V.length}</span>` : ''}
    <button type="button" class="jbtn sm alt" ${next ? `data-evsel="${esc(next.sid)}"` : 'disabled'} aria-label="Session suivante">Suivante ›</button>
    ${st ? '<button type="button" class="jbtn sm sky" data-evshow="1">▶ Mode défilé</button>' : ''}</div>`;
  const pct = st && nb ? Math.round(100 * st.n / nb) : null;
  const hero = `<div class="ev2-hero"><div class="ev2-hl">${evLg(x.client, 'xl')}</div><div><h2>${esc(x.titre || 'Session')}</h2>
    <div class="ev2-hm">${esc(x.client || '')} · ${esc(x.dates || '')} · ${esc(x.form || 'intervenant à préciser')}${s ? '' : ` · session non reconnue (${esc(x.sid)})`}${x.test ? ' · session de test' : ''}</div>
    <div class="ev2-hk">${st ? `<div><b>${st.n}${nb ? '<small> / ' + nb + '</small>' : ''}</b><span>réponses${pct != null ? ' · ' + pct + ' %' : ''}</span></div><div><b>${evF1(st.glob)}</b><span>note moyenne / 5</span></div><div><b>${st.sat} %</b><span>taux de satisfaction</span></div>`
      : `<div><b>0</b><span>réponse</span></div><div><b>${EV2_LAB[x.etat]}</b><span>état</span></div>`}</div></div></div>`;
  if (!st){
    const msg = x.etat === 'relance' ? `Le QR a été envoyé le ${esc(fd(s.qrenv || s.j7env))} et la session s'est terminée le ${esc(fd(s.fin || s.debut))}, sans aucune réponse. Pensez à relancer l'intervenant.`
      : x.etat === 'cours' ? `Le QR a été envoyé le ${esc(fd(s.qrenv || s.j7env))}. Les réponses s'afficheront ici dès qu'un apprenant remplit le questionnaire.`
      : x.etat === 'passe' ? (x.sent ? "Le QR a été envoyé, mais aucune réponse n'a été reçue pour cette session." : "Aucun QR d'évaluation n'a été envoyé pour cette session : il n'y a donc pas de réponses.")
      : x.sent ? 'Le QR est déjà parti. Les résultats apparaîtront ici après la session.' : "Le QR partira automatiquement avec l'e-mail J-7. Les résultats apparaîtront ici après la session.";
    return nav + hero + `<div class="card ev2-box"><h3>${x.etat === 'relance' ? 'À relancer' : 'En attente de réponses'}</h3><p>${msg}</p><div class="ev2-acts"><button type="button" class="jbtn sm alt" data-open="${esc(x.sid)}">Ouvrir la fiche session</button><span data-evx="1"></span></div></div>`;
  }
  const dist = k => [5, 4, 3, 2, 1].map(v => st.reps.filter(r => +r.q[k] === v).length);
  const items = EV_ITEMS.map((l, k) => `<div class="ev2-it"><span>${l}</span><b>${evF1(st.moy[k])}</b><div class="ev2-dist">${dist(k).map((c, j) => c ? `<i style="width:${100 * c / st.n}%;background:${EV2_COLS[j]}" title="Note ${5 - j} : ${c}"></i>` : '').join('')}</div></div>`).join('');
  const vu = evVu(), cnt = k => st.reps.filter(r => evPlein(r[k])).length;
  const Q = st.reps.filter(r => evPlein(r[EVQ.tab])), vides = st.n - Q.length;
  const th = EVQ.tab === 'sug' ? EV2_THEMES.map(([n, re]) => [n, Q.filter(r => re.test(r.sug)).length]).filter(t => t[1] > 1).sort((a, b) => b[1] - a[1]) : [];
  const hm = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('fr-FR', {day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'}); };
  const rows = st.reps.map(r => `<tr class="${String(r.t) > vu ? 'new' : ''}"><td>${esc(hm(r.t))}</td>${r.q.map(v => `<td class="n">${esc(v)}</td>`).join('')}<td>${esc(evClean(r.sug) || '—')}</td></tr>`).join('');
  return nav + hero + `<div class="ev2-cols"><div class="card ev2-box"><h3>Les cinq critères</h3>${items}
      <div class="ev2-leg">${[5, 4, 3, 2, 1].map((v, j) => `<span><i style="background:${EV2_COLS[j]}"></i>${v}</span>`).join('')}<span>répartition des notes</span></div></div>
    <div class="card ev2-box"><h3>Ce que disent les apprenants</h3>
      <div class="ev2-tabs" role="group" aria-label="Type de commentaire">${[['sug', 'Suggestions'], ['sou', 'Formations souhaitées'], ['com', 'Commentaires']].map(([k, l]) => `<button type="button" data-evtab="${k}" aria-pressed="${EVQ.tab === k}">${l} (${cnt(k)})</button>`).join('')}</div>
      ${th.length ? `<div class="ev2-th">Ce qui revient : ${th.map(t => `<span>${t[0]} <b>${t[1]}</b></span>`).join('')}</div>` : ''}
      ${Q.length ? `<div class="ev2-qs" id="ev2-qs">${Q.map(r => `<div class="ev2-q${String(r.t) > vu ? ' new' : ''}">${esc(r[EVQ.tab])}<small>${esc(hm(r.t))}</small></div>`).join('')}</div>
      <div class="ev2-qn"><button type="button" class="jbtn sm alt" data-evq="-1" aria-label="Commentaires précédents">‹</button><button type="button" class="jbtn sm alt" data-evq="1" aria-label="Commentaires suivants">›</button><span class="sp"></span><span class="note">${vides ? `${vides} réponse${vides > 1 ? 's' : ''} vide${vides > 1 ? 's' : ''} (« Ras », « / »…) masquée${vides > 1 ? 's' : ''}` : ''}</span></div>`
      : '<p class="note">Aucun commentaire écrit dans cette rubrique.</p>'}</div></div>
  <details class="card ev2-box ev2-all"><summary>Vérifier les ${st.n} réponses une par une</summary><div class="tw"><table><thead><tr><th>Reçue le</th>${EV_ITEMS.map((l, k) => `<th class="n" title="${esc(l)}">C${k + 1}</th>`).join('')}<th>Suggestion</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="note">C1 à C5 : ${EV_ITEMS.map((l, k) => `C${k + 1} ${l.toLowerCase()}`).join(' · ')}. Les lignes en bleu sont les nouvelles réponses.</p></details>
  <div class="ev2-acts"><button type="button" class="jbtn sm" data-evcopy="${esc(x.sid)}">📋 Copier la synthèse pour le rapport</button><button type="button" class="jbtn sm sky" data-evpdf="${esc(x.sid)}">⇩ PDF</button>${s ? `<button type="button" class="jbtn sm alt" data-open="${esc(x.sid)}">Ouvrir la fiche session</button>` : ''}<span data-evx="1"></span><span class="note">Dernière réponse : ${esc(hm(st.last))}</span></div>`;
}
function evShow(L){
  const R = evVis(L).filter(x => x.etat === 'res' && (!EVQ.cli || evCliKey(x) === EVQ.cli));
  if (!R.length) return `<div class="card"><p>Aucune session avec des résultats à présenter.</p><button type="button" class="jbtn sm alt" data-evgrid="1">← Retour aux sessions</button></div>`;
  if (EVQ.slide >= R.length) EVQ.slide = 0;
  const quote = x => { const l = x.st.reps.map(r => evPlein(r.com) ? evClean(r.com) : evPlein(r.sug) ? evClean(r.sug) : '').filter(v => v.length > 12); return l.length ? '« ' + l[Math.floor(Date.now() / 8000) % l.length] + ' »' : ''; };
  return `<div class="ev2-show${EVQ.fs ? ' fs' : ''}" id="ev2-show"><div class="ev2-slides" id="ev2-slides">${R.map((x, k) => `<div class="ev2-slide" aria-roledescription="diapositive" aria-label="${k + 1} sur ${R.length}">
      <div>${evLg(x.client, 'xl')}<h2>${esc(x.titre || '')}</h2><div class="ev2-hm">${esc(x.client || '')} · ${esc(x.dates || '')} · ${esc(x.form || '')}</div></div>
      <div><div class="ev2-big">${evF1(x.st.glob)}<small> / 5 · ${x.st.n} réponse${x.st.n > 1 ? 's' : ''} · ${x.st.sat} % de satisfaction</small></div>
        ${EV_ITEMS.map((l, j) => `<div class="ev2-sb"><span>${l}</span><b>${evF1(x.st.moy[j])}</b><i><em style="width:${x.st.moy[j] / 5 * 100}%"></em></i></div>`).join('')}
        ${quote(x) ? `<div class="ev2-sq">${esc(quote(x))}</div>` : ''}</div></div>`).join('')}</div>
    <div class="ev2-tm"><em id="ev2-tm" class="${EVQ.play ? '' : 'pause'}"></em></div>
    <div class="ev2-sc2"><button type="button" class="jbtn sm" data-evgrid="1">← Sessions</button><button type="button" class="jbtn sm" data-evs="-1" aria-label="Diapositive précédente">‹</button>
      <div class="ev2-dots">${R.map((x, k) => `<button type="button" data-evdot="${k}" aria-label="${esc(x.client || '')}" aria-current="${k === EVQ.slide}">${evLg(x.client, 's')}</button>`).join('')}</div>
      <button type="button" class="jbtn sm" data-evs="1" aria-label="Diapositive suivante">›</button><button type="button" class="jbtn sm" id="ev2-play">${EVQ.play ? '❚❚ Pause' : '▶ Lecture'}</button><button type="button" class="jbtn sm" id="ev2-fs">${EVQ.fs ? '✕ Quitter le plein écran' : '⛶ Plein écran'}</button></div></div>`;
}
Object.assign(EVQ, {q: '', rp: false, rx: null, rt: null, rh: false});
EV2_LAB.passe = 'Sans évaluation';
const evNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function evFromS(sid){ const s = S.find(x => x.id === sid); if (!s) return null;
  const t = ymd(today()), deb = s.debut || '', fin = s.fin || deb, sent = s.qrenv || s.j7env;
  const etat = deb > t ? 'avenir' : (deb && deb <= t && fin >= t) ? 'cours' : 'passe';
  return {sid, s, st: null, etat, test: evIsTest(sid, s), client: s.client, titre: s.titre, form: s.formateur, dates: evDt(s), nw: 0, sent}; }
function evHay(x){ const s = x.s || {}, d = pd(s.debut), f = pd(s.fin || s.debut);
  const lg = d => d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}) + ' ' + d.toLocaleDateString('fr-FR') : '';
  return evNorm([x.client, x.titre, x.form, x.sid, x.dates, lg(d), lg(f), s.lieu, s.statut].join(' ')); }
function evMatch(x, q){ const h = evHay(x); return evNorm(q).split(/\s+/).filter(Boolean).every(w => h.includes(w)); }
function evRibItems(L){
  const t = ymd(today()), a = new Date(today()); a.setDate(a.getDate() - 7); const t7 = ymd(a);
  const b = new Date(today()); b.setDate(b.getDate() + 7); const t7b = ymd(b);
  const byId = new Map(L.map(x => [x.sid, x])), out = [];
  for (const s of S){ if (!s.debut || ['Annulée', 'Reportée'].includes(s.statut)) continue; const fin = s.fin || s.debut;
    if (fin < t7 || s.debut > t7b) continue; const x = byId.get(s.id) || evFromS(s.id); if (!x || (x.test && !EVQ.tests)) continue; out.push(x); }
  for (const x of L) if (x.st && !x.s) { const l = String(x.st.last || ''); if (l.slice(0, 10) >= t7 && (!x.test || EVQ.tests)) out.push(x); }
  // Ordre : sessions du jour, puis à venir (chronologique), puis terminées (la plus récente d'abord).
  const rk = x => { const d = x.s?.debut || '', f = x.s?.fin || d; return d && d <= t && f >= t ? 0 : d > t ? 1 : 2; };
  const k = x => String(x.s?.fin || x.s?.debut || x.st?.last || '');
  return out.sort((x, y) => rk(x) - rk(y) || (rk(x) === 2 ? k(y).localeCompare(k(x)) : String(x.s?.debut).localeCompare(String(y.s?.debut))) || (y.st ? 1 : 0) - (x.st ? 1 : 0) || String(x.client).localeCompare(String(y.client)));
}
function evRibCard(x){
  const t = ymd(today()), s = x.s || {}, deb = s.debut || '', fin = s.fin || deb, d = pd(deb);
  const jour = d ? d.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}) : (x.dates || '');
  let cls = 'passe', pill = 'Terminée';
  if (deb && deb <= t && fin >= t){ cls = 'auj'; pill = fin === t && deb !== t ? 'Dernier jour' : 'Aujourd’hui'; }
  else if (deb > t){ cls = 'avenir'; const n = Math.round((pd(deb) - today()) / 864e5); pill = n === 1 ? 'Demain' : `Dans ${n} jours`; }
  const res = x.st ? `<span class="ev3-r"><b>${evF1(x.st.glob)}</b>/5 · ${x.st.n} réponse${x.st.n > 1 ? 's' : ''}${x.nw ? ` · <em>${x.nw} nouvelle${x.nw > 1 ? 's' : ''}</em>` : ''}</span>`
    : `<span class="ev3-r mut">${cls === 'avenir' ? (x.sent ? 'QR déjà envoyé' : 'QR prévu à J-7') : x.sent ? 'QR envoyé · 0 réponse' : 'Pas de QR envoyé'}</span>`;
  return `<button type="button" class="ev3-card ${cls}${x.st ? ' res' : ''}${x.nw ? ' nw' : ''}" data-evsel="${esc(x.sid)}" data-evfin="${esc(fin)}" aria-label="${esc((x.client || '') + ' · ' + (x.titre || '') + ' · ' + jour)}">
    <span class="ev3-top"><span class="ev3-p ${cls}">${pill}</span><span class="ev3-d">${esc(jour)}</span></span>
    <span class="ev3-lg">${evLg(x.client)}</span><b class="ev3-ti">${esc(x.titre || 'Session')}</b><span class="ev3-cl">${esc(x.client || '')}${x.form ? ' · ' + esc(x.form) : ''}</span>${res}</button>`;
}
function evRib(L){
  const R = evRibItems(L); if (!R.length) return '';
  const nr = R.filter(x => x.st).length;
  return `<section class="ev3-rib" aria-label="Sessions de la semaine"><div class="ev3-hd"><div><h2>Cette semaine</h2><span class="note">${R.length} session${R.length > 1 ? 's' : ''} : d'abord celles du jour, puis les 7 prochains jours, puis celles terminées depuis 7 jours${nr ? ` · ${nr} avec des réponses` : ''}. Cliquez pour ouvrir l'évaluation.</span></div>
    <span class="sp"></span><button type="button" class="jbtn sm alt" data-evr="-1" aria-label="Sessions précédentes">‹</button><button type="button" class="jbtn sm alt" id="ev3-play" aria-pressed="${!EVQ.rp}">${EVQ.rp ? '▶ Défiler' : '❚❚ Pause'}</button><button type="button" class="jbtn sm alt" data-evr="1" aria-label="Sessions suivantes">›</button></div>
    <div class="ev3-trk" id="ev3-trk" tabindex="0">${R.map(evRibCard).join('')}</div></section>`;
}
function evSearchBar(){
  return `<div class="ev3-sr" role="search"><span aria-hidden="true">🔍</span><input type="search" id="ev3-q" value="${esc(EVQ.q)}" placeholder="Rechercher une évaluation : client, formation, intervenant, mois (ex. « afia », « novembre », « Ferhane »)…" aria-label="Rechercher une évaluation" autocomplete="off">${EVQ.q ? '<button type="button" class="jbtn sm alt" id="ev3-qx">✕ Effacer</button>' : ''}</div>`;
}
function evResults(L){
  const q = EVQ.q.trim(), V = evVis(L), has = new Set(L.map(x => x.sid));
  const A = V.filter(x => evMatch(x, q));
  const t = ymd(today()), B = S.filter(s => !has.has(s.id) && s.debut && s.debut <= t).map(s => evFromS(s.id)).filter(x => x && (EVQ.tests || !x.test) && evMatch(x, q))
    .sort((a, b) => String(b.s.debut).localeCompare(String(a.s.debut)));
  const nB = B.length, Bv = B.slice(0, 24);
  const tile = x => evTile(Object.assign({}, x, {etat: 'relance'})).replace('class="ev2-tile relance', 'class="ev2-tile passe').replace('class="ev2-st relance">' + EV2_LAB.relance, 'class="ev2-st passe">' + EV2_LAB.passe);
  return `<div class="ev2-grp"><h3>${A.length} évaluation${A.length > 1 ? 's' : ''} trouvée${A.length > 1 ? 's' : ''} pour « ${esc(q)} »</h3><span class="note">Sessions avec réponses, en cours, à relancer ou à venir</span></div>
    ${A.length ? `<div class="ev2-grid">${A.map(evTile).join('')}</div>` : '<div class="card"><p class="note">Aucune évaluation ne correspond. Essayez le nom du client, un mot du titre, l’intervenant ou le mois.</p></div>'}
    ${nB ? `<div class="ev2-grp"><h3>${nB} autre${nB > 1 ? 's' : ''} session${nB > 1 ? 's' : ''} passée${nB > 1 ? 's' : ''} sans évaluation</h3><span class="note">Aucune réponse reçue pour ces sessions${nB > Bv.length ? ` · les ${Bv.length} plus récentes affichées, précisez la recherche` : ''}</span></div><div class="ev2-grid">${Bv.map(tile).join('')}</div>` : ''}`;
}
function evGrid2(L){ return evSearchBar() + (EVQ.q.trim() ? evResults(L) : evRib(L) + evGrid(L)); }
function bindEvDefile(m){
  const q = m.querySelector('#ev3-q');
  if (q){ if (EVQ.qt && Date.now() - EVQ.qt < 15000){ q.focus(); const l = q.value.length; try { q.setSelectionRange(l, l); } catch(e){} }
    q.addEventListener('blur', () => { EVQ.qt = 0; });
    let to; q.addEventListener('input', () => { EVQ.qt = Date.now(); clearTimeout(to); to = setTimeout(() => { EVQ.q = q.value; EVQ.rx = null; render();
      const n = document.getElementById('ev3-q'); if (n){ n.focus(); const l = n.value.length; try { n.setSelectionRange(l, l); } catch(e){} } }, 250); });
    q.addEventListener('keydown', e => { if (e.key === 'Escape' && q.value){ e.preventDefault(); EVQ.q = ''; render(); document.getElementById('ev3-q')?.focus(); } }); }
  const qx = m.querySelector('#ev3-qx'); if (qx) qx.onclick = () => { EVQ.q = ''; render(); document.getElementById('ev3-q')?.focus(); };
  const tr = m.querySelector('#ev3-trk'); if (!tr) return;
  const step = () => (tr.querySelector('.ev3-card')?.offsetWidth || 260) + 14;
  if (EVQ.rx) requestAnimationFrame(() => { tr.scrollLeft = EVQ.rx; });
  tr.addEventListener('scroll', () => { EVQ.rx = tr.scrollLeft; }, {passive: true});
  const hold = v => () => { EVQ.rh = v; };
  ['mouseenter', 'focusin', 'touchstart'].forEach(e => tr.addEventListener(e, hold(true), {passive: true}));
  ['mouseleave', 'focusout'].forEach(e => tr.addEventListener(e, hold(false)));
  tr.addEventListener('touchend', () => setTimeout(() => { EVQ.rh = false; }, 4000), {passive: true});
  m.querySelectorAll('[data-evr]').forEach(b => b.addEventListener('click', () => tr.scrollBy({left: +b.dataset.evr * step() * 2, behavior: 'smooth'})));
  const pl = m.querySelector('#ev3-play'); if (pl) pl.onclick = () => { EVQ.rp = !EVQ.rp; pl.textContent = EVQ.rp ? '▶ Défiler' : '❚❚ Pause'; pl.setAttribute('aria-pressed', String(!EVQ.rp)); };
  EVQ.rh = false;
  if (!EVQ.rt) EVQ.rt = setInterval(() => {
    const k = document.getElementById('ev3-trk'); if (E.vue !== 'evaluations' || !k || EVQ.rp || EVQ.rh || document.hidden) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const st = (k.querySelector('.ev3-card')?.offsetWidth || 260) + 14;
    if (k.scrollLeft + k.clientWidth >= k.scrollWidth - 8) k.scrollTo({left: 0, behavior: 'smooth'}); else k.scrollBy({left: st, behavior: 'smooth'});
  }, 3500);
}
function vEvals(){
  const own = ROLE?.own, L = evList(), nNew = evNb();
  const x = EVQ.sel ? (L.find(y => y.sid === EVQ.sel) || evFromS(EVQ.sel)) : null; if (EVQ.sel && !x) EVQ.sel = '';
  const body = EVQ.show ? evShow(L) : x ? evDetail(L, x) : evGrid2(L);
  return `<div class="ev2"><div class="hd"><h1>Évaluations à chaud</h1><p class="note">Les sessions de la semaine défilent en haut : cliquez pour ouvrir l'évaluation. La recherche retrouve les plus anciennes. ${own ? 'Lecture automatique des réponses chaque minute.' : 'Mise à jour automatique depuis le compte de la direction.'}</p></div>
  ${EVQ.show ? '' : `<div class="bar">${own ? `<button type="button" class="jbtn sm sky" id="ev-sync" ${EVQ.busy ? 'disabled' : ''}>${EVQ.busy ? 'Lecture…' : '⟳ Lire les réponses'}</button>` : ''}${nNew ? `<button type="button" class="jbtn sm" id="ev-vu">✓ Marquer les ${nNew} nouvelles comme vues</button>` : ''}${!x ? '<button type="button" class="jbtn sm alt" data-evshow="1">▶ Mode défilé</button>' : ''}
  <span class="note">${EVQ.last ? 'Dernière lecture : ' + new Date(EVQ.last).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}) : ''}</span></div>
  ${EVQ.err && own ? `<div class="notif">${esc(EVQ.err)}</div>` : ''}`}${body}</div>`;
}
function evSlides(){ return document.getElementById('ev2-slides'); }
function evGoSlide(k, smooth){ const sl = evSlides(); if (!sl) return; const n = sl.children.length; if (!n) return;
  EVQ.slide = ((k % n) + n) % n; sl.scrollTo({left: EVQ.slide * sl.clientWidth, behavior: smooth ? 'smooth' : 'auto'});
  document.querySelectorAll('[data-evdot]').forEach(b => b.setAttribute('aria-current', +b.dataset.evdot === EVQ.slide)); EVQ.t0 = Date.now();
  const tm = document.getElementById('ev2-tm'); if (tm){ tm.style.animation = 'none'; void tm.offsetWidth; tm.style.animation = ''; } }
function evStopShow(){ EVQ.show = false; if (EVQ.fs){ EVQ.fs = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch(e){} } }
function bindEvals(m){
  bindEvDefile(m);
  const b = m.querySelector('#ev-sync'); if (b) b.onclick = () => evSync(true);
  const v = m.querySelector('#ev-vu'); if (v) v.onclick = () => { try { localStorage.setItem(evVuKey + ':' + E.profil.cle, new Date().toISOString()); } catch(e){} render(); };
  const a = m.querySelector('#ev-all'); if (a) a.onclick = () => { EVQ.sel = ''; render(); };
  const on = (sel, f) => m.querySelectorAll(sel).forEach(x => x.addEventListener('click', ev => { ev.stopPropagation(); f(x, ev); }));
  on('[data-evsel]', x => { EVQ.sel = x.dataset.evsel; EVQ.tab = 'sug'; evStopShow(); render(); window.scrollTo(0, 0); });
  on('[data-evcli]', x => { EVQ.cli = x.dataset.evcli; render(); });
  on('[data-evetat]', x => { EVQ.etat = x.dataset.evetat; render(); });
  on('[data-evtests]', () => { EVQ.tests = !EVQ.tests; render(); });
  on('[data-evtab]', x => { EVQ.tab = x.dataset.evtab; render(); });
  on('[data-evq]', x => { const q = m.querySelector('#ev2-qs'); if (q) q.scrollBy({left: +x.dataset.evq * q.clientWidth * .9, behavior: 'smooth'}); });
  on('[data-evshow]', () => { const R = evVis(evList()).filter(y => y.etat === 'res' && (!EVQ.cli || evCliKey(y) === EVQ.cli)); const k = R.findIndex(y => y.sid === EVQ.sel); EVQ.slide = k < 0 ? 0 : k; EVQ.show = true; EVQ.play = true; render(); });
  on('[data-evgrid]', () => { evStopShow(); EVQ.sel = ''; render(); });
  on('[data-evs]', x => evGoSlide(EVQ.slide + +x.dataset.evs, true));
  on('[data-evdot]', x => evGoSlide(+x.dataset.evdot, true));
  const pl = m.querySelector('#ev2-play'); if (pl) pl.onclick = () => { EVQ.play = !EVQ.play; EVQ.t0 = Date.now(); pl.textContent = EVQ.play ? '❚❚ Pause' : '▶ Lecture'; m.querySelector('#ev2-tm')?.classList.toggle('pause', !EVQ.play); evGoSlide(EVQ.slide, false); };
  const fs = m.querySelector('#ev2-fs'); if (fs) fs.onclick = async () => { EVQ.fs = !EVQ.fs;
    try { if (EVQ.fs && !document.fullscreenElement) await document.documentElement.requestFullscreen(); else if (!EVQ.fs && document.fullscreenElement) await document.exitFullscreen(); } catch(e){}
    render(); };
  m.querySelectorAll('[data-evpdf]').forEach(x => x.addEventListener('click', () => evPdf(x.dataset.evpdf)));
  m.querySelectorAll('[data-evcopy]').forEach(x => x.addEventListener('click', async () => { try { await navigator.clipboard.writeText(evSynth(x.dataset.evcopy)); toast('Synthèse copiée : collez-la dans le rapport'); } catch(e){ toast('Copie impossible sur cet appareil'); } }));
  const sl = m.querySelector('#ev2-slides');
  if (sl){ requestAnimationFrame(() => { sl.scrollTo({left: EVQ.slide * sl.clientWidth}); document.querySelectorAll('[data-evdot]').forEach(d => d.setAttribute('aria-current', +d.dataset.evdot === EVQ.slide)); });
    if (!EVQ.t0) EVQ.t0 = Date.now();
    let to; sl.addEventListener('scroll', () => { clearTimeout(to); to = setTimeout(() => { const k = Math.round(sl.scrollLeft / sl.clientWidth); if (k !== EVQ.slide){ EVQ.slide = k; EVQ.t0 = Date.now(); document.querySelectorAll('[data-evdot]').forEach(d => d.setAttribute('aria-current', +d.dataset.evdot === k)); } }, 150); });
    if (!EVQ.tmr) EVQ.tmr = setInterval(() => { if (E.vue !== 'evaluations' || !EVQ.show || !evSlides()){ return; } if (EVQ.play && Date.now() - EVQ.t0 >= 8000) evGoSlide(EVQ.slide + 1, true); }, 300); }
  if (!EVQ.kb){ EVQ.kb = true;
    document.addEventListener('keydown', e => { if (E.vue !== 'evaluations' || !EVQ.show || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); evGoSlide(EVQ.slide + (e.key === 'ArrowRight' ? 1 : -1), true); }
      else if (e.key === 'Escape' && EVQ.fs){ EVQ.fs = false; render(); } });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && EVQ.fs){ EVQ.fs = false; if (E.vue === 'evaluations') render(); } }); }
}
const riConf = s => /^\s*conf[ée]rence/i.test(String(s?.titre || s?.formation || '')) || s?.type === 'conference';
const riLib = s => riConf(s) ? 'post-conférence' : 'post-formation';
const riIso = x => /^\d{4}-\d\d-\d\d$/.test(x || '') ? x : '';
const riDj = x => { const d = pd(x); return d ? d.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'}) : ''; };
const riPeriode = (a, b) => !a ? '' : (!b || a === b ? 'du ' + riDj(a) : `du ${riDj(a)} au ${riDj(b)}`);
const riLast = sid => { const r = RI[sid]; if (!r) return null; const L = Object.entries(r.rep).map(([id, x]) => ({id, ...x})).filter(x => x && x.t).sort((a, b) => String(b.t).localeCompare(String(a.t))); return L.length ? {...L[0], n: L.length, doc: r} : null; };
const riAll = () => Object.keys(RI).map(sid => ({sid, r: riLast(sid)})).filter(x => x.r);
const riDh = x => { const d = new Date(x); return isNaN(d) ? '' : d.toLocaleString('fr-FR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}).replace(' ', ' à '); };
const rfHex = x => /^[a-f0-9]{16,64}$/.test(String(x || '')) ? String(x) : '';
const rfN = n => String(n ?? '').replace('.', ',');
const rfDe = sid => RF[sid] && +RF[sid].version > 0 ? RF[sid] : null;
const RF_L = {trans: 'Transmis au partenaire', conf: 'Conforme', corr: 'À corriger', val: 'À valider', bloc: "Rapport de l'intervenant à compléter", evals: 'Évaluations attendues', prep: 'En préparation', fini: 'Corrigé et final', depo: 'Version finale à cocher', prepa: 'Préparé', ret: 'Retiré'};
function rfEtat(sid, s, r){
  const f = rfDe(sid);
  if (s && s.rapport === 'Oui') return 'trans';
  { const z = RX.etat(sid); if (z) return z; } // version finale déposée par Loudmila, puis cochée
  if (f) return f.avis === 'conforme' ? 'conf' : f.avis === 'corriger' ? 'corr' : 'val';
  if (RF[sid]?.blocage) return 'bloc';
  if (!r) return '';
  return evStat(sid)?.n ? 'prep' : 'evals';
}
const rfAVal = () => Object.keys(RF).filter(k => { const s = S.find(x => x.id === k); return rfDe(k) && !ri2Test(k, s) && rfEtat(k, s, true) === 'val'; }).length;
// rubrique 2 seule : l'état de la version préparée, une fois la version finale déposée
const rfEtatIA = (sid, s, r) => { const e = rfEtat(sid, s, r), f = rfDe(sid); return f && ['fini', 'depo', 'trans'].includes(e) ? (RX.iaRetiree(sid) ? 'ret' : f.avis === 'conforme' ? 'conf' : f.avis === 'corriger' ? 'corr' : 'prepa') : e; };
const rxDe = x => ({sid: x.sid, trans: !!(x.s && x.s.rapport === 'Oui'), avis: (rfDe(x.sid) || {}).avis || ''});
function rfTuile(x){ // les deux rapports sur la tuile, chacun sa couleur
  const f = rfDe(x.sid), e = rfEtat(x.sid, x.s, x.r), a = x.r ? ri2Att(x.r.atteinte) : '';
  const int = x.r ? `<span class="jf-b int"><i>✓</i><span>Rapport de l'intervenant<small>reçu le ${esc(riDj(String(x.r.t).slice(0, 10)))}${a === 'oui' ? ' · objectifs atteints' : ''}</small></span></span>`
    : `<span class="jf-b jvide"><i>1</i><span>Rapport de l'intervenant<small>${x.etat === 'cours' ? 'attendu en fin de session' : 'pas encore reçu'}</small></span></span>`;
  const fin = f ? `<span class="jf-b fin"><i>✓</i><span>${['fini', 'depo', 'trans'].includes(e) ? 'Rapport final' : 'Rapport post-formation IA'} · ${esc(RF_L[e] || '')}<small>${rfN(f.taux)} % de satisfaction</small></span></span>`
    : e ? `<span class="jf-b jvide"><i>2</i><span>Rapport post-formation IA<small>${esc(RF_L[e])}</small></span></span>` : '';
  const tr = f ? `<span class="jf-tr"><span class="jf-ck${f.mailLe ? ' on' : ''}" aria-hidden="true">${f.mailLe ? '✓' : ''}</span><span>${f.mailLe ? 'Transmis à Loudmila et à Hafida' : 'Envoi à Loudmila et à Hafida en cours'}</span></span>` : '';
  return `<span class="jf-duo">${int}${fin}${tr}</span>`;
}
function rfOnglets(x){
  const f = rfDe(x.sid), e = rfEtatIA(x.sid, x.s, x.r), t = rfTab(x), z = RX.etat(x.sid);
  return `<div class="jf-tabs t3" role="group" aria-label="Choisir le rapport"><button type="button" class="jf-tab duo" data-rftab="duo" aria-pressed="${t === 'duo'}"><b>Les trois rubriques</b><span>ensemble</span></button><button type="button" class="jf-tab int" data-rftab="int" aria-pressed="${t === 'int'}"><b>1. Rapport en ligne de l'intervenant</b><span>${rfBloc(x.sid) ? 'À compléter' : x.r ? 'Reçu le ' + esc(riDj(String(x.r.t).slice(0, 10))) : 'Pas encore reçu'}</span></button>
    <button type="button" class="jf-tab fin" data-rftab="fin" aria-pressed="${t === 'fin'}"><b>2. Rapport post-formation IA</b><span>${RX.iaRetiree(x.sid) ? 'Retiré' : esc(e ? rfLib(x.sid, e) : 'Après le rapport de l\'intervenant')}${f && f.version > 1 ? ' · version ' + esc(f.version) : ''}</span></button>
    <button type="button" class="jf-tab def" data-rftab="def" aria-pressed="${t === 'def'}"><b>3. Rapport final</b><span>${z === 'fini' ? '✓ Corrigé et final' : z ? 'À cocher' : 'Version de Loudmila attendue'}</span></button></div>`;
}
const rfTab = x => RFV.tab || 'duo';
function rfPanneau(x){
  const f = rfDe(x.sid), s = x.s, e = rfEtatIA(x.sid, s, x.r), z = RX.etat(x.sid), own = rfJuge();
  if (!f){
    const m = e === 'bloc' ? esc(RF[x.sid].blocage) : e === 'trans' ? 'Ce dossier est déjà marqué « transmis au partenaire ». Aucun rapport final n\'est enregistré dans l\'application pour cette session.'
      : e === 'evals' ? 'Le rapport de l\'intervenant est bien reçu. Il manque les évaluations à chaud des participants : sans elles, le taux de satisfaction ne peut pas être calculé. Le rapport sera préparé dès leur arrivée.'
      : e === 'prep' ? 'Tout est reçu. Le rapport est préparé et contrôlé automatiquement, puis déposé ici et envoyé à Loudmila et à Hafida.'
      : 'Le rapport est préparé dès que l\'intervenant a rempli son rapport et que les participants ont répondu aux évaluations.';
    return `<div class="jf-pan"><h3>${esc(e ? RF_L[e] : 'Rapport à venir')}</h3><p>${m}</p></div>`;
  }
  if (RX.iaRetiree(x.sid)) return `<div class="jf-pan"><h3>Version retirée</h3>${RX.sousIA(rxDe(x))}</div>`;
  const li = (ok, t, d, c) => `<li class="${c || ''}"><span class="jf-ck${ok ? ' on' : ''}" aria-hidden="true">${ok ? '✓' : ''}</span><span>${t}${d ? `<small>${d}</small>` : ''}</span></li>`;
  const conf = f.avis === 'conforme', trans = s && s.rapport === 'Oui', cov = f.sid, pts = Array.isArray(f.points) ? f.points : [];
  const etapes = `<ul class="jf-st">${li(!!x.r, "Rapport de l'intervenant reçu", x.r ? 'le ' + esc(riDh(x.r.t)) : '')}${li(true, 'Rapport préparé et contrôlé', `le ${esc(riDh(f.faitLe))}${f.version > 1 ? ' · version ' + esc(f.version) : ''}`)}
    ${li(!!f.mailLe, f.mailLe ? 'Transmis à Loudmila et à Hafida' : 'Envoi à Loudmila et à Hafida en cours', f.mailLe ? 'par e-mail le ' + esc(riDh(f.mailLe)) : 'la case se coche dès que l\'e-mail est réellement parti', 'env')}
    ${li(conf || trans || !!z, conf ? 'Confirmé conforme' : f.avis === 'corriger' ? (rfAttRap(x.sid) ? "En attente d'un nouveau rapport" : 'Correction demandée') : trans || z ? 'Relu' : 'À confirmer par Loudmila ou Hafida', f.avisLe ? `${rfAttRap(x.sid) ? '' : 'par ' + esc(f.avisPar) + ' '}le ${esc(riDh(f.avisLe))}` : '')}</ul>`;
  let av = '';
  if (trans || z) av = '';
  else if (f.avis === 'corriger') av = `<div class="jf-av"><h4>${rfAttRap(x.sid) ? "En attente d'un nouveau rapport" : 'Correction demandée'}</h4><p>${ri2Txt(f.avisNote)}</p>${rfAttRap(x.sid) ? '' : '<p class="note">Une nouvelle version est préparée, contrôlée, puis envoyée à Loudmila et à Hafida.</p>'}${own ? '<button type="button" class="jbtn sm alt" data-rfavis="">Annuler la demande</button>' : ''}</div>`;
  else if (conf) av = `<div class="jf-av"><h4>Relecture faite : conforme</h4><p>Il reste à déposer la version finale : importer le PDF corrigé, ou garder cette version telle quelle.</p>${own ? `<div class="ev2-acts"><button type="button" class="jbtn sm" data-rfx="ouvrir" data-sid="${esc(x.sid)}" data-dsrv="1">Déposer le rapport final</button><button type="button" class="jbtn sm alt" data-rfavis="">Revenir sur ma décision</button></div>` : ''}</div>`;
  else if (own) av = `<div class="jf-av"><h4>Ce rapport convient-il ?</h4>${RFV.corr ? `<label for="jf-note">Que faut-il corriger ?</label><textarea id="jf-note" maxlength="2000">${esc(RFV.note)}</textarea><div class="ev2-acts"><button type="button" class="jbtn sm" id="jf-corr-ok">Demander la correction</button><button type="button" class="jbtn sm alt" id="jf-corr-x">Annuler</button></div>`
    : '<div class="ev2-acts"><button type="button" class="jbtn" data-rfavis="conforme">✓ Conforme</button><button type="button" class="jbtn alt" id="jf-corr">✎ À corriger</button></div>'}</div>`;
  return `<div class="jf-pan"><div class="jf-g"><div>${cov ? `<button type="button" class="jf-cov" data-rflire="${esc(x.sid)}" aria-label="Lire le rapport final"><img data-cov="${esc(cov)}" alt="Couverture du rapport final"></button>` : ''}
      <div class="ev2-acts"><button type="button" class="jbtn" data-rflire="${esc(x.sid)}">👁 Lire le rapport</button><button type="button" class="jbtn alt" data-rfdl="${esc(x.sid)}">⇩ Télécharger le PDF</button></div>
      ${pts.length ? `<h4 style="margin:12px 0 0">À vérifier en priorité</h4><ul class="jf-pts">${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div>
    <div><h3>Rapport post-${f.type === 'conference' ? 'conférence' : 'formation'}</h3><p class="note">${rfN(f.taux)} % de satisfaction · ${rfN(f.moy)} / 5 · ${esc(f.evals)} évaluations · ${esc(f.pages)} pages</p>${etapes}${av}${RX.sousIA(rxDe(x))}</div></div></div>`;
}
function bindRf(on, x){
  on('[data-rftab]', b => { RFV.tab = b.dataset.rftab; render(); });
  on('[data-rfavis]', b => rfAvis(x.sid, b.dataset.rfavis, ''));
  { const n = document.getElementById('jf-note'); if (n) n.addEventListener('input', () => { RFV.note = n.value; }); }
  on('#jf-corr', () => { RFV.corr = true; RFV.note = ''; render(); document.getElementById('jf-note')?.focus(); });
  on('#jf-corr-x', () => { RFV.corr = false; render(); });
  on('#jf-corr-ok', () => rfAvis(x.sid, 'corriger', document.getElementById('jf-note')?.value));
}
const rfBloc = sid => RF[sid] && !(+RF[sid].version > 0) && RF[sid].blocage ? String(RF[sid].blocage) : ''; // réponses reçues, mais pas celles de l'intervenant
const rfAttRap = sid => { const f = rfDe(sid); return !!f && f.avis === 'corriger' && f.avisPar === 'EVIDENCIA'; }; // l'intervenant refait son rapport
const rfLib = (sid, e) => rfAttRap(sid) && e === 'corr' ? "En attente d'un nouveau rapport" : RF_L[e] || '';
const RF_RUB = ['objectifs', 'atteinte', 'ateliers', 'approche', 'outils', 'qcm', 'commentaires', 'recommandations'];
const rfRub = r => RF_RUB.filter(k => ['atteinte', 'qcm'].includes(k) ? String(r[k] || '').trim() : ri2Ok(r[k])).length;
const rfCourt = (v, n) => { const t = String(v || '').replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
const rfPhr = v => ri2Ok(v) && String(v).trim().length > 14;
function rfDocInt(x){
  const r = x.r, bl = rfBloc(x.sid), sid = esc(x.sid), a = r ? ri2Att(r.atteinte) : '';
  const tete = (p, c) => `<div class="jf-dh"><i>1</i><b>Rapport en ligne de l'intervenant</b><span class="jf-pl ${c || ''}">${p}</span></div>`;
  if (bl) return `<section class="jf-doc int">${tete('À compléter', 'att')}<div class="jf-db"><p>${esc(bl)}</p></div><div class="jf-da"><button type="button" class="jbtn sm alt" data-rilire="${sid}">Voir les réponses reçues</button></div></section>`;
  const cite = rfPhr(r.commentaires) ? r.commentaires : rfPhr(r.recommandations) ? r.recommandations : '', n = rfRub(r);
  return `<section class="jf-doc int">${tete('Reçu le ' + esc(riDj(String(r.t).slice(0, 10))))}<div class="jf-db"><ul class="jf-fx"><li><b>${a === 'oui' ? 'Oui' : a === 'partie' ? 'En partie' : a === 'non' ? 'Non' : '—'}</b><span>objectifs atteints</span></li><li><b>${/^oui/i.test(String(r.qcm || '')) ? 'Oui' : r.qcm ? esc(rfCourt(r.qcm, 12)) : '—'}</b><span>QCM de fin</span></li><li><b>${n} / 8</b><span>rubriques remplies</span></li></ul>
    ${cite ? `<blockquote>${esc(rfCourt(cite, 190))}</blockquote>` : '<p class="note">L\'intervenant n\'a pas laissé de commentaire.</p>'}</div>
    <div class="jf-da"><button type="button" class="jbtn sm sky" data-rilire="${sid}">👁 Lire</button><button type="button" class="jbtn sm alt" data-ridl="${sid}">⇩ PDF</button></div></section>`;
}
function rfDocFin(x){
  const f = rfDe(x.sid), e = rfEtatIA(x.sid, x.s, x.r), sid = esc(x.sid), l = esc(rfLib(x.sid, e));
  const tete = (p, c) => `<div class="jf-dh"><i>2</i><b>Rapport post-formation IA</b><span class="jf-pl ${c || ''}">${p}</span></div>`;
  if (!f){
    const m = e === 'trans' ? "Dossier déjà transmis au partenaire. Aucun rapport final n'est enregistré ici pour cette session."
      : e === 'evals' ? "Il manque les évaluations à chaud des participants. Le rapport sera préparé dès leur arrivée."
      : e === 'prep' ? 'Tout est reçu : le rapport est en préparation.' : "Il sera conçu dès que l'intervenant aura rempli son propre rapport.";
    return `<section class="jf-doc fin jvide">${tete(l || 'À venir', 'att')}<div class="jf-db"><p>${m}</p></div></section>`;
  }
  if (RX.iaRetiree(x.sid)) return `<section class="jf-doc fin jvide">${tete('Retiré', 'att')}<div class="jf-db">${RX.sousIA(rxDe(x))}</div></section>`;
  const cov = f.sid;
  return `<section class="jf-doc fin">${tete(l, e === 'val' ? 'val' : e === 'corr' ? 'att' : '')}<div class="jf-db jf-dbf">${cov ? `<button type="button" class="jf-cov" data-rflire="${sid}" aria-label="Lire le rapport final ${esc(x.client || '')}"><img data-cov="${esc(cov)}" alt="" loading="lazy"></button>` : ''}
    <div><ul class="jf-fx"><li><b>${rfN(f.taux)} %</b><span>de satisfaction</span></li><li><b>${esc(f.pages)}</b><span>pages</span></li></ul><span class="jf-tr"><span class="jf-ck${f.mailLe ? ' on' : ''}" aria-hidden="true">${f.mailLe ? '✓' : ''}</span><span>${f.mailLe ? 'Transmis à Loudmila et à Hafida' : 'Envoi à Loudmila et à Hafida en cours'}</span></span></div></div>
    ${rfAttRap(x.sid) ? '<p class="jf-al">Ne pas transmettre cette version au partenaire.</p>' : ''}
    <div class="jf-da"><button type="button" class="jbtn sm" data-rflire="${sid}">👁 Lire</button><button type="button" class="jbtn sm alt" data-rfdl="${sid}">⇩ PDF</button>${e === 'val' && rfJuge() ? `<button type="button" class="jbtn sm alt" data-rfvoir="${sid}">Donner mon avis</button>` : ''}</div></section>`;
}
function rfDossier(x){
  return `<article class="jf-dos${x.nw ? ' nw' : ''}" aria-label="${esc((x.client || '') + ' · ' + (x.titre || ''))}"><header><span class="jf-dl">${evLg(x.client)}</span><div><h3>${esc(x.titre || 'Session')}</h3><p class="note">${esc(x.client || '')} · ${esc(x.dates || '')} · ${esc(x.form || 'intervenant à préciser')}${x.test ? ' · session de test' : ''}${x.nw ? ' · <b>nouveau</b>' : ''}</p></div><button type="button" class="jbtn sm alt" data-ri2sel="${esc(x.sid)}">Ouvrir le dossier ›</button></header><div class="jf-d2">${rfDocInt(x)}${rfDocFin(x)}${RX.carte(rxDe(x))}</div></article>`;
}
function rfCorps(x, corps){ // fiche d'une session : les deux rapports côte à côte, ou un seul en pleine largeur
  const bl = rfBloc(x.sid), int = (bl ? `<p class="jf-al">${esc(bl)}</p>` : '') + corps;
  const t = rfTab(x);
  if (t === 'int') return int; if (t === 'fin') return rfPanneau(x); if (t === 'def') return RX.panneau(rxDe(x));
  return `<div class="jf-cote"><section aria-label="Rapport en ligne de l'intervenant"><h3 class="jf-ct int">1. Rapport en ligne de l'intervenant</h3>${int}</section><div class="rx-pile"><section aria-label="Rapport post-formation IA"><h3 class="jf-ct fin">2. Rapport post-formation IA</h3>${rfPanneau(x)}</section><section aria-label="Rapport final"><h3 class="jf-ct def">3. Rapport final</h3>${RX.panneau(rxDe(x))}</section></div></div>`;
}
const RI2 = {sel: '', cli: '', etat: '', tests: false};
const RI2_ETATS = {recu: ['Dossiers des sessions terminées', '1. Rapport en ligne de l\'intervenant · 2. Rapport post-formation IA · 3. Rapport final corrigé par Loudmila'], cours: ['Sessions en cours', 'Le rapport est attendu à la fin de la session'],
  attente: ['En attente', 'Lien du rapport envoyé, session terminée depuis moins de 30 jours, rapport pas encore reçu']};
const RI2_LAB = {recu: 'Reçu', cours: 'En cours', attente: 'En attente'};
const RI2_VU = 'ev-rapports-vu', evVuKey = 'ev-evals-vu';
const repere = k => { let x = ''; try { x = localStorage.getItem(k + ':' + E.profil.cle) || ''; } catch (e) {} const c = iso(coupure()); return x > c ? x : c; };
const evVu = () => repere(evVuKey), ri2Vu = () => repere(RI2_VU);
function evNb(){ const vu = evVu(); let n = 0; for (const k in EVAL){ for (const id in EVAL[k].rep){ if (String(EVAL[k].rep[id].t) > vu) n++; } } return n; }
const ri2Test = (sid, s) => typeof evIsTest === 'function' ? evIsTest(sid, s) : /^TEST/i.test(sid || '');
const ri2New = () => riAll().filter(x => String(x.r.t) > ri2Vu() && !ri2Test(x.sid, S.find(y => y.id === x.sid))).length;
function ri2List(){
  const t = ymd(today()), t30 = ymd(addD(today(), -30)), vu = ri2Vu(), out = [], has = new Set();
  for (const {sid, r} of riAll()){ const s = S.find(x => x.id === sid), d = r.doc || {};
    out.push({sid, s, r, etat: 'recu', test: ri2Test(sid, s), client: s ? s.client : d.client, titre: s ? s.titre : d.formation, form: s ? s.formateur : d.formateur,
      dates: riPeriode(r.d1 || d.debut || s?.debut, r.d2 || d.fin || s?.fin || s?.debut), nw: String(r.t) > vu}); has.add(sid); }
  for (const s of S){ if (has.has(s.id) || !s.debut || ['Annulée', 'Reportée'].includes(s.statut) || s.form === 'N/A' || /MBA/i.test(s.client || '')) continue;
    const deb = s.debut, fin = s.fin || deb; let etat = '';
    if (deb <= t && fin >= t) etat = 'cours'; else if (fin < t && fin >= t30 && (s.rpenv || s.j7env)) etat = 'attente'; // seulement si le lien du rapport a bien été envoyé
    if (etat) out.push({sid: s.id, s, r: null, etat, test: ri2Test(s.id, s), client: s.client, titre: s.titre, form: s.formateur, dates: riPeriode(deb, fin), nw: false}); }
  const ord = {recu: 0, cours: 1, attente: 2};
  return out.sort((a, b) => ord[a.etat] - ord[b.etat] || (a.etat === 'recu' ? String(b.r.t).localeCompare(String(a.r.t)) : String(b.s?.fin || b.s?.debut).localeCompare(String(a.s?.fin || a.s?.debut))));
}
const ri2Vis = L => L.filter(x => RI2.tests || !x.test);
const ri2Ok = v => { const x = String(v || '').trim(); return x && !/^(ras|r\.a\.s\.?|néant|neant|\/|-|\.|non|n\/a)$/i.test(x); };
const ri2Att = v => { const x = String(v || '').toLowerCase(); return x.startsWith('oui') ? 'oui' : x.includes('partie') ? 'partie' : x.startsWith('non') ? 'non' : ''; };
function ri2Txt(v){ // texte de l'intervenant : retours à la ligne gardés, liens http(s) cliquables
  return esc(String(v || '').trim()).replace(/https?:\/\/[^\s<>"']+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`).replace(/\n/g, '<br>'); }
function ri2Tile(x){
  const ft = rfTuile(x);
  return `<button type="button" class="ev2-tile ri2-tile ${x.etat === 'recu' ? 'res' : x.etat === 'attente' ? 'relance' : 'cours'}${x.nw ? ' nw' : ''}" data-ri2sel="${esc(x.sid)}" aria-label="${esc((x.client || '') + ' · ' + (x.titre || ''))}">
    <span class="ev2-st ${x.etat === 'recu' ? 'res' : x.etat === 'attente' ? 'relance' : 'cours'}">${x.nw ? 'Nouveau' : RI2_LAB[x.etat]}</span>${x.test ? '<span class="ev2-test">Test</span>' : ''}
    <span class="ev2-tl">${evLg(x.client)}</span>
    <span class="ev2-bd"><b class="ev2-ti">${esc(x.titre || 'Session')}</b><span class="note">${esc(x.client || '')} · ${esc(x.dates || '')}</span><span class="note">${esc(x.form || 'intervenant à préciser')}</span><span class="ev2-ft">${ft}</span></span></button>`;
}
function ri2Grid(L){
  const V = ri2Vis(L), R = V.filter(x => x.etat === 'recu'), nT = L.filter(x => x.test).length;
  const clis = [...new Map(V.map(x => [evCliKey(x), x])).values()].sort((a, b) => String(a.client).localeCompare(String(b.client)));
  const F = V.filter(x => (!RI2.cli || evCliKey(x) === RI2.cli) && (!RI2.etat || (RI2.etat === 'val' ? !!rfDe(x.sid) && rfEtat(x.sid, x.s, x.r) === 'val' : RI2.etat === 'fini' ? rfEtat(x.sid, x.s, x.r) === 'fini' : x.etat === RI2.etat)));
  const groups = Object.keys(RI2_ETATS).map(k => [k, F.filter(x => x.etat === k)]).filter(g => g[1].length);
  const nAtt = V.filter(x => x.etat === 'attente').length, nNew = R.filter(x => x.nw).length, nVal = V.filter(x => rfDe(x.sid) && rfEtat(x.sid, x.s, x.r) === 'val').length;
  const RI = R.filter(x => !rfBloc(x.sid)), nFin = R.filter(x => rfDe(x.sid)).length, nDef = R.filter(x => rfEtat(x.sid, x.s, x.r) === 'fini').length, nInc = R.filter(x => rfEtat(x.sid, x.s, x.r) !== 'trans' && (!rfDe(x.sid) || rfAttRap(x.sid))).length;
  return `<div class="ev2-kpi"><div><b>${RI.length}</b><span>rapport${RI.length > 1 ? 's' : ''} d'intervenants reçu${RI.length > 1 ? 's' : ''}</span></div>
    <div><b>${nFin}</b><span>rapport${nFin > 1 ? 's' : ''} IA préparé${nFin > 1 ? 's' : ''}</span></div><div><b>${nDef}</b><span>prêt${nDef > 1 ? 's' : ''} pour le client</span></div><div class="${nVal ? 'new' : ''}"><b>${nVal}</b><span>à valider</span></div><div class="${nInc ? 'hot' : ''}"><b>${nInc}</b><span>dossier${nInc > 1 ? 's' : ''} à compléter</span></div>
    ${nAtt ? `<div class="hot"><b>${nAtt}</b><span>rapport${nAtt > 1 ? 's' : ''} attendu${nAtt > 1 ? 's' : ''}</span></div>` : ''}${nNew ? `<div class="new"><b>${nNew}</b><span>nouveau${nNew > 1 ? 'x' : ''}</span></div>` : ''}</div>
  <div class="ev2-chips" role="group" aria-label="Filtrer par client"><button type="button" class="ev2-chip" data-ri2cli="" aria-pressed="${!RI2.cli}">Tous les clients <small>${V.length}</small></button>
    ${clis.map(x => { const k = evCliKey(x); return `<button type="button" class="ev2-chip" data-ri2cli="${esc(k)}" aria-pressed="${RI2.cli === k}">${evLg(x.client, 's')}${esc(String(x.client || '').slice(0, 26))} <small>${V.filter(y => evCliKey(y) === k).length}</small></button>`; }).join('')}</div>
  <div class="ev2-seg" role="group" aria-label="Filtrer par état"><button type="button" data-ri2etat="" aria-pressed="${!RI2.etat}">Tous</button>${Object.keys(RI2_ETATS).map(k => `<button type="button" data-ri2etat="${k}" aria-pressed="${RI2.etat === k}">${RI2_ETATS[k][0]} (${V.filter(x => x.etat === k).length})</button>`).join('')}<button type="button" data-ri2etat="val" aria-pressed="${RI2.etat === 'val'}">Rapports IA à valider (${nVal})</button><button type="button" data-ri2etat="fini" aria-pressed="${RI2.etat === 'fini'}">Prêts pour le client (${nDef})</button>
    ${nT ? `<button type="button" class="ev2-tg" data-ri2tests="1" aria-pressed="${RI2.tests}">${RI2.tests ? 'Masquer' : 'Afficher'} les tests (${nT})</button>` : ''}</div>
  ${groups.length ? groups.map(([k, l]) => `<div class="ev2-grp"><h3>${RI2_ETATS[k][0]}</h3><span class="note">${RI2_ETATS[k][1]}</span></div>${k === 'recu' ? `<div class="jf-list">${l.map(rfDossier).join('')}</div>` : `<div class="ev2-grid">${l.map(ri2Tile).join('')}</div>`}`).join('')
    : '<div class="card ev2-box"><p>Aucune session pour ce filtre.</p></div>'}`;
}
function ri2Detail(L, x){
  const V = ri2Vis(L), i = V.findIndex(y => y.sid === x.sid), prev = V[i - 1], next = V[i + 1], s = x.s, own = ROLE?.own;
  const nav = `<div class="ev2-nav"><button type="button" class="jbtn sm alt" id="ri2-all">← Toutes les sessions</button><span class="sp"></span>
    <button type="button" class="jbtn sm alt" ${prev ? `data-ri2sel="${esc(prev.sid)}"` : 'disabled'} aria-label="Session précédente">‹ Précédente</button>${i >= 0 ? `<span class="note">${i + 1} / ${V.length}</span>` : ''}
    <button type="button" class="jbtn sm alt" ${next ? `data-ri2sel="${esc(next.sid)}"` : 'disabled'} aria-label="Session suivante">Suivante ›</button></div>`;
  const r = x.r, lib = riLib(s || r?.doc || {}), a = r ? ri2Att(r.atteinte) : '';
  const hero = `<div class="ev2-hero"><div class="ev2-hl">${evLg(x.client, 'xl')}</div><div><div class="ri2-k">Rapport ${esc(lib)}</div><h2>${esc(x.titre || 'Session')}</h2>
    <div class="ev2-hm">${esc(x.client || '')} · ${esc(x.dates || '')} · ${esc(x.form || 'intervenant à préciser')}${x.test ? ' · session de test' : ''}</div>
    <div class="ev2-hk">${r ? `<div><b>${a === 'oui' ? 'Oui' : a === 'partie' ? 'En partie' : a === 'non' ? 'Non' : '—'}</b><span>objectifs atteints</span></div><div><b>${/^oui/i.test(String(r.qcm || '')) ? 'Oui' : r.qcm ? esc(r.qcm) : '—'}</b><span>QCM de fin</span></div>
      <div><b>${esc(riDj(String(r.t).slice(0, 10)))}</b><span>reçu le${r.n > 1 ? ` · ${r.n} versions` : ''}</span></div>` : `<div><b>${RI2_LAB[x.etat]}</b><span>rapport</span></div>`}</div></div></div>`;
  const ev = typeof EVAL !== 'undefined' && EVAL[x.sid] && typeof evGo === 'function';
  const acts = `<div class="ev2-acts">${r ? '<button type="button" class="jbtn sm" id="ri2-dl">⇩ Télécharger le PDF</button>' : ''}${r && s && rfEtat(x.sid, s, r) !== 'conf' ? '<span data-trans="1"></span>' : ''}
    ${ev ? '<button type="button" class="jbtn sm alt" id="ri2-ev">📊 Voir les évaluations de la session</button>' : ''}${s ? `<button type="button" class="jbtn sm alt" data-open="${esc(x.sid)}">Ouvrir la fiche session</button>` : ''}</div>`;
  if (rfTab(x) === 'fin') return nav + hero + rfOnglets(x) + rfPanneau(x);
  if (!r){
    const msg = x.etat === 'cours' ? `La session est en cours. L'intervenant a reçu le lien de son rapport avec l'e-mail J-7${s?.rpenv ? ', puis à nouveau le ' + esc(fd(s.rpenv)) : ''}. Le rapport s'affichera ici dès qu'il l'aura rempli.`
      : `La session s'est terminée le ${esc(fd(s?.fin || s?.debut))}. ${s?.rpenv ? 'Le lien du rapport a été envoyé le ' + esc(fd(s.rpenv)) + '.' : 'Aucun envoi du lien n\'est enregistré.'} Le rapport s'affichera ici dès que l'intervenant l'aura rempli.`;
    return nav + hero + rfOnglets(x) + rfCorps(x, `<div class="card ev2-box"><h3>${x.etat === 'cours' ? 'Rapport attendu' : 'Rapport pas encore reçu'}</h3><p>${msg}</p>
      <div class="ev2-acts"><span data-relance="1"></span>${s ? `<button type="button" class="jbtn sm alt" data-open="${esc(x.sid)}">Ouvrir la fiche session</button>` : ''}</div></div>`);
  }
  const ligne = (n, l, v, cls) => `<div class="ri2-l${cls ? ' ' + cls : ''}"><span class="ri2-n">${n}</span><div><h4>${esc(l)}</h4>${ri2Ok(v) ? `<p>${ri2Txt(v)}</p>` : '<p class="note">Non renseigné</p>'}</div></div>`;
  const vers = r.n > 1 ? `<p class="note">${r.n} versions reçues : la plus récente est affichée (reçue le ${esc(new Date(r.t).toLocaleString('fr-FR', {day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit'}))}).</p>` : '';
  return nav + hero + rfOnglets(x) + rfCorps(x, acts + (rfBloc(x.sid) ? '' : vers) + `<div class="ri2-cols">
    <div class="card ev2-box"><h3>1. Le déroulement</h3>
      ${ligne(1, 'Objectifs pédagogiques', r.objectifs)}
      <div class="ri2-l"><span class="ri2-n">2</span><div><h4>Objectifs atteints ?</h4><p><span class="ri2-at ${a}">${a === 'oui' ? '✓ Oui' : a === 'partie' ? '◐ En partie' : a === 'non' ? '✕ Non' : 'Non renseigné'}</span></p></div></div>
      ${ligne(3, 'Ateliers et mises en pratique', r.ateliers)}${ligne(4, 'Approche pédagogique', r.approche)}${ligne(5, 'Outils et matériel mobilisés', r.outils)}
      <div class="ri2-l"><span class="ri2-n">6</span><div><h4>QCM ou quiz de fin</h4><p>${/^oui/i.test(String(r.qcm || '')) ? '✓ Oui' : r.qcm ? esc(r.qcm) : 'Non renseigné'}${ri2Ok(r.qcm_detail) ? ' · ' + ri2Txt(r.qcm_detail) : ''}</p></div></div></div>
    <div class="card ev2-box"><h3>2. L'analyse de l'intervenant</h3>
      ${ligne(7, 'Remarques et commentaires', r.commentaires)}${ligne(8, 'Recommandations pour la suite', r.recommandations, 'reco')}
      <p class="note" style="margin-top:14px">Réf. ${esc(x.sid)} · dates déclarées : ${esc(riPeriode(r.d1, r.d2) || '—')}${r.nj ? ' · ' + esc(r.nj) + ' j' : ''}${r.mail ? ' · transmis à Loudmila par e-mail' : ''}</p></div></div>`);
}
function vRapi(){
  const L = ri2List(), x = RI2.sel ? L.find(y => y.sid === RI2.sel) : null; if (RI2.sel && !x) RI2.sel = '';
  const body = x ? ri2Detail(L, x) : ri2Grid(L), nNew = ri2New();
  return `<div class="ev2 ri2"><div class="hd"><h1>Rapport post-formation</h1><p class="note">Un dossier par session : en bleu ciel, le rapport en ligne rempli par l'intervenant ; en bleu nuit, la version préparée automatiquement ; en bleu gauloise, le rapport final corrigé par Loudmila. ${ROLE?.own ? 'Les rapports remplis en ligne arrivent ici automatiquement.' : 'Mise à jour automatique depuis le compte de la direction.'}</p>
    ${x ? '' : `<div class="ev2-acts">${ROLE?.own ? '<button type="button" class="jbtn sm alt" id="ri2-sync">↻ Vérifier maintenant</button>' : ''}${nNew ? `<button type="button" class="jbtn sm alt" id="ri2-vu">✓ Marquer les ${nNew} nouveau${nNew > 1 ? 'x' : ''} comme lu${nNew > 1 ? 's' : ''}</button>` : ''}</div>`}</div>${body}</div>`;
}
function bindRi2(m){
  if (E.vue !== 'rapports') return;
  const on = (sel, f) => m.querySelectorAll(sel).forEach(x => x.addEventListener('click', ev => { ev.stopPropagation(); f(x, ev); }));
  on('[data-ri2sel]', x => { RI2.sel = x.dataset.ri2sel; RFV.tab = ''; RFV.corr = false; render(); window.scrollTo(0, 0); });
  on('[data-ri2cli]', x => { RI2.cli = x.dataset.ri2cli; render(); });
  on('[data-ri2etat]', x => { RI2.etat = x.dataset.ri2etat; render(); });
  on('[data-ri2tests]', () => { RI2.tests = !RI2.tests; render(); });
  on('#ri2-all', () => { RI2.sel = ''; render(); });
  on('#ri2-sync', () => riSync(true));
  on('#ri2-vu', () => { try { localStorage.setItem(RI2_VU + ':' + E.profil.cle, new Date().toISOString()); } catch(e){} render(); });
  const x = RI2.sel ? ri2List().find(y => y.sid === RI2.sel) : null; if (!x) return; bindRf(on, x);
  on('#ri2-dl', () => { if (x.r) riDownload(x.s || {id: x.sid, client: x.client, titre: x.titre, formateur: x.form}, x.r); });
  on('#ri2-ev', () => evGo(x.sid));
}
    // ==== FIN DU CODE REPRIS ====
    // --- navigation : chaque dossier ouvert est une étape, « ← Retour » y revient
    const etat = () => ({ ev: EVQ.sel || '', show: !!EVQ.show, ri: RI2.sel || '', tab: RFV.tab });
    const remettre = x => { x = x || {}; EVQ.sel = x.ev || ''; EVQ.show = !!x.show; RI2.sel = x.ri || ''; RFV.tab = x.tab || ''; RFV.corr = false; };
    const evGo = sid => { empiler(); fermerPanneau(); remettre({ ev: sid }); EVQ.tab = 'sug'; aller('evaluations', null, true); };
    const ri2Go = (sid, tab) => { const t = tab === undefined ? RFV.tab : tab; empiler(); fermerPanneau(); remettre({ ri: sid, tab: t }); aller('rapports', null, true); };
    function render() { const v = E.vue; if (v !== 'evaluations' && v !== 'rapports') return; const y = scrollY; vue(vider($('contenu')), v); lateral(); window.scrollTo(0, y); }
    // --- pages du rapport final (PDF lu dans la base, réservé au module Rapports)
    const octets = {};
    const rfOctets = f => octets[f.sid + ':' + f.version] = octets[f.sid + ':' + f.version] || api('p_rapfinal_pdf?select=nom,data&sid=eq.' + encodeURIComponent(f.sid) + '&version=eq.' + f.version).then(([x]) => { if (!x) throw new Error('introuvable'); return x; }).catch(e => { delete octets[f.sid + ':' + f.version]; throw e; });
    const couv = {};
    async function couverture(sid) { const f = rfDe(sid); if (!f) return ''; const k = sid + ':' + f.version; if (couv[k]) return couv[k];
      const [x] = await api('p_complements?select=data&genre=eq.couverture&sid=eq.' + encodeURIComponent(sid) + '&version=eq.' + f.version).catch(() => []);
      if (x && /^data:image\/jpeg;base64,/.test(x.data.img || '')) return couv[k] = x.data.img;
      const p = await rfOctets(f), P = await APD.pages('data:application/pdf;base64,' + p.data, 'application/pdf', p.nom, 1, 620); return couv[k] = [].concat(P.pages || P)[0]; }
    async function rfTelecharger(sid) { const f = (E.rf || []).find(x => x.sid === sid && x.version > 0); if (f) { toast('Préparation du téléchargement…'); await rfPdf(f); } }
    async function rfLire(sid, fich) { // fich : version finale importée par Loudmila
      const f = fich ? { ...(rfDe(sid) || {}), client: '', titre: fich.nom } : rfDe(sid); if (!f) return; const av = document.getElementById('jf-lec'); if (av) av.remove();
      const z = h('div', { class: 'pg', tabindex: '0' }, h('p', {}, 'Ouverture du rapport…')), ferme = () => { o.remove(); document.removeEventListener('keydown', echap, true); }, echap = e => { if (e.key === 'Escape') { e.stopPropagation(); ferme(); } };
      const bf = h('button', { type: 'button', class: 'jbtn sm alt', id: 'jf-fermer', onclick: ferme }, '← Retour');
      const o = h('div', { id: 'jf-lec', class: 'jm', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Rapport final' }, h('header', {}, bf, h('b', {}, [f.client, f.titre].filter(Boolean).join(' · ')), h('button', { type: 'button', class: 'jbtn sm sky', onclick: () => fich ? RX.dlFinal(sid) : rfTelecharger(sid) }, '⇩ Télécharger')), z);
      document.body.append(o); document.addEventListener('keydown', echap, true); bf.focus();
      try { const p = fich ? { nom: fich.nom } : await rfOctets(f), P = await APD.pages(fich ? await rxData(fich) : 'data:application/pdf;base64,' + p.data, 'application/pdf', p.nom, 80, 1500), L = [].concat(P.pages || P); vider(z); L.forEach((u, i) => z.append(h('img', { src: u, alt: 'Page ' + (i + 1) + ' sur ' + L.length }))); if (!L.length) throw new Error('vide'); }
      catch (e) { vider(z).append(h('p', {}, 'La lecture à l\'écran n\'est pas possible pour le moment. Utilisez « Télécharger ».')); }
    }
    async function rfAvis(sid, avis, note) {
      const f = (E.rf || []).find(x => x.sid === sid); note = String(note || '').trim().slice(0, 2000); if (!f || !rfJuge() || RFV.busy) return; if (avis === 'corriger' && note.length < 3) return toast('Précisez ce qui est à corriger.');
      RFV.busy = true;
      try { const x = await api('rpc/rapfinal_avis', { method: 'POST', body: JSON.stringify({ p_sid: sid, p_version: f.version, p_avis: avis, p_note: note }) }); E.rf = E.rf.map(y => y.sid === sid ? Object.assign({}, y, x) : y); RFV.corr = false; RFV.note = ''; toast(avis === 'conforme' ? 'Rapport confirmé conforme.' : avis ? 'C\'est noté : une nouvelle version sera préparée.' : 'Décision annulée.'); }
      catch (e) { toast('Échec : ' + e.message); }
      RFV.busy = false; render();
    }
    const riDownload = (s, r) => pdfRapport(r._r), evPdf = sid => pdfEval(sid);
    const evSync = () => relire(), riSync = () => relire();
    async function relire() { if (EVQ.busy) return; EVQ.busy = true; const n = (E.evals || []).length, m = (E.rapports || []).length; render(); try { await charger(); const a = E.evals.length - n, b = E.rapports.length - m; toast(a > 0 || b > 0 ? [a > 0 ? a + ' évaluation(s)' : '', b > 0 ? b + ' rapport(s)' : ''].filter(Boolean).join(' et ') + ' de plus.' : 'Tout est à jour.'); } catch (e) { toast('Lecture impossible : ' + e.message); } EVQ.busy = false; EVQ.last = new Date().toISOString(); render(); }
    const toutVu = p => marquerLu(nouveautes().filter(n => p.some(x => n.nid.startsWith(x))).map(n => n.nid)).then(lateral).catch(() => {});
    // --- affichage : la politique de sécurité du site refuse les styles écrits dans le HTML, ils sont donc posés un par un
    function vue(c, v) {
      lire(); if (!EVQ.last) EVQ.last = new Date().toISOString();
      const sel = v === 'evaluations' ? EVQ.sel : RI2.sel, z = h('div', { class: 'jm' });
      z.innerHTML = (v === 'evaluations' ? vEvals() : vRapi()).replace(/ style="/g, ' data-st="'); z.querySelectorAll('[data-st]').forEach(e => { e.style.cssText = e.dataset.st; e.removeAttribute('data-st'); });
      ajout(c, h('div', { class: 'fil' }, boutonRetour(), h('span', {}, 'Formation continue › ', h('b', {}, v === 'evaluations' ? 'Évaluations à chaud' : 'Rapport post-formation'))), z);
      const s0 = sel ? sessionDe(sel) : null;
      z.querySelectorAll('[data-trans]').forEach(e => { const b = s0 && boutonTransmis(s0); if (b) e.replaceWith(b); else e.remove(); });
      z.querySelectorAll('[data-relance]').forEach(e => { const L = s0 && dansPerim(s0) ? [boutonMarquer(s0, 'rp'), h('button', { type: 'button', class: 'jbtn sm sky', onclick: () => renvoyer(s0, 'rp') }, s0.data.rpenv ? '↻ Relancer l\'intervenant' : '↻ Envoyer le lien')].filter(Boolean) : []; e.replaceWith(...L); });
      z.querySelectorAll('[data-evx]').forEach(e => { e.replaceWith(...[EVAL[sel] ? h('button', { type: 'button', class: 'jbtn sm alt', onclick: () => csvEval(sel) }, '⇩ Excel') : null, s0 && peutRenvoyer(s0, 'ev') ? h('button', { type: 'button', class: 'jbtn sm alt', onclick: () => renvoyer(s0, 'ev') }, '↻ Renvoyer le QR à l\'intervenant') : null].filter(Boolean)); });
      const ob = new IntersectionObserver(L => L.forEach(x => { if (!x.isIntersecting) return; ob.unobserve(x.target); couverture(x.target.dataset.cov).then(u => { if (u) x.target.src = u; }).catch(() => x.target.closest('.jf-cov').remove()); }), { rootMargin: '300px' });
      z.querySelectorAll('[data-cov]').forEach(i => ob.observe(i));
      z.addEventListener('click', e => { const t = e.target.closest('[data-rflire],[data-rfdl],[data-rfvoir],[data-rilire],[data-ridl],[data-open]'); if (!t || !z.contains(t)) return; e.preventDefault(); e.stopPropagation(); const d = t.dataset;
        if (d.rflire) rfLire(d.rflire); else if (d.rfdl) rfTelecharger(d.rfdl); else if (d.rfvoir) ri2Go(d.rfvoir, 'fin'); else if (d.rilire) ri2Go(d.rilire, 'int'); else if (d.open) ficheSession(d.open); else { const r = riLast(d.ridl); if (r) pdfRapport(r._r); } }, true);
      // une étape de retour quand on ouvre un dossier depuis la mosaïque
      z.addEventListener('click', e => { const t = e.target.closest('[data-evsel],[data-ri2sel],[data-evshow]'); if (t && z.contains(t) && !sel && !EVQ.show) empiler(); }, true);
      z.addEventListener('click', e => { if (e.target.closest('#ev-vu')) toutVu(['ev:']); if (e.target.closest('#ri2-vu')) toutVu(['rap:', 'rapf:']); }, true);
      if (v === 'evaluations') bindEvals(z); else bindRi2(z);
    }
    return { rafraichir: render, lire: rfLire, vue, etat, remettre, evGo, ri2Go, donnees: () => { lire(); return { EVAL, RI }; }, sel: () => EVQ.sel || RI2.sel || EVQ.show, dernier: sid => { lire(); return riLast(sid); }, _t: () => ({ S, EVAL, RI, RF }) };
  })();

  // ---------- v57 : Sessions, Planning, Suivi des documents, Dossiers et Envois, repris tels quels de l'application (ecrans.js) ----------
  let EC0 = null; const EC = () => EC0 = EC0 || window.EVIDENCIA_ECRANS({ poserRegistre, registreAtt, fichePartenaire, version: VERSION_PORTAIL, libre, E, h, ajout, vider, api, toast, aller, empiler, boutonRetour, fermerPanneau, ouvrirPanneau, ficheSession, nouvelleSession, creationsEnAttente, valEtape, envoyerRetour, sessionDe, deux, SC, lateral, JM, renvoyer, peutRenvoyer, boutonMarquer, fichePresence, pdfPresence, pdfEval, LOGO_EXT, logoCle, exclue, valMarq, complements, ficheAttest, genAttest, pdfAttest, envoyerAttest, attEnAttente, attModifiable, rangAttest, cibleAt, attRaison, telecharger, imprimer, chargerLogi, ficheLogi, nouvelleLogi, peutLogi, alea, carteTache, formTache, photoDe, INITIALES, initiales, nomComplet, marquerLu, ouvrirNotifications, cloche, dansPerim, peutPrep, prepAilleurs });

  // ---------- v96 : contact direct Ouarda / chargés de compte (contact.js), relié à la Messagerie et aux Tâches ----------
  const lxSess = s => ({ id: s.id, client: s.data.client || '', titre: s.data.titre || '', debut: s.debut || '', fin: s.fin || '', pf: s.pf || s.data.pf || '' });
  const lxFc = () => (E.tout || []).filter(s => s.esp !== 'mba' && !exclue(s)), LXV = new Set();
  const lxTacheNeuve = async f => { const id = 'T-eq' + alea(10); await api('p_retours', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ cle: E.profil.cle, type: 'tnouv', cible: id, texte: JSON.stringify(f) }) }); try { E.taches = await api('p_taches?select=id,pour,data'); } catch (e) {} return id; };
  if (window.LX) LX.init({
    moi: () => E.profil ? E.profil.cle : '', nom: nomDe, photo: photoDe, toast, logo: c => { const k = logoCle(c); return k && LOGO_EXT[k] ? 'logos/' + k + '.' + LOGO_EXT[k] : ''; },
    dest: () => { const k = E.profil && E.profil.cle; return !k ? [] : k === 'ouarda' ? ['sabrina', 'rahim'] : ['sabrina', 'rahim'].includes(k) ? ['ouarda'] : ['direction', 'fethi'].includes(k) ? ['ouarda', 'sabrina', 'rahim'] : []; },
    sessions: () => lxFc().map(lxSess), session: id => { const s = sessionDe(id); return s && s.esp !== 'mba' ? lxSess(s) : null; },
    pf: c => { const L = lxFc().filter(s => s.data.client === c && (s.pf || s.data.pf)).sort((x, y) => String(y.debut).localeCompare(String(x.debut))); return L[0] ? L[0].pf || L[0].data.pf : ''; },
    msgs: () => E.msgs || [], vu: id => (E.vu && E.vu.get(id)) || [],
    creerTache: f => lxTacheNeuve(f),
    etatTache: async (id, type) => { const t = (E.taches || []).find(x => x.id === id), d = t ? t.data : {}; if ((type === 'tache_recu' && d.recu) || (type === 'tache_cours' && d.st === 'cours') || ['fait', 'confirme'].includes(d.st) || (E.retours || []).some(r => r.cible === id && r.type === type && !r.traite)) return; await envoyerRetour(type, id, '', true); },
    envoyer: async m => { await api('p_messages', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ de: E.profil.cle, a: m.a, sess: m.sess || null, tache: m.tache || null, texte: m.texte, tags: [], repond: m.repond || null }) }); await chargerEchanges().catch(() => {}); },
    lu: ids => marquerLu(ids.map(i => 'msg:' + i)), maj: () => { lateral(); lxRedessiner(); },
    ouvrirSession: id => ficheSession(id), ouvrirDiscussion: m => { marquerLu(['msg:' + m.id]).then(lateral).catch(() => {}); repondre(m); }
  });
  // ---------- Envoi rapide (envoi.js) : la barre de visages, en haut de chaque écran ----------
  const EV_RANG = ['direction', 'fethi', 'sabrina', 'rahim', 'ouarda', 'loudmila', 'mohamed', 'akila', 'imene', 'radia', 'amine', 'lynda'], evRang = k => (EV_RANG.indexOf(k) + 1) || 99;
  let EV_VID = null; function evBarre() { try { document.documentElement.classList.toggle('en-logi', E.vue === 'logistique'); if (window.EVR && E.profil) EVR.barre($('evr-barre'), { mince: E.vue === 'messages' }); } catch (e) {} }
  if (window.EVR) EVR.init({
    moi: () => E.profil ? E.profil.cle : '', nom: nomDe, photo: photoDe, toast, aideMicro, dest: () => E.profil ? DEST().sort((x, y) => evRang(x) - evRang(y)) : [],
    creerTache: f => lxTacheNeuve(f), deposer: deposerPj, deja: e => api('rpc/p_fichier_deja', { method: 'POST', body: JSON.stringify({ p_sha: e }) }), place: () => E.profil && ['direction', 'fethi'].includes(E.profil.cle) ? api('rpc/p_fichiers_place', { method: 'POST', body: '{}' }) : Promise.resolve(null), maj: () => { lateral(); lxRedessiner(); },
    actif: k => window.EVpres ? EVpres.actif(k) : 0, groupes: () => E.profil ? E.groupes || [] : [],
    envoyer: async m => { const c = await api('p_messages', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ de: E.profil.cle, a: m.a, conv: m.conv || null, sess: null, tache: m.tache || null, texte: m.texte, tags: [] }) }), id = c && c[0] && c[0].id; if (!id) throw new Error('message sans numéro');
      const rates = []; for (const d of m.fichiers || []) { let e = 1; for (;;) try { await poserPj(id, d); break; } catch (x) { if (e++ >= 3) { rates.push(d.nom); break; } await new Promise(ok => setTimeout(ok, 900 * e)); } } if (rates.length) toast('⚠ Non joint : ' + rates.join(', ') + '. Renvoyez ce fichier depuis la Messagerie.');
      await chargerPj().catch(() => {}); await chargerEchanges().catch(() => {}); },
    fichiersTache: id => { const V = new Set(); return (E.msgs || []).filter(m => m.tache === id && !m.supprime).flatMap(pjDe).filter(p => !V.has(p.nom + p.taille) && V.add(p.nom + p.taille)); },
    ouvrirPj: async (id, b) => { const p = [...(E.pj || new Map()).values()].flat().find(x => x.id === id); if (p) try { await ouvrirPj(p); } catch (e) { toast('Fichier indisponible : ' + e.message); } },
    video: () => EV_VID || (EV_VID = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'envoi-video.js?v=' + VERSION_PORTAIL; s.onload = () => ok(window.EVRV); s.onerror = () => { EV_VID = null; ko(new Error('outil vidéo indisponible')); }; document.head.append(s); }))
  });
  async function lxRedessiner() { if (!['messages', 'logistique', 'taches', 'journee'].includes(E.vue)) return; await libre(); if (E.profil && $('voile').hidden && !occupe()) aller(E.vue, !E.pile.length); }
  // Demandes non lues : montrées une seule fois par ouverture, retirées de l'écran dès qu'elles sont lues ailleurs
  function lxVeille(bruit) {
    if (!window.LX || !E.profil || !E.lus) return [];
    document.querySelectorAll('[data-lxc]').forEach(c => { if (E.lus.has('msg:' + c.dataset.lxc)) c.remove(); });
    const L = (E.msgs || []).filter(m => !LXV.has(m.id) && nonLu(m) && LX.notif(m)); L.forEach(m => LXV.add(m.id)); if (!L.length) return [];
    LX.arrivee(L.sort((x, y) => y.id - x.id).slice(0, 3)); if (bruit) bip(); if (L.some(m => LX.notif(m).type === 'reponse') && E.vue === 'logistique') lxRedessiner(); return L;
  }

  // ---------- Événements ----------
  // v55 : dans la fenêtre aussi, chaque fiche ouverte depuis une autre garde la précédente ; « ← Retour » la rouvre (à jour, sauf si un texte y était en cours).
  const PAN = { suiv: [], pile: [], cle: '', refaire: null, prochain: null, avant: null, ferme: null };
  const titrePan = L => { for (const n of L) { const x = n.nodeType === 1 && (n.matches('h2') ? n : n.querySelector('h2')); if (x) return x.textContent.trim(); } return ''; };
  const saisie = L => L.some(n => n.nodeType === 1 && [...n.querySelectorAll('textarea,input[type=text]')].some(t => t.value.trim() && t.value !== t.defaultValue));
  const figer = () => ({ noeuds: [...$('p-corps').childNodes], cle: PAN.cle, refaire: PAN.refaire, y: $('p-corps').parentNode.scrollTop, pile: PAN.pile.slice() });
  function vider(e) { if (e && e.id === 'p-corps') PAN.avant = !$('voile').hidden && e.firstChild ? figer() : null; return viderBrut(e); }
  function barrePan() {
    let b = $('p-nav'); if (!b) { b = h('div', { id: 'p-nav', class: 'p-nav' }); $('p-corps').before(b); }
    const p = PAN.pile[PAN.pile.length - 1]; viderBrut(b).append(h('button', { type: 'button', class: 'btn btn-petit', id: 'p-retour', title: 'Revenir en arrière (Alt + ←)', onclick: reculerPan }, '← Retour'), h('button', { type: 'button', class: 'btn btn-petit', id: 'p-suiv', title: 'Suivant (Alt + →)', 'aria-label': 'Suivant', disabled: !PAN.suiv.length, onclick: avancerPan }, '→'), filFac() || h('span', {}, p ? p.cle : ''));
  }
  const filFac = () => { const e = $('p-corps').querySelector('[data-pv]'), t = e && window.FACT && FACT.titre(e.dataset.pv); return t ? h('span', {}, t.t + ' › ', h('b', {}, titrePan([...$('p-corps').childNodes]))) : null; }; // facturation : la rubrique, puis la pièce ouverte
  function ouvrirPanneau() {
    const c = $('p-corps'), a = PAN.avant, cle = titrePan([...c.childNodes]), haut = PAN.pile[PAN.pile.length - 1], suite = !$('voile').hidden; PAN.avant = null;
    if (!suite) PAN.pile = [];
    else if (haut && haut.cle === cle && PAN.cle !== cle) PAN.pile.pop(); // la fiche d'avant vient d'être rouverte
    else if (a && a.cle && a.cle !== cle && !PAN.verrou) PAN.pile.push(a); if (!PAN.verrou && !(suite && PAN.cle === cle)) PAN.suiv = [];
    const meme = suite && PAN.cle === cle, y = a ? a.y : 0; PAN.cle = cle; PAN.refaire = PAN.prochain; PAN.prochain = null; PAN.ferme = null;
    $('voile').hidden = false; barrePan(); c.parentNode.scrollTop = meme ? y : 0;
  }
  function fermerPanneau() { if (!$('voile').hidden) { const f = figer(); PAN.ferme = f; setTimeout(() => { if (PAN.ferme === f) PAN.ferme = null; }, 0); } PAN.pile = []; PAN.suiv = []; PAN.avant = null; $('voile').hidden = true; }
  function rouvrir(p) {
    const c = $('p-corps'); PAN.verrou = true;
    try { if (p.refaire && !saisie(p.noeuds)) p.refaire(); else { viderBrut(c).append(...p.noeuds); PAN.prochain = p.refaire; PAN.avant = null; ouvrirPanneau(); } } finally { PAN.verrou = false; }
    PAN.cle = p.cle; PAN.pile = p.pile.slice(); barrePan(); c.parentNode.scrollTop = p.y;
  }
  const saisieFac = () => !$('voile').hidden && !!document.querySelector('#voile .fq-e[data-touche]'), gardeFac = () => saisieFac() && (toast('Enregistrez ou annulez d\'abord cette modification'), true);
  window.addEventListener('beforeunload', e => { if (saisieFac()) { e.preventDefault(); e.returnValue = ''; } });
  function reculerPan() { if (gardeFac()) return;  const p = PAN.pile[PAN.pile.length - 1]; if (p) { const S = PAN.suiv, f = figer(); rouvrir(p); PAN.suiv = [...S, f]; barrePan(); } else { fermerPanneau(); PAN.ferme = null; } }
  function avancerPan() { if (gardeFac()) return; const S = PAN.suiv.slice(), f = S.pop(); if (!f) return; rouvrir(f); PAN.suiv = S; barrePan(); }
  document.addEventListener('keydown', e => { if (e.altKey && !e.ctrlKey && !e.metaKey && e.key === 'ArrowRight' && !$('voile').hidden && PAN.suiv.length && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) { e.preventDefault(); avancerPan(); } });
  document.addEventListener('keydown', e => { if (!e.altKey || e.ctrlKey || e.metaKey || e.key !== 'ArrowLeft' || !E.profil || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return; e.preventDefault(); if (!$('voile').hidden) reculerPan(); else { const b = document.querySelector('#contenu [data-retour]'); if (b) b.click(); } });
  // le menu ramène à la liste, même si un dossier est ouvert
  $('menu').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && b.dataset.v === E.vue && JM.sel()) { empiler(); JM.remettre(null); } }, true);
  $('f-connexion').addEventListener('submit', async e => {
    e.preventDefault();
    if (window.EVN && EVN.demander) EVN.demander();
    const b = $('c-btn'); b.disabled = true; $('c-msg').textContent = '';
    try { garder(await jeton('password', { email: $('c-email').value.trim(), password: $('c-mdp').value })); await demarrer(); if (MOI && E.profil) localStorage.setItem('evp-adresse-' + MOI, $('c-email').value.trim()); }
    catch (err) { $('c-msg').textContent = /invalid/i.test(err.message) ? 'Adresse ou mot de passe incorrect.' : err.message; }
    b.disabled = false;
  });
  $('b-deco').addEventListener('click', () => {
    if (!(window.EVN && EVN.abonne())) return deconnecter(false);
    ajout(vider($('p-corps')), h('h2', {}, 'Se déconnecter'), h('p', { class: 'chapo' }, 'Voulez-vous continuer à être prévenu(e) des appels et des messages sur cet appareil ?'),
      h('button', { class: 'btn btn-plein', id: 'deco-garder', onclick: () => { fermerPanneau(); deconnecter(true); } }, '🔔 Oui, rester prévenu(e)'),
      h('p', { class: 'vide' }, 'L\'alerte montre qui vous appelle ou vous écrit, jamais le texte du message. Il faudra vous reconnecter pour répondre.'),
      h('button', { class: 'btn', id: 'deco-couper', onclick: () => { fermerPanneau(); deconnecter(false); } }, '🔕 Non, tout couper (appareil partagé)'),
      h('p', { class: 'vide' }, 'Pour finir la journée, fermer la fenêtre suffit : vous restez connecté(e) et prévenu(e).'));
    ouvrirPanneau();
  });
  async function deconnecter(prevenu) {
    if ($('rates')) $('rates').remove(); if ($('lx-pile')) $('lx-pile').remove(); LXV.clear(); document.body.classList.remove('a-rates'); try { navigator.clearAppBadge && navigator.clearAppBadge().catch(() => {}); } catch (e) {}
    if (window.CRM) CRM.arreter(); if (window.FACT) FACT.arreter(); E.fac = false; if ($('crm-rappels')) $('crm-rappels').remove(); if (window.EVA) EVA.arreter(); if (window.EVN) await EVN.arreter(prevenu);
    try { const t = await valide(); await fetch(C.url + '/auth/v1/logout?scope=local', { method: 'POST', headers: enTetes(t) }); } catch (e) {}
    garder(null); E.profil = null; E.vue = null; location.hash = ''; afficherConnexion('Vous êtes déconnecté(e).' + (prevenu ? ' Les appels et les messages vous préviendront encore sur cet appareil.' : ''));
  }
  $('b-mdp').addEventListener('click', fenetreMdp);
  // v12 : installer le portail comme une application (Dock du Mac, Safari ou Chrome), sans frais
  let invite = null;
  const installe = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
  addEventListener('appinstalled', () => { invite = null; toast('EVIDENCIA est installée : retrouvez son icône parmi vos applications.'); majInstall(); });
  function majInstall() { for (const id of ['b-install', 'b-install-c']) if ($(id)) $(id).hidden = installe(); }
  function aideInstall() {
    const ua = navigator.userAgent, mac = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua);
    const nav = /Edg\//.test(ua) ? 'edge' : /Chrome\//.test(ua) ? 'chrome' : /Firefox\//.test(ua) ? 'firefox' : /Safari\//.test(ua) ? 'safari' : 'autre';
    const vSaf = (ua.match(/Version\/(\d+)/) || [])[1] | 0;
    const c = vider($('p-corps'));
    const etapes = (L) => h('ol', { class: 'etapes-install' }, L.map(x => h('li', {}, x)));
    ajout(c, h('h2', {}, '💻 Installer EVIDENCIA sur mon Mac'),
      h('p', { class: 'chapo' }, 'Gratuit, en une minute : l\'icône EVIDENCIA s\'ajoute au Dock et s\'ouvre dans sa propre fenêtre, comme une application. Votre connexion est gardée, et les mises à jour arrivent toutes seules.'));
    if (installe()) ajout(c, h('div', { class: 'alerte vert' }, h('span', { class: 'pic' }, '✓'), h('div', { class: 'txt' }, h('b', {}, 'C\'est déjà installé.'), h('small', {}, 'Vous utilisez l\'application EVIDENCIA.'))));
    else {
      if (invite) ajout(c, h('button', { class: 'btn btn-plein', onclick: async () => { const e = invite; invite = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); if (r.outcome === 'accepted') { fermerPanneau(); } else aideInstall(); } }, '📥 Installer maintenant'), h('p', { class: 'vide' }, 'Cliquez, puis « Installer » dans la fenêtre qui s\'ouvre.'));
      // v20 : toujours les deux méthodes, Safari puis Chrome, en trois étapes chacune
      ajout(c, h('h3', {}, '1. Avec Safari' + (nav === 'safari' ? ' (votre navigateur)' : '')), etapes(['Ouvrez ' + location.origin + location.pathname.replace(/index\.html$/, '') + ' dans Safari et connectez-vous.', 'Menu « Fichier », puis « Ajouter au Dock… ».', 'Cliquez sur « Ajouter ». L\'icône EVIDENCIA apparaît dans le Dock.']),
        nav === 'safari' && mac && vSaf && vSaf < 17 ? h('p', { class: 'vide' }, '⚠ Votre Safari est trop ancien pour « Ajouter au Dock » : utilisez Chrome ci-dessous.') : null);
      ajout(c, h('h3', {}, '2. Ou avec Google Chrome' + (nav === 'chrome' ? ' (votre navigateur)' : '')), etapes(['Ouvrez la même adresse dans Chrome et connectez-vous.', 'Cliquez sur « ⋮ » en haut à droite, puis « Caster, enregistrer et partager » et « Installer la page en tant qu\'application… ».', 'Cliquez sur « Installer ». Pour la garder : clic droit sur l\'icône du Dock, « Options », « Garder dans le Dock ».']));
    }
    if (mac) ajout(c, h('h3', {}, '🔔 Être prévenu(e) dès que le Mac est allumé'), etapes(['Une fois l\'application installée : clic droit sur l\'icône EVIDENCIA du Dock, « Options », puis « Ouvrir avec la session ».', 'Fermez la fenêtre avec le bouton rouge, sans quitter Chrome (⌘Q).', 'Réglages Système, « Notifications » : autorisez EVIDENCIA et Google Chrome, avec le son.']));
    ajout(c, h('h3', {}, 'Bon à savoir'), h('ul', { class: 'etapes-install' }, h('li', {}, 'Adresse à utiliser : ' + location.origin + location.pathname.replace(/index\.html$/, '')), h('li', {}, 'Pour retirer l\'application : clic droit sur l\'icône dans le Dock, « Options », « Retirer du Dock » (Safari), ou menu de l\'application, « Désinstaller » (Chrome).'), h('li', {}, 'Rien n\'est installé en dehors de cette icône : aucun fichier à télécharger, aucun droit d\'administrateur.')));
    ouvrirPanneau();
  }
  for (const id of ['b-install', 'b-install-c']) if ($(id)) $(id).addEventListener('click', aideInstall);
  majInstall();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  $('b-theme').addEventListener('click', () => { theme(document.documentElement.classList.contains('sombre') ? 'clair' : 'sombre'); if (window.CRM) CRM.theme(); });
  $('b-notif').addEventListener('click', ouvrirNotifications);
  $('b-notif-m').addEventListener('click', ouvrirNotifications);
  $('b-menu').addEventListener('click', () => $('ecran-portail').classList.toggle('menu-ouvert'));
  $('p-fermer').addEventListener('click', () => { if (!gardeFac()) fermerPanneau(); });
  $('voile').addEventListener('click', e => { if (e.target === $('voile') && !gardeFac()) fermerPanneau(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gardeFac()) fermerPanneau(); });
  // Rafraîchissement discret toutes les 5 minutes si la page reste ouverte (avec avis s'il y a du nouveau)
  setInterval(async () => {
    if (!E.profil || document.visibilityState !== 'visible' || !$('voile').hidden) return;
    const avant = cloche().length;
    try { if (enListe()) return; const e0 = empreinte(); await charger(); await majEcran(e0); const n = cloche().length - avant; if (n > 0) toast('🔔 ' + n + ' nouveauté(s) : ouvrez les notifications.'); } catch (e) {}
  }, 300000);
  // v13 (22/12) : messages vérifiés toutes les 15 s (aussi fenêtre cachée), avec un bip et une alerte du Mac
  const SON_CLE = 'ev-son-messages';
  const sonActif = () => localStorage.getItem(SON_CLE) !== 'non';
  let ctxAudio = null;
  const debloquerSon = () => { try { ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)(); if (ctxAudio.state === 'suspended') ctxAudio.resume(); } catch (e) {} };
  addEventListener('pointerdown', debloquerSon, { capture: true }); addEventListener('keydown', debloquerSon, { capture: true });
  function bip() {
    if (!sonActif()) return; debloquerSon(); if (!ctxAudio) return;
    const t0 = ctxAudio.currentTime + 0.02;
    [[880, 0], [1320, 0.16]].forEach(([fq, dt]) => { const o = ctxAudio.createOscillator(), g = ctxAudio.createGain(); o.type = 'sine'; o.frequency.value = fq;
      g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.35, t0 + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.32);
      o.connect(g).connect(ctxAudio.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.35); });
  }
  function alerteMac(nv) {
    try { if ((window.EVN && EVN.abonne()) || !sonActif() || document.visibilityState === 'visible' || !('Notification' in window) || Notification.permission !== 'granted') return;
      const m = nv[0], n = new Notification('💬 ' + nomComplet(m.de) + (nv.length > 1 ? ' (+' + (nv.length - 1) + ')' : ''), { body: apercu(String(m.texte || '')).slice(0, 140), tag: 'ev-msg', silent: true });
      n.onclick = () => { focus(); aller('messages'); n.close(); }; } catch (e) {}
  }
  function boutonSon() {
    let b = $('b-son'); if (!b) { b = h('button', { id: 'b-son' }); $('b-theme').before(b); b.addEventListener('click', () => {
      localStorage.setItem(SON_CLE, sonActif() ? 'non' : 'oui'); majSon();
      if (sonActif()) { bip(); if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); }
      toast(sonActif() ? '🔔 Bip activé : chaque nouveau message sonne.' : '🔕 Bip coupé pour les messages.'); }); }
    majSon();
  }
  function majSon() { if (window.EVN) EVN.son(sonActif()); const b = $('b-son'); if (b) b.textContent = sonActif() ? '🔔 Bip des messages : activé' : '🔕 Bip des messages : coupé'; }
  boutonSon();
  presTic(); setInterval(presTic, 30000); // v32 : présence
  let veilleMsg = false;
  let encoreMsg = false; // un message annoncé pendant une vérification n'est pas perdu
  async function veillerMsg() {
    if (veilleMsg) { encoreMsg = true; return; } if (!E.profil) return; encoreMsg = false;
    const cache = document.visibilityState !== 'visible'; veilleMsg = true;
    try {
      await rafraichirReac(); // v17
      { const av = JSON.stringify([...(E.vu || new Map())].map(([k, v]) => [k, v.length])); await chargerVu(); // v18
        if (E.vue === 'messages' && !cache && !E.voc && av !== JSON.stringify([...E.vu].map(([k, v]) => [k, v.length])) && !(document.activeElement && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName) && document.activeElement.value)) { const z = document.querySelector('.wa-msgs'), bas = z && z.scrollHeight - z.scrollTop - z.clientHeight < 60; if (bas) { await libre(); if (E.vue === 'messages') aller('messages', !E.pile.length); } } }
      const max = E.msgs.reduce((x, m) => Math.max(x, +m.id || 0), 0);
      const L = await api('p_messages?select=id,de,a,sess,tache,texte,cree,tags,conv,repond,modifie,supprime&order=id.desc&limit=50&id=gt.' + max).then(X => X.filter(x => !E.masq || !E.masq.has(x.id)));
      const saisieAilleurs = () => !!(document.activeElement && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName) && !document.activeElement.closest('#composeur') && document.activeElement.type !== 'range');
      if ([await suivreGroupes(), await relireMsgs()].some(Boolean)) { lateral(); if (!L.length && E.vue === 'messages' && !cache && !E.voc && !E.wa.edit && !saisieAilleurs()) { await libre(); if (E.vue === 'messages') aller('messages', !E.pile.length); } }
      if (!L.length) return;
      E.msgs = [...L, ...E.msgs]; if (L.some(m => m.conv && !groupeDe(m.conv))) await chargerGroupes(); await chargerPj();
      const nv = L.filter(m => !estMoi(m.de)); // v16 : la base ne renvoie que les messages qui vous concernent (privés, groupes, équipe, tags)
      const lx = lxVeille(false); lateral();
      if (E.vue === 'messages' && !cache && !E.voc && !E.wa.edit && !saisieAilleurs()) { await libre(); if (E.vue === 'messages') aller('messages', !E.pile.length); }
      if (nv.length) { const tg = nv.filter(m => (m.tags || []).includes(E.profil.cle)); bip(); if (tg.length) setTimeout(bip, 650); alerteMac(nv);
        if (nv.some(m => !lx.includes(m))) toast(tg.length ? '🏷 ' + [...new Set(tg.map(m => nomComplet(m.de)))].join(', ') + ' vous a tagué.' : '💬 ' + nv.length + ' nouveau(x) message(s) de ' + [...new Set(nv.map(m => nomComplet(m.de)))].join(', ') + '.'); }
    } catch (e) {} finally { veilleMsg = false; if (encoreMsg) setTimeout(veillerMsg, 50); }
  }
  setInterval(veillerMsg, 15000);
  // Mise à jour automatique (20/12) : nouvelle version du portail → rechargement seul (la connexion est conservée) ;
  // nouvelle synchronisation de l'appli → données rechargées sans intervention.
  const VERSION_PORTAIL = 151;
  const occupe = () => { const a = document.activeElement; if (enListe()) return true; if ((a && a.id === 'rp-d') || document.querySelector('.ecml') || (window.LX && LX.occupe()) || (window.EVR && EVR.occupe()) || document.documentElement.dataset.loOuvert || (window.CRM && CRM.occupe()) || (window.FACT && FACT.occupe())) return true; return !!(window.EVA && EVA.enAppel()) || !!(a && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName) && a.value && a.type !== 'checkbox' && a.type !== 'search')
    || [...document.querySelectorAll('textarea')].some(t => t.value.trim()); };
  // v62 : rien n'a changé, l'écran reste en place ; sinon il se redessine, une fois le clic terminé
  async function majEcran(e0) {
    if (empreinte() === e0 && !['logistique', 'traiteur', 'hebergement', 'repertoire', 'messages'].includes(E.vue)) { E.perime = true; lateral(); return false; }
    await libre(); if (!E.profil || !$('voile').hidden || occupe()) { E.perime = true; return false; }
    if (E.logi) { try { await chargerLogi(); } catch (e) {} await libre(); if (!E.profil || !$('voile').hidden || occupe()) { E.perime = true; return false; } } // v100 : la Logistique se relit avant de se redessiner, jamais d'écran vide
    E.rep = null; E.perime = false; aller(E.vue, !E.pile.length); return empreinte() !== e0;
  }
  async function verifierVersion() {
    if (!E.profil) return;
    try {
      const [v] = await api('p_portail?select=version');
      if (v && ((v.version >= 24 && !E.total) || (v.version >= 26 && !E.direct) || (v.version >= 41 && !E.arch) || (v.version >= 44 && !E.lt)) && !occupe()) { location.reload(); return; }
      let djv = ''; try { djv = sessionStorage.getItem('ev-maj'); } catch (e) {}
      if (v && v.version > VERSION_PORTAIL && djv !== String(v.version) && !occupe()) { try { sessionStorage.setItem('ev-maj', v.version); } catch (e) { return; } /* une seule recharge par version : jamais de boucle */ toast('Nouvelle version de l\'application EVIDENCIA : mise à jour…'); setTimeout(() => location.replace(location.pathname + '?v=' + v.version + (MOI ? '&moi=' + MOI : '')), 800); return; }
      const [sy] = await api('p_sync?select=dernier,details');
      const ref = x => x && x.details && x.details.reflet || 0, neuf = sy && E.sync && ref(sy) > ref(E.sync); // v26 : un collègue vient d'enregistrer
      if (sy && E.sync && (neuf || sy.dernier !== E.sync.dernier) && $('voile').hidden && !occupe()) {
        const avant = cloche().length, e0 = empreinte(); await charger(); const ch = await majEcran(e0);
        const n = cloche().length - avant; if (n > 0 || ch) toast(n > 0 ? '🔔 ' + n + ' nouveauté(s) : ouvrez les notifications.' : neuf ? '☁ Un collègue vient d\'enregistrer un changement : données à jour.' : '☁ Données mises à jour depuis l\'application.');
      }
    } catch (e) {}
  }
  { const v = (/portail\.js\?v=(\d+)/.exec([...document.scripts].map(x => x.src).join(' ')) || [])[1]; if (v) { document.querySelectorAll('.marque span,.bandeau-logo span').forEach(x => { x.textContent = 'EVIDENCIA App · version ' + v; }); const m = document.querySelector('.barre-mobile .esp'); if (m) { m.textContent = 'v' + v; m.style.cssText = 'font-size:.8rem;font-weight:700;color:#9FD8FF'; } } }
  setInterval(verifierVersion, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { verifierVersion(); if (E.vue === 'messages' && E.wa) marquerVu(E.wa.k); } });
  demarrer();
})();
/* Étiquettes des icônes : le nom de l'action apparaît au survol (souris), à l'appui (téléphone) et au clavier. Même code dans l'application et dans les portails. */
(() => {
  if (window.__etiq) return; window.__etiq = 1;
  const SEL = 'button,a[href],[role=button],summary,label,[data-etiq]', bulle = document.createElement('div');
  bulle.className = 'etiq'; bulle.setAttribute('aria-hidden', 'true'); if ('popover' in bulle) bulle.popover = 'manual';
  let cible = null, minut = 0;
  const nom = e => {
    const t = (e.textContent || '').trim(), dessin = e.querySelector('svg,img');
    if ((t.match(/\p{L}/gu) || []).length > 2 || (/\d/.test(t) && !dessin) || (!t && !dessin && !e.matches('button,[role=button]')) || e.querySelector('input:not([type=file]),select,textarea')) return '';
    return (e.title || e.dataset.etiqT || e.getAttribute('aria-label') || dessin?.querySelector?.('title')?.textContent || dessin?.alt || '').trim();
  };
  const cache = () => {
    clearTimeout(minut); minut = 0; if (!cible) return;
    if (cible.dataset.etiqT) { if (!cible.title) cible.title = cible.dataset.etiqT; delete cible.dataset.etiqT; }
    cible = null; try { bulle.hidePopover?.(); } catch {} bulle.classList.remove('vu');
  };
  const montre = (e, duree) => {
    if (e === cible) { if (duree) { clearTimeout(minut); minut = setTimeout(cache, duree); } return; }
    const n = nom(e); cache(); if (!n) return;
    cible = e; if (e.title) { e.dataset.etiqT = e.title; if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', e.title); e.removeAttribute('title'); }
    bulle.textContent = n; if (!bulle.isConnected) document.body.append(bulle);
    try { bulle.showPopover?.(); } catch {} bulle.classList.add('vu'); bulle.style.left = bulle.style.top = '0px';
    const r = e.getBoundingClientRect(), b = bulle.getBoundingClientRect(), L = document.documentElement.clientWidth;
    bulle.style.left = Math.round(Math.max(6, Math.min(L - b.width - 6, r.left + r.width / 2 - b.width / 2))) + 'px';
    bulle.style.top = Math.round(r.top - b.height - 6 > 4 ? r.top - b.height - 6 : r.bottom + 6) + 'px';
    if (duree) minut = setTimeout(cache, duree);
  };
  const de = ev => ev.target instanceof Element ? ev.target.closest(SEL) : null, O = { capture: true, passive: true };
  addEventListener('pointerover', ev => { if (ev.pointerType === 'touch') return; const e = de(ev); if (e) montre(e); else cache(); }, O);
  addEventListener('pointerdown', ev => { const e = de(ev); if (ev.pointerType === 'touch') { if (e) montre(e, 1400); else cache(); } }, O);
  addEventListener('click', () => setTimeout(() => { if (cible && !minut && !cible.isConnected) cache(); }, 60), O);
  document.documentElement.addEventListener('pointerleave', ev => { if (ev.pointerType !== 'touch') cache(); });
  addEventListener('focusin', ev => { const e = de(ev); if (e && e.matches(':focus-visible') && !minut) montre(e); }, O);
  addEventListener('focusout', ev => { if (cible === de(ev) && !minut) cache(); }, O);
  addEventListener('keydown', ev => { if (ev.key === 'Escape') cache(); }, O);
  addEventListener('scroll', () => { if (cible) cache(); }, O); addEventListener('blur', cache);
})();
