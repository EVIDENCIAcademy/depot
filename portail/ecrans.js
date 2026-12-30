// EVIDENCIA · v57 : écrans repris TELS QUELS de l'application de la direction. Fichier produit par construire_v57.mjs : ne pas le modifier ici.
// Chaque écran s'affiche dans une zone isolée (shadow DOM) avec les styles de l'application : rien ne déborde sur le reste du site, et inversement.
window.EVIDENCIA_ECRANS = P0 => {
  const { E, h, libre, ajout, vider, api, toast, aller, empiler, boutonRetour, fermerPanneau, ouvrirPanneau, ficheSession, nouvelleSession, creationsEnAttente, valEtape, envoyerRetour, sessionDe, deux, SC, lateral, JM, renvoyer, peutRenvoyer, boutonMarquer, fichePresence, pdfPresence, pdfEval, LOGO_EXT, logoCle, exclue, valMarq, complements, ficheAttest, genAttest, pdfAttest, envoyerAttest, attEnAttente, attModifiable, rangAttest, cibleAt, attRaison, telecharger, imprimer, chargerLogi, ficheLogi, nouvelleLogi, peutLogi, alea, carteTache, formTache, photoDe, INITIALES, initiales, nomComplet, marquerLu, ouvrirNotifications, cloche, dansPerim, peutPrep, prepAilleurs } = P0;
  const hote = document.createElement('div'); hote.className = 'jm2'; const racine = hote.attachShadow({ mode: 'open' });
  const corps = document.createElement('div'); corps.className = 'corps prem'; const zoneMain = document.createElement('main'); zoneMain.id = 'main'; corps.append(zoneMain);
  const feuille = document.createElement('link'); feuille.rel = 'stylesheet'; feuille.href = 'ecrans.css?v=' + P0.version;
  // la feuille est lue une fois : les écrans suivants s'affichent sans clignoter
  let lue = null; const styles = () => lue = lue || fetch(feuille.href).then(r => { if (!r.ok) throw 0; return r.text(); }).then(async t => t + '\n' + await fetch('volets-ecrans.css?v=' + P0.version).then(r => r.ok ? r.text() : '').catch(() => '')).then(t => { const s = new CSSStyleSheet(); s.replaceSync(t); racine.adoptedStyleSheets = [s]; if (feuille.isConnected) feuille.remove(); }).catch(() => { if (!feuille.isConnected) racine.prepend(feuille); });
  racine.append(corps);
  const REF = { logos: Object.fromEntries(Object.entries(LOGO_EXT).map(([k, x]) => [k, 'logos/' + k + '.' + x])), formateurs: [], clients: [], contacts: [], prestataires: [] };
  const logoKey = c => { const k = logoCle(c); return k && LOGO_EXT[k] ? k : null; };
  const ROLE = { own: false, adm: false }, isDirU = () => ['direction', 'fethi'].includes(E.profil.cle);
  const evCanVal = () => false; // « Conflit réglé » s'enregistre dans l'application de la direction
  const par = id => S.find(s => s.id === id), closeD = () => fermerPanneau();
  const openS = id => { const x = id && !sessionDe(id) && (E.histo || []).find(y => y.id === id); if (id && sessionDe(id)) ficheSession(id); else if (!id) nouvelleSession(); else if (x) ficheHisto(x); else toast('Cette session n\'est pas dans votre espace.'); };
  // v67 : session terminée avant le 1er novembre, en consultation (ni montant, ni facture)
  function ficheHisto(x) {
    const c = vider(document.getElementById('p-corps')), jour = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v.split('-').reverse().join('/') : v || '', L = [['Partenaire', x.client], ['Dates', x.fin && x.fin !== x.debut ? 'du ' + jour(x.debut) + ' au ' + jour(x.fin) : jour(x.debut)], ['Intervenant', x.formateur], ['Lieu', x.lieu], ['Parcours', x.parcours], ['Apprenants', x.nbapp], ['Portefeuille', x.pf], ['Statut', x.statut],
      ['Documents de formation', x.docs], ['Rapport transmis au client', x.rapport], ['Attestations envoyées', x.attest], ['Numéros d\'attestation', x.attdeb ? x.attdeb + (x.attfin && x.attfin !== x.attdeb ? ' à ' + x.attfin : '') : '']];
    ajout(c, h('h2', {}, x.titre || x.id), h('div', { class: 'alerte bleu' }, h('span', { class: 'pic' }, '👁'), h('div', { class: 'txt' }, h('b', {}, 'Session d\'avant le 1er novembre 2026'), h('small', {}, 'Elle est clôturée. Rechargez la page pour ouvrir sa fiche et la modifier.'))),
      h('dl', { class: 'champs' }, L.filter(y => y[1]).map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))])), h('div', { class: 'puces' }, h('button', { class: 'btn', onclick: fermerPanneau }, 'Fermer')));
    ouvrirPanneau();
  }
  const qrOpen = id => { const s = sessionDe(id); if (s && peutRenvoyer(s, 'ev')) renvoyer(s, 'ev'); else openS(id); };
  const riOpen = id => { const s = sessionDe(id); if (riLast(id)) JM.ri2Go(id, 'int'); else if (s && peutRenvoyer(s, 'rp')) renvoyer(s, 'rp'); else openS(id); };
  const evPdf = id => pdfEval(id), dpVoirScan = s => s && openS(s.id);
  // « Marquer reçue » : la feuille signée, avec confirmation, et ce qui l'accompagne
  function fpOpen(id) { const s = sessionDe(id); if (!s) return; const c = vider(document.getElementById('p-corps')), b = (t, f) => h('button', { type: 'button', class: 'btn btn-petit', onclick: f }, t);
    ajout(c, h('h2', {}, 'Feuille de présence signée'), h('p', { class: 'chapo' }, [s.data.client, s.data.titre, s.data.formateur].filter(Boolean).join(' · ')), h('div', { class: 'puces' }, boutonMarquer(s, 'fp'), b('Présence en ligne', () => fichePresence(s)), b('PDF', () => pdfPresence(s)), peutRenvoyer(s, 'fp') ? b('↻ Renvoyer la feuille à l\'intervenant', () => renvoyer(s, 'fp')) : null, b('Ouvrir la fiche session', () => ficheSession(s.id))));
    ouvrirPanneau(); }
  // seule écriture de ces écrans : « Rapport final transmis au client », par le même chemin que le reste du site
  async function save(coll, id, d) { if (coll === 'logistique') return lgSaveDoc(id, d); if (coll !== 'sessions') throw new Error('non prévu'); try { await envoyerRetour('etape', id, JSON.stringify({ k: 'rapport', v: d.rapport === 'Oui' ? 'Oui' : '' })); } catch (e) { aller(E.vue, !E.pile.length); throw e; } setTimeout(() => { if (VUES[E.vue]) aller(E.vue, !E.pile.length); }, 0); }
  const poser = z => { z.querySelectorAll('[data-st]').forEach(e => { e.style.cssText = e.dataset.st; e.removeAttribute('data-st'); }); };
  const VUES = { sessions: 'sessions', planning: 'plan', documents: 'docs', dossiers: 'dossiers', envois: 'envois', attestations: 'attn', logistique: 'logist', traiteur: 'logist', hebergement: 'logist', taches: 'taches' };
  // Attestations : chaque saisie passe par le circuit habituel du site (contrôlée et numérotée par l'application)
  const cibleDe = id => { const r = rangAttest(id); return r && attModifiable(r) ? cibleAt(r) : ''; };
  async function atSetStep(id, k, on, aks) { if (aks) return false; const c = cibleDe(id); if (!c) { toast('Cette ligne est en consultation.'); return false; } const ok = await envoyerAttest(c, { op: 'et', k, v: !!on }, 'Enregistré'); lire(); return ok; }
  async function atSetField(id, f, v) { const c = cibleDe(id), old = (ATD[id] && ATD[id][f]) || ''; if (!c || old === v) return; await envoyerAttest(c, { op: 'champ', f, v, a: old }, 'Enregistré'); lire(); }
  async function atSetNom(id, n, nom, pre) { const c = cibleDe(id); if (!c) return 'consultation seulement'; const ok = await envoyerAttest(c, { op: 'nom', n: +n, nom: nom.trim(), pre: pre.trim() }, 'C\'est noté. Le numéro ne change pas.'); lire(); return ok ? '' : 'enregistrement impossible, réessayez'; }
  const atOpen = id => { if (rangAttest(id)) ficheAttest(id); else openS(id); }, atApOpen = atOpen, atFiche = atOpen, atPreview = id => rangAttest(id) ? genAttest(id) : openS(id), atGenOpen = atPreview, atGenPdf = (id, k) => pdfAttest(id, k), atImportPick = () => {}, atJournal = () => {};
  const atTete = ['Intitulé de la formation', 'Client', 'Date de début', 'Date de fin', 'N° de référence', "Nombre d'attestations"], atLigne = r => [r.titre, r.client, r.debut, r.fin, r.refs, r.nb || '', ...AT_ET.map(([k]) => r.et[k] === 'oui' ? 'Oui' : r.et[k] === 'part' ? 'Partiel (' + r.etd[k] + '/' + r.ap.length + ')' : 'Non'), r.d.fedex || '', r.d.obs || '', AT_ST[r.st][0], r.an.join(' ; ')];
  const atExportXlsx = () => telecharger('Suivi_attestations_EVIDENCIA_' + atToday(), [[...atTete, ...AT_ET.map(x => x[1]), 'N° de suivi FedEx', 'Observations', 'Statut', 'Anomalie'], ...atExportRows().map(atLigne)]);
  const atExportPdf = () => { const L = atExportRows(); imprimer('Suivi des attestations de formation', null, '', h('p', { class: 'imp-sous' }, L.length + ' formation(s)'), h('table', { class: 'tab-pres' }, h('thead', {}, h('tr', {}, [...atTete.slice(0, 3), 'N° de référence', 'Nb', ...AT_ET.map(x => x[2]), 'FedEx'].map(x => h('th', {}, x)))), h('tbody', {}, L.map(r => h('tr', {}, [r.titre, r.client, r.debut ? fd(r.debut) : '—', r.refs || '—', String(r.nb || '—'), ...AT_ET.map(([k]) => r.et[k] === 'oui' ? '✔' : r.et[k] === 'part' ? r.etd[k] + '/' + r.ap.length : ''), r.d.fedex || ''].map(x => h('td', {}, x))))))); };
  // Logistique : mêmes fiches et même contrôle que le reste du site ; montants et factures originales restent à la direction
  const lFacts = () => [];
  const ficheLg = (id, sid, rub) => { const x = id && (E.logi || []).find(y => y.id === id); if (x) ficheLogi(x); else if (!peutLogi()) toast('Consultation seulement.'); else nouvelleLogi(sid && sessionDe(sid) ? sid : '', rub || 'besoins'); };
  const openL = id => ficheLg(id), openF = () => {}, lNew = k => ficheLg('', lf.form, k), lgQuick = x => ficheLg(x.doc, x.sid, x.cat), lgTripOpen = (sid, id) => ficheLg(id, sid, 'vol'), lgRestoOpen = (sid, id) => ficheLg(id, sid, 'resto'), lgRestoEff = id => ficheLg(id), lgBes = sid => ficheLg('LB-' + sid, sid, 'besoins'), lgFour = sid => ficheLg('LF-' + sid, sid, 'four'), lgShip = x => ficheLg(x.doc, x.sid, 'exp');
  const lgSnz = () => {}, lgCfgOpen = () => {}, lgCfgSave = async () => {}, lgPresta = () => aller('repertoire');
  const lgTripStep = (id, a) => ficheLg(id);
  // une petite question (n° de suivi) dans la fenêtre du site
  function lgAsk(titre, lib, val, type, cb) { const c = vider(document.getElementById('p-corps')), i = h('input', { type: type || 'text', maxlength: 60 }), b = h('button', { type: 'button', class: 'btn btn-plein' }, 'Enregistrer'); i.value = val;
    b.addEventListener('click', async () => { b.disabled = true; try { if (await cb(i.value.trim()) !== false) fermerPanneau(); } catch (e) {} b.disabled = false; }); ajout(c, h('h2', {}, titre), h('div', { class: 'form-fiche' }, h('label', {}, lib, i)), h('div', { class: 'puces' }, b)); ouvrirPanneau(); i.focus(); }
  const LG_OK = ['statut', 'reconf', 'billetEnv', 'sdeb', 'dateRecep', 'suivi', 'date', 'participants', 'obs', 'items', 'mode', 'sess'], can = v => v == null || v === '' ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  async function lgSaveDoc(id, d) { if (!peutLogi()) { toast('Consultation seulement.'); return; } const x = (E.logi || []).find(y => y.id === id), b = x ? x.data : {}, m = {}, a = {};
    for (const k of LG_OK) if (d[k] !== undefined && can(d[k]) !== can(b[k])) { m[k] = d[k]; if (x) a[k] = b[k] == null ? '' : b[k]; } if (!x) m.rub = d.rub; if (!Object.keys(m).length) return;
    try { await envoyerRetour('logi', id, JSON.stringify(x ? { m, a } : { m })); toast('Enregistré. Toute l\'équipe le voit déjà.'); } catch (e) { toast('Échec : ' + e.message); throw e; } if (VUES[E.vue]) { lire(); render(); } }
  const exportL = () => { const T = lAll().filter(o => lMatch(o) && (!RUBS[lTab] || o.rub === lTab)); telecharger('EVIDENCIA_logistique_' + (RUBS[lTab] ? lTab : 'tout'), [['Rubrique', 'Date', 'Fin / retour', 'Entreprise', 'Formation', 'Opération', 'Besoin', 'Prestataire / transporteur', 'Statut', 'Référence / suivi', 'Observations'], ...T.map(o => [RUBS[o.rub], o.date, o.fin || o.dateRetour, o.client || o.projet, o.formation ? sessLabel(o.formation) : '', lLabel(o), o.rub === 'exp' ? '' : (o.nec || 'Non renseigné'), o.traiteur || o.hotel || o.compagnie || [o.transp, o.transpNom].filter(Boolean).join(' · '), o.statut, o.ref || o.suivi, o.obs].map(v => v == null ? '' : v))]); };
  // Mes tâches : le retour (commencée, achevée, bloquée, reçue) passe par le circuit habituel du site
  const tkGv = x => x && x.parM || 'direction', bmOn = () => false;
  const tav = (id, s = 24, name) => { const ph = photoDe(id === 'hafida' ? 'direction' : id), n = name || mName(id); return `<span class="tav" style="--c:${tcol(id)};width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px" title="${esc(n)}">${ph ? `<img src="${ph}" alt="">` : esc(INITIALES[id] || initiales(nomComplet(id)))}</span>`; };
  const tkNid = x => 'tache:' + x.id, tkNonLues = () => { const non = new Set(cloche(true).filter(n => !n.lu).map(n => n.nid)); return TK.filter(x => x.pour === E.profil.cle && non.has(tkNid(x))); };
  const tnVu = mid => { if (mid !== E.profil.cle) return '9999'; const L = tkNonLues().map(x => x.cree).sort(); return L.length ? new Date(Date.parse(L[0]) - 1).toISOString() : '9999'; };
  const tnUnread = mid => mid === E.profil.cle ? cloche(true).filter(n => !n.lu) : [], tnOpen = () => ouvrirNotifications();
  const tnMarkRead = async () => { try { await marquerLu(tkNonLues().map(tkNid)); lateral(); render(); } catch (e) { toast('Échec : ' + e.message); } };
  const tkOpen = () => formTache({ pour: isDirU() ? TN.m : '' }), tkConfirm = () => {};
  const tkRetour = async (type, id, texte) => { await envoyerRetour(type, id, texte || ''); await libre(); lateral(); lire(); render(); };
  async function tkStart(id) { try { await tkRetour('tache_cours', id); toast('Tâche en cours'); } catch (e) { toast('Échec : ' + e.message); } }
  function tkDetail(id) { const t = E.taches.find(y => y.id === id); if (t) { ajout(vider(document.getElementById('p-corps')), h('h2', {}, 'Ma tâche'), carteTache(t)); ouvrirPanneau(); } }
  function tkAct(id, quoi) { const x = TK.find(y => y.id === id); if (!x || !['fait', 'bloq'].includes(quoi)) return; const fait = quoi === 'fait', s = x.sess ? sessionDe(x.sess) : null, S1 = x.sess ? par(x.sess) : null, dest = mName(tkGv(x));
    const cases = fait && s && S1 && dansPerim(s) ? (x.tags || []).map(g => TAG2F[g]).filter(y => y && ETAPES_.includes(y[0]) && S1[y[0]] !== 'Oui').map(([k, l]) => [k, l, h('input', { type: 'checkbox', checked: true })]) : [];
    const c = vider(document.getElementById('p-corps')), ta = h('textarea', { maxlength: 500, rows: 3, placeholder: fait ? 'Ex. : salle réservée, traiteur confirmé' : 'Ex. : pas de réponse du client' }), msg = h('p', { class: 'msg' });
    const b = h('button', { type: 'button', class: 'btn btn-plein', onclick: async () => { const v = ta.value.trim(); if (v.length < 2) { msg.textContent = 'Écrivez une phrase, même courte.'; return; } b.disabled = true;
      try { for (const [k, , i] of cases) if (i.checked) await envoyerRetour('etape', x.sess, JSON.stringify({ k, v: 'Oui' })); await tkRetour(fait ? 'tache_fait' : 'tache_bloq', id, v); fermerPanneau(); toast((fait ? 'Tâche achevée : ' : 'Blocage signalé : ') + dest + ' est prévenu(e)'); } catch (e) { msg.textContent = 'Échec : ' + e.message; b.disabled = false; } } }, fait ? 'Marquer achevée' : 'Signaler le blocage');
    ajout(c, h('h2', {}, fait ? '✅ Tâche achevée' : '⚠ Je suis bloqué(e)'), h('p', { class: 'chapo' }, h('b', {}, x.titre), S1 ? h('span', {}, ' · 🎓 ' + S1.client + ' · ' + S1.titre) : null), h('label', {}, fait ? 'Compte rendu (une ligne suffit)' : 'Qu\'est-ce qui bloque ?', ta), cases.length ? h('div', {}, h('p', {}, 'Cocher aussi dans la fiche de la session :'), cases.map(([, l, i]) => h('label', { class: 'case' }, i, ' ' + l))) : null, msg, h('div', { class: 'puces' }, b, h('button', { type: 'button', class: 'btn', onclick: fermerPanneau }, 'Annuler')));
    ouvrirPanneau(); ta.focus(); }
  // ==== DÉBUT DU CODE REPRIS DE L'APPLICATION ====
const STATUTS = ["À programmer","Programmée","En cours","Réalisée","Reportée","Annulée","Clôturée"];
const AUTO_ST = ['Programmée','En cours','Réalisée'], MAN_ST = ['À programmer','Reportée','Annulée','Clôturée'];
function autoSt(s){ if (!s.debut) return AUTO_ST.includes(s.statut) ? s.statut : 'À programmer'; const d = days(s.debut), f = days(s.fin || s.debut); return d > 0 ? 'Programmée' : f >= 0 ? 'En cours' : 'Réalisée'; }
const etat = s => (!s.statut || AUTO_ST.includes(s.statut) || (s.statut === 'À programmer' && s.debut)) ? autoSt(s) : s.statut;
const AVANT = [["bc","BC reçu"],["form","Formateur confirmé"],["liste","Liste apprenants"],["docs","Documents envoyés"]];
const APRES = [["pres","Présence & évaluations"],["rapport","Rapport transmis"],["attest","Attestations envoyées"],["factenv","Facture envoyée"]];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const pd = s => { if (!s || typeof s !== 'string') return null; const [y,m,d] = s.split('-').map(Number); if (!y || !m || !d) return null; return new Date(y, m-1, d); };
const fd = s => { const d = pd(s); return d ? d.toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'}) : '—'; };
const days = s => { const d = pd(s); return d ? Math.round((d - today())/864e5) : null; };
const money = n => n ? Math.round(n).toLocaleString('fr-FR') + ' DZD' : '—';
let S = [], P = [], db = null, view = 'today', filt = {q:'', client:'', statut:'', prio:''}, loaded = false;
let PF = (() => { try { return localStorage.getItem('ev-pf') || ''; } catch(e){ return ''; } })();
const setPF = v => { PF = v; try { localStorage.setItem('ev-pf', v); } catch(e){} };
function stage(s){
  if (s.statut === 'Annulée') return 'na';
  const d = days(s.debut), f = days(s.fin || s.debut);
  if (d === null) return ['Réalisée','Clôturée'].includes(s.statut) ? 'apres' : s.statut === 'En cours' ? 'pendant' : 'avant';
  if (d > 0) return 'avant';
  if (f >= 0) return 'pendant';
  return 'apres';
}
const isDone = (s,k) => k === 'docs' ? !!rgDocs(s) : s[k] === 'Oui';
const RG = {avant: 2, recup: 3, transmis: 7};
const rgPlus = (iso, n) => { const d = pd(iso); if (!d) return ''; d.setDate(d.getDate() + n); return ymd(d); };
const rgEch = (s, k) => ['bc','form','liste','docs','logist'].includes(k) ? rgPlus(s.debut, -RG.avant) : rgPlus(s.fin || s.debut, k === 'pres' ? RG.recup : RG.transmis);
const rgEchDoc = (s, k, ph) => ['j7','j2','ev'].includes(k) && !(k === 'ev' && ph === 'apres') || (k === 'fp' && ph !== 'apres') ? rgPlus(s.debut, -RG.avant) : rgPlus(s.fin || s.debut, k === 'at' ? RG.transmis : RG.recup);
const rgTard = (s, k) => { const e = rgEch(s, k); return !!e && ymd(today()) > e; };
const rgJour = iso => { const d = pd(iso); return d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : ''; };
function rgDocs(s){ if (!s || s.docs === 'N/A') return ''; if (s.docs) return 'coche'; return s.j7env || dsSent(s, 'j7') || (s.fpenv && s.qrenv) ? 'auto' : ''; }
const rgOuarda = () => !!(ME_M && ME_M.id === 'ouarda');
const tkLien = x => { const m = /^(Prendre en charge|Logistique) : /.exec(x.titre || ''); return m && x.sess ? (m[1] === 'Logistique' ? 'logist' : 'docs') : ''; };
const tkSess = x => tkLien(x) ? S.find(y => y.id === x.sess) : null;
const tkAuto = x => { if (x.fait || x.conf || !['', 'cours'].includes(x.st || '')) return false; const s = tkSess(x); return !!s && isDone(s, tkLien(x)); };
const tkEch = x => { const s = tkSess(x); if (!s || !s.debut) return x.ech || ''; if (['Annulée','Reportée'].includes(s.statut)) return ''; const e = rgEch(s, 'docs'); return (x.ech || '') > e ? x.ech : e; };
const tkTard = x => { const e = tkEch(x); return !x.fait && !!e && e < ymd(today()) && !tkAuto(x); };
const stageList = s => { const st = stage(s); return st === 'na' ? [] : st === 'avant' ? AVANT : [...AVANT, ...APRES]; };
function missing(s){ return stageList(s).filter(([k]) => s[k] !== 'N/A' && !isDone(s,k)).map(([k,l]) => [k,l]); }
const OLD_DAYS = 30;
const isOld = s => { const f = days(s.fin || s.debut); return f === null || (f < -OLD_DAYS && (s.fin || s.debut) < '2026-11-01'); };
function prio(s){
  const st = stage(s), appl = stageList(s).filter(([k]) => s[k] !== 'N/A'), d = days(s.debut);
  if (st === 'na') return ['Non applicable','x',9,0];
  if (s.statut === 'Clôturée') return ['Clôturé','g',7,0];
  // patch122 : rouge = délai dépassé et non coché ; les attestations se suivent chez Ouarda, pas ici
  const M = missing(s).filter(([k]) => k !== 'attest'), m = M.length, T = M.filter(([k]) => rgTard(s, k)).length, J = M.filter(([k]) => rgEch(s, k) === ymd(today())).length;
  if (st === 'apres'){
    if (!appl.length) return ['Non applicable','x',8,0];
    if (!missing(s).length) return ['Validé','g',7,0];
    if (isOld(s)) return ['À vérifier','v',3,missing(s).length];
    if (!m) return ['Attestations à préparer','s',6,0];
  }
  if (T) return ['En retard','r',0,T];
  if (J) return ['À faire aujourd\'hui','o',1,J];
  if (!m || (st === 'avant' && isDone(s, 'docs'))) return [st === 'avant' && isDone(s, 'docs') ? 'Documents envoyés' : 'OK','g',5,0];
  return ['Dans les délais','s',4,0];
}
const jLabel = s => { const d = days(s.debut); return d === null || d < 0 ? '' : d === 0 ? "aujourd'hui" : 'J-' + d; };
const PSHORT = { 'Validé':'OK', 'Clôturé':'OK', 'À vérifier':'Ancien dossier'};
const pill = s => { const [t,c,,m] = prio(s), j = stage(s) === 'avant' ? jLabel(s) : ''; return `<button type="button" class="pill p-${c} pbtn" data-sv="${prio(s)[2]*100 - m}" data-prio="${esc(s.id)}" title="Voir le détail des actions${j ? ' · début ' + j : ''}">${c === 'g' ? '✔' : '●'} ${esc(PSHORT[t] || t)}${m ? ` · ${m}` : ''}${j ? ` <span class="pj">${j}</span>` : ''}</button>`; };
let ME = '';
const strip = o => { const c = {...o}; delete c.id; return c; };
const isMBA = s => /mba corporate/i.test(s.client||'');
const SX = () => S.filter(s => !isMBA(s));
const pfOf = c => (typeof PF_OF !== 'undefined' && PF_OF[c]) || 'Autres';
const SXP = (pf = PF) => SX().filter(s => !pf || pfOf(s.client) === pf);
const SUIVI_DEB = '2026-11-01';
const isHist = s => { const f = s.fin || s.debut; return !!f && f < SUIVI_DEB; };
let SHOW_HIST = (() => { try { return localStorage.getItem('ev-hist') === '1'; } catch(e){ return false; } })();
const SXQ = (pf = PF) => SXP(pf).filter(s => !isHist(s));
const histOpen = () => SX().filter(s => isHist(s) && !['Clôturée','Annulée'].includes(etat(s)));
function q4Banner(){
  if (!loaded || !ROLE?.adm) return '';
  const n = histOpen().length; if (!n) return '';
  if (UIV()) return `<div class="ubq4"><span>📁 ${n} sessions terminées avant le 1<sup>er</sup> novembre restent à clôturer.</span><button type="button" class="btn sm alt" id="b-q4" data-n="${n}">Clôturer les ${n}</button></div>`;
  return `<div class="notif" role="status">📁 <span><b>${n} session(s) terminée(s) avant le 1<sup>er</sup> novembre 2026</b> ne sont pas encore clôturées. Elles ne sont déjà plus suivies ici. Clôturez-les en une fois : une sauvegarde est téléchargée d'abord, le statut passe à « Clôturée » avec une trace datée, aucune étape n'est cochée.</span><button type="button" class="btn sm" id="b-q4" data-n="${n}" style="margin-left:auto;flex:none">Clôturer les ${n}</button></div>`;
}
function counts(pf = PF){
  const act = SXQ(pf).map(s => [s, prio(s)]);
  return { r: act.filter(a => a[1][1]==='r').length, o: act.filter(a => a[1][1]==='o').length, v: act.filter(a => a[1][1]==='v').length,
    week: SXQ(pf).filter(s => { const d = days(s.debut); return d !== null && d >= 0 && d <= 7 && s.statut !== 'Annulée'; }).length };
}
const PFS = [['','Tous'],['Sabrina','Sabrina'],['Rahim','Rahim'],['Autres','Hors portefeuille']];
const pfBar = () => `<div class="pfbar" role="group" aria-label="Portefeuille"><span class="lbl">Portefeuille</span>${PFS.filter(([v]) => v !== 'Autres' || PF === 'Autres' || SXP('Autres').length).map(([v,l]) => { const c = counts(v); return `<button type="button" class="chipf ${PF===v?'on':''}" data-pf="${v}" aria-pressed="${PF===v}" title="${c.r + c.o} action(s) à mener">${l} <b>${c.r + c.o}</b></button>`; }).join('')}</div>`;
const SORT = {};
const MOIS = {'janv.':1,'févr.':2,'mars':3,'avr.':4,'mai':5,'juin':6,'juil.':7,'août':8,'sept.':9,'oct.':10,'nov.':11,'déc.':12};
function cellVal(td){
  const sv = td.dataset.sv ?? td.querySelector('[data-sv]')?.dataset.sv; if (sv !== undefined) return [0, +sv];
  const x = (td.textContent || '').replace(/\s+/g, ' ').trim();
  if (!x || x === '—' || /^non renseign/i.test(x) || /^à saisir/i.test(x)) return null;
  let m = x.match(/^(\d{1,2}) (janv\.|févr\.|mars|avr\.|mai|juin|juil\.|août|sept\.|oct\.|nov\.|déc\.) (\d{4})/);
  if (m) return [0, +m[3]*10000 + MOIS[m[2]]*100 + +m[1]];
  m = x.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (m) return [0, +m[3]*10000 + +m[2]*100 + +m[1]];
  m = x.match(/^-?[\d\u202f\u00a0 ]+(,\d+)?(?= ?(DZD|$| ×))/); if (m) { const n = parseFloat(m[0].replace(/[\s\u202f\u00a0]/g, '').replace(',', '.')); if (!isNaN(n)) return [0, n]; }
  return [1, x.toLowerCase()];
}
function sortTable(tb, i, dir){
  const body = tb.tBodies[0]; if (!body) return;
  const rows = [...body.rows]; const groups = [[null, []]];
  for (const r of rows){ if (r.classList.contains('grp')) groups.push([r, []]); else groups[groups.length-1][1].push(r); }
  const cmp = (a, b) => { const va = a.cells[i] ? cellVal(a.cells[i]) : null, vb = b.cells[i] ? cellVal(b.cells[i]) : null;
    if (va === null || vb === null) return (va === null) - (vb === null);
    if (va[0] !== vb[0]) return va[0] - vb[0];
    return (va[0] ? va[1].localeCompare(vb[1], 'fr') : va[1] - vb[1]) * dir; };
  const frag = document.createDocumentFragment();
  for (const [g, rs] of groups){ if (g) frag.appendChild(g); rs.filter(r => r.cells.length > 1).sort(cmp).forEach(r => frag.appendChild(r)); rs.filter(r => r.cells.length <= 1).forEach(r => frag.appendChild(r)); }
  body.appendChild(frag);
}
function applySort(){
  const key = view + ':' + (view === 'logist' ? lTab : view === 'annuaire' ? refTab : '');
  racine.querySelectorAll('#main .tbl table').forEach((tb, ti) => {
    const ths = tb.querySelectorAll('thead th'); if (!ths.length) return;
    const k = key + '#' + ti, st = SORT[k];
    ths.forEach((th, i) => {
      th.classList.add('sortable'); th.tabIndex = 0; th.title = '1er clic : croissant · 2e clic : décroissant · 3e clic : ordre d\'origine';
      th.setAttribute('aria-sort', st && st.i === i ? (st.dir > 0 ? 'ascending' : 'descending') : 'none');
      const go = () => { const c = SORT[k]; if (c && c.i === i && c.dir < 0) delete SORT[k]; else SORT[k] = {i, dir: c && c.i === i ? -1 : 1}; render(); };
      th.onclick = go; th.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    if (st) sortTable(tb, st.i, st.dir);
  });
}
function filtered(){
  const q = filt.q.toLowerCase();
  return (filt.client ? SX() : SHOW_HIST ? SXP() : SXQ()).filter(s => (!filt.client || s.client===filt.client) && (!filt.statut || etat(s)===filt.statut) && (!filt.prio || prio(s)[1]===filt.prio)
    && (!q || [s.titre,s.client,s.formateur,s.ref,s.facture,s.devis,s.lieu].join(' ').toLowerCase().includes(q)));
}
const ALIAS=[['djezzy','djezzy'],['hamoud','hamoud'],['mosta','mosta'],['oravio','mosta'],['az grand','az'],['az hotel','az'],['amidor','amidor'],['baraka','baraka'],['rail log','rail'],['stellantis','stellantis'],['profert','profert'],['holiday','holiday'],['biolux','biolux'],['ccbo','ccbo'],['agb','agb'],['ovitale','ovitale'],['housing','housing'],['ayrade','ayrade'],['cosider','cosider'],['afia','afia'],['setram','setram'],['jvgas','jvgas'],['seor','seor'],['top glove','topgloves'],['sheraton','sheraton'],['renaissance','renaissance'],['dekinsan','dekinsan'],['amir 2000','amir'],['amir2000','amir'],['mht','mht'],['handassa','mht'],['evidencia','evidencia']];
function logo(c, sz=''){ const k=logoKey(c); if (k) return `<span class="lg ${sz}"><img src="${REF.logos[k]}" alt="Logo ${esc(c)}"></span>`;
  const ini=String(c||'?').replace(/\(.*\)/,'').replace(/[^\p{L}\p{N}\s–-]+/gu,' ').split(/[\s–-]+/).filter(w=>w&&!/^(de|du|des|la|le|el|club|hôtel|hotel)$/i.test(w)).map(w=>w[0]).join('').slice(0,3).toUpperCase();
  return `<span class="lg mono ${sz}" aria-hidden="true">${esc(ini||'?')}</span>`; }
const clients = () => [...new Set([...REF.clients.map(c => c[0]), ...SX().map(s => s.client)])];
function vSessions(){
  const rows = filtered().sort((a,b) => a.client.localeCompare(b.client) || (b.debut||'').localeCompare(a.debut||''));
  let last = '', html = filt.client ? psRows(rows) : '';
  for (const s of (filt.client ? [] : rows)){
    if (!SORT['sessions:#0'] && s.client !== last){ last = s.client; html += `<tr class="grp"><td colspan="5"><span class="who">${logo(s.client,'s')}${esc(s.client)}</span></td></tr>`; }
    html += `<tr data-open="${esc(s.id)}"><td class="d">${fd(s.debut)}</td><td>${SORT['sessions:#0'] ? `<span class="who">${logo(s.client,'s')}<b>${esc(s.client)}</b></span> ` : ''}${esc(s.titre)}${isNewS(s) ? ' <span class="pill p-n">🆕 Nouvelle</span>' : ''}<div class="note">${esc(s.parcours||'')}</div></td><td class="hide-s">${esc(s.formateur||'')}${confIds().has(s.id) ? ' <span class="pill p-o" title="Ce formateur a une autre session aux mêmes dates">⚠</span>' : ''}</td><td class="hide-s">${esc(etat(s))}</td><td>${pill(s)}</td></tr>`;
  }
  const nv = rows.filter(s => prio(s)[1]==='v').length;
  const bulk = filt.prio==='v' && nv ? `<div class="bulk"><span><b>${nv} dossier(s) terminés depuis plus de ${OLD_DAYS} jours (ou sans date)</b> ont encore des étapes non cochées. Vérifiez la liste, puis clôturez : le statut passe à « Clôturée » et une trace est ajoutée aux observations. Aucune étape n'est cochée.</span><button type="button" class="btn" id="b-clos" data-n="${nv}">Clôturer les ${nv} dossiers affichés</button></div>` : '';
  return `<h1>Sessions</h1><p class="sub">${rows.length} session(s)${PF && !filt.client ? ' · portefeuille ' + esc(PF === 'Autres' ? 'hors Sabrina et Rahim' : 'de ' + PF) : ''} · ${SHOW_HIST || filt.client ? 'historique compris' : 'depuis le 1<sup>er</sup> novembre 2026 et à venir'} · toutes les entreprises sont réelles.</p>${q4Banner()}${bulk}
  <div class="bar"><input id="q" placeholder="Rechercher (formation, formateur, n° facture…)" value="${esc(filt.q)}">
  <select id="fc" aria-label="Partenaire"><option value="">Tous les partenaires</option>${clients().map(c => `<option ${c===filt.client?'selected':''}>${esc(c)}</option>`).join('')}</select>
  <select id="fs"><option value="">Tous statuts</option>${STATUTS.map(c => `<option ${c===filt.statut?'selected':''}>${c}</option>`).join('')}</select>
  <select id="fp"><option value="">Toutes priorités</option><option value="r" ${filt.prio==='r'?'selected':''}>🔴 En retard</option><option value="o" ${filt.prio==='o'?'selected':''}>🟠 À faire aujourd'hui</option><option value="g" ${filt.prio==='g'?'selected':''}>🟢 OK</option><option value="v" ${filt.prio==='v'?'selected':''}>🔵 Anciens dossiers à vérifier</option><option value="x" ${filt.prio==='x'?'selected':''}>⚪ Non applicable</option></select>
  <select id="fpf">${PFS.map(([v,l]) => `<option value="${v}" ${PF===v?'selected':''}>${v ? 'Portefeuille : ' + l : 'Tous les portefeuilles'}</option>`).join('')}</select>
  <button class="btn alt" id="b-hist" aria-pressed="${SHOW_HIST}">${SHOW_HIST ? "Masquer l'historique" : "Afficher l'historique (" + SXP().filter(isHist).length + ")"}</button><button class="btn sky" id="b-new">+ Nouvelle session</button></div>
  <div class="tbl"><table><thead><tr><th>Début</th><th>Formation</th><th class="hide-s">Formateur</th><th class="hide-s">Statut</th><th>Priorité</th></tr></thead><tbody>${html || `<tr><td colspan="5" class="empty">Aucune session.</td></tr>`}</tbody></table></div>`;
}
const PF_OF = {};
const pfOwner = c => PF_OF[c] || '';
let refTab = 'f';
let L = [], lTab = 'simple', lf = {q:'', st:'', client:'', form:'', nat:''}, ASSETS = null;
const RUBS = {resto:'Traiteur et restauration', hotel:'Hôtel et hébergement', exp:'Envois et expéditions', fact:'Factures originales', vol:'Gestion des déplacements'};
const LST = {
  resto:['À réserver','En attente de confirmation','Confirmée','Réalisée','Annulée'],
  hotel:['À réserver','Réservation demandée','En attente de confirmation','Confirmée','Annulée'],
  exp:['À préparer','Prêt à expédier','Expédié','En transit','Livré','Incident'],
  fact:['À envoyer','Expédiée','Réceptionnée'],
  vol:['À déterminer','À réserver','Option identifiée','Réservé','Billet transmis','Organisé','Annulé']
};
const LPAY = ['Non renseigné','En attente de facture','Facture reçue – non réglée','Partiellement réglée','Réglée'];
const NATS = ['Fournitures','Factures originales','Documents administratifs','Attestations de formation','Certificats','Supports de formation','Autres documents ou matériels'];
const NEC = ['Oui','Non','À confirmer'];
const OLDCAT = {'Restauration et traiteur':'resto','Hébergement':'hotel','Expéditions et envois physiques':'exp','Transport et déplacements':'vol'};
const OLDNAT = {'Envoi de factures':'Factures originales',"Envoi d'attestations et de certificats":'Attestations de formation','Envoi de supports pédagogiques':'Supports de formation','Autres documents et matériels':'Autres documents ou matériels','Expédition de fournitures':'Fournitures','Envois FedEx et autres prestataires de livraison':'Autres documents ou matériels'};
const num = x => (x === null || x === undefined || x === '' || isNaN(+x)) ? null : +x;
const spanDays = (a,b) => { const x = pd(a), y = pd(b||a); return x && y && y >= x ? Math.round((y-x)/864e5)+1 : null; };
const nights = (a,b) => { const x = pd(a), y = pd(b); return x && y && y > x ? Math.round((y-x)/864e5) : null; };
const sessOf = id => id ? S.find(s => s.id===id) : null;
const sessLabel = id => { const s = sessOf(id); return s ? s.titre : (id||''); };
const lClients = () => [...new Set([...clients(), ...S.filter(isMBA).map(s => s.client)])].filter(Boolean).sort((a,b) => a.localeCompare(b,'fr'));
const DEAD = ['Annulée','Annulé'];
function facNums(txt){ const out = [], re = /FAC\/1\/((?:\d{4}(?:,\s*)?)+)\/(\d{4})/g; let m; while ((m = re.exec(txt||''))) m[1].split(/,\s*/).filter(Boolean).forEach(n => out.push(`FAC/1/${n}/${m[2]}`)); return out; }
function norm(o){
  const r = {...o}; r.rub = o.rub || OLDCAT[o.cat] || 'exp';
  if (!Array.isArray(r.pj)) r.pj = [];
  if (r.rub==='exp'){
    if (!Array.isArray(r.natures)) r.natures = OLDNAT[o.souscat] ? [OLDNAT[o.souscat]] : [];
    if (r.transp === undefined){ const p = o.prestataire||''; r.transp = /fedex/i.test(p) ? 'FedEx' : /^remise/i.test(p) ? 'Remise en main propre' : p ? 'Autre transporteur' : ''; if (r.transpNom === undefined) r.transpNom = /fedex/i.test(p) ? '' : ((p.match(/\(([^)]+)\)/)||[])[1] || (r.transp==='Autre transporteur' ? p : '')); }
    if (!Array.isArray(r.factures)) r.factures = facNums(o.obs);
    if (!LST.exp.includes(r.statut)) r.statut = {'Expédiée':'Expédié','Livrée':'Livré','Réalisée':'Livré','À expédier':'Prêt à expédier'}[o.statut] || (/à faire|restant/i.test(o.designation||'') ? 'Prêt à expédier' : 'À préparer');
    if (r.contenu === undefined) r.contenu = o.designation || '';
    if (r.quantite === undefined){ const q = [...(o.designation||'').matchAll(/(\d+) (attestations|cartables)/g)]; r.quantite = q.length===1 ? +q[0][1] : null; }
  }
  if (r.rub==='vol'){
    if (r.compagnie === undefined) r.compagnie = o.prestataire || '';
    if (r.heure === undefined){ const h = (o.obs||'').match(/(\d{2}:\d{2})/); r.heure = h ? h[1] : ''; }
    if (!LST.vol.includes(r.statut)) r.statut = {'Réalisée':'Billet transmis','Confirmé':'Billet transmis','Confirmée':'Billet transmis','Annulée':'Annulé'}[o.statut] || 'À réserver';
    if (r.nec === undefined) r.nec = 'Oui';
  }
  if (r.rub==='resto'){ if (!LST.resto.includes(r.statut)) r.statut = {'Prestation réalisée':'Réalisée','Réservation confirmée':'Confirmée','Effectif final confirmé':'Confirmée','Demande envoyée':'En attente de confirmation','À confirmer':'En attente de confirmation','Annulée':'Annulée'}[o.statut] || 'À réserver'; if (r.nec === undefined) r.nec = 'Oui'; if (r.traiteur === undefined) r.traiteur = o.prestataire || ''; }
  if (r.rub==='hotel'){ if (!LST.hotel.includes(r.statut)) r.statut = {'Réalisée':'Confirmée','Annulée':'Annulée'}[o.statut] || 'À réserver'; if (r.hotel === undefined) r.hotel = o.prestataire || ''; }
  if (r.cout === undefined) r.cout = num(o.ttc) ?? (num(o.ht) !== null ? num(o.ht)*1.19 : null);
  if (!LPAY.includes(r.paiement)) r.paiement = r.paiement==='Non réglée' ? 'Facture reçue – non réglée' : 'Non renseigné';
  return r;
}
const lAll = () => L.map(norm).filter(o => RUBS[o.rub] && o.rub !== 'fact');
function autoCost(o){
  if (o.rub==='resto' && Array.isArray(o.prest)) return lgRestoCost(o); // patch57
  if (o.rub==='resto'){ const t = num(o.tarif), p = num(o.participants), j = num(o.jours) ?? spanDays(o.date, o.fin); if (t !== null && p && j) return t*p*j; }
  if (o.rub==='hotel'){ const t = num(o.tarif), n = nights(o.date, o.fin); if (t !== null && n) return t*n; }
  return null;
}
function lcost(o){ if (o.rub==='fact') return null; if (o.nec==='Non' || DEAD.includes(o.statut)) return 0; return autoCost(o) ?? num(o.cout); }
function lAlert(o){
  const sd = sessOf(o.formation);
  if (o.rub==='fact'){ if (o.statut !== 'À envoyer') return null; const end = days(o.sess?.[0]?.fin || o.sess?.[0]?.debut); return end !== null && end < -30 ? ['r','Facture à transmettre, en retard'] : ['o','Facture à transmettre']; }
  if (o.rub==='exp'){
    if (o.statut==='Incident') return ['r',"Incident d'expédition"];
    if (['À préparer','Prêt à expédier'].includes(o.statut)){ const end = days(sd?.fin || sd?.debut); return end !== null && end < -15 ? ['r', o.statut+', en retard'] : ['o', o.statut]; }
    return null;
  }
  if (DEAD.includes(o.statut) || o.nec==='Non') return null;
  const d = days(o.date || sd?.debut);
  if (o.nec==='À confirmer') return [d !== null && d <= 7 ? 'r' : 'o', 'Besoin à confirmer'];
  if (o.nec !== 'Oui') return null;
  const wait = o.rub==='resto' ? ['À réserver','En attente de confirmation'].includes(o.statut) : o.rub==='hotel' ? ['À réserver','Réservation demandée','En attente de confirmation'].includes(o.statut) : ['À réserver','Option identifiée'].includes(o.statut);
  if (wait) return [d !== null && d <= 7 ? 'r' : 'o', (d !== null && d < 0 ? 'En retard : ' : '') + o.statut.toLowerCase()];
  return null;
}
function lLabel(o){
  if (o.rub==='resto') return o.traiteur ? 'Restauration · ' + o.traiteur : (o.designation || 'Restauration');
  if (o.rub==='hotel') return o.hotel || o.designation || 'Hébergement';
  if (o.rub==='vol') return [o.compagnie, o.trajet].filter(Boolean).join(' · ') || o.designation || "Billet d'avion";
  if (o.rub==='fact') return 'Facture ' + o.num;
  return o.contenu || o.designation || (o.natures||[]).join(', ') || 'Expédition';
}
const necPill = v => v==='Oui' ? '<span class="pill p-s">Nécessaire</span>' : v==='Non' ? '<span class="pill p-x">Non nécessaire</span>' : v==='À confirmer' ? '<span class="pill p-o">À confirmer</span>' : '<span class="pill p-u">Non renseigné</span>';
const stPill = s => !s ? '<span class="pill p-u">Non renseigné</span>' : `<span class="pill p-${['Confirmée','Confirmé','Livré','Réceptionnée','Réservation confirmée','Effectif final confirmé','Prestation réalisée','Réalisée','Billet transmis','Organisé'].includes(s) ? 'g' : ['Expédié','Expédiée','Réservé','En transit','Prêt à expédier'].includes(s) ? 's' : s==='Incident' ? 'r' : DEAD.includes(s) ? 'x' : 'o'}">${esc(s)}</span>`;
const payPill = s => `<span class="pill p-${s==='Réglée' ? 'g' : s==='Facture reçue – non réglée' ? 'r' : s==='Partiellement réglée' || s==='En attente de facture' ? 'o' : 'u'}">${esc(s||'Non renseigné')}</span>`;
const yn = v => v==='Oui' ? 'Oui' : v==='Non' ? 'Non' : '<span class="note">Non renseigné</span>';
const alertPill = o => { const a = lAlert(o); return a ? `<div><span class="pill p-${a[0]}">● ${esc(a[1])}</span></div>` : ''; };
const costCell = o => { if (o.nec==='Non') return '<span class="note">—</span>'; const v = lcost(o); return v===null ? '<span class="note">à saisir</span>' : money(v) + (autoCost(o) !== null ? '<div class="note">calculé</div>' : ''); };
const who = o => `<b>${esc(o.client || o.projet || '—')}</b>${o.formation ? `<div class="note">${esc(sessLabel(o.formation))}</div>` : ''}`;
const dates = (a,b) => fd(a) + (b && b !== a ? ' → ' + fd(b) : '');
function lMatch(o){
  if (lf.client && o.client !== lf.client) return false;
  if (lf.form && o.formation !== lf.form && !(o.sess||[]).some(s => s.id===lf.form)) return false;
  return true;
}
/* ===== Checklist logistique (28/12/2026) : une ligne par session, six cases. Même code dans l'application de la direction et dans celle de l'équipe. =====
   Un clic sur une case ouvre ses choix : Hébergement, Transport (avion, route, aucun), Traiteur (oui ou non, nombre d'apprenants, bon de commande), Attestations préparées, Facture générée, FedEx (facture, attestations, fournitures).
   Vert : fait, ou rien à faire pour l'école (par route, pas de transport…). Bleu ciel : en cours. Rouge : délai dépassé (72 heures avant le début ; 7 jours après la fin pour attestations, facture et FedEx). Sans couleur : pas commencé, dans les délais. Une session faite reste à sa semaine, en vert.
   « Préparées » est l'étape du même nom dans le volet Attestations ; les autres réponses tiennent dans le champ statut de la fiche « Besoins » (LB-<session>) ; l'envoi des attestations et de la facture reste l'étape de la session (attest, factenv),
   donc ce que Sabrina, Rahim ou la direction coche ailleurs est déjà coché ici. Aucune fiche d'hôtel, de billet ou d'envoi n'est modifiée ni supprimée. */
const LO_K = {hotel: ['🏨', 'Hébergement', ['hotel']], vol: ['🧳', 'Transport', ['vol']], fourn: ['📦', 'Fournitures', ['four']], trait: ['🍽️', 'Traiteur', ['trait']], att: ['🎓', 'Attestations', ['pat']], fac: ['🧾', 'Facture', ['pfa']], fedex: ['🚚', 'FedEx', ['factenv', 'attest', 'four']]};
// Tâche : icône, nom enregistré, ce que dit la cloche, nom court dans FedEx
const LO_A = {hotel: ['🏨', 'Hébergement', "Réserver l'hébergement"], vol: ['🧳', 'Transport', 'Organiser le transport'], trait: ['🍽️', 'Traiteur', 'Régler le traiteur'], four: ['📦', 'Envoi fournitures', 'Envoyer les fournitures', 'Fournitures'], pat: ['🎓', 'Attestations préparées', 'Préparer les attestations'], pfa: ['🧾', 'Facture générée', 'Générer la facture'], attest: ['🎓', 'Envoi attestations', 'Envoyer les attestations', 'Attestations'], factenv: ['🧾', 'Envoi facture', 'Envoyer la facture', 'Facture']};
const LO_AV = ['hotel', 'vol', 'trait', 'four'], LO_AP = ['pat', 'pfa', 'attest', 'factenv'], LO_T = Object.keys(LO_A), LO_COL = Object.keys(LO_K), LO_DEB = '2026-11-01', LO_MAX = 180;
const LO_MOT = {fait: 'fait', cours: 'en cours', todo: 'à faire', na: 'rien à faire'}, LO_TR = {avion: ['✈️', 'Avion'], route: ['🚗', 'Par la route']};
// Fournitures : la formation a lieu dans l'une des deux écoles (rien à envoyer) ou ailleurs (à envoyer avant le début). Une seule réponse, montrée aussi dans FedEx
const LO_FO = {oran: 'École Oran', bz: 'École Bab Ezzouar'}, LO_ME = {avion: 'avion', route: 'route', oran: 'école Oran', bz: 'école Bab Ezzouar', hors: 'hors école'};
const loLieu = s => { const x = nrm(s.lieu || ''), ec = /evidencia|\becole\b/.test(x), bz = /bab ?ez+ouar|rezig kadda/.test(x), or = /bir ?el ?djir/.test(x); return !x || /en ligne|visio|zoom|teams|a distance|a confirmer|a definir/.test(x) || /^(oran|alger)$/.test(x.trim()) || (bz && or) ? '' : bz && (ec || /rezig kadda/.test(x)) ? 'bz' : or && (ec || /lot 119/.test(x)) || ec && /\boran\b/.test(x) && !bz ? 'oran' : ec || bz || or ? '' : 'hors'; };
const LO = {w: 0, b: -1, ag: false, mo: '', vieux: false, q: '', cl: false, nb: 5, m: '', tout: {}, av: {}, fini: false, loc: {}, t: {}, file: Promise.resolve()};
const loX = sid => (LE.t || {})[sid] || {}, loM = s => /mba corporate/i.test(s.client || '');
const loLire = sid => { const r = {}; for (const p of String((loX(sid).mba ? loX(sid).cases : (lgDoc('LB-' + sid) || {}).statut) || '').split(' ; ')){ const m = /^(.+) : (fait|en cours|à faire|rien à faire)(?:, (avion|route|école Oran|école Bab Ezzouar|hors école))?(?: \((\d{4}-\d{2}-\d{2})\))?$/.exec(p.trim()), k = m && LO_T.find(x => LO_A[x][1] === m[1]); if (k) r[k] = {e: Object.keys(LO_MOT).find(x => LO_MOT[x] === m[2]), m: m[3] ? Object.keys(LO_ME).find(x => LO_ME[x] === m[3]) : '', d: m[4] || ''}; } return r; };
const loEcr = r => LO_T.filter(k => r[k] && k !== 'trait').map(k => `${LO_A[k][1]} : ${LO_MOT[r[k].e]}${r[k].m ? ', ' + LO_ME[r[k].m] : ''}${r[k].d ? ` (${r[k].d})` : ''}`).join(' ; ');
// Modules MBA Corporate (vendredi et samedi) : la base n'en donne que le module, les dates, le lieu et l'intervenant
const loMba = () => Object.entries(LE.t || {}).filter(([, x]) => x.mba).map(([id, x]) => ({...x.mba, id, client: 'MBA Corporate', titre: String(x.mba.titre || '').replace(/\(\s*(?:mme|mr|m\.|dr|pr)[^)]*\)\s*/i, '')})).filter(s => !['Annulée', 'Reportée', 'Clôturée'].includes(s.statut));
const loS = sid => loMba().find(x => x.id === sid) || S.find(x => x.id === sid);
// Une semaine va du dimanche au samedi : les modules du vendredi et du samedi sont dans la semaine qui se termine. Une session n'est que dans la semaine de son premier jour.
const loDim = n => lgAddD(lgT(), 7 * n - pd(lgT()).getDay()), LO_SEM = {'-1': 'Semaine dernière', 0: 'Cette semaine', 1: 'Semaine prochaine', 2: "Semaine d'après"}, loSn = w => 'S' + (w > 0 ? '+' + w : w || ''), loW = d => Math.floor(Math.round((pd(d) - pd(loDim(0))) / 864e5) / 7), loSem = (s, n) => s.debut < loDim(n + 1) && (s.fin || s.debut) >= loDim(n); // une session à cheval sur deux semaines se voit dans les deux
const loSess = () => loMba().filter(s => s.debut >= LO_DEB && s.debut <= lgAddD(lgT(), LO_MAX)).concat(S.filter(s => s.debut && !s.histo && !isMBA(s) && !/^(DEMO|TEST)/i.test(s.id) && lgSessOn(s) && (s.fin || s.debut) >= LO_DEB && s.debut <= lgAddD(lgT(), LO_MAX)));
const loFinie = s => (s.fin || s.debut) < lgT();
const loOk = e => e === 'fait' || e === 'na';
// Attestations : une seule vérité, l'étape « Préparées » de la fiche d'attestations (volet Attestations)
const loAtt = sid => ATD[sid] || Object.values(ATD).find(d => d.sid === sid || (d.liees || []).includes(sid));
const loEt = (sid, k) => { const p = ((loAtt(sid) || {}).et || {})[k]; return !!(p && p.v); }, loPrep = sid => loEt(sid, 'prep');
const loParti = s => s.attest === 'Oui' || ['envcli', 'fedex', 'recu'].some(k => loEt(s.id, k)); // envoyées, qui que ce soit qui l'ait coché, dans l'un ou l'autre écran
// État d'une tâche : la réponse donnée ici, sinon ce que disent déjà les fiches et les étapes de la session
const loTard = (s, k) => LO_AP.includes(k) ? lgT() > lgAddD(s.fin || s.debut, 7) : s.debut <= lgAddD(lgT(), 3);
function loEtat(s, k, by, M){
  if (k === 'trait') return loTrait(s); // sa réponse a sa propre place dans la base
  const ap = LO_AP.includes(k), r = M[k], fini = loFinie(s), tard = loTard(s, k), aF = (d, m) => ({e: 'todo', tard, d, m});
  if (loM(s) && (ap || k === 'four')) return {e: 'na', x: true}; // module MBA : ni attestation ni facture ici
  if (k === 'attest' || k === 'factenv') return (k === 'attest' ? loParti(s) : s[k] === 'Oui') ? {e: 'fait'} : s[k] === 'N/A' ? {e: 'na'} : r && r.e === 'cours' ? {e: 'cours', tard} : aF();
  if (ap){ const e = k === 'pat' ? 'attest' : 'factenv';
    if (s[e] === 'N/A') return {e: 'na'};
    if ((k === 'pat' ? loParti(s) : s[e] === 'Oui') || (k === 'pat' ? loPrep(s.id) : r ? r.e === 'fait' : s.facture)) return {e: 'fait'};
    if (r && r.e === 'cours') return {e: 'cours', tard};
    if (k === 'pfa') return aF();
    const N = ((loAtt(s.id) || {}).ap || []).filter(a => !a.ann && a.ref).map(a => a.ref), nu = [s.attdeb || N[0], s.attfin || N[N.length - 1]].filter(Boolean).map(x => String(x).split('|').pop());
    return nu.length ? {...aF(), t: 'À vérifier', d: 'n° ' + [...new Set(nu)].join(' à ')} : aF(); } // lot préparé par Rahim, Sabrina ou l'application : Ouarda vérifie, puis coche
  const D = (by[s.id] || []).filter(o => o.rub === (k === 'four' ? 'exp' : k) && !DEAD.includes(o.statut) && o.nec !== 'Non'), n = lgNeed(s);
  let det = '', mode = (r && r.m) || '', deja = false, cours = false, besoin = D.length > 0;
  if (k === 'hotel'){ besoin = besoin || n.hotel !== 'Non'; det = D.map(o => o.hotel).filter(Boolean).join(', '); deja = D.length > 0 && D.every(o => LG_OKH.includes(o.statut)); cours = D.some(o => ['Réservation demandée', 'En attente de confirmation'].includes(o.statut)); }
  if (k === 'vol'){ besoin = besoin || n.vol !== 'Non'; deja = D.length > 0 && lgTripsOf(s).every(lgTripOk); cours = D.some(o => o.statut === 'Option identifiée'); if (!mode){ const a = D.map(o => String(o.modeA || o.modeR || '')).find(Boolean) || ''; mode = /^avion/.test(a) ? 'avion' : /^perso/.test(a) || (deja && /^orga/.test(a)) ? 'route' : ''; } }
  if (k === 'four'){ besoin = besoin || (n.four !== 'Non' && n.mode === 'Expédition'); deja = D.length > 0 && D.every(o => ['Expédié', 'En transit', 'Livré'].includes(o.statut)); cours = D.some(o => o.statut === 'Prêt à expédier'); }
  if (k === 'four' && !fini){
    const l = loLieu(s), h = l === 'hors' ? l : '';
    if (r) return r.e === 'na' ? {e: 'na', m: r.m || (h ? '' : l)} : r.e === 'todo' ? aF('', h) : {e: r.e, m: 'hors', ...(r.e === 'cours' ? {tard} : {})};
    if (deja) return {e: 'fait', m: 'hors'};
    if (cours) return {e: 'cours', m: 'hors', tard};
    return l && !h ? {e: 'na', m: l} : ['Oui', 'N/A'].includes(s.logist) || (lgDoc('LB-' + s.id) || {}).four === 'Non' ? {e: 'na', v: true} : aF('', h);
  }
  if (r && r.e === 'na') return {e: 'na', ...(r.m ? {m: r.m} : {})};
  if (fini) return besoin && (k !== 'four' || deja || (r && r.e === 'fait')) || (r && r.e === 'fait') ? {e: 'fait', d: det, m: mode} : {e: 'na'}; // la formation a eu lieu : plus rien à réserver
  if (r && r.e === 'todo') return aF(det, mode === 'route' ? '' : mode);
  if (mode === 'route') return {e: 'fait', d: det, m: mode}; // il vient seul, par la route : rien à faire pour l'école
  if (r && r.e === 'fait') return r.d && r.d !== s.debut ? {e: 'cours', t: 'Dates changées', tard, m: mode} : {e: 'fait', d: det, m: mode};
  if (['Oui', 'N/A'].includes(s.logist)) return besoin ? {e: 'fait', d: det, m: mode} : {e: 'na'};
  if (r && r.e === 'cours') return {e: 'cours', d: det, m: mode, tard};
  if (!besoin) return {e: 'na'};
  return deja ? {e: 'fait', d: det, m: mode} : cours ? {e: 'cours', d: det, m: mode, tard} : aF(det, mode);
}
function loRangs(){
  const by = lgByF(), R = {av: [], ap: [], fini: []};
  for (const s of loSess()){ const M = loLire(s.id), fini = loFinie(s), c = {}, r = {s, c, fini}; let att = LO.m.startsWith(s.id + '|');
    for (const k of LO_T){ const l = LO.loc[s.id + '|' + k]; c[k] = l ? {...l, m: l.m || (k === 'four' && l.e === 'todo' && loLieu(s) === 'hors' ? 'hors' : ''), tard: loTard(s, k)} : loEtat(s, k, by, M); if (l) att = true; }
    const L = fini ? LO_T : LO_AV; r.tard = L.some(k => !loOk(c[k].e) && c[k].tard); r.ok = !att && L.every(k => loOk(c[k].e)); (r.ok ? R.fini : fini ? R.ap : R.av).push(r); }
  R.av.sort((a, b) => a.s.debut.localeCompare(b.s.debut) || a.s.id.localeCompare(b.s.id)); const f = (a, b) => (a.s.fin || a.s.debut).localeCompare(b.s.fin || b.s.debut) || a.s.id.localeCompare(b.s.id); R.ap.sort(f); R.fini.sort((a, b) => f(b, a)); return R;
}
// La cloche : une seule ligne par session, la prochaine chose à faire, si le délai est passé ou si la formation commence dans les 72 heures. Une session lointaine ne sonne jamais. Une réponse fait taire la session jusqu'au lendemain.
const loMem = () => { try { return JSON.parse(localStorage.getItem('ev-lo-rep') || '{}') || {}; } catch (e) { return {}; } };
function loNoter(c){ const T = lgT(), m = Object.fromEntries(Object.entries(loMem()).filter(x => x[1] === T)); m[c.split('|')[0]] = T; try { localStorage.setItem('ev-lo-rep', JSON.stringify(m)); } catch (e) {} }
function loInstances(R){
  trCharger();
  const m = loMem(), T = lgT(), L = []; R = R || loRangs();
  for (const r of [...R.av, ...R.ap]){ if (m[r.s.id] === T || r.s.debut < loDim(-1)) continue; const k = (r.fini ? LO_AP : LO_AV).find(k => !loOk(r.c[k].e)); if (!k) continue; const x = r.c[k];
    if (x.tard) L.push({c: r.s.id + '|' + k, k, titre: (x.t === 'À vérifier' ? 'Vérifier les attestations' : k === 'trait' && x.e === 'cours' ? 'Commander le traiteur' : k === 'four' && !x.m ? 'Fournitures : à cocher' : LO_A[k][2]) + ' · ' + r.s.client, sous: (r.fini ? 'Formation terminée le ' : 'Formation le ') + lgDc(r.fini ? r.s.fin || r.s.debut : r.s.debut) + (x.t ? ' · ' + x.t.toLowerCase() : x.e === 'cours' ? ' · en cours' : '')}); }
  return L;
}
const loTitre = s => String(s.titre || '').replace(/\s*\(\s*interv[^)]*\)?/i, '').replace(/^.*?\|\s*/, '').replace(/^\s*formation\s*:\s*/i, '').trim() || s.titre || '';
const loPer = s => { const a = pd(s.debut), b = pd(s.fin || s.debut), m = d => d.toLocaleDateString('fr-FR', {month: 'short'}); return +a === +b ? `${a.getDate()} ${m(a)}` : a.getMonth() === b.getMonth() ? `${a.getDate()} au ${b.getDate()} ${m(b)}` : `${a.getDate()} ${m(a)} au ${b.getDate()} ${m(b)}`; };
// Ce que montre une case : couleur, texte, précision
function loMontre(r, k){
  const c = r.c, x = c[LO_K[k][2][0]], nb = n => ({e: 'todo', t: n, tard: x.tard}), plus = {e: 'plus', t: 'Après'}, RF = {e: 'fait', t: 'Rien à faire'};
  if (k === 'hotel') return x.e === 'na' ? RF : x.e === 'fait' ? {e: 'fait', t: 'Réservé', d: x.d} : x.e === 'cours' ? {e: 'cours', t: x.t || 'En cours', tard: x.tard} : nb('À faire');
  if (k === 'vol'){ const m = x.m ? LO_TR[x.m] : null; return x.e === 'na' ? RF : x.e === 'fait' ? {e: 'fait', t: m ? m[1] : 'Organisé', p: m && m[0]} : x.e === 'cours' ? {e: 'cours', t: x.t || (m ? m[1] : 'En cours'), p: m && m[0], d: x.t ? '' : m ? 'en cours' : '', tard: x.tard} : nb('À faire'); }
  if (k === 'fourn') return x.e === 'na' ? {e: 'fait', t: LO_FO[x.m] || (r.fini || x.v ? 'Rien à faire' : "Pas d'envoi"), d: LO_FO[x.m] ? "pas d'envoi" : ''} : x.e === 'fait' ? {e: 'fait', t: 'Envoyé'} : x.e === 'cours' ? {e: 'cours', t: 'À envoyer', d: 'hors école', tard: x.tard} : x.m === 'hors' ? {e: 'todo', t: 'À envoyer', d: 'hors école', tard: x.tard} : nb('À cocher');
  if (k === 'trait') return x.nc ? {e: 'neutre', t: 'Non précisé'} : x.e === 'na' ? {e: 'fait', t: x.t || 'Pas de traiteur'} : x.e === 'todo' ? nb('À faire') : x;
  if (k !== 'fedex') return x.t && x.e === 'todo' ? {e: 'todo', t: x.t, d: x.d, tard: x.tard} : x.e === 'na' ? RF : x.e === 'fait' ? {e: 'fait', t: k === 'att' ? 'Préparées' : 'Générée'} : x.e === 'cours' ? {e: 'cours', t: 'En cours', tard: x.tard} : r.fini ? nb('À faire') : plus;
  const L = LO_K.fedex[2].filter(a => c[a].e !== 'na' && (r.fini || a === 'four' || c[a].e !== 'todo')), F = L.filter(a => c[a].e === 'fait'), N = L.filter(a => c[a].e !== 'fait'), tard = N.some(a => c[a].tard), noms = A => A.map(a => LO_A[a][3]).join(', ').toLowerCase();
  if (!L.length) return r.fini ? RF : c.four.x ? plus : {...plus, d: 'pas de fournitures'};
  if (!N.length) return r.fini ? {e: 'fait', t: 'Envoyé'} : {e: 'fait', t: 'Envoyé', d: noms(F)};
  return F.length || N.some(a => c[a].e === 'cours') ? {e: 'cours', t: 'En cours', d: 'reste : ' + noms(N), tard} : {e: 'todo', t: 'À faire', d: N.length < 3 ? noms(N) : '', tard};
}
// « Attestations préparées » : Ouarda, Sabrina, Loudmila et Rahim la cochent (direction, 30/12) ; le reste est ouvert à tous ceux qui ont la Logistique
const loMain = k => LOA.peut() && (k !== 'pat' || LOA.prep());
const loDit = (c, v, l, on, cl) => `<button type="button" class="lo-ch${on ? ' on' : ''}${cl ? ' ' + cl : ''}" data-loch="${esc(c)}" data-v="${v}" aria-pressed="${!!on}">${l}</button>`;
// Ce que les anciennes fiches savent déjà (hôtel, vol, référence) se lit ici, sans montant
function loInfos(s, k){
  const j = d => d ? lgDc(d) : '', T = []; for (const o of (lgByF()[s.id] || []).filter(o => o.rub === k && !DEAD.includes(o.statut) && o.nec !== 'Non')) if (k === 'hotel') T.push([o.hotel, o.ville, o.date && 'du ' + j(o.date) + (o.fin ? ' au ' + j(o.fin) : ''), o.chambre, o.ref && 'réf. ' + o.ref]); else for (const z of ['A_', 'R_']) if (o[z + 'comp'] || o[z + 'heure'] || o[z + 'ref'] || o[z + 'vers']) T.push([z === 'A_' ? 'Aller' : 'Retour', [o[z + 'de'], o[z + 'vers']].filter(Boolean).join(' à '), j(o[z + 'date']), o[z + 'heure'], o[z + 'comp'], o[z + 'ref'] && 'réf. ' + o[z + 'ref']]);
  return T.map(x => x.filter(Boolean).join(' · ')).filter(Boolean).slice(0, 4).map(x => `<p class="lo-no">${esc(x)}</p>`).join('');
}
function loMenu(r, k){
  const id = r.s.id + '|', a = LO_K[k][2][0], x = r.c[a]; let h = '';
  if (k === 'hotel') h = `<div class="lo-chs">${loDit(id + a, 'cours', 'En cours', x.e === 'cours', 'cours')}${loDit(id + a, 'fait', '✓ Réservé', x.e === 'fait', 'fait')}${loDit(id + a, 'na', "Pas d'hébergement", x.e === 'na', 'fait')}</div>`;
  else if (k === 'vol') h = `<div class="lo-chs">${loDit(id + a, 'fait:route', '🚗 Par la route', x.e === 'fait' && x.m === 'route', 'fait')}${loDit(id + a, 'na', 'Pas de transport', x.e === 'na', 'fait')}${loDit(id + a, 'cours:avion', '✈️ Avion, en cours', x.e === 'cours', 'cours')}${loDit(id + a, 'fait:avion', '✈️ Billet pris', x.e === 'fait' && x.m === 'avion', 'fait')}</div>`;
  else if (k === 'fourn') h = `<div class="lo-chs">${loDit(id + a, 'na:oran', '🏫 École Oran (Bir El Djir)', x.e === 'na' && x.m === 'oran', 'fait')}${loDit(id + a, 'na:bz', '🏫 École Bab Ezzouar', x.e === 'na' && x.m === 'bz', 'fait')}${loDit(id + a, 'cours:hors', '📦 Hors école, à envoyer', x.e === 'cours', 'cours')}${loDit(id + a, 'fait:hors', '✓ Hors école, envoyé', x.e === 'fait', 'fait')}</div><p class="lo-no">Dans nos écoles, il n'y a rien à envoyer. La réponse se reporte dans FedEx.</p>`;
  else if (k === 'trait') h = trMenu(r);
  else if (k === 'att' && !loMain('pat')) h = `<p class="lo-no">${x.e === 'fait' ? '✓ Préparées et vérifiées.' : 'La case « Préparées » n\'est pas ouverte à votre compte.'}</p>`;
  else if (k !== 'fedex') h = `<div class="lo-chs">${loDit(id + a, 'todo', 'Pas encore', x.e === 'todo')}${loDit(id + a, 'cours', 'En cours', x.e === 'cours', 'cours')}${loDit(id + a, 'fait', k === 'att' ? '✓ Préparées' : '✓ Générée', x.e === 'fait', 'fait')}</div>`;
  else h = LO_K.fedex[2].filter(b => !r.c[b].x).map(b => { const no = b === 'four' && r.c[b].e === 'na', f = r.c[b].e === 'fait' || no; return `<button type="button" class="lo-fx${f ? ' fait' : ''}" role="checkbox" aria-checked="${f}" data-loch="${esc(id + b)}" data-v="${f ? 'todo' : 'fait'}"><i aria-hidden="true">${f ? '✓' : ''}</i>${LO_A[b][0]} ${LO_A[b][3]}<small>${no ? "pas d'envoi" + (LO_FO[r.c[b].m] ? ', ' + LO_FO[r.c[b].m] : '') : f ? (b === 'four' ? 'envoyées' : b === 'attest' ? 'envoyées' : 'envoyée') : r.c[b].e === 'na' ? 'rien à envoyer' : ''}</small></button>`; }).join('');
  if (k === 'hotel' || k === 'vol') h += (k === 'hotel' ? htMenu(r.s) : '') + loInfos(r.s, k) + `<button type="button" class="lo-li" data-lee="${esc(r.s.id)}">📎 Joindre ${k === 'vol' ? 'le billet' : 'la réservation'}</button>`;
  const sans = (k === 'fedex' || (k === 'fourn' && !r.fini)) && (r.fini ? LO_K.fedex[2] : ['four']).some(b => !loOk(r.c[b].e)) ? `<button type="button" class="lo-li" data-losans="${esc(r.s.id)}">${r.fini ? 'Remis autrement, sans FedEx' : 'Pas de fournitures à envoyer'}</button>` : '';
  const eff = (k === 'hotel' || k === 'vol' || k === 'fourn') && x.e !== 'todo' ? `<button type="button" class="lo-li" data-loch="${esc(id + a)}" data-v="todo">Remettre à faire</button>` : '';
  return `<div class="lo-me" role="dialog" aria-label="${LO_K[k][1]}, ${esc(r.s.client)}"><div class="lo-mt"><b>${LO_K[k][0]} ${LO_K[k][1]}</b><small>${esc(r.s.client)} · ${loPer(r.s)}</small></div>${h}<div class="lo-mb">${sans || eff || '<span></span>'}<button type="button" class="lo-ok" data-lofer>${k === 'fedex' ? 'OK' : 'Fermer'}</button></div></div>`;
}
function loCase(r, k){
  if (LO_K[k][2].every(b => r.c[b].x)) return `<td class="lo-td" data-lib="${LO_K[k][1]}"><span class="lo-ti" title="Ne concerne pas un module MBA">—</span></td>`;
  const x = loMontre(r, k), c = r.s.id + '|' + k, on = LO.m === c && LOA.peut(), cl = x.tard ? 'tard' : x.e;
  return `<td class="lo-td" data-lib="${LO_K[k][1]}"><div class="lo-c ${cl}${on ? ' ouv' : ''}"><button type="button" class="lo-b" data-lob="${esc(c)}" aria-haspopup="dialog" aria-expanded="${on}" aria-label="${esc(`${LO_K[k][1]}, ${r.s.client}, ${loPer(r.s)} : ${x.t} ${x.d || ''}${x.tard ? ', en retard' : ''}`)}"${LOA.peut() ? '' : ' disabled'}><i aria-hidden="true">${{fait: '✓', cours: '…', tard: '!'}[cl] || ''}</i><span>${x.p ? x.p + ' ' : ''}${esc(x.t)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></button>${on ? loMenu(r, k) : ''}</div></td>`;
}
// « Préparée » : une seule case pour toute la session, elle coche d'un coup ce qui restait avant la formation
function loPrete(r){ if (r.fini) return ''; const ok = LO_AV.every(k => loOk(r.c[k].e)); return `<button type="button" class="lo-pr${ok ? ' fait' : ''}" role="checkbox" aria-checked="${ok}" aria-label="Session préparée : ${esc(r.s.client)}, ${loPer(r.s)}" data-lopr="${esc(r.s.id)}"${LOA.peut() ? '' : ' disabled'}><i aria-hidden="true">${ok ? '✓' : ''}</i>Préparée</button>`; }
function loLigne(r){
  const s = r.s, c = lgCtx(s), tr = r.fini ? '' : `<small class="lo-tr">${esc(s.formateur || 'Intervenant à confirmer')}${c.ville ? ' · ' + (c.away && s.formateur ? `${esc(c.home[0])} ➜ <b>${esc(c.ville)}</b>` : esc(c.ville)) : ''}</small>`;
  return `<tr class="lo-l${loM(s) ? ' mba' : ''}"><td class="lo-s"><div class="lo-sd">${loPrete(r)}<button type="button" class="lo-o" data-loo="${esc(s.id)}" title="Ouvrir la session">${loM(s) ? '<span class="lo-mba" aria-hidden="true">MBA</span>' : logo(s.client, 's')}<span><b>${esc(s.client)}</b><em>${loPer(s)}</em><small>${esc(loTitre(s))}</small>${tr}</span></button></div></td>${LO_COL.map(k => (k === 'att' ? leCase(r) : '') + loCase(r, k)).join('')}</tr>`;
}
function loBloc(L){
  return `<div class="lo-tab"><table class="lo-tb n8"><thead><tr><th>Session</th>${LO_COL.map(k => (k === 'att' ? '<th class="lo-h">Observations</th>' : '') + `<th class="lo-h">${LO_K[k][1]}</th>`).join('')}</tr></thead><tbody>${L.map(loLigne).join('')}</tbody></table></div>`;
}
const loRep = c => c.endsWith('|trait') ? `<span class="lo-nb">${trX(c.split('|')[0]).rep ? '' : `<button type="button" class="lo-m fait" data-ltx="${esc(c)}">Pas de traiteur</button>`}<button type="button" class="lo-m cours" data-lonx="${esc(c)}">Ouvrir</button></span>` : !loMain(c.split('|')[1]) ? '<small class="lo-no">À vérifier</small>' : `<span class="lo-nb">${[['fait', 'Fait'], ['cours', 'En cours'], ['todo', 'Non fait']].map(([v, l]) => `<button type="button" class="lo-m ${v}" data-lor="${v}" data-loc="${esc(c)}"${LOA.peut() ? '' : ' disabled'}>${l}</button>`).join('')}</span>`;
const loCloche = I => !LO.cl ? '' : `<section class="lo-cl" aria-label="En instance"><div class="lo-clt"><b>${I.length ? 'En instance : où en êtes-vous ?' : '✓ Rien en instance'}</b><button type="button" class="lo-x" data-locl aria-label="Fermer">✕</button></div>${I.slice(0, LO.nb).map(x => `<div class="lo-n"><span class="lo-ni" aria-hidden="true">${LO_A[x.k][0]}</span><span class="lo-nt"><b>${esc(x.titre)}</b><small>${esc(x.sous)}</small></span>${loRep(x.c)}</div>`).join('')}${I.length > LO.nb ? `<button type="button" class="lo-p" data-lonb>Voir la suite (${I.length - LO.nb})</button>` : ''}</section>`;
const loFait = r => (r.fini ? LO_T : LO_AV).every(k => loOk(r.c[k].e));
// Couleur d'une session, d'un jour ou d'une semaine : rouge s'il y a du retard, vert si tout est fait, bleu ciel si c'est en cours
const loCoul = r => { const L = (r.fini ? LO_T : LO_AV).map(k => r.c[k]); return L.some(x => !loOk(x.e) && x.tard) ? 'tard' : L.every(x => loOk(x.e)) ? 'fait' : L.some(x => x.e === 'cours') ? 'cours' : 'todo'; };
const loPire = L => { const C = L.map(loCoul); return !C.length ? '' : C.includes('tard') ? 'tard' : C.every(c => c === 'fait') ? 'fait' : C.includes('cours') ? 'cours' : 'todo'; };
const LO_DIT = {fait: 'tout est fait', cours: 'en cours', tard: 'en retard', todo: 'à préparer', '': 'aucune session'};
const loAller = w => { LO.w = Math.max(loW(LO_DEB), Math.min(loW(lgAddD(lgT(), LO_MAX)), w)); LO.b = Math.min(LO.w, Math.max(LO.b, LO.w - 3)); LO.vieux = false; LO.q = ''; LO.m = ''; };
// Les semaines : la précédente, celle en cours et les deux suivantes restent toujours là, même quand tout est coché ; les flèches et l'agenda vont plus loin
function loBande(sem, libre){
  const f = (n, s, l, off) => `<button type="button" class="lo-fl" data-lofl="${n}" aria-label="${l}"${off ? ' disabled' : ''}>${s}</button>`;
  return `<div class="lo-bd">${f(-1, '‹', 'Semaine précédente', LO.w <= loW(LO_DEB))}<div class="lo-sem" role="group" aria-label="Choisir la semaine">${[0, 1, 2, 3].map(i => { const w = LO.b + i, on = libre && LO.w === w, c = loPire(sem(w)); return `<button type="button" class="${c}${on ? ' on' : ''}" data-low="${w}" aria-pressed="${on}" aria-label="${loSn(w)}, ${LO_SEM[w] || 'semaine'}, ${loPer({debut: loDim(w), fin: lgAddD(loDim(w), 6)})} : ${LO_DIT[c]}"><b><i aria-hidden="true"></i>${loSn(w)}</b>${LO_SEM[w] ? `<span>${LO_SEM[w]}</span>` : ''}<small>${loPer({debut: loDim(w), fin: lgAddD(loDim(w), 6)})}</small></button>`; }).join('')}</div>${f(1, '›', 'Semaine suivante', LO.w >= loW(lgAddD(lgT(), LO_MAX)))}<button type="button" class="lo-fl lo-ac" data-loag aria-expanded="${LO.ag}" aria-label="Ouvrir l'agenda" title="Agenda">📅</button></div>${LO.ag ? loAgenda() : ''}`;
}
function loAgenda(){
  const mo = LO.mo || (LO.w ? loDim(LO.w) : lgT()).slice(0, 7), P = mo + '-01', J = {}, R = loRangs(), dec = n => { const d = pd(P); d.setDate(1); d.setMonth(d.getMonth() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  // une session compte sur chacun de ses jours ; un module MBA, les vendredis et samedis
  for (const r of [...R.av, ...R.ap, ...R.fini]) for (let d = r.s.debut, n = 0; d <= (r.s.fin || r.s.debut) && n < 60; d = lgAddD(d, 1), n++) if (!loM(r.s) || pd(d).getDay() > 4 || d === r.s.debut || d === r.s.fin) (J[d] ||= []).push(r);
  let h = ''; for (let w = loW(P); loDim(w).slice(0, 7) <= mo; w++){ h += `<button type="button" class="lo-as${w === LO.w ? ' on' : ''}" data-low="${w}" aria-label="Voir la semaine ${loSn(w)}">${loSn(w)}</button>`;
    for (let i = 0; i < 7; i++){ const d = lgAddD(loDim(w), i), L = J[d] || [], c = loPire(L); h += `<button type="button" class="lo-aj ${c}${d === lgT() ? ' auj' : ''}${d.slice(0, 7) === mo ? '' : ' hors'}" data-low="${w}" aria-label="${pd(d).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'})}${L.length ? ` : ${L.length} session${L.length > 1 ? 's' : ''}, ${LO_DIT[c]}` : ''}"${L.length ? ` title="${L.length} session${L.length > 1 ? 's' : ''} : ${esc(L.map(r => r.s.client).join(', '))}"` : ''}>${+d.slice(8)}<i aria-hidden="true">${L.length || ''}</i></button>`; } }
  return `<section class="lo-ag" aria-label="Agenda"><div class="lo-at"><button type="button" class="lo-fl" data-lomo="${dec(-1)}" aria-label="Mois précédent"${mo <= LO_DEB.slice(0, 7) ? ' disabled' : ''}>‹</button><b>${pd(P).toLocaleDateString('fr-FR', {month: 'long', year: 'numeric'})}</b><button type="button" class="lo-fl" data-lomo="${dec(1)}" aria-label="Mois suivant"${mo >= lgAddD(lgT(), LO_MAX).slice(0, 7) ? ' disabled' : ''}>›</button></div><div class="lo-gr"><span></span>${['D', 'L', 'M', 'M', 'J', 'V', 'S'].map(x => `<span>${x}</span>`).join('')}${h}</div><p><i class="lo-nb" aria-hidden="true">2</i> Le chiffre = nombre de sessions du jour<br><span class="lo-lg fait">Fait</span> <span class="lo-lg cours">En cours</span> <span class="lo-lg tard">En retard</span> <span class="lo-lg todo">À préparer</span></p></section>`;
}
// Le mot d'accueil : ce qui est prêt, puis la prochaine chose à faire, ouverte d'un clic
function loMot(R, sem){
  const moi = LOA.ouarda(), n = sem(0).filter(loFait).length, av = R.av.find(r => loW(r.s.debut) <= 2 && loW(r.s.debut) >= 0) || R.ap.filter(r => loW(r.s.debut) >= -1 && LO_AP.some(k => !loOk(r.c[k].e) && loMain(k)))[0], k = av && (av.fini ? LO_AP : LO_AV).find(k => !loOk(av.c[k].e) && loMain(k)), ph = LOA.photo(), col = k && LO_COL.find(y => LO_K[y][2].includes(k));
  const fait = n > 1 ? `${n} formations sont prêtes cette semaine.` : n ? 'Une formation est prête cette semaine.' : '';
  return `<div class="lo-ou"><span class="lo-ph">${/^data:image\//.test(ph || '') ? `<img src="${ph}" alt="Ouarda">` : 'OR'}</span><div><h1>${LO.bons ? 'Traiteur' : 'Logistique'}</h1><p class="lo-mot"><b>${moi ? 'Bonjour Ouarda' : 'Le volet d\'Ouarda'}</b>${fait ? ' · ' + fait : ''}</p>${k ? `<button type="button" class="lo-nx" data-lonx="${esc(av.s.id + '|' + col)}">👉 ${n ? 'Ensuite' : 'Pour commencer'} : <b>${LO_A[k][2][0].toLowerCase() + LO_A[k][2].slice(1)}</b>, ${esc(av.s.client)}, ${loPer(av.s)}</button>` : '<p class="lo-mot">✓ Tout est prêt pour les trois semaines. Bravo !</p>'}</div></div>`;
}
function loVue(){
  leCharger(); trCharger(); htCharger(); if (LO.ht) return htVue();
  const R = loRangs(), I = loInstances(R), q = nrm(LO.q), T = [...R.av, ...R.ap, ...R.fini].sort((a, b) => a.s.debut.localeCompare(b.s.debut) || a.s.id.localeCompare(b.s.id)), sem = n => T.filter(r => loSem(r.s, n)), vieux = R.ap.filter(r => r.s.debut < loDim(-1)), V = LO.vieux && !q ? vieux : q ? T.filter(r => nrm([r.s.client, r.s.titre, r.s.formateur, r.s.lieu].join(' ')).includes(q)) : sem(LO.w), f = V.filter(loFait).length, n = V.length;
  return `<div class="lo"><div class="lo-tete">${LO.bons ? trDebut() + trMot() : loMot(R, sem)}<div class="lo-hd">${window.LX && LX.peut() ? `<button type="button" class="lo-ec" data-lxo="">💬 ${esc(LX.libelle())}</button>` : ''}<button type="button" class="lo-cb" data-locl aria-expanded="${LO.cl}" aria-label="${I.length} point(s) en instance">🔔${I.length ? `<b>${I.length > 9 ? '9+' : I.length}</b>` : ''}</button></div></div>
  ${trOnglets()}${LO.bons ? trSemaines() : loCloche(I) + loBande(sem, !LO.vieux && !q)}
  ${LO.bons ? trVue() + '</div>' : `  <div class="lo-br"><span>${LO.vieux && !q ? '<b>' + n + '</b> session' + (n > 1 ? 's' : '') + ' plus ancienne' + (n > 1 ? 's' : '') + ' à terminer' : q ? `<b>${n}</b> résultat${n > 1 ? 's' : ''}` : n ? `<b>${f}</b> sur ${n} ${f === n ? ': bravo, tout est fait !' : 'à jour'}` : ''}</span>${n && !q && !LO.vieux ? `<progress max="${n}" value="${f}" aria-label="Sessions faites"></progress>` : ''}</div><input id="lo-q" type="search" placeholder="Rechercher une session" aria-label="Rechercher une session" value="${esc(LO.q)}">
  ${n ? loBloc(V) : `<p class="lo-v">${q ? 'Aucune session ne correspond.' : LO.vieux ? '✓ Bravo, tout est terminé.' : 'Aucune session cette semaine-là.'}</p>`}
  <p class="lo-bas">${vieux.length || LO.vieux ? `<button type="button" data-lovx>${LO.vieux ? '← Revenir à cette semaine' : vieux.length + ' plus ancienne' + (vieux.length > 1 ? 's' : '') + ' à terminer'}</button>` : ''}<span class="lo-lgs"><span class="lo-lg fait">Fait</span> <span class="lo-lg cours">En cours</span> <span class="lo-lg tard">En retard</span></span></p>${LO.an ? `<div class="lo-an" role="status"><span>✓ ${esc(LO.an.dit)}</span><button type="button" data-loan>Annuler</button></div>` : ''}</div>`}`;
}
// « Annuler » : garde huit secondes ce qu'il y avait avant le dernier clic (tout un groupe pour « Préparée »)
function loMemo(c){
  const [sid, k] = c.split('|'), r = leRang(sid); if (!r) return; const x = r.c[k], T = Date.now(); if (!LO.an || T - LO.an.t > 60) LO.an = {t: T, l: []}; const a = LO.an; a.l.push([c, x.e + (x.m ? ':' + x.m : '')]);
  a.dit = r.s.client + ' · ' + (a.l.length > 1 ? 'session' : LO_COL.map(y => LO_K[y]).find(y => y[2].includes(k))[1]); clearTimeout(LO.anT); LO.anT = setTimeout(() => { if (LO.an === a){ LO.an = null; const n = loRac().querySelector('.lo-an'); if (n) n.remove(); } }, 8000);
}
function loDefaire(){ const a = LO.an; if (!a) return; LO.an = null; LO.m = ''; for (const [c, v] of a.l) loPoser(c, v, false, true); render(); }
// Le clic s'affiche aussitôt ; l'enregistrement part après une courte pause, avec la dernière réponse seulement. Une réponse s'écrit « fait », « cours:avion »…
const loVal = v => { const [e, m] = String(v).split(':'); return {e, m: m || ''}; };
function loPoser(c, v, vite, nul){ if (!loMain(c.split('|')[1])) return; if (!nul) loMemo(c); LO.loc[c] = loVal(v); clearTimeout(LO.t[c]); const go = () => { delete LO.t[c]; LO.file = LO.file.then(() => loGarder(c)); return LO.file; }; LO.t[c] = setTimeout(go, vite ? 0 : 1100); LO.t[c + '>'] = go; render(); }
function loVider(){ for (const c of Object.keys(LO.loc)) if (LO.t[c]){ clearTimeout(LO.t[c]); LO.t[c + '>'](); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) loVider(); });
async function loGarder(c){
  const l = LO.loc[c], [sid, k] = c.split('|'), s = loS(sid); if (!l || !s) return; const v = l.e; let rate = false;
  try {
    const M = loLire(sid), by = lgByF(), avant = {}, N = {...M}, env = k === 'attest' || k === 'factenv' || k === 'pat', av = LO_AV.includes(k), val = ['Oui', 'N/A'].includes(s.logist); for (const x of LO_T) avant[x] = loEtat(s, x, by, M);
    const apres = {...avant, [k]: {e: v}}, tout = LO_AV.every(x => loOk(apres[x].e)), dt = x => x === 'four' ? '' : s.debut;
    if (env){ if (v === 'cours') N[k] = {e: 'cours', m: '', d: ''}; else delete N[k]; } else N[k] = {e: v, m: k === 'vol' && v !== 'na' ? l.m || avant.vol.m || '' : k === 'four' ? v === 'na' ? (LO_FO[l.m] ? l.m : '') : v === 'todo' ? '' : 'hors' : '', d: av && v === 'fait' ? dt(k) : ''};
    if (av && !loFinie(s) && val && !tout) for (const x of LO_AV) if (x !== k && x !== 'trait' && !N[x] && avant[x].e === 'fait') N[x] = {e: 'fait', m: avant[x].m || '', d: dt(x)}; // la validation d'ensemble est levée : les autres cases restent cochées
    if (k === 'pat'){ if ((v === 'fait') !== loPrep(sid)) await LOA.et(s, 'prep', v === 'fait'); }
    else if (k === 'attest'){ if (v === 'fait'){ if (!loParti(s)) await LOA.et(s, 'envcli', true); } else for (const x of ['recu', 'fedex', 'envcli']) if (loEt(sid, x) || (x === 'envcli' && s.attest === 'Oui')) await LOA.et(s, x, false); }
    else if (env){ const w = v === 'fait' ? 'Oui' : ''; if (w ? s[k] !== w : ['Oui', 'N/A'].includes(s[k])) await LOA.etape(s, k, w); }
    if (loEcr(N) !== loEcr(M)){ if (loM(s)){ await LOA.srv('cases', {sess: sid, t: loEcr(N)}); LE.t = {...LE.t, [sid]: {...loX(sid), cases: loEcr(N)}}; } else await LOA.besoins(s, loEcr(N)); }
    if (av && !loM(s) && !loFinie(s) && tout !== val) await LOA.logist(S.find(x => x.id === sid) || s, tout ? 'Oui' : '');
    const L = loFinie(s) ? LO_T : LO_AV; if (loOk(v) && !loOk(avant[k].e) && L.every(x => loOk(apres[x].e))) toast('🎉 Bravo ! ' + s.client + ', ' + loPer(s) + (loFinie(s) ? ' : session bouclée.' : ' : tout est prêt.'));
  } catch (e) { rate = true; toast('Pas enregistré : ' + e.message + '. Cochez à nouveau.'); }
  setTimeout(() => { if (LO.loc[c] === l && !LO.t[c]){ delete LO.loc[c]; LOA.fini(); if (LO.m) loFocus(y => y.closest('.lo-me')); } }, rate ? 0 : 2500); LOA.fini(); // la réponse reste affichée le temps que les données se rechargent
}
function loRepondre(c, v){ loNoter(c); loPoser(c, v, true); }
const loFocus = f => { const n = [...loRac().querySelectorAll('.lo button')].find(f); if (n) n.focus({preventScroll: true}); };
function loFermer(){ const c = LO.m; if (!c) return; trVider(); TR.sup = ''; LO.m = ''; render(); loFocus(y => y.dataset.lob === c); }
function loLier(m){
  const z = m.querySelector('.lo'); if (!z) return false;
  trLier(z); htLier(z);
  z.addEventListener('click', e => { const b = e.target.closest('button'); if (!b){ if (LO.m && !e.target.closest('.lo-me')) loFermer(); return; } const d = b.dataset; if (htClic(d) || trClic(d, z)) return;
    if (d.ltx){ const y = d.ltx.split('|')[0]; loNoter(d.ltx); return trPoser(y, {rep: 'non'}); }
    if (d.lob){ trVider(); LO.m = LO.m === d.lob ? '' : d.lob; render(); const p = loRac().querySelector('.lo-me'); if (p) p.scrollIntoView({block: 'nearest'}); return loFocus(LO.m ? y => y.closest('.lo-me') : y => y.dataset.lob === d.lob); }
    if (d.loch){ const id = d.loch, a = id.split('|')[1]; const v = d.v, reste = LO.m.endsWith('|fedex'); if (!reste) LO.m = ''; loPoser(id, v); return loFocus(reste ? y => y.dataset.loch === id && (y.dataset.v === d.v || y.classList.contains('lo-fx')) : y => y.dataset.lob === id.split('|')[0] + '|' + LO_COL.find(k => LO_K[k][2].includes(a))); }
    if (d.losans){ const r = loRangs(), x = [...r.av, ...r.ap, ...r.fini].find(y => y.s.id === d.losans); LO.m = ''; for (const a of x ? (x.fini ? LO_K.fedex[2] : ['four']) : []) if (!loOk(x.c[a].e)) loPoser(d.losans + '|' + a, a === 'four' ? 'na' : 'fait'); return render(); }
    if ('lofer' in d) return loFermer();
    if (d.lopr){ const R = loRangs(), x = [...R.av, ...R.fini].find(y => y.s.id === d.lopr); LO.m = ''; if (!x) return render(); const ok = LO_AV.every(k => loOk(x.c[k].e)); const A = LO.av[d.lopr]; // décocher une case cochée par erreur rend les réponses d'avant
      if (ok && A) for (const k of Object.keys(A)) loPoser(d.lopr + '|' + k, A[k]);
      else { let n = 0; if (!ok) LO.av[d.lopr] = {}; for (const k of LO_AV) if (k !== 'trait' && (ok ? x.c[k].e === 'fait' && x.c[k].m !== 'route' : !loOk(x.c[k].e) && !(k === 'four' && !x.c[k].m))){ n++; const m = x.c[k].m ? ':' + x.c[k].m : ''; if (!ok) LO.av[d.lopr][k] = x.c[k].e + m; loPoser(d.lopr + '|' + k, (ok ? 'todo' : 'fait') + m); } if (!n) toast('Rien à décocher : il n\'y avait rien à préparer. Pour changer, cliquez sur la case concernée.'); }
      if (!ok && !loOk(x.c.four.e) && !x.c.four.m){ LO.m = d.lopr + '|fourn'; render(); toast('Reste une question : la formation a-t-elle lieu dans une de nos écoles ?'); return loFocus(y => y.closest('.lo-me')); } // le lieu n'est pas connu : Ouarda le dit elle-même
      if (!ok && !loOk(x.c.trait.e)){ LO.m = d.lopr + '|trait'; render(); toast('Il reste le traiteur à régler.'); return loFocus(y => y.closest('.lo-me')); }
      if (ok) delete LO.av[d.lopr]; return loFocus(y => y.dataset.lopr === d.lopr); }
    LO.m = '';
    if (d.lee || d.lem){ render(); return leOuvrir(d.lee || d.lem, !!d.lem); }
    if (d.lor) return loRepondre(d.loc, d.lor);
    if (d.loo) return S.some(x => x.id === d.loo) ? openS(d.loo) : leOuvrir(d.loo);
    if (d.lt){ lTab = d.lt; return render(); }
    if ('locl' in d){ LO.cl = !LO.cl; LO.nb = 5; return render(); }
    if ('lonb' in d){ LO.nb += 10; return render(); }
    if (d.low){ loAller(+d.low); LO.ag = false; LO.mo = ''; render(); return loFocus(y => y.dataset.low === d.low); }
    if ('loan' in d) return loDefaire();
    if (d.lonx){ const y = d.lonx; loAller(loW(loS(y.split('|')[0]).debut)); LO.m = y; render(); const p = loRac().querySelector('.lo-me'); if (p) p.scrollIntoView({block: 'center'}); return loFocus(x => x.closest('.lo-me')); }
    if (d.lofl){ loAller((LO.vieux ? 0 : LO.w) + +d.lofl); LO.mo = ''; render(); return loFocus(y => y.dataset.lofl === d.lofl); }
    if ('loag' in d){ LO.ag = !LO.ag; LO.mo = ''; render(); return loFocus(y => 'loag' in y.dataset); }
    if (d.lomo){ LO.mo = d.lomo; render(); return loFocus(y => y.dataset.lomo && y.getAttribute('aria-label') === b.getAttribute('aria-label')); }
    if ('lovx' in d){ LO.vieux = !LO.vieux; LO.w = 0; LO.b = -1; LO.q = ''; return render(); } });
  z.addEventListener('keydown', e => { if (e.key === 'Escape' && LO.m){ e.stopPropagation(); loFermer(); } });
  const q = z.querySelector('#lo-q'); if (q) q.addEventListener('input', () => { LO.q = q.value; const p = q.selectionStart; render(); const n = loRac().querySelector('#lo-q'); if (n){ n.focus(); n.setSelectionRange(p, p); } });
  return true;
}
/* ===== Observations, pièces jointes et e-mail à l'intervenant (28/12/2026, demande de la direction) =====
   Une seule vérité pour les deux applications : la base répond par logi_envoi. Les observations restent internes ; l'e-mail n'en reprend que l'hôtel, les dates, les repas et le trajet.
   Le destinataire et les copies (Ouarda, le chargé de compte, la direction) sont choisis par la base, jamais par la page. Rien ne part sans relecture et confirmation. */
const LE = {t: null, vu: 0, d: null}, LE_G = ['Billet', 'Hébergement', 'Bon de commande', 'Autre document'];
const LE_PRIX = /\d[\d\s.,\u00a0\u202f]*(?:da|dzd|dinars?|€|euros?)(?![a-zà-ÿ])/i, LE_ARG = /\b(prix|tarifs?|montants?|co[ûu]t|pay[ée]s?|paiement|factures?|remise|ch[èe]que|virement|budget)\b/i, LE_INT = /\b(clients?|partenaires?|difficiles?|probl[èe]mes?|retards?|appeler|rappeler|relancer|voir|demander|v[ée]rifier|attention|attendre|pr[ée]venir|interne|pas dire|ne pas)\b/i;
const LE_MOIS = '(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre)', LE_J = '(?:\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?|\\d{1,2}(?:er)?(?:\\s+' + LE_MOIS + ')?(?:\\s+\\d{4})?)', LE_DU = new RegExp('\\bdu\\s+(' + LE_J + ')\\s+au\\s+(' + LE_J + ')', 'i');
function leCharger(force){ if (!force && Date.now() - LE.vu < 60000) return; LE.vu = Date.now(); LOA.srv('tout', {}).then(t => { const a = JSON.stringify(LE.t); LE.t = t || {}; if (JSON.stringify(LE.t) !== a) { LOA.fini(); } }).catch(() => {}); }
const leLong = d => pd(d).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}).replace(/^1 /, '1er ');
const lePer = (a, b) => !b || a === b ? 'le ' + leLong(a) : 'du ' + (a.slice(0, 7) === b.slice(0, 7) ? leLong(a).split(' ')[0] : leLong(a)) + ' au ' + leLong(b);
const leQuand = t => new Date(t).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) + ' à ' + new Date(t).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}).replace(':', ' h ');
// Lit les observations : ce qui est reconnu sert à l'e-mail, le reste est montré à part et ne part jamais tout seul
function leLireObs(t){
  const o = {hotel: '', du: '', repas: [], trajet: [], simple: false, reste: []};
  for (const c of String(t || '').split(/[\n;,]+|\.(?:\s+|$)/).map(x => x.trim()).filter(Boolean)){
    if (LE_PRIX.test(c) || LE_ARG.test(c)){ o.reste.push({t: c, prix: true}); continue; } if (LE_INT.test(c)){ o.reste.push({t: c, int: true}); continue; }
    let r = c, pris = false; const ote = m => { r = r.replace(m, ' '); pris = true; };
    const du = LE_DU.exec(r); if (du && !o.du && !/\b(vol|formation|session)\b/i.test(c)){ o.du = du[0].replace(/\s+/g, ' ').toLowerCase(); ote(du[0]); }
    for (const [re, l] of [[/\b(?:sans|pas de)\s+d[îi]ner\b|\bd[îi]ner\s+non\s+(?:inclus|compris)\b/i, 'dîner non inclus'], [/(?:\bavec\s+)?(?:\ble\s+)?\bd[îi]ner(?:\s+(?:est\s+)?(?:inclus|compris))?/i, 'dîner inclus'], [/(?:\bavec\s+)?(?:\ble\s+)?\bpetit[- ]d[ée]jeuner(?:\s+(?:inclus|compris))?/i, 'petit-déjeuner inclus'], [/\b(?:en\s+)?demi[- ]pension\b/i, 'en demi-pension'], [/\b(?:en\s+)?pension compl[èe]te\b/i, 'en pension complète']]){ const m = re.exec(r); if (m){ if (!o.repas.includes(l)) o.repas.push(l); ote(m[0]); } }
    const h = /\bh[ôo]tel\s+(?:(?:chez|le|la|au|à l')\s*)?(?!r[ée]serv|confirm|à |pas\b|non\b|ok\b|pr[ée]vu|est\b|en\b)([^\s(][^(]*)/i.exec(r); if (h && !o.hotel){ const n = h[1].replace(/\s+(?:est\s+)?(?:r[ée]serv[ée]e?|confirm[ée]e?|ok|avec|et|pour|à partir)\b.*$/i, '').trim(); if (n){ o.hotel = 'Hôtel ' + n[0].toUpperCase() + n.slice(1); r = r.replace(h[0], ' ' + h[0].slice(h[0].indexOf(h[1]) + h[1].length)); pris = true; } }
    if (/\baller simple\b/i.test(r)) o.simple = true;
    if (/\b(vol|avion|train|taxi|chauffeur|navette|d[ée]part|d[ée]collage|arriv[ée]e|aller|retour|embarquement)\b/i.test(r) && /\b\d{1,2}\s*(?:h|:)\s*\d{0,2}\b|\b[A-Z]{2}\s?\d{3,4}\b/.test(r)){ o.trajet.push(r.replace(/\s+/g, ' ').trim()); continue; }
    r = r.replace(/\b(l'h[ée]bergement|h[ée]bergement|h[ôo]tel|l'intervenante?|il sera|elle sera|sera|chez|est|et|avec|à|billets?|d'avion|avion|aller|retour|simple|joints?|ci-joint|r[ée]serv[ée]e?s?|confirm[ée]e?s?|inclus|compris|le|la|les|l')(?![\wà-ÿ'])/gi, ' ').replace(/[\s:.()·-]+/g, ' ').trim();
    if (!pris ? c : r.length > 2) o.reste.push({t: c, melange: pris}); }
  return o;
}
function leEcrire(r, D, pj, i){
  const s = r.s, o = leLireObs(D.obs), G = g => pj.filter(p => p.genre === g).length, F = lgByF()[s.id] || [], fh = htFicheDe(s.id) || F.find(x => x.rub === 'hotel' && !DEAD.includes(x.statut) && x.hotel), c = lgCtx(s), av = [], P = [], h = r.c.hotel, v = r.c.vol, fait = x => x.e === 'fait';
  P.push(i && i.salut ? `Bonjour ${i.salut},` : 'Bonjour,'); if (i && !i.salut) av.push('La civilité n\'est pas connue : complétez « Bonjour » si vous le souhaitez.');
  P.push(`Voici l'organisation de votre déplacement pour la formation « ${loTitre(s)} » (${s.client}), ${lePer(s.debut, s.fin)}${c.ville ? ', à ' + c.ville : ''}.`);
  const nb = G('Billet'), L = [];
  if (nb || o.trajet.length || (v.e !== 'na' && fait(v))){ const m = v.m || (/\b(vol|avion)\b/i.test(D.obs || '') ? 'avion' : ''), t = [];
    if (nb) t.push(`vous trouverez ci-joint votre billet${m === 'avion' ? " d'avion" : ''}${o.simple ? ' aller' : nb > 1 || /retour/i.test(D.obs || '') ? ', aller et retour' : ''}.`); else if (m) t.push(m === 'avion' ? 'votre trajet se fera en avion.' : 'votre trajet se fera par la route.');
    if (m === 'avion' && !nb) av.push('Aucun billet n\'est joint.');
    if (o.trajet.length) t.push(o.trajet.map((x, k) => k ? x : x[0].toUpperCase() + x.slice(1)).join(', ') + '.');
    if (t.length) L.push('Transport : ' + t.join(' ')); else av.push('Le type de transport n\'est pas précisé.'); }
  else if (v.e !== 'na') av.push('Le transport n\'est pas encore coché « Fait » : l\'e-mail n\'en parle pas.');
  if (o.hotel || G('Hébergement') || (h.e !== 'na' && fait(h))){
    const nom = o.hotel || (fh ? (/h[ôo]tel/i.test(fh.hotel) ? '' : 'Hôtel ') + fh.hotel : '[nom de l\'hôtel]'), du = o.du || (fh && fh.date ? lePer(fh.date, fh.fin) : '[du … au …]'), rp = o.repas.length ? o.repas : fh && fh.formule ? [fh.formule.toLowerCase()] : [];
    L.push(`Hébergement : ${nom}, ${du}${rp.length ? ', ' + rp.join(', ') : ''}.${G('Hébergement') ? ' La confirmation de réservation est jointe.' : ''}`); if (!rp.length) av.push('Les repas ne sont pas précisés (exemple : « dîner inclus »).'); }
  else if (h.e !== 'na') av.push('L\'hébergement n\'est pas encore coché « Fait » : l\'e-mail n\'en parle pas.');
  if (L.length) P.push(L.join('\n')); const bc = G('Bon de commande'), au = G('Autre document');
  if (bc) P.push('Vous trouverez également ci-joint le bon de commande.'); if (au) P.push(au > 1 ? 'Les documents utiles sont aussi joints à ce message.' : 'Un document utile est aussi joint à ce message.');
  P.push('Ouarda, en copie de ce message, reste à votre disposition pour toute question.', 'Bien cordialement,\nL\'équipe EVIDENCIA');
  for (const x of o.reste.filter(x => !x.prix && !x.int && !x.melange)) P.splice(-2, 0, 'À noter : ' + x.t[0].toUpperCase() + x.t.slice(1) + '.'); o.reste = o.reste.filter(x => x.prix || x.int || x.melange);
  const vide = !L.length && !pj.length && !P.some(x => /^À noter/.test(x)); if (vide) av.unshift('Rien à transmettre pour le moment : cochez l\'hébergement ou le transport, notez-les dans les observations ou joignez un billet.');
  return {vide, objet: `Votre déplacement · ${loTitre(s)} · ${lePer(s.debut, s.fin)}`.slice(0, 190), texte: P.join('\n\n'), av, reste: o.reste};
}
// La case de la ligne
function leCase(r){
  VGN.racine(loRac()); VGN.sup = leSupVg;
  const x = loX(r.s.id), e = x.env, n = x.obs || x.pj, ke = x.aenv ? 'cours' : !e ? '' : e.st === 'envoye' ? 'fait' : e.st === 'erreur' ? 'tard' : 'cours', te = x.aenv ? 'À valider' : !e ? 'E-mail' : e.st === 'envoye' ? 'Envoyé ' + loPer({debut: String(e.le).slice(0, 10), fin: String(e.le).slice(0, 10)}) : e.st === 'erreur' ? 'Non parti' : 'En route…';
  const b = (a, k, i, t, l) => `<button type="button" class="lo-i ${k}" ${a}="${esc(r.s.id)}" aria-haspopup="dialog" title="${l}" aria-label="${esc(`${l}, ${r.s.client}, ${loPer(r.s)} : ${t}`)}"><span aria-hidden="true">${i}</span><small>${t}</small></button>`;
  return `<td class="lo-td" data-lib="Observations"><div class="lo-ii">${b('data-lee', n ? 'fait' : '', '📝', n ? 'Noté' : 'Noter', 'Observations')}${b('data-lem', ke, '✉️', te, "E-mail à l'intervenant")}${window.LX && LX.peut() && !loM(r.s) ? (k => b('data-lxo', k[0], '💬', k[1], LX.libelle()))(LX.ligne(r.s.id)) : ''}</div>${(x.pjs || []).length ? `<div class="lo-vg">${x.pjs.slice(0, x.pjs.length > 3 ? 2 : 3).map(p => leVg(p, 'p')).join('')}${x.pjs.length > 3 ? `<button type="button" class="lo-vp" data-lee="${esc(r.s.id)}" aria-label="Voir les ${x.pjs.length} pièces jointes">+${x.pjs.length - 2}</button>` : ''}</div>` : ''}</td>`;
}
// Lecture d'une pièce enregistrée, par morceaux ; l'aperçu en est tiré dans la page
const leLire = async id => { let s = '', k = 0, f; do { f = await LOA.srv('lire', {id, n: k}); s += f.data || ''; } while (++k < (f.nb || 1)); return 'data:' + f.type + ';base64,' + s; };
const leVg = (p, cls) => VGN.html('logi:' + p.id, p.nom, p.type, () => leLire(p.id), cls);
// « Supprimer » dans l'aperçu agrandi : ouvre la fiche de la session, qui demande confirmation
const leSupVg = cle => { const id = /^logi:/.test(cle) && LOA.peut() && cle.slice(5); if (!id) return null; if (LE.d) return LE.sup ? () => LE.sup(id) : null; const q = Object.entries(LE.t || {}).find(([, x]) => (x.pjs || []).some(p => p.id === id)); return q ? () => leOuvrir(q[0], false, id) : null; };
const leRang = sid => { const R = loRangs(); return [...R.av, ...R.ap, ...R.fini].find(x => x.s.id === sid); };
const leId = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
async function leOuvrir(sid, direct, aSup){
  if (LE.d) return; const r = leRang(sid); if (!r) return; const s = r.s, Rr = loRac(), z = document.createElement('div'), avant = Rr.activeElement; z.className = 'lo le-f'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', 'Message à l\'intervenant');
  z.innerHTML = `<div class="le"><div class="le-h"><button type="button" class="lo-ret" data-x>← Retour</button><div><b>${esc(s.client)}</b><small>${loPer(s)} · ${esc(s.formateur || 'Intervenant à confirmer')}</small></div><button type="button" class="lo-x" data-x aria-label="Fermer">✕</button></div><div class="le-c"><p class="sub">Ouverture…</p></div></div>`;
  (Rr.body || Rr).append(z); LE.d = {sid, z}; document.documentElement.dataset.loOuvert = '1'; const C = z.querySelector('.le-c'), $ = q => C.querySelector(q), appel = (a, p) => LOA.srv(a, {sess: sid, ...p}); let D = null, sale = false, occ = 0, envoi = false, sup = aSup || '', corb = false; const parti = id => D.env.some(e => e.st !== 'erreur' && JSON.stringify(e.pj || []).includes(id)), aSuppr = id => { if (!$('.le-aj')) fiche(); sup = id; pieces(); const n = $('[data-rok]'); if (n){ n.scrollIntoView({block: 'center'}); n.focus({preventScroll: true}); } }; LE.sup = aSuppr;
  const garder = async () => { if (sale) await appel('obs', {texte: D.obs, aenv: D.aenv}); sale = false; };
  const fermer = async () => { if (occ || envoi) return toast('Un envoi est en cours, patientez un instant.'); if (sale && !z.dataset.force){ z.dataset.force = 1; if (!$('[data-okobs]')) confirmer(); return toast('Votre observation n\'est pas encore enregistrée. Confirmez, ou fermez à nouveau pour abandonner.'); }
    document.removeEventListener('paste', coller); document.removeEventListener('keydown', clavier, true); z.remove(); LE.d = null; LE.sup = null; delete document.documentElement.dataset.loOuvert; leCharger(true); if (avant && avant.isConnected) avant.focus({preventScroll: true}); else loFocus(y => y.dataset.lee === sid); };
  const coller = e => { const f = [...(e.clipboardData ? e.clipboardData.files : [])]; if (f.length && $('.le-aj')){ e.preventDefault(); joindre(f); } }; document.addEventListener('paste', coller);
  const err = t => { const n = $('.le-er'); if (n) n.textContent = t || ''; };
  const devine = n => /\b(bc|bon)[ _-]|commande/i.test(n) ? 'Bon de commande' : /h[oô]tel|h[ée]berg|reserv|réserv|booking|voucher/i.test(n) ? 'Hébergement' : /billet|ticket|vol|avion|flight|boarding|e-?tkt/i.test(n) ? 'Billet' : r.c.vol.e !== 'na' && !D.pj.some(p => p.genre === 'Billet') ? 'Billet' : 'Autre document';
  const joindre = async L => { err(''); for (const f of L){ let ty = f.type || ({pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', heic: 'image/heic', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword'})[f.name.split('.').pop().toLowerCase()] || '';
      if (!/^(application\/pdf|image\/(png|jpeg|webp|heic|heif)|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/.test(ty)){ err('« ' + f.name + ' » : seuls les PDF, les images et les documents Word sont acceptés.'); continue; }
      if (!f.size || f.size + D.pj.reduce((a, p) => a + p.taille, 0) > 10e6){ err('« ' + f.name + ' » : ' + (f.size ? '10 Mo au maximum au total.' : 'le fichier est vide.')); continue; }
      occ++; const id = leId(), nom = /^image\.png$/i.test(f.name) ? 'capture_' + (D.pj.length + 1) + '.png' : f.name, x = {id, nom, type: ty, taille: f.size, genre: devine(nom), att: '0 %'}; VGN.local('logi:' + id, f.type ? f : new File([f], nom, {type: ty}), nom); D.pj.push(x); pieces();
      try { const d = await new Promise((ok, ko) => { const q = new FileReader(); q.onload = () => ok(String(q.result).split(',')[1]); q.onerror = () => ko(new Error('fichier illisible')); q.readAsDataURL(f); }), M = 300000, n = Math.ceil(d.length / M);
        for (let k = 0; k < n; k++){ for (let e = 1; ; e++) try { await appel('piece', {id, n: k, part: d.slice(k * M, (k + 1) * M)}); break; } catch (y) { if (e > 2) throw y; await new Promise(w => setTimeout(w, 600 * e)); } x.att = Math.round(100 * (k + 1) / n) + ' %'; pieces(); }
        await appel('joindre', {id, nb: n, nom, type: ty, genre: x.genre}); delete x.att; }
      catch (e) { D.pj = D.pj.filter(p => p !== x); err('« ' + nom + ' » n\'a pas été joint : ' + e.message); }
      occ--; pieces(); } };
  const pieces = () => { const n = $('.le-aj') && $('.le-pj'); if (!n) return; n.innerHTML = D.pj.map(p => `<div class="le-p">${leVg(p, 'g')}<button type="button" class="le-v" data-v="${p.id}">${esc(p.nom)}</button>${p.att ? `<small class="le-pc" role="status">Ajout en cours… ${p.att}</small>` : `<div class="le-pa"><select data-g="${p.id}" aria-label="Type de ${esc(p.nom)}">${LE_G.map(g => `<option${g === p.genre ? ' selected' : ''}>${g}</option>`).join('')}</select></div>${sup === p.id ? `<div class="le-dc" role="alertdialog" aria-label="Supprimer ${esc(p.nom)}"><b>Supprimer ce fichier ?</b>${parti(p.id) ? `<small>⚠ Il est déjà parti par e-mail : le supprimer ici ne le retire pas de la boîte de l'intervenant.</small>` : ''}<small>Il ira à la corbeille : vous pourrez le rétablir.</small><button type="button" class="le-oui" data-rok="${p.id}">Oui, supprimer</button><button type="button" class="lo-p" data-rno>Annuler</button></div>` : `<button type="button" class="le-sup" data-r="${p.id}" aria-label="Supprimer ${esc(p.nom)}">🗑 Supprimer</button>`}`}</div>`).join('');
    const co = $('.le-co'); if (co) co.innerHTML = (D.corb || []).length ? `<details${corb ? ' open' : ''}><summary>🗑 Corbeille (${D.corb.length})</summary>${D.corb.map(p => `<div class="le-r"><span>${esc(p.nom)}</span><button type="button" class="lo-li" data-rret="${p.id}">Rétablir</button></div>`).join('')}</details>` : ''; const dt = co && co.querySelector('details'); if (dt) dt.ontoggle = () => { corb = dt.open; };
    n.querySelectorAll('[data-g]').forEach(b => b.onchange = async () => { const p = D.pj.find(x => x.id === b.dataset.g), a = p.genre; p.genre = b.value; try { await appel('genre', {id: p.id, genre: p.genre}); } catch (e) { p.genre = a; pieces(); err('Pas enregistré : ' + e.message); } }); const g = $('[data-okn]'); if (g) g.disabled = occ > 0; };
  const fiche = dit => { const bc = window.LO_BC && !D.pj.some(p => p.nom === window.LO_BC.nom) ? window.LO_BC : null, e = D.env[0];
    C.innerHTML = `${e ? `<p class="le-e ${e.st === 'envoye' ? 'fait' : e.st === 'erreur' ? 'tard' : 'cours'}">${e.st === 'envoye' ? '✓ E-mail envoyé à ' + esc(e.interv) + ' le ' + leQuand(e.le) : e.st === 'erreur' ? 'L\'e-mail du ' + leQuand(e.le) + ' n\'est pas parti. <button type="button" class="lo-li" data-rel="' + e.id + '" data-dsrv="1">Relancer</button>' : 'E-mail en cours d\'envoi…'}</p>` : ''}
      <label class="le-l" for="le-obs">📝 Observations <span class="le-ok" role="status">${esc(dit || '')}</span></label><textarea id="le-obs" rows="8" maxlength="4000" placeholder="Exemple : Hôtel Sophie, du 4 au 7 janvier, dîner inclus. Vol AH 6012, départ 7 h 30.">${esc(D.obs)}</textarea><label class="le-k le-en"><input type="checkbox" data-aenv${D.aenv ? ' checked' : ''}>✉️ À envoyer à l'intervenant</label><p class="sub le-no"></p>
      <div class="le-l">📎 Pièces jointes</div><div class="le-pj"></div><div class="le-aj"><label class="lo-p le-add">+ Joindre un billet, une capture ou un bon de commande<input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.doc,.docx"></label>${bc ? `<button type="button" class="lo-p" data-bc>+ Joindre ${esc(bc.nom)}</button>` : ''}</div><div class="le-co"></div><p class="le-er" role="alert"></p>
      <div class="le-b"><button type="button" class="lo-p" data-x>← Retour</button><button type="button" class="lo-ok" data-okn></button></div>`;
    const cas = () => { $('.le-no').textContent = D.aenv ? 'L\'e-mail sera préparé à partir de votre texte. Vous le relirez : rien ne part tout seul.' : 'Note interne : elle n\'est envoyée à personne.'; $('[data-okn]').textContent = !sale && D.aenv ? 'Relire l\'e-mail' : 'OK'; }, chg = () => { sale = true; delete z.dataset.force; $('.le-ok').textContent = ''; cas(); };
    pieces(); cas(); $('[data-aenv]').onchange = e2 => { D.aenv = e2.target.checked; chg(); }; $('#le-obs').oninput = e2 => { D.obs = e2.target.value; chg(); }; $('input[type=file]').onchange = e2 => { const L = [...e2.target.files]; e2.target.value = ''; joindre(L); }; };
  // Première confirmation : l'observation. La seconde, pour l'envoi, est dans mail().
  const confirmer = () => { const t = D.obs.trim(); C.innerHTML = `<p class="le-et">${D.aenv ? 'Confirmation 1 sur 2 · votre observation' : 'Confirmation · votre observation'}</p><div class="le-q">${t ? esc(t) : '<i>Aucun texte</i>'}</div>${D.pj.length ? `<div class="le-l">📎 ${D.pj.length > 1 ? 'Vos pièces jointes' : 'Votre pièce jointe'}</div><div class="le-pj">${D.pj.map(p => `<div class="le-p">${leVg(p, 'g')}<button type="button" class="le-v" data-v="${p.id}">${esc(p.nom)}</button></div>`).join('')}</div>` : ''}<p class="sub">${D.aenv ? '✉️ Ensuite, vous relirez l\'e-mail préparé pour l\'intervenant.' : '🔒 Note interne : elle n\'est envoyée à personne.'}</p><p class="le-er" role="alert"></p><div class="le-b"><button type="button" class="lo-p" data-ret2>← Modifier</button><button type="button" class="lo-ok" data-okobs>✓ Je confirme</button></div>`; $('[data-okobs]').focus(); };
  const mail = () => { const I = D.interv, sel = new Set(D.pj.map(p => p.id)), ref = leId(); let qi = Math.max(0, I.findIndex(x => x.email)), main = false; const pj = () => D.pj.filter(p => sel.has(p.id)), i = () => I[qi]; let m = leEcrire(leRang(sid) || r, D, pj(), i());
    C.innerHTML = `<p class="le-et">Confirmation 2 sur 2 · l'e-mail à l'intervenant</p><dl class="le-d"><dt>À</dt><dd>${!I.length ? '<b class="le-ko">Aucun intervenant dans cette session</b>' : I.length > 1 ? `<select data-i aria-label="Intervenant">${I.map((x, k) => `<option value="${k}"${k === qi ? ' selected' : ''}>${esc(x.nom)} · ${esc(x.email || 'adresse absente')}</option>`).join('')}</select>` : `<b>${esc(I[0].nom)}</b> · ${I[0].email ? esc(I[0].email) : '<b class="le-ko">adresse absente du Répertoire</b>'}`}</dd><dt>Copie</dt><dd>${D.cc.map(x => `<span title="${esc(x.email)}">${esc(String(x.nom).split(' ')[0])}</span>`).join(', ')}</dd></dl>
      ${D.env.some(x => x.st !== 'erreur') ? `<p class="le-e cours">⚠ Déjà envoyé le ${leQuand(D.env.find(x => x.st !== 'erreur').le)}. Voulez-vous renvoyer à nouveau ?</p>` : ''}
      <label class="le-l" for="le-o">Objet</label><input id="le-o" maxlength="200"><label class="le-l" for="le-t">Message, à relire et à corriger si besoin</label><textarea id="le-t" rows="14" maxlength="6000"></textarea><div class="le-av"></div>
      ${D.pj.length ? `<div class="le-l">📎 Pièces à joindre</div>${D.pj.map(p => `<label class="le-k le-kv"><input type="checkbox" data-s="${p.id}" checked>${leVg(p)}<span>${esc(p.nom)} <small>${p.genre}</small></span></label>`).join('')}` : ''}
      <label class="le-k le-cf"><input type="checkbox" data-cf>J'ai relu le message et vérifié les pièces jointes.</label><p class="le-er" role="alert"></p><div class="le-b"><button type="button" class="lo-p" data-ret>← Modifier</button><button type="button" class="lo-ok" data-env data-dsrv="1" disabled>${D.env.length ? 'Confirmer le renvoi' : 'Confirmer l\'envoi'}</button></div>`;
    const maj = tout => { if (tout && !main){ m = leEcrire(leRang(sid) || r, D, pj(), i()); $('#le-t').value = m.texte; $('#le-o').value = m.objet; } const t = $('#le-t').value, o = $('#le-o').value, B = /\[[^\]]*\]/.test(t + o), P = LE_PRIX.test(t) || LE_PRIX.test(o), A = [...m.av]; if (B) A.unshift('Complétez les passages entre crochets [ ].'); if (P) A.unshift('Le message contient un prix : retirez-le.'); if (pj().some(p => p.genre === 'Bon de commande')) A.push('Bon de commande joint : vérifiez qu\'aucun prix n\'apparaît.');
      $('.le-av').innerHTML = (A.length ? `<ul>${A.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + (m.reste.length ? `<p class="sub">Resté interne, non envoyé :</p>${m.reste.map((x, k) => `<div class="le-r"><span>« ${esc(x.t)} »</span>${x.prix ? '<small>prix : reste interne</small>' : `<button type="button" class="lo-li" data-aj="${k}">Ajouter au message</button>`}</div>`).join('')}` : '');
      $('[data-env]').disabled = envoi || !$('[data-cf]').checked || B || P || (m.vide && !main) || !i() || !i().email; };
    maj(true); $('#le-t').oninput = $('#le-o').oninput = () => { main = true; maj(); }; const dec = () => { $('[data-cf]').checked = false; }; const si = $('[data-i]'); if (si) si.onchange = () => { qi = +si.value; main = false; dec(); maj(true); };
    C.querySelectorAll('[data-s]').forEach(b => b.onchange = () => { b.checked ? sel.add(b.dataset.s) : sel.delete(b.dataset.s); dec(); maj(true); }); $('[data-cf]').onchange = () => maj();
    C.querySelector('.le-av').onclick = e => { const b = e.target.closest('[data-aj]'); if (!b) return; const [x] = m.reste.splice(+b.dataset.aj, 1), t = $('#le-t'); main = true; t.value = t.value.replace(/\n\nOuarda, en copie|$/, y => '\n\nÀ noter : ' + x.t[0].toUpperCase() + x.t.slice(1) + '.' + y); dec(); maj(); };
    $('[data-ret]').onclick = () => { if (!envoi) fiche(); };
    $('[data-env]').onclick = async () => { if (envoi) return; envoi = true; maj(); err(''); const b = $('[data-env]'), l = b.textContent; b.textContent = 'Envoi…'; z.querySelectorAll('textarea,input,select').forEach(x => { x.disabled = true; });
      try { await appel('envoyer', {ref, interv: i().nom, objet: $('#le-o').value.trim(), texte: $('#le-t').value.trim(), pj: [...sel], vus: D.env.length}); envoi = false; for (let k = 0; k < 8; k++){ await new Promise(w => setTimeout(w, 1500)); if (!z.isConnected) return; const N = await appel('dossier', {}).catch(() => null); if (N) D = {...N, obs: D.obs}; if (D.env[0] && /envoye|erreur/.test(D.env[0].st)) break; } if (D.env[0] && D.env[0].st === 'envoye') toast('✓ E-mail envoyé à ' + D.env[0].interv + '.'); fiche(); leCharger(true); }
      catch (e) { envoi = false; z.querySelectorAll('textarea,input,select').forEach(x => { x.disabled = false; }); b.textContent = l; maj(); err('Envoi non confirmé : ' + e.message + ' Réessayer ne crée pas de doublon.'); } }; $('#le-t').focus({preventScroll: true}); C.scrollTop = 0; };
  z.addEventListener('click', async e => { if (e.target === z) return fermer(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('x' in d) return fermer(); if (d.v) return VGN.ouvrir('logi:' + d.v);
    if (d.r) return aSuppr(d.r); if ('rno' in d){ sup = ''; return pieces(); }
    if (d.rok){ b.disabled = true; const p = D.pj.find(x => x.id === d.rok); try { await appel('retirer', {id: d.rok}); D.pj = D.pj.filter(x => x !== p); D.corb = [p, ...(D.corb || [])]; sup = ''; corb = true; toast('« ' + p.nom + ' » est à la corbeille.'); } catch (x) { b.disabled = false; return err('Pas supprimé : ' + x.message); } return pieces(); }
    if (d.rret){ b.disabled = true; const p = D.corb.find(x => x.id === d.rret); try { await appel('retablir', {id: p.id}); D.corb = D.corb.filter(x => x !== p); D.pj.push(p); toast('« ' + p.nom + ' » est rétabli.'); } catch (x) { b.disabled = false; return err('Pas rétabli : ' + x.message); } return pieces(); }
    if ('bc' in d){ b.remove(); const f = window.LO_BC; return joindre([new File([f.blob], f.nom, {type: 'application/pdf'})]); }
    if (d.rel){ b.disabled = true; try { await appel('relancer', {id: +d.rel}); await new Promise(w => setTimeout(w, 3000)); D = {...await appel('dossier', {}), obs: D.obs}; fiche(); } catch (x) { err(x.message); } return; }
    if ('okn' in d){ if (occ) return; if (sale) return confirmer(); return D.aenv ? mail() : fermer(); }
    if ('ret2' in d) return fiche();
    if ('okobs' in d){ if (occ) return err('Une pièce jointe est encore en route, patientez.'); b.disabled = true; try { await garder(); leCharger(true); D.aenv ? mail() : fiche('✓ Observation enregistrée'); } catch (x) { b.disabled = false; err('Pas enregistré : ' + x.message); } } });
  const clavier = e => { if (document.querySelector('.apd')) return; if (e.key === 'Escape'){ e.stopPropagation(); fermer(); } if (e.key === 'Tab'){ const L = [...z.querySelectorAll('button,input,select,textarea')].filter(x => !x.disabled && x.offsetParent), a = Rr.activeElement; if (e.shiftKey ? a === L[0] : a === L[L.length - 1]){ e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } } }; document.addEventListener('keydown', clavier, true);
  z.addEventListener('dragover', e => e.preventDefault()); z.addEventListener('drop', e => { e.preventDefault(); if ($('.le-aj') && e.dataTransfer.files.length) joindre([...e.dataTransfer.files]); });
  z.querySelector('[data-x]').focus(); try { D = await appel('dossier', {}); if (z.isConnected){ if (direct && D.aenv) mail(); else { fiche(); if (aSup && D.pj.some(p => p.id === aSup)) return aSuppr(aSup); if (direct && !D.env.length) $('.le-ok').textContent = D.obs ? 'Pour écrire à l\'intervenant, cochez « À envoyer », puis OK.' : 'Écrivez d\'abord ici : l\'e-mail s\'appuie sur votre observation.'; $('#le-obs').focus({preventScroll: true}); } } } catch (e) { C.innerHTML = `<p class="le-er">Ouverture impossible : ${esc(e.message)}</p>`; }
}
/* ===== Traiteur (28/12/2026, demande de la direction) =====
   Ouarda dit s'il y a un traiteur et combien d'apprenants. La base ajoute l'intervenant de chaque formation, fait le total du jour (2, 8 et 15 apprenants : 3 + 9 + 16 = 28 box) et tient la vérité des bons partis.
   Un seul bon par jour et par traiteur, avec un numéro du volet Facturation. Rien ne part sans deux confirmations : le bon, puis l'e-mail. Un changement après l'envoi donne un bon qui « annule et remplace », jamais une commande de plus. */
const TR = {att: {}, t: null, vu: 0, d: null, file: Promise.resolve(), h: {}, nb: {}, corb: {}, occ: '', an: '', ed: null, nt: null, nu: null, gx: '', v: null, fa: 0}, TR_DEB = '2027-01-01';
const trSansC = c => { c = String(c || '').trim().toLowerCase(); return ((TR.t || {}).sans || []).some(x => { x = x.trim().toLowerCase(); return c === x || c.startsWith(x + ' '); }); }, trX = sid => ((TR.t || {}).sess || {})[sid] || (trSansC((S.find(x => x.id === sid) || {}).client) ? {rep: 'non'} : {}), trP = id => ((TR.t || {}).prestas || []).find(x => x.id === id), trS = n => n > 1 ? 's' : '';
function trCharger(force){ if (!LOA.trait || (!force && Date.now() - TR.vu < 60000)) return Promise.resolve(); TR.vu = Date.now(); const v = TR.no = (TR.no || 0) + 1; return LOA.trait('tout', {}).then(t => { if (!t || !t.sess) throw new Error('réponse vide'); TR.pn = 0; clearTimeout(TR.tk); trPrendre(t, v); }).catch(trPanne); }
// La base ne répond pas : nouvel essai espacé (10, 20, 40 puis 60 s). L'écran n'est redessiné qu'une fois, sinon l'affichage relancerait la lecture sans fin
function trPanne(){ if (TR.t){ TR.vu = Date.now() - 50000; return; } TR.pn = (TR.pn || 0) + 1; clearTimeout(TR.tk); TR.tk = setTimeout(() => trCharger(true), Math.min(60, 5 * 2 ** TR.pn) * 1000); if (!TR.ko){ TR.ko = true; trRendre(); } }
function trPrendre(t, v){ if (v !== TR.no || !t || !t.sess) return; TR.ko = false; const a = TR.sg, b = JSON.stringify(t); TR.sg = b; TR.srv = t; if (a !== b || TR.loc){ TR.loc = false; TR.t = t; trRendre(); } }
// Le total de chaque jour, recalculé ici dès la saisie ; la base répond ensuite et fait foi
function trLocal(){
  const T = lgT(), M = new Map(), S0 = (TR.srv || TR.t).jours || [];
  for (const [id, x] of Object.entries(TR.t.sess)){ if (x.rep !== 'oui' || !x.presta) continue; const s = loS(id); if (!s || ['Annulée', 'Reportée'].includes(s.statut)) continue; for (const d of trJours(s)){ if (d < T || (x.sans || []).includes(d)) continue; const n = trNbJ(x, d); if (n) M.set(d + '|' + x.presta, (M.get(d + '|' + x.presta) || 0) + n + 1); } }
  const J = S0.map(x => { const k = x.jour + '|' + x.presta, n = M.get(k) || 0; M.delete(k); return n === x.total ? x : n ? {...x, total: n, pret: false, st: ['ok', 'annuler'].includes(x.st) ? 'change' : x.st === 'vide' ? 'nouveau' : x.st} : {...x, total: 0, st: ['ok', 'change', 'annuler'].includes(x.st) ? 'annuler' : 'vide'}; });
  for (const [k, n] of M){ const [jour, presta] = k.split('|'); J.push({jour, presta, total: n, st: 'nouveau', gen: null}); } TR.t = {...TR.t, jours: J.sort((a, b) => a.jour.localeCompare(b.jour) || a.presta.localeCompare(b.presta))}; TR.loc = true;
}
const trEnAttente = () => TR.enc || Object.keys(TR.att).length > 0;
function trEtat(){ const n = loRac().querySelector('.lt-nb'); if (n){ const d = document.createElement('div'); d.innerHTML = trNuBt(); n.replaceWith(d.firstChild); } }
// Toutes les réponses en attente partent ensemble ; la base renvoie l'état complet dans la même réponse
function trFlush(){ clearTimeout(TR.tf);
  return TR.file = TR.file.then(async () => { const A = TR.att, L = Object.keys(A); if (!L.length) return; TR.att = {}; TR.enc = true; trEtat(); const v = TR.no;
    try { const r = await LOA.trait('repondre_lot', {L: L.map(k => A[k])}); TR.enc = TR.hs = false; TR.ok = Date.now(); if (!Object.keys(TR.att).length) trPrendre(r.tout, v); }
    catch (e) { TR.enc = false; if (/^erreur 5|fetch|load failed|network|connexion|pas de réponse/i.test(e.message || '')){ TR.att = {...A, ...TR.att}; TR.hs = true; trEtat(); clearTimeout(TR.tf); TR.tf = setTimeout(trFlush, 5000); return; } toast('Pas enregistré : ' + e.message + '.'); TR.no++; TR.loc = true; await trCharger(true); }
    trEtat(); TR.fiche = (TR.fiche || Promise.resolve()).then(async () => { for (const k of L){ const s = loS(k), q = A[k]; if (s && q.nb && q.rep === 'oui' && !loM(s) && q.nb !== String(s.nbapp || '')) await LOA.nbapp(S.find(y => y.id === k) || s, q.nb); await trAjuster(k); } }).catch(() => {}); });
}
// Relecture toute seule quand l'écran est ouvert ; jamais pendant une saisie
setInterval(() => { if (!TR.t && !TR.ko) return; const a = loRac() && loRac().activeElement; if (document.hidden || !LO.bons || !loRac().querySelector('.lt-bd') || trEnAttente() || TR.gx || (TR.v && TR.v.envoi) || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return; trCharger(true); }, 12000);
// Un nouvel affichage ne fait pas perdre le nombre en cours de saisie
function trRendre(){ const a = loRac().activeElement, id = a && a.id === 'lo-nb', k = a && a.dataset && a.dataset.ltk, t = k && /^(INPUT|TEXTAREA)$/.test(a.tagName), v = t ? a.value : null, p = t && a.type !== 'date' ? a.selectionStart : null; LOA.fini(); for (const y of loRac().querySelectorAll('.lt-fl textarea')){ y.style.height = 'auto'; y.style.height = y.scrollHeight + 3 + 'px'; } if (k){ const n = [...loRac().querySelectorAll('[data-ltk]')].find(y => y.dataset.ltk === k); if (n && !n.disabled){ if (v !== null) n.value = v; n.focus({preventScroll: true}); if (p !== null) n.setSelectionRange(p, p); } } if (id){ const n = loRac().querySelector('#lo-nb'); if (n) n.focus({preventScroll: true}); } if (TR.cb) trCbVoir(); }
// L'état de la case. Sans réponse : à faire, sauf pour une session déjà validée ou d'avant janvier 2027, où la case reste neutre.
function loTrait(s){
  if (!TR.t) return {e: 'na', nc: true}; const x = trX(s.id), tard = loTard(s, 'trait'), box = x.nb ? (x.nb + 1) + ' box' : '', J = (x.j || []).filter(j => j.d >= lgT()), parti = J.some(j => j.p && !j.ok);
  if (loFinie(s)) return x.rep === 'oui' ? {e: 'fait', t: 'Traiteur', d: box} : x.rep ? {e: 'na'} : {e: 'na', nc: true};
  if (!x.rep) return ['Oui', 'N/A'].includes(s.logist) || s.debut < TR_DEB ? {e: 'na', nc: true} : {e: 'todo', tard};
  if (x.rep !== 'oui') return parti ? {e: 'cours', t: 'Bon à annuler', tard} : x.rep === 'autre' ? {e: 'fait', t: 'Déjà réglé'} : {e: 'na'};
  if (!x.nb) return {e: 'cours', t: 'Nombre ?', d: 'à renseigner', tard}; if (!x.presta) return {e: 'cours', t: 'Traiteur ?', d: 'à choisir', tard};
  if (parti) return {e: 'cours', t: 'Bon à refaire', d: box, tard}; if (J.some(j => !j.ok)) return {e: 'cours', t: 'Bon à faire', d: box, tard};
  return J.length ? {e: 'fait', t: 'Bon envoyé', d: box} : {e: 'na', t: 'Aucun repas'};
}
// Les jours de la session, comme dans la base : le vendredi et le samedi ne comptent que pour un module MBA, ou s'ils ouvrent ou ferment la session
const trJours = s => { const L = []; for (let d = s.debut, n = 0; d <= (s.fin || s.debut) && n < 60; d = lgAddD(d, 1), n++) if (d === s.debut || d === (s.fin || s.debut) || (pd(d).getDay() > 4) === loM(s)) L.push(d); return L; };
const trLong = d => pd(d).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).replace(/ 1 /, ' 1er '), trCourt = d => pd(d).toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'});
// Enregistre une réponse : affichée aussitôt, puis écrite dans la base et, pour le nombre, dans la fiche de la session
function trPoser(sid, o){
  const s = loS(sid); if (!s || !TR.t) return; TR.der = Date.now(); const x = {...trX(sid), ...o}; clearTimeout(TR.h[sid]); delete TR.h[sid]; delete TR.nb[sid];
  if (x.rep === 'oui' && !x.nb && +s.nbapp > 0) x.nb = +s.nbapp; if (x.rep === 'oui' && !x.presta) x.presta = trDef(s); if ('nb' in o && !('nbj' in o)) x.nbj = {};
  const p = (x.j || []).filter(j => j.p).map(j => ({...j, ok: false})); x.j = x.rep === 'oui' && !p.length ? trJours(s).filter(d => d >= lgT() && !(x.sans || []).includes(d)).map(d => ({d, ok: false})) : p; TR.no = (TR.no || 0) + 1; TR.t = {...TR.t, sess: {...TR.t.sess, [sid]: x}}; trLocal(); trRendre();
  TR.att[sid] = {sess: sid, rep: x.rep || null, nb: x.nb ? String(x.nb) : null, ...(x.presta ? {presta: x.presta} : {}), sans: x.sans || [], nbj: x.nbj || {}}; clearTimeout(TR.tf); TR.tf = setTimeout(trFlush, 350); return TR.file;
}
// « Logistique : Oui » suit aussi le traiteur ; les réponses déjà cochées restent cochées
async function trAjuster(sid){
  const s = loS(sid); if (!s || loM(s) || loFinie(s)) return; const M = loLire(sid), by = lgByF(), c = {}, val = ['Oui', 'N/A'].includes(s.logist); for (const k of LO_AV) c[k] = loEtat(s, k, by, M); const tout = LO_AV.every(k => loOk(c[k].e)); if (tout === val) return;
  if (val){ const N = {...M}; for (const k of LO_AV) if (k !== 'trait' && !N[k] && c[k].e === 'fait') N[k] = {e: 'fait', m: c[k].m || '', d: k === 'four' ? '' : s.debut}; if (loEcr(N) !== loEcr(M)) await LOA.besoins(s, loEcr(N)); }
  await LOA.logist(S.find(x => x.id === sid) || s, tout ? 'Oui' : ''); if (tout) toast('🎉 Bravo ! ' + s.client + ', ' + loPer(s) + ' : tout est prêt.'); LOA.fini();
}
const trDit = n => n > 0 ? `${n} apprenant${trS(n)} + 1 intervenant = <b>${n + 1} box</b>` : 'Écrivez le nombre d\'apprenants : l\'intervenant est ajouté tout seul.';
const trVg = p => VGN.html('trait:' + p.id, p.nom, p.type, () => trLire(p.id), 'p'), trLire = async id => { let s = '', k = 0, f; do { f = await LOA.trait('lire', {id, n: k}); s += f.data || ''; } while (++k < (f.nb || 1)); return 'data:' + f.type + ';base64,' + s; };
function trMenu(r){
  const s = r.s, sid = s.id, x = trX(sid), nb = TR.nb[sid] != null ? TR.nb[sid] : x.nb || '', b = (v, l, cl) => `<button type="button" class="lo-ch${x.rep === v ? ' on' : ''} ${cl}" data-ltr="${v}" aria-pressed="${x.rep === v}">${l}</button>`; if (!TR.t) return '<p class="lo-no">Lecture en cours…</p>';
  let h = `<div class="lo-chs">${b('non', 'Pas de traiteur', 'fait')}${b('oui', '🍽️ Traiteur', 'cours')}</div>`;
  if (x.rep === 'oui'){ const J = trJours(s).filter(d => d >= lgT()), a = (x.j || []).find(j => !j.ok && j.d >= lgT());
    h += `<label class="lt-l" for="lo-nb">Nombre d'apprenants</label><div class="lt-n"><button type="button" data-ltn="-1" aria-label="Un de moins">−</button><input id="lo-nb" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(nb)}" data-sid="${esc(sid)}"><button type="button" data-ltn="1" aria-label="Un de plus">+</button></div><p class="lt-t" role="status">${trDit(+nb)}</p>
    <label class="lt-l" for="lo-tp">Traiteur</label><select id="lo-tp" data-sid="${esc(sid)}">${x.presta ? '' : '<option value="">À choisir</option>'}${trOpts(s, x.presta)}</select>
    ${J.length > 1 ? `<div class="lt-l">Jours avec repas</div><div class="lt-j">${J.map(d => { const on = !(x.sans || []).includes(d); return `<button type="button" role="checkbox" aria-checked="${on}" class="${on ? 'on' : ''}" data-ltj="${d}">${on ? '✓ ' : ''}${esc(trCourt(d))}</button>`; }).join('')}</div>` : ''}
    ${a && x.nb && x.presta && TR.t.env ? `<button type="button" class="lt-v" data-ltb="${a.d}|${esc(x.presta)}">Voir le bon du ${esc(trCourt(a.d))}</button>` : ''}`; }
  const L = x.pj || [], C = TR.corb[sid] || [];
  if (x.rep !== 'non' || L.length) h += `${L.length ? `<div class="lt-p">${L.map(p => `<div>${trVg(p)}<span>${esc(p.nom)}</span>${TR.sup === p.id ? `<button type="button" class="lo-li le-ko" data-ltro="${p.id}">Oui, supprimer</button><button type="button" class="lo-li" data-ltrn>Annuler</button>` : `<button type="button" class="lo-li" data-ltr0="${p.id}" aria-label="Supprimer ${esc(p.nom)}">Supprimer</button>`}</div>`).join('')}</div>` : ''}${C.map(p => `<button type="button" class="lo-li" data-ltrt="${p.id}">↩ Rétablir ${esc(p.nom)}</button>`).join('')}<label class="lo-li lt-f">📎 ${TR.occ ? esc(TR.occ) : 'Joindre un bon de commande'}<input type="file" data-ltf="${esc(sid)}" accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.doc,.docx"${TR.occ ? ' disabled' : ''}></label>`;
  return h + (x.rep === 'autre' ? '<p class="lo-no">✓ Déjà commandé, sans passer par l\'application.</p>' : `<button type="button" class="lo-li" data-ltr="autre">Déjà commandé autrement</button>`);
}
const trType = n => ({pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', heic: 'image/heic', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword'})[n.split('.').pop().toLowerCase()] || '';
async function trMorceaux(sess, id, f){ const d = await trB64(f), M = 300000, n = Math.ceil(d.length / M);
  for (let k = 0; k < n; k++) for (let e = 1; ; e++) try { await LOA.srv('piece', {sess, id, n: k, part: d.slice(k * M, (k + 1) * M)}); break; } catch (y) { if (e > 2) throw y; await new Promise(w => setTimeout(w, 600 * e)); } return n; }
async function trJoindre(sid, f){
  const ty = f.type || trType(f.name);
  if (!/^(application\/pdf|image\/(png|jpeg|webp|heic|heif)|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/.test(ty)) return toast('Seuls les PDF, les images et les documents Word sont acceptés.'); if (!f.size || f.size > 9e6) return toast(f.size ? '9 Mo au maximum par bon.' : 'Ce fichier est vide.');
  const id = leId(); TR.occ = 'Ajout en cours…'; LOA.fini();
  try { const n = await trMorceaux(sid, id, f);
    await LOA.trait('joindre', {sess: sid, id, nb: n, nom: f.name, type: ty}); VGN.local('trait:' + id, f.type ? f : new File([f], f.name, {type: ty}), f.name); toast('« ' + f.name + ' » est joint.'); }
  catch (e) { toast('« ' + f.name + ' » n\'a pas été joint : ' + e.message); }
  TR.occ = ''; await trCharger(true); LOA.fini();
}
function trClic(d, m){
  const sid = LO.m.split('|')[0], x = trX(sid);
  if ('ltv' in d){ trVider(); LO.m = ''; LO.vieux = false; LO.q = ''; LOA.rub(d.ltv); return true; }
  if (d.ltw){ loAller(Math.max(0, +d.ltw)); TR.v = TR.nt = null; TR.an = ''; render(); return true; }
  if (d.lty){ const [y, j] = d.lty.split('|'), a = trX(y); trChoix(d.lty, a.rep === 'oui' && !(a.sans || []).includes(j) ? 'non' : a.presta || trDef(loS(y))); const n = [...loRac().querySelectorAll('[data-lty]')].find(q => q.dataset.lty === d.lty); if (n) n.focus({preventScroll: true}); return true; }
  if (d.ltg) return trAnnuler(d.ltg), true; if (d.ltu) return trEditer(d.ltu), true; if (d.ltea) return trEdClic(d.ltea), true; if (d.ltao) return trAnnule(d.ltao), true; if ('ltan' in d){ TR.an = d.ltan; TR.v = null; render(); return true; } if ('ltre' in d){ TR.ko = false; TR.vu = 0; trCharger(true); render(); return true; } if ('ltnu' in d){ if (d.ltnu){ TR.nu = null; render(); } else trNuage(); return true; }
  if (d.ltt){ if (d.ltt === 'ok') trFicheOk(); else if (d.ltt === 'x'){ TR.nt = null; render(); } else { const [, j, p] = d.ltt.split('|'); trFiche(j, '', p); } return true; } if (d.ltvo) return trPanneau(d.ltvo, 'bon'), true; if (d.lte || d.ltrv) return trPanneau(d.lte || d.ltrv, 'mail'), true; if ('lts1' in d) return trEnvoyer(), true;
  if ('ltq0' in d){ if (!(TR.v || {}).envoi) TR.v = null; render(); return true; } if ('ltz' in d){ if (TR.v && TR.v.cle) VGN.ouvrir(TR.v.cle); return true; }
  if ('ltfa' in d){ TR.fa = (TR.fa || 6) + 12; render(); return true; }
  if (d.ltfo){ const D = trSem(LO.bons ? LO.w : 0); TR.f = {p: (TR.t.prestas[0] || {}).id, j: loDim(LO.w), au: D[D.length - 1], num: '', ttc: '', le: lgT(), f: null, er: ''}; render(); trVers('.lt-ff'); return true; } if ('ltfx' in d){ TR.f = null; render(); return true; }
  if ('ltfg' in d){ trFacture(); return true; }
  if (d.ltfr || d.ltfz){ const id = d.ltfr || d.ltfz; if (d.ltfr && TR.fs !== id){ TR.fs = id; render(); return true; } LOA.trait(d.ltfr ? 'facture_retirer' : 'facture_retablir', {id}).then(() => { TR.fs = ''; TR.fc = d.ltfr ? id : ''; toast(d.ltfr ? 'Facture mise à la corbeille.' : 'Facture rétablie.'); return trCharger(true); }).then(() => LOA.fini()).catch(e => toast('Pas enregistré : ' + e.message)); return true; }
  if (d.ltb){ const [j, p] = d.ltb.split('|'); return trAller(j, p), true; }
  if (d.ltr){ TR.sup = ''; trPoser(sid, {rep: d.ltr}); if (d.ltr !== 'oui') LO.m = ''; render(); if (d.ltr === 'oui'){ const n = loRac().querySelector('#lo-nb'); if (n){ n.closest('.lo-me').scrollIntoView({block: 'nearest'}); n.focus({preventScroll: true}); n.select(); } } return true; }
  if (d.ltn){ const i = m.querySelector('#lo-nb'), n = Math.max(1, Math.min(999, (+i.value || 0) + +d.ltn)); i.value = n; trSaisie(i); return true; }
  if (d.ltj){ const s = loS(sid), A = x.sans || [], sans = A.includes(d.ltj) ? A.filter(y => y !== d.ltj) : [...A, d.ltj]; if (trJours(s).filter(y => y >= lgT()).every(y => sans.includes(y))) toast('Sans aucun jour ? Choisissez plutôt « Pas de traiteur ».'); else trPoser(sid, {sans}); return true; }
  if (d.ltr0 || 'ltrn' in d){ TR.sup = d.ltr0 || ''; render(); return true; }
  if (d.ltro || d.ltrt){ const id = d.ltro || d.ltrt, p = [...(x.pj || []), ...(TR.corb[sid] || [])].find(y => y.id === id); LOA.trait(d.ltro ? 'retirer' : 'retablir', {id}).then(() => { TR.corb[sid] = d.ltro ? [p, ...(TR.corb[sid] || [])] : TR.corb[sid].filter(y => y !== p); TR.sup = ''; toast(d.ltro ? 'Bon mis à la corbeille.' : 'Bon rétabli.'); return trCharger(true); }).then(() => LOA.fini()).catch(e => toast('Pas enregistré : ' + e.message)); return true; }
  return false;
}
// Le nombre se tape ou se règle avec − et + ; il est enregistré après une courte pause
function trSaisie(i){ const sid = i.dataset.sid, v = i.value.replace(/\D/g, ''); if (i.value !== v) i.value = v; TR.nb[sid] = v; const t = i.closest('.lo-me').querySelector('.lt-t'); t.innerHTML = trDit(+v); clearTimeout(TR.h[sid]); TR.h[sid] = setTimeout(() => trVider(sid), 900); }
function trVider(sid){ for (const k of sid ? [sid] : Object.keys(TR.h)){ clearTimeout(TR.h[k]); delete TR.h[k]; const n = +TR.nb[k]; if (n > 0 && n !== trX(k).nb) trPoser(k, {nb: n}); } }
document.addEventListener('visibilitychange', () => { if (document.hidden){ trVider(); trFlush(); } else if (TR.t && LO.bons) trCharger(true); }); addEventListener('beforeunload', e => { if (trEnAttente()){ trFlush(); e.preventDefault(); } });
function trLier(z){
  z.addEventListener('input', e => { const t = e.target; if (t.id === 'lo-nb') trSaisie(t); else if (TR.f && t.dataset.ltc) TR.f[t.dataset.ltc] = t.value; else if (t.dataset.ltx1){ if (TR.v) TR.v[t.dataset.ltx1] = t.value; } else if (t.dataset.lted) trEdSaisie(t); else if (t.dataset.ltq) trFrappe(t); else if (t.dataset.lts) trCbOuvrir(t, t.value); else if (t.dataset.lttc && TR.nt) TR.nt[t.dataset.lttc] = t.value; });
  z.addEventListener('change', e => { const t = e.target; if (t.id === 'lo-tp' && t.value) trPoser(t.dataset.sid, {presta: t.value});  else if (t.dataset.ltq) trNombre(t); else if ('ltcf' in t.dataset && TR.v){ TR.v.cf = t.checked; trRendre(); } else if (t.dataset.lt1 && TR.v) t.checked ? TR.v.sel.add(t.dataset.lt1) : TR.v.sel.delete(t.dataset.lt1); else if (t.id === 'lt-ff'){ if (TR.f && t.files[0]){ const f = t.files[0]; TR.f.f = f; TR.f.cle = VGN.local('fact:' + leId(), f.type ? f : new File([f], f.name, {type: trType(f.name)}), f.name); TR.f.er = f.size > 9e6 ? '9 Mo au maximum.' : ''; render(); } } else if (t.dataset.ltf && t.files[0]){ const f = t.files[0]; t.value = ''; trJoindre(t.dataset.ltf, f); } });
  z.addEventListener('mousedown', e => { if (e.target.closest('.lt-cl')) e.preventDefault(); });
  z.addEventListener('focusout', e => { if (e.target.dataset.lts) setTimeout(() => { const a = loRac().activeElement; if (TR.cb && !(a && a.dataset && a.dataset.lts === TR.cb.k)) trCbFermer(); }, 120); });
  z.addEventListener('click', e => { const o = e.target.closest('[data-ltci]'), n = e.target.closest('.lt-cb'); if (o) return trCbChoisir(+o.dataset.ltci); if (!n || e.target.closest('.lt-cl')) return; const c = n.querySelector('input'); if (c.disabled) return; if (TR.cb && TR.cb.k === c.dataset.lts){ if (e.target !== c) trCbFermer(); return; } c.focus({preventScroll: true}); c.select(); trCbOuvrir(c, ''); });
  z.addEventListener('keydown', e => { if (e.target.dataset.lts) return trCbTouche(e); if (e.target.id === 'lo-nb' && e.key === 'Enter'){ e.preventDefault(); trVider(e.target.dataset.sid); } else if (e.target.dataset.ltq && e.key === 'Enter') e.target.blur(); });
}
// ===== Rubrique « Traiteur » : à partir d'aujourd'hui, une semaine à la fois. Par jour : cocher les déjeuners, préparer le bon, le voir, l'envoyer, sans quitter l'écran. =====
const trOnglets = () => { const o = LO.ht ? 'hotel' : LO.bons ? '1' : '', b = (v, l) => `<button type="button" class="${o === v ? 'on' : ''}" data-ltv="${v}" aria-pressed="${o === v}">${l}</button>`; return `<div class="lt-on" role="group" aria-label="Choisir la rubrique">${b('', '🚚 Les sessions')}${b('1', '🍽️ Traiteur')}${LO.ht || htPeut() ? b('hotel', '🏨 Hébergement') : ''}</div>`; };
const trJ = k => ((TR.t || {}).jours || []).find(x => x.jour + '|' + x.presta === k), trSess = d => { const R = loRangs(); return [...R.av, ...R.ap, ...R.fini].map(r => r.s).filter(s => !['Annulée', 'Reportée'].includes(s.statut) && d >= s.debut && d <= (s.fin || s.debut) && trJours(s).includes(d)).sort((a, b) => a.debut.localeCompare(b.debut) || a.id.localeCompare(b.id)); };
const trSem = w => { const T = lgT(), a = loDim(w), D = []; for (let i = 0; i < 7; i++){ const d = lgAddD(a, i); if (d >= T) D.push(d); } return D; }, trBons = d => ((TR.t || {}).jours || []).filter(x => x.jour === d && (x.total || x.st === 'annuler' || (x.st === 'vide' && x.gen && x.gen.num)));
// Le bon se rédige ligne par ligne, sur la feuille. Les tarifs proposés sont ceux des derniers bons du traiteur ; un tarif inconnu se tape une fois.
const TR_ME = {coffret: 'Coffret repas', ameliore: 'Repas amélioré', vip: 'Box VIP', autre: ''};
const trPu = v => Math.round((+String(v || '').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.') || 0) * 100) / 100;
const trTot = E => { let n = 0, ht = 0; for (const l of E.L) if (l.t !== 's'){ const j = Math.round(+l.j) || 0; n += j; ht += j * trPu(l.pu); } return {n, ht}; };
const trTete = d => String(d || '').split('\n')[0].trim(), trRes = C => { const M = new Map(); for (const l of C || []) if (l.t !== 's'){ const t = trTete(l.d); M.set(t, (M.get(t) || 0) + +l.j); } return [...M]; };
const trNbJ = (x, d) => +(x.nbj || {})[d] || x.nb || 0;
function trChoix(k, v){
  const [sid, d] = k.split('|'), s = loS(sid), x = trX(sid), J = trJours(s).filter(y => y >= lgT()), un = J.length < 2; TR.v = null;
  if (v === 'non'){ if (x.rep !== 'oui' || un) return trPoser(sid, {rep: 'non', sans: []}); const sans = [...new Set([...(x.sans || []), d])]; return trPoser(sid, J.every(y => sans.includes(y)) ? {rep: 'non', sans: []} : {sans}); }
  if (x.rep === 'oui') return trPoser(sid, {presta: v, sans: (x.sans || []).filter(y => y !== d)}); if (!un && x.rep !== 'non') toast('Déjeuner coché pour les ' + J.length + ' jours de la session. Décochez un jour si besoin.'); trPoser(sid, {rep: 'oui', presta: v, sans: x.rep === 'non' ? J.filter(y => y !== d) : []});
}
// Pendant la frappe : la case « Box » suit aussitôt ; le nombre est enregistré après une courte pause
function trFrappe(t){ const v = t.value.replace(/\D/g, ''); if (v !== t.value) t.value = v; const c = t.closest('tr').querySelector('[data-l="Box"] b'); if (c) c.textContent = +v ? +v + 1 : '–'; clearTimeout(TR.tn); const q = t.dataset.ltq; TR.tn = setTimeout(() => { const n = [...loRac().querySelectorAll('[data-ltq]')].find(y => y.dataset.ltq === q); if (n) trNombre(n); }, 600); }
function trNombre(t){ clearTimeout(TR.tn); const [sid, d] = t.dataset.ltq.split('|'), x = trX(sid), n = Math.min(999, +t.value.replace(/\D/g, '')), s = loS(sid); if (!n){ t.value = trNbJ(x, d) || ''; return; } if (n === trNbJ(x, d)) return; TR.v = null; const un = trJours(s).filter(y => y >= lgT()).length < 2; if (un || !x.nb) return trPoser(sid, {nb: n}); const nbj = {...(x.nbj || {})}; if (n === x.nb) delete nbj[d]; else nbj[d] = n; trPoser(sid, {nbj}); }
// ----- Les traiteurs : ceux de la ville d'abord, tous les autres ensuite, et un nouveau à tout moment -----
const trVille = s => /\boran\b|bir el djir/i.test(s.lieu || '') ? 'Oran' : 'Alger';
const trSug = s => { const v = trVille(s), A = /amir/i.test(s.client || '') && v === 'Oran' ? 't-gaouar' : ''; return ((TR.t || {}).prestas || []).filter(p => (p.rang || 1) <= 5 && (p.ville || '').toLowerCase().includes(v.toLowerCase())).sort((a, b) => (b.id === A) - (a.id === A)); };
const trDef = s => (trSug(s)[0] || ((TR.t || {}).prestas || [{}])[0]).id; // le traiteur proposé selon le lieu
function trOpts(s, sel){ const G = trSug(s), R = ((TR.t || {}).prestas || []).filter(p => !G.includes(p)), o = p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(p.nom)}</option>`;
  return `${G.length ? `<optgroup label="Suggérés à ${trVille(s)}">${G.map(o).join('')}</optgroup>` : ''}${R.length ? `<optgroup label="Autres traiteurs">${R.map(o).join('')}</optgroup>` : ''}`; }
// On écrit, les noms proches s'affichent : nos traiteurs d'abord, puis les autres prestataires du Répertoire ; sinon on l'ajoute, et il y reste
const trNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\btraiteurs?\b/g, ' ').replace(/\s+/g, ' ').trim();
const trEcart = (a, b) => { let P = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++){ const N = [i]; for (let j = 1; j <= b.length; j++) N[j] = Math.min(P[j] + 1, N[j - 1] + 1, P[j - 1] + (a[i - 1] !== b[j - 1])); P = N; } return P[b.length]; };
function trNote(q, p){ // 0 : le nom commence ainsi ; 9 : rien de commun
  const n = trNorm(p.nom), c = n.replace(/ /g, ''), k = q.replace(/ /g, ''); if (n.startsWith(q) || c.startsWith(k)) return 0; const W = n.split(' '); if (W.some(w => w.startsWith(q))) return 1; if (c.includes(k)) return 2; if (trNorm(p.contact).split(' ').some(w => w.startsWith(q))) return 3;
  const m = k.length > 5 ? 2 : k.length > 2 ? 1 : 0; return m && [...W, c].some(w => w.length > 2 && [0, 1, -1].some(e => trEcart(k, w.slice(0, k.length + e)) <= m)) ? 4 : 9; }
const trNomTape = t => String(t || '').replace(/\s+/g, ' ').trim().replace(/^traiteur\s+/i, '').replace(/^./, c => c.toUpperCase());
function trListe(s, t){ // les lignes proposées, dans l'ordre
  const q = trNorm(t), A = (TR.t || {}).prestas || [], G = trSug(s), L = []; const o = (g, P, r) => P.forEach((p, i) => L.push({g: i ? '' : g, id: p.id, nom: p.nom, v: p.ville || '', r}));
  if (!q){ o('Suggérés à ' + trVille(s), G); o('Autres traiteurs', A.filter(p => !G.includes(p))); L.push({plus: '', nom: '+ Ajouter un autre traiteur…'}); return L; }
  const tri = P => P.map(p => [trNote(q, p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].nom.localeCompare(b[1].nom)).map(x => x[1]), X = tri(A), Y = tri((TR.t || {}).rep || []); o('Vos traiteurs', X); o('Dans le Répertoire', Y.slice(0, 8), true);
  if (![...X, ...Y].some(p => trNorm(p.nom) === q)) L.push({plus: trNomTape(t), nom: '+ Ajouter « ' + trNomTape(t) + ' »'}); return L; }
function trChamp(s, k, x, peut){ const p = trP(x.presta) || {}; return `<div class="lt-cb"><input data-lts="${k}" data-ltk="s${k}" data-nom="${esc(p.nom || '')}" data-pid="${esc(x.presta || '')}" value="${esc(p.nom || '')}" maxlength="80" placeholder="Écrire un nom" title="${esc(p.nom || '')}" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Traiteur, ${esc(s.client)} : écrire un nom ou choisir"${peut ? '' : ' disabled'}><span aria-hidden="true">▾</span></div>`; }
const trCbIn = () => TR.cb && [...loRac().querySelectorAll('[data-lts]')].find(y => y.dataset.lts === TR.cb.k);
function trCbVoir(){ const v = loRac().querySelector('.lt-cl'); if (v) v.remove(); const n = trCbIn(); if (!n){ TR.cb = null; return; } const C = TR.cb, L = C.L = trListe(loS(C.k.split('|')[0]), C.q); if (C.i >= L.length) C.i = L.length - 1; const d = document.createElement('div'); d.className = 'lt-cl'; d.id = 'lt-cl'; d.setAttribute('role', 'listbox'); d.setAttribute('aria-label', 'Traiteurs proposés');
  d.innerHTML = L.map((l, i) => `${l.g ? `<p role="presentation">${esc(l.g)}</p>` : ''}<div role="option" id="lt-cl${i}" data-ltci="${i}" aria-selected="${i === C.i}" class="${l.plus != null ? 'plus' : ''}${l.id && l.id === n.dataset.pid ? ' oui' : ''}"><b>${esc(l.nom)}</b>${l.v ? `<small>${esc(l.v)}</small>` : ''}</div>`).join(''); n.parentNode.append(d); n.setAttribute('aria-expanded', 'true'); n.setAttribute('aria-controls', 'lt-cl'); if (C.i >= 0){ n.setAttribute('aria-activedescendant', 'lt-cl' + C.i); const e = d.querySelector('[aria-selected="true"]'); if (e) e.scrollIntoView({block: 'nearest'}); } else n.removeAttribute('aria-activedescendant'); trCbPlace(); }
function trCbPlace(){ const n = trCbIn(), d = n && n.parentNode.querySelector('.lt-cl'); if (!d) return; const r = n.getBoundingClientRect(), H = innerHeight, W = document.documentElement.clientWidth, w = Math.min(Math.max(r.width, 300), W - 16), bas = H - r.bottom - 14, haut = bas < 220 && r.top > bas; d.style.width = w + 'px'; d.style.left = Math.max(8, Math.min(r.right - w, W - w - 8)) + 'px'; d.style.maxHeight = Math.min(400, haut ? r.top - 14 : bas) + 'px'; d.style.top = haut ? 'auto' : r.bottom + 6 + 'px'; d.style.bottom = haut ? H - r.top + 6 + 'px' : 'auto'; }
function trCbOuvrir(n, q){ TR.cb = {k: n.dataset.lts, q, i: trNorm(q) ? 0 : -1}; trCbVoir(); }
function trCbFermer(){ const n = trCbIn(), v = loRac().querySelector('.lt-cl'); TR.cb = null; if (v) v.remove(); if (n){ n.value = n.dataset.nom; n.setAttribute('aria-expanded', 'false'); n.removeAttribute('aria-activedescendant'); } }
async function trCbChoisir(i){ const C = TR.cb, l = C && C.L[i], n = trCbIn(); if (!l || !n) return; const [y, j] = C.k.split('|');
  if (l.plus != null){ trCbFermer(); n.blur(); trFiche(j, C.k, '', trVille(loS(y)), l.plus); return; }
  n.dataset.nom = l.nom; trCbFermer(); n.blur(); if (!l.r){ if (l.id !== n.dataset.pid) trChoix(C.k, l.id); return; }
  try { const r = await LOA.trait('traiteur', {rep: l.id}); await trCharger(true); if (trP(r.id)) trChoix(C.k, r.id); toast(l.nom + ' est ajouté à vos traiteurs.'); } catch (e) { toast(e.message); trRendre(); } }
function trCbTouche(e){ const n = e.target, a = e.key, C = TR.cb && TR.cb.k === n.dataset.lts ? TR.cb : null; if (a === 'Escape' && C){ e.preventDefault(); e.stopPropagation(); trCbFermer(); } else if (a === 'ArrowDown' || a === 'ArrowUp'){ e.preventDefault(); if (!C) return trCbOuvrir(n, ''); const N = C.L.length; C.i = a === 'ArrowDown' ? (C.i + 1) % N : C.i <= 0 ? N - 1 : C.i - 1; trCbVoir(); } else if (a === 'Enter'){ e.preventDefault(); if (C) C.i >= 0 && trCbChoisir(C.i); else trCbOuvrir(n, ''); } }
for (const v of ['scroll', 'resize']) addEventListener(v, () => { if (TR.cb) trCbPlace(); }, {capture: true, passive: true});
function trFiche(j, sk, id, ville, nom){ const p = id ? trP(id) || {} : {}; TR.nt = {j, sk, id: id || '', nom: p.nom || nom || '', contact: p.contact || '', email: p.email || '', tel: p.tel || '', ville: p.ville || ville || '', pu: '', er: ''}; trRendre(); trVers('.lt-nt'); const n = [...loRac().querySelectorAll('[data-lttc]')].find(y => y.dataset.lttc === (id || nom ? 'email' : 'nom')); if (n) n.focus({preventScroll: true}); }
function trFicheVue(N){ const c = (k, l, x = '') => `<label>${l}<input data-lttc="${k}" data-ltk="tt${k}" maxlength="${k === 'pu' ? 9 : 120}" value="${esc(N[k])}" ${x}></label>`;
  return `<div class="lt-pi lt-nt"><div class="lt-bo"><span class="lt-no">${N.id ? 'Coordonnées de ' + esc((trP(N.id) || {}).nom || '') : 'Nouveau traiteur'}</span></div><div class="lt-ff">${c('nom', 'Nom du traiteur')}${c('email', 'Adresse e-mail', 'type="email" placeholder="Pour lui envoyer le bon"')}${c('ville', 'Ville')}${c('contact', 'Contact', 'placeholder="M. ou Mme, prénom, nom"')}${c('tel', 'Téléphone', 'inputmode="tel"')}${N.id ? '' : c('pu', 'Tarif HT du coffret', 'inputmode="decimal" placeholder="Si connu"')}</div><p class="le-er" role="alert">${esc(N.er)}</p><div class="lt-ac"><button type="button" class="lo-li" data-ltt="x"${N.occ ? ' disabled' : ''}>Annuler</button><button type="button" class="lt-go" data-ltt="ok"${N.occ ? ' disabled' : ''}>${N.occ ? 'Enregistrement…' : N.id ? 'Enregistrer' : 'Ajouter ce traiteur'}</button></div></div>`; }
async function trFicheOk(){ const N = TR.nt; if (!N || N.occ) return; if (!N.nom.trim()){ N.er = 'Écrivez le nom du traiteur.'; return trRendre(); } if (N.pu.trim() && !trPu(N.pu)){ N.er = 'Le tarif n\'est pas lisible.'; return trRendre(); } N.occ = true; N.er = ''; trRendre();
  try { const u = trPu(N.pu), r = await LOA.trait('traiteur', {id: N.id, nom: N.nom.trim(), contact: N.contact.trim(), email: N.email.trim(), tel: N.tel.trim(), ville: N.ville.trim(), pu: u ? String(u) : ''}); TR.nt = null; if (TR.v && !TR.v.envoi) TR.v = null; toast(N.id ? 'Coordonnées enregistrées.' : N.nom.trim() + ' est ajouté à vos traiteurs.'); await trCharger(true); if (N.sk && trP(r.id)) trChoix(N.sk, r.id); }
  catch (e) { N.er = e.message; N.occ = false; } trRendre(); }
// ----- La feuille du bon : tout se tape dessus. Confirmer, puis Enregistrer ; la Facturation ne le connaît qu'une fois envoyé -----
function trBas(E, x){ const T = trTot(E), v = x.total; return `<p><b>${T.n} box</b>${T.n !== v ? `<span class="lo-lg tard">${v} personne${trS(v)} prévue${trS(v)}</span>` : `<small>pour ${v} personne${trS(v)} prévue${trS(v)}</small>`}</p><dl><dt>Total HT</dt><dd>${trDA(T.ht)}</dd>${E.tva ? `<dt>TVA ${E.tva} %</dt><dd>${trDA(T.ht * E.tva / 100)}</dd>` : ''}<dt>Total TTC</dt><dd><b>${trDA(T.ht * (1 + E.tva / 100))}</b></dd></dl>`; }
function trFeuille(E, x){
  if (!E.L) return '<p class="lo-no" role="status">Ouverture de la feuille…</p>'; const f = E.ok || E.occ, off = f ? ' disabled' : '', P = trP(E.p) || {}, a = (k, t, l, c = 'lt-pt') => `<button type="button" class="${c}" data-ltea="${k}"${l ? ` aria-label="${l}" title="${l}"` : ''}>${t}</button>`, ta = (l, i, q) => `<textarea data-lted="d|${i}" data-ltk="ed${i}" rows="${String(l.d || '').split('\n').reduce((n, z) => n + Math.max(1, Math.ceil(z.length / 88)), 0)}" maxlength="800" placeholder="${q}" aria-label="${q}"${off}>${esc(l.d)}</textarea>`, ou = i => f ? '' : (i ? a('up|' + i, '↑', 'Monter') : '') + a('sup|' + i, '×', 'Retirer');
  const L = E.L.map((l, i) => l.t === 's' ? `<tr class="s"><td colspan="4">${ta(l, i, 'Titre de la section')}</td><td class="o">${ou(i)}</td></tr>` : `<tr><td>${ta(l, i, 'Désignation')}</td><td data-l="Box"><input data-lted="j|${i}" data-ltk="ej${i}" inputmode="numeric" maxlength="4" value="${esc(l.j)}" placeholder="?" aria-label="Nombre de box"${off}></td><td data-l="Tarif HT"><input data-lted="pu|${i}" data-ltk="ep${i}" inputmode="decimal" maxlength="9" value="${esc(l.pu)}" placeholder="?" aria-label="Tarif HT par box"${off}></td><td data-l="Total HT" class="m" data-ltem="${i}">${trDA((+l.j || 0) * trPu(l.pu))}</td><td class="o">${ou(i)}</td></tr>`).join('');
  const b = (k, t, on, c = '') => `<button type="button" class="lt-go ${c}" data-ltea="${k}"${on && !E.occ ? '' : ' disabled'}>${t}</button>`, T = trTot(E);
  return `<div class="lt-fe${E.ok ? ' fige' : ''}"><div class="lt-fh"><div><b>Bon de commande</b><small>${E.num ? esc(E.num) : 'numéro attribué à l\'envoi'}</small></div><div><b>${esc(P.nom)}</b><small>${esc(trLong(E.j))}</small></div></div>
    <table class="lt-fl"><thead><tr><th>Désignation</th><th>Box</th><th>Tarif HT</th><th>Total HT</th><th></th></tr></thead><tbody>${L}</tbody></table>
    ${f ? '' : `<div class="lt-fp">${a('ligne|coffret', '+ Coffret repas', '', '')}${a('ligne|ameliore', '+ Repas amélioré', '', '')}${a('ligne|vip', '+ Box VIP', '', '')}${a('ligne|autre', '+ Autre ligne', '', '')}${a('sect', '+ Section', '', 's')}${E.corb ? a('ret', '↩ Rétablir', '', 'r') : ''}</div>`}
    <div class="lt-fb"><div class="lt-fo"><label>Livraison à<input data-lted="heure" data-ltk="eh" maxlength="20" value="${esc(E.heure)}" placeholder="12h15"${off}></label><label>TVA<select data-lted="tva" data-ltk="et"${off}>${[[19, '19 %'], [9, '9 %'], [0, 'Non assujetti']].map(([v, l]) => `<option value="${v}"${v === E.tva ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="n">À noter pour le traiteur<input data-lted="note" data-ltk="en" maxlength="500" value="${esc(E.note)}" placeholder="Facultatif"${off}></label></div><div class="lt-et" role="status">${trBas(E, x)}</div></div></div>
    ${!f && T.n !== x.total && E.maj !== x.total ? `<p class="lt-ln">Le nombre de box ne suit plus les apprenants. ${a('re', 'Reprendre les lignes à jour', '', 'lo-li')}</p>` : ''}<p class="le-er" role="alert">${esc(E.er || '')}</p>
    <div class="lt-ac">${E.ok ? a('mod', 'Modifier', '', 'lo-li') : a('ann', E.ab ? 'Oui, abandonner mes modifications' : 'Annuler', '', 'lo-li' + (E.ab ? ' le-ko' : ''))}${b('ok', E.ok ? '✓ Confirmé' : 'Confirmer', !E.ok, E.ok ? 'p' : '')}${b('save', E.occ ? 'Enregistrement…' : 'Enregistrer', E.ok, E.ok ? '' : 'p')}${b('', '✉️ Envoyer', false, 'p')}</div>`;
}
// Les lignes de départ : une par formation, un intervenant en plus des apprenants, au dernier tarif connu
const trDepart = (j, p) => trSess(j).filter(s => { const x = trX(s.id); return x.rep === 'oui' && x.presta === p && !(x.sans || []).includes(j) && trNbJ(x, j); }).map(s => { const n = trNbJ(trX(s.id), j), u = ((trP(p) || {}).prix || {}).coffret; return {d: `Coffret repas\n${loTitre(s)} : ${n} apprenant${trS(n)} + 1 intervenant\nLivraison : ${trLieu(s.lieu).t}`, j: n + 1, pu: u || '', m: 'coffret', sid: s.id}; });
function trEditer(k){
  const O = TR.ed; if (O && O.k !== k && O.touche && trJ(O.k)){ toast('Un bon est en cours, le ' + trCourt(O.j) + '. Enregistrez-le ou annulez-le d\'abord.'); return; } if (TR.v && TR.v.envoi) return;
  trVider(); TR.v = null; const [j, p] = k.split('|'), E = TR.ed = {k, j, p, L: null, er: ''}; trRendre();
  const x = trJ(k) || {}, g = x.gen || {}, P = trP(p) || {}; E.heure = g.heure != null ? g.heure : P.heure || ''; E.tva = +(g.tva != null ? g.tva : P.tva != null ? P.tva : 19); E.note = g.note || ''; E.num = g.num || ''; E.L = trLignes(g.corps || trDepart(j, p));
  if (TR.ed === E || !TR.ed){ trRendre(); trVers('.lt-fe'); }
}
const trLignes = C => (C || []).map(l => ({...l, ...(l.t === 's' ? {} : {j: String(l.j || ''), pu: l.pu ? String(l.pu) : ''})}));
function trEdFaute(E){ let n = 0; for (const [i, l] of E.L.entries()){ if (!String(l.d || '').trim()) return ['ed' + i, l.t === 's' ? 'Donnez un titre à la section.' : 'Écrivez la désignation de cette ligne.']; if (l.t === 's') continue; n++; if (!/^[1-9]\d{0,3}$/.test(String(l.j).trim())) return ['ej' + i, 'Indiquez le nombre de box de cette ligne.']; if (!(trPu(l.pu) > 0)) return ['ep' + i, 'Indiquez le tarif HT de cette ligne : il figure sur le bon.']; } return n ? null : ['', 'Ajoutez au moins une ligne.']; }
const trViser = q => { const n = [...loRac().querySelectorAll('[data-ltk]')].find(y => y.dataset.ltk === q); if (n){ n.focus({preventScroll: true}); n.scrollIntoView({block: 'nearest'}); } };
function trEdClic(v){
  const E = TR.ed, [a, q] = v.split('|'), i = +q; if (!E || !E.L || E.occ) return; let vise = ''; if (!['ann', 'ok', 'save', 'mod'].includes(a)) E.touche = true; if (a !== 'ann') E.ab = false; E.er = '';
  if (a === 'ligne'){ const u = (((trP(E.p) || {}).prix) || {})[q]; E.L.push({d: TR_ME[q], j: '', pu: u ? String(u) : '', m: q}); vise = (q === 'autre' ? 'ed' : 'ej') + (E.L.length - 1); }
  else if (a === 'sect'){ E.L.push({t: 's', d: ''}); vise = 'ed' + (E.L.length - 1); }
  else if (a === 'sup') E.corb = {i, l: E.L.splice(i, 1)[0]}; else if (a === 'ret'){ if (E.corb.L) E.L = E.corb.L; else E.L.splice(E.corb.i, 0, E.corb.l); E.corb = null; }
  else if (a === 'up'){ const l = E.L.splice(i, 1)[0]; E.L.splice(i - 1, 0, l); }
  else if (a === 're'){ E.corb = {L: E.L}; E.L = trLignes(trDepart(E.j, E.p)); }
  else if (a === 'ok'){ const f = trEdFaute(E); if (f){ E.er = f[1]; vise = f[0]; } else { E.ok = true; E.corb = null; } }
  else if (a === 'mod') E.ok = false; else if (a === 'save') return trEnregistrer();
  else if (a === 'ann'){ if (E.touche && !E.ab) E.ab = true; else TR.ed = null; }
  trRendre(); if (vise) trViser(vise);
}
function trEdSaisie(t){ const E = TR.ed; if (!E || !E.L || E.ok) return; const [c, i] = t.dataset.lted.split('|'); E.touche = true; if (E.er){ E.er = ''; const n = t.closest('.lt-pi').querySelector('.le-er'); if (n) n.textContent = ''; }
  if (i == null) E[c] = c === 'tva' ? +t.value : t.value; else { E.L[i][c] = t.value; if (c === 'd'){ t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } const m = t.closest('.lt-fe').querySelector(`[data-ltem="${i}"]`); if (m) m.textContent = trDA((+E.L[i].j || 0) * trPu(E.L[i].pu)); }
  const b = t.closest('.lt-fe').querySelector('.lt-et'); if (b) b.innerHTML = trBas(E, trJ(E.k) || {total: 0}); }
async function trEnregistrer(){
  const E = TR.ed, k = E.k; if (!E.ok || E.occ) return; E.occ = true; trRendre();
  try { await trFlush(); const r = await LOA.trait('generer', {jour: E.j, presta: E.p, total: (trJ(k) || {}).total, heure: E.heure.trim(), tva: E.tva, note: E.note.trim(), corps: E.L.map(l => l.t === 's' ? {t: 's', d: l.d.trim()} : {d: l.d.trim(), j: +l.j, pu: trPu(l.pu), m: l.m || 'autre', sid: l.sid})});
    TR.ed = null; TR.t = {...TR.t, jours: TR.t.jours.map(y => y.jour === E.j && y.presta === E.p ? {...y, pret: true, st: r.num && y.st !== 'nouveau' ? 'change' : y.st, gen: {...(y.gen || {}), ...(r.num ? {num: r.num} : {}), total: r.total, ht: trTot(E).ht, heure: E.heure.trim(), tva: E.tva, note: E.note.trim(), corps: E.L, ...(y.st !== 'nouveau' && y.gen ? {parti: y.gen.parti || y.gen.total} : {})}} : y)}; TR.loc = true; toast(r.num ? `Correction du bon ${r.num} enregistrée. Il reste à l'envoyer.` : 'Bon enregistré. Il entrera dans la Facturation à l\'envoi.'); TR.no++; trCharger(true); trPanneau(k, 'bon', r.vue);
    for (const s of trSess(E.j)) if (!trX(s.id).rep && trDef(s) === E.p && s.debut >= TR_DEB && !['Oui', 'N/A'].includes(s.logist) && trJours(s).filter(d => d >= lgT()).length < 2) trPoser(s.id, {rep: 'non'}); } // une session d'un jour laissée non cochée : pas de déjeuner
  catch (e) { E.occ = false; E.ok = false; E.er = 'Pas enregistré : ' + e.message; await trCharger(true); trRendre(); }
}
function trMot(){
  const ph = LOA.photo(), n = trSem(0).flatMap(trBons).filter(x => x.st !== 'ok' || x.err).length;
  return `<div class="lo-ou"><span class="lo-ph">${/^data:image\//.test(ph || '') ? `<img src="${ph}" alt="Ouarda">` : 'OR'}</span><div><h1>Traiteur</h1><p class="lo-mot"><b>${LOA.ouarda() ? 'Bonjour Ouarda' : 'Les commandes d\'Ouarda'}</b>${n ? ` · ${n} bon${trS(n)} à envoyer cette semaine` : ''}</p></div>${TR.t && TR.t.env ? trNuBt() : ''}</div>`;
}
// Le choix de la semaine : jamais avant la semaine en cours
function trSemaines(){
  const w = LO.w, b = TR.b = Math.max(0, Math.min(w, Math.max(TR.b || 0, w - 2))), max = loW(lgAddD(lgT(), LO_MAX)), f = (v, s, l, off) => `<button type="button" class="lo-fl" data-ltw="${v}" aria-label="${l}"${off ? ' disabled' : ''}>${s}</button>`;
  return `<div class="lo-bd lt-bd">${w > 0 ? f(w - 1, '‹', 'Revenir d\'une semaine') : ''}<div class="lo-sem" role="group" aria-label="Choisir la semaine">${[b, b + 1, b + 2].map(i => { const D = trSem(i), J = D.flatMap(trBons), n = J.filter(x => x.st !== 'ok' || x.err).length, c = n ? 'cours' : J.length ? 'fait' : ''; return `<button type="button" class="${c}${i === w ? ' on' : ''}" data-ltw="${i}" aria-pressed="${i === w}"><b>${loSn(i)}</b>${LO_SEM[i] ? `<span>${LO_SEM[i]}</span>` : ''}<small>${loPer({debut: D[0], fin: D[D.length - 1]})}</small>${J.length ? `<small class="lt-sn">${n ? `${n} bon${trS(n)} à envoyer` : '✓ tout est envoyé'}</small>` : ''}</button>`; }).join('')}</div>${f(w + 1, '›', 'Semaine suivante', w >= max)}</div>`;
}
// Toujours la semaine en cours à l'ouverture, et seulement ses jours à venir
function trDebut(){ if (LO.w < 0 || LO.vieux) loAller(0); return ''; }
function trVue(){
  if (!TR.t) return TR.ko ? '<p class="lo-v">La liste n\'a pas pu être lue. Vérifiez la connexion. <button type="button" class="lt-go" data-ltre>Réessayer</button></p>' : '<p class="lo-v">Lecture en cours…</p>'; const T = lgT(), peut = LOA.peut(), env = TR.t.env;
  const ligne = (s, d) => { const x = trX(s.id), oui = x.rep === 'oui' && !(x.sans || []).includes(d), n = oui ? trNbJ(x, d) : 0, k = esc(s.id + '|' + d), L = trLieu(s.lieu).t;
    return `<tr class="${oui ? 'oui' : ''}"><td data-l="Déjeuner" class="c"><button type="button" class="lt-ck" role="checkbox" aria-checked="${oui}" data-lty="${k}" aria-label="Déjeuner, ${esc(s.client)}, ${esc(trCourt(d))}"${peut ? '' : ' disabled'}>${oui ? '✓' : ''}</button></td><td data-l="Session"><b>${esc(s.client)}</b><small>${esc(loTitre(s))}</small><small title="${esc(L)}">📍 ${esc(L.split(/ – |, /)[0])}</small>${x.rep === 'autre' ? '<small>✓ Déjà commandé autrement</small>' : ''}</td>${oui ? `<td data-l="Apprenants" class="n"><input inputmode="numeric" maxlength="3" value="${n || ''}" placeholder="?" data-ltq="${k}" data-ltk="n${k}" aria-label="Nombre d'apprenants, ${esc(s.client)}, ${esc(trCourt(d))}"${peut ? '' : ' disabled'}><small>+ 1 intervenant</small></td><td data-l="Box" class="n"><b>${n ? n + 1 : '–'}</b></td><td data-l="Traiteur">${trChamp(s, k, x, peut)}</td>` : '<td colspan="3" class="lt-sd">Pas de déjeuner</td>'}</tr>`; };
  const pied = x => { const k = x.jour + '|' + x.presta, e = esc(k), g = x.gen, P = trP(x.presta) || {}, E = TR.ed && TR.ed.k === k ? TR.ed : null, V = TR.v && TR.v.k === k, occ = TR.gx === k, vite = x.jour <= lgAddD(T, 1) ? 'tard' : 'cours';
    const [c, l] = x.err ? ['tard', 'e-mail non parti, à renvoyer'] : x.st === 'ok' ? ['fait', '✓ envoyé'] : x.st === 'annuler' ? ['tard', 'à annuler'] : x.st === 'vide' ? ['tard', 'bon à annuler'] : g && !x.pret ? ['tard', 'nombre changé'] : x.st === 'change' ? ['tard', 'correction à envoyer'] : !g ? [vite, 'bon à préparer'] : [vite, 'bon prêt, à envoyer'];
    const go = (a, t, p) => `<button type="button" class="lt-go${p ? ' p' : ''}" data-lt${a}="${e}"${occ ? ' disabled' : ''}>${t}</button>`, off = t => `<button type="button" class="lt-go p" disabled>${t}</button>`, V3 = '👁 Voir le bon', E3 = '✉️ Envoyer le bon', li = (a, t) => `<button type="button" class="lo-li" data-lt${a}="${e}">${t}</button>`;
    const det = g ? `<p class="lt-ln"><b>${g.num ? esc(g.num) : 'Bon enregistré'}</b> · ${g.parti ? `${g.parti} box envoyées, ${g.total} après correction` : x.st === 'nouveau' ? g.num ? 'e-mail à renvoyer, même numéro' : 'pas encore dans la Facturation' : `${g.total} box envoyées, à jour dans la Facturation`}<br>${g.corps ? trRes(g.corps).map(([t, n]) => `${n} ${esc(t)}`).join(' · ') : ''}${g.heure ? `${g.corps ? ' · ' : ''}livraison ${esc(g.heure)}` : ''}${g.ht ? ` · <b>${trDA(g.ht * (1 + g.tva / 100))} TTC</b>` : ''}</p>` : '';
    let h = ''; if (!env) h = det; else if (E) h = trFeuille(E, x);
    else if (TR.an === k && g && g.num && x.total) h = det + `<div class="lt-pn"><p class="lt-ln"><b>Annuler toute la commande de ce jour ?</b><br>Les déjeuners seront décochés, puis vous relirez l'e-mail d'annulation avant qu'il parte.</p><div class="lt-ac"><button type="button" class="lo-li" data-ltan="">Non, garder la commande</button><button type="button" class="lt-go" data-ltao="${e}">Oui, annuler la commande</button></div></div>`;
    else if (x.st === 'ok') h = det + `<div class="lt-ac">${li('an', 'Annuler la commande')}${li('rv', 'Renvoyer')}${go('u', '✎ Modifier', 1)}${go('vo', V3, 1)}</div>`;
    else if (x.st === 'vide') h = det + `<div class="lt-ac">${go('g', occ ? 'Annulation…' : `Annuler le bon ${esc(g.num)}`)}</div>`;
    else if (x.st === 'annuler') h = det + `<div class="lt-ac">${go('e', '✉️ Confirmer l\'annulation')}</div>`;
    else if (g && x.pret) h = det + `<div class="lt-ac">${x.st === 'change' ? li('an', 'Annuler la commande') : ''}${go('u', '✎ Modifier', 1)}${go('vo', V3, 1)}${go('e', E3)}</div>`;
    else h = det + `<div class="lt-ac">${go('u', g ? '✎ Mettre à jour le bon' : '📄 Préparer le bon de commande')}${off(V3)}${off(E3)}</div>`;
    return `<div class="lt-pi"><div class="lt-bo"><span class="lt-no">${esc(P.nom || 'Traiteur')}</span><b>${E && E.L ? trTot(E).n : (g || {}).total || x.total || 0} box</b><span class="lo-lg ${E ? 'cours' : c}">${E ? 'en préparation' : l}</span>${env && P.id ? `<button type="button" class="lo-li lt-co${P.email ? '' : ' le-ko'}" data-ltt="mod|${e}">${P.email ? 'Coordonnées' : '⚠ E-mail à compléter'}</button>` : ''}</div>${h}${V && !E ? trPan(TR.v) : ''}</div>`; };
  let h = ''; for (const d of trSem(LO.w)){ const L = trSess(d), J = trBons(d); if (!L.length && !J.length) continue;
    h += `<section class="lt-jo${d === T ? ' auj' : ''}" data-jour="${d}"><h2>${esc(trLong(d).replace(/ \d{4}$/, '').replace(/^./, c => c.toUpperCase()))}<small>${d === T ? 'Aujourd\'hui' : `${L.length} session${trS(L.length)}`}</small></h2>${L.length ? `<table class="lt-tj"><thead><tr><th>Déjeuner</th><th>Session</th><th>Apprenants</th><th>Box</th><th>Traiteur</th></tr></thead><tbody>${L.map(s => ligne(s, d)).join('')}</tbody></table>` : ''}${TR.nt && TR.nt.j === d ? trFicheVue(TR.nt) : ''}${J.map(pied).join('')}</section>`; }
  return trNuVue() + (h || '<p class="lo-v">Aucune formation à venir cette semaine-là.</p>') + trFactures();
}
// L'aperçu du bon, puis l'e-mail : tout s'ouvre sous la journée, dans le même écran
function trPan(V){
  if (V.er && !V.D) return `<div class="lt-pn"><p class="le-er" role="alert">${esc(V.er)}</p><div class="lt-ac"><button type="button" class="lo-li" data-ltq0>Fermer</button></div></div>`; if (!V.D) return '<div class="lt-pn"><p class="lo-no" role="status">Ouverture du bon…</p></div>';
  const D = V.D, e = esc(V.k), an = D.nature === 'annulation', bon = V.im ? `<button type="button" class="lt-pg" data-ltz aria-label="Agrandir le bon ${esc(D.num)}">${V.im.map(i => `<img src="${i}" alt="Bon de commande ${esc(D.num)}">`).join('')}</button>` : '', dj = D.env.find(x => x.st !== 'erreur'), off = V.envoi ? ' disabled' : '';
  const vx = D.env.filter(z => z.pdf && z.st !== 'erreur');
  if (V.mode === 'bon') return `<div class="lt-pn">${D.nature === 'nouveau' && !((trJ(V.k) || {}).gen || {}).num ? `<p class="lt-ln">Aperçu. Le numéro ${esc(D.num)} sera attribué à l'envoi.</p>` : ''}${bon}${vx.length ? `<div class="lt-vx"><b>Déjà envoyé</b>${vx.map(z => `<span>${VGN.html('tbon:' + z.id, z.num.replace(/\//g, '-') + '.pdf', 'application/pdf', () => LOA.trait('pdf', {id: z.id}).then(f => 'data:application/pdf;base64,' + f.data), 'p')}<small>${leQuand(z.le)}<br>${z.total} box</small></span>`).join('')}</div>` : ''}<div class="lt-ac"><button type="button" class="lo-li" data-ltq0>Fermer l'aperçu</button>${D.nature === 'renvoi' ? '' : `<button type="button" class="lt-go" data-lte="${e}">✉️ Envoyer le bon</button>`}</div></div>`;
  return `<div class="lt-pn"><div class="${an ? '' : 'lt-2'}"><div><dl class="le-d"><dt>À</dt><dd><b>${esc(D.presta.nom)}</b><br>${D.presta.email ? esc(D.presta.email) : `<button type="button" class="lo-li le-ko" data-ltt="mod|${e}">⚠ E-mail à compléter</button>`}</dd><dt>Copie</dt><dd>${(D.cc || []).map(x => `<span title="${esc(x.email)}">${esc(String(x.nom).split(' ')[0].replace(/^./, c => c.toUpperCase()))}</span>`).join(', ')}</dd></dl>
    ${D.modif ? `<p class="le-e cours">⚠ Ce bon a été modifié dans la Facturation par ${esc(D.modif)}. Cet envoi reprend les chiffres affichés ici : vérifiez-les.</p>` : ''}${dj && D.nature === 'renvoi' ? `<p class="le-e cours">⚠ Déjà envoyé le ${leQuand(dj.le)}. Voulez-vous renvoyer à nouveau ?</p>` : ''}
    <label class="le-l" for="lt-mo">Objet</label><input id="lt-mo" data-ltx1="obj" data-ltk="mo" maxlength="200" value="${esc(V.obj)}"${off}><label class="le-l" for="lt-mx">Message</label><textarea id="lt-mx" data-ltx1="txt" data-ltk="mx" rows="15" maxlength="6000"${off}>${esc(V.txt)}</textarea></div>${an ? '' : `<div><div class="le-l">📎 Bon joint : ${esc(D.num)}</div>${bon}</div>`}</div>
    ${!an && D.pj.length ? `<div class="lt-a">${D.pj.map(p => `<label class="le-k le-kv"><input type="checkbox" data-lt1="${p.id}"${V.sel.has(p.id) ? ' checked' : ''}${off}>${trVg(p)}<span>${esc(p.nom)}<small>joint par vous</small></span></label>`).join('')}</div>` : ''}
    ${D.ouvert ? '' : '<p class="le-e cours">Essai en cours : l\'envoi réel n\'est ouvert que pour la session choisie par la direction. Vous pouvez tout relire, rien ne partira.</p>'}<p class="le-er" role="alert">${esc(V.er)}</p>
    ${D.ouvert && D.presta.email ? `<label class="le-k lt-cf"><input type="checkbox" data-ltcf data-ltk="cf"${V.cf ? ' checked' : ''}${off}><span>Je confirme l'envoi à ${esc(D.presta.nom)}<small>de la part d'Ouarda, copie aux personnes ci-dessus</small></span></label>` : ''}
    <div class="lt-ac"><button type="button" class="lo-li" data-ltq0${off}>Annuler</button><button type="button" class="lt-go lt-gr" data-lts1 data-dsrv="1"${V.envoi || !D.presta.email || !D.ouvert || !V.cf ? ' disabled' : ''}>${V.envoi ? 'Envoi en cours…' : D.nature === 'renvoi' ? 'Renvoyer au traiteur' : an ? 'Envoyer l\'annulation' : 'Envoyer au traiteur'}</button></div></div>`;
}
const trVers = q => { const n = loRac().querySelector(q); if (n) n.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); };
async function trLireBon(V, vue){
  const D = vue || await LOA.trait('jour', {jour: V.j, presta: V.p}); V.D = D; V.o = {heure: D.heure || '', tva: D.tva, note: D.note || ''}; V.b64 = ''; V.im = null;
  if (D.doc && D.nature !== 'annulation'){ if (!D.corps && !D.pu) throw new Error('indiquez le tarif HT par box.'); const b = await LOA.bon(D.doc, D.signe); V.b64 = await trB64(b); V.cle = VGN.local('bon:' + leId(), new File([b], 'Bon_de_commande_' + D.num.replace(/\//g, '-') + '.pdf', {type: 'application/pdf'})); V.im = await APD.pages('data:application/pdf;base64,' + V.b64, 'application/pdf', 'bon.pdf', 3, 1400); }
}
async function trPanneau(k, mode, vue){
  if (TR.v && TR.v.envoi) return toast('Un envoi est en cours, patientez un instant.'); if (TR.v && TR.v.k === k && TR.v.D && !TR.v.er){ TR.v.mode = mode; TR.v.cf = false; trRendre(); return trVers('.lt-pn'); }
  trVider(); const [j, p] = k.split('|'), V = TR.v = {k, j, p, mode, D: null, er: '', ref: leId()}; trRendre(); trVers('.lt-pn');
  try { await trFlush(); await trLireBon(V, vue); const m = trEcrire(V.D, V.o); V.obj = m.objet; V.txt = m.texte; V.sel = new Set(V.D.pj.map(x => x.id)); } catch (e) { V.D = null; V.er = 'Ouverture impossible : ' + e.message; } if (TR.v === V){ trRendre(); trVers('.lt-pn'); }
}
// Annuler une commande partie : on décoche les déjeuners du jour, puis l'e-mail d'annulation se relit et se confirme
async function trAnnule(k){ const [j, p] = k.split('|'); TR.an = ''; TR.v = null; for (const s of trSess(j)){ const x = trX(s.id); if (x.rep === 'oui' && x.presta === p && !(x.sans || []).includes(j)) trChoix(s.id + '|' + j, 'non'); } try { await trFlush(); } catch (e) {} await trCharger(true); trRendre(); if ((trJ(k) || {}).st === 'annuler') trPanneau(k, 'mail'); }
// Le nuage : relit la base et vérifie que chaque bon envoyé est le même dans la Facturation. Un bon pas encore envoyé n'y entre jamais.
const TR_NUI = 'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1A4.500 4.500 0 0 1 17 18z', trNuBt = () => { const N = (TR.nu || {}).e ? TR.nu : {e: TR.hs ? 'err' : trEnAttente() ? 'cours' : ''}, d = {cours: '', err: 'M12 11v3M12 16h.01'}[N.e]; return `<button type="button" class="lt-nb ${N.e || ''}" data-ltnu aria-busy="${N.e === 'cours'}" title="Actualiser et vérifier la Facturation"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TR_NUI}${d == null ? 'M9.500 13.500l2 2 3.500-4' : d}"/></svg><span>${N.e === 'cours' ? (TR.nu || {}).e ? 'Mise à jour…' : 'Enregistrement…' : TR.hs ? 'Hors connexion, nouvel essai…' : TR.ok && Date.now() - TR.ok < 9e5 ? 'Enregistré' : 'Actualiser'}</span></button>`; };
function trNuVue(){ const N = TR.nu; if (!N || !N.vu || N.e === 'cours') return ''; const R = N.r || {}, M = (R.bons || []).filter(b => b.st === 'modif'), F = (R.bons || []).filter(b => b.st === 'retire'), n = (R.bons || []).length, pr = R.prep || 0, l = (c, t) => `<li class="${c}">${t}</li>`;
  return `<div class="lt-np" role="status"><ul>${N.e === 'err' ? l('al', 'La base ne répond pas. Vérifiez la connexion, puis cliquez de nouveau sur le nuage.') : l('ok', `<b>À jour à ${new Date(N.le).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}</b>`) + l('ok', n ? `Facturation : ${n} bon${trS(n)} envoyé${trS(n)} et retrouvé${trS(n)}, même numéro.` : 'Facturation : aucun bon envoyé pour les jours à venir.') + M.map(b => l('al', `${esc(b.num)} a été modifié dans la Facturation par ${esc(b.par)}. Un nouvel envoi d'ici reprendrait votre version.`)).join('') + F.map(b => l('al', `${esc(b.num)} a été retiré de la Facturation par la direction.`)).join('') + (pr ? l('at', `${pr} bon${trS(pr)} préparé${trS(pr)}, pas encore envoyé${trS(pr)} : la Facturation le${trS(pr)} recevra à l'envoi.`) : '')}</ul><button type="button" class="lo-li" data-ltnu="x">Fermer</button></div>`; }
async function trNuage(){ if ((TR.nu || {}).e === 'cours') return; TR.nu = {e: 'cours'}; trRendre(); try { trVider(); await trFlush(); const r = await LOA.trait('nuage', {}); await trCharger(true); TR.nu = {e: '', vu: 1, le: Date.now(), r}; } catch (e) { TR.nu = {e: 'err', vu: 1}; } trRendre(); }
// Plus aucun déjeuner alors qu'un e-mail avait échoué : la pièce est annulée, rien n'était parti
async function trAnnuler(k){ if (TR.gx) return; const [j, p] = k.split('|'); trVider(); TR.v = null; TR.gx = k; trRendre(); try { await trFlush(); const r = await LOA.trait('generer', {jour: j, presta: p, total: 0}); toast(`Bon ${r.num} annulé dans la Facturation.`); } catch (e) { toast('Bon non annulé : ' + e.message); } TR.gx = ''; await trCharger(true); trRendre(); }
async function trEnvoyer(){
  const V = TR.v; if (!V || !V.D || V.envoi || !V.cf) return; V.envoi = true; V.er = ''; trRendre();
  try { for (let e = 0; ; e++) try { const D = V.D; await LOA.trait('envoyer', {ref: V.ref, jour: V.j, presta: V.p, sig: D.sig, vus: D.vus, num: D.num, objet: V.obj.trim(), texte: V.txt.trim(), ...V.o, pdf: V.b64, pj: [...V.sel]}); break; }
      catch (y) { if (!/NUMERO BC/.test(y.message) || e > 2) throw y; const a = V.D; await trLireBon(V); if (V.D.sig !== a.sig || V.D.nature !== a.nature) throw new Error('le nombre d\'apprenants vient de changer. Fermez, puis recommencez.'); V.obj = V.obj.split(a.num).join(V.D.num); V.txt = V.txt.split(a.num).join(V.D.num); } // numéro pris entre-temps dans la Facturation
    const F = V.D; let st = ''; for (let i = 0; i < 8 && !/envoye|erreur/.test(st); i++){ await new Promise(w => setTimeout(w, 1500)); const D = await LOA.trait('jour', {jour: V.j, presta: V.p}).catch(() => null); st = D && D.env[0] ? D.env[0].st : st; }
    TR.v = null; toast(st === 'erreur' ? 'L\'e-mail n\'est pas parti. Cliquez à nouveau sur « Envoyer le bon ».' : `✓ ${F.nature === 'annulation' ? 'Annulation envoyée' : `Bon de ${F.total} box envoyé`} à ${F.presta.nom}.`); await trCharger(true); trRendre(); for (const s of new Set([...F.lignes, ...((F.avant || {}).lignes || [])].map(l => l.sess))) await trAjuster(s).catch(() => {}); }
  catch (e) { V.envoi = false; V.er = 'Envoi non confirmé : ' + e.message + ' Réessayer ne crée pas de doublon.'; trRendre(); }
}
// Venir ici depuis la Logistique ou un lien : la bonne semaine, la bonne journée
function trAller(j, p){ trVider(); LO.bons = true; LO.m = ''; loAller(Math.max(0, loW(j))); LOA.rub(true); setTimeout(() => { const n = loRac().querySelector(`[data-jour="${j}"]`); if (n) n.scrollIntoView({block: 'start'}); }, 80); }
// « Factures du traiteur » : on choisit le traiteur, la période, on joint la pièce (visible en vignette) ; tout reste en historique des dépenses
function trFactures(){
  if (!TR.t.env) return ''; const L = TR.t.facts || [], F = TR.f, P = TR.t.prestas || [], per = f => f.au && f.au !== f.jour ? 'du ' + loPer({debut: f.jour, fin: f.au}) : trCourt(f.jour), an = lgT().slice(0, 4), A = L.filter(f => (f.le || f.jour).slice(0, 4) === an && f.ttc != null), n = TR.fa || 6;
  const une = f => `<div class="lt-pi lt-fa">${f.nom ? VGN.html('fact:' + f.id, f.nom, f.type, () => trLireF(f.id), 'p') : ''}<span><b>${esc((trP(f.presta) || {}).nom || 'Traiteur')}</b><small>${esc(per(f))}${f.num ? ' · n° ' + esc(f.num) : ''}${f.nom ? '' : ' · sans pièce jointe'}</small></span><b class="lt-fm">${f.ttc != null ? trDA(f.ttc) : ''}</b><button type="button" class="lo-li${TR.fs === f.id ? ' le-ko' : ''}" data-ltfr="${f.id}">${TR.fs === f.id ? 'Oui, supprimer' : 'Supprimer'}</button></div>`;
  return `<section class="lt-jo lt-fc"><div class="lt-ft"><h2>🧾 Factures du traiteur</h2>${A.length ? `<small>${an} : ${trDA(A.reduce((t, f) => t + +f.ttc, 0))} TTC</small>` : ''}${F ? '' : '<button type="button" class="lt-go p" data-ltfo="1">+ Ajouter une facture</button>'}</div>
    ${F ? `<div class="lt-pi"><div class="lt-ff"><label>Traiteur<select data-ltc="p" data-ltk="fp">${P.map(p => `<option value="${esc(p.id)}"${p.id === F.p ? ' selected' : ''}>${esc(p.nom)}</option>`).join('')}</select></label><label>Du<input type="date" data-ltc="j" data-ltk="fj" value="${esc(F.j)}"></label><label>Au<input type="date" data-ltc="au" data-ltk="fa" value="${esc(F.au)}"></label><label>Montant TTC, en DA<input data-ltc="ttc" data-ltk="ft" inputmode="decimal" maxlength="14" value="${esc(F.ttc)}"></label><label>N° de la facture<input id="lt-fn" data-ltc="num" data-ltk="fn" maxlength="60" value="${esc(F.num)}" placeholder="Facultatif"></label><div class="lt-fj">${F.f && F.cle ? VGN.html(F.cle, F.f.name, F.f.type, null, 'p') : ''}<label class="lo-li lt-f">📎 ${F.f ? 'Changer la pièce jointe' : 'Joindre la facture'}<input type="file" id="lt-ff" accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.doc,.docx"></label></div></div><p class="le-er" role="alert">${esc(F.er)}</p><div class="lt-ac"><button type="button" class="lo-li" data-ltfx${F.occ ? ' disabled' : ''}>Annuler</button><button type="button" class="lt-go" data-ltfg${F.occ ? ' disabled' : ''}>${F.occ ? 'Enregistrement…' : 'Enregistrer la facture'}</button></div></div>` : ''}
    ${L.slice(0, n).map(une).join('')}${TR.fc ? `<div class="lt-pi"><button type="button" class="lo-li" data-ltfz="${TR.fc}">↩ Rétablir la facture supprimée</button></div>` : ''}${L.length > n ? '<div class="lt-pi"><button type="button" class="lo-li" data-ltfa="+">Voir les factures plus anciennes</button></div>' : ''}</section>`;
}
const trLireF = async id => { let s = '', k = 0, f; do { f = await LOA.trait('facture_lire', {id, n: k}); s += f.data || ''; } while (++k < (f.nb || 1)); return 'data:' + f.type + ';base64,' + s; };
async function trFacture(){
  const F = TR.f; if (!F || F.occ) return; const m = String(F.ttc).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'), f = F.f; F.er = m && !/^\d{1,9}(\.\d{1,2})?$/.test(m) ? 'Le montant n\'est pas lisible.' : f && f.size > 9e6 ? '9 Mo au maximum.' : f && !f.size ? 'Ce fichier est vide.' : ''; if (F.er) return trRendre();
  if (!f && !m) F.er = 'Joignez la facture ou indiquez son montant.'; else if (!F.j || (F.au && F.au < F.j)) F.er = 'Vérifiez les dates.'; if (F.er) return trRendre();
  F.occ = true; trRendre(); const id = leId(), b = {sess: ((R => [...R.av, ...R.ap, ...R.fini])(loRangs())[0] || {s: {}}).s.id}, ty = f ? f.type || trType(f.name) : '';
  try { const n = f ? await trMorceaux(b.sess, id, f) : 0, r = await LOA.trait('facture', {id, jour: F.j, au: F.au || F.j, presta: F.p, num: F.num.trim(), ttc: m, le: F.le, nb: n, nom: f ? f.name : '', type: ty}); if (f) VGN.local('fact:' + id, f.type ? f : new File([f], f.name, {type: ty}), f.name); TR.f = null; TR.fc = ''; toast(r && r.aussi ? 'Facture enregistrée. Ce numéro est déjà noté pour le ' + r.aussi + ' : ne comptez son montant qu\'une fois.' : 'Facture enregistrée.'); await trCharger(true); }
  catch (e) { F.er = 'Pas enregistré : ' + e.message; F.occ = false; } LOA.fini();
}
// ----- Le bon : la vraie feuille du volet Facturation. Son contenu vient de la base (doc) ; la page ne fait que la dessiner -----
const trLieu = l => { const u = (/https?:\/\/\S+/.exec(l || '') || [''])[0]; return {u, t: String(l || '').replace(/https?:\/\/\S+/g, '').replace(/[^\n\x20-\x7e\xa0-\xffŒœ’–—]/g, '').replace(/^\s*lieu\s*:\s*/i, '').replace(/\blocalisation\s*:\s*/i, ' ').replace(/\s{2,}/g, ' ').replace(/[\s–—:-]+$/, '').trim() || 'Lieu à préciser'}; };
const trGroupes = L => { const G = new Map(); for (const l of L) (G.get(l.lieu) || G.set(l.lieu, []).get(l.lieu)).push(l); return [...G].map(([k, x]) => ({...trLieu(k), l: x, box: x.reduce((n, y) => n + y.box, 0)})); };
const trDA = n => Number(n).toLocaleString('fr-FR', {minimumFractionDigits: 2, maximumFractionDigits: 2}).replace(/\s/g, ' ') + ' DA';
const trB64 = b => new Promise((ok, ko) => { const q = new FileReader(); q.onload = () => ok(String(q.result).split(',')[1]); q.onerror = () => ko(new Error('bon illisible')); q.readAsDataURL(b); });
// ----- L'e-mail au traiteur -----
const trDetail = C => { const R = []; for (const l of C || []){ const t = trTete(l.d); if (l.t === 's') R.push({s: t}); else { let q = null; for (let i = R.length - 1; i >= 0 && !R[i].s; i--) if (R[i].t === t) q = R[i]; if (q) q.n += +l.j; else R.push({t, n: +l.j}); } } return R.map(l => l.s ? `${l.s} :\n` : `• ${l.n} × ${l.t}\n`).join(''); };
function trEcrire(D, o, bon){
  const an = D.nature === 'annulation', G = trGroupes(D.lignes), j = trLong(D.jour), P = [D.presta.salut ? `Bonjour ${D.presta.salut},` : 'Bonjour,'];
  if (an) P.push(`Merci d'annuler notre commande de ${D.avant.total} box du ${j} (bon ${D.num}). Ne préparez aucune box pour ce jour.`);
  else { P.push(D.nature === 'rectificatif' ? `Notre commande du ${j} a changé. Prière d'ignorer le bon de commande précédent (${D.avant.total} box) et de prendre en compte celui-ci : ce bon annule et remplace le précédent, il ne s'ajoute pas.` : D.nature === 'renvoi' ? `Voici à nouveau notre bon pour le ${j}. C'est la même commande : elle ne s'ajoute pas à la précédente.` : `Nous vous passons commande pour le ${j}.`);
    P.push(`Commande : ${D.total} box au total\n` + trDetail(D.corps) + (G.length > 1 ? G.map(g => `Livraison : ${g.t}${D.total === D.prevu ? `, ${g.box} box` : ''}${g.u ? '\n' + g.u : ''}`).join('\n') : `Livraison : ${G[0].t}${G[0].u ? '\n' + G[0].u : ''}`) + (o.heure ? `\nHeure de livraison : ${o.heure}` : '') + (o.note ? `\nÀ noter : ${o.note}` : ''));
    P.push(D.nature === 'rectificatif' ? `Vous trouverez ci-joint le nouveau bon de commande${bon ? ' ' + D.num : ''}. Merci de nous confirmer sa bonne réception, ainsi que la bonne prise en charge de notre commande.` : bon ? `Vous trouverez ci-joint le bon de commande ${D.num}. Merci de nous confirmer sa bonne réception.` : 'Vous trouverez ci-joint le bon de commande. Merci de nous confirmer sa bonne réception.'); }
  if (an) P.push('Merci de nous confirmer que l\'annulation est bien prise en compte.'); P.push('Bien cordialement,\nOuarda\nEVIDENCIA Business Academy');
  return {objet: `${an ? 'Annulation de commande' : D.nature === 'rectificatif' ? 'Rectificatif, annule et remplace' : 'Commande'} · ${an ? '' : D.total + ' box · '}${j} · ${D.num}`, texte: P.join('\n\n')};
}
/* ===== Rubrique « Hébergement » (30/12/2026) : le bon de commande de l'hôtel, pour chaque intervenant en déplacement =====
   Même circuit que le traiteur : on prépare, on confirme, on enregistre, on voit le bon, on l'envoie. La base écrit les lignes, choisit le destinataire et les copies, et ne prend le numéro BC/20/ qu'à l'envoi confirmé.
   La case « Hébergement » de la Logistique suit toute seule : bon envoyé = en cours, réponse de l'hôtel = réservé, réservation annulée = à faire. */
const HT = {t: null, vu: 0, no: 0, ko: false, sg: '', ed: null, v: null, nt: null, cf: null, sup: '', occ: '', b: 0};
const htCle = n => [...new Set(String(n || '').replace(/^\s*(mme|madame|mlle|m\.|mr\.?|monsieur|dr\.?)\s+/i, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(w => w.length > 1))].sort().join(' ');
const htNoms = s => String(s.formateur || '').split(/\s*[\/&+]\s*|\s+et\s+/).map(x => x.trim()).filter(Boolean), htCiv = n => /^\s*(mme|madame|mlle|m\.|mr\.?|monsieur|dr\.?)\s/i.test(n) ? n : (c => c ? c + ' ' + n : n)(((HT.t || {}).civ || {})[htCle(n)]);
const htH = id => ((HT.t || {}).hotels || []).find(h => h.id === id), htB = id => ((HT.t || {}).bons || []).find(b => b.id === id), htVifs = () => ((HT.t || {}).bons || []).filter(b => !b.retire), htN = (a, z) => Math.round((pd(z) - pd(a)) / 864e5), htNu = n => n + ' nuitée' + trS(n);
// Les bons d'une session : le sien, ou un séjour du même intervenant qui couvre déjà ses dates
const htDe = s => htVifs().filter(b => b.sess === s.id || (b.st !== 'annule' && b.arr <= s.debut && b.dep >= (s.fin || s.debut) && htNoms(s).some(n => htCle(n) === htCle(b.interv))));
const htPeut = () => !!LOA.hotel && !(HT.t && !HT.t.env);
function htCharger(force){ if (!LOA.hotel || (!force && Date.now() - HT.vu < 60000)) return Promise.resolve(); HT.vu = Date.now(); const v = ++HT.no; return LOA.hotel('tout', {}).then(t => { if (v !== HT.no || !t) return; const a = JSON.stringify(t); HT.ko = false; if (a !== HT.sg){ HT.sg = a; HT.t = t; trRendre(); } }).catch(() => { if (HT.t){ HT.vu = Date.now() - 50000; return; } if (!HT.ko){ HT.ko = true; trRendre(); } }); }
setInterval(() => { const a = loRac() && loRac().activeElement; if (!LO.ht || document.hidden || !HT.t || HT.ed || HT.v || HT.nt || HT.cf || HT.occ || !loRac().querySelector('.ht-z') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return; htCharger(true); }, 15000);
const htVille = s => (lgCtx(s) || {}).ville || '', htPres = (h, s) => { const v = trNorm(h.ville); return !!v && !!s && (' ' + trNorm((s.lieu || '') + ' ' + htVille(s)) + ' ').includes(' ' + v + ' '); };
// Le tarif proposé est toujours l'un des nôtres : celui du dernier bon, sinon celui relevé sur les anciens bons
const htTarif = id => { const h = htH(id) || {}, d = h.derniers, t = d || h.tarifs || {}; return t.pu ? {pu: t.pu, pud: +t.pud || 0, din: d ? !!t.din : t.din, tva: t.tva == null ? 9 : +t.tva, le: t.le} : null; };
function htTarifer(E){ const t = htTarif(E.hotel); E.pu = t ? String(t.pu) : ''; E.pud = t && t.pud ? String(t.pud) : ''; if (t) E.tva = t.tva; if (t && t.pud) E.din = 'plus'; else if (t && t.din) E.din = 'compris'; else if (E.din === 'compris') E.din = 'sans'; }
function htNouveau(sid){
  const s = sid && loS(sid), E = {id: leId(), n: 0, sess: sid || '', interv: '', hotel: '', arr: '', dep: '', ch: 'single', pdj: true, din: 'sans', ndin: '', pu: '', pud: '', tva: 9, note: '', plus: [], er: '', neuf: true};
  if (s){ const pris = htDe(s).filter(b => b.st !== 'annule').map(b => htCle(b.interv)), N = htNoms(s), nom = N.find(n => !pris.includes(htCle(n))) || (pris.length ? '' : N[0]) || ''; E.interv = nom ? htCiv(nom) : ''; let fin = s.fin || s.debut; // la veille au soir, jusqu'au dernier jour ; les sessions qui s'enchaînent au même endroit font un seul séjour
    for (const x of loSess().filter(x => x.id !== s.id && x.debut > s.debut && !['Annulée', 'Reportée'].includes(x.statut)).sort((a, b) => a.debut.localeCompare(b.debut))) if (nom && x.debut <= lgAddD(fin, 1) && htVille(x) === htVille(s) && htNoms(x).some(n => htCle(n) === htCle(nom))) fin = [fin, x.fin || x.debut].sort()[1];
    E.arr = lgAddD(s.debut, -1); if (E.arr < lgT()) E.arr = lgT(); E.dep = fin > E.arr ? fin : lgAddD(E.arr, 1);
    const P = HT.t.hotels.filter(h => htPres(h, s)), der = htVifs().filter(b => P.some(h => h.id === b.hotel)).pop(); E.hotel = (der ? der.hotel : (P.find(h => h.email && htTarif(h.id)) || P.find(h => h.email) || P[0] || {}).id) || ''; }
  else { E.arr = lgAddD(lgT(), 1); E.dep = lgAddD(lgT(), 2); }
  htTarifer(E); return E;
}
const htDepuis = b => ({id: b.id, rev: b.rev, sess: b.sess || '', interv: b.interv, hotel: b.hotel, arr: b.arr, dep: b.dep, ch: b.d.ch, pdj: b.d.pdj, din: !b.d.din ? 'sans' : +b.d.pud ? 'plus' : 'compris', ndin: b.d.din && +b.d.ndin !== htN(b.arr, b.dep) ? String(b.d.ndin) : '', pu: String(b.d.pu), pud: +b.d.pud ? String(b.d.pud) : '', tva: b.d.tva, note: b.d.note || '', plus: (b.d.plus || []).map(x => ({d: x.d, g: String(x.g), pu: String(x.pu)})), er: '', parti: b.st !== 'pret'});
const htOccupe = () => { if ((HT.v && HT.v.envoi) || HT.occ){ toast('Patientez un instant, l\'action est en cours.'); return true; } if (HT.ed && HT.ed.touche){ toast('Une réservation est en cours de saisie. Enregistrez-la ou annulez-la d\'abord.'); trVers('.ht-f'); return true; } return false; };
const htQd = E => +E.ndin || Math.max(1, htN(E.arr, E.dep)), htHt = E => { const n = Math.max(0, htN(E.arr, E.dep) || 0); return n * trPu(E.pu) + (E.din === 'plus' ? htQd(E) * trPu(E.pud) : 0) + E.plus.reduce((t, x) => t + (+x.g || 0) * trPu(x.pu), 0); };
const htTotal = E => { const ht = htHt(E), n = htN(E.arr, E.dep); return `<p><b>${n > 0 ? htNu(n) : 'Dates à vérifier'}</b><small>${E.din === 'sans' ? 'sans dîner' : `${htQd(E)} dîner${trS(htQd(E))}${E.din === 'compris' ? ' compris' + trS(htQd(E)) + ' dans le tarif' : ''}`}</small></p><dl><dt>Total HT</dt><dd>${trDA(ht)}</dd>${+E.tva ? `<dt>TVA ${E.tva} %</dt><dd>${trDA(ht * E.tva / 100)}</dd>` : ''}<dt>Total TTC</dt><dd><b>${trDA(ht * (1 + E.tva / 100))}</b></dd></dl>`; };
function htFaute(E){ const n = htN(E.arr, E.dep);
  if (htCle(E.interv).length < 3) return ['interv', 'Écrivez le nom de l\'intervenant.']; if (!E.hotel) return ['hotel', 'Choisissez l\'hôtel.']; if (!E.arr || !E.dep || !(n > 0)) return ['dep', 'Le départ doit être après l\'arrivée.']; if (E.dep <= lgT() || (E.neuf && E.arr < lgT())) return ['arr', 'Ces dates sont passées.'];
  if (!(trPu(E.pu) > 0)) return ['pu', 'Indiquez le tarif HT de la nuitée : il figure sur le bon.']; if (E.din === 'plus' && !(trPu(E.pud) > 0)) return ['pud', 'Indiquez le tarif HT du dîner, ou choisissez « Compris ».']; if (E.din !== 'sans' && htQd(E) > n + 1) return ['ndin', 'Vérifiez le nombre de dîners.'];
  for (const [i, x] of E.plus.entries()) if (!x.d.trim() || !(+x.g > 0) || !(trPu(x.pu) > 0)) return ['pd' + i, 'Complétez la ligne ajoutée : désignation, nombre et tarif HT.']; return null; }
function htForme(E){
  const s = E.sess && loS(E.sess), f = E.ok || E.occ, off = f ? ' disabled' : '', h = htH(E.hotel), t = E.hotel && htTarif(E.hotel), H = HT.t.hotels, P = H.filter(x => htPres(x, s)), R = H.filter(x => !P.includes(x)), n = htN(E.arr, E.dep);
  const op = x => `<option value="${esc(x.id)}"${x.id === E.hotel ? ' selected' : ''}>${esc(x.nom)}${x.ville && !P.includes(x) ? ' · ' + esc(x.ville) : ''}</option>`, i = (k, l, a = '', c = '') => `<label class="${c}">${l}<input data-hti="${k}" data-ltk="h${k}" value="${esc(E[k])}" ${a}${off}></label>`;
  const seg = (k, l, L) => `<div class="ht-g"><span>${l}</span><div role="group" aria-label="${l}">${L.map(([v, x]) => `<button type="button" class="${String(E[k]) === v ? 'on' : ''}" data-heb="seg|${k}|${v}" aria-pressed="${String(E[k]) === v}"${off}>${x}</button>`).join('')}</div></div>`, b = (k, x, on, c = '') => `<button type="button" class="lt-go ${c}" data-heb="${k}"${on && !E.occ ? '' : ' disabled'}>${x}</button>`;
  return `<div class="lt-pi ht-f${E.ok ? ' fige' : ''}"><div class="lt-bo"><span class="lt-no">${E.neuf ? 'Nouvelle réservation' : 'Modifier la réservation'}</span></div>
    <div class="ht-r">${i('interv', 'Intervenant', 'maxlength="90" placeholder="Mme ou M., prénom, nom" autocomplete="off"')}<label>Hôtel<select data-hti="hotel" data-ltk="hhotel"${off}><option value="">À choisir</option>${P.length ? `<optgroup label="Sur place${htVille(s) ? ', ' + esc(htVille(s)) : ''}">${P.map(op).join('')}</optgroup>` : ''}<optgroup label="${P.length ? 'Autres hôtels' : 'Nos hôtels'}">${R.map(op).join('')}</optgroup><option value="+">+ Ajouter un hôtel…</option></select></label></div>
    ${h ? `<p class="ht-n">${h.email ? '✉️ ' + esc(h.email) : '<b class="le-ko">⚠ E-mail à compléter</b>'}${h.tel ? ' · ☎ ' + esc(h.tel) : ''} ${f ? '' : '<button type="button" class="lo-li" data-heb="coord">Coordonnées</button>'}</p>` : ''}
    <div class="ht-r t">${i('arr', 'Arrivée', `type="date" min="${lgT()}"`)}<div class="ht-g"><span>Nuitées</span><div class="lt-n"><button type="button" data-heb="nuit|-1" aria-label="Une nuitée de moins"${n > 1 && !f ? '' : ' disabled'}>−</button><input data-hti="nuits" data-ltk="hnuits" inputmode="numeric" maxlength="2" value="${n > 0 ? n : ''}" aria-label="Nombre de nuitées"${off}><button type="button" data-heb="nuit|1" aria-label="Une nuitée de plus"${f ? ' disabled' : ''}>+</button></div></div>${i('dep', 'Départ', `type="date" min="${lgAddD(E.arr || lgT(), 1)}"`)}</div>
    <div class="ht-r t">${seg('ch', 'Chambre', [['single', 'Single'], ['double', 'Double']])}${seg('pdj', 'Petit-déjeuner', [['true', 'Avec'], ['false', 'Sans']])}${seg('din', 'Dîner', [['sans', 'Sans'], ['plus', 'Avec'], ['compris', 'Compris']])}</div>
    <div class="ht-r t">${i('pu', 'Nuitée, tarif HT en DA', 'inputmode="decimal" maxlength="10" placeholder="?"')}${E.din === 'plus' ? i('pud', 'Dîner, tarif HT en DA', 'inputmode="decimal" maxlength="10" placeholder="?"') : ''}${E.din !== 'sans' ? i('ndin', 'Nombre de dîners', `inputmode="numeric" maxlength="2" placeholder="${Math.max(1, n || 1)}"`) : ''}<label>TVA<select data-hti="tva" data-ltk="htva"${off}>${[[9, '9 %'], [19, '19 %'], [0, 'Non assujetti']].map(([v, l]) => `<option value="${v}"${v === +E.tva ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
    ${E.hotel ? `<p class="ht-n">${t ? `Dernier tarif connu${t.le ? ', ' + esc(lgDc(String(t.le))) + ' ' + String(t.le).slice(0, 4) : ''} : ${trDA(t.pu)} HT la nuitée${t.pud ? `, ${trDA(t.pud)} HT le dîner` : t.din ? ', dîner compris' : ''}. À vérifier avec l'hôtel.` : '⚠ Aucun tarif connu pour cet hôtel : demandez-le, puis écrivez-le ici.'}</p>` : ''}
    ${E.plus.map((x, k) => `<div class="ht-p"><label>Désignation<input data-hti="plus|${k}|d" data-ltk="hpd${k}" maxlength="300" value="${esc(x.d)}" placeholder="Exemple : déjeuner"${off}></label><label>Nombre<input data-hti="plus|${k}|g" data-ltk="hpg${k}" inputmode="numeric" maxlength="3" value="${esc(x.g)}"${off}></label><label>Tarif HT<input data-hti="plus|${k}|pu" data-ltk="hpp${k}" inputmode="decimal" maxlength="10" value="${esc(x.pu)}"${off}></label>${f ? '' : `<button type="button" class="lo-li" data-heb="ote|${k}">Retirer</button>`}</div>`).join('')}
    ${f || E.plus.length > 5 ? '' : '<button type="button" class="lo-li" data-heb="ligne">+ Ajouter une ligne (déjeuner, taxe de séjour…)</button>'}
    <div class="lt-fb"><label class="ht-o">À noter pour l'hôtel<input data-hti="note" data-ltk="hnote" maxlength="500" value="${esc(E.note)}" placeholder="Facultatif : arrivée tardive, allergie…"${off}></label><div class="lt-et" role="status">${htTotal(E)}</div></div>
    <p class="le-er" role="alert">${esc(E.er)}</p>
    <div class="lt-ac">${E.ok ? '<button type="button" class="lo-li" data-heb="mod">Modifier</button>' : `<button type="button" class="lo-li${E.ab ? ' le-ko' : ''}" data-heb="ann"${E.occ ? ' disabled' : ''}>${E.ab ? 'Oui, abandonner ma saisie' : 'Annuler'}</button>`}${b('ok', E.ok ? '✓ Confirmé' : 'Confirmer', !E.ok, E.ok ? 'p' : '')}${b('save', E.occ ? 'Enregistrement…' : 'Enregistrer', E.ok, E.ok ? '' : 'p')}</div></div>`;
}
function htFicheVue(){ const N = HT.nt, c = (k, l, x = '') => `<label>${l}<input data-hti="nt|${k}" data-ltk="hn${k}" maxlength="140" value="${esc(N[k] || '')}" ${x}></label>`;
  return `<div class="lt-pi lt-nt ht-c"><div class="lt-bo"><span class="lt-no">${N.id ? 'Coordonnées de ' + esc((htH(N.id) || {}).nom || '') : 'Nouvel hôtel'}</span></div><div class="lt-ff">${c('nom', 'Nom de l\'hôtel')}${c('email', 'E-mail des réservations', 'type="email" placeholder="Pour lui envoyer le bon"')}${c('ville', 'Ville')}${c('tel', 'Téléphone', 'inputmode="tel"')}${c('contact', 'Contact', 'placeholder="M. ou Mme, prénom, nom"')}${c('adresse', 'Adresse', 'placeholder="Figure sur le bon"')}</div><p class="le-er" role="alert">${esc(N.er || '')}</p><div class="lt-ac"><button type="button" class="lo-li" data-heb="ntx"${N.occ ? ' disabled' : ''}>Annuler</button><button type="button" class="lt-go" data-heb="ntok"${N.occ ? ' disabled' : ''}>${N.occ ? 'Enregistrement…' : N.id ? 'Enregistrer' : 'Ajouter cet hôtel'}</button></div></div>`; }
const htFiche = id => { const h = htH(id) || {}; HT.nt = {id: id || '', nom: h.nom || '', email: h.email || '', ville: h.ville || '', tel: h.tel || '', contact: h.contact || '', adresse: h.adresse || '', er: ''}; };
async function htFicheOk(){ const N = HT.nt; if (!N || N.occ) return; if (!N.nom.trim()){ N.er = 'Écrivez le nom de l\'hôtel.'; return trRendre(); } N.occ = true; N.er = ''; trRendre();
  try { const {er, occ, ...o} = N, r = await LOA.hotel('hotel', o); await htCharger(true); HT.nt = null; if (HT.ed && !HT.ed.ok && HT.ed.hotel !== r.id){ HT.ed.hotel = r.id; HT.ed.touche = true; htTarifer(HT.ed); } if (HT.v && !HT.v.envoi) HT.v = null; toast(N.id ? 'Coordonnées enregistrées.' : N.nom.trim() + ' est ajouté à vos hôtels.'); } catch (e) { N.er = e.message; N.occ = false; } trRendre(); }
// ----- Une réservation, repliée -----
function htBon(b, s){
  if (HT.ed && HT.ed.id === b.id) return (HT.nt ? htFicheVue() : '') + htForme(HT.ed); const h = htH(b.hotel) || {}, n = htN(b.arr, b.dep), T = lgT(), e = b.id, vite = b.arr <= lgAddD(T, 2) ? 'tard' : 'cours', ici = !s || b.sess === s.id, V = HT.v && HT.v.id === b.id && ici ? HT.v : null, occ = HT.occ === b.id;
  const [c, l] = b.st === 'annule' ? ['todo', 'annulée'] : b.err ? ['tard', 'e-mail non parti, à renvoyer'] : b.st === 'pret' ? [vite, 'bon prêt, à envoyer'] : b.st === 'change' ? ['tard', 'correction à envoyer'] : b.conf ? ['fait', '✓ confirmé par l\'hôtel'] : ['cours', 'envoyé, réponse attendue'];
  const go = (a, t, p) => `<button type="button" class="lt-go${p ? ' p' : ''}" data-heb="${a}|${e}"${occ ? ' disabled' : ''}>${t}</button>`, li = (a, t, k) => `<button type="button" class="lo-li${k ? ' le-ko' : ''}" data-heb="${a}|${e}"${occ ? ' disabled' : ''}>${t}</button>`;
  const det = `<p class="lt-ln"><b>${esc(b.interv)}</b> · ${htNu(n)}, ${lePer(b.arr, b.dep)}<br>Chambre ${b.d.ch}, ${b.d.pdj ? 'petit-déjeuner compris' : 'sans petit-déjeuner'}, ${b.d.din ? 'avec dîner' : 'sans dîner'} · <b>${trDA(b.ht * (1 + b.d.tva / 100))} TTC</b>${b.num ? `<br>${esc(b.num)}` : ''}${b.ref ? ` · réf. ${esc(b.ref)}` : ''}</p>`; let act = '';
  if (!ici) act = '<p class="ht-n">Ce séjour couvre aussi cette formation.</p>';
  else if (HT.sup === b.id) act = `<div class="lt-pn"><p class="lt-ln"><b>Supprimer cette réservation ?</b><br>${b.st === 'annule' ? 'Elle est déjà annulée auprès de l\'hôtel.' : 'Rien n\'a été envoyé à l\'hôtel.'} Elle ira à la corbeille : vous pourrez la rétablir.</p><div class="lt-ac"><button type="button" class="lo-li" data-heb="supx">Annuler</button>${go('supok', occ ? 'Suppression…' : 'Oui, supprimer')}</div></div>`;
  else if (HT.cf && HT.cf.id === b.id) act = `<div class="lt-pn"><p class="lt-ln"><b>${esc(h.nom)} a bien confirmé la réservation ?</b><br>La case « Hébergement » passera à « Réservé ».</p><label class="ht-o">Référence de l'hôtel<input data-hti="cf" data-ltk="hcf" maxlength="60" value="${esc(HT.cf.ref)}" placeholder="Facultatif"></label><div class="lt-ac"><button type="button" class="lo-li" data-heb="cfx">Annuler</button>${go('cfok', occ ? 'Enregistrement…' : 'Oui, c\'est confirmé')}</div></div>`;
  else if (b.st === 'annule') act = `<div class="lt-ac">${li('sup', 'Supprimer')}</div>`;
  else if (b.st === 'envoye') act = `<div class="lt-ac">${li('anl', 'Annuler la réservation')}${li('env', 'Renvoyer')}${b.conf ? li('cfn', 'Retirer la confirmation') : ''}${go('edit', '✎ Modifier', 1)}${go('voir', '👁 Voir le bon', 1)}${b.conf ? '' : go('cf', '✓ L\'hôtel a confirmé')}</div>`;
  else act = `<div class="lt-ac">${b.st === 'pret' ? li('sup', 'Supprimer') : li('anl', 'Annuler la réservation')}${go('edit', '✎ Modifier', 1)}${go('voir', '👁 Voir le bon', 1)}${go('env', b.st === 'change' ? '✉️ Envoyer la correction' : '✉️ Envoyer le bon')}</div>`;
  return `<div class="lt-pi"><div class="lt-bo"><span class="lt-no">🏨 ${esc(h.nom || 'Hôtel')}</span><span class="lo-lg ${c}">${l}</span>${ici && b.st !== 'annule' ? `<button type="button" class="lo-li lt-co${h.email ? '' : ' le-ko'}" data-heb="fiche|${esc(b.hotel)}">${h.email ? 'Coordonnées' : '⚠ E-mail à compléter'}</button>` : ''}</div>${HT.nt && !HT.ed && HT.nt.id === b.hotel && HT.nt.b === b.id ? htFicheVue() : ''}${det}${act}${V ? htPan(V) : ''}</div>`;
}
function htPan(V){
  if (V.er && !V.D) return `<div class="lt-pn"><p class="le-er" role="alert">${esc(V.er)}</p><div class="lt-ac"><button type="button" class="lo-li" data-heb="vx">Fermer</button></div></div>`; if (!V.D) return '<div class="lt-pn"><p class="lo-no" role="status">Ouverture du bon…</p></div>';
  const D = V.D, an = D.nature === 'annulation', off = V.envoi ? ' disabled' : '', dj = D.env.find(x => x.st !== 'erreur'), vx = D.env.filter(z => z.pdf && z.st !== 'erreur'), bon = V.im ? `<button type="button" class="lt-pg" data-heb="zoom" aria-label="Agrandir le bon ${esc(D.num)}">${V.im.map(i => `<img src="${i}" alt="Bon de commande ${esc(D.num)}">`).join('')}</button>` : '';
  if (V.mode === 'bon') return `<div class="lt-pn">${D.pris ? '' : `<p class="lt-ln">Aperçu. Le numéro ${esc(D.num)} sera attribué à l'envoi.</p>`}${bon}${vx.length ? `<div class="lt-vx"><b>Déjà envoyé</b>${vx.map(z => `<span>${VGN.html('hbon:' + z.id, z.num.replace(/\//g, '-') + '.pdf', 'application/pdf', () => LOA.hotel('pdf', {id: z.id}).then(f => 'data:application/pdf;base64,' + f.data), 'p')}<small>${leQuand(z.le)}</small></span>`).join('')}</div>` : ''}<div class="lt-ac"><button type="button" class="lo-li" data-heb="vx">Fermer l'aperçu</button>${D.nature === 'renvoi' ? '' : `<button type="button" class="lt-go" data-heb="env|${V.id}">✉️ Envoyer le bon</button>`}</div></div>`;
  return `<div class="lt-pn"><div class="${an ? '' : 'lt-2'}"><div><dl class="le-d"><dt>De</dt><dd>la boîte d'Ouarda</dd><dt>À</dt><dd><b>${esc(D.hotel.nom)}</b><br>${D.hotel.email ? esc(D.hotel.email) : '<b class="le-ko">⚠ E-mail à compléter dans « Coordonnées »</b>'}</dd><dt>Copie</dt><dd>${(D.cc || []).map(x => `<span title="${esc(x.email)}">${esc(String(x.nom).split(' ')[0].replace(/^./, c => c.toUpperCase()))}</span>`).join(', ')}</dd></dl>
    ${D.modif ? `<p class="le-e cours">⚠ Ce bon a été modifié dans la Facturation par ${esc(D.modif)}. Cet envoi reprend les chiffres affichés ici : vérifiez-les.</p>` : ''}${dj && D.nature === 'renvoi' ? `<p class="le-e cours">⚠ Déjà envoyé le ${leQuand(dj.le)}. Voulez-vous renvoyer à nouveau ?</p>` : ''}
    <label class="le-l" for="ht-mo">Objet</label><input id="ht-mo" data-hti="v|obj" data-ltk="hmo" maxlength="200" value="${esc(V.obj)}"${off}><label class="le-l" for="ht-mx">Message</label><textarea id="ht-mx" data-hti="v|txt" data-ltk="hmx" rows="15" maxlength="6000"${off}>${esc(V.txt)}</textarea></div>${an ? '' : `<div><div class="le-l">📎 Bon joint : ${esc(D.num)}</div>${bon}</div>`}</div>
    ${D.ouvert ? '' : '<p class="le-e cours">L\'envoi aux hôtels attend l\'accord de la direction. Vous pouvez tout préparer et relire, rien ne partira.</p>'}<p class="le-er" role="alert">${esc(V.er)}</p>
    ${D.ouvert && D.hotel.email ? `<label class="le-k lt-cf"><input type="checkbox" data-hti="vcf" data-ltk="hvcf"${V.cf ? ' checked' : ''}${off}><span>Je confirme l'envoi à ${esc(D.hotel.nom)}<small>de la part d'Ouarda, copie aux personnes ci-dessus</small></span></label>` : ''}
    <div class="lt-ac"><button type="button" class="lo-li" data-heb="vx"${off}>Annuler</button><button type="button" class="lt-go lt-gr" data-heb="go" data-dsrv="1"${V.envoi || !D.hotel.email || !D.ouvert || !V.cf ? ' disabled' : ''}>${V.envoi ? 'Envoi en cours…' : D.nature === 'renvoi' ? 'Renvoyer à l\'hôtel' : an ? 'Envoyer l\'annulation' : 'Envoyer à l\'hôtel'}</button></div></div>`;
}
function htEcrire(D){
  const an = D.nature === 'annulation', X = an ? D.avant : D, P = [D.hotel.salut ? `Bonjour ${D.hotel.salut},` : 'Bonjour,'], n = X.nuits, q = +X.d.ndin || n, repas = [X.d.pdj ? 'petit-déjeuner' : '', X.d.din ? (q === n ? 'dîner' : `${q} dîner${trS(q)}`) : ''].filter(Boolean).join(' et ') || 'sans repas';
  if (an) P.push(`Merci d'annuler notre réservation de ${htNu(n)} au nom de ${X.interv}, ${lePer(X.arr, X.dep)} ${X.dep.slice(0, 4)} (bon ${D.num}).`, 'Merci de nous confirmer que l\'annulation est bien prise en compte.');
  else { P.push(D.nature === 'rectificatif' ? 'Notre réservation a changé. Prière d\'ignorer le bon de commande précédent : ce bon annule et remplace le précédent, il ne s\'ajoute pas.' : D.nature === 'renvoi' ? 'Voici à nouveau notre bon de commande. C\'est la même réservation : elle ne s\'ajoute pas à la précédente.' : `Nous souhaitons réserver ${htNu(n)} dans votre établissement.`);
    P.push(`Au nom de : ${D.interv}\nArrivée : ${D.tarr}\nDépart : ${D.tdep}\nChambre : 1 chambre ${D.d.ch}, ${htNu(n)}\nRepas : ${repas}${D.d.din || !D.d.pdj ? '' : ', sans dîner'}${D.d.note ? `\nÀ noter : ${D.d.note}` : ''}`, `Vous trouverez ci-joint le bon de commande ${D.num}. Merci de nous confirmer la réservation par retour d'e-mail.`); }
  P.push('Bien cordialement,\nOuarda\nEVIDENCIA Business Academy');
  return {obj: `${an ? 'Annulation de réservation' : D.nature === 'rectificatif' ? 'Rectificatif, annule et remplace' : 'Réservation'} · ${htNu(n)} · ${X.interv} · ${lePer(X.arr, X.dep)} · ${D.num}`.slice(0, 200), txt: P.join('\n\n')};
}
async function htLire(V, vue){
  const D = V.D = vue || await LOA.hotel('voir', {id: V.id, annuler: !!V.an}); V.b64 = ''; V.im = null; if (D.nature === 'annulation') return;
  const b = await LOA.bon(D.doc, D.signe); V.b64 = await trB64(b); V.cle = VGN.local('hbon:' + leId(), new File([b], 'Bon_de_commande_' + D.num.replace(/\//g, '-') + '.pdf', {type: 'application/pdf'})); V.im = await APD.pages('data:application/pdf;base64,' + V.b64, 'application/pdf', 'bon.pdf', 3, 1400);
}
async function htOuvrir(id, mode, an, vue){
  if (htOccupe()) return; HT.sup = ''; HT.cf = null; HT.nt = null; HT.ed = null; const O = HT.v; if (O && O.id === id && O.D && !O.er && !O.an && !an){ O.mode = mode; O.cf = false; trRendre(); return trVers('.lt-pn'); }
  const V = HT.v = {id, mode, an, D: null, er: '', ref: leId()}; trRendre(); trVers('.lt-pn'); try { await htLire(V, vue); Object.assign(V, htEcrire(V.D)); } catch (e) { V.D = null; V.er = 'Ouverture impossible : ' + e.message; } if (HT.v === V){ trRendre(); trVers('.lt-pn'); }
}
async function htEnregistrer(){
  const E = HT.ed; if (!E || !E.ok || E.occ) return; E.occ = true; trRendre();
  try { const r = await LOA.hotel('enregistrer', {id: E.id, rev: E.rev, sess: E.sess, interv: E.interv.trim(), hotel: E.hotel, arr: E.arr, dep: E.dep, d: {ch: E.ch, pdj: E.pdj, din: E.din !== 'sans', ndin: E.din === 'sans' ? null : htQd(E), pu: String(trPu(E.pu)), pud: E.din === 'plus' ? String(trPu(E.pud)) : '0', tva: +E.tva, note: E.note.trim(), plus: E.plus.map(x => ({d: x.d.trim(), g: +x.g, pu: String(trPu(x.pu))}))}});
    HT.ed = null; toast(E.parti ? 'Correction enregistrée. Il reste à l\'envoyer.' : 'Bon enregistré. Il entrera dans la Facturation à l\'envoi.'); await htCharger(true); htOuvrir(E.id, 'bon', false, r.vue); }
  catch (e) { E.occ = false; E.ok = false; E.er = 'Pas enregistré : ' + e.message; trRendre(); }
}
// La case « Hébergement » de la Logistique suit, pour la session du bon et pour celles que le séjour couvre
const htCocher = (b, v) => { for (const s of loSess()) if (!loFinie(s) && (b.sess === s.id || (b.arr <= s.debut && b.dep >= (s.fin || s.debut) && htNoms(s).some(n => htCle(n) === htCle(b.interv))))) loPoser(s.id + '|hotel', v, true, true); };
async function htEnvoyer(){
  const V = HT.v; if (!V || !V.D || V.envoi || !V.cf) return; V.envoi = true; V.er = ''; trRendre();
  try { for (let e = 0; ; e++) try { const D = V.D; await LOA.hotel('envoyer', {ref: V.ref, id: V.id, rev: D.rev, nature: D.nature, annuler: !!V.an, num: D.num, objet: V.obj.trim(), texte: V.txt.trim(), pdf: V.b64}); break; }
      catch (y) { if (!/NUMERO BC/.test(y.message) || e > 2) throw y; const a = V.D; await htLire(V); if (V.D.rev !== a.rev || V.D.nature !== a.nature) throw new Error('la réservation vient de changer. Fermez, puis recommencez.'); V.obj = V.obj.split(a.num).join(V.D.num); V.txt = V.txt.split(a.num).join(V.D.num); } // numéro pris entre-temps dans la Facturation
    const D = V.D, b = htB(V.id) || {}; let st = ''; for (let i = 0; i < 8 && !/envoye|erreur/.test(st); i++){ await new Promise(w => setTimeout(w, 1500)); const t = await LOA.hotel('tout', {}).catch(() => null), k = t && t.bons.find(x => x.id === V.id); st = (k && k.mail) || st; }
    HT.v = null; toast(st === 'erreur' ? 'L\'e-mail n\'est pas parti. Cliquez à nouveau sur « Envoyer le bon ».' : `✓ ${D.nature === 'annulation' ? 'Annulation envoyée' : 'Bon envoyé'} à ${D.hotel.nom}.`); await htCharger(true); trRendre(); if (st !== 'erreur' && b.id && D.nature !== 'renvoi') htCocher(b, D.nature === 'annulation' ? 'todo' : 'cours'); }
  catch (e) { V.envoi = false; V.er = 'Envoi non confirmé : ' + e.message + ' Réessayer ne crée pas de doublon.'; trRendre(); }
}
async function htFaire(id, a, p, dit, suite){ if (HT.occ) return; HT.occ = id; trRendre(); try { await LOA.hotel(a, {id, ...p}); HT.sup = ''; HT.cf = null; HT.v = null; if (dit) toast(dit); await htCharger(true); if (suite) suite(); } catch (e) { toast('Pas enregistré : ' + e.message); } HT.occ = ''; trRendre(); }
function htClic(d){
  if (d.heb == null) return false; const [a, x, y] = d.heb.split('|'), E = HT.ed;
  if (a === 'sem'){ if (htOccupe()) return true; HT.ed = HT.v = null; loAller(Math.max(0, +x)); render(); return true; }
  if (a === 'neuf'){ if (htOccupe()) return true; HT.v = HT.nt = HT.cf = null; HT.sup = ''; HT.ed = htNouveau(x); trRendre(); trVers('.ht-f'); return true; }
  if (a === 'edit'){ const b = htB(x); if (!b || htOccupe()) return true; HT.v = HT.nt = HT.cf = null; HT.sup = ''; HT.ed = htDepuis(b); trRendre(); trVers('.ht-f'); return true; }
  if (a === 'aller'){ htAller(x); return true; } if (a === 'non' || a === 'oui'){ loPoser(x + '|hotel', a === 'non' ? 'na' : 'todo', true); return true; }
  if (a === 'voir' || a === 'env' || a === 'anl'){ htOuvrir(x, a === 'voir' ? 'bon' : 'mail', a === 'anl'); return true; } if (a === 'vx'){ if (!(HT.v || {}).envoi) HT.v = null; trRendre(); return true; } if (a === 'zoom'){ if (HT.v && HT.v.cle) VGN.ouvrir(HT.v.cle); return true; } if (a === 'go'){ htEnvoyer(); return true; }
  if (a === 'sup'){ if (!htOccupe()){ HT.sup = x; HT.v = HT.cf = null; trRendre(); } return true; } if (a === 'supx'){ HT.sup = ''; trRendre(); return true; } if (a === 'supok'){ htFaire(x, 'supprimer', {}, 'Réservation mise à la corbeille.'); return true; } if (a === 'ret'){ htFaire(x, 'retablir', {}, 'Réservation rétablie.'); return true; }
  if (a === 'cf'){ if (!htOccupe()){ HT.cf = {id: x, ref: ''}; HT.v = null; HT.sup = ''; trRendre(); } return true; } if (a === 'cfx'){ HT.cf = null; trRendre(); return true; }
  if (a === 'cfok'){ const b = htB(x); htFaire(x, 'confirmer', {oui: true, ref: HT.cf.ref.trim()}, 'C\'est noté : hébergement réservé.', () => htCocher(b, 'fait')); return true; } if (a === 'cfn'){ const b = htB(x); htFaire(x, 'confirmer', {oui: false}, 'Confirmation retirée.', () => htCocher(b, 'cours')); return true; }
  if (a === 'fiche'){ if (!htOccupe()){ htFiche(x); const n = loRac().activeElement, k = n && n.closest && n.closest('[data-hb]'); HT.nt.b = k ? k.dataset.hb : (htVifs().find(b => b.hotel === x) || {}).id; HT.v = null; trRendre(); trVers('.ht-c'); } return true; }
  if (a === 'ntx'){ HT.nt = null; trRendre(); return true; } if (a === 'ntok'){ htFicheOk(); return true; } if (a === 're'){ HT.ko = false; htCharger(true); render(); return true; }
  if (!E || E.occ) return true; let vise = ''; if (a !== 'ann') E.ab = false; E.er = ''; if (!['ann', 'ok', 'save', 'mod', 'coord'].includes(a)) E.touche = true;
  if (a === 'seg'){ E[x] = x === 'pdj' ? y === 'true' : y; if (x === 'din' && y === 'plus' && !trPu(E.pud)){ const t = htTarif(E.hotel); if (t && t.pud) E.pud = String(t.pud); else vise = 'hpud'; } }
  else if (a === 'nuit') E.dep = lgAddD(E.arr, Math.max(1, Math.min(60, (htN(E.arr, E.dep) || 0) + +x))); else if (a === 'ligne'){ E.plus.push({d: '', g: '1', pu: ''}); vise = 'hpd' + (E.plus.length - 1); } else if (a === 'ote') E.plus.splice(+x, 1);
  else if (a === 'coord'){ htFiche(E.hotel); trRendre(); trVers('.ht-c'); return true; }
  else if (a === 'ok'){ if (HT.nt) E.er = 'Enregistrez d\'abord les coordonnées de l\'hôtel.'; else { const f = htFaute(E); if (f){ E.er = f[1]; vise = 'h' + f[0].replace(/^h/, ''); if (f[0] === 'hotel') vise = 'hhotel'; } else E.ok = true; } }
  else if (a === 'mod') E.ok = false; else if (a === 'save'){ htEnregistrer(); return true; } else if (a === 'ann'){ if (E.touche && !E.ab) E.ab = true; else HT.ed = HT.nt = null; }
  trRendre(); if (vise) trViser(vise); return true;
}
function htSaisie(t, fin){
  const [k, i, c] = t.dataset.hti.split('|'), E = HT.ed;
  if (k === 'v'){ if (HT.v) HT.v[i] = t.value; return; } if (k === 'vcf'){ if (HT.v && fin){ HT.v.cf = t.checked; trRendre(); } return; } if (k === 'cf'){ if (HT.cf) HT.cf.ref = t.value; return; } if (k === 'nt'){ if (HT.nt) HT.nt[i] = t.value; return; }
  if (!E || E.ok || E.occ) return; E.touche = true; E.ab = false; if (E.er){ E.er = ''; const n = t.closest('.ht-f').querySelector('.le-er'); if (n) n.textContent = ''; }
  if (k === 'hotel'){ if (!fin) return; if (t.value === '+'){ htFiche(''); const s = E.sess && loS(E.sess); HT.nt.ville = s ? htVille(s) : ''; trRendre(); trVers('.ht-c'); return trViser('hnnom'); } HT.nt = null; E.hotel = t.value; htTarifer(E); return trRendre(); }
  if (k === 'plus') E.plus[+i][c] = t.value;
  else if (k === 'nuits'){ const v = t.value.replace(/\D/g, ''); if (v !== t.value) t.value = v; if (+v > 0 && E.arr) E.dep = lgAddD(E.arr, Math.min(60, +v)); if (fin) return trRendre(); }
  else if (k === 'arr'){ if (!t.value) return; const n = Math.max(1, htN(E.arr, E.dep) || 1); if (t.value.slice(0, 2) === '20'){ E.arr = t.value; E.dep = lgAddD(E.arr, n); } if (fin) return trRendre(); }
  else if (k === 'dep'){ if (t.value.slice(0, 2) === '20') E.dep = t.value; if (fin) return trRendre(); }
  else E[k] = k === 'tva' ? +t.value : t.value;
  const n = t.closest('.ht-f').querySelector('.lt-et'); if (n) n.innerHTML = htTotal(E);
}
function htLier(z){
  z.addEventListener('input', e => { if (e.target.dataset.hti && !(e.target.type === 'checkbox')) htSaisie(e.target, false); });
  z.addEventListener('change', e => { if (e.target.dataset.hti && (/^(SELECT)$/.test(e.target.tagName) || /^(date|checkbox)$/.test(e.target.type) || e.target.dataset.hti === 'nuits')) htSaisie(e.target, true); });
}
// Venir ici depuis la Logistique : la bonne semaine, le bon formulaire
function htAller(sid){ const s = loS(sid); trVider(); LO.m = ''; if (s) loAller(Math.max(0, loW(s.debut))); LOA.rub('hotel'); if (htOccupe() || !s) return; if (HT.t && HT.t.env && !htDe(s).length){ HT.v = HT.nt = null; HT.ed = htNouveau(sid); } setTimeout(() => { trRendre(); trVers(`[data-hs="${sid}"]`); }, 80); }
const htMenu = s => htPeut() && HT.t && !loFinie(s) ? `<button type="button" class="lt-v" data-heb="aller|${esc(s.id)}">${htDe(s).length ? '🏨 Voir la réservation' : '🏨 Préparer le bon pour l\'hôtel'}</button>` : '';
// Pour l'e-mail à l'intervenant : l'hôtel, les dates et les repas viennent du bon parti, sans rien ressaisir
const htFicheDe = sid => { const s = loS(sid), b = s && htDe(s).find(b => b.st === 'envoye'); return b && {hotel: (htH(b.hotel) || {}).nom, date: b.arr, fin: b.dep, formule: [b.d.pdj ? 'petit-déjeuner inclus' : '', b.d.din ? 'dîner inclus' : 'dîner non inclus'].filter(Boolean).join(', ')}; };
function htRangs(w){ const by = lgByF(), oui = [], non = []; for (const s of loSess()) if (!loFinie(s) && !['Annulée', 'Reportée', 'Clôturée'].includes(s.statut) && Math.max(0, loW(s.debut)) === w){ const l = LO.loc[s.id + '|hotel'], e = (l || loEtat(s, 'hotel', by, loLire(s.id))).e, B = htDe(s), r = {s, e, B}; (B.length || (HT.ed && HT.ed.sess === s.id) || e !== 'na' ? oui : non).push(r); }
  const f = (a, b) => a.s.debut.localeCompare(b.s.debut) || a.s.id.localeCompare(b.s.id), vus = new Set(oui.flatMap(r => r.B.map(b => b.id))), seuls = htVifs().filter(b => !vus.has(b.id) && Math.max(0, loW(b.arr)) === w && b.dep >= lgT()); return {oui: oui.sort(f), non: non.sort(f), seuls}; }
const htReste = R => R.oui.filter(r => r.B.some(b => b.st !== 'annule') ? r.B.some(b => b.st === 'pret' || b.st === 'change' || b.err) : r.e !== 'fait').length + R.seuls.filter(b => b.st === 'pret' || b.st === 'change' || b.err).length;
function htSemaines(){
  const w = LO.w, b = HT.b = Math.max(0, Math.min(w, Math.max(HT.b || 0, w - 2))), max = loW(lgAddD(lgT(), LO_MAX)), f = (v, s, l, off) => `<button type="button" class="lo-fl" data-heb="sem|${v}" aria-label="${l}"${off ? ' disabled' : ''}>${s}</button>`;
  return `<div class="lo-bd lt-bd">${w > 0 ? f(w - 1, '‹', 'Revenir d\'une semaine') : ''}<div class="lo-sem" role="group" aria-label="Choisir la semaine">${[b, b + 1, b + 2].map(i => { const D = trSem(i), R = HT.t ? htRangs(i) : {oui: [], seuls: []}, n = htReste(R), t = R.oui.length + R.seuls.length; return `<button type="button" class="${n ? 'cours' : t ? 'fait' : ''}${i === w ? ' on' : ''}" data-heb="sem|${i}" aria-pressed="${i === w}"><b>${loSn(i)}</b>${LO_SEM[i] ? `<span>${LO_SEM[i]}</span>` : ''}<small>${loPer({debut: D[0], fin: D[D.length - 1]})}</small>${t ? `<small class="lt-sn">${n ? `${n} hôtel${trS(n)} à réserver` : '✓ tout est envoyé'}</small>` : ''}</button>`; }).join('')}</div>${f(w + 1, '›', 'Semaine suivante', w >= max)}</div>`;
}
function htVue(){
  trDebut(); const ph = LOA.photo(), T = HT.t, n0 = T && T.env ? htReste(htRangs(0)) : 0, tete = `<div class="lo ht-z"><div class="lo-tete"><div class="lo-ou"><span class="lo-ph">${/^data:image\//.test(ph || '') ? `<img src="${ph}" alt="Ouarda">` : 'OR'}</span><div><h1>Hébergement</h1><p class="lo-mot"><b>${LOA.prep() ? 'Bonjour Ouarda' : 'Les réservations d\'Ouarda'}</b>${n0 ? ` · ${n0} hôtel${trS(n0)} à réserver cette semaine` : ''}</p></div></div></div>${trOnglets()}`;
  if (!T) return tete + (HT.ko ? '<p class="lo-v">La liste n\'a pas pu être lue. Vérifiez la connexion. <button type="button" class="lt-go" data-heb="re">Réessayer</button></p>' : '<p class="lo-v">Lecture en cours…</p>') + '</div>'; if (!T.env) return tete + '<p class="lo-v">Les réservations d\'hôtel sont préparées par Ouarda et la direction.</p></div>';
  const R = htRangs(LO.w), E = HT.ed, C = T.bons.filter(b => b.retire), form = (HT.nt && E ? htFicheVue() : '') + (E ? htForme(E) : ''), neuf = sid => E && E.neuf && (E.sess || '') === sid;
  const carte = r => { const s = r.s, L = trLieu(s.lieu).t, N = htNoms(s), fait = r.e === 'fait', V = r.B.filter(b => b.st !== 'annule').length; return `<section class="lt-jo" data-hs="${esc(s.id)}"><h2><span>${esc(s.client)}</span><small>${loPer(s)}</small></h2><p class="ht-i"><b>${esc(loTitre(s))}</b><br>👤 ${N.length ? esc(N.map(htCiv).join(', ')) : 'Intervenant à confirmer'} · <span title="${esc(L)}">📍 ${esc(htVille(s) || L.split(/ – |, /)[0])}</span></p>${r.B.map(b => `<div data-hb="${b.id}">${htBon(b, s)}</div>`).join('')}${neuf(s.id) ? form : V ? (N.length > V ? `<div class="lt-pi"><button type="button" class="lo-li" data-heb="neuf|${esc(s.id)}">+ Réserver pour l'autre intervenant</button></div>` : '') : `<div class="lt-pi ht-a">${fait ? '<span class="lo-lg fait">✓ déjà réservé, coché dans la Logistique</span>' : `<button type="button" class="lo-li" data-heb="non|${esc(s.id)}">Pas d'hébergement</button>`}<button type="button" class="lt-go${fait ? ' p' : ''}" data-heb="neuf|${esc(s.id)}">🏨 Préparer ${r.B.length ? 'un nouveau bon' : 'le bon'}</button></div>`}</section>`; };
  return tete + htSemaines() + (T.ouvert ? '' : '<p class="ht-n ht-av">L\'envoi aux hôtels attend l\'accord de la direction. Tout le reste fonctionne : préparer, voir, corriger.</p>') + (R.oui.map(carte).join('') || '<p class="lo-v">Aucun intervenant à loger cette semaine-là.</p>')
    + (R.seuls.length ? `<section class="lt-jo"><h2><span>Autres réservations</span></h2>${R.seuls.map(b => `<div data-hb="${b.id}">${htBon(b)}</div>`).join('')}</section>` : '')
    + (neuf('') ? `<section class="lt-jo"><h2><span>Réservation libre</span></h2>${form}</section>` : '<div class="ht-a l"><button type="button" class="lt-go p" data-heb="neuf|">+ Autre réservation</button></div>')
    + (R.non.length ? `<details class="ht-d"><summary>Sans hébergement (${R.non.length})</summary>${R.non.map(r => `<div><span><b>${esc(r.s.client)}</b>, ${loPer(r.s)}<small>${esc(loTitre(r.s))} · ${esc(htVille(r.s) || 'lieu à préciser')}</small></span><button type="button" class="lo-li" data-heb="neuf|${esc(r.s.id)}">Réserver quand même</button></div>`).join('')}</details>` : '')
    + (C.length ? `<details class="ht-d"><summary>🗑 Corbeille (${C.length})</summary>${C.map(b => `<div><span><b>${esc((htH(b.hotel) || {}).nom || '')}</b>, ${esc(b.interv)}<small>${lePer(b.arr, b.dep)}</small></span><button type="button" class="lo-li" data-heb="ret|${b.id}">Rétablir</button></div>`).join('')}</details>` : '') + '</div>';
}
/* ===== fin de la checklist logistique ===== */
const loRac = () => racine, LOA = {peut: () => peutLogi(), prep: () => peutPrep(), ouarda: () => !!E.profil && E.profil.cle === 'ouarda', photo: () => ((E.annu && E.annu.get('ouarda')) || {}).photo, srv: (a, p) => api('rpc/p_logi_envoi', { method: 'POST', body: JSON.stringify({ p_action: a, p }) }),
  etape: (s, k, v) => envoyerRetour('etape', s.id, JSON.stringify({k, v})).then(lire),
  et: (s, k, v) => envoyerRetour('champ', s.id, JSON.stringify({at: {op: 'et', k, v}})).then(lire),
  logist: (s, v) => envoyerRetour('champ', s.id, JSON.stringify({m: {logist: v}})).then(lire), rub: b => aller(b === 'hotel' ? 'hebergement' : b ? 'traiteur' : 'logistique', !E.pile.length), hotel: (a, p) => api('rpc/p_hotel', { method: 'POST', body: JSON.stringify({ p_action: a, p }) }), nbapp: (s, v) => envoyerRetour('champ', s.id, JSON.stringify({m: {nbapp: v}})).then(lire),
  trait: (a, p) => api('rpc/p_trait', { method: 'POST', body: JSON.stringify({ p_action: a, p }) }), bon: async (d, s) => { if (!window.FACT || !FACT.bonPdf) throw new Error('le volet Facturation ne répond pas'); return FACT.bonPdf(d, s); },
  besoins: (s, t) => envoyerRetour('logi', 'LB-' + s.id, JSON.stringify({m: lgDoc('LB-' + s.id) ? {statut: t} : {rub: 'besoins', sess: s.id, statut: t}})).then(lire),
  fini: () => { if (VUES[E.vue] === 'logist' && hote.isConnected){ lire(); render(); } lateral(); }};
function vLog(){ lTab = 'simple'; return loVue(); } // les anciennes fiches détaillées ne s'ouvrent plus (demande du 28/12) ; leurs données restent en base
function vLogD(){
  const N = lAll(), F = lFacts();
  const fs = lf.client ? S.filter(s => s.client===lf.client).sort((a,b) => (b.debut||'').localeCompare(a.debut||'')) : [];
  const cnt = k => k==='fact' ? F.filter(lMatch).length : N.filter(o => o.rub===k && lMatch(o)).length;
  const al = k => (k==='fact' ? F : N.filter(o => o.rub===k)).filter(o => lMatch(o) && lAlert(o)).length;
  const tabs = `<div class="tabs ltabs">${[['ma','Ma logistique'], ['four','Fournitures'], ['dash','Coûts et synthèse'], ...Object.entries(RUBS)].map(([k,t]) => `<button class="btn ${lTab===k ? '' : 'alt'}" data-lt="${k}">${esc(t)}${RUBS[k] ? ` <span class="tn">${cnt(k)}</span>${al(k) ? `<span class="tdot" title="${al(k)} alerte(s)">${al(k)}</span>` : ''}` : ''}</button>`).join('')}</div>`;
  const scope = `<div class="bar scope"><select id="lf-client" aria-label="Entreprise"><option value="">Toutes les entreprises</option>${lClients().map(c => `<option ${c===lf.client ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
   ${lf.client ? `<select id="lf-form" aria-label="Formation"><option value="">Toutes ses formations</option>${fs.map(s => `<option value="${esc(s.id)}" ${s.id===lf.form ? 'selected' : ''}>${esc(fd(s.debut) + ' · ' + s.titre)}</option>`).join('')}</select>` : ''}
   ${lf.client || lf.form ? `<button class="btn alt" id="lf-reset">Revenir à la vue globale</button>` : ''}<button class="btn alt" id="b-expl" style="margin-left:auto">⇩ Exporter (CSV)</button></div>`;
  return `<h1>Gestion logistique</h1><p class="sub">Restauration, hébergement, expéditions, factures originales et billets d'avion · données réelles depuis le 1er janvier 2026${lf.client ? ` · vue <b>${esc(lf.client)}</b>${lf.form ? ' · ' + esc(sessLabel(lf.form)) : ''}` : ' · vue globale'}.</p>${scope}${tabs}${lTab==='ma' ? lgMa() : lTab==='four' ? lgFourTab() : lTab==='vol' ? lgTripTab() + lList(lTab,N,F) : lTab==='resto' ? lgRestoTab() + lList(lTab,N,F) : lTab==='dash' ? lDash(N,F) : lList(lTab,N,F)}`;
}
function hbars(rows){
  if (!rows.length) return `<div class="empty" style="padding:14px">Aucune donnée.</div>`;
  const max = Math.max(...rows.map(r => r.v), 0);
  return `<div class="hb">${rows.map(r => `<span class="lb" title="${esc(r.k)}">${esc(r.k)}</span><span class="tr" title="${esc(r.k)} : ${money(r.v)} · ${r.n} opération(s)${r.sans ? `, dont ${r.sans} sans coût saisi` : ''}"><i style="width:${max ? (r.v/max*100).toFixed(1) : 0}%"></i></span><span class="v">${r.v ? money(r.v) : '—'}<span class="note"> · ${r.n}</span></span>`).join('')}</div>`;
}
function lDash(N,F){
  const A = N.filter(lMatch), FA = F.filter(lMatch), R = k => A.filter(o => o.rub===k);
  const live = o => o.nec !== 'Non' && !DEAD.includes(o.statut);
  const restoC = R('resto').filter(o => live(o) && (o.nec==='À confirmer' || ['À réserver','En attente de confirmation'].includes(o.statut)));
  const hotW = R('hotel').filter(o => live(o) && ['À réserver','Réservation demandée','En attente de confirmation'].includes(o.statut));
  const volR = R('vol').filter(o => live(o) && ['À réserver','Option identifiée'].includes(o.statut));
  const expT = R('exp').filter(o => ['À préparer','Prêt à expédier'].includes(o.statut));
  const SS = S.filter(s => (s.debut||'') >= '2026-01-01' && s.statut==='Réalisée' && (!lf.client || s.client===lf.client) && (!lf.form || s.id===lf.form));
  const attNon = SS.filter(s => s.attest==='Non'), attNR = SS.filter(s => !s.attest);
  const attExp = expT.filter(o => o.natures.some(n => /Attestations|Certificats/.test(n)));
  const factT = FA.filter(f => f.statut==='À envoyer');
  const expC = R('exp').filter(o => ['Expédié','En transit'].includes(o.statut)), expL = R('exp').filter(o => o.statut==='Livré');
  const tile = (go, n, lbl, cls, sub) => `<button class="kpi ${n ? cls : ''}" data-lgo="${esc(go)}"><b>${n}</b><span>${lbl}</span>${sub ? `<small class="note">${sub}</small>` : ''}</button>`;
  const alerts = [...A, ...FA].map(o => [o, lAlert(o)]).filter(x => x[1]).sort((a,b) => (a[1][0]==='r' ? 0 : 1) - (b[1][0]==='r' ? 0 : 1) || (a[0].date||'').localeCompare(b[0].date||''));
  const soon = A.filter(o => live(o) && !['Expédié','En transit','Livré','Incident'].includes(o.statut)).map(o => [o, o.date || sessOf(o.formation)?.debut]).filter(x => x[1] && days(x[1]) >= 0 && days(x[1]) <= 45).sort((a,b) => a[1].localeCompare(b[1]));
  const arow = (o, right) => `<button class="arow" ${o.rub==='fact' ? `data-openf="${esc(o.num)}"` : `data-openl="${esc(o.id)}"`}>${right}<b>${esc(lLabel(o))}</b><span class="note">${esc(RUBS[o.rub])} · ${esc(o.client || o.projet || 'sans entreprise')}${o.formation && o.rub !== 'fact' ? ' · ' + esc(sessLabel(o.formation)) : ''}</span></button>`;
  const C = A.filter(live), sans = C.filter(o => lcost(o)===null).length, tot = C.reduce((a,o) => a + (lcost(o)||0), 0);
  const sumBy = (rows, kf) => { const m = new Map(); for (const o of rows){ const v = lcost(o), k = kf(o) || 'Non rattaché'; const e = m.get(k) || {k, v:0, n:0, sans:0}; e.n++; if (v===null) e.sans++; else e.v += v; m.set(k, e); } return [...m.values()].sort((a,b) => b.v - a.v || b.n - a.n); };
  return `<div class="kpis kpis7">
   ${tile('resto|À réserver+En attente de confirmation', restoC.length, 'prestations de restauration à confirmer', 'o')}
   ${tile('hotel|À réserver+Réservation demandée+En attente de confirmation', hotW.length, "réservations d'hôtel en attente", 'o')}
   ${tile('vol|À réserver+Option identifiée', volR.length, "billets d'avion à réserver", 'o')}
   ${tile('exp|À préparer+Prêt à expédier', expT.length, 'fournitures et documents à expédier', 'o')}
   ${tile('att', attNon.length + attExp.length, 'attestations à envoyer', 'o', attNR.length ? `${attNR.length} session(s) réalisée(s) sans information` : '')}
   ${tile('fact|À envoyer', factT.length, 'factures originales à transmettre', 'r')}
   ${tile('exp|Expédié+En transit', expC.length, 'expéditions en cours', 's', `${expL.length} réceptionnée(s)`)}</div>
  <div class="lgrid">
   <div class="box"><h3>Alertes</h3><p class="note">Opérations en attente ou en retard, les plus urgentes d'abord.</p>${alerts.length ? `<div class="alist">${alerts.slice(0,10).map(([o,a]) => arow(o, `<span class="pill p-${a[0]}">● ${esc(a[1])}</span>`)).join('')}</div>${alerts.length > 10 ? `<p class="note" style="margin:8px 0 0">+ ${alerts.length - 10} autre(s) dans les onglets.</p>` : ''}` : '<p class="note">Aucune alerte.</p>'}</div>
   <div class="box"><h3>Prochaines échéances</h3><p class="note">Opérations prévues dans les 45 prochains jours.</p>${soon.length ? `<div class="alist">${soon.slice(0,10).map(([o,d]) => arow(o, `<span class="pill p-s">${fd(d)}</span>`)).join('')}</div>` : '<p class="note">Aucune échéance logistique dans les 45 prochains jours.</p>'}</div>
  </div>
  <div class="lgrid">
   <div class="box"><h3>Attestations à envoyer</h3><p class="note">Sessions réalisées marquées « attestations envoyées : Non », et envois d'attestations pas encore partis.</p>${attNon.length + attExp.length ? `<div class="alist">${attExp.map(o => arow(o, stPill(o.statut))).join('')}${attNon.map(s => `<div class="arow"><span class="pill p-o">Non envoyées</span><b>${esc(s.client)}</b><span class="note">${esc(s.titre)} · ${fd(s.debut)}</span><span style="margin-left:auto;display:flex;gap:6px"><button class="btn alt sm" data-open="${esc(s.id)}">Fiche</button><button class="btn sky sm" data-prep="${esc(s.id)}">Préparer l'envoi</button></span></div>`).join('')}</div>` : '<p class="note">Rien à signaler.</p>'}</div>
   <div class="box"><h3>Factures originales à transmettre</h3><p class="note">Suivi relié aux expéditions : un envoi FedEx coché « factures originales » met la facture à jour automatiquement.</p>${factT.length ? `<div class="alist">${factT.slice(0,10).map(f => arow(f, stPill(f.statut))).join('')}</div>` : '<p class="note">Aucune facture originale en attente.</p>'}</div>
  </div>
  <div class="box" style="margin-bottom:14px"><h3>Dépenses logistiques : ${money(tot)}</h3><p class="note">${C.length} opération(s) utile(s)${sans ? `, dont <b>${sans}</b> sans coût saisi (non comptées tant que le montant n'est pas renseigné)` : ''}. Les prestations « non nécessaires » ou annulées valent 0 ; les montants des factures clients ne sont pas des dépenses et ne sont jamais additionnés ici.</p></div>
  <div class="lgrid">
   <div class="box"><h3>Par rubrique</h3>${hbars(['resto','hotel','exp','vol'].map(k => sumBy(C.filter(o => o.rub===k), () => RUBS[k])[0] || {k:RUBS[k], v:0, n:0, sans:0}))}</div>
   <div class="box"><h3>Par entreprise</h3>${hbars(sumBy(C, o => o.client || o.projet).slice(0,12))}</div>
   <div class="box"><h3>Par formation</h3>${hbars(sumBy(C.filter(o => o.formation), o => sessLabel(o.formation)).slice(0,12))}</div>
  </div>`;
}
const LCOLS = {
  resto: [['Dates', o => dates(o.date, o.fin), 'd'], ['Formation', who], ['Traiteur', o => esc(o.traiteur || '—'), 'hide-s'],
    ['Prestations', o => necPill(o.nec) + (o.nec==='Oui' || o.nec==='À confirmer' ? `<div class="note">${esc(lgRestoTxt(o))}</div>` : '')],
    ['Personnes', o => o.nec==='Non' ? '—' : Array.isArray(o.prest) ? esc(lgRestoTot(o)) : `${esc(o.participants || '?')} × ${num(o.jours) ?? spanDays(o.date, o.fin) ?? '?'}`, 'hide-s'], ['Prise en charge', o => esc(o.prise || '—'), 'hide-s'],
    ['Coût', costCell, 'd'], ['Confirmation', o => stPill(o.statut) + alertPill(o)], ['Paiement', o => payPill(o.paiement), 'hide-s']],
  hotel: [['Séjour', o => dates(o.date, o.fin), 'd'], ['Intervenant', o => `<b>${esc(o.interv || '—')}</b><div class="note">${esc([o.client, o.formation && sessLabel(o.formation)].filter(Boolean).join(' · '))}</div>`],
    ['Hôtel', o => `${esc(o.hotel || '—')}<div class="note">${esc(o.ville || '')}</div>`, 'hide-s'], ['Nuitées', o => nights(o.date, o.fin) ?? '—', 'hide-s'],
    ['Coût', costCell, 'd'], ['Réservation', o => stPill(o.statut) + (o.nec !== 'Oui' ? `<div>${necPill(o.nec)}</div>` : '') + alertPill(o)], ['Paiement', o => payPill(o.paiement), 'hide-s']],
  exp: [["Date d'envoi", o => fd(o.date), 'd'], ['Envoi', o => `<b>${esc(lLabel(o))}</b><div class="note">${esc([o.client || o.projet, o.formation && sessLabel(o.formation)].filter(Boolean).join(' · '))}</div>`],
    ['Nature', o => esc((o.natures||[]).join(', ') || '—') + (o.quantite ? `<div class="note">Quantité : ${esc(o.quantite)}</div>` : ''), 'hide-s'],
    ['Transport', o => `${esc([o.transp, o.transpNom].filter(Boolean).join(' · ') || '—')}${o.suivi ? `<div class="note">Suivi ${esc(o.suivi)}</div>` : ''}`, 'hide-s'],
    ['Coût', costCell, 'd'], ['Réception', o => fd(o.dateRecep), 'd hide-s'], ['Statut', o => stPill(o.statut) + alertPill(o)]],
  fact: [['N° facture', o => `<b>${esc(o.num)}</b><div class="note">${o.dateFact ? 'Émise le ' + fd(o.dateFact) : 'Date non renseignée'}</div>`, 'd'],
    ['Client', o => `<b>${esc(o.client || '—')}</b><div class="note">${esc(o.sess.length > 1 ? o.sess.length + ' sessions · ' + o.sess[0].titre : (o.sess[0]?.titre || sessLabel(o.formation)))}</div>`],
    ['Montant', o => o.montant ? money(o.montant) + (o.montantDoc === null ? '<div class="note">HT, repris des sessions</div>' : '') : '<span class="note">Non renseigné</span>', 'd hide-s'],
    ['Électronique', o => yn(o.elec), 'hide-s'], ['Envoi physique', o => necPill(o.phys) + (o.x ? `<div class="note">${esc([o.transp, o.transpNom].filter(Boolean).join(' · '))}${o.dateEnvoi ? ' · ' + fd(o.dateEnvoi) : ''}</div>` : ''), 'hide-s'],
    ['Réception', o => fd(o.dateRecep), 'd hide-s'], ['Statut', o => (o.statut ? stPill(o.statut) : o.phys==='Non' ? '<span class="pill p-x">Pas d\'envoi physique</span>' : stPill('')) + alertPill(o)]],
  vol: [['Vol aller', o => fd(o.date) + (o.heure ? `<div class="note">${esc(o.heure)}</div>` : ''), 'd'], ['Voyageur', o => `<b>${esc(o.interv || 'Voyageur non renseigné')}</b><div class="note">${esc([o.client, o.formation && sessLabel(o.formation)].filter(Boolean).join(' · '))}</div>`],
    ['Vol', o => `${esc([o.compagnie, o.numVol].filter(Boolean).join(' · ') || '—')}<div class="note">${esc(o.trajet || 'Trajet non renseigné')}</div>`, 'hide-s'], ['Retour', o => fd(o.dateRetour) + (o.heureRetour ? `<div class="note">${esc(o.heureRetour)}</div>` : ''), 'd hide-s'],
    ['Coût', costCell, 'd'], ['Statut', o => stPill(o.statut) + (o.nec !== 'Oui' ? `<div>${necPill(o.nec)}</div>` : '') + alertPill(o)], ['Paiement', o => payPill(o.paiement), 'hide-s']]
};
function lList(k,N,F){
  const q = lf.q.toLowerCase();
  const all = k==='fact' ? F.filter(lMatch) : N.filter(o => o.rub===k && lMatch(o));
  let rows = all;
  if (lf.st) rows = rows.filter(o => lf.st.split('+').includes(o.statut||''));
  if (k==='exp' && lf.nat) rows = rows.filter(o => o.natures.includes(lf.nat));
  if (q) rows = rows.filter(o => [o.client, o.projet, o.formation && sessLabel(o.formation), lLabel(o), o.traiteur, o.hotel, o.ville, o.interv, o.compagnie, o.trajet, o.numVol, o.ref, o.suivi, o.num, o.destNom, o.adresse, o.obs, o.designation, (o.natures||[]).join(' ')].join(' ').toLowerCase().includes(q));
  rows = rows.slice().sort((a,b) => k==='fact' ? b.num.localeCompare(a.num) : (b.date||'').localeCompare(a.date||''));
  const chips = LST[k].map(s => { const n = all.filter(o => o.statut===s).length; return `<button class="chipf ${lf.st===s ? 'on' : ''}" data-lst="${esc(s)}">${esc(s)} <b>${n}</b></button>`; }).join('');
  const tot = rows.reduce((a,o) => a + (lcost(o)||0), 0);
  const cols = LCOLS[k];
  const add = {resto:'+ Nouvelle prestation', hotel:'+ Nouvelle réservation', exp:'+ Nouvelle expédition', fact:'+ Ajouter une facture', vol:'+ Nouveau déplacement'}[k];
  return `<div class="chipsf">${chips}</div>
  <div class="bar"><input id="lq" type="search" placeholder="Rechercher dans ${esc(RUBS[k].toLowerCase())}" value="${esc(lf.q)}">
  ${k==='exp' ? `<select id="lf-nat"><option value="">Toutes les natures d'envoi</option>${NATS.map(n => `<option ${n===lf.nat ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}
  <button class="btn sky" data-new="${k}">${add}</button></div>
  <p class="note" style="margin:-4px 0 10px">${rows.length} ligne(s)${k !== 'fact' ? ` · ${money(tot)}` : ''}${k==='fact' ? ' · liste construite à partir des numéros de facture des sessions, complétée par les envois liés' : ''}</p>
  <div class="tbl"><table><thead><tr>${cols.map(c => `<th class="${(c[2]||'').split(' ').filter(x => x !== 'd').join(' ')}">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>
  ${rows.map(o => `<tr ${k==='fact' ? `data-openf="${esc(o.num)}"` : `data-openl="${esc(o.id)}"`}>${cols.map(c => `<td class="${c[2]||''}">${c[1](o)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}" class="empty">Aucune ligne. Utilisez « ${add.slice(2)} » pour en créer une.</td></tr>`}</tbody></table></div>`;
}
function bindL(m){
  if (loLier(m)) return;
  m.querySelectorAll('[data-openl]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); openL(e.dataset.openl); }));
  m.querySelectorAll('[data-openf]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); openF(e.dataset.openf); }));
  m.querySelectorAll('[data-prep]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); const s = sessOf(e.dataset.prep); lNew('exp', {client: s?.client || '', formation: s?.id || '', natures:['Attestations de formation']}); }));
  m.querySelectorAll('[data-lt]').forEach(e => e.addEventListener('click', () => { lTab = e.dataset.lt; lf.st = ''; lf.nat = ''; lf.q = ''; render(); }));
  m.querySelectorAll('[data-lgo]').forEach(e => e.addEventListener('click', () => { const g = e.dataset.lgo; lf.q = ''; if (g==='att'){ lTab = 'exp'; lf.st = ''; lf.nat = 'Attestations de formation'; } else { const [t, s] = g.split('|'); lTab = t; lf.st = s || ''; lf.nat = ''; } render(); }));
  m.querySelectorAll('[data-lst]').forEach(e => e.addEventListener('click', () => { lf.st = lf.st===e.dataset.lst ? '' : e.dataset.lst; render(); }));
  m.querySelectorAll('[data-new]').forEach(e => e.addEventListener('click', () => lNew(e.dataset.new)));
  const q = m.querySelector('#lq'); if (q) q.addEventListener('input', () => { lf.q = q.value; const pos = q.selectionStart; render(); const n = racine.getElementById('lq'); n.focus(); n.setSelectionRange(pos, pos); });
  const c = m.querySelector('#lf-client'); if (c) c.addEventListener('change', () => { lf.client = c.value; lf.form = ''; render(); });
  const fo = m.querySelector('#lf-form'); if (fo) fo.addEventListener('change', () => { lf.form = fo.value; render(); });
  const na = m.querySelector('#lf-nat'); if (na) na.addEventListener('change', () => { lf.nat = na.value; render(); });
  const rs = m.querySelector('#lf-reset'); if (rs) rs.onclick = () => { lf.client = ''; lf.form = ''; render(); };
  const bx = m.querySelector('#b-expl'); if (bx) bx.onclick = exportL;
  lgBind(m); // patch55
}
const LG_DEF = {vol: 15, hotel: 10, resto: 7, fourPrep: 7, fourExp: 5, recep: 2, reconf: 2, effectif: 1, billet: 3, fact: 3};
const LG_NEED = [['hotel', '🏨', 'Hôtel'], ['vol', '🧳', 'Déplacement'], ['four', '📦', 'Fournitures'], ['autre', '📝', 'Autre']];
const LG_ICO = {hotel: '🏨', vol: '✈️', resto: '🍽', four: '📦', exp: '🚚', fact: '🧾', autre: '📝', besoins: '❔', annul: '🚫'};
const LG_ACT = [['hotel', '🏨 Hôtels'], ['vol', '🧳 Déplacements'], ['resto', '🍽 Traiteurs'], ['four', '📦 Fournitures'], ['exp', '🚚 FedEx']];
const LG_FOUR = ['Blocs-notes', 'Stylos', 'Chemises', 'Supports imprimés', 'Feuilles de présence', "Fiches d'évaluation", 'Badges', 'Marqueurs', 'Autres'];
const LG_MODES = ['Sur place', 'Remise en main propre', 'Expédition'];
const LG_OKH = ['Confirmée'], LG_OKV = ['Réservé', 'Billet transmis', 'Organisé'], LG_OKR = ['Confirmée', 'Réalisée'];
const LG_VILLES = ['Alger', 'Oran', 'Constantine', 'Annaba', 'Sétif', 'Béjaïa', 'Akbou', 'Tlemcen', 'Blida', 'Tizi Ouzou', 'Batna', 'Biskra', 'Ouargla', 'Hassi Messaoud', 'Ghardaïa', 'Skikda', 'Mostaganem', 'Chlef', 'Bordj Bou Arreridj', 'Jijel', 'Médéa', 'Boumerdès', 'Tipaza', 'Béchar', 'Adrar', 'Arzew', 'Sidi Bel Abbès', 'Tiaret', 'Djelfa', 'El Oued', 'Laghouat', 'Paris', 'Tunis', 'Dubaï'];
const LG_LOIN = ['Oran', 'Constantine', 'Annaba', 'Tlemcen', 'Ouargla', 'Hassi Messaoud', 'Ghardaïa', 'Béchar', 'Adrar', 'Batna', 'Biskra', 'Skikda', 'Mostaganem', 'Arzew', 'Sidi Bel Abbès', 'Tiaret', 'El Oued', 'Laghouat', 'Jijel', 'Paris', 'Tunis', 'Dubaï'];
const LG_ALGER = /bab ?ezzouar|cheraga|hydra|kouba|dely ?brahim|bir ?mourad|rouiba|ouled ?fayet|el ?biar|ben ?aknoun|evidencia|draria|said ?hamdine|hussein ?dey|bab ?el ?oued|mohammadia|baba ?hassen/;
let lgAct = '', lgMore = '', lgCal = 'mois', lgCalOff = 0, lgGrpF = '';
const lgT = () => ymd(today());
const lgOff = d => d.getDay() === 5 || d.getDay() === 6;
function lgBack(ds, n){ const d = pd(ds); if (!d) return ''; let k = +n || 0; while (k > 0){ d.setDate(d.getDate() - 1); if (!lgOff(d)) k--; } while (lgOff(d)) d.setDate(d.getDate() - 1); return ymd(d); }
function lgFwd(ds, n){ const d = pd(ds); if (!d) return ''; let k = +n || 0; while (k > 0){ d.setDate(d.getDate() + 1); if (!lgOff(d)) k--; } while (lgOff(d)) d.setDate(d.getDate() + 1); return ymd(d); }
function lgJo(ds){ const d = pd(ds), t = today(); if (!d) return null; if (d <= t) return Math.round((d - t) / 864e5); let n = 0; const x = new Date(t); while (x < d){ x.setDate(x.getDate() + 1); if (!lgOff(x)) n++; } return n; }
const lgAddD = (ds, n) => { const d = pd(ds); if (!d) return ''; d.setDate(d.getDate() + n); return ymd(d); };
const lgDc = ds => { const d = pd(ds); return d ? d.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}) : '—'; };
const lgW = t => ' ' + nrm(t).replace(/[^a-z0-9]+/g, ' ') + ' ';
function lgCity(txt){ const t = lgW(txt); for (const v of LG_VILLES){ if (t.includes(lgW(v))) return v; } return LG_ALGER.test(t) ? 'Alger' : ''; }
function lgCities(txt){ const t = lgW(txt); return LG_VILLES.filter(v => t.includes(lgW(v))); }
function lgClientCity(c){ const n = nrm(c); if (!n) return ''; const m = {}; for (const r of REF.contacts || []){ const k = nrm(r[0]); if (k && (k === n || k.includes(n) || n.includes(k))){ const v = lgCity(r[5]); if (v) m[v] = (m[v] || 0) + 1; } } return Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; }
const lgFormRow = s => s && s.formateur ? (REF.formateurs || []).find(f => sameTrainer(f[1], s.formateur)) || null : null;
const lgPhone = t => { let d = String(t || '').replace(/[^\d+]/g, ''); if (d.startsWith('00')) d = '+' + d.slice(2); if (/^0\d{8,9}$/.test(d)) d = '+213' + d.slice(1); return d; };
const lgDoc = id => L.find(x => x.id === id) || null;
function lgCfg(){ const d = lgDoc('LG-CFG') || {}, o = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}; return {delais: {...LG_DEF, ...o(d.delais)}, papier: Array.isArray(d.papier) ? d.papier : [], rappels: o(d.rappels), ech: o(d.ech), faits: o(d.faits)}; }
function lgByF(){ const by = {}; for (const o of L.map(norm)) if (o.formation && RUBS[o.rub]) (by[o.formation] ||= []).push(o); return by; }
function lgCtx(s){
  const b = lgDoc('LB-' + s.id) || {}, fr = lgFormRow(s);
  const ville = b.ville || lgCity(s.lieu) || lgClientCity(s.client), fvs = fr ? lgCities(fr[4]) : [], home = fvs.length ? fvs : ['Alger'];
  return {ville, home, away: !!ville && !home.includes(ville), atEvid: /evidencia/i.test(s.lieu || ''), fr};
}
function lgProp(s){
  const c = lgCtx(s), loin = c.away && (LG_LOIN.includes(c.ville) || c.home.some(v => LG_LOIN.includes(v)));
  const why = [];
  if (!c.ville) why.push('ville de la formation non trouvée : hôtel à préciser');
  else if (c.away) why.push(`intervenant basé à ${c.home.join(' / ')}${c.fr ? '' : ' (par défaut)'}, formation à ${c.ville}`);
  else why.push(`intervenant et formation à ${c.ville}`);
  return {hotel: !c.ville ? 'À confirmer' : c.away ? 'Oui' : 'Non', vol: !c.ville ? 'À confirmer' : c.away ? 'Oui' : 'Non', resto: 'Non', four: 'Oui', autre: 'Non', autreTxt: '',
    mode: c.atEvid ? 'Sur place' : (c.ville && c.ville !== 'Alger' ? 'Expédition' : 'Remise en main propre'), why: why.join(' · '), ville: c.ville};
}
function lgNeed(s){
  const p = lgProp(s), b = lgDoc('LB-' + s.id), f = lgDoc('LF-' + s.id), r = {...p, prop: !b};
  if (b) for (const k of ['hotel', 'vol', 'resto', 'four', 'autre']) if (NEC.includes(b[k])) r[k] = b[k];
  if (b && b.autreTxt) r.autreTxt = b.autreTxt;
  { const M = loLire(s.id); for (const k of LO_AV) if (M[k] && ['fait', 'na'].includes(M[k].e)) r[k] = 'Non'; } // déjà réglé dans la checklist
  r.mode = (f && LG_MODES.includes(f.mode)) ? f.mode : (b && LG_MODES.includes(b.mode)) ? b.mode : p.mode;
  return r;
}
function lgFourDoc(s){
  const f = lgDoc('LF-' + s.id), nb = +s.nbapp || 0, j = spanDays(s.debut, s.fin) || 1;
  const def = {'Blocs-notes': nb, Stylos: nb, Chemises: nb, 'Supports imprimés': nb, 'Feuilles de présence': j, "Fiches d'évaluation": nb, Badges: nb, Marqueurs: 4, Autres: 0};
  const items = (f && Array.isArray(f.items) && f.items.length) ? f.items.map(i => ({n: String(i.n || ''), q: num(i.q) ?? 0, qp: num(i.qp) ?? 0, qe: num(i.qe) ?? 0})) : LG_FOUR.map(n => ({n, q: def[n] || 0, qp: 0, qe: 0}));
  return {items, nbOk: !!nb || !!f, saved: !!f};
}
const lgFourPrep = s => { const F = lgFourDoc(s), it = F.items.filter(i => i.q > 0); return F.nbOk && it.length > 0 && it.every(i => i.qp >= i.q); };
const lgSessOn = s => !['Annulée', 'Reportée', 'Clôturée'].includes(etat(s));
const lgWin = () => { const T = lgT(); return S.filter(s => s.debut && (s.fin || s.debut) >= T && s.debut <= lgAddD(T, 60) && lgSessOn(s)).sort((a, b) => a.debut.localeCompare(b.debut)); };
function lgItems(){
  const T = lgT(), cfg = lgCfg(), D = cfg.delais, out = [], by = lgByF();
  const add = x => { x.ech0 = x.ech; if (cfg.ech[x.k]) x.ech = cfg.ech[x.k]; if (cfg.rappels[x.k] && cfg.rappels[x.k] > T) x.snz = cfg.rappels[x.k]; out.push(x); };
  const add0 = add;
  for (const s of lgWin()){
    if (s.logist === 'Oui') continue; // logistique déjà validée dans la fiche : rien à faire
    const nd = lgNeed(s), docs = by[s.id] || [], jo = lgJo(s.debut), near = jo !== null && jo <= 2;
    const live = r => docs.filter(o => o.rub === r && !DEAD.includes(o.statut) && o.nec !== 'Non');
    const base = {sid: s.id, client: s.client, sub: `${s.client} · ${s.titre}`, deb: s.debut, ville: nd.ville};
    // Formation déjà commencée : plus de carte « à réserver / préparer » (trop tard, et souvent réglé hors application) ; les suivis restent.
    const add = x => (s.debut <= T && /^(h|v|vm|r|fp|fe|a|n):/.test(x.k)) ? null : add0(x);
    const dch = o => o.sdeb && o.sdeb !== s.debut;
    const crit = x => { if (near && !x.risk){ x.risk = 1; x.why = 'la formation commence ' + (jo <= 0 ? "aujourd'hui" : jo === 1 ? 'demain' : 'dans 2 jours ouvrés'); } return x; };
    if (nd.hotel === 'Oui'){
      const H = live('hotel'), todo = H.find(o => o.statut === 'À réserver');
      if (!H.length || todo) add(crit({...base, k: 'h:' + s.id, cat: 'hotel', t: "Réserver l'hôtel" + (s.formateur ? ' · ' + s.formateur : '') + (nd.ville ? ' · ' + nd.ville : ''), ech: lgBack(s.debut, D.hotel), col: 'todo', doc: todo?.id || '', acts: ['res']}));
      for (const o of H){
        if (dch(o) && o.statut !== 'À réserver') add({...base, k: 'hd:' + o.id, cat: 'hotel', t: `Dates modifiées : revoir l'hôtel ${o.hotel || ''}`, why: `formation déplacée du ${fd(o.sdeb)} au ${fd(s.debut)}`, ech: T, col: 'todo', risk: 1, doc: o.id, presta: o.hotel, acts: ['revu', 'contact']});
        else if (['Réservation demandée', 'En attente de confirmation'].includes(o.statut)) add(crit({...base, k: 'hw:' + o.id, cat: 'hotel', t: `Confirmation de l'hôtel attendue · ${o.hotel || 'hôtel'}`, ech: lgBack(s.debut, 3), col: 'att', doc: o.id, presta: o.hotel, acts: ['conf', 'contact']}));
        else if (o.statut === 'Confirmée' && !o.reconf && jo !== null && jo >= 0) add({...base, k: 'hr:' + o.id, cat: 'hotel', t: `Reconfirmer l'hôtel ${o.hotel || ''}`, ech: lgBack(o.date || s.debut, D.reconf), col: 'todo', doc: o.id, presta: o.hotel, acts: ['reconf', 'contact']});
      }
    }
    if (nd.vol === 'Oui'){ // patch56 : déplacements aller / retour
      const V = live('vol'), who = s.formateur ? ' · ' + s.formateur : '';
      if (!V.length){ const t = lgTripProp(s, nd), need = LG_LEGS.filter(L => t['mode' + L] === 'avion'), tbd = LG_LEGS.filter(L => t['mode' + L] === 'tbd');
        if (need.length) add(crit({...base, k: 'v:' + s.id, cat: 'vol', t: "Réserver le billet d'avion " + lgLegTxt(need) + who, ech: lgBack(s.debut, D.vol), col: 'todo', doc: '', acts: ['res']}));
        if (tbd.length) add({...base, k: 'vm:' + s.id, cat: 'vol', t: 'Préciser le déplacement ' + lgLegTxt(tbd) + who, why: nd.why, ech: lgBack(s.debut, D.vol), col: 'todo', doc: '', acts: ['trip']});
      }
      for (const o of V){
        const t = lgTrip(o), iv = (o.interv || s.formateur) ? ' · ' + (o.interv || s.formateur) : '', of = a => LG_LEGS.filter(L => lgLegAct(t, L) === a);
        const res = of('res'), opt = of('opt'), tx = of('tx'), tbd = of('tbd'), booked = LG_LEGS.some(L => t['mode' + L] === 'avion' && ['Réservé', 'Billet transmis'].includes(t[L + '_st']));
        if (dch(o) && booked){ add({...base, k: 'vd:' + o.id, cat: 'vol', t: 'Dates modifiées : revoir le billet ' + (o.compagnie || ''), why: `formation déplacée du ${fd(o.sdeb)} au ${fd(s.debut)}`, ech: T, col: 'todo', risk: 1, doc: o.id, presta: o.compagnie, acts: ['revu', 'trip']}); continue; }
        if (res.length) add(crit({...base, k: 'v:' + o.id, cat: 'vol', t: lgResTxt(t, res) + iv, ech: lgBack(s.debut, D.vol), col: 'todo', doc: o.id, acts: ['res']}));
        if (tbd.length) add({...base, k: 'vm:' + o.id, cat: 'vol', t: 'Préciser le déplacement ' + lgLegTxt(tbd) + iv, ech: lgBack(s.debut, D.vol), col: 'todo', doc: o.id, acts: ['trip']});
        if (opt.length) add(crit({...base, k: 'vw:' + o.id, cat: 'vol', t: `Option à confirmer (${lgLegTxt(opt)}) · ${o.compagnie || 'vol'}`, ech: lgBack(s.debut, Math.max(3, D.vol - 5)), col: 'att', doc: o.id, presta: o.compagnie, acts: ['conf', 'trip']}));
        if (tx.length) add({...base, k: 'vt:' + o.id, cat: 'vol', t: `Transmettre le billet ${lgLegTxt(tx)} à l'intervenant` + iv, ech: lgBack(s.debut, D.billet), col: 'todo', doc: o.id, acts: ['billet']});
      }
    }
    { // patch57 : restauration seulement si des prestations sont cochées ; une carte par réservation (jamais par repas)
      for (const o of live('resto').filter(o => lgRestoN(o) > 0)){
        const lib = `${o.traiteur || 'traiteur à choisir'} · ${lgRestoTxt(o)}`;
        if (dch(o) && o.statut !== 'À réserver') add({...base, k: 'rd:' + o.id, cat: 'resto', t: `Dates modifiées : prévenir ${o.traiteur || 'le traiteur'}`, why: `formation déplacée du ${fd(o.sdeb)} au ${fd(s.debut)}`, ech: T, col: 'todo', risk: 1, doc: o.id, presta: o.traiteur, acts: ['revu', 'res', 'contact']});
        else if (o.statut === 'À réserver') add(crit({...base, k: 'r:' + o.id, cat: 'resto', t: 'Réserver la restauration · ' + lib, ech: lgBack(s.debut, D.resto), col: 'todo', doc: o.id, presta: o.traiteur, acts: ['res', 'contact']}));
        else if (o.statut === 'En attente de confirmation') add(crit({...base, k: 'rw:' + o.id, cat: 'resto', t: `Confirmation du traiteur attendue · ${o.traiteur || 'traiteur'}`, ech: lgBack(s.debut, 3), col: 'att', doc: o.id, presta: o.traiteur, acts: ['conf', 'contact']}));
        else if (o.statut === 'Confirmée' && !o.effOk && jo !== null && jo >= 0) add({...base, k: 're:' + o.id, cat: 'resto', t: `Confirmer l'effectif final · ${o.traiteur || 'traiteur'} · ${lgRestoTot(lgResto(o, s))} personnes prévues`, ech: lgBack(s.debut, D.effectif), col: 'todo', doc: o.id, presta: o.traiteur, acts: ['eff', 'contact']});
      }
    }
    if (nd.four === 'Oui'){
      const prep = lgFourPrep(s), X = docs.filter(o => o.rub === 'exp' && (o.natures || []).includes('Fournitures')).sort((a, b) => (b.date || '').localeCompare(a.date || '')), x = X[0];
      if (!prep) add(crit({...base, k: 'fp:' + s.id, cat: 'four', t: 'Préparer les fournitures' + (s.nbapp ? ` · ${s.nbapp} apprenants` : " · nombre d'apprenants à confirmer"), ech: lgBack(s.debut, D.fourPrep), col: 'todo', acts: ['four', 'fourok']}));
      if (nd.mode === 'Expédition'){
        if (!x || ['À préparer', 'Prêt à expédier'].includes(x.statut)) add(crit({...base, k: 'fe:' + s.id, cat: 'four', t: 'Expédier les fournitures' + (nd.ville ? ' vers ' + nd.ville : ''), ech: lgBack(s.debut, D.fourExp), col: 'todo', doc: x?.id || '', acts: ['ship']}));
        else if (['Expédié', 'En transit'].includes(x.statut)) add(crit({...base, k: 'fw:' + x.id, cat: 'exp', t: 'Colis de fournitures en route' + (x.suivi ? ' · suivi ' + x.suivi : ''), ech: lgBack(s.debut, D.recep), col: 'att', doc: x.id, acts: ['livre', 'suivi']}));
        else if (x.statut === 'Incident') add({...base, k: 'fi:' + x.id, cat: 'exp', t: 'Incident sur le colis de fournitures', ech: T, col: 'todo', risk: 1, doc: x.id, acts: ['livre', 'open']});
      }
    }
    if (nd.autre === 'Oui' && !cfg.faits['a:' + s.id]) add(crit({...base, k: 'a:' + s.id, cat: 'autre', t: 'Autre besoin : ' + (nd.autreTxt || 'à préciser'), ech: lgBack(s.debut, D.resto), col: 'todo', acts: ['done']}));
    const aC = LG_NEED.filter(([k]) => nd[k] === 'À confirmer').map(n => n[2].toLowerCase());
    if (aC.length) add(crit({...base, k: 'n:' + s.id, cat: 'besoins', t: 'Préciser les besoins : ' + aC.join(', '), why: nd.why, ech: lgBack(s.debut, D.vol), col: 'todo', acts: ['besoins']}));
  }
  // Formations annulées : une seule carte pour prévenir les prestataires
  for (const s of S.filter(s => etat(s) === 'Annulée' && s.debut && s.debut >= lgAddD(T, -2))){
    const docs = (by[s.id] || []).filter(o => ['hotel', 'vol', 'resto'].includes(o.rub) && !DEAD.includes(o.statut) && o.statut !== 'À réserver' && o.nec !== 'Non' && (o.rub !== 'resto' || lgRestoN(o) > 0));
    if (docs.length) add({sid: s.id, client: s.client, sub: `${s.client} · ${s.titre}`, deb: s.debut, k: 'x:' + s.id, cat: 'annul', t: `Formation annulée : annuler ${docs.length} prestation${docs.length > 1 ? 's' : ''}`, why: docs.map(o => o.hotel || o.traiteur || o.compagnie || RUBS[o.rub]).join(', '), ech: T, col: 'todo', risk: 1, acts: ['cancelAll']});
  }
  // Factures originales : regroupées par client
  const FA = {}, nov = '2026-11-01';
  for (const f of lFacts()){
    const recent = (f.dateFact || '') >= nov || (f.sess || []).some(x => (x.debut || '') >= nov);
    if (!recent || f.x) continue;
    if (f.statut === 'À envoyer' || (cfg.papier.includes(f.client) && f.phys !== 'Non')){ const df = f.dateFact || (f.sess || []).map(x => x.datefact).filter(Boolean).sort()[0] || T; (FA[f.client || '—'] ||= []).push({num: f.num, ech: lgFwd(df, D.fact)}); }
  }
  for (const [c, fs] of Object.entries(FA)) add({client: c, sub: fs.map(f => f.num).join(', '), k: 'fc:' + c, cat: 'fact', t: `Expédier ${fs.length > 1 ? fs.length + ' factures originales' : 'la facture originale'} · ${c}`, ech: fs.map(f => f.ech).sort()[0], col: 'todo', nums: fs.map(f => f.num), acts: ['shipFact']});
  // Envois en cours ou en incident (hors fournitures déjà suivies ci-dessus)
  const seen = new Set(out.map(x => x.doc).filter(Boolean));
  for (const o of L.map(norm).filter(o => o.rub === 'exp' && !seen.has(o.id))){
    const sd = sessOf(o.formation), ref = o.date || sd?.debut || '';
    const sub = [o.client, o.formation && sessLabel(o.formation)].filter(Boolean).join(' · ');
    if (['Expédié', 'En transit'].includes(o.statut) && ref >= lgAddD(T, -30)) add({sid: o.formation || '', client: o.client, sub, k: 'xw:' + o.id, cat: 'exp', t: `Envoi en route : ${lLabel(o)}${o.suivi ? ' · suivi ' + o.suivi : ''}`, ech: lgFwd(o.date || T, 3), col: 'att', doc: o.id, acts: ['livre', 'suivi']});
    else if (o.statut === 'Incident' && ref >= lgAddD(T, -60)) add({sid: o.formation || '', client: o.client, sub, k: 'xi:' + o.id, cat: 'exp', t: "Incident d'expédition : " + lLabel(o), ech: T, col: 'todo', risk: 1, doc: o.id, acts: ['open']});
    else if (['À préparer', 'Prêt à expédier'].includes(o.statut) && ref >= '2026-11-01') add({sid: o.formation || '', client: o.client, sub, k: 'xe:' + o.id, cat: 'exp', t: 'Expédier : ' + lLabel(o), ech: o.date && o.date > T ? o.date : T, col: 'todo', doc: o.id, acts: ['suivi', 'open']});
  }
  return out;
}
function lgSplit(items){
  const T = lgT(), W = lgAddD(T, 7), c = {jour: [], sem: [], att: [], later: [], snz: []};
  for (const x of items){
    if (x.snz){ c.snz.push(x); continue; }
    if (x.risk || x.ech <= T){ if (x.col === 'att' && !x.risk){ x.risk = 1; x.why = x.why || 'aucune réponse à la date prévue'; } c.jour.push(x); }
    else if (x.col === 'att') c.att.push(x);
    else if (x.ech <= W) c.sem.push(x);
    else c.later.push(x);
  }
  const o = (a, b) => (b.risk || 0) - (a.risk || 0) || String(a.ech).localeCompare(String(b.ech)) || String(a.deb || '').localeCompare(String(b.deb || ''));
  for (const k of Object.keys(c)) c[k].sort(o);
  return c;
}
function lgDone(){
  const T = lgT(), out = [], by = lgByF(), cfg = lgCfg();
  for (const s of S.filter(s => s.debut && (s.fin || s.debut) >= lgAddD(T, -30) && s.debut <= lgAddD(T, 60))){
    for (const o of by[s.id] || []){
      const ok = o.rub === 'hotel' ? LG_OKH.includes(o.statut) : o.rub === 'vol' ? LG_OKV.includes(o.statut) : o.rub === 'resto' ? LG_OKR.includes(o.statut) : o.rub === 'exp' ? o.statut === 'Livré' : false;
      if (ok) out.push({cat: o.rub, t: `${lLabel(o)} : ${o.statut.toLowerCase()}`, sub: `${s.client} · ${s.titre}`, client: s.client, deb: s.debut, doc: o.id});
    }
    if (lgDoc('LF-' + s.id) && lgFourPrep(s)) out.push({cat: 'four', t: 'Fournitures préparées', sub: `${s.client} · ${s.titre}`, client: s.client, deb: s.debut, sid: s.id});
    if (cfg.faits['a:' + s.id]) out.push({cat: 'autre', t: 'Autre besoin traité', sub: `${s.client} · ${s.titre}`, client: s.client, deb: s.debut, sid: s.id});
  }
  return out.sort((a, b) => String(b.deb).localeCompare(String(a.deb)));
}
function lgReady(s){
  if (!s) return {etat: 'na', n: 0, ok: 0, det: []};
  if (s.logist === 'Oui') return {etat: 'pret', n: 0, ok: 0, det: [], val: 1};
  const nd = lgNeed(s), docs = lgByF()[s.id] || [], det = [], cfg = lgCfg();
  const live = r => docs.filter(o => o.rub === r && !DEAD.includes(o.statut) && o.nec !== 'Non');
  const chk = (k, lib, ok) => det.push([k, lib, ok]);
  if (nd.hotel === 'Oui'){ const H = live('hotel'); chk('hotel', 'Hôtel', H.length > 0 && H.every(o => LG_OKH.includes(o.statut))); }
  if (nd.vol === 'Oui'){ const TR = lgTripsOf(s); chk('vol', 'Déplacements', TR.every(lgTripOk)); }
  { const R = live('resto').filter(o => lgRestoN(o) > 0); if (R.length) chk('resto', 'Restauration', R.every(o => LG_OKR.includes(o.statut))); } // patch57
  if (nd.four === 'Oui'){ const x = docs.filter(o => o.rub === 'exp' && (o.natures || []).includes('Fournitures'))[0]; chk('four', nd.mode === 'Expédition' ? 'Fournitures (préparées et livrées)' : 'Fournitures préparées', lgFourPrep(s) && (nd.mode !== 'Expédition' || x?.statut === 'Livré')); }
  if (nd.autre === 'Oui') chk('autre', 'Autre : ' + (nd.autreTxt || 'à préciser'), !!cfg.faits['a:' + s.id]);
  for (const [k, , lib] of LG_NEED) if (nd[k] === 'À confirmer') chk(k, lib + ' : besoin à préciser', false);
  const ok = det.filter(d => d[2]).length, n = det.length, jo = lgJo(s.debut);
  return {etat: !n ? 'na' : ok === n ? 'pret' : (jo !== null && jo <= 2 ? 'risque' : 'cours'), n, ok, det, nd};
}
const lgPill = r => r.etat === 'pret' ? `<span class="pill p-g">✓ Prête${r.val ? ' (validée)' : ''}</span>` : r.etat === 'risque' ? `<span class="pill p-r">⚠ À risque · ${r.ok}/${r.n}</span>` : r.etat === 'cours' ? `<span class="pill p-s">En cours · ${r.ok}/${r.n}</span>` : '<span class="pill p-x">Aucun besoin</span>';
const lgPRow = name => (REF.prestataires || []).find(r => nrm(r[0]) === nrm(name)) || null;
function lgContact(name){
  const r = lgPRow(name); if (!r) return '';
  const tel = lgPhone(r[2]), ml = r[3], wa = tel.replace(/^\+/, '');
  return `${tel ? `<a class="btn alt sm" href="tel:${esc(tel)}" title="Appeler ${esc(r[1] || r[0])}">📞</a><a class="btn alt sm" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" title="WhatsApp">💬</a>` : ''}${ml ? `<a class="btn alt sm" href="mailto:${esc(ml)}" title="E-mail">✉️</a>` : ''}<button type="button" class="btn alt sm" data-lgcopy="${esc(r.slice(0, 5).filter(Boolean).join(' · '))}" title="Copier les coordonnées">📋</button>`;
}
function lgFilter(x){
  if (lgAct && !(x.cat === lgAct || (lgAct === 'exp' && ['exp', 'fact'].includes(x.cat)))) return false;
  if (lf.client && x.client !== lf.client) return false;
  if (lf.form && x.sid !== lf.form) return false;
  if (lgGrpF && !lgGrpF.split(',').includes(x.k)) return false;
  if (lf.q && !nrm([x.t, x.sub, x.why, x.presta, x.ville].join(' ')).includes(nrm(lf.q))) return false;
  return true;
}
const lgDl = x => x.col === 'att' ? `réponse attendue avant le ${lgDc(x.ech)}` : x.ech < lgT() ? `prévu le ${lgDc(x.ech)}` : x.ech === lgT() ? "aujourd'hui" : `à faire avant le ${lgDc(x.ech)}`;
function lgBtns(x){
  const k = esc(x.k), B = (a, t, cls = 'alt', ti = '') => `<button type="button" class="btn ${cls} sm" data-lga="${a}" data-k="${k}"${ti ? ` title="${esc(ti)}" aria-label="${esc(ti)}"` : ''}>${t}</button>`, b = [];
  for (const a of x.acts || []){
    if (a === 'res') b.push(B('res', 'Réserver', ''));
    if (a === 'trip') b.push(B('trip', 'Choisir le mode', ''));
    if (a === 'conf') b.push(B('conf', '✓ Confirmé', ''));
    if (a === 'contact' && x.presta) b.push(lgContact(x.presta));
    if (a === 'reconf') b.push(B('reconf', '✓ Reconfirmé', ''));
    if (a === 'billet'){ const s = sessOf(x.sid), ml = lgFormRow(s)?.[3]; if (ml) b.push(`<a class="btn alt sm" href="mailto:${esc(ml)}?subject=${encodeURIComponent("Votre billet d'avion · " + (s?.titre || ''))}" target="_blank" rel="noopener">✉️ E-mail à l'intervenant</a>`); b.push(B('billet', '✓ Billet transmis', '')); }
    if (a === 'eff') b.push(B('eff', "Confirmer l'effectif", ''));
    if (a === 'four') b.push(B('four', 'Ouvrir la liste', ''));
    if (a === 'fourok') b.push(B('fourok', '✓ Tout préparé'));
    if (a === 'ship') b.push(B('ship', 'Expédier', ''));
    if (a === 'shipFact') b.push(B('shipFact', 'Expédier en un seul envoi', ''));
    if (a === 'livre') b.push(B('livre', '✓ Livré', ''));
    if (a === 'suivi') b.push(B('suivi', 'N° de suivi'));
    if (a === 'revu') b.push(B('revu', "✓ C'est revu", ''));
    if (a === 'done') b.push(B('done', '✓ Terminé', ''));
    if (a === 'besoins') b.push(B('besoins', 'Préciser', ''));
    if (a === 'cancelAll') b.push(B('cancelAll', 'Tout marquer annulé', ''));
    if (a === 'open') b.push(B('open', 'Ouvrir'));
  }
  if (x.doc && !(x.acts || []).includes('open')) b.push(B('open', '📎', 'alt', 'Fiche complète et pièces jointes'));
  b.push(B('snz', '⏰', 'alt', "Reporter le rappel ou modifier l'échéance"));
  return b.join('');
}
const lgCard = x => `<div class="lgc ${x.risk ? 'rk' : x.col === 'att' ? 'at' : x.ech <= lgT() ? 'td' : ''}" data-card="${esc(x.k)}"><div class="lgl"><span class="lgi" aria-hidden="true">${LG_ICO[x.cat] || '•'}</span><b>${esc(x.t)}</b>${x.risk ? ' <span class="pill p-r">Risque</span>' : ''}<span class="note">${x.sub ? esc(x.sub) + ' · ' : ''}${esc(lgDl(x))}${x.why ? ' · ' + esc(x.why) : ''}${x.snz ? ' · rappel le ' + esc(lgDc(x.snz)) : ''}</span></div><div class="lgb">${lgBtns(x)}</div></div>`;
function lgGroupKey(x){
  const a = x.acts?.[0];
  if (a === 'res' && (x.cat === 'hotel' || x.cat === 'vol')) return x.cat + '|res|' + (x.ville || '');
  if (a === 'res' && x.cat === 'resto') return 'resto|res';
  if (x.k.startsWith('fp:')) return 'four|prep';
  if (x.k.startsWith('fe:')) return 'four|ship';
  if (x.presta) return x.cat + '|p|' + nrm(x.presta);
  return x.k;
}
function lgGLib(g, xs){
  if (g === 'resto|res') return `${xs.length} traiteurs à réserver : un seul appel si c'est le même prestataire`;
  if (g === 'four|prep') return `Préparer les fournitures de ${xs.length} formations en une fois`;
  if (g === 'four|ship') return `${xs.length} colis de fournitures à expédier : un seul enlèvement FedEx`;
  if (g.includes('|res|')) return `${xs.length} ${xs[0].cat === 'hotel' ? 'hôtels' : 'billets'} à réserver${xs[0].ville ? ' · ' + xs[0].ville : ''} : une seule demande`;
  return `${xs.length} actions avec ${xs[0].presta}`;
}
function lgGroups(list){
  const m = new Map(); for (const x of list){ const g = lgGroupKey(x); m.set(g, [...(m.get(g) || []), x]); }
  return [...m.entries()].map(([g, xs]) => xs.length < 2 ? lgCard(xs[0]) : `<details class="lgg ${xs.some(x => x.risk) ? 'rk' : ''}" open><summary><span class="lgi" aria-hidden="true">${LG_ICO[xs[0].cat] || '•'}</span><b>${esc(lgGLib(g, xs))}</b> <span class="note">· regroupées</span></summary>${xs.map(lgCard).join('')}</details>`).join('');
}
function lgBySess(list){
  const m = new Map(); for (const x of list){ const g = x.sid || x.k; m.set(g, [...(m.get(g) || []), x]); }
  return [...m.entries()].map(([g, xs]) => { const s = sessOf(g); return s && xs.length > 1 ? `<details class="lgg" open><summary><b>${esc(s.client)} · ${esc(s.titre)}</b> <span class="note">· début ${esc(lgDc(s.debut))} · ${xs.length} actions</span></summary>${xs.map(lgCard).join('')}</details>` : xs.map(lgCard).join(''); }).join('');
}
function lgMa(){
  const items = lgItems(), all = items.filter(lgFilter), C = lgSplit(all);
  const done = lgDone().filter(x => (!lf.client || x.client === lf.client) && (!lgAct || x.cat === lgAct) && (!lf.q || nrm(x.t + ' ' + x.sub).includes(nrm(lf.q))));
  const cnt = k => items.filter(x => (x.cat === k || (k === 'exp' && x.cat === 'fact')) && !x.snz && (!lf.client || x.client === lf.client)).length;
  const bar = `<div class="lgbar"><input id="lq" type="search" placeholder="🔍 Rechercher (formation, client, hôtel, n° de suivi…)" value="${esc(lf.q)}" style="flex:1;min-width:220px" aria-label="Recherche rapide">
   <button class="chipf ${!lgAct ? 'on' : ''}" data-lgact="">Tout</button>${LG_ACT.map(([k, l]) => `<button class="chipf ${lgAct === k ? 'on' : ''}" data-lgact="${k}">${l} <b>${cnt(k)}</b></button>`).join('')}
   ${lgGrpF ? '<button class="btn alt sm" data-lgga="">Retirer le regroupement</button>' : ''}</div>`;
  // Regroupements possibles sur les 14 prochains jours (même ville, même prestataire, même client)
  const H = items.filter(x => !x.snz && x.ech <= lgAddD(lgT(), 14) && (!lf.client || x.client === lf.client)), hints = [], gm = new Map();
  for (const x of H){ const g = lgGroupKey(x); if (g !== x.k) gm.set(g, [...(gm.get(g) || []), x]); }
  for (const [g, xs] of gm) if (xs.length >= 2) hints.push([xs.map(x => x.k).join(','), lgGLib(g, xs)]);
  for (const x of H.filter(x => x.cat === 'fact' && x.nums?.length > 1)) hints.push([x.k, `${x.nums.length} factures pour ${x.client} : un seul pli`]);
  const nR = items.filter(x => x.risk && !x.snz && (!lf.client || x.client === lf.client)).length;
  const head = nR ? `<div class="lgrisk" role="status"><b>⚠ ${nR} situation${nR > 1 ? 's' : ''} à risque</b> · une formation peut être compromise : ${nR > 1 ? 'elles sont' : 'elle est'} en tête de « À faire aujourd'hui ».</div>` : '';
  const col = (cls, t, sub, n, body) => `<section class="lgcol ${cls}"><h3>${t} <span class="n">${n}</span></h3><p class="note">${sub}</p>${body || '<p class="note lgempty">Rien pour le moment.</p>'}</section>`;
  const rs = lgWin().filter(s => !lf.client || s.client === lf.client).slice(0, 40).map(s => [s, lgReady(s)]);
  return `${head}${bar}${hints.length ? `<div class="lgbar lghint"><span class="note">💡 À regrouper :</span>${hints.slice(0, 6).map(([ks, l]) => `<button class="chipf ${lgGrpF === ks ? 'on' : ''}" data-lgga="${esc(ks)}">${esc(l)}</button>`).join('')}</div>` : ''}
  <div class="lgcols">
   ${col('c1', "À faire aujourd'hui", 'Échéance du jour ou dépassée, et vrais risques', C.jour.length, lgGroups(C.jour))}
   ${col('c2', 'À anticiper cette semaine', 'Les 7 prochains jours, par formation', C.sem.length, lgBySess(C.sem))}
   ${col('c3', 'En attente', 'Confirmation ou réception attendue', C.att.length, C.att.map(lgCard).join(''))}
   ${col('c4', 'Terminé', '30 derniers jours et formations à venir', done.length, done.length ? `<details class="lgdone"><summary>Voir les ${done.length} élément(s)</summary>${done.slice(0, 40).map(x => `<div class="lgc ok"><div class="lgl"><span class="lgi" aria-hidden="true">${LG_ICO[x.cat] || '✓'}</span><b>${esc(x.t)}</b><span class="note">${esc(x.sub)}</span></div></div>`).join('')}</details>` : '')}
  </div>
  <p class="note">${C.later.length ? `${C.later.length} action(s) plus lointaine(s) apparaîtront d'elles-mêmes au bon moment. ` : ''}${C.snz.length ? `${C.snz.length} rappel(s) reporté(s). ` : ''}Aucune alerte n'est envoyée pour ce qui est terminé.</p>
  <details class="box" ${lgMore === 'form' ? 'open' : ''} data-lgm="form"><summary><b>Formations à venir : état de préparation</b> <span class="note">· visible par la direction et l'équipe</span></summary>
   <div class="tbl"><table><thead><tr><th>Début</th><th>Formation</th><th class="hide-s">Lieu</th>${LG_NEED.map(n => `<th title="${esc(n[2])}">${n[1]}</th>`).join('')}<th>Préparation</th></tr></thead><tbody>
   ${rs.map(([s, r]) => { const nd = lgNeed(s); return `<tr data-lgbes="${esc(s.id)}"><td data-sv="${(pd(s.debut) || 0).valueOf()}">${fd(s.debut)}</td><td><b>${esc(s.client)}</b><div class="note">${esc(s.titre)}</div></td><td class="hide-s">${esc(nd.ville || '—')}<div class="note">${esc(nd.mode)}</div></td>${LG_NEED.map(([k]) => { const d = r.det.find(x => x[0] === k); return `<td class="lgn">${s.logist === 'Oui' ? '<span class="lgok">✓</span>' : nd[k] === 'Non' ? '<span class="note">—</span>' : d ? (d[2] ? '<span class="lgok">✓</span>' : nd[k] === 'À confirmer' ? '<span class="lgq">?</span>' : '<span class="lgw">⏳</span>') : '<span class="note">—</span>'}</td>`; }).join('')}<td>${lgPill(r)}${nd.prop && s.logist !== 'Oui' ? '<div class="note">besoins proposés</div>' : ''}</td></tr>`; }).join('') || `<tr><td colspan="${4 + LG_NEED.length}" class="empty">Aucune formation dans les 60 prochains jours.</td></tr>`}</tbody></table></div>
   <p class="note">Cliquez sur une ligne pour corriger les besoins. « — » = non requis, ⏳ = en cours, ✓ = confirmé, ? = à préciser.</p></details>
  <details class="box" ${lgMore.startsWith('plus') ? 'open' : ''} data-lgm="plus"><summary><b>Plus de vues</b> <span class="note">· calendrier, toutes les actions, historique${ROLE?.adm ? ', réglages' : ''}</span></summary>${lgPlus(items, done)}</details>`;
}
function lgPlus(items, done){
  const tab = lgMore.startsWith('plus:') ? lgMore.slice(5) : 'cal';
  const tabs = `<div class="lgbar">${[['cal', '📅 Calendrier'], ['all', 'Toutes les actions'], ['hist', 'Historique']].map(([k, l]) => `<button class="chipf ${tab === k ? 'on' : ''}" data-lgplus="${k}">${l}</button>`).join('')}${ROLE?.adm ? '<button class="btn alt sm" data-lga="cfg" data-k="" style="margin-left:auto">⚙ Réglages logistiques</button>' : ''}</div>`;
  if (tab === 'all'){
    const xs = items.filter(lgFilter).sort((a, b) => String(a.ech).localeCompare(String(b.ech)));
    const cat = x => x.cat === 'fact' ? 'Facture' : x.cat === 'besoins' ? 'Besoins' : x.cat === 'annul' ? 'Annulation' : (LG_NEED.find(n => n[0] === x.cat)?.[2] || (x.cat === 'exp' ? 'Expédition' : x.cat));
    return tabs + `<div class="tbl"><table><thead><tr><th>Échéance</th><th>Activité</th><th>Action</th><th>Formation</th><th>État</th></tr></thead><tbody>${xs.map(x => `<tr data-lgopen="${esc(x.k)}"><td data-sv="${(pd(x.ech) || 0).valueOf()}">${fd(x.ech)}</td><td>${LG_ICO[x.cat] || ''} ${esc(cat(x))}</td><td><b>${esc(x.t)}</b></td><td>${esc(x.sub || '')}</td><td>${x.snz ? '<span class="pill p-x">Rappel ' + esc(lgDc(x.snz)) + '</span>' : x.risk ? '<span class="pill p-r">Risque</span>' : x.col === 'att' ? '<span class="pill p-s">En attente</span>' : x.ech <= lgT() ? '<span class="pill p-o">À faire</span>' : '<span class="pill p-u">À venir</span>'}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Aucune action.</td></tr>'}</tbody></table></div>`;
  }
  if (tab === 'hist') return tabs + `<div class="tbl"><table><thead><tr><th>Formation</th><th>Élément</th><th>Début</th></tr></thead><tbody>${done.map(x => `<tr${x.doc ? ` data-openl="${esc(x.doc)}"` : ''}><td>${esc(x.sub)}</td><td>${LG_ICO[x.cat] || ''} ${esc(x.t)}</td><td data-sv="${(pd(x.deb) || 0).valueOf()}">${fd(x.deb)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Rien de terminé sur la période.</td></tr>'}</tbody></table></div>`;
  return tabs + lgCalHtml(items.filter(lgFilter));
}
function lgCalHtml(items){
  const T = today(), base = new Date(T);
  let d0, d1, title;
  if (lgCal === 'jour'){ base.setDate(base.getDate() + lgCalOff); d0 = new Date(base); d1 = new Date(base); title = base.toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}); }
  else if (lgCal === 'semaine'){ base.setDate(base.getDate() + lgCalOff * 7 - base.getDay()); d0 = new Date(base); d1 = new Date(base); d1.setDate(d1.getDate() + 6); title = 'Semaine du ' + d0.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}); }
  else { base.setDate(1); base.setMonth(base.getMonth() + lgCalOff); d0 = new Date(base); d0.setDate(1 - d0.getDay()); d1 = new Date(base.getFullYear(), base.getMonth() + 1, 0); d1.setDate(d1.getDate() + (6 - d1.getDay())); title = base.toLocaleDateString('fr-FR', {month: 'long', year: 'numeric'}); }
  const dl = []; for (const x = new Date(d0); x <= d1; x.setDate(x.getDate() + 1)) dl.push(ymd(x));
  const F = S.filter(s => s.debut && lgSessOn(s) && s.debut <= dl[dl.length - 1] && (s.fin || s.debut) >= dl[0] && (!lf.client || s.client === lf.client));
  const cell = ds => { const fs = F.filter(s => s.debut <= ds && (s.fin || s.debut) >= ds), xs = items.filter(x => !x.snz && x.ech === ds);
    return `<div class="lgcd ${ds === ymd(T) ? 'td' : ''} ${lgCal === 'mois' && pd(ds).getMonth() !== base.getMonth() ? 'out' : ''} ${lgOff(pd(ds)) ? 'we' : ''}"><div class="lgcn">${lgCal === 'mois' ? pd(ds).getDate() : esc(lgDc(ds))}</div>${fs.map(s => `<button type="button" class="lgcf" data-lgbes="${esc(s.id)}" title="${esc(s.client + ' · ' + s.titre)}">${esc(s.client)}</button>`).join('')}${xs.map(x => `<button type="button" class="lgce ${x.risk ? 'rk' : ''}" data-lgopen="${esc(x.k)}" title="${esc(x.t + ' · ' + (x.sub || ''))}">${LG_ICO[x.cat] || '•'} ${esc(lgCal === 'mois' ? x.t.split(' · ')[0] : x.t)}</button>`).join('')}</div>`; };
  return `<div class="lgbar">${['jour', 'semaine', 'mois'].map(v => `<button class="chipf ${lgCal === v ? 'on' : ''}" data-lgcal="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}<button class="btn alt sm" data-lgcalo="-1" aria-label="Précédent">◀</button><b style="min-width:180px;text-align:center">${esc(title)}</b><button class="btn alt sm" data-lgcalo="1" aria-label="Suivant">▶</button><button class="btn alt sm" data-lgcalo="0">Aujourd'hui</button></div>
  <div class="lgcal ${lgCal}">${lgCal !== 'jour' ? ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'].map(j => `<div class="lgch">${j}</div>`).join('') : ''}${dl.map(cell).join('')}</div>
  <p class="note">Bandeaux bleu nuit = formations · pastilles = échéances logistiques (rouge = risque). Un clic ouvre la carte ou la formation.</p>`;
}
function lgFourTab(){
  const rs = lgWin().filter(s => s.logist !== 'Oui' && lgNeed(s).four === 'Oui' && (!lf.client || s.client === lf.client)), by = lgByF();
  return `<p class="note">Checklist par formation : quantités nécessaires (proposées d'après le nombre d'apprenants), préparées et expédiées. Un clic ouvre la liste.</p>
  <div class="tbl"><table><thead><tr><th>Début</th><th>Formation</th><th>Mode</th><th>Préparation</th><th>Expédition</th></tr></thead><tbody>${rs.map(s => { const F = lgFourDoc(s), it = F.items.filter(i => i.q > 0), p = it.filter(i => i.qp >= i.q).length, nd = lgNeed(s), x = (by[s.id] || []).find(o => o.rub === 'exp' && (o.natures || []).includes('Fournitures'));
    return `<tr data-lgfour="${esc(s.id)}"><td data-sv="${(pd(s.debut) || 0).valueOf()}">${fd(s.debut)}</td><td><b>${esc(s.client)}</b><div class="note">${esc(s.titre)}${s.nbapp ? ' · ' + esc(s.nbapp) + ' apprenants' : " · nombre d'apprenants à confirmer"}</div></td><td>${esc(nd.mode)}</td><td>${it.length && p === it.length && F.nbOk ? '<span class="pill p-g">✓ Prêtes</span>' : `<span class="pill p-o">${p}/${it.length} articles</span>`}</td><td>${nd.mode !== 'Expédition' ? '<span class="note">—</span>' : x ? stPill(x.statut) + (x.suivi ? `<div class="note">suivi ${esc(x.suivi)}</div>` : '') : '<span class="pill p-u">À expédier</span>'}</td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">Aucune formation à équiper dans les 60 prochains jours.</td></tr>'}</tbody></table></div>`;
}
const lgItem = k => lgItems().find(x => x.k === k);
function lgRaw(id){ const o = lgDoc(id); return o ? norm(o) : null; }
async function lgSet(id, patch){ const o = lgRaw(id); if (!o) return; await lgSaveDoc(id, {...o, ...patch}); }
async function lgDo(a, k){
  if (a === 'cfg') return lgCfgOpen();
  const x = lgItem(k); if (!x){ toast("Cette action vient d'être traitée"); return; }
  const s = sessOf(x.sid), T = lgT();
  if (a === 'res') return lgQuick(x);
  if (a === 'open'){ if (x.doc) return openL(x.doc); if (x.sid) return lgBes(x.sid); return; }
  if (a === 'snz') return lgSnz(x);
  if (a === 'besoins') return lgBes(x.sid);
  if (a === 'four') return lgFour(x.sid);
  if (a === 'trip') return lgTripOpen(x.sid, x.doc || '');
  if (a === 'eff' && x.cat === 'resto' && x.doc) return lgRestoEff(x.doc); // patch57
  if (x.cat === 'vol' && x.doc && (a === 'conf' || a === 'billet')) return lgTripStep(x.doc, a);
  if (a === 'conf'){ const o = lgRaw(x.doc); return lgSet(x.doc, {statut: o?.rub === 'vol' ? 'Réservé' : 'Confirmée'}); }
  if (a === 'reconf') return lgSet(x.doc, {reconf: T});
  if (a === 'billet') return lgSet(x.doc, {statut: 'Billet transmis', billetEnv: T});
  if (a === 'revu') return lgSet(x.doc, {sdeb: s?.debut || ''});
  if (a === 'livre') return lgSet(x.doc, {statut: 'Livré', dateRecep: T});
  if (a === 'done'){ await lgCfgSave(c => ({faits: {...c.faits, [x.k]: T}})); return; }
  if (a === 'fourok'){ const F = lgFourDoc(s); if (!F.nbOk){ toast("Indiquez d'abord les quantités (nombre d'apprenants inconnu)"); return lgFour(x.sid); } await save('logistique', 'LF-' + s.id, {rub: 'four', sess: s.id, items: F.items.map(i => ({...i, qp: Math.max(i.qp, i.q)})), mode: lgNeed(s).mode}); return; }
  if (a === 'eff'){ const o = lgRaw(x.doc); return lgAsk("Confirmer l'effectif final", 'Nombre de couverts', o?.participants || (s?.nbapp ? +s.nbapp + 1 : ''), 'number', async v => { const n = num(v); if (!n){ toast('Indiquez un nombre'); return false; } const ef = Array.isArray(o.effectifs) ? o.effectifs.slice(-9) : []; ef.push({le: T, n, par: ME_NAME || ''}); await lgSet(x.doc, {participants: n, statut: 'Effectif final confirmé', effectifs: ef}); }); }
  if (a === 'suivi'){ const o = lgRaw(x.doc); return lgAsk('Numéro de suivi', 'N° de suivi ' + (o?.transp || 'FedEx'), o?.suivi || '', 'text', async v => { if (!v){ toast('Indiquez le numéro'); return false; } await lgSet(x.doc, {suivi: v.slice(0, 60), statut: ['À préparer', 'Prêt à expédier'].includes(o?.statut) ? 'Expédié' : o?.statut, date: o?.date || T}); }); }
  if (a === 'ship') return lgShip({sid: x.sid, doc: x.doc, titre: x.t, natures: ['Fournitures'], contenu: 'Fournitures de formation', four: 1});
  if (a === 'shipFact') return lgShip({client: x.client, nums: x.nums, titre: x.t, natures: ['Factures originales'], contenu: 'Factures originales ' + x.nums.join(', ')});
  if (a === 'cancelAll'){ const docs = (lgByF()[x.sid] || []).filter(o => ['hotel', 'vol', 'resto'].includes(o.rub) && !DEAD.includes(o.statut));
    for (const o of docs) await lgSaveDoc(o.id, {...o, statut: o.rub === 'vol' ? 'Annulé' : 'Annulée', obs: [o.obs, `Annulée le ${fd(T)} : formation annulée.`].filter(Boolean).join('\n')}); return; }
}
function lgBind(m){
  m.querySelectorAll('[data-lga]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); e.disabled = true; Promise.resolve(lgDo(e.dataset.lga, e.dataset.k)).catch(() => toast('Action impossible')).finally(() => { e.disabled = false; }); }));
  m.querySelectorAll('[data-lgact]').forEach(e => e.addEventListener('click', () => { lgAct = e.dataset.lgact; lgGrpF = ''; render(); }));
  m.querySelectorAll('[data-lgga]').forEach(e => e.addEventListener('click', () => { lgGrpF = lgGrpF === e.dataset.lgga ? '' : e.dataset.lgga; render(); }));
  m.querySelectorAll('[data-lgbes]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); lgBes(e.dataset.lgbes); }));
  m.querySelectorAll('[data-lgfour]').forEach(e => e.addEventListener('click', () => lgFour(e.dataset.lgfour)));
  m.querySelectorAll('[data-lgopen]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); const x = lgItem(e.dataset.lgopen); if (!x) return; const a = x.acts?.[0]; if (['res', 'trip', 'four', 'besoins', 'ship', 'shipFact', 'eff', 'suivi'].includes(a)) lgDo(a, x.k); else if (x.doc) openL(x.doc); else if (x.sid) lgBes(x.sid); }));
  m.querySelectorAll('[data-lgplus]').forEach(e => e.addEventListener('click', () => { lgMore = 'plus:' + e.dataset.lgplus; render(); }));
  m.querySelectorAll('[data-lgcal]').forEach(e => e.addEventListener('click', () => { lgCal = e.dataset.lgcal; lgCalOff = 0; lgMore = 'plus:cal'; render(); }));
  m.querySelectorAll('[data-lgcalo]').forEach(e => e.addEventListener('click', () => { lgCalOff = +e.dataset.lgcalo ? lgCalOff + +e.dataset.lgcalo : 0; lgMore = 'plus:cal'; render(); }));
  m.querySelectorAll('details[data-lgm]').forEach(e => e.addEventListener('toggle', () => { if (e.open){ if (e.dataset.lgm === 'plus'){ if (!lgMore.startsWith('plus')) lgMore = 'plus:cal'; } else lgMore = 'form'; } else if (lgMore.startsWith(e.dataset.lgm)) lgMore = ''; }));
}
const LG_TM = {avion: 'Avion – réservation nécessaire', avionI: "Avion – billet pris en charge par l'intervenant", perso: 'Route – véhicule personnel', orga: 'Route – transport organisé par EVIDENCIA', aucun: 'Aucun déplacement nécessaire', tbd: 'À déterminer'};
const LG_TMS = {avion: 'Avion', avionI: 'Avion (billet intervenant)', perso: 'Route · véhicule perso', orga: 'Route · EVIDENCIA', aucun: 'Aucun déplacement', tbd: 'À déterminer'};
const LG_TMI = {avion: '✈️', avionI: '✈️', perso: '🚗', orga: '🚐', aucun: '·', tbd: '❔'};
const LG_VST = ['À réserver', 'Option identifiée', 'Réservé', 'Billet transmis'];
const LG_LEGS = ['A', 'R'], LG_LEGL = {A: 'Aller', R: 'Retour'};
const LG_VEH = {perso: "Véhicule personnel de l'intervenant", evid: 'Véhicule EVIDENCIA', taxi: 'Taxi', ext: 'Chauffeur ou prestataire externe', autre: 'Autre'};
const LG_VEHO = ['evid', 'taxi', 'ext', 'autre'];
const LG_SST = {avion: ['À réserver', 'Option identifiée', 'Réservé', 'Billet transmis'], route: ['À réserver', 'Réservé']};
const lgEsc = (t, L) => t[L + '_esc'] === 'Oui' && Array.isArray(t[L + '_steps']) && t[L + '_steps'].length > 0;
function lgStepAct(x){
  if (x.resa !== 'Oui' || x.prise === 'Intervenant') return null;
  const st = (LG_SST[x.mode] || LG_SST.route).includes(x.st) ? x.st : 'À réserver';
  return st === 'À réserver' ? 'res' : st === 'Option identifiée' ? 'opt' : st === 'Réservé' && x.mode === 'avion' ? 'tx' : null;
}
const lgMin = h => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
function lgStepWarn(steps){
  const w = [];
  for (let i = 0; i + 1 < (steps || []).length; i++){
    const a = steps[i], b = steps[i + 1], n = i + 2;
    if (a.vers && b.de && nrm(a.vers) !== nrm(b.de)) w.push(`étape ${n} : départ de ${b.de}, alors que l'étape ${n - 1} arrive à ${a.vers}`);
    if (a.date && b.date && b.date < a.date) w.push(`étape ${n} datée avant l'étape ${n - 1}`);
    else if (a.date && a.date === b.date){ const x = lgMin(a.harr), y = lgMin(b.hdep);
      if (x !== null && y !== null){ if (y < x) w.push(`à ${a.vers || 'la correspondance'} : départ à ${b.hdep}, avant l'arrivée à ${a.harr}`); else if (y - x < (b.mode === 'avion' ? 60 : 15)) w.push(`correspondance courte à ${a.vers || '?'} (${y - x} min)`); } }
  }
  return w;
}
const lgResTxt = (t, ls) => (ls.every(L => !lgEsc(t, L) && t['mode' + L] === 'avion') ? "Réserver le billet d'avion " : 'Réserver le déplacement ') + lgLegTxt(ls) + (ls.some(L => lgEsc(t, L)) ? ' (avec correspondance)' : '');
const lgLegTxt = ls => ls.length === 2 ? 'aller et retour' : ls[0] === 'A' ? 'aller' : 'retour';
function lgTrip(o){
  const t = {...o}, old = !o.modeA && !o.modeR;
  if (old){
    const [de, vers] = String(o.trajet || '').split(/\s*(?:→|->)\s*/), st = LG_VST.includes(o.statut) ? o.statut : 'À réserver';
    Object.assign(t, {modeA: 'avion', modeR: 'avion', A_date: o.date || '', A_heure: o.heure || '', A_de: de || '', A_vers: vers || '', A_comp: o.compagnie || '', A_ref: o.ref || '', A_prix: num(o.cout), A_st: st,
      R_date: o.dateRetour || '', R_heure: o.heureRetour || '', R_de: vers || '', R_vers: de || '', R_comp: o.compagnie || '', R_st: st});
    if (o.billetEnv) t.A_tx = t.R_tx = 'Oui';
  }
  for (const L of LG_LEGS){
    if (!LG_TM[t['mode' + L]]) t['mode' + L] = 'tbd';
    if (!LG_VST.includes(t[L + '_st'])) t[L + '_st'] = 'À réserver';
    if (t[L + '_tx'] === 'Oui' && t[L + '_st'] === 'Réservé') t[L + '_st'] = 'Billet transmis';
    if (Array.isArray(t[L + '_steps'])) t[L + '_steps'] = t[L + '_steps'].map(x => ({mode: 'avion', resa: 'Non', prise: 'EVIDENCIA', st: 'À réserver', ...x}));
    if (t['mode' + L] === 'perso') t[L + '_vehic'] = 'perso'; else if (t['mode' + L] === 'orga' && !LG_VEHO.includes(t[L + '_vehic'])) t[L + '_vehic'] = 'evid';
  }
  return t;
}
function lgLegAct(t, L){
  if (lgEsc(t, L)){ const a = t[L + '_steps'].map(lgStepAct); return ['res', 'opt', 'tx'].find(x => a.includes(x)) || null; }
  const m = t['mode' + L];
  if (m === 'tbd') return 'tbd';
  if (m !== 'avion') return null;
  const st = t[L + '_st'];
  return st === 'À réserver' ? 'res' : st === 'Option identifiée' ? 'opt' : st === 'Réservé' ? 'tx' : null;
}
function lgTripProp(s, nd){
  nd = nd || lgNeed(s); const c = lgCtx(s), loin = c.away && (LG_LOIN.includes(c.ville) || c.home.some(v => LG_LOIN.includes(v)));
  const m = nd.vol === 'Non' ? 'aucun' : nd.vol === 'À confirmer' ? 'tbd' : loin ? 'avion' : c.away ? 'tbd' : 'aucun';
  const home = c.home[0] || 'Alger', v = nd.ville || c.ville || '';
  return {modeA: m, modeR: m, A_date: c.away ? lgAddD(s.debut, -1) : s.debut, R_date: s.fin || s.debut, A_de: home, A_vers: v, R_de: v, R_vers: home, A_st: 'À réserver', R_st: 'À réserver', prop: 1, interv: s.formateur || ''};
}
const lgTripOk = t => LG_LEGS.every(L => { const a = lgLegAct(t, L); return !a || a === 'tx'; });
function lgRoute(steps){
  return `<div class="lgroute">${steps.map((x, i) => { const a = lgStepAct(x); return `${i ? '' : `<span class="lgcity">${esc(x.de || '?')}</span>`}<span class="lghop ${a === 'res' || a === 'opt' ? 'td' : a === 'tx' ? 'tx' : ''}" title="${esc([x.mode === 'avion' ? 'Avion' : LG_VEH[x.vehic] || 'Véhicule', x.date ? lgDc(x.date) : '', x.hdep && x.harr ? x.hdep + ' → ' + x.harr : x.hdep || '', x.resa === 'Oui' ? (x.prise === 'Intervenant' ? 'réservé par l\'intervenant' : 'réservation : ' + (x.st || 'À réserver')) : 'sans réservation'].filter(Boolean).join(' · '))}">${x.mode === 'avion' ? '✈️' : '🚗'}${a === 'res' ? ' à réserver' : a === 'opt' ? ' option' : a === 'tx' ? ' billet à transmettre' : ''}</span><span class="lgcity">${esc(x.vers || '?')}</span>`; }).join('')}</div>`;
}
function lgLegHtml(t, L){
  if (lgEsc(t, L)){ const S = t[L + '_steps'], a = lgLegAct(t, L), w = lgStepWarn(S);
    return `<div class="lgleg-s"><b>${S.length - 1} correspondance${S.length > 2 ? 's' : ''}</b> ${a === 'res' ? '<span class="pill p-o">À réserver</span>' : a === 'opt' ? '<span class="pill p-o">Option à confirmer</span>' : a === 'tx' ? '<span class="pill p-s">Billet à transmettre</span>' : ''}${lgRoute(S)}${S[0]?.date ? `<div class="note">${esc(lgDc(S[0].date))}</div>` : ''}${w.length ? `<div class="note lgwarn" title="${esc(w.join(' ; '))}">⚠ horaires à vérifier</div>` : ''}</div>`; }
  const m = t['mode' + L], a = lgLegAct(t, L), d = t[L + '_date'];
  const pl = a === 'res' ? '<span class="pill p-o">À réserver</span>' : a === 'opt' ? '<span class="pill p-o">Option à confirmer</span>' : a === 'tx' ? '<span class="pill p-s">Billet à transmettre</span>' : a === 'tbd' ? '<span class="pill p-x">À déterminer</span>' : m === 'avion' ? '<span class="pill p-g">✓ ' + esc(t[L + '_st']) + '</span>' : '';
  const det = m === 'aucun' || m === 'tbd' ? '' : [d ? lgDc(d) : '', t[L + '_heure'], [t[L + '_de'], t[L + '_vers']].filter(Boolean).join(' → '), m === 'avion' ? t[L + '_comp'] : m === 'orga' ? [LG_VEH[t[L + '_vehic']], t[L + '_presta']].filter(Boolean).join(' · ') : '', t[L + '_prise']].filter(Boolean).join(' · ');
  return `<div class="lgleg-s"><span aria-hidden="true">${LG_TMI[m]}</span> <b>${esc(LG_TMS[m])}</b> ${pl}${det ? `<div class="note">${esc(det)}</div>` : ''}</div>`;
}
function lgTripsOf(s){
  const docs = (lgByF()[s.id] || []).filter(o => o.rub === 'vol' && !DEAD.includes(o.statut) && o.nec !== 'Non');
  return docs.length ? docs.map(o => ({...lgTrip(o), id: o.id})) : [{...lgTripProp(s), id: ''}];
}
function lgTripTab(){
  const rows = [];
  for (const s of lgWin()){
    if (s.logist === 'Oui') continue;
    const nd = lgNeed(s); if (nd.vol === 'Non' && !(lgByF()[s.id] || []).some(o => o.rub === 'vol')) continue;
    for (const t of lgTripsOf(s)) if (t.id || s.debut > lgT()) rows.push({s, t}); // formation déjà commencée sans fiche : rien à proposer
  }
  const nAct = rows.filter(r => !lgTripOk(r.t)).length;
  const tr = rows.map(({s, t}) => { const ok = lgTripOk(t), tx = LG_LEGS.some(L => lgLegAct(t, L) === 'tx');
    return `<tr class="lgtr" data-lgtrip="${esc(s.id)}|${esc(t.id || '')}" tabindex="0"><td class="d">${esc(lgDc(s.debut))}</td><td><b>${esc(t.interv || s.formateur || 'Intervenant à préciser')}</b><div class="note">${esc(s.client)} · ${esc(s.titre)}${t.prop ? ' · <i>proposition automatique</i>' : ''}</div></td><td>${lgLegHtml(t, 'A')}</td><td>${lgLegHtml(t, 'R')}</td><td>${ok ? (tx ? '<span class="pill p-s">Billet à transmettre</span>' : '<span class="pill p-g">✓ Aucune action</span>') : '<span class="pill p-o">Action requise</span>'}</td></tr>`; }).join('');
  return `<div class="box lgtripbox"><div class="lgtriph"><div><h3 style="margin:0">🧳 Comment se déplacent les intervenants</h3><div class="note">Formations des 60 prochains jours · ${rows.length} déplacement(s) · ${nAct ? `<b>${nAct} demandent une action</b>` : 'aucune action en attente'} · cliquez une ligne pour choisir le mode aller et retour</div></div><button type="button" class="btn sky sm" data-lgtripnew="1">+ Nouveau déplacement</button></div>
  ${rows.length ? `<div class="tbl"><table class="lgtript"><thead><tr><th>Début</th><th>Intervenant</th><th>Aller</th><th>Retour</th><th>État</th></tr></thead><tbody>${tr}</tbody></table></div>` : '<p class="note">Aucun déplacement prévu dans les 60 prochains jours.</p>'}</div>
  <h3 style="margin:18px 0 6px">Toutes les fiches déplacement</h3>`;
}
const LG_RP = [['am', 'Pause-café du matin', '☕', '10:30'], ['dej', 'Déjeuner', '🍽', '12:30'], ['pm', "Pause-café de l'après-midi", '☕', '15:00']];
const LG_RK = {am: ['tAM', 'hAM'], dej: ['tDej', 'hDej'], pm: ['tPM', 'hPM']};
function lgDays(s){ const out = [], a = pd(s.debut), b = pd(s.fin || s.debut); if (!a) return out; for (const d = new Date(a); d <= (b || a) && out.length < 15; d.setDate(d.getDate() + 1)) out.push(ymd(d)); return out; }
function lgResto(o, s){
  const r = {...o};
  if (!Array.isArray(o.prest)){
    const days = s ? lgDays(s) : [o.date, o.fin].filter(Boolean);
    r.prest = (days.length ? days : [o.date || '']).map(d => ({d, am: o.pauseAM === 'Oui', dej: o.dej === 'Oui', pm: o.pausePM === 'Oui'}));
    if (r.nPart === undefined && num(o.participants)) r.nPart = Math.max(0, num(o.participants) - 1);
    if (r.nInt === undefined) r.nInt = 1;
  }
  return r;
}
const lgRestoN = o => (lgResto(o).prest || []).reduce((n, j) => n + LG_RP.filter(([k]) => j[k]).length, 0);
const lgRestoTot = o => (num(o.nPart) ?? 0) + (num(o.nInt) ?? 0) + (num(o.nSup) ?? 0);
function lgRestoCost(o){
  const t = lgRestoTot(o); let n = 0, has = false;
  for (const j of o.prest || []) for (const [k] of LG_RP) if (j[k]){ const u = num(o[LG_RK[k][0]]); if (u !== null){ n += u * t; has = true; } }
  return has ? n : null;
}
function lgRestoTxt(o){
  const r = lgResto(o), c = {am: 0, dej: 0, pm: 0}; for (const j of r.prest) for (const [k] of LG_RP) if (j[k]) c[k]++;
  const P = [c.am && `${c.am} pause${c.am > 1 ? 's' : ''} du matin`, c.dej && `${c.dej} déjeuner${c.dej > 1 ? 's' : ''}`, c.pm && `${c.pm} pause${c.pm > 1 ? 's' : ''} de l'après-midi`].filter(Boolean);
  return P.length ? P.join(', ') : 'aucune prestation';
}
function lgRestoOf(s){ return (lgByF()[s.id] || []).filter(o => o.rub === 'resto' && !DEAD.includes(o.statut) && o.nec !== 'Non'); }
function lgRestoTab(){
  const rows = [];
  for (const s of lgWin()){
    if (s.logist === 'Oui') continue;
    const R = lgRestoOf(s).filter(o => lgRestoN(o) > 0);
    if (R.length) for (const o of R) rows.push({s, o}); else if (s.debut > lgT()) rows.push({s, o: null});
  }
  const nP = rows.filter(r => r.o).length;
  const tr = rows.map(({s, o}) => { const v = lgNeed(s).ville || '';
    return `<tr class="lgtr ${o ? '' : 'lgr0'}" data-lgresto="${esc(s.id)}|${esc(o?.id || '')}" tabindex="0"><td class="d">${esc(lgDc(s.debut))}${s.fin && s.fin !== s.debut ? `<div class="note">${esc(spanDays(s.debut, s.fin))} jours</div>` : ''}</td><td><b>${esc(s.client)}</b><div class="note">${esc(s.titre)}${v ? ' · ' + esc(v) : ''}</div></td>
    <td>${o ? `<b>${esc(o.traiteur || 'Traiteur à choisir')}</b><div class="note">${esc(lgRestoTxt(o))}</div>` : '<span class="note">Aucune prestation</span>'}</td><td class="d">${o ? esc(lgRestoTot(o)) + ' pers.' : ''}</td><td class="d">${o && lcost(o) ? esc(money(lcost(o))) : ''}</td><td>${o ? stPill(o.statut) : '<button type="button" class="btn alt sm">Choisir</button>'}</td></tr>`; }).join('');
  return `<div class="box lgtripbox"><div class="lgtriph"><div><h3 style="margin:0">🍽 Restauration des formations à venir</h3><div class="note">60 prochains jours · ${nP} réservation(s) avec prestations · une formation sans prestation cochée ne crée aucune tâche · cliquez une ligne pour cocher les prestations</div></div></div>
  ${rows.length ? `<div class="tbl"><table class="lgtript"><thead><tr><th>Début</th><th>Formation</th><th>Prestations</th><th>Personnes</th><th>Coût</th><th>Statut</th></tr></thead><tbody>${tr}</tbody></table></div>` : '<p class="note">Aucune formation dans les 60 prochains jours.</p>'}</div>
  <h3 style="margin:18px 0 6px">Toutes les prestations de restauration</h3>`;
}
const ago = iso => { const m = Math.round((Date.now() - Date.parse(iso)) / 6e4); if (isNaN(m)) return ''; if (m < 1) return "à l'instant"; if (m < 60) return `il y a ${m} min`; const h = Math.round(m/60); if (h < 24) return `il y a ${h} h`; const d = Math.round(h/24); return d < 8 ? `il y a ${d} j` : new Date(iso).toLocaleDateString('fr-FR'); };
const isNewS = s => { const h = (s.hist || []).find(x => x && /Création de la session/.test(x.quoi || '')); return !!(h && h.le && Date.now() - Date.parse(h.le) < 7 * 864e5); };
const fdr = (s, f) => fd(s) + (f && f !== s ? ' → ' + fd(f) : '');
const fTok = t => gNorm(t).split(' ').filter(w => w.length > 2);
function sameTrainer(a, b){ const A = fTok(a), B = fTok(b); if (!A.length || !B.length) return false; const [x, y] = A.length <= B.length ? [A, B] : [B, A]; return x.length >= 2 ? x.every(w => y.includes(w)) : A.join(' ') === B.join(' '); }
let CF_K = '', CF = [], CF_IDS = new Set();
const cfNom = (f, t) => { const x = String(f || '').trim(); if (x && !/définir|confirmer|\?/i.test(x)) return x; const m = /intervention\s+(?:de\s+|d['’]\s*)([^()|]{4,60})/i.exec(String(t || '')); return m && !/définir|confirmer|\?/i.test(m[1]) ? m[1].trim().replace(/^(?:(?:dr|pr|prof|mr|mme|mlle|madame|monsieur|docteur|m)(?:\s*\.\s*|\s+))+/i, '') : ''; };
const cfF = s => cfNom(s.formateur, s.titre); // v62 : intervenant du champ, sinon du titre
const cfSig = (a, b) => [a, b].sort((x, y) => x.id < y.id ? -1 : 1).map(s => [s.id, fTok(s.formateur).join(' '), s.debut, s.fin || s.debut].join('~')).join('|');
const cfOk = (a, b) => { const g = cfSig(a, b); return [[a, b], [b, a]].map(([x, y]) => x.cfok && x.cfok[y.id]).find(o => o && o.sig === g) || null; };
function confl(){
  const key = S.length + '|' + S.reduce((a, s) => a + cfF(s) + (s.debut || '') + (s.fin || '') + (s.statut || '').length + (s.cfok ? JSON.stringify(s.cfok) : ''), '');
  if (key === CF_K) return CF;
  const L = S.filter(s => cfF(s) && s.debut && !['Annulée','Reportée'].includes(s.statut) && days(s.fin || s.debut) >= 0);
  const out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ const a = L[i], b = L[j];
    if (a.debut <= (b.fin || b.debut) && b.debut <= (a.fin || a.debut) && sameTrainer(cfF(a), cfF(b)) && !cfOk(a, b)) out.push([a, b]); }
  CF_K = key; CF = out.sort((x, y) => x[0].debut.localeCompare(y[0].debut)); CF_IDS = new Set(out.flat().map(s => s.id)); return CF;
}
const cfDbl = (a, b) => gNorm(a.titre) === gNorm(b.titre) && a.debut === b.debut;
const confIds = () => { confl(); return CF_IDS; };
let PLM = (() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); })();
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pfCls = c => isMBA({client:c}) ? 'pA' : pfOf(c) === 'Sabrina' ? 'pS' : pfOf(c) === 'Rahim' ? 'pR' : 'pA';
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
const PLR = {q: '', d: '', sid: '', plus: false};
const plrSess = s => ({id: s.id, client: s.client, alias: (typeof psKeys === 'function' ? psKeys(s.client) : ''), titre: s.titre, formateur: s.formateur, lieu: s.lieu, parcours: s.parcours, debut: s.debut, fin: s.fin});
const plrFind = () => PLQ.chercher(PLR.q, PLR.d, S.map(plrSess), ymd(today()));
function plrBar(){
  return `<div class="plr${PLR.q || PLR.d ? ' on' : ''}" id="plr" role="search"><div class="plr-l"><span aria-hidden="true">🔎</span><input id="plr-q" type="text" inputmode="search" autocomplete="off" spellcheck="false" value="${esc(PLR.q)}" placeholder="Client, thème, intervenant ou date (ex. AGB, management, 22/12)" aria-label="Rechercher une session par client, thème, intervenant ou date">
    <label>Date <input id="plr-d" type="date" min="2020-01-01" max="2039-12-31" value="${esc(PLR.d)}" aria-label="Choisir une date"></label><button type="button" class="btn alt sm" id="plr-x">✕ Effacer</button></div><div id="plr-res">${plrRes(plrFind())}</div></div>`;
}
function plrRes(r){
  if (!r) return '';
  const t = ymd(today()), L = r.L.length ? r.L : r.voisines, V = PLR.plus ? L : L.slice(0, innerWidth <= 760 ? 3 : 6);
  const li = x => { const s = S.find(y => y.id === x.id); if (!s) return ''; const f = s.fin && s.fin > s.debut ? s.fin : s.debut, passe = s.debut && f < t;
    return `<div class="plr-li ${pfCls(s.client)}${PLR.sid === s.id ? ' ici' : ''}${passe ? ' passe' : ''}"><button type="button" class="plr-go" data-plrgo="${esc(s.id)}" title="Voir dans l'agenda">${logo(s.client, 's')}<span class="plr-tx"><b>${esc(s.client || '—')}</b><span>${esc(s.titre || s.id)}</span><small>${esc([s.debut ? fdr(s.debut, s.fin) : 'Date à fixer', s.formateur, ['Annulée', 'Reportée'].includes(s.statut) ? s.statut : passe ? 'Passée' : ''].filter(Boolean).join(' · '))}</small></span></button><button type="button" class="btn alt sm" data-plrf="${esc(s.id)}">Fiche</button></div>`; };
  const bas = (L.length > V.length ? `<button type="button" class="btn alt sm" id="plr-plus">Afficher les ${L.length - V.length} autres</button>` : '') + (!r.L.length && r.date ? `<button type="button" class="btn alt sm" data-plrm="${esc(r.date[0])}">Voir cette date dans l'agenda</button>` : '');
  return `<p class="plr-et" role="status">${esc(PLQ.phrase(r))}</p>${L.length ? `<div class="plr-ls">${V.map(li).join('')}</div>` : ''}${bas ? `<div class="plr-bas">${bas}</div>` : ''}`;
}
function plrMark(r){
  if (r === undefined) r = plrFind(); const T = new Set(r ? r.L.map(s => s.id) : []);
  racine.querySelectorAll('.plws .plb[data-open]').forEach(b => { const i = b.dataset.open; b.classList.toggle('plr-oui', T.has(i)); b.classList.toggle('plr-non', !!r && T.size > 0 && !T.has(i) && i !== PLR.sid); b.classList.toggle('plr-ici', i === PLR.sid); });
  racine.querySelectorAll('.plws .day[data-j]').forEach(j => j.classList.toggle('plr-jour', !!(r && r.date && r.jour && j.dataset.j >= r.date[0] && j.dataset.j <= r.date[1])));
}
function plrMaj(){ const r = plrFind(), z = racine.getElementById('plr-res'); if (z) z.innerHTML = plrRes(r); racine.getElementById('plr')?.classList.toggle('on', !!r); plrMark(r); }
function plrMois(d){ PLM = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, 1); render(); }
function plrGo(id){
  const s = S.find(x => x.id === id); if (!s) return; if (!s.debut || s.statut === 'Annulée'){ openS(id); return; }
  PLR.sid = id; if (PF && pfOf(s.client) !== PF) setPF('');
  const r = plrFind(), f = s.fin && s.fin > s.debut ? s.fin : s.debut; racine.activeElement?.blur?.(); plrMois(r && r.date && r.date[0] > s.debut && r.date[0] <= f ? r.date[0] : s.debut);
  racine.querySelector('.plws .plr-ici')?.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function plrClear(){ PLR.q = PLR.d = PLR.sid = ''; PLR.plus = false; render(); racine.getElementById('plr-q')?.focus({preventScroll: true}); }
racine.addEventListener('input', e => { if (e.target.id !== 'plr-q') return; PLR.q = e.target.value; PLR.sid = ''; PLR.plus = false; plrMaj(); });
racine.addEventListener('change', e => { if (e.target.id !== 'plr-d') return; const v = e.target.value; if (v && v < '2020') return; PLR.d = v; PLR.sid = ''; PLR.plus = false; if (v){ e.target.blur(); plrMois(v); } else plrMaj(); });
racine.addEventListener('focusout', e => { if (e.target.id === 'plr-d' && PLR.att){ PLR.att = false; setTimeout(render, 0); } });
racine.addEventListener('keydown', e => { if (e.target.id !== 'plr-q') return; if (e.key === 'Escape') plrClear();
  if (e.key === 'Enter'){ e.preventDefault(); const r = plrFind(); if (r && r.L.length) plrGo(r.L[0].id); else if (r && r.date) plrMois(r.date[0]); } });
racine.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#plr button'); if (!b) return;
  if (b.dataset.plrgo) plrGo(b.dataset.plrgo); else if (b.dataset.plrf) openS(b.dataset.plrf); else if (b.dataset.plrm) plrMois(b.dataset.plrm); else if (b.id === 'plr-plus'){ PLR.plus = true; plrMaj(); } else if (b.id === 'plr-x') plrClear(); });
racine.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-pltout]')) { e.stopPropagation(); PL_TOUT = true; render(); } }, true);
let PL_TOUT = false; // v62 : « + n autre(s) » montre toutes les sessions
function vPlan(){
  const y = PLM.getFullYear(), mo = PLM.getMonth(), first = new Date(y, mo, 1), start = new Date(y, mo, 1 - first.getDay()), td = iso(today());
  const base = S.filter(s => s.debut && s.statut !== 'Annulée' && (!PF || pfOf(s.client) === PF));
  const ids = confIds(); let cells = ''; // patch85 : une barre par session, reliant ses jours (coupée en fin de semaine)
  for (let w = 0; w < 6; w++){ const d0 = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7 * w);
    if (w >= 5 && d0.getMonth() !== mo) break;
    const DD = Array.from({length: 7}, (_, j) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + j)), K = DD.map(iso), a = K[0], b = K[6];
    const segs = base.map(s => { const f = (s.fin && s.fin > s.debut) ? s.fin : s.debut; if (s.debut > b || f < a) return null;
        const c0 = s.debut < a ? 0 : K.indexOf(s.debut), c1 = f > b ? 6 : K.indexOf(f); return c0 < 0 || c1 < c0 ? null : {s, c0, c1, l: s.debut < a, r: f > b, n: spanDays(s.debut, f) || 1, f}; })
      .filter(Boolean).sort((x, y) => (y.s.id === PLR.sid) - (x.s.id === PLR.sid) || x.c0 - y.c0 || (y.c1 - y.c0) - (x.c1 - x.c0) || x.s.client.localeCompare(y.s.client));
    const lanes = [], hid = [0, 0, 0, 0, 0, 0, 0], MAXL = PL_TOUT ? 99 : 4;
    for (const g of segs){ let L = lanes.findIndex(u => !u.some(c => c >= g.c0 && c <= g.c1)); if (L < 0){ L = lanes.length; lanes.push([]); }
      if (L >= MAXL){ g.L = -1; for (let c = g.c0; c <= g.c1; c++) hid[c]++; continue; } g.L = L; for (let c = g.c0; c <= g.c1; c++) lanes[L].push(c); }
    const NL = Math.min(lanes.length, MAXL);
    cells += `<div class="cal plw" style="grid-template-rows:22px repeat(${NL}, auto) auto minmax(0, 1fr)">${DD.map((d, j) => `<div class="day ${d.getDay() === 5 || d.getDay() === 6 ? 'we' : ''} ${d.getMonth() !== mo ? 'out' : ''} ${K[j] === td ? 'td' : ''}" data-j="${K[j]}" style="grid-column:${j + 1};grid-row:1 / -1"><span class="dn">${d.getDate()}</span></div>`).join('')}`
      + segs.filter(g => g.L >= 0).map(({s, c0, c1, l, r, n, f, L}) => `<button type="button" class="ev plb ${pfCls(s.client)} ${ids.has(s.id) ? 'cf' : ''} ${l ? 'pl-l' : ''} ${r ? 'pl-r' : ''}" style="grid-column:${c0 + 1} / ${c1 + 2};grid-row:${L + 2}" data-open="${esc(s.id)}" title="${esc(s.client + ' · ' + s.titre + (s.formateur ? ' · ' + s.formateur : '') + ' · ' + (n > 1 ? fdr(s.debut, f) + ' (' + n + ' jours)' : fd(s.debut)) + (ids.has(s.id) ? ' · ⚠ conflit de formateur' : ''))}">${l ? '<span class="pl-ar">◂</span> ' : ''}${esc(s.client)}${n > 1 ? ` <span class="pl-nj">${n} jours</span>` : ''} · ${esc(s.titre)}${r ? ' <span class="pl-ar">▸</span>' : ''}</button>`).join('')
      + hid.map((x, j) => x ? `<button type="button" class="ev more" data-pltout title="Voir toutes les sessions" style="grid-column:${j + 1};grid-row:${NL + 2}">+ ${x} autre(s)</button>` : '').join('') + `</div>`; }
  const cf = confl().filter(([a, b]) => !PF || pfOf(a.client) === PF || pfOf(b.client) === PF);
  const nm = base.filter(s => s.debut.slice(0, 7) === iso(first).slice(0, 7)).length;
  return `<h1>Planning</h1><p class="sub">Vue mensuelle des sessions · une session de plusieurs jours forme une seule barre · vendredi et samedi grisés · touchez une session pour ouvrir sa fiche.</p>
  ${plrBar()}
  ${pfBar()}
  ${cf.length ? `<div class="box" style="margin-bottom:16px;border:2px solid #C0392B;background:light-dark(#fff5f3,#2a1414)"><h3 style="color:#C0392B">⚠ ${cf.length} conflit(s) d'intervenant non réglé(s)</h3><p class="note">Même formateur sur deux sessions aux dates qui se chevauchent (sessions à venir). Il peut s'agir d'un doublon de saisie : vérifiez, rien n'a été modifié.</p><div class="alist">${cf.map(([a, b]) => `<div class="arow" style="cursor:default"><span class="pill p-r">${esc(cfF(a))}</span>${cfDbl(a, b) ? '<span class="pill p-o">session saisie deux fois ?</span>' : ''}<button type="button" class="btn alt sm" data-open="${esc(a.id)}">${esc(a.client)} · ${fd(a.debut)}</button><button type="button" class="btn alt sm" data-open="${esc(b.id)}">${esc(b.client)} · ${fd(b.debut)}</button>${evCanVal() ? `<button type="button" class="btn sm" data-cfreg="${esc(a.id)}" data-cfo="${esc(b.id)}">✓ Conflit réglé</button>` : ''}</div>`).join('')}</div></div>` : ''}
  <div class="bar"><button type="button" class="btn alt" id="pl-prev" aria-label="Mois précédent">‹</button><h2 style="margin:0;font-size:20px;min-width:180px;text-align:center">${first.toLocaleDateString('fr-FR', {month:'long', year:'numeric'})}</h2><button type="button" class="btn alt" id="pl-next" aria-label="Mois suivant">›</button><button type="button" class="btn alt" id="pl-today">Ce mois-ci</button><span class="note">${nm} session(s) débutent ce mois</span></div>
  <div class="legend"><span><i style="background:#2b8fd6"></i>Sabrina</span><span><i style="background:#072F61"></i>Rahim</span><span><i style="background:#7281A4"></i>MBA et autres</span><span><i style="background:#C0392B"></i>⚠ Conflit d'intervenant (en rouge)</span></div>
  <div class="cal">${['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'].map(x => `<div class="dh">${x}</div>`).join('')}</div><div class="plws">${cells}</div>`;
}
const gNorm = t => String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const DEF_EQ = {membres:[
  {id:'sabrina', nom:'Sabrina', esp:'fc', fonc:'compte', email:'', pf:'Sabrina'},
  {id:'rahim', nom:'Rahim', esp:'fc', fonc:'compte', email:'', pf:'Rahim'},
  {id:'ouarda', nom:'Ouarda', esp:'fc', fonc:'admin', email:''},
  {id:'loudmila', nom:'Loudmila', esp:'fc', fonc:'rapports', email:''},
  {id:'mohamed', nom:'Mohamed Meliani', esp:'mba', fonc:'mba', email:''},
  {id:'akila', nom:'Akila', esp:'mba', fonc:'mba', email:''},
  {id:'radia', nom:'Radia', esp:'mba', fonc:'mba', email:''}],
  alias:'', seuils:{rapport:10, relance:7, baisse:30}, objectifs:{}, direction:[]};
let EQ = JSON.parse(JSON.stringify(DEF_EQ)), PROMOS = [], J = [], R = [], PR = [], ME_M = null, ME_NAME = '';
const nrm = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const wkStart = d => { const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - x.getDay()); return x; };
const wkRange = off => { const a = addD(wkStart(today()), 7 * off); return [ymd(a), ymd(addD(a, 6)), a]; };
const memb = id => EQ.membres.find(m => m.id === id);
const mPre = m => { const n = String(m?.nom || '').trim(), p = n.split(/\s+/)[0]; return EQ.membres.some(x => x.id !== m?.id && nrm(String(x.nom || '').trim().split(/\s+/)[0]) === nrm(p)) ? n : p; };
const mName = id => id === 'direction' ? 'Direction' : (mPre(memb(id)) || id || '—');
let TK = [], TNV = {}, TN = {m: '', tag: ''}, tnLastN = -1;
const TN_FC = ['sabrina', 'rahim', 'ouarda', 'loudmila'];
const TN_OFF = ['Annulée', 'Reportée', 'Clôturée'];
const tnOn = s => !TN_OFF.includes(etat(s));
const tnSess = s => `${s.client} · ${s.titre}`;
const tnD = x => { const d = pd(x); return d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : '—'; };
function tnAuto(mid){
  const m = memb(mid); if (!m) return [];
  const out = [], t = ymd(today()), [w0, w1] = wkRange(0);
  const add = (s, grp, titre, tags, niv, ech) => out.push({k: 'a_' + mid + '_' + s.id + '_' + grp, auto: true, pour: mid, sess: s.id, grp, titre, tags, niv, ech, sub: tnSess(s)});
  for (const s of SXQ('')){
    if (!tnOn(s)) continue;
    const d = days(s.debut), ended = s.fin ? s.fin < t : (s.debut && s.debut < t), dEnd = s.fin ? -days(s.fin) : null;
    if (m.fonc === 'admin'){
      if (d !== null && d >= 0 && d <= 15){
        const miss = [['docs', 'Documents'], ['logist', 'Logistique']].filter(([k]) => !isDone(s, k) && s[k] !== 'N/A');
        if (miss.length){ const tags = [...new Set(miss.map(x => x[1]))]; add(s, d < 2 ? 'retard' : 'prep', `${d < 2 ? 'En retard' : 'À préparer avant le ' + tnD(rgEch(s, 'docs'))} : ${tags.join(', ').toLowerCase()} · début ${d === 0 ? "aujourd'hui" : 'dans ' + d + ' j'}`, tags, d < 2 ? 'r' : d === 2 ? 'o' : 'i', rgEch(s, 'docs')); }
      }
      if (false && !fpSent(s) && !s.nbapp && s.form !== 'N/A' && d !== null && d >= 0 && d <= 7 && !ended) add(s, 'fpnb', `Nombre d'apprenants à saisir · la feuille de présence part à l'intervenant dès qu'il est connu (J-3) · début ${d === 0 ? "aujourd'hui" : 'dans ' + d + ' j'}`, ['Présence'], d <= 3 ? 'r' : 'o', s.debut); // patch47
      if (esTacheMail(s, d) && (!s.qrenv || !fpSent(s) || !s.rpenv)) add(s, 'mailintv', `${s.formateur ? 'E-mail de « ' + s.formateur + ' » à ajouter au Répertoire' : 'Intervenant à renseigner'} · sans lui, aucun envoi automatique · début ${d === 0 ? "aujourd'hui" : 'dans ' + d + ' j'}`, ['Intervenant'], d < 2 ? 'r' : 'o', s.debut); // patch50
      if (!fpSent(s) && !rgDocs(s) && s.form !== 'N/A' && d !== null && d >= 0 && d <= 2 && !ended) add(s, 'fp', `Feuille de présence à transmettre à l'intervenant · ${d > 0 ? 'début dans ' + d + ' j' : 'aujourd\'hui'}`, ['Présence', 'Intervenant'], d <= 1 ? 'r' : 'o', s.debut); // patch45
      if (ended && !s.fprecu && s.pres !== 'Oui' && dpIn(s) && s.rapport !== 'Oui' && dEnd !== null && dEnd <= 15) add(s, 'fpret', `Feuille de présence signée à récupérer auprès de ${s.formateur || "l'intervenant"}, puis à marquer reçue`, ['Présence'], dEnd > 3 ? 'r' : 'o', s.fin || s.debut); // patch51
      if (!s.qrenv && !rgDocs(s) && s.pres !== 'Oui' && s.pres !== 'N/A' && d !== null && d <= 3 && !ended) add(s, 'qr', `QR code d'évaluation à transmettre à l'intervenant · ${d > 0 ? 'début dans ' + d + ' j' : 'session en cours'}`, ['Évaluations', 'Intervenant'], d <= 1 ? 'r' : 'o', s.debut);
      if (ended && s.qrenv && s.pres !== 'Oui' && s.pres !== 'N/A' && dEnd !== null && dEnd >= 1 && dEnd <= 7 && !(evStat(s.id)?.n)) add(s, 'evrel', `Aucune évaluation reçue depuis la fin (${tnD(s.fin || s.debut)}) · renvoyer le QR code à l'intervenant`, ['Évaluations', 'Intervenant'], dEnd > 3 ? 'r' : 'o', s.fin || s.debut);
      if (!riLast(s.id) && !s.rpenv && s.form !== 'N/A' && ((d !== null && d <= 0 && !ended) || (ended && dEnd !== null && dEnd <= 2))) add(s, 'rit', `Rapport ${riLib(s)} à transmettre à l'intervenant (e-mail distinct de l'évaluation)`, ['Rapport', 'Intervenant'], 'o', s.fin || s.debut); // patch44
      if (s.rpenv && !s.suprecu && s.form !== 'N/A' && ended && dEnd !== null && dEnd >= 3 && dEnd <= 15) add(s, 'suprel', `Support ${riConf(s) ? 'de conférence' : 'de formation'} non reçu de ${s.formateur || "l'intervenant"} (rappel automatique ${s.spenv ? 'envoyé le ' + tnD(s.spenv) : 'prévu'}) · relancer, ou cocher « Support reçu » dans la fiche`, ['Rapport', 'Intervenant'], dEnd > 3 ? 'r' : 'o', s.fin || s.debut); // patch54
      if (!riLast(s.id) && s.rapport !== 'Oui' && s.rpenv && ended && dEnd !== null && dEnd >= 3 && dEnd <= 15) add(s, 'rirel', `Rapport ${riLib(s)} de l'intervenant non reçu depuis ${dEnd} j · relancer ${s.formateur || 'l\'intervenant'}`, ['Rapport', 'Intervenant'], dEnd > 3 ? 'r' : 'o', s.fin || s.debut);
      if (ended && s.attest !== 'Oui' && s.attest !== 'N/A'){ const late = dEnd !== null && dEnd > 7;
        add(s, 'attest', `Attestations à envoyer${s.nbapp ? ' (' + s.nbapp + ' apprenants)' : ''}${!s.attdeb ? ' · numéros à saisir' : ''}`, ['Attestations'], late ? 'r' : 'o', s.fin || s.debut); }
    }
    if (m.fonc === 'rapports' && s.rapport !== 'Oui' && s.rapport !== 'N/A'){
      const fin = s.fin || s.debut; if (!fin) continue;
      const tags = ['Rapport'].concat(s.pres === 'Oui' ? [] : ['Évaluations']);
      if (dpIn(s) && dpComplet(s)){ const e = dpEch(s); add(s, 'rpf', `Dossier complet (feuille signée, évaluations, rapport de l'intervenant) · rapport final à transmettre au client avant le ${tnD(e)}`, ['Rapport'], e < t ? 'r' : 'o', e); } // patch51
      { const rr = riLast(s.id); if (rr && !dpComplet(s)) add(s, 'rpi', `📄 Rapport ${riLib(s)} de l'intervenant reçu le ${tnD(rr.t.slice(0, 10))} · préparer la version finale`, ['Rapport'], fin < t && dEnd > 7 ? 'r' : 'o', fin); } // patch44
      { const st = evStat(s.id); if (st && st.n && !dpComplet(s)) add(s, 'eval', `${st.n} évaluation${st.n > 1 ? 's' : ''} à chaud reçue${st.n > 1 ? 's' : ''} · ${st.glob.toFixed(1).replace('.', ',')}/5, ${st.sat} % de satisfaction · synthèse à intégrer au rapport`, ['Évaluations', 'Rapport'], fin < t && -days(fin) >= 2 ? 'o' : 'i', fin); }
      if (fin >= w0 && fin <= w1) add(s, 'actif', `Rapport actif cette semaine · fin ${tnD(fin)}`, tags, fin < t ? 'o' : 'i', fin);
      else if (fin < t && dEnd > 7) add(s, 'instance', `Rapport en instance depuis ${dEnd - 7} j (fin le ${tnD(fin)})`, tags, 'r', fin);
      else if (fin < t) add(s, 'actif', `Rapport à rédiger · fin ${tnD(fin)}`, tags, 'o', fin);
    }
    if (m.fonc === 'compte' && pfOf(s.client) === m.pf){
      if (false && !fpSent(s) && !s.nbapp && s.form !== 'N/A' && d !== null && d >= 0 && d <= 7 && !ended) add(s, 'fpnb', `Nombre d'apprenants à saisir · la feuille de présence part à l'intervenant dès qu'il est connu (J-3) · début ${d === 0 ? "aujourd'hui" : 'dans ' + d + ' j'}`, ['Présence'], d <= 3 ? 'r' : 'o', s.debut); // patch47
      { const TG = {bc: 'BC', form: 'Intervenant', liste: 'Liste apprenants', docs: 'Documents'}, miss = AVANT.filter(([k]) => s[k] !== 'N/A' && !isDone(s, k)); // patch122 : une seule ligne par session
        if (d !== null && d >= 0 && d <= 15 && miss.length) add(s, 'bc', `${miss.map(x => x[1]).join(', ')} : ${d < 2 ? 'délai dépassé' : 'à cocher avant le ' + tnD(rgEch(s, 'docs'))} · début ${d === 0 ? "aujourd'hui" : 'dans ' + d + ' j'}`, miss.map(([k]) => TG[k]), d < 2 ? 'r' : d === 2 ? 'o' : 'i', rgEch(s, 'docs')); }
      if (ended && s.factenv !== 'Oui' && s.factenv !== 'N/A') add(s, 'fact', `Facture à envoyer${+s.ht ? '' : ' · montant HT à compléter'}`, ['Facture'], dEnd > 7 ? 'r' : 'o', s.fin || s.debut);
    }
  }
  return out;
}
function tnList(mid){
  const man = TK.filter(x => x.pour === mid && !x.fait && !tkAuto(x)).map(x => ({...x, ech: tkEch(x)})).map(x => { const d = days(x.ech); const s = x.sess ? S.find(y => y.id === x.sess) : null;
    return {...x, k: 'm_' + x.id, grp: 'man', niv: d !== null && d < 0 ? 'r' : tkSt(x) === 'reprise' || (x.tags || []).includes('Urgent') || (d !== null && d <= 1) ? 'o' : 'i', sub: s ? tnSess(s) : (x.note || '')}; });
  return [...tnAuto(mid), ...man].sort((a, b) => ({r: 0, o: 1, i: 2}[a.niv] - {r: 0, o: 1, i: 2}[b.niv]) || String(a.ech || '9').localeCompare(String(b.ech || '9')));
}
function bindTn(m){
  m.querySelectorAll('[data-tnw]').forEach(b => b.addEventListener('click', ev => { if (ev.target.closest('[data-tnbell]')){ tnOpen(b.dataset.tnw); return; } TN.m = b.dataset.tnw; TN.tag = ''; render(); }));
  m.querySelectorAll('[data-tntag]').forEach(b => b.addEventListener('click', () => { TN.tag = b.dataset.tntag; render(); }));
  m.querySelectorAll('[data-tkdone]').forEach(b => b.addEventListener('click', async () => { const x = TK.find(y => y.id === b.dataset.tkdone); if (!x || !db) return; const d = {...x}; delete d.id; d.fait = new Date().toISOString(); d.faitPar = ME || '';
    try { await db.collection('taches').doc(x.id).set(d); toast('Tâche terminée'); } catch(e){ toast("Échec de l'enregistrement"); } }));
  const n = m.querySelector('#tk-new'); if (n) n.onclick = () => tkOpen();
  m.querySelectorAll('[data-tnqr]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); qrOpen(b.dataset.tnqr); }));
}
const qrDates = s => { const a = pd(s.debut), b = pd(s.fin || s.debut); if (!a) return ''; const f = d => d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}); return b && +b !== +a ? `du ${a.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'})} au ${f(b)}` : `le ${f(a)}`; };
function intvOf(name){ const n = nrm(name); if (!n) return null; const toks = n.split(/[\s\-_]+/).filter(w => w.length > 2 && !['dr','pr','mme','m.'].includes(w));
  return REF.formateurs.find(r => nrm(r[1]) === n) || REF.formateurs.find(r => { const t = nrm(r[1]).split(/[\s\-_]+/); return toks.length >= 2 && toks.every(w => t.includes(w)); }) || null; }
const qrMailOk = m => /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(m || '');
let EVAL = {};
function evStat(sid){
  const e = EVAL[sid]; if (!e) return null;
  const reps = Object.entries(e.rep).map(([id, r]) => ({id, ...r})).filter(r => Array.isArray(r.q) && r.q.length === 5).sort((a, b) => String(b.t).localeCompare(String(a.t)));
  const n = reps.length; if (!n) return {n: 0, reps, e};
  const moy = [0, 1, 2, 3, 4].map(i => reps.reduce((a, r) => a + (+r.q[i] || 0), 0) / n);
  const all = reps.flatMap(r => r.q.map(Number)), glob = all.reduce((a, b) => a + b, 0) / all.length;
  const sat = Math.round(100 * all.reduce((a, b) => a + b, 0) / (5 * all.length)); // taux = moyenne des 5 critères, jamais la part des notes 4 et 5
  return {n, reps, e, moy, glob, sat, last: reps[0].t};
}
const TAG_COL = {Documents: '#2E86DE', Logistique: '#8E44AD', Intervenant: '#16A085', 'Liste apprenants': '#CA6F1E', Attestations: '#1F5FA8', Rapport: '#27AE60', 'Évaluations': '#38B6FF', BC: '#B7950B', Facture: '#7281A4', Urgent: '#E74C3C'};
const tagC = g => TAG_COL[g] || '#7281A4';
const tagPill = g => `<span class="tg" style="background:${tagC(g)}1f;color:${tagC(g)};border:1px solid ${tagC(g)}55">${esc(g)}</span>`;
const SP_ITEMS = [['form', 'Intervenant'], ['liste', 'Liste'], ['prep', 'Préparation'], ['docs', 'Documents'], ['logist', 'Logistique'], ['bc', 'BC'], ['qrenv', 'QR évaluation']];
const spDone = (s, k) => k === 'qrenv' ? !!s.qrenv || isDone(s, 'docs') : (s[k] === 'N/A' || isDone(s, k) || (k === 'prep' && isDone(s, 'docs')));
const spJour = d => { const x = pd(d); return x ? x.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}) : '—'; };
function spBlock(){
  const t = ymd(today()), [a0, a1] = wkRange(0), [b0, b1] = wkRange(1);
  const L = SXQ().filter(s => s.debut && (s.fin || s.debut) >= t && s.debut <= b1 && tnOn(s));
  const row = s => { const miss = SP_ITEMS.filter(([k]) => !spDone(s, k)), d = days(s.debut), pct = Math.round(100 * (SP_ITEMS.length - miss.length) / SP_ITEMS.length);
    const niv = !miss.length ? 'v' : d < 2 ? 'r' : d === 2 ? 'o' : 'i', lib = !miss.length ? 'Prête' : d <= 0 ? 'En cours' : d === 1 ? 'Demain' : 'Dans ' + d + ' j';
    return `<tr class="spr ${niv}" data-open="${esc(s.id)}"><td class="d"><b>${esc(spJour(s.debut))}</b><div class="note">${esc(lib)}</div></td><td><span class="who">${logo(s.client, 's')}<b>${esc(s.client)}</b></span> ${esc(s.titre)}<div class="note">${esc(s.formateur || 'Intervenant à préciser')}${s.lieu ? ' · ' + esc(s.lieu) : ''}</div></td>
      <td class="hide-s">${spPills(miss, niv)}</td><td class="sppct"><span class="evbar"><i style="width:${pct}%;background:${niv === 'v' ? 'var(--grn)' : niv === 'r' ? 'var(--red)' : niv === 'o' ? 'var(--ora)' : 'var(--sky)'}"></i></span><small>${pct} %</small><div class="sp-tel">${spPills(miss, niv)}</div></td></tr>`; };
  const part = (lib, x0, x1) => { const xs = L.filter(s => s.debut >= x0 && s.debut <= x1 || (s.debut < x0 && (s.fin || s.debut) >= x0 && x0 === a0)).sort((p, q) => p.debut.localeCompare(q.debut));
    const r = xs.filter(s => SP_ITEMS.some(([k]) => !spDone(s, k)) && days(s.debut) < 2).length;
    return `<div class="sppart"><h2 class="tnh">${lib} <span class="note">du ${esc(tnD(x0))} au ${esc(tnD(x1))} · ${xs.length} session(s)${r ? ` · <em class="spred">${r} en retard</em>` : ''}</span></h2>${xs.length ? `<table class="sptab"><tbody>${xs.map(row).join('')}</tbody></table>` : '<p class="note">Aucune session.</p>'}</div>`; };
  return `<div class="spbox"><div class="sphd"><b>🎯 Sessions prioritaires</b><span class="note">Ce qu'il reste à préparer, session par session. Cliquez sur une ligne pour ouvrir la fiche. Rouge : le délai (2 jours avant le début) est dépassé et ce n'est pas coché.</span></div>
    ${part('Cette semaine', a0, a1)}${part('Semaine prochaine', b0, b1)}</div><h2 class="tnh">Toutes les sessions</h2>`;
}
let PS_T = null, PS_RX = 0, PS_Q = '', PS_F = false;
const psNom = c => typeof presNomP === 'function' ? presNomP(c) : String(c || '');
const psNorm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function psList(){
  const t = ymd(today()), M = {};
  for (const s of SX()){ const c = s.client; if (!c || /non précisé/i.test(c)) continue;
    const m = M[c] ||= {c, n: 0, next: '', last: ''}; m.n++;
    const f = s.fin || s.debut;
    if (f && f >= t){ if (!m.next || s.debut < m.next) m.next = s.debut; }
    else if (s.debut && s.debut > m.last) m.last = s.debut; }
  return Object.values(M).sort((a, b) => (a.next && b.next) ? a.next.localeCompare(b.next) : a.next ? -1 : b.next ? 1 : (b.last || '').localeCompare(a.last || '') || a.c.localeCompare(b.c));
}
const psKeys = c => { const n = psNorm(c); return n + ' ' + ALIAS.filter(a => n.includes(a[0])).map(a => a[1]).join(' '); };
function psTile(x){
  const on = filt.client === x.c, k = logoKey(x.c);
  const lg = k ? `<span class="ps-lg"><img src="${REF.logos[k]}" alt=""></span>` : `<span class="ps-lg mono">${esc(psNom(x.c).replace(/\(.*\)/, '').replace(/[^\p{L}\p{N}\s–-]+/gu, ' ').split(/[\s–-]+/).filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase())}</span>`;
  const info = x.next ? `Prochaine le ${fd(x.next)}` : x.last ? `Dernière le ${fd(x.last)}` : 'Sans date';
  return `<button type="button" class="ps-t${on ? ' on' : ''}${x.next ? ' av' : ''}" data-psc="${esc(x.c)}" data-k="${esc(psKeys(x.c))}" aria-pressed="${on}" title="Voir toutes les sessions de ${esc(psNom(x.c))}">${lg}<b>${esc(psNom(x.c))}</b><small>${x.n} session${x.n > 1 ? 's' : ''} · ${esc(info)}</small></button>`;
}
function psBlock(){
  const L = psList(), cur = filt.client;
  return `<section class="ps-box" aria-label="Rechercher par partenaire"><div class="ps-hd"><h2>🔎 Rechercher par partenaire</h2>
    <div class="ps-sr"><input id="ps-q" type="search" list="ps-dl" autocomplete="off" placeholder="Tapez le nom d'un partenaire (ex. Djezzy, AGB, Biolux…)" aria-label="Nom du partenaire"><datalist id="ps-dl">${L.map(x => `<option value="${esc(psNom(x.c))}">`).join('')}</datalist></div>
    <span class="ps-ctl"><button type="button" class="btn alt sm" id="ps-prev" aria-label="Défiler vers la gauche">‹</button><button type="button" class="btn alt sm" id="ps-play" aria-label="Mettre en pause le défilé">⏸</button><button type="button" class="btn alt sm" id="ps-next" aria-label="Défiler vers la droite">›</button></span></div>
    <div class="ps-trk" id="ps-trk" tabindex="0">${L.map(psTile).join('')}</div>
    <p class="note ps-n" id="ps-n">${L.length} partenaire${L.length > 1 ? 's' : ''} · ceux qui ont une session à venir passent en premier · touchez un logo pour voir toutes ses sessions, y compris les précédentes.</p></section>
    ${cur ? psHead(cur) : ''}`;
}
function psHead(c){
  const all = SX().filter(s => s.client === c), t = ymd(today());
  const av = all.filter(s => (s.fin || s.debut || '9999') >= t).length, hi = all.filter(isHist).length;
  return `<div class="ps-sel"><span class="ps-lg xl">${logoKey(c) ? `<img src="${REF.logos[logoKey(c)]}" alt="Logo ${esc(psNom(c))}">` : esc(psNom(c).slice(0, 2).toUpperCase())}</span>
    <div class="ps-sel-t"><h2>${esc(psNom(c))}</h2><p><b>${all.length}</b> session${all.length > 1 ? 's' : ''} au total · <b>${av}</b> à venir ou en cours · <b>${all.length - av}</b> précédente${all.length - av > 1 ? 's' : ''}${hi ? ` (dont ${hi} avant le 1<sup>er</sup> novembre 2026)` : ''}</p></div>
    <span class="ps-sel-a"><button type="button" class="btn alt" data-client="${esc(c)}">Fiche du partenaire</button><button type="button" class="btn sky" id="ps-x">✕ Tous les partenaires</button></span></div>`;
}
function psRows(rows){
  const t = ymd(today()), up = rows.filter(s => (s.fin || s.debut || '9999') >= t).sort((a, b) => (a.debut || '9999').localeCompare(b.debut || '9999')),
    old = rows.filter(s => !up.includes(s)).sort((a, b) => (b.debut || '').localeCompare(a.debut || ''));
  const tr = s => `<tr data-open="${esc(s.id)}"><td class="d">${fd(s.debut)}${s.fin && s.fin !== s.debut ? ' → ' + fd(s.fin) : ''}</td><td>${esc(s.titre)}${isNewS(s) ? ' <span class="pill p-n">🆕 Nouvelle</span>' : ''}${isHist(s) ? ' <span class="pill p-x">Historique</span>' : ''}<div class="note">${esc(s.parcours || '')}</div></td><td class="hide-s">${esc(s.formateur || '')}</td><td class="hide-s">${esc(etat(s))}</td><td>${pill(s)}</td></tr>`;
  const grp = (lib, L) => `<tr class="grp"><td colspan="5"><b>${lib} (${L.length})</b></td></tr>` + (L.length ? L.map(tr).join('') : `<tr><td colspan="5" class="note">Aucune.</td></tr>`);
  return grp('À venir et en cours', up) + grp('Sessions précédentes', old);
}
function bindPs(m){
  clearInterval(PS_T); PS_T = null;
  const trk = m.querySelector('#ps-trk'); if (!trk) return;
  const q = m.querySelector('#ps-q'), n = m.querySelector('#ps-n'), N0 = n ? n.innerHTML : '';
  const tiles = [...trk.querySelectorAll('[data-psc]')];
  const pick = c => { filt.client = c; filt.q = ''; PS_Q = ''; PS_F = false; PS_RX = 0; render(); requestAnimationFrame(() => { const b = racine.querySelector('.ps-sel'); if (b) b.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }); };
  tiles.forEach(b => b.addEventListener('click', () => pick(filt.client === b.dataset.psc ? '' : b.dataset.psc)));
  const x = m.querySelector('#ps-x'); if (x) x.onclick = () => pick('');
  const match = () => { const v = psNorm(q.value.trim()); return v ? tiles.filter(b => b.dataset.k.includes(v) || psNorm(b.textContent).includes(v)) : tiles; };
  const apply = user => { const L = match(), v = q.value.trim(); PS_Q = q.value;
    tiles.forEach(b => b.hidden = !L.includes(b)); if (user) trk.scrollLeft = PS_RX = 0; paused = paused0 || !!v; sync();
    const exact = user && tiles.find(b => psNorm(psNom(b.dataset.psc)) === psNorm(v));
    if (exact){ pick(exact.dataset.psc); return; }
    if (n) n.innerHTML = v ? (L.length ? `${L.length} partenaire(s) trouvé(s) · touchez le logo, ou appuyez sur Entrée${L.length === 1 ? '' : ' pour le premier'}` : 'Aucun partenaire trouvé. Essayez une partie du nom.') : N0; };
  q.addEventListener('input', () => apply(true));
  q.addEventListener('focus', () => PS_F = true); q.addEventListener('blur', () => PS_F = false);
  q.addEventListener('keydown', e => { if (e.key === 'Enter'){ const L = match(); if (q.value.trim() && L.length){ e.preventDefault(); pick(L[0].dataset.psc); } } if (e.key === 'Escape'){ q.value = ''; q.dispatchEvent(new Event('input')); } });
  // Défilé automatique : pause au survol, au clavier, pendant une recherche ; aucun mouvement si l'utilisateur préfère réduire les animations.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused0 = calm || !!filt.client, paused = paused0, hover = false;
  const pb = m.querySelector('#ps-play');
  const sync = () => { if (pb){ pb.textContent = paused ? '▶' : '⏸'; pb.setAttribute('aria-label', paused ? 'Relancer le défilé' : 'Mettre en pause le défilé'); } };
  sync();
  if (pb) pb.onclick = () => { paused = paused0 = !paused; sync(); };
  const step = d => trk.scrollBy({left: d * Math.max(260, trk.clientWidth * .7), behavior: calm ? 'auto' : 'smooth'});
  m.querySelector('#ps-prev').onclick = () => step(-1); m.querySelector('#ps-next').onclick = () => step(1);
  trk.addEventListener('mouseenter', () => hover = true); trk.addEventListener('mouseleave', () => hover = false);
  trk.addEventListener('focusin', () => hover = true); trk.addEventListener('focusout', () => hover = false);
  trk.addEventListener('touchstart', () => { paused = paused0 = true; sync(); }, {passive: true});
  trk.addEventListener('scroll', () => { PS_RX = trk.scrollLeft; }, {passive: true});
  const sel = trk.querySelector('.ps-t.on');
  if (PS_Q){ q.value = PS_Q; apply(false); }
  if (PS_F){ q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  trk.scrollLeft = PS_RX || (sel ? Math.max(0, sel.offsetLeft - trk.offsetLeft - 20) : 0);
  PS_T = setInterval(() => { if (!trk.isConnected){ clearInterval(PS_T); return; }
    if (paused || hover || document.hidden || trk.scrollWidth <= trk.clientWidth) return;
    if (trk.scrollLeft + trk.clientWidth >= trk.scrollWidth - 2) trk.scrollLeft = 0; else trk.scrollLeft += 1; }, 30);
}
function vSessionsP(){ const h = vSessions(), i = h.indexOf('</p>'), top = psBlock() + (filt.client ? '<h2 class="tnh">Toutes les sessions du partenaire</h2>' : spBlock()); return i < 0 ? top + h : h.slice(0, i + 4) + top + h.slice(i + 4); }
function vTaches(){
  const who = isDirU() ? TN_FC : (ME_M && TN_FC.includes(ME_M.id) ? [ME_M.id] : TN_FC);
  if (!who.includes(TN.m)) TN.m = ME_M && who.includes(ME_M.id) ? ME_M.id : who[0];
  const all = tnList(TN.m), t = ymd(today()), old = ymd(addD(today(), -21)), vu = tnVu(TN.m);
  const tags = [...new Set(all.flatMap(x => x.tags || []))];
  const L = TN.tag ? all.filter(x => (x.tags || []).includes(TN.tag)) : all;
  const isOld = x => x.auto && x.niv === 'r' && x.ech && x.ech < old;
  const nouv = x => !x.auto && x.cree && x.cree > vu;
  const row = x => `<div class="tnr ${x.niv}${nouv(x) ? ' tnnew' : ''}"><div><b>${nouv(x) ? '<span class="pill p-n">Nouveau</span> ' : ''}${esc(x.titre)}</b>${window.EVR ? EVR.puces(x.id) : ''}<div class="note">${esc(x.sub || '')}${x.ech ? ' · ' + tnD(x.ech) : ''}${(x.tags || []).length ? ' ' + (x.tags || []).map(tagPill).join(' ') : ''}${!x.auto && x.par ? `<span class="hby note" data-uid="${esc(x.par)}"></span>` : ''}</div></div>
    <div class="acts">${(x.grp === 'qr' || x.grp === 'evrel') ? `<button type="button" class="btn sm sky" data-tnqr="${esc(x.sess)}">📱 Envoyer</button>` : ''}${x.sess ? `<button type="button" class="btn sm alt" data-open="${esc(x.sess)}">Fiche</button>` : ''}${x.auto ? '' : `<button type="button" class="btn sm" data-tkdone="${esc(x.id)}">✓ Fait</button>`}</div></div>`;
  const cur = L.filter(x => !isOld(x)), arr = L.filter(isOld);
  const B = [['r', '🔴 En retard', 'Délai dépassé et non coché'], ['o', '🟠 Cette semaine', 'À traiter dans les prochains jours'], ['i', '🔵 À venir', 'À anticiper']];
  const nNew = all.filter(nouv).length;
  return `<h1>Mes tâches</h1><p class="sub">Les tâches calculées se ferment toutes seules quand la case est cochée dans la fiche ; les tâches attribuées se ferment avec « ✓ Fait ».</p>
  <div class="bar tnchips">${who.map(k => { const n = tnList(k), r = n.filter(x => x.niv === 'r').length, u = tnUnread(k).length; return `<button type="button" class="tnc ${k === TN.m ? 'on' : ''}" data-tnw="${k}">${typeof tav === 'function' ? tav(k, 28) : ''}<span><b>${esc(mName(k))}</b><small>${n.length} tâche(s)${r ? ` · <em>${r} en retard</em>` : ''}</small></span>${u && !bmOn() ? `<i class="tnb" title="Notifications non lues" data-tnbell="${k}">🔔 ${u}</i>` : ''}</button>`; }).join('')}</div>
  ${nNew ? `<div class="tnalert">🔔 <b>${nNew} nouvelle${nNew > 1 ? 's' : ''} tâche${nNew > 1 ? 's' : ''} attribuée${nNew > 1 ? 's' : ''}</b> à ${esc(mName(TN.m))}. Elle${nNew > 1 ? 's sont' : ' est'} signalée${nNew > 1 ? 's' : ''} « Nouveau » ci-dessous.<button type="button" class="btn sm" data-tnread="${esc(TN.m)}">J'ai vu</button></div>` : ''}
  <div class="bar tagbar"><button type="button" class="tgf ${!TN.tag ? 'on' : ''}" data-tntag="">Tous <b>${all.length}</b></button>${tags.map(g => `<button type="button" class="tgf ${TN.tag === g ? 'on' : ''}" data-tntag="${esc(g)}" style="--tc:${tagC(g)}"><i></i>${esc(g)} <b>${all.filter(x => (x.tags || []).includes(g)).length}</b></button>`).join('')}<button type="button" class="btn sky sm" id="tk-new" style="margin-left:auto">+ Attribuer une tâche</button></div>
  <div class="tnsum"><div class="r"><b>${cur.filter(x => x.niv === 'r').length}</b><span>en retard</span></div><div class="o"><b>${cur.filter(x => x.niv === 'o').length}</b><span>cette semaine</span></div><div class="i"><b>${cur.filter(x => x.niv === 'i').length}</b><span>à venir</span></div><div><b>${arr.length}</b><span>arriéré</span></div></div>
  ${B.map(([n, lib, sub]) => { const xs = cur.filter(x => x.niv === n); return `<h2 class="tnh">${lib} <span class="note">(${xs.length}) · ${sub}</span></h2>${xs.length ? xs.map(row).join('') : '<p class="note">Rien ici.</p>'}`; }).join('')}
  ${(() => { const F = TK.filter(x => x.pour === TN.m && tkAuto(x)); return F.length ? `<details class="tnarr" open><summary>✅ Faites, rien à cocher de plus : ${F.length}</summary>${F.map(x => `<div class="tnr g"><div><b>${tkPillSt(x)} ${esc(x.titre)}</b>${window.EVR ? EVR.puces(x.id) : ''}<div class="note">${tkLien(x) === 'docs' ? 'documents envoyés' : 'logistique validée'}</div></div><div class="acts"><button type="button" class="btn sm alt" data-open="${esc(x.sess)}">Fiche</button></div></div>`).join('')}</details>` : ''; })()}
  ${arr.length ? `<details class="tnarr"><summary>🗂 Arriéré : ${arr.length} tâche(s) de plus de 3 semaines</summary>${arr.map(row).join('')}</details>` : ''}`;
}
function bindTk2(m){
  
  m.querySelectorAll('[data-tnread]').forEach(b => b.addEventListener('click', () => tnMarkRead(b.dataset.tnread)));
}
const tkMeKey = () => (ME_M && TN_FC.includes(ME_M.id)) ? ME_M.id : (isDirU() ? 'direction' : (ME_M?.id || ''));
const tkSt = x => x.conf ? 'confirme' : x.fait ? 'fait' : tkAuto(x) ? 'auto' : (x.st || '');
const TK_ST = {auto: ['✅ Fait', 'p-g'], '': ['À faire', 'p-x'], cours: ['🔵 En cours', 'p-s'], bloq: ['⚠ Bloquée', 'p-r'], reprise: ['↩ À reprendre', 'p-r'], fait: ['✅ Achevée · à confirmer', 'p-g'], confirme: ['👍 Confirmée', 'p-g']};
const tkPillSt = x => { const [l, c] = TK_ST[tkSt(x)] || TK_ST['']; return `<span class="pill ${c}">${l}</span>` + (x.recu && !['fait', 'confirme', 'auto'].includes(tkSt(x)) ? ` <span class="pill p-s" title="Réception confirmée le ${esc(new Date(x.recu).toLocaleString('fr-FR'))}">👍 Bien reçue</span>` : ''); };
const TAG2F = {Logistique: ['logist', 'Logistique validée'], Documents: ['prep', 'Documents préparés'], Intervenant: ['form', 'Formateur confirmé'], 'Liste apprenants': ['liste', 'Liste apprenants'],
  Attestations: ['attest', 'Attestations envoyées'], Rapport: ['rapport', 'Rapport transmis'], BC: ['bc', 'BC reçu'], Facture: ['factenv', 'Facture envoyée'], 'Évaluations': ['pres', 'Présence & évaluations']};
const TK_VUE = {v: 'mes', p: ''};
function vConfiees(){
  const me = tkMeKey(), dir = isDirU();
  const mine = TK.filter(x => dir ? true : tkGv(x) === me), who = [...new Set(mine.map(x => x.pour))].filter(k => TN_FC.includes(k));
  const L = TK_VUE.p ? mine.filter(x => x.pour === TK_VUE.p) : mine, t = ymd(today()), old = new Date(Date.now() - 30 * 864e5).toISOString();
  const late = tkTard; // patch122
  const G = [['fait', '✅ Achevées : à confirmer', x => tkSt(x) === 'fait'], ['bloq', '⚠ Bloquées : besoin d\'aide', x => tkSt(x) === 'bloq'], ['retard', '🔴 En retard', x => late(x) && tkSt(x) !== 'bloq'],
    ['cours', '🔵 En cours', x => !late(x) && tkSt(x) === 'cours'], ['afaire', 'Dans les délais', x => !late(x) && ['', 'reprise'].includes(tkSt(x))], ['auto', '✅ Faites : la case est cochée dans la session', x => tkSt(x) === 'auto']];
  const row = x => { const s = x.sess ? S.find(y => y.id === x.sess) : null, st = tkSt(x);
    const info = st === 'fait' && x.cr ? `<div class="tkcr">📝 ${esc(x.cr)}</div>` : st === 'bloq' && x.bloqMsg ? `<div class="tkcr r">⚠ ${esc(x.bloqMsg)}</div>` : st === 'reprise' && x.motifR ? `<div class="tkcr r">↩ ${esc(x.motifR)}</div>` : '';
    const acts = st === 'fait' ? `<button type="button" class="btn sm" data-tkok="${esc(x.id)}">👍 Confirmer</button><button type="button" class="btn sm alt" data-tka="${esc(x.id)}" data-q="reprise">↩ À reprendre</button>` : ['confirme', 'auto'].includes(st) ? '' : `<button type="button" class="btn sm alt" data-tka="${esc(x.id)}" data-q="relance">🔔 Relancer</button>`;
    return `<div class="tnr ${st === 'bloq' || late(x) ? 'r' : ['fait', 'auto'].includes(st) ? 'g' : 'i'}"><div><b>${esc(x.titre)}</b>${window.EVR ? EVR.puces(x.id) : ''}<div class="note">${typeof tav === 'function' ? tav(x.pour, 20) : ''} ${esc(mName(x.pour))} · ${tkPillSt(x)}${tkEch(x) ? ' · échéance ' + tnD(tkEch(x)) : ''}${s ? ' · ' + esc(tnSess(s)) : ''}${(x.tags || []).length ? ' ' + x.tags.map(tagPill).join(' ') : ''}${dir && tkGv(x) !== 'direction' ? ` · confiée par ${esc(mName(tkGv(x)))}` : ''}${x.relance ? ` · relancée ${esc(ago(x.relance))}` : ''}</div>${info}</div>
      <div class="acts">${s ? `<button type="button" class="btn sm alt" data-open="${esc(s.id)}">Fiche</button>` : ''}${acts}</div></div>`; };
  const conf = L.filter(x => tkSt(x) === 'confirme' && (x.conf || '') > old);
  return `<h1>Mes tâches</h1><p class="sub">📤 Les tâches que ${dir ? 'la direction et l\'équipe ont' : 'vous avez'} confiées, et où elles en sont. Une tâche achevée attend votre 👍 ou un ↩ ; « Relancer » envoie un rappel (🔔 + e-mail).</p>
  ${tkTabs()}
  <div class="bar tnchips"><button type="button" class="tgf ${!TK_VUE.p ? 'on' : ''}" data-tkp="">Toutes <b>${mine.filter(x => !['confirme', 'auto'].includes(tkSt(x))).length}</b></button>${who.map(k => `<button type="button" class="tgf ${TK_VUE.p === k ? 'on' : ''}" data-tkp="${k}">${esc(mName(k))} <b>${mine.filter(x => x.pour === k && !['confirme', 'auto'].includes(tkSt(x))).length}</b></button>`).join('')}</div>
  ${G.map(([k, lib, f]) => { const xs = L.filter(f).sort((a, b) => String(a.ech || '9').localeCompare(String(b.ech || '9'))); return xs.length ? `<h2 class="tnh">${lib} <span class="note">(${xs.length})</span></h2>${xs.map(row).join('')}` : ''; }).join('') || '<p class="note">Aucune tâche en cours.</p>'}
  ${conf.length ? `<details class="tnarr"><summary>👍 Confirmées ces 30 derniers jours : ${conf.length}</summary>${conf.map(row).join('')}</details>` : ''}`;
}
function tkTabs(){
  const me = tkMeKey(), dir = isDirU(), n = TK.filter(x => (dir || tkGv(x) === me) && ['fait', 'bloq'].includes(tkSt(x))).length;
  const canMes = ME_M && TN_FC.includes(ME_M.id) || dir;
  return `<div class="pfbar" role="group" aria-label="Vue">${canMes ? `<button type="button" class="chipf ${TK_VUE.v === 'mes' ? 'on' : ''}" data-tkv="mes">📥 Tâches à faire</button>` : ''}<button type="button" class="chipf ${TK_VUE.v === 'conf' ? 'on' : ''}" data-tkv="conf">📤 Tâches confiées${n ? ` <b class="tkbadge">${n}</b>` : ''}</button></div>`;
}
function vTaches(){
  if (TK_VUE.v === 'conf' || !(isDirU() || (ME_M && TN_FC.includes(ME_M.id)))) return vConfiees();
  const who = isDirU() ? TN_FC : (ME_M && TN_FC.includes(ME_M.id) ? [ME_M.id] : TN_FC);
  if (!who.includes(TN.m)) TN.m = ME_M && who.includes(ME_M.id) ? ME_M.id : who[0];
  const all = tnList(TN.m), t = ymd(today()), old = ymd(addD(today(), -21)), vu = tnVu(TN.m);
  const tags = [...new Set(all.flatMap(x => x.tags || []))];
  const L = TN.tag ? all.filter(x => (x.tags || []).includes(TN.tag)) : all;
  const isOld = x => x.auto && x.niv === 'r' && x.ech && x.ech < old;
  const nouv = x => !x.auto && x.cree && x.cree > vu;
  const row = x => `<div class="tnr ${x.niv}${nouv(x) ? ' tnnew' : ''}"><div><b>${nouv(x) ? '<span class="pill p-n">Nouveau</span> ' : ''}${!x.auto && tkSt(x) ? tkPillSt(x) + ' ' : ''}${esc(x.titre)}</b>${window.EVR ? EVR.puces(x.id) : ''}<div class="note">${esc(x.sub || '')}${x.ech ? ' · ' + tnD(x.ech) : ''}${(x.tags || []).length ? ' ' + (x.tags || []).map(tagPill).join(' ') : ''}${!x.auto ? ` · confiée par ${esc(mName(tkGv(x)))}` : ''}</div>${!x.auto && tkSt(x) === 'reprise' && x.motifR ? `<div class="tkcr r">↩ ${esc(x.motifR)}</div>` : ''}${!x.auto && tkSt(x) === 'bloq' && x.bloqMsg ? `<div class="tkcr r">⚠ ${esc(x.bloqMsg)}</div>` : ''}</div>
    <div class="acts">${(x.grp === 'qr' || x.grp === 'evrel') ? `<button type="button" class="btn sm sky" data-tnqr="${esc(x.sess)}">📱 Envoyer</button>` : ''}${x.sess ? `<button type="button" class="btn sm alt" data-open="${esc(x.sess)}">Fiche</button>` : ''}${x.auto ? '' : `${['', 'reprise'].includes(tkSt(x)) ? `<button type="button" class="btn sm alt" data-tkgo="${esc(x.id)}">🔵 Je m'en occupe</button>` : ''}<button type="button" class="btn sm" data-tka="${esc(x.id)}" data-q="fait">✅ Achevée</button>${tkSt(x) !== 'bloq' ? `<button type="button" class="btn sm alt" data-tka="${esc(x.id)}" data-q="bloq">⚠ Bloquée</button>` : ''}`}</div></div>`;
  const cur = L.filter(x => !isOld(x)), arr = L.filter(isOld);
  const B = [['r', '🔴 En retard', 'Délai dépassé et non coché'], ['o', '🟠 Cette semaine', 'À traiter dans les prochains jours'], ['i', '🔵 À venir', 'À anticiper']];
  const nNew = all.filter(nouv).length;
  return `<h1>Mes tâches</h1><p class="sub">Les tâches calculées se ferment toutes seules quand la case est cochée dans la fiche ; les tâches attribuées se ferment avec « ✅ Achevée » : la personne qui vous l'a confiée est prévenue.</p>
  ${tkTabs()}
  <div class="bar tnchips">${who.map(k => { const n = tnList(k), r = n.filter(x => x.niv === 'r').length, u = tnUnread(k).length; return `<button type="button" class="tnc ${k === TN.m ? 'on' : ''}" data-tnw="${k}">${typeof tav === 'function' ? tav(k, 28) : ''}<span><b>${esc(mName(k))}</b><small>${n.length} tâche(s)${r ? ` · <em>${r} en retard</em>` : ''}</small></span>${u && !bmOn() ? `<i class="tnb" title="Notifications non lues" data-tnbell="${k}">🔔 ${u}</i>` : ''}</button>`; }).join('')}</div>
  ${nNew ? `<div class="tnalert">🔔 <b>${nNew} nouvelle${nNew > 1 ? 's' : ''} tâche${nNew > 1 ? 's' : ''} attribuée${nNew > 1 ? 's' : ''}</b> à ${esc(mName(TN.m))}. Elle${nNew > 1 ? 's sont' : ' est'} signalée${nNew > 1 ? 's' : ''} « Nouveau » ci-dessous.<button type="button" class="btn sm" data-tnread="${esc(TN.m)}">J'ai vu</button></div>` : ''}
  <div class="bar tagbar"><button type="button" class="tgf ${!TN.tag ? 'on' : ''}" data-tntag="">Tous <b>${all.length}</b></button>${tags.map(g => `<button type="button" class="tgf ${TN.tag === g ? 'on' : ''}" data-tntag="${esc(g)}" style="--tc:${tagC(g)}"><i></i>${esc(g)} <b>${all.filter(x => (x.tags || []).includes(g)).length}</b></button>`).join('')}<button type="button" class="btn sky sm" id="tk-new" style="margin-left:auto">+ Attribuer une tâche</button></div>
  <div class="tnsum"><div class="r"><b>${cur.filter(x => x.niv === 'r').length}</b><span>en retard</span></div><div class="o"><b>${cur.filter(x => x.niv === 'o').length}</b><span>cette semaine</span></div><div class="i"><b>${cur.filter(x => x.niv === 'i').length}</b><span>à venir</span></div><div><b>${arr.length}</b><span>arriéré</span></div></div>
  ${B.map(([n, lib, sub]) => { const xs = cur.filter(x => x.niv === n); return `<h2 class="tnh">${lib} <span class="note">(${xs.length}) · ${sub}</span></h2>${xs.length ? xs.map(row).join('') : '<p class="note">Rien ici.</p>'}`; }).join('')}
  ${(() => { const F = TK.filter(x => x.pour === TN.m && tkAuto(x)); return F.length ? `<details class="tnarr" open><summary>✅ Faites, rien à cocher de plus : ${F.length}</summary>${F.map(x => `<div class="tnr g"><div><b>${tkPillSt(x)} ${esc(x.titre)}</b>${window.EVR ? EVR.puces(x.id) : ''}<div class="note">${tkLien(x) === 'docs' ? 'documents envoyés' : 'logistique validée'}</div></div><div class="acts"><button type="button" class="btn sm alt" data-open="${esc(x.sess)}">Fiche</button></div></div>`).join('')}</details>` : ''; })()}
  ${arr.length ? `<details class="tnarr"><summary>🗂 Arriéré : ${arr.length} tâche(s) de plus de 3 semaines</summary>${arr.map(row).join('')}</details>` : ''}`;
}
function bindTk3(m){
  m.querySelectorAll('[data-tka]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); tkAct(b.dataset.tka, b.dataset.q); }));
  m.querySelectorAll('[data-tkgo]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); tkStart(b.dataset.tkgo); }));
  m.querySelectorAll('[data-tkok]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); tkConfirm(b.dataset.tkok); }));
  m.querySelectorAll('[data-tkv]').forEach(b => b.addEventListener('click', () => { TK_VUE.v = b.dataset.tkv; render(); }));
  m.querySelectorAll('[data-tkp]').forEach(b => b.addEventListener('click', () => { TK_VUE.p = b.dataset.tkp; render(); }));
}
function UIV(){ return true; }
const UB_LAST = {}, UB_ALL = {};
function ubPost(m){
  if (!UIV()) return;
  m.querySelectorAll('[data-ubgo]').forEach(b => b.addEventListener('click', () => { view = b.dataset.ubgo; render(); }));
  const sub = m.querySelector(':scope > h1 + p.sub');
  if (sub && sub.textContent.length > 90){ sub.classList.add('ubsub'); sub.title = 'Cliquer pour lire l\'explication complète'; sub.addEventListener('click', () => sub.classList.toggle('open')); }
  if (UB_ALL[view] || view === 'annuaire' || (filt && filt.q)) return; // le répertoire et les recherches restent complets
  m.querySelectorAll('.tbl table tbody, table.sptab tbody').forEach(tb => {
    const rows = [...tb.rows].filter(r => !r.classList.contains('grp') && r.cells.length > 1); if (rows.length <= 25) return;
    rows.slice(15).forEach(r => r.classList.add('ubhid'));
    const tr = document.createElement('tr'); tr.className = 'ubmore'; tr.innerHTML = `<td colspan="${Math.max(...rows.slice(0, 3).map(r => r.cells.length))}"><button type="button" class="btn sm alt">Voir les ${rows.length - 15} autres lignes</button></td>`;
    tb.appendChild(tr); tr.querySelector('button').addEventListener('click', e => { e.stopPropagation(); UB_ALL[view] = true; tb.querySelectorAll('.ubhid').forEach(r => r.classList.remove('ubhid')); tr.remove(); });
  });
}
function spPills(miss, niv){
  if (!miss.length) return '<span class="pill p-v">Tout est prêt</span>';
  if (!UIV()) return miss.map(([, l]) => `<span class="pill p-r">${esc(l)}</span>`).join(' ');
  const cls = niv === 'r' ? 'p-r' : niv === 'o' ? 'p-o' : 'p-x';
  return `<span class="pill ${cls}" title="${esc('Manque : ' + miss.map(x => x[1]).join(', '))}">${miss.length} manquant${miss.length > 1 ? 's' : ''}</span>`;
}
let RI = {}, riSeen = null, RO = {};
const riConf = s => /^\s*conf[ée]rence/i.test(String(s?.titre || s?.formation || '')) || s?.type === 'conference';
const riLib = s => riConf(s) ? 'post-conférence' : 'post-formation';
const riLast = sid => { const r = RI[sid]; if (!r) return null; const L = Object.entries(r.rep).map(([id, x]) => ({id, ...x})).filter(x => x && x.t).sort((a, b) => String(b.t).localeCompare(String(a.t))); return L.length ? {...L[0], n: L.length, doc: r} : null; };
const presNomP = c => String(c || '').trim().split(/\s+/).map(w => /^[a-zà-ÿ]/.test(w) && w === w.toLowerCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w).join(' ');
let FP_ENV = {};
const fpSent = s => s.fpenv || (FP_ENV[s.id] && FP_ENV[s.id].le ? FP_ENV[s.id].le.slice(0, 10) : '');
let ENVX = {};
const ES_LIB = {j7: 'E-mail J-7 (support, feuille, QR)', j2: 'Aimable rappel J-2', fp: 'Feuille de présence', qr: 'Évaluation à chaud', rp: 'Rapport intervenant'};
let ES_F = 'tous';
function esJeudi(){ return today().getDay() === 4; }
function esSent(s, k){ const e = ENVX[s.id] && ENVX[s.id][k]; if (e && e.le) return {le: e.le.slice(0, 10), auto: !!e.auto, to: e.to || '', pl: !!e.pl};
  const v = k === 'fp' ? (typeof fpSent === 'function' ? fpSent(s) : s.fpenv) : k === 'qr' ? s.qrenv : k === 'j7' ? s.j7env : k === 'j2' ? s.j2env : s.rpenv; return v ? {le: v, auto: false} : null; }
const esExclu = s => ['Annulée', 'Reportée', 'Clôturée'].includes(s.statut) || /^DEMO-/i.test(s.id) || /\bTEST\b/.test(s.titre || '') || /MBA/i.test(s.client || '') || !s.debut;
function esEtat(s){
  const d = days(s.debut), e = days(s.fin || s.debut), J = esJeudi(), iv = intvOf(s.formateur), mail = iv && qrMailOk(iv[3]) ? iv[3] : '';
  const manque = []; if (!s.formateur) manque.push('intervenant non renseigné'); else if (!mail) manque.push(`e-mail de « ${s.formateur} » absent du Répertoire`);
  const r = {}, nbOk = parseInt(s.nbapp, 10) > 0;
  /* patch60 : e-mail unique J-7 (le jeudi jusqu'à J-9, rattrapage jusqu'à J-1) et aimable rappel J-2 (le jeudi J-2 à J-4), mêmes règles que envois_matin.js */
  { const j7 = esSent(s, 'j7'), ancien = !j7 && (esSent(s, 'fp') || esSent(s, 'qr')), m = [...manque]; // patch63 : nombre d'apprenants plus exigé
    const due = d !== null && d >= 1 && (d <= 7 || (J && d <= 9));
    r.j7 = j7 ? {st: 'envoye', ...j7} : ancien ? {st: 'ancien', fp: esSent(s, 'fp'), qr: esSent(s, 'qr')} : d === null || d <= 0 ? {st: 'retard'} : due ? (m.length ? {st: 'bloque', why: m} : {st: 'a_envoyer'}) : {st: 'prevu', quand: 'J-7', why: m}; }
  { const j7 = esSent(s, 'j7'), j2 = esSent(s, 'j2'), due = d !== null && d >= 1 && (d <= 2 || (J && d <= 4));
    r.j2 = j2 ? {st: 'envoye', ...j2} : !j7 ? (r.j7.st === 'ancien' || r.j7.st === 'retard' ? {st: 'na'} : {st: 'prevu', quand: 'J-2'}) : days(j7.le) > -3 ? {st: 'na'} : d === null || d <= 0 ? {st: 'retard'} : due ? (mail ? {st: 'a_envoyer'} : {st: 'bloque', why: manque}) : {st: 'prevu', quand: 'J-2'}; }
  { const due = d !== null && d >= 1 && (d <= 3 || (d === 4 && J)), m = [...manque];
    const se = esSent(s, 'fp'); r.fp = se ? {st: 'envoye', ...se} : d === null || d < 0 ? {st: 'passe'} : due ? (m.length ? {st: 'bloque', why: m} : {st: 'a_envoyer'}) : d <= 0 ? {st: 'retard'} : {st: 'prevu', quand: 'J-3', why: m}; }
  { const due = d !== null && ((d >= 0 && d <= 1) || (J && d >= 0 && d <= 3) || (d < 0 && e !== null && e >= 0));
    const se = esSent(s, 'qr'); r.qr = se ? {st: 'envoye', ...se} : s.pres === 'N/A' ? {st: 'na'} : e !== null && e < 0 ? {st: 'retard'} : due ? (manque.length ? {st: 'bloque', why: manque} : {st: 'a_envoyer'}) : {st: 'prevu', quand: 'J-1', why: manque}; }
  { const due = e !== null && ((e <= 0 && e >= -2) || (J && e >= 0 && e <= 2));
    const se = esSent(s, 'rp'); r.rp = se ? {st: 'envoye', ...se} : s.form === 'N/A' ? {st: 'na'} : e !== null && e < -2 ? {st: 'retard'} : due ? (manque.length ? {st: 'bloque', why: manque} : {st: 'a_envoyer'}) : {st: 'prevu', quand: 'dernier jour', why: manque}; }
  // ouvert / reçu
  const ro = (typeof RO !== 'undefined' && RO && RO[s.id]) || {};
  if (r.j7.st === 'envoye' || r.j7.st === 'ancien'){ const st = typeof evStat === 'function' ? evStat(s.id) : null; if (ro.evaluation && ro.evaluation.n) r.j7.ouv = ro.evaluation; if (st && st.n) r.j7.recu = st.n + ' évaluation' + (st.n > 1 ? 's' : ''); }
  if (r.qr.st === 'envoye'){ if (ro.evaluation && ro.evaluation.n) r.qr.ouv = ro.evaluation; const st = typeof evStat === 'function' ? evStat(s.id) : null; if (st && st.n) r.qr.recu = st.n + ' réponse' + (st.n > 1 ? 's' : ''); }
  if (r.rp.st === 'envoye'){ if (ro.rapport && ro.rapport.n) r.rp.ouv = ro.rapport; const rl = typeof riLast === 'function' ? riLast(s.id) : null; if (rl) r.rp.recu = 'rapport reçu'; }
  return r;
}
function esCell(c){
  const sh = x => tnD(String(x).slice(0, 10));
  const why = c.why && c.why.length ? `<small>${esc(c.why.join(' · '))}</small>` : '';
  if (c.st === 'envoye') return `<td class="es ok"><b>✓ Envoyé</b> ${esc(sh(c.le))}${c.auto ? ' · auto' : ''}${c.ouv ? `<small>👁 Lien ouvert${c.ouv.n > 1 ? ' (' + c.ouv.n + ' fois)' : ''}</small>` : ''}${c.recu ? `<small>📥 ${esc(c.recu)}</small>` : ''}</td>`;
  if (c.st === 'bloque') return `<td class="es ko"><b>⛔ Bloqué</b>${why}</td>`;
  if (c.st === 'a_envoyer') return `<td class="es go"><b>➜ Part au prochain envoi</b><small>7 h 53, du dimanche au jeudi</small></td>`;
  if (c.st === 'ancien') return `<td class="es ok"><b>Envoi en plusieurs e-mails</b><small>${c.fp ? 'Feuille ✓ ' + esc(sh(c.fp.le)) : 'Feuille : à J-3'} · ${c.qr ? 'Évaluation ✓ ' + esc(sh(c.qr.le)) : 'Évaluation : à J-1'}</small>${c.recu ? `<small>📥 ${esc(c.recu)}</small>` : ''}</td>`;
  if (c.st === 'retard') return `<td class="es late"><b>⏰ Non envoyé</b><small>échéance dépassée</small></td>`;
  if (c.st === 'prevu') return `<td class="es"><b>○ Prévu ${esc(c.quand)}</b>${c.why && c.why.length ? `<small class="warn">⚠ ${esc(c.why.join(' · '))}</small>` : ''}</td>`;
  return `<td class="es na">${c.st === 'na' ? 'Non requis' : '—'}</td>`;
}
function vEnvois(){
  const L = S.filter(s => !esExclu(s)).filter(s => { const d = days(s.debut), e = days(s.fin || s.debut); return d !== null && d <= 13 && e >= -2; })
    .sort((a, b) => (a.debut + a.client).localeCompare(b.debut + b.client)).map(s => ({s, r: esEtat(s)}));
  const all = L.flatMap(x => ['j7', 'j2', 'rp'].map(k => x.r[k]));
  const n = st => all.filter(c => c.st === st).length, nOuv = all.filter(c => c.ouv).length, nRec = all.filter(c => c.recu).length;
  const F = {tous: () => true, bloque: x => ['j7', 'j2', 'rp'].some(k => x.r[k].st === 'bloque' || x.r[k].st === 'retard' || (x.r[k].why && x.r[k].why.length)), semaine: x => days(x.s.debut) <= 6};
  const rows = L.filter(F[ES_F] || F.tous);
  let last = '', body = '';
  for (const x of rows){
    const s = x.s, jr = s.debut;
    if (jr !== last){ last = jr; body += `<tr class="esday"><td colspan="4">${esc(pd(jr).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'}))}</td></tr>`; }
    body += `<tr><td class="ess"><a href="#" data-es="${esc(s.id)}"><b>${esc(s.client)}</b></a> · ${esc(s.titre)}<small>${esc(s.formateur || 'intervenant à préciser')} · ${esc(qrDates(s))}${s.nbapp ? ' · ' + esc(s.nbapp) + ' apprenants' : ''}</small></td>${esCell(x.r.j7)}${esCell(x.r.j2)}${esCell(x.r.rp)}</tr>`;
  }
  setTimeout(() => {
    racine.querySelectorAll('[data-es]').forEach(a => a.onclick = ev => { ev.preventDefault(); openS(a.dataset.es); });
    racine.querySelectorAll('[data-esf]').forEach(b => b.onclick = () => { ES_F = b.dataset.esf; render(); });
  }, 0);
  return `<h1>Envois de la semaine</h1><p class="sub">Un seul e-mail à l'intervenant 7 jours avant (support PowerPoint, feuille de présence, QR de l'évaluation et du rapport), un aimable rappel 48 h avant, puis le rapport le dernier jour. Copie à la direction et à Ouarda. Les envois partent seuls chaque matin à 7 h 53 (du dimanche au jeudi), même si personne n'ouvre l'application. Une session à laquelle il manque une information est bloquée, jamais envoyée incomplète.</p>
  <div class="eskpi"><div><b>${n('envoye')}</b>envoyés</div><div><b>${nOuv}</b>liens ouverts</div><div><b>${nRec}</b>retours reçus</div><div class="go"><b>${n('a_envoyer')}</b>au prochain envoi</div><div class="ko"><b>${n('bloque')}</b>bloqués</div><div class="late"><b>${n('retard')}</b>non envoyés à temps</div></div>
  <div class="bar"><button class="chip ${ES_F === 'tous' ? 'on' : ''}" data-esf="tous" type="button">Deux semaines</button><button class="chip ${ES_F === 'semaine' ? 'on' : ''}" data-esf="semaine" type="button">7 prochains jours</button><button class="chip ${ES_F === 'bloque' ? 'on' : ''}" data-esf="bloque" type="button">À compléter (${L.filter(F.bloque).length})</button></div>
  ${rows.length ? `<table class="estab"><thead><tr><th>Session</th><th>${ES_LIB.j7}</th><th>${ES_LIB.j2}</th><th>${ES_LIB.rp}</th></tr></thead><tbody>${body}</tbody></table>` : '<p class="note">Aucune session dans cette période.</p>'}`;
}
function esTacheMail(s, d){ const iv = intvOf(s.formateur); return !esExclu(s) && d !== null && d >= 0 && d <= 7 && (!s.formateur || !(iv && qrMailOk(iv[3]))); }
let DP = {}, DP_BUSY = false, DPV = {f: 'todo'};
const DP_DEP = '2026-11-01';
const dpFin = s => s.fin || s.debut || '';
const dpEnded = s => { const f = dpFin(s); return !!f && f < ymd(today()); };
const dpIn = s => !!dpFin(s) && dpFin(s) >= DP_DEP && !isMBA(s) && s.form !== 'N/A' && s.rapport !== 'N/A' && !['Annulée', 'Reportée'].includes(s.statut) && !(typeof isHist === 'function' && isHist(s));
const dpR = s => { const r = riLast(s.id); return r ? r.t : ''; };
const dpE = s => { const st = evStat(s.id); return st && st.n && dpEnded(s) ? st.last : ''; };
const dpF = s => s.fprecu || '';
const dpDone = s => s.rapport === 'Oui';
const dpComplet = s => !!(dpR(s) && dpE(s) && dpF(s));
function dpOuvres(iso, n){ const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); let k = 0; while (k < n){ d.setDate(d.getDate() + 1); if (d.getDay() !== 5 && d.getDay() !== 6) k++; } return ymd(d); }
const dpEch = s => { const c = DP[s.id]?.complet || (dpComplet(s) ? [dpR(s), dpE(s), dpF(s)].sort().pop() : ''); return c ? dpOuvres(c, 3) : ''; };
const dpCanTick = () => !!(ROLE?.own || ROLE?.adm || isDirU() || (ME_M && ['loudmila', 'ouarda'].includes(ME_M.id)));
function dpCell(st, main, sub, act){ return `<td class="dpc ${st}"><div class="dpst"><i></i><b>${main}</b></div>${sub ? `<div class="dpsub">${sub}</div>` : ''}${act || ''}</td>`; }
function dpRow(s){
  const t = ymd(today()), ended = dpEnded(s), enCours = !ended && s.debut && s.debut <= t, fin = dpFin(s), dEnd = ended ? -days(fin) : 0;
  const F = dpF(s), st = evStat(s.id), R = riLast(s.id), done = dpDone(s), comp = dpComplet(s), ech = dpEch(s);
  const cF = F ? dpCell('ok', 'Reçue', 'le ' + esc(tnD(F)) + (s.fpscan ? ' · <a href="#" data-dpscan="' + esc(s.id) + '">scan</a>' : ''))
    : ended ? dpCell(dEnd > 3 ? 'ko' : 'wait', 'À récupérer', 'auprès de l\'intervenant', `<button type="button" class="dpa" data-dpfp="${esc(s.id)}">Marquer reçue</button>`)
    : dpCell('soon', enCours ? 'Session en cours' : 'À venir', fpSent(s) ? 'feuille envoyée le ' + esc(tnD(fpSent(s))) : 'feuille vierge non envoyée');
  const cE = st && st.n ? dpCell(ended ? 'ok' : 'wait', `${st.n} réponse${st.n > 1 ? 's' : ''}`, `${st.glob.toFixed(1).replace('.', ',')} / 5 · ${st.sat} % de satisfaction`, `<button type="button" class="dpa" data-dpev="${esc(s.id)}">PDF</button>`)
    : ended ? dpCell(dEnd > 2 ? 'ko' : 'wait', 'Aucune réponse', s.qrenv ? 'QR envoyé le ' + esc(tnD(s.qrenv)) : 'QR code non envoyé', `<button type="button" class="dpa" data-dpqr="${esc(s.id)}">${s.qrenv ? 'Renvoyer' : 'Envoyer'}</button>`)
    : dpCell('soon', enCours ? 'Session en cours' : 'À venir', s.qrenv ? 'QR envoyé le ' + esc(tnD(s.qrenv)) : 'QR à envoyer');
  const cR = R ? dpCell('ok', 'Reçu', 'le ' + esc(tnD(R.t.slice(0, 10))), `<button type="button" class="dpa" data-dpri="${esc(s.id)}">Lire</button>`)
    : ended ? dpCell(dEnd > 3 ? 'ko' : 'wait', s.rpenv ? 'En attente' : 'Non envoyé', s.rpenv ? 'lien envoyé le ' + esc(tnD(s.rpenv)) : 'lien à envoyer', `<button type="button" class="dpa" data-dpri="${esc(s.id)}">${s.rpenv ? 'Renvoyer' : 'Envoyer'}</button>`)
    : dpCell('soon', enCours ? 'Session en cours' : 'À venir', s.rpenv ? 'lien envoyé le ' + esc(tnD(s.rpenv)) : 'envoyé en fin de session');
  const late = comp && !done && ech && ech < t;
  const cT = !done && !ended && !comp ? dpCell('soon', enCours ? 'Session en cours' : 'À venir', 'après réception des 3 documents') : done ? dpCell('ok fin', 'Transmis au client', s.daterap ? 'le ' + esc(tnD(s.daterap)) : '', dpCanTick() ? `<button type="button" class="dpa lien" data-dpun="${esc(s.id)}">annuler</button>` : '')
    : dpCell(late ? 'ko' : comp ? 'go' : 'soon', comp ? (late ? 'En retard' : 'À finaliser') : 'Dossier incomplet', comp ? 'avant le ' + esc(tnD(ech)) : `${[F, st && st.n && ended, R].filter(Boolean).length} document(s) sur 3`,
      dpCanTick() ? `<label class="dptick"><input type="checkbox" data-dptick="${esc(s.id)}"> Rapport final transmis au client</label>` : '');
  return `<tr class="${done ? 'dpdone' : late ? 'dplate' : comp ? 'dpcomp' : ''}"><td class="dps" data-open="${esc(s.id)}"><span class="who">${logo(s.client, 's')}<b>${esc(s.client)}</b></span><div class="dpt">${esc(s.titre)}</div><div class="note">${esc(qrDates(s))}${s.formateur ? ' · ' + esc(s.formateur) : ''}</div></td>${cF}${cE}${cR}${cT}</tr>`;
}
function vDossiers(){
  const t = ymd(today()), [, , w0d] = wkRange(0), lo = ymd(addD(w0d, -7 * 7)), [, hi] = wkRange(1);
  const all = S.filter(s => dpIn(s) && dpFin(s) >= lo && (s.debut || dpFin(s)) <= hi);
  const k = {att: 0, comp: 0, late: 0, done: 0};
  for (const s of all){ if (dpDone(s)) k.done++; else if (dpComplet(s)){ k.comp++; if (dpEch(s) < t) k.late++; } else if (dpEnded(s)) k.att++; }
  const f = DPV.f, L = all.filter(s => f === 'all' ? true : f === 'done' ? dpDone(s) : f === 'comp' ? dpComplet(s) && !dpDone(s) : !dpDone(s));
  const wk = {}; for (const s of L){ const a = ymd(wkStart(new Date(dpFin(s) + 'T12:00:00'))); (wk[a] ||= []).push(s); }
  const weeks = Object.keys(wk).sort().reverse();
  const head = `<thead><tr><th>Session</th><th>Feuille de présence signée</th><th>Évaluations à chaud</th><th>Rapport de l'intervenant</th><th>Rapport final au client</th></tr></thead>`;
  const tab = (id, lib, n) => `<button type="button" class="dpf${f === id ? ' on' : ''}" data-dpf="${id}">${lib}${n != null ? ` <span>${n}</span>` : ''}</button>`;
  const wlab = a => { const d = new Date(a + 'T12:00:00'), e = addD(d, 4), w = a === ymd(w0d) ? ' · cette semaine' : a === ymd(addD(w0d, 7)) ? ' · semaine prochaine' : a === ymd(addD(w0d, -7)) ? ' · semaine dernière' : '';
    return `Semaine du ${d.getDate()} ${d.toLocaleDateString('fr-FR', {month: 'long'})} au ${e.getDate()} ${e.toLocaleDateString('fr-FR', {month: 'long'})}${w}`; };
  return `<div class="dpw"><div class="dphd"><div><h1>Dossiers post-formation</h1><p class="sub">Pour chaque session, les trois documents qui permettent de rédiger le rapport final, puis sa transmission au client. Une ligne par session, regroupées par semaine de fin.</p></div></div>
  <div class="dpk"><div class="a"><b>${k.att}</b><span>en attente de documents</span></div><div class="c"><b>${k.comp}</b><span>dossiers complets à finaliser</span></div><div class="l"><b>${k.late}</b><span>rapports finaux en retard</span></div><div class="d"><b>${k.done}</b><span>transmis au client</span></div></div>
  <div class="dpfs">${tab('todo', 'À traiter', all.filter(s => !dpDone(s)).length)}${tab('comp', 'Complets à finaliser', k.comp)}${tab('done', 'Transmis', k.done)}${tab('all', 'Toutes')}</div>
  ${weeks.length ? weeks.map(a => `<h2 class="dpwk">${esc(wlab(a))} <span>${wk[a].length} session${wk[a].length > 1 ? 's' : ''}</span></h2><div class="scroll"><table class="dpt">${head}<tbody>${wk[a].sort((x, y) => dpFin(x).localeCompare(dpFin(y))).map(dpRow).join('')}</tbody></table></div>`).join('')
    : `<div class="card"><p>Aucune session dans cette rubrique.</p></div>`}
  <p class="note">Vert : reçu · orange : en attente · rouge : en retard · gris : session à venir. Les sessions des 8 dernières semaines et de la semaine prochaine sont affichées.</p></div>`;
}
function bindDp(m){
  if (!m.querySelector('.dpw')) return;
  m.querySelectorAll('[data-dpf]').forEach(b => b.addEventListener('click', () => { DPV.f = b.dataset.dpf; render(); }));
  const S1 = id => S.find(x => x.id === id);
  m.querySelectorAll('[data-dpfp]').forEach(b => b.addEventListener('click', () => fpOpen(b.dataset.dpfp)));
  m.querySelectorAll('[data-dpev]').forEach(b => b.addEventListener('click', () => evPdf(b.dataset.dpev)));
  m.querySelectorAll('[data-dpqr]').forEach(b => b.addEventListener('click', () => qrOpen(b.dataset.dpqr)));
  m.querySelectorAll('[data-dpri]').forEach(b => b.addEventListener('click', () => riOpen(b.dataset.dpri)));
  m.querySelectorAll('[data-dpscan]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); dpVoirScan(S1(b.dataset.dpscan)); }));
  m.querySelectorAll('[data-dptick]').forEach(b => b.addEventListener('change', async () => { const s = S1(b.dataset.dptick); if (!s) return; b.disabled = true;
    await save('sessions', s.id, strip({...s, rapport: 'Oui', rapred: 'Oui', daterap: ymd(today())})); toast('Rapport final transmis au client : dossier clôturé'); }));
  m.querySelectorAll('[data-dpun]').forEach(b => b.addEventListener('click', async () => { const s = S1(b.dataset.dpun); if (!s) return;
    await save('sessions', s.id, strip({...s, rapport: 'Non', daterap: ''})); toast('Dossier rouvert'); }));
}
let ATD = {}, ATC = null, AT_OK = false;
const AT = {q: '', cli: '', form: '', du: '', au: '', st: '', ref: '', kpi: '', avenir: false, open: new Set(), sel: new Set(), lim: 60, focus: null};
const AT_ET = [['prep', 'Préparées', 'Prép.'], ['envimp', "Envoyées à l'impression", 'Envoi impr.'], ['imp', 'Imprimées', 'Impr.'], ['fedex', 'Envoyées via FedEx', 'FedEx'], ['envcli', 'Envoyées au client', 'Client'], ['recu', 'Reçues par le client', 'Reçues']];
const AT_ST = {non: ['Non traitées', 'gris'], prep: ['En préparation', 'ora'], envimp: ["À l'impression", 'vio'], imp: ['Imprimées', 'blu'], env: ['Envoyées', 'nav'], recu: ['Réception confirmée', 'ver'], na: ['Sans attestation', 'gris']};
const atToday = () => ymd(today());
const atNrm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const atInt = v => { const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : null; };
const atRefTxt = (an, n) => n == null ? '' : (an ? an + '|' : 'n° ') + String(n).padStart(3, '0');
const atRefParse = v => { const m = String(v || '').trim().match(/^(?:(20\d\d)\s*[|\/-]\s*)?(\d{1,6})$/); return m ? {an: m[1] || '', n: +m[2]} : null; };
const atIdOk = id => typeof id === 'string' && /^[A-Za-z0-9_.-]{1,80}$/.test(id);
function atDocNorm(d){
  const o = d && typeof d === 'object' ? {...d} : {};
  o.et = o.et && typeof o.et === 'object' ? {...o.et} : {};
  o.ap = Array.isArray(o.ap) ? o.ap.filter(a => a && typeof a === 'object' && typeof a.nom === 'string').map(a => ({...a, et: a.et && typeof a.et === 'object' ? {...a.et} : {}})) : [];
  o.liees = Array.isArray(o.liees) ? o.liees.filter(atIdOk) : [];
  o.hist = Array.isArray(o.hist) ? o.hist.slice(-80) : [];
  for (const k of ['titre', 'client', 'debut', 'fin', 'fedex', 'obs', 'duree', 'titreAtt', 'entAtt', 'lieuSign', 'anom', 'refTxt', 'an', 'src', 'note', 'refSync']) if (o[k] != null && typeof o[k] !== 'string') o[k] = String(o[k]);
  for (const k of ['deb', 'fin_n', 'nb']) { const n = o[k] == null || o[k] === '' ? null : +o[k]; o[k] = Number.isFinite(n) ? n : null; }
  return o;
}
function atUsed(){ // [{n, an, id, qui}] : tous les numéros connus, y compris annulés
  const out = [];
  for (const [id, d] of Object.entries(ATD)){
    if (d.deb != null && d.fin_n != null && d.fin_n >= d.deb && d.fin_n - d.deb < 2000) for (let n = d.deb; n <= d.fin_n; n++) out.push({n, an: d.an || '', id, qui: 'lot'});
    for (const a of d.ap) { const r = atRefParse(a.ref); if (r) out.push({n: r.n, an: r.an, id, qui: a.k}); }
  }
  return out;
}
function atMaxUsed(){
  let m = 0; for (const u of atUsed()) if (u.n > m) m = u.n;
  for (const s of S) for (const k of ['attdeb', 'attfin']) { const r = atRefParse(String(s[k] || '').replace(/\s/g, '')); if (r && r.n > m) m = r.n; }
  return m;
}
const atLast = () => Math.max(+(ATC && ATC.dernier) || 0, atMaxUsed());
const atSess = id => S.find(x => x.id === id);
function atCovered(){ const c = new Map(); for (const [id, d] of Object.entries(ATD)) for (const l of d.liees) if (l !== id) c.set(l, id); return c; }
function atRows(){
  const cov = atCovered(), out = [], seen = new Set();
  for (const s of S){
    if (['Annulée', 'Reportée'].includes(s.statut) && !ATD[s.id]) continue;
    if (cov.has(s.id) && !ATD[s.id]) continue;
    out.push(atRow(s.id, ATD[s.id] || null, s)); seen.add(s.id);
  }
  for (const [id, d] of Object.entries(ATD)) if (!seen.has(id)) out.push(atRow(id, d, d.sid ? atSess(d.sid) || null : null));
  return out;
}
function atRanges(nums){ // [3,4,5,9] -> [[3,5],[9,9]]
  const v = [...new Set(nums)].sort((a, b) => a - b), r = [];
  for (const n of v){ const l = r[r.length - 1]; if (l && n === l[1] + 1) l[1] = n; else r.push([n, n]); }
  return r;
}
function atRow(id, d, s){
  d = d || atDocNorm({});
  const ap = d.ap.filter(a => !a.ann), titre = s ? s.titre : d.titre, client = s ? s.client : d.client;
  const debut = s ? s.debut || '' : d.debut || '', fin = s ? s.fin || s.debut || '' : d.fin || d.debut || '';
  let nb = 0, nbSrc = '';
  const multi = d.liees.length > 1;
  if (ap.length){ nb = ap.length; nbSrc = 'apprenants'; }
  else if (d.nb && (d.src === 'pdf' || multi || !s)){ nb = d.nb; nbSrc = d.src === 'pdf' ? 'pdf' : 'saisi'; }
  else if (s && +s.nbapp){ nb = +s.nbapp; nbSrc = 'fiche'; }
  else if (d.nb){ nb = d.nb; nbSrc = 'saisi'; }
  // Références
  let refs = '', rmin = null, rmax = null; const nums = ap.map(a => atRefParse(a.ref)).filter(Boolean);
  if (nums.length){ const an = nums[0].an; const rg = atRanges(nums.map(x => x.n)); refs = rg.map(([a, b]) => a === b ? atRefTxt(an, a) : atRefTxt(an, a) + ' à ' + atRefTxt(an, b)).join(', '); rmin = rg[0][0]; rmax = rg[rg.length - 1][1]; }
  else if (s && !multi && (s.attdeb || s.attfin)){ refs = s.attdeb && s.attfin && s.attdeb !== s.attfin ? s.attdeb + ' à ' + s.attfin : (s.attdeb || s.attfin); const a = atRefParse(s.attdeb), b = atRefParse(s.attfin); rmin = a ? a.n : b ? b.n : null; rmax = b ? b.n : rmin; }
  else if (d.deb != null && d.fin_n != null){ refs = d.deb === d.fin_n ? atRefTxt(d.an, d.deb) : atRefTxt(d.an, d.deb) + ' à ' + atRefTxt(d.an, d.fin_n); rmin = d.deb; rmax = d.fin_n; }
  else if (d.refTxt){ refs = d.refTxt; }
  else if (s && (s.attdeb || s.attfin)){ refs = s.attdeb && s.attfin && s.attdeb !== s.attfin ? s.attdeb + ' à ' + s.attfin : (s.attdeb || s.attfin); const a = atRefParse(s.attdeb), b = atRefParse(s.attfin); rmin = a ? a.n : b ? b.n : null; rmax = b ? b.n : rmin; }
  // Étapes
  const et = {}, etd = {};
  for (const [k] of AT_ET){
    if (ap.length){ const c = ap.filter(a => a.et[k]).length; et[k] = c === ap.length ? 'oui' : c ? 'part' : ''; etd[k] = c; }
    else { et[k] = d.et[k] && d.et[k].v ? 'oui' : ''; etd[k] = et[k] ? nb : 0; }
  }
  // « Envoyées au client » : la fiche formation fait foi (Oui / Non), dans les deux sens
  const syncCli = !!(s && s.attest === 'Oui' && et.envcli !== 'oui');
  if (syncCli){ et.envcli = 'oui'; etd.envcli = nb; }
  if (s && s.attest === 'Non' && et.envcli === 'oui' && !ap.length){ et.envcli = ''; etd.envcli = 0; }
  const na = !!(s && s.attest === 'N/A');
  let st = na ? 'na' : et.recu === 'oui' ? 'recu' : (et.envcli || et.fedex) ? 'env' : et.imp ? 'imp' : et.envimp ? 'envimp' : (et.prep || ap.length || refs) ? 'prep' : 'non';
  if (st === 'prep' && !et.prep && !ap.length && !refs) st = 'non';
  // Anomalies et retards
  const an = []; const t = atToday();
  if (d.anom) an.push(d.anom);
  if (!na && fin && fin >= '2026-11-01' && fin < ymd(addD(today(), -10)) && !['env', 'recu'].includes(st) && nb) an.push(`Retard : formation terminée le ${fd(fin)}, attestations pas encore envoyées`);
  const dEnv = (s && s.dateatt) || (d.et.envcli && d.et.envcli.d);
  if (s && !multi && !ap.length && d.deb != null && (s.attdeb || s.attfin)){ const a = atRefParse(s.attdeb), b = atRefParse(s.attfin); if ((a && a.n !== d.deb) || (b && b.n !== d.fin_n)) an.push(`Écart de numéros : fiche formation ${s.attdeb || '?'} à ${s.attfin || '?'}, tableau PDF ${d.deb} à ${d.fin_n}`); }
  const ended = !!(fin && fin < t), aenv = !na && ended && !['env', 'recu'].includes(st) && !(s && s.attest === 'N/A');
  const poss = s && !['env', 'recu'].includes(st) ? atPossibles().get(s.id) : null;
  if (poss) an.push(`Lot du tableau PDF possible : ${poss.map(x => x.txt).join(' ; ')}. À rattacher depuis la fiche du lot`);
  if (st === 'env' && dEnv && dEnv < ymd(addD(today(), -21))) an.push(`Réception non confirmée depuis le ${fd(dEnv)}`);
  if (ap.length && nums.length && nums.length !== ap.length && et.prep) an.push(`${ap.length - nums.length} apprenant(s) sans numéro alors que l'étape « Préparées » est cochée`);
  const fut = !!(debut && debut > t);
  return {id, d, s, titre: titre || '(intitulé non renseigné)', client: client || 'Non renseigné', debut, fin, ap, nb, nbSrc, refs, rmin, rmax, et, etd, syncCli, st, an, na, fut, ended, aenv, dEnv, hist: !s};
}
function atDup(rows){ // numéros présents dans deux lots différents
  const m = new Map(), dup = new Set();
  for (const r of rows){ if (r.rmin == null) continue; const nums = r.ap.length ? r.ap.map(a => atRefParse(a.ref)).filter(Boolean).map(x => x.n) : (r.rmax - r.rmin < 2000 ? Array.from({length: r.rmax - r.rmin + 1}, (_, i) => r.rmin + i) : []);
    for (const n of nums){ if (m.has(n) && m.get(n) !== r.id){ dup.add(r.id); dup.add(m.get(n)); } else m.set(n, r.id); } }
  return dup;
}
const AT_KPI = [
  ['tot', 'Total des attestations', r => !r.na && !r.fut, r => r.nb],
  ['aenv', 'Formations terminées, attestations à envoyer', r => r.aenv, r => 1],
  ['aprep', 'Restant à préparer', r => !r.na && !r.fut && r.et.prep !== 'oui' && !['env', 'recu'].includes(r.st), r => r.nb - r.etd.prep],
  ['prep', 'Préparées', r => r.etd.prep > 0, r => r.etd.prep],
  ['envimp', "Envoyées à l'impression", r => r.etd.envimp > 0, r => r.etd.envimp],
  ['imp', 'Imprimées', r => r.etd.imp > 0, r => r.etd.imp],
  ['aexp', "En attente d'expédition", r => r.etd.imp > 0 && r.et.fedex !== 'oui' && r.et.envcli !== 'oui', r => r.etd.imp - Math.max(r.etd.fedex, r.etd.envcli)],
  ['fedex', 'Envoyées via FedEx', r => r.etd.fedex > 0, r => r.etd.fedex],
  ['envcli', 'Envoyées au client', r => r.etd.envcli > 0, r => r.etd.envcli],
  ['recu', 'Reçues par les clients', r => r.etd.recu > 0, r => r.etd.recu],
  ['aconf', 'Envoyées, réception à confirmer', r => (r.etd.envcli > 0 || r.etd.fedex > 0) && r.et.recu !== 'oui', r => Math.max(r.etd.envcli, r.etd.fedex) - r.etd.recu]];
function atFilter(rows){
  const q = atNrm(AT.q), rf = atInt(AT.ref), kp = AT_KPI.find(k => k[0] === AT.kpi);
  return rows.filter(r => {
    if (!AT.avenir && r.fut && AT.kpi === '') return false;
    if (AT.cli && r.client !== AT.cli) return false;
    if (AT.form && r.titre !== AT.form) return false;
    if (AT.du && (r.fin || r.debut || '') < AT.du) return false;
    if (AT.au && (r.debut || r.fin || '9') > AT.au) return false;
    if (AT.st === 'anom' ? !r.an.length && !r.dup : AT.st && r.st !== AT.st) return false;
    if (rf != null && !(r.rmin != null && rf >= r.rmin && rf <= r.rmax) && !r.ap.some(a => atRefParse(a.ref)?.n === rf) && !String(r.refs).includes(String(rf))) return false;
    if (kp && !(kp[2](r) && kp[3](r) > 0)) return false;
    if (q && !atNrm([r.titre, r.client, r.refs, r.d.fedex, r.d.obs, r.id, ...r.ap.map(a => a.nom + ' ' + a.pre + ' ' + (a.ref || '')), ...Object.values(r.d.noms || {}).map(a => a.nom + ' ' + a.pre)].join(' ')).includes(q)) return false;
    return true;
  });
}
const atCol = r => r.an.length || r.dup ? 'rouge' : AT_ST[r.st][1];
function atStPill(r){ const [l] = AT_ST[r.st]; return `<span class="at-pill ${atCol(r)}">${r.an.length || r.dup ? '⚠ ' : ''}${esc(l)}</span>`; }
const rgOnglets = () => `<div class="rg-ong" role="tablist"><button type="button" role="tab" data-rgv="ses" aria-selected="${AT.vue !== 'reg'}">Attestations des sessions</button><button type="button" role="tab" data-rgv="reg" aria-selected="${AT.vue === 'reg'}">Registre des attestations</button></div>`;
// ----- Attestations simples (31/12/2026) : une liste « à faire », les numéros donnés en un clic, reliés au registre. Même texte dans l'application et les portails.
const atnReg = () => P0.registreAtt().donnees(), atnDernier = an => P0.registreAtt().dernier(an), atnPeut = r => { const x = rangAttest(r.id); return !!x && attModifiable(x); };
async function atPoserNums(id, m, a){ const r = atRowById(id); try { await envoyerRetour('champ', r.s.id, JSON.stringify({m, a})); await P0.registreAtt().charger(); lire(); return ''; } catch(e){ await P0.registreAtt().charger(); return String(e && e.message || 'Non enregistré, réessayez.'); } }
const ATN = {ph: '', cli: '', nb: {}, mod: '', err: {}, sv: {}, det: (() => { try { return localStorage.getItem('ev-att-detail') === '1'; } catch(e){ return false; } })()};
const ATN_PH = [['num', 'À numéroter', 'Formations commencées, sans numéro'], ['prep', 'À préparer', 'Numérotées, pas encore imprimées'], ['env', 'À envoyer', 'Imprimées, pas encore parties'], ['rec', 'Réception à confirmer', 'Envoyées au client'], ['fin', 'Terminées', 'Reçues par le client'], ['', 'Toutes', 'Toutes les formations']];
function atPhase(r){ if (r.na || r.fut || /mba corporate/i.test(r.client)) return ''; if (r.st === 'recu') return 'fin'; if ((r.fin || r.debut || '') < '2026-11-01') return ''; if (r.st === 'env') return 'rec'; if (r.et.imp) return 'env'; return r.refs && !(r.ap.length && r.ap.some(a => !a.ref)) ? 'prep' : 'num'; }
const atnAn = r => +String(r.fin || r.debut || atToday()).slice(0, 4), atnTxt = (an, a, b) => an + '|' + a + (b > a ? ' à ' + b : '');
const atnNb = r => { const v = ATN.nb[r.id] ?? String(r.ap.length ? r.ap.filter(a => !a.ref).length : r.nb || ''); return /^\d{1,3}$/.test(v) && +v ? +v : 0; };
const atnSuite = r => { const an = atnAn(r); return ATN.sv[an] || (atnReg() ? atnDernier(an) + 1 : 0); };
const atnMots = c => atNrm(c).split(' ').filter(w => w.length > 2);
function atnLignes(r){ const x = atnReg(), m = atnMots(r.client), an = atnAn(r); return x ? x.lignes.filter(l => 'ses' in l && !l.ses && !l.retire && l.an === an && l.pl.length === 1 && l.d.type !== 'bonne' && atnMots(l.d.client).some(w => m.includes(w))).slice(0, 4) : []; }
function atnNumeros(r){
  const err = ATN.err[r.id] ? `<p class="atn-er" role="alert">${esc(ATN.err[r.id])}</p>` : '', id = esc(r.id);
  if (r.na) return '<p class="note">Session sans attestation</p>';
  if (r.refs && ATN.mod === r.id){ const an = (String(r.refs).match(/20\d\d/) || [atnAn(r)])[0]; return `<div class="atn-f"><label>Du n°<span class="atn-an">${an}|</span><input id="atn-a" inputmode="numeric" maxlength="6" value="${esc(ATN.va ? ATN.va[0] : r.rmin)}"></label><label>au n°<span class="atn-an">${an}|</span><input id="atn-b" inputmode="numeric" maxlength="6" value="${esc(ATN.va ? ATN.va[1] : r.rmax)}"></label><button class="btn s" data-atnok="${id}">Enregistrer</button><button class="btn alt s" data-atnno="1">Annuler</button></div>${err}`; }
  if (r.refs) return `<div class="atn-n"><b>${esc(String(r.refs).replace(/ à 20\d\d\|/g, ' à '))}</b><span>${r.nb || '?'} attestation${r.nb > 1 ? 's' : ''}</span>${r.s && (r.s.attdeb || r.s.attfin) && !r.ap.some(a => a.ref) && r.d.liees.length < 2 && r.rmin != null && atnPeut(r) ? `<button class="btn alt s" data-atnmod="${id}">Modifier les numéros</button>` : ''}</div>${err}`;
  if (r.fut) return '<p class="note">Les numéros se donnent à partir du premier jour de la formation.</p>';
  if (!r.s || !atnPeut(r)) return '<p class="note">Numéros non renseignés</p>';
  const n = atnNb(r), a = atnSuite(r), L = r.ap.length ? [] : atnLignes(r);
  return `<div class="atn-f"><label>Nombre<input class="atn-nb" data-atnnb="${id}" id="atn-nb-${id}" inputmode="numeric" maxlength="3" value="${esc(ATN.nb[r.id] ?? (r.ap.length ? n : r.nb || ''))}" ${r.ap.length ? 'readonly' : ''} placeholder="?"></label><span class="atn-s" data-atnsv="${id}">${n && a ? atnTxt(atnAn(r), a, a + n - 1) : n ? 'à la suite du registre' : 'Indiquez le nombre'}</span><button class="btn s" data-atnauto="${id}">Donner ces numéros</button></div>
    ${L.length ? `<div class="atn-l">Déjà au registre pour ce client : ${L.map(l => `<button class="btn alt s" data-atnreg="${id}" data-l="${esc(l.id)}" title="${esc(l.d.objet || '')}">Reprendre ${atnTxt(l.an, l.pl[0][0], l.pl[0][1])}${l.d.objet ? ' · ' + esc(String(l.d.objet).slice(0, 34)) : ''}</button>`).join('')}</div>` : ''}${err}`;
}
function vAttnSimple(){
  if (!AT_OK) return `<h1>Attestations</h1><p class="sub">Chargement des attestations…</p>`;
  const all = atRows(), dup = atDup(all), q = atNrm(AT.q), P = {}; all.forEach(r => { r.dup = dup.has(r.id); r.ph = atPhase(r); });
  const vis0 = all.filter(r => (!ATN.cli || r.client === ATN.cli) && (!q || atNrm([r.titre, r.client, r.refs, r.d.fedex, r.d.obs, r.id, ...r.ap.map(a => a.nom + ' ' + a.pre), ...Object.values(r.d.noms || {}).map(a => a.nom + ' ' + a.pre)].join(' ')).includes(q) || (/^\d{1,6}$/.test(q) && r.rmin != null && +q >= r.rmin && +q <= r.rmax)));
  for (const r of vis0) P[r.ph] = (P[r.ph] || 0) + 1; P[''] = vis0.length;
  if (!ATN.vu){ ATN.vu = 1; ATN.ph = (ATN_PH.find(([k]) => k && P[k]) || ['num'])[0]; }
  const rows = vis0.filter(r => !ATN.ph || r.ph === ATN.ph).sort((a, b) => (ATN.ph && ATN.ph !== 'fin' && ATN.ph !== 'rec' ? 1 : -1) * String(a.fin || a.debut || '0').localeCompare(String(b.fin || b.debut || '0'))), L = rows.slice(0, AT.lim), clis = [...new Set(all.filter(r => r.client).map(r => r.client))].sort((a, b) => a.localeCompare(b, 'fr')), an = +atToday().slice(0, 4), der = atnDernier(an);
  const carte = r => { const o = AT.open.has(r.id), id = esc(r.id), pas = AT_ET.find(([k]) => r.et[k] !== 'oui' && !(k === 'fedex' && r.et.envcli === 'oui') && !(['prep', 'envimp'].includes(k) && r.et.imp === 'oui')), peut = !r.na && atnPeut(r);
    return `<article class="atn-c ${atCol(r)}" data-atr="${id}"><div class="atn-t"><span class="who">${logo(r.client, 's')}${esc(r.client)}</span><h3>${esc(r.titre)}</h3><p class="note">${r.debut ? (r.fin && r.fin !== r.debut ? 'Du ' + fd(r.debut) + ' au ' + fd(r.fin) : 'Le ' + fd(r.debut)) : 'Date non renseignée'}</p>${r.an.length || r.dup ? `<p class="atn-al">⚠ ${esc(r.an[0] || 'Numéros en double avec un autre lot')}</p>` : ''}</div>
      <div class="atn-g">${atnNumeros(r)}
      ${r.refs || r.st !== 'non' ? `<div class="atn-et" role="group" aria-label="Étapes">${AT_ET.map(([k, l]) => `<label class="${r.et[k] === 'oui' ? 'oui' : r.et[k] === 'part' ? 'part' : ''}${pas && pas[0] === k ? ' suite' : ''}"><input type="checkbox" data-atk="${k}" data-atid="${id}" ${r.et[k] === 'oui' ? 'checked' : ''} ${peut ? '' : 'disabled'}>${esc(ATN_ET[k] || l)}</label>`).join('')}</div>` : ''}</div>
      <div class="atn-b">${r.refs ? `<button class="btn s" data-atgen="${id}">Préparer les PDF</button>` : ''}<button class="btn alt s" data-atx="${id}" aria-expanded="${o}">${o ? 'Fermer' : 'Noms et suivi'}</button></div>
      ${o ? `<div class="atn-p"><div class="atn-f"><label>N° de suivi FedEx<input class="at-in w" data-atf="fedex" data-atid="${id}" value="${esc(r.d.fedex || '')}" maxlength="40"></label><label class="atn-o">Observations<input class="at-in w" data-atf="obs" data-atid="${id}" value="${esc(r.d.obs || '')}" maxlength="400"></label><button class="btn alt s" data-atap="${id}">Liste des apprenants</button><button class="btn alt s" data-atv="${id}">Fiche complète</button></div>${atSubHtml(r)}</div>` : ''}</article>`; };
  return `<h1>Attestations</h1><p class="sub">Choisissez une étape, faites l'action proposée : la session et le registre se mettent à jour ensemble.</p>
  <div class="atn-h"><div class="atn-pr"><span>Prochain numéro</span><b>${der ? an + '|' + (der + 1) : '…'}</b></div><input id="at-q" type="search" placeholder="Rechercher un client, une formation, un nom, un numéro…" value="${esc(AT.q)}" aria-label="Rechercher"><select id="atn-cli" aria-label="Client"><option value="">Tous les clients</option>${clis.map(c => `<option ${c === ATN.cli ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
  <div class="atn-on" role="tablist">${ATN_PH.map(([k, t, d]) => `<button type="button" role="tab" data-atnph="${k}" aria-selected="${ATN.ph === k}" title="${d}"><b>${P[k] || 0}</b>${t}</button>`).join('')}</div>
  <div class="atn-ls">${L.map(carte).join('') || `<p class="atn-v">${q || ATN.cli ? 'Aucune formation ne correspond à cette recherche.' : 'Rien à faire ici, tout est à jour.'}</p>`}</div>
  ${rows.length > L.length ? `<p style="text-align:center"><button class="btn alt" id="at-more">Afficher ${Math.min(60, rows.length - L.length)} de plus (${rows.length - L.length} restantes)</button></p>` : ''}
  <p class="atn-pd"><button class="btn alt s" data-atndet="1">Tableau détaillé, exports Excel et PDF</button></p>`;
}
async function atnPoser(id, b, m, a, dit){ b.disabled = true; delete ATN.err[id]; const e = await atPoserNums(id, m, a); if (e){ ATN.err[id] = e; const x = /prochain numéro est maintenant le (20\d\d)\|(\d+)/.exec(e); if (x) ATN.sv[x[1]] = +x[2]; } else { ATN.sv = {}; ATN.va = null; delete ATN.nb[id]; ATN.mod = ''; toast(dit); } render(); }
function bindAttnSimple(m){
  const on = (s, ev, f) => m.querySelectorAll(s).forEach(e => e.addEventListener(ev, f)), R = id => atRowById(id), nom = r => `« ${[r.client, r.titre].filter(Boolean).join(' · ').slice(0, 120)} »`;
  on('[data-atndet]', 'click', e => { ATN.det = e.currentTarget.dataset.atndet === '1'; try { localStorage.setItem('ev-att-detail', ATN.det ? '1' : '0'); } catch(x){} AT.lim = 60; render(); });
  if (ATN.det) return;
  on('[data-atnph]', 'click', e => { ATN.ph = e.currentTarget.dataset.atnph; ATN.mod = ''; AT.lim = 60; render(); });
  const c = m.querySelector('#atn-cli'); if (c) c.onchange = () => { ATN.cli = c.value; AT.lim = 60; render(); };
  on('.atn-et input', 'click', e => { if (!e.currentTarget.checked && !confirm('Annuler cette étape ?')) e.preventDefault(); });
  on('[data-atnnb]', 'input', e => { const i = e.currentTarget, r = R(i.dataset.atnnb); ATN.nb[r.id] = i.value.replace(/\D/g, ''); if (i.value !== ATN.nb[r.id]) i.value = ATN.nb[r.id]; const n = atnNb(r), a = atnSuite(r), s = m.querySelector(`[data-atnsv="${CSS.escape(r.id)}"]`); if (s) s.textContent = n && a ? atnTxt(atnAn(r), a, a + n - 1) : n ? 'à la suite du registre' : 'Indiquez le nombre'; });
  on('[data-atnnb]', 'keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); m.querySelector(`[data-atnauto="${CSS.escape(e.currentTarget.dataset.atnnb)}"]`)?.click(); } });
  on('[data-atnauto]', 'click', async e => { const b = e.currentTarget, r = R(b.dataset.atnauto), n = atnNb(r), a = atnSuite(r), an = atnAn(r);
    if (r.ap.length) return atApOpen(r.id); if (!n){ toast('Indiquez le nombre d\'attestations'); m.querySelector(`[data-atnnb="${CSS.escape(r.id)}"]`)?.focus(); return; }
    if (!confirm(`Donner ${n > 1 ? 'les numéros' : 'le numéro'} ${a ? atnTxt(an, a, a + n - 1) : 'à la suite du registre'} à ${nom(r)} ?\n\nIls seront inscrits dans la session et dans le registre.`)) return;
    await atnPoser(r.id, b, {attdeb: 'auto', attfin: 'auto', nbapp: String(n), ...(a ? {suite: String(a)} : {})}, {attdeb: '', attfin: '', nbapp: String((r.s && r.s.nbapp) || '')}, 'Numéros enregistrés dans la session et le registre'); });
  on('[data-atnreg]', 'click', async e => { const b = e.currentTarget, r = R(b.dataset.atnreg), l = atnLignes(r).find(x => x.id === b.dataset.l); if (!l) return; const [x, y] = l.pl[0];
    if (!confirm(`Relier ${nom(r)} à la ligne ${atnTxt(l.an, x, y)} du registre ${l.d.objet ? '(« ' + String(l.d.objet).slice(0, 90) + ' ») ' : ''}?`)) return;
    await atnPoser(r.id, b, {attdeb: l.an + '|' + x, attfin: l.an + '|' + y, ...(r.s && !r.s.nbapp ? {nbapp: String(y - x + 1)} : {})}, {attdeb: '', attfin: '', nbapp: ''}, 'Session reliée au registre'); });
  on('[data-atnmod]', 'click', e => { ATN.mod = e.currentTarget.dataset.atnmod; ATN.va = null; delete ATN.err[ATN.mod]; render(); });
  on('#atn-a,#atn-b', 'input', () => { ATN.va = ['#atn-a', '#atn-b'].map(i => m.querySelector(i).value); });
  on('#atn-a,#atn-b', 'keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); m.querySelector('[data-atnok]')?.click(); } });
  on('[data-atnno]', 'click', () => { delete ATN.err[ATN.mod]; ATN.mod = ''; render(); });
  on('[data-atnok]', 'click', async e => { const b = e.currentTarget, r = R(b.dataset.atnok), v = i => +(/^\d{1,6}$/.exec(m.querySelector(i).value.trim()) || [0])[0], x = v('#atn-a'), y = v('#atn-b'), an = (String(r.refs).match(/20\d\d/) || [atnAn(r)])[0];
    if (!x || !y || y < x){ toast('Le dernier numéro doit suivre le premier'); return; } if (x === r.rmin && y === r.rmax){ ATN.mod = ''; return render(); }
    if (!confirm(`Changer les numéros de ${nom(r)} ?\n\n${atnTxt(an, r.rmin, r.rmax)} devient ${atnTxt(an, x, y)}, dans la session et dans le registre.`)) return;
    await atnPoser(r.id, b, {attdeb: an + '|' + x, attfin: an + '|' + y}, {attdeb: String(r.s.attdeb || ''), attfin: String(r.s.attfin || '')}, 'Numéros modifiés dans la session et le registre'); });
}
const ATN_ET = {prep: 'Préparées', envimp: "À l'impression", imp: 'Imprimées', fedex: 'FedEx', envcli: 'Envoyées', recu: 'Reçues'};
function vAttn(){ return AT.vue === 'reg' ? `<h1>Attestations</h1><p class="sub">Toutes les attestations et tous les certificats, numéro par numéro, comme dans le fichier Drive. Chacun le remplit ici.</p>${rgOnglets()}<div id="rg-hote"></div>` : (ATN.det ? vAttnS() : vAttnSimple()).replace('</p>', '</p>' + rgOnglets() + (ATN.det ? '<p class="atn-pd" style="margin:0 0 12px"><button class="btn s" data-atndet="0">← Écran simple</button></p>' : '')); }
function vAttnS(){
  if (!AT_OK) return `<h1>Attestations</h1><p class="sub">Chargement des attestations…</p>`;
  const all = atRows(), dup = atDup(all); all.forEach(r => { r.dup = dup.has(r.id); });
  const last = atLast(), anC = new Date().getFullYear();
  const kp = AT_KPI.map(([k, l, f, v]) => { let n = 0; for (const r of all) if (f(r)) n += Math.max(0, v(r) || 0); return [k, l, n]; });
  const rows = atFilter(all).sort((a, b) => String(b.fin || b.debut || '0').localeCompare(String(a.fin || a.debut || '0')) || (b.rmax || 0) - (a.rmax || 0));
  const vis = rows.slice(0, AT.lim), clis = [...new Set(all.map(r => r.client))].sort((a, b) => a.localeCompare(b, 'fr')), forms = [...new Set(all.filter(r => !AT.cli || r.client === AT.cli).map(r => r.titre))].sort((a, b) => a.localeCompare(b, 'fr'));
  const anomN = all.filter(r => r.an.length || r.dup).length, selN = [...AT.sel].filter(id => rows.some(r => r.id === id)).length;
  const cptTxt = ATC ? '' : ' <span class="note">(calculé à partir des numéros connus)</span>';
  const th = AT_ET.map(([k, l, c]) => `<th class="at-c" title="${esc(l)}">${esc(c)}</th>`).join('');
  let body = '';
  for (const r of vis){
    const open = AT.open.has(r.id), sel = AT.sel.has(r.id);
    body += `<tr class="at-r ${atCol(r)}${open ? ' on' : ''}" data-atr="${esc(r.id)}">
      <td class="at-c"><input type="checkbox" data-atsel="${esc(r.id)}" ${sel ? 'checked' : ''} aria-label="Sélectionner"></td>
      <td class="at-t"><button class="at-x" data-atx="${esc(r.id)}" aria-label="${open ? 'Replier' : 'Afficher les apprenants'}">${open ? '▾' : '▸'}</button><div><b>${esc(r.titre)}</b>${r.hist ? ' <span class="at-tag">Historique PDF</span>' : ''}${r.d.liees.length > 1 ? ` <span class="at-tag">${r.d.liees.length} sessions</span>` : ''}${r.aenv ? ' <span class="at-tag aenv">À envoyer</span>' : ''}<div class="note">${atStPill(r)}${r.an.length ? ' ' + esc(r.an[0]) : r.dup ? ' Numéros en double avec un autre lot' : ''}</div></div></td>
      <td><span class="who">${logo(r.client, 's')}${esc(r.client)}</span></td>
      <td class="d" data-sv="${(pd(r.debut) || 0).valueOf()}">${r.debut ? fd(r.debut) + (r.fin && r.fin !== r.debut ? '<div class="note">au ' + fd(r.fin) + '</div>' : '') : '<span class="note">non renseignée</span>'}</td>
      <td class="at-ref">${r.refs ? esc(r.refs) + `<div><button class="btn alt s at-voir" data-atx="${esc(r.id)}">${open ? 'Masquer' : 'Voir chaque numéro'}</button></div>` : `<span class="note">non attribués</span>${r.na || /mba corporate/i.test(r.client) ? '' : `<div><button class="btn alt s at-voir" data-atap="${esc(r.id)}">Attribuer</button></div>`}`}</td>
      <td class="at-c" data-sv="${r.nb}"><b>${r.nb || '—'}</b>${r.nbSrc === 'fiche' ? '<div class="note" title="Nombre d\'apprenants de la fiche formation : liste nominative pas encore saisie">fiche</div>' : ''}</td>
      ${AT_ET.map(([k, l]) => `<td class="at-c"><input type="checkbox" class="at-ck${r.et[k] === 'part' ? ' part' : ''}" data-atk="${k}" data-atid="${esc(r.id)}" ${r.et[k] === 'oui' ? 'checked' : ''} ${r.na ? 'disabled' : ''} aria-label="${esc(l)}" title="${esc(l)}${r.et[k] === 'part' ? ' : ' + r.etd[k] + ' sur ' + r.ap.length : ''}${k === 'envcli' && r.syncCli ? ' (fiche session : « Attestations envoyées : Oui »)' : ''}"></td>`).join('')}
      <td><input class="at-in" data-atf="fedex" data-atid="${esc(r.id)}" value="${esc(r.d.fedex || '')}" maxlength="40" placeholder="N° de suivi" aria-label="Numéro de suivi FedEx"></td>
      <td><input class="at-in w" data-atf="obs" data-atid="${esc(r.id)}" value="${esc(r.d.obs || '')}" maxlength="400" placeholder="Observations" aria-label="Observations"></td>
      <td class="at-a"><button class="btn alt s" data-atv="${esc(r.id)}" title="Consulter et modifier la fiche">Fiche</button><button class="btn alt s" data-atap="${esc(r.id)}" title="Gérer les apprenants">Apprenants</button><button class="btn s" data-atgen="${esc(r.id)}" title="${AT_MODELE ? 'Générer les attestations' : 'Génération disponible dès que le modèle officiel sera intégré'}" >Générer</button></td></tr>`;
    if (open) body += `<tr class="at-sub"><td></td><td colspan="${8 + AT_ET.length}">${atSubHtml(r)}</td></tr>`;
  }
  return `<h1>Attestations</h1><p class="sub">Toutes les formations de l'application et l'historique des attestations, de la liste des apprenants jusqu'à la réception par le client.</p>
  <div class="at-cpt"><div><span>Dernier numéro utilisé</span><b>${last ? esc(atRefTxt(String(anC), last)) : '—'}</b>${cptTxt}</div><div><span>Prochain numéro disponible</span><b>${esc(atRefTxt(String(anC), last + 1))}</b></div>
    <p class="note">Le prochain numéro se met tout seul, à la suite du registre commun. Un numéro ne sert qu'une seule fois. Format EVIDENCIA « année|numéro ».</p>
    <div class="at-btns"><button class="btn alt s" id="at-imp">⇪ Importer un tableau PDF</button><button class="btn alt s" id="at-xls">⇩ Excel</button><button class="btn alt s" id="at-pdf">⇩ PDF</button>${ROLE && ROLE.adm ? '<button class="btn alt s" id="at-cj">Journal du compteur</button>' : ''}</div></div>
  <div class="at-kpis">${kp.map(([k, l, n]) => `<button data-dsrv="1" class="at-kpi${AT.kpi === k ? ' on' : ''}" data-atkpi="${k}"><b>${n}</b><span>${esc(l)}</span></button>`).join('')}<button class="at-kpi r${AT.st === 'anom' ? ' on' : ''}" data-atanom="1"><b>${anomN}</b><span>Formations en anomalie ou en retard</span></button></div>
  <div class="at-fl">
    <input id="at-q" type="search" placeholder="Rechercher (formation, client, apprenant, n°…)" value="${esc(AT.q)}" aria-label="Recherche">
    <select id="at-cli" aria-label="Client"><option value="">Tous les clients</option>${clis.map(c => `<option ${c === AT.cli ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <select id="at-form" aria-label="Formation"><option value="">Toutes les formations</option>${forms.map(c => `<option ${c === AT.form ? 'selected' : ''}>${esc(c.slice(0, 90))}</option>`).join('')}</select>
    <label>Du <input type="date" id="at-du" value="${esc(AT.du)}"></label><label>au <input type="date" id="at-au" value="${esc(AT.au)}"></label>
    <select id="at-st" aria-label="Statut"><option value="">Tous les statuts</option>${Object.entries(AT_ST).map(([k, [l]]) => `<option value="${k}" ${AT.st === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}<option value="anom" ${AT.st === 'anom' ? 'selected' : ''}>Anomalie ou retard</option></select>
    <input id="at-ref" inputmode="numeric" placeholder="N° de référence" value="${esc(AT.ref)}" aria-label="Numéro de référence" style="width:130px">
    <label class="at-chk"><input type="checkbox" id="at-av" ${AT.avenir ? 'checked' : ''}> Formations à venir</label>
    ${AT.q || AT.cli || AT.form || AT.du || AT.au || AT.st || AT.ref || AT.kpi ? '<button class="btn alt s" id="at-raz">Effacer les filtres</button>' : ''}
  </div>
  <div class="at-leg">${Object.entries({gris: 'Non traitées', ora: 'En préparation', vio: "Envoyées à l'impression", blu: 'Imprimées', nav: 'Envoyées', ver: 'Réception confirmée', rouge: 'Anomalie ou retard'}).map(([c, l]) => `<span><i class="${c}"></i>${l}</span>`).join('')}</div>
  ${selN ? `<div class="at-bulk"><b>${selN} formation(s) sélectionnée(s)</b><select id="at-bk"><option value="">Choisir une étape…</option>${AT_ET.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select><button class="btn s" id="at-bk1">Cocher</button><button class="btn alt s" id="at-bk0">Décocher</button><button class="btn alt s" id="at-bkx">Vider la sélection</button></div>` : ''}
  <p class="note">${rows.length} formation(s) affichée(s) sur ${all.length}${!AT.avenir ? ' · formations à venir masquées' : ''}. Chaque case est enregistrée dès le clic, avec sa date, dans l'historique de la fiche.</p>
  <div class="tbl at-tbl"><table><thead><tr><th class="at-c"><input type="checkbox" id="at-all" aria-label="Tout sélectionner" ${vis.length && vis.every(r => AT.sel.has(r.id)) ? 'checked' : ''}></th><th>Intitulé de la formation</th><th>Client</th><th>Date</th><th>N° de série</th><th class="at-c">Nb</th>${th}<th>N° FedEx</th><th>Observations</th><th>Actions</th></tr></thead><tbody>${body || `<tr><td colspan="${9 + AT_ET.length}" class="note" style="padding:18px">Aucune formation ne correspond à ces filtres.</td></tr>`}</tbody></table></div>
  ${rows.length > vis.length ? `<p style="text-align:center"><button class="btn alt" id="at-more">Afficher ${Math.min(60, rows.length - vis.length)} de plus (${rows.length - vis.length} restantes)</button></p>` : ''}`;
}
function atLot(r){
  if (r.d.ap.some(a => a.ref) || r.rmin == null || r.rmax == null || r.rmax < r.rmin || r.rmax - r.rmin >= 400) return [];
  const an = (String(r.refs).match(/(20\d\d)\|/) || [])[1] || r.d.an || '', N = r.d.noms && typeof r.d.noms === 'object' ? r.d.noms : {};
  return Array.from({length: r.rmax - r.rmin + 1}, (_, i) => { const n = r.rmin + i, x = N[n] || {}; return {n, ref: atRefTxt(an, n), nom: String(x.nom || ''), pre: String(x.pre || '')}; });
}
function atLotHtml(r, L){
  const k = L.filter(x => x.nom).length, q = (AT.lotD || {})[r.id] || {};
  return `<div class="at-subin"><p class="note"><b>${L.length} numéro${L.length > 1 ? 's' : ''} de série</b>, un par attestation${r.nb && r.nb !== L.length ? ` (${r.nb} attestation${r.nb > 1 ? 's' : ''} indiquée${r.nb > 1 ? 's' : ''} : écart à vérifier)` : ''} · ${k} nom${k > 1 ? 's' : ''} renseigné${k > 1 ? 's' : ''}. Vous pouvez inscrire le nom en face de son numéro ; le numéro ne change jamais.</p>
  <table class="at-ap at-lot"><thead><tr><th>N° de série</th><th>Nom</th><th>Prénom</th></tr></thead><tbody>${L.map(x => `<tr><td class="at-ref">${esc(x.ref)}</td><td><input class="at-in w" data-atln="${x.n}" data-atid="${esc(r.id)}" value="${esc((q[x.n] || x).nom)}" maxlength="60" placeholder="Nom non renseigné" aria-label="Nom pour le numéro ${esc(x.ref)}"></td><td><input class="at-in w" data-atlp="${x.n}" data-atid="${esc(r.id)}" value="${esc((q[x.n] || x).pre)}" maxlength="60" aria-label="Prénom pour le numéro ${esc(x.ref)}"></td></tr>`).join('')}</tbody></table><p><button class="btn s" data-atls="${esc(r.id)}">Enregistrer les noms</button></p></div>`;
}
function atSubHtml(r){
  { const L = atLot(r); if (L.length && !r.d.ap.length) return atLotHtml(r, L); }
  if (!r.d.ap.length) return `<div class="at-subin"><p class="note">${r.hist ? `Lot repris du tableau PDF (${r.nb} attestation${r.nb > 1 ? 's' : ''}, ${esc(r.refs || 'numéros non renseignés')}). La liste nominative n'existe pas dans le PDF.` : "Aucun apprenant saisi pour cette formation."} </p><button class="btn s" data-atap="${esc(r.id)}">Gérer les apprenants</button></div>`;
  return `<div class="at-subin"><table class="at-ap"><thead><tr><th>Apprenant</th><th>N° d'attestation</th>${AT_ET.map(([k, l, c]) => `<th class="at-c" title="${esc(l)}">${esc(c)}</th>`).join('')}<th>PDF</th><th></th></tr></thead><tbody>${r.d.ap.map(a => `<tr class="${a.ann ? 'ann' : ''}"><td><a href="#" data-atfa="${esc(r.id)}|${esc(a.k)}"><b>${esc(a.nom)}</b> ${esc(a.pre)}</a>${a.ann ? ' <span class="at-tag">annulé · numéro conservé</span>' : ''}</td><td class="at-ref">${a.ref ? esc(a.ref) : '<span class="note">à attribuer</span>'}</td>${AT_ET.map(([k, l]) => `<td class="at-c"><input type="checkbox" data-atak="${k}" data-atid="${esc(r.id)}" data-ata="${esc(a.k)}" ${a.et[k] ? 'checked' : ''} ${a.ann ? 'disabled' : ''} title="${esc(l)}${a.et[k] ? ' · ' + esc(fd(a.et[k])) : ''}" aria-label="${esc(l)}"></td>`).join('')}<td>${a.gen ? `<span class="note">générée le ${esc(fd(String(a.gen).slice(0, 10)))}</span>` : '<span class="note">—</span>'}</td><td class="at-a">${a.ref && !a.ann && AT_MODELE ? `<button class="btn alt s" data-atpv="${esc(r.id)}|${esc(a.k)}">Aperçu</button><button class="btn alt s" data-at1="${esc(r.id)}|${esc(a.k)}">⇩ PDF</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
}
function bindAttn(m){
  if (view !== 'attn') return;
  m.querySelectorAll('[data-rgv]').forEach(b => b.onclick = () => { AT.vue = b.dataset.rgv; lire(); ATC.dernier = Math.max(ATC.dernier, E.rgDer || 0); render(); });
  const rgh = m.querySelector('#rg-hote'); if (rgh) return P0.poserRegistre(rgh);
  { const M = P0.registreAtt(), av = M.donnees(), sg = x => x ? x.dernier + '|' + x.lignes.length : ''; if (!av || Date.now() - (ATN.lu || 0) > 45e3) { ATN.lu = Date.now(); const s0 = sg(av); M.charger().then(x => { if (x && view === 'attn' && AT.vue !== 'reg' && sg(x) !== s0) { ATN.sv = {}; ATC.dernier = Math.max(ATC.dernier, x.dernier); render(); } }); } }
  bindAttnSimple(m);
  const rr = () => render();
  const on = (sel, ev, fn) => m.querySelectorAll(sel).forEach(e => e.addEventListener(ev, fn));
  const q = m.querySelector('#at-q'); if (q){ q.oninput = () => { AT.q = q.value; AT.lim = 60; AT.focus = {id: 'at-q', pos: q.selectionStart}; clearTimeout(AT.qt); AT.qt = setTimeout(rr, 250); }; }
  const f = AT.focus; if (f){ const e = m.querySelector('#' + f.id); if (e){ e.focus(); try { e.setSelectionRange(f.pos, f.pos); } catch(x){} } AT.focus = null; }
  const sv = (id, k) => { const e = m.querySelector(id); if (e) e.onchange = () => { AT[k] = e.type === 'checkbox' ? e.checked : e.value; if (k === 'cli') AT.form = ''; AT.lim = 60; rr(); }; };
  sv('#at-cli', 'cli'); sv('#at-form', 'form'); sv('#at-du', 'du'); sv('#at-au', 'au'); sv('#at-st', 'st'); sv('#at-av', 'avenir');
  const rf = m.querySelector('#at-ref'); if (rf) rf.oninput = () => { AT.ref = rf.value.replace(/[^\d|]/g, ''); AT.focus = {id: 'at-ref', pos: rf.selectionStart}; clearTimeout(AT.qt); AT.qt = setTimeout(rr, 300); };
  const raz = m.querySelector('#at-raz'); if (raz) raz.onclick = () => { Object.assign(AT, {q: '', cli: '', form: '', du: '', au: '', st: '', ref: '', kpi: ''}); rr(); };
  on('[data-atkpi]', 'click', e => { const k = e.currentTarget.dataset.atkpi; AT.kpi = AT.kpi === k ? '' : k; AT.st = ''; AT.lim = 60; rr(); });
  on('[data-atanom]', 'click', () => { AT.st = AT.st === 'anom' ? '' : 'anom'; AT.kpi = ''; rr(); });
  on('[data-atx]', 'click', e => { const id = e.currentTarget.dataset.atx; AT.open.has(id) ? AT.open.delete(id) : AT.open.add(id); rr(); });
  on('[data-atsel]', 'change', e => { const id = e.currentTarget.dataset.atsel; e.currentTarget.checked ? AT.sel.add(id) : AT.sel.delete(id); rr(); });
  const all = m.querySelector('#at-all'); if (all) all.addEventListener('click', e => e.stopPropagation()); if (all) all.onchange = () => { m.querySelectorAll('[data-atsel]').forEach(c => all.checked ? AT.sel.add(c.dataset.atsel) : AT.sel.delete(c.dataset.atsel)); rr(); };
  on('[data-atk]', 'change', async e => { const c = e.currentTarget; if (c.dataset.atk === 'prep' && !peutPrep()){ const on = !c.checked, id = c.dataset.atid; render(); return prepAilleurs({ id }, on); } c.disabled = true; await atSetStep(c.dataset.atid, c.dataset.atk, c.checked); render(); });
  on('[data-atak]', 'change', async e => { const c = e.currentTarget; c.disabled = true; await atSetStep(c.dataset.atid, c.dataset.atak, c.checked, [c.dataset.ata]); render(); });
  on('[data-atf]', 'change', e => { const c = e.currentTarget; atSetField(c.dataset.atid, c.dataset.atf, c.value.trim().slice(0, c.dataset.atf === 'obs' ? 400 : 40)); });
  on('[data-atf]', 'keydown', e => { if (e.key === 'Enter') e.currentTarget.blur(); });
  const dr = c => ((AT.lotD ||= {})[c.dataset.atid] ||= {}); // brouillon gardé si l'écran se rafraîchit pendant la saisie
  on('[data-atln],[data-atlp]', 'input', e => { const c = e.currentTarget, n = c.dataset.atln || c.dataset.atlp, tr = c.closest('tr'); dr(c)[n] = {nom: tr.querySelector('[data-atln]').value, pre: tr.querySelector('[data-atlp]').value}; });
  on('[data-atls]', 'click', async e => { const c = e.currentTarget, id = c.dataset.atls, D = (AT.lotD || {})[id] || {}, L = Object.entries(D); if (!L.length){ toast('Aucun nom modifié'); return; }
    c.disabled = true; const ko = []; let k = 0; for (const [n, x] of L){ const err = await atSetNom(id, n, x.nom, x.pre); if (err) ko.push(`N° ${n} : ${err}`); else { delete D[n]; k++; } }
    toast(ko.length ? 'Non enregistré. ' + ko.join(' · ') : `${k} nom(s) enregistré(s)`); render(); });
  on('[data-atv]', 'click', e => atOpen(e.currentTarget.dataset.atv));
  on('[data-atap]', 'click', e => atApOpen(e.currentTarget.dataset.atap));
  on('[data-atgen]', 'click', e => atGenOpen(e.currentTarget.dataset.atgen));
  on('[data-atfa]', 'click', e => { e.preventDefault(); const [id, k] = e.currentTarget.dataset.atfa.split('|'); atFiche(id, k); });
  on('[data-atpv]', 'click', e => { const [id, k] = e.currentTarget.dataset.atpv.split('|'); atPreview(id, k); });
  on('[data-at1]', 'click', async e => { const b = e.currentTarget, [id, k] = b.dataset.at1.split('|'); b.disabled = true; await atGenPdf(id, [k], 'un'); b.disabled = false; });
  const more = m.querySelector('#at-more'); if (more) more.onclick = () => { AT.lim += 60; rr(); };
  const bk = v => async () => { const k = m.querySelector('#at-bk').value; if (!k){ toast('Choisissez une étape'); return; } if (k === 'prep' && !peutPrep()){ toast('La case « Préparées » n\'est pas ouverte à votre compte.'); return; } const ids = [...AT.sel].filter(id => m.querySelector(`[data-atsel="${CSS.escape(id)}"]`) || ATD[id] || atSess(id));
    if (!confirm(`${v ? 'Cocher' : 'Décocher'} « ${AT_ET.find(x => x[0] === k)[1]} » pour ${ids.length} formation(s) ?`)) return;
    let n = 0; for (const id of ids){ if (await atSetStep(id, k, v)) n++; } AT.sel.clear(); toast(`${n} formation(s) mise(s) à jour`); render(); };
  const b1 = m.querySelector('#at-bk1'); if (b1) b1.onclick = bk(true); const b0 = m.querySelector('#at-bk0'); if (b0) b0.onclick = bk(false);
  const bx = m.querySelector('#at-bkx'); if (bx) bx.onclick = () => { AT.sel.clear(); rr(); };
  const imp = m.querySelector('#at-imp'); if (imp) imp.onclick = atImportPick;
  const xl = m.querySelector('#at-xls'); if (xl) xl.onclick = atExportXlsx;
  const pf = m.querySelector('#at-pdf'); if (pf) pf.onclick = atExportPdf;
  const cj = m.querySelector('#at-cj'); if (cj) cj.onclick = atJournal;
}
function atRowById(id){ const r = atRow(id, ATD[id] || null, atSess(id) || (ATD[id] && ATD[id].sid ? atSess(ATD[id].sid) : null)); return r; }
const AT_MODELE = true;
function atExportRows(){ const all = atRows(), dup = atDup(all); all.forEach(r => r.dup = dup.has(r.id)); return atFilter(all).sort((a, b) => String(b.fin || b.debut || '0').localeCompare(String(a.fin || a.debut || '0'))); }
const AT_STOP = new Set('les des de du la le et en au aux pour un une sur par avec dans formation session groupe module jour phase parcours intervention the and'.split(' '));
const atTok = s => [...new Set(atNrm(s).split(' ').filter(w => (w.length > 2 || w === 'ia') && !AT_STOP.has(w) && !/^\d+$/.test(w)).map(w => w.length > 4 ? w.replace(/s$/, '') : w))];
function atGrp(s){ const n = atNrm(s), m = n.match(/\b(?:g|groupe|grp|s|session|phase)\s?(\d(?:\s*(?:\d|et)\s*)*)/); if (!m) return []; return [...new Set((m[1].match(/\d/g) || []))]; }
function atCliKey(c){ const n = atNrm(c); if (!n || /non renseign/.test(n)) return ''; if (/\bmba\b/.test(n)) return 'mba'; const k = typeof logoKey === 'function' ? logoKey(c) : null; if (k) return k;
  const a = (typeof ALIAS !== 'undefined' ? ALIAS : []).find(x => n.includes(x[0])); if (a) return a[1]; return n.split(' ').filter(w => w.length > 2 && !['spa', 'sarl', 'eurl', 'groupe', 'hotel', 'les', 'des'].includes(w))[0] || n; }
function atCliOk(a, b){ // même client : clé identique, et mots distinctifs compatibles (COSIDER Carrières ≠ COSIDER TP ; « TP » = « Travaux publics »)
  const ka = atCliKey(a), kb = atCliKey(b); if (!ka || !kb || ka !== kb) return false;
  const ex = c => atNrm(c).split(' ').filter(w => w.length > 1 && !/^\d+$/.test(w) && !w.includes(ka) && !ka.includes(w) && !['spa', 'sarl', 'eurl', 'groupe', 'group', 'hotel', 'les', 'des', 'session', 'oran', 'alger', 'g1', 'g2', 'g3', 'g4', 's1', 's2', 's3'].includes(w));
  const A = ex(a), B = ex(b); if (!A.length || !B.length) return true;
  if (A.some(w => B.some(v => v.slice(0, 5) === w.slice(0, 5)))) return true;
  const ini = L => L.map(w => w[0]).join(''); return A.some(w => w === ini(B)) || B.some(w => w === ini(A));
}
function atScore(row, s){
  if (!atCliOk(row.client, s.client)) return 0;
  if (atCliKey(row.client) === 'mba'){ const pr = (atNrm(row.client).match(/\bmba\s*(\d{1,2})\b/) || [])[1]; if (!pr || !new RegExp('\\b' + pr + '\\b').test(atNrm(s.titre + ' ' + (s.parcours || '')))) return 0; }
  const A = atTok(row.titre), B = atTok(s.titre + ' ' + (s.parcours || '')); if (!A.length || !B.length) return 0;
  const inter = A.filter(w => B.includes(w) || B.some(v => v.length > 6 && w.length > 6 && v.slice(0, 7) === w.slice(0, 7))).length;
  let sc = 2 * inter / (A.length + Math.min(B.length, A.length + 3));
  if (inter === A.length) sc = Math.max(sc, 0.75);
  const ga = atGrp(row.titre + ' ' + row.client), gb = atGrp(s.titre + ' ' + (s.parcours || ''));
  if (ga.length && gb.length){ if (!gb.some(g => ga.includes(g))) return 0; sc += 0.2; } else if (!ga.length && !gb.length) sc += 0.1;
  const fa = atRefParse(String(s.attfin || '').replace(/\s/g, '')); if (fa && fa.n === row.ref) sc += 1;
  return sc;
}
function atDocFor(sid){ if (ATD[sid]) return sid; for (const [k, d] of Object.entries(ATD)) if (d.sid === sid || d.liees.includes(sid)) return k; return sid; }
let AT_PM = {a: null, s: null, m: new Map()};
function atPossibles(){
  if (AT_PM.a === ATD && AT_PM.s === S && AT_PM.n === S.length) return AT_PM.m;
  const m = new Map(), cov = atCovered(), t = atToday();
  for (const [id, d] of Object.entries(ATD)){
    if (d.sid || !d.pdf || !d.nb || /bonne\s+ex/i.test(atNrm(d.titre))) continue;
    const row = {client: d.client, titre: d.titre, ref: d.fin_n};
    for (const s of S){
      if (['Annulée', 'Reportée'].includes(s.statut) || s.attest === 'Oui' || cov.has(s.id) || (s.fin || s.debut || '9') >= t) continue;
      const own = ATD[s.id]; if (own && own.et.envcli && own.et.envcli.v) continue;
      if (atScore(row, s) >= 0.5){ const L = m.get(s.id) || []; L.push({id, txt: `${d.deb != null ? 'n° ' + d.deb + (d.fin_n !== d.deb ? ' à ' + d.fin_n : '') : (d.refTxt || '')} (${d.nb} attestation${d.nb > 1 ? 's' : ''})`}); m.set(s.id, L); }
    }
  }
  AT_PM = {a: ATD, s: S, n: S.length, m}; return m;
}
let PRES = {};
function plJours(s){
  const out = []; if (!s?.debut) return out; const d = new Date(s.debut + 'T12:00:00Z'), f = new Date((s.fin || s.debut) + 'T12:00:00Z');
  for (let i = 0; d <= f && i < 10; i++){ out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}
function plReps(sid){ const e = PRES[sid]; if (!e) return []; return Object.entries(e.rep).map(([id, r]) => ({id, ...r})).sort((a, b) => String(a.t).localeCompare(String(b.t))); }
function plBase(s){
  const nj = Math.max(plJours(s).length, 1), m = new Map();
  for (const r of plReps(s.id)){ const k = (r.nom + '|' + r.prenom).toLocaleLowerCase('fr');
    const x = m.get(k) || {nom: r.nom, prenom: r.prenom, poste: '', ent: '', tel: '', email: '', jours: new Set()};
    x.jours.add(+r.j); if (r.poste) x.poste = r.poste; if (r.ent) x.ent = r.ent; if (r.tel) x.tel = r.tel; if (r.email) x.email = r.email; m.set(k, x); }
  return [...m.values()].map(x => ({...x, nj, complet: x.jours.size >= nj})).sort((a, b) => (a.nom + ' ' + a.prenom).localeCompare(b.nom + ' ' + b.prenom, 'fr'));
}
const DS = {tab: 'sem', act: false, q: '', home: false};
const DS_ICO = {ok: '✓', part: '…', todo: '!', wait: '○', na: '—'};
const DS_COLS = [['j7', 'Envoi J-7'], ['j2', 'Rappel J-2'], ['fp', 'Feuille papier'], ['pl', 'Présence en ligne'], ['ev', 'Évaluations'], ['rp', 'Rapport'], ['sp', 'Support'], ['at', 'Attestations']];
const dsD = iso => { const d = pd(String(iso || '').slice(0, 10)); return d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : ''; };
const dsMinus = (iso, n) => { const d = pd(iso); if (!d) return ''; d.setDate(d.getDate() - n); return ymd(d); };
const dsAuto = (iso, n) => { const d = pd(iso); if (!d) return ''; d.setDate(d.getDate() - n); while (d.getDay() === 5 || d.getDay() === 6) d.setDate(d.getDate() - 1); return ymd(d); };
const dsExclu = s => ['Annulée', 'Reportée'].includes(s.statut) || /^DEMO-/i.test(s.id || '') || /^TEST/i.test(s.id || '') || /\bTEST\b/.test(s.titre || '') || !s.debut;
function dsSent(s, k){ try { return typeof esSent === 'function' ? esSent(s, k) : null; } catch(e){ return null; } }
function dsInfo(s){
  const d = days(s.debut), e = days(s.fin || s.debut), mba = isMBA(s);
  const ph = d === null ? 'avant' : d > 0 ? 'avant' : e >= 0 ? 'pendant' : 'apres';
  const R = {}, put = (k, st, txt, go) => { R[k] = {st, txt, go}; };
  // 1. E-mail J-7 (support, feuille, QR) et 2. aimable rappel J-2 : formation continue seulement (le MBA a son propre circuit)
  if (mba) { put('j7', 'na', 'Non concerné (MBA)'); put('j2', 'na', 'Non concerné (MBA)'); }
  else {
    const j7 = dsSent(s, 'j7'), old = !j7 && (dsSent(s, 'fp') || dsSent(s, 'qr'));
    if (j7) put('j7', 'ok', `Envoyé à l'intervenant le ${dsD(j7.le)}${j7.auto ? ' (automatique)' : ''}`, 'envois');
    else if (old) put('j7', 'ok', `Documents envoyés séparément (ancien circuit) le ${dsD((old || {}).le)}`, 'envois');
    else if (ph !== 'avant') put('j7', 'na', 'Pas d\'e-mail J-7 pour cette session');
    else if (!s.formateur) put('j7', 'todo', 'Intervenant à renseigner pour que l\'e-mail parte', 'fiche');
    else if (d <= 7) put('j7', 'todo', 'À envoyer : la session est dans ' + d + ' jour' + (d > 1 ? 's' : ''), 'envois');
    else put('j7', 'wait', 'Prévu automatiquement le ' + dsD(dsAuto(s.debut, 7)), 'envois');
    const j2 = dsSent(s, 'j2'), j7r = j7 && pd(String(j7.le).slice(0, 10)), proche = j7r && d !== null && Math.round((pd(s.debut) - j7r) / 864e5) < 3;
    if (j2) put('j2', 'ok', `Rappel envoyé le ${dsD(j2.le)}`, 'envois');
    else if (proche) put('j2', 'na', 'Pas de rappel : l\'e-mail J-7 est parti moins de 3 jours avant');
    else if (ph !== 'avant') put('j2', 'na', 'Pas de rappel J-2 envoyé');
    else if (d <= 2) put('j2', 'todo', 'Rappel J-2 à envoyer', 'envois');
    else put('j2', 'wait', 'Prévu automatiquement le ' + dsD(dsAuto(s.debut, 2)), 'envois');
  }
  // 3. Feuille de présence papier : envoyée à l'intervenant, puis feuille signée récupérée
  { const env = typeof fpSent === 'function' ? fpSent(s) : s.fpenv, fi = dsSent(s, 'fi');
    if (s.fprecu) put('fp', 'ok', 'Feuille signée récupérée le ' + dsD(s.fprecu), 'fp');
    else if (env || fi) put('fp', ph === 'apres' ? 'todo' : 'part', `Envoyée le ${dsD(env || fi.le)}${ph === 'apres' ? ' · feuille signée à récupérer' : ' · à faire signer pendant la session'}`, 'fp');
    else if (ph === 'avant' && d > 7) put('fp', 'wait', 'Partira avec l\'e-mail J-7', 'fp');
    else put('fp', 'todo', ph === 'apres' ? 'Feuille signée à récupérer' : 'Feuille à transmettre à l\'intervenant', 'fp'); }
  // 4. Présence en ligne (QR et code du jour) : nombre d'apprenants qui ont signé
  { let n = 0, c = 0; try { const b = typeof plBase === 'function' ? plBase(s) : []; n = b.length; c = b.filter(x => x.complet).length; } catch(x){}
    if (n) put('pl', 'ok', `${n} apprenant${n > 1 ? 's ont' : ' a'} signé${c < n ? ' · ' + (n - c) + ' à vérifier (une journée manque)' : ''}`, 'pl');
    else if (ph === 'avant') { const j7p = dsSent(s, 'j7'); put('pl', 'wait', j7p && j7p.pl ? `Codes du jour envoyés avec l'e-mail J-7 du ${dsD(j7p.le)} ; la feuille s'ouvre chaque jour de la session` : !j7p && !/MBA/i.test(s.client || '') ? 'Codes du jour créés et envoyés automatiquement avec l\'e-mail J-7' : 'S\'ouvre le jour de la session (QR et code du jour)', 'pl'); }
    else put('pl', ph === 'pendant' ? 'part' : 'na', ph === 'pendant' ? 'Aucune signature pour l\'instant' : 'Aucune signature en ligne', 'pl'); }
  // 5. Évaluations à chaud
  if (mba || s.pres === 'N/A') put('ev', 'na', 'Non concerné');
  else { const st = typeof evStat === 'function' ? evStat(s.id) : null, q = dsSent(s, 'qr') || dsSent(s, 'j7');
    if (st && st.n) put('ev', 'ok', `${st.n} réponse${st.n > 1 ? 's' : ''} · moyenne ${st.glob.toFixed(1).replace('.', ',')}/5`, 'ev');
    else if (ph === 'avant') put('ev', 'wait', q ? 'QR envoyé le ' + dsD(q.le) + ' · à faire remplir le dernier jour' : 'QR envoyé avec l\'e-mail J-7', 'ev');
    else if (q) put('ev', ph === 'apres' ? 'todo' : 'part', `QR envoyé le ${dsD(q.le)} · ${ph === 'apres' ? 'aucune réponse : relancer l\'intervenant' : 'réponses attendues en fin de session'}`, 'ev');
    else put('ev', 'todo', 'QR d\'évaluation pas encore envoyé', 'ev'); }
  // 6. Rapport de l'intervenant
  if (mba || s.form === 'N/A') put('rp', 'na', 'Non concerné');
  else { const r = typeof riLast === 'function' ? riLast(s.id) : null, se = dsSent(s, 'rp') || (s.rpenv ? {le: s.rpenv} : null);
    if (r) put('rp', 'ok', 'Rapport reçu le ' + dsD(r.t), 'rp');
    else if (se) put('rp', e !== null && e < -2 ? 'todo' : 'part', `Lien envoyé le ${dsD(se.le)} · ${e !== null && e < -2 ? 'rapport pas encore reçu, à relancer' : 'en attente du rapport'}`, 'rp');
    else if (ph === 'avant') put('rp', 'wait', 'Lien envoyé automatiquement le dernier jour', 'rp');
    else put('rp', ph === 'apres' ? 'todo' : 'wait', ph === 'apres' ? 'Lien du rapport pas encore envoyé' : 'Lien envoyé le dernier jour', 'rp'); }
  // 7. Support final de l'intervenant (à transmettre au plus tard 48 h après la fin)
  if (mba || s.form === 'N/A') put('sp', 'na', 'Non concerné');
  else { const sp = dsSent(s, 'sp') || (s.spenv ? {le: s.spenv} : null);
    if (s.suprecu) put('sp', 'ok', 'Support reçu le ' + dsD(s.suprecu), 'sp');
    else if (ph !== 'apres') put('sp', 'wait', 'Demandé à l\'intervenant à la fin de la session', 'sp');
    else if (sp) put('sp', 'part', 'Rappel envoyé le ' + dsD(sp.le) + ' · support attendu', 'sp');
    else put('sp', e !== null && e < -2 ? 'todo' : 'part', 'Support attendu (48 h après la fin)', 'sp'); }
  // 8. Attestations
  if (mba) put('at', 'na', 'Non concerné (diplôme MBA en fin de parcours)');
  else if (s.attest === 'N/A') put('at', 'na', 'Sans attestation');
  else { let r = null; try { if (typeof AT_OK !== 'undefined' && AT_OK) r = atRowById(atDocFor(s.id)); } catch(x){}
    const et = (r && r.et) || {};
    if (s.attest === 'Oui' || et.envcli === 'oui' || et.recu === 'oui') put('at', 'ok', 'Envoyées au partenaire' + (s.dateatt ? ' le ' + dsD(s.dateatt) : ''), 'at');
    else if (et.imp === 'oui' || et.fedex === 'oui') put('at', 'part', 'Imprimées · à remettre au partenaire', 'at');
    else if (r && r.nb) put('at', ph === 'apres' ? 'todo' : 'part', `${r.nb} préparée${r.nb > 1 ? 's' : ''}${r.refs ? ' (n° ' + r.refs + ')' : ''}${ph === 'apres' ? ' · à imprimer et envoyer' : ''}`, 'at');
    else put('at', ph === 'apres' ? 'todo' : 'wait', ph === 'apres' ? 'À préparer (liste des apprenants)' : 'Préparées après la session', 'at'); }
  // patch122 : coché ou réellement parti = fait ; dans les délais = bleu ; attestations = Ouarda
  const parti = rgDocs(s), fait = (k, txt) => { if (!['ok', 'na'].includes(R[k].st)) { R[k].st = 'ok'; R[k].lib = '✓ Fait'; R[k].txt = txt; } };
  if (parti === 'coche' && !mba) { const auto = R.j7.st === 'wait' ? ' · l\'envoi automatique reste prévu (' + R.j7.txt.replace('Prévu automatiquement ', '') + ')' : ''; fait('j7', 'Documents envoyés (coché dans la session)' + auto); if (R.j2.st === 'todo') fait('j2', 'Documents déjà envoyés'); if (ph !== 'apres') { fait('fp', 'Transmise avec les documents'); fait('ev', 'QR transmis avec les documents'); } }
  if (s.pres === 'Oui') { if (ph === 'apres') fait('fp', 'Présence et évaluations récupérées (coché dans la session)'); fait('ev', 'Présence et évaluations récupérées (coché dans la session)'); }
  if (s.rapport === 'Oui') fait('rp', 'Rapport transmis au client');
  for (const [k] of DS_COLS) { const v = R[k]; if (v.st !== 'todo') continue; const lim = rgEchDoc(s, k, ph); v.afaire = k !== 'at' || rgOuarda();
    if (!lim || ymd(today()) <= lim) { v.st = 'part'; v.lib = 'À faire'; v.txt += lim ? ' · dans les délais, jusqu\'au ' + rgJour(lim) : ''; } else if (!v.afaire) { v.st = 'wait'; v.lib = 'À suivre'; } }
  const vals = Object.values(R), app = vals.filter(x => x.st !== 'na');
  const next = DS_COLS.map(([k]) => [k, R[k]]).find(([, x]) => x.st === 'todo') || DS_COLS.map(([k]) => [k, R[k]]).find(([, x]) => x.afaire);
  return {s, ph, d, e, R, done: app.filter(x => x.st === 'ok').length, tot: app.length, todo: vals.filter(x => x.st === 'todo').length, reste: vals.filter(x => x.afaire).length, next: next ? (() => { const l = DS_COLS.find(c => c[0] === next[0])[1], t = next[1].st === 'todo' ? String(next[1].txt).split(' · ').pop() : String(next[1].txt).split(' · ')[0]; return nrm(t).startsWith(nrm(l).split(' ')[0]) ? t : l + ' : ' + t; })() : ''};
}
function dsSem(n){ const d = today(); d.setDate(d.getDate() - d.getDay() + 7 * n); const f = new Date(d); f.setDate(f.getDate() + 6); return {a: ymd(d), b: ymd(f)}; }
const dsSemTxt = w => { const a = pd(w.a), b = pd(w.b), o = {day: 'numeric', month: 'long'}; return `du ${a.toLocaleDateString('fr-FR', {day: 'numeric', month: a.getMonth() === b.getMonth() ? undefined : 'long'})} au ${b.toLocaleDateString('fr-FR', o)}`; };
function dsList(){
  const L = S.filter(s => !dsExclu(s) && !isMBA(s)).map(dsInfo), w0 = dsSem(0), w1 = dsSem(1), inW = (x, w) => x.s.debut <= w.b && (x.s.fin || x.s.debut) >= w.a;
  const sem = L.filter(x => inW(x, w0)).sort((a, b) => String(a.s.debut).localeCompare(String(b.s.debut)));
  const sem2 = L.filter(x => inW(x, w1) && !inW(x, w0)).sort((a, b) => String(a.s.debut).localeCompare(String(b.s.debut)));
  const av = L.filter(x => x.ph === 'avant' && x.d <= 30).sort((a, b) => a.d - b.d);
  const en = L.filter(x => x.ph === 'pendant').sort((a, b) => a.d - b.d);
  const ap = L.filter(x => x.ph === 'apres' && x.e >= -21).sort((a, b) => b.e - a.e);
  return {sem, sem2, av, en, ap, w0, w1};
}
function dsPrevus(w){
  const out = []; for (const s of S){ if (dsExclu(s) || isMBA(s) || !s.debut) continue; const x = dsInfo(s);
    for (const [k, n, lib] of [['j7', 7, 'E-mail J-7'], ['j2', 2, 'Rappel J-2']]){ const d = dsMinus(s.debut, n); if (d >= w.a && d <= w.b && ['wait', 'todo'].includes(x.R[k].st)) out.push({d, k, lib, s, st: x.R[k].st}); } }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
function dsEnvoisSem(w){
  const J = dsJournal(30).filter(y => String(y.le).slice(0, 10) >= w.a && String(y.le).slice(0, 10) <= w.b), P = dsPrevus(w);
  const li = (cls, d, lib, s, extra) => `<div class="ds-el ${cls}" data-dss="${esc(s.id)}"><span>${esc(d)}</span><b>${esc(lib)}</b><em>${esc(typeof presNomP === 'function' ? presNomP(s.client) : s.client)}${s.formateur ? ' · ' + esc(s.formateur) : ''}</em>${extra || ''}</div>`;
  return `<div class="ds-env"><div><h4>✓ Envois faits <i>${J.length}</i></h4>${J.length ? J.map(y => li('ok', new Date(y.le).toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric'}), y.lib, y.s, y.auto ? '<small>auto</small>' : '')).join('') : '<p class="note">Aucun envoi pour l\'instant.</p>'}</div>
  <div><h4>○ Envois prévus <i>${P.length}</i></h4>${P.length ? P.map(y => li(y.st === 'todo' ? 'todo' : 'wait', pd(y.d).toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric'}), y.lib, y.s, y.st === 'todo' ? '<small class="ds-red">à envoyer</small>' : '<small>automatique</small>')).join('') : '<p class="note">Rien de prévu.</p>'}</div></div>`;
}
function dsJournal(jours){
  const lim = ymd(new Date(Date.now() - (jours || 14) * 864e5)), out = [], LIB = {j7: 'E-mail J-7 (support, feuille, QR)', j2: 'Aimable rappel J-2', fp: 'Feuille de présence', fi: 'Feuille de présence (école)', qr: 'QR d\'évaluation', rp: 'Lien du rapport', sp: 'Rappel du support'};
  for (const [sid, o] of Object.entries(typeof ENVX === 'object' && ENVX ? ENVX : {})){ const s = S.find(y => y.id === sid); if (!s || !o) continue;
    for (const [k, v] of Object.entries(o)) if (v && v.le && LIB[k] && String(v.le).slice(0, 10) >= lim && !(k === 'fp' && v.via === 'j7') && !(k === 'qr' && o.j7 && String(o.j7.le).slice(0, 10) === String(v.le).slice(0, 10))) out.push({le: v.le, k, lib: LIB[k], s, to: v.to || '', auto: !!v.auto}); }
  return out.sort((a, b) => String(b.le).localeCompare(String(a.le))).slice(0, 80);
}
function dsLogo(c){ const k = typeof logoKey === 'function' ? logoKey(c) : null; return k && REF.logos && REF.logos[k] ? `<img src="${REF.logos[k]}" alt="">` : `<span class="ds-ini">${esc(String(c || '?').trim().slice(0, 2).toUpperCase())}</span>`; }
function dsTable(L, parJour){
  const q = nrm(DS.q || ''), F = L.filter(x => (!DS.act || x.reste) && (!q || nrm([x.s.client, x.s.titre, x.s.formateur, x.s.id].join(' ')).includes(q)));
  if (!F.length) return `<p class="note ds-empty">${L.length ? 'Rien à signaler avec ce filtre.' : 'Aucune session dans cette période.'}</p>`;
  let jPrev = '';
  return `<div class="ds-tw"><table class="ds-tb"><thead><tr><th>Date</th><th>Session</th>${DS_COLS.map(([, l]) => `<th>${esc(l)}</th>`).join('')}<th>Prochaine action</th></tr></thead><tbody>${F.map(x => { const s = x.s;
    const jh = parJour && s.debut !== jPrev ? (jPrev = s.debut, `<tr class="ds-day"><td colspan="${DS_COLS.length + 3}">${esc(pd(s.debut).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'}))}${s.debut === ymd(today()) ? ' · aujourd\'hui' : ''}</td></tr>`) : '';
    const dl = x.ph === 'avant' ? (x.d === 1 ? 'demain' : 'dans ' + x.d + ' j') : x.ph === 'pendant' ? 'en cours' : (x.e === -1 ? 'finie hier' : 'finie il y a ' + (-x.e) + ' j');
    return jh + `<tr data-dss="${esc(s.id)}" title="Ouvrir la fiche de la session"><td class="ds-dt"><b>${esc(dsD(s.debut))}</b><small>${esc(dl)}</small></td>
    <td class="ds-se"><div>${dsLogo(s.client)}<span><b>${esc(s.client)}</b><small>${esc(s.titre)}</small><small class="ds-iv">${s.formateur ? '👤 ' + esc(s.formateur) : '<span class="ds-red">Intervenant à renseigner</span>'}</small></span></div></td>
    ${DS_COLS.map(([k]) => { const r = x.R[k]; return `<td class="ds-c"><span class="ds-p ds-${r.st}" title="${esc(r.txt)}">${DS_ICO[r.st]}</span>${r.st === 'ok' || r.st === 'part' ? `<small>${esc(dsShort(k, r))}</small>` : ''}</td>`; }).join('')}
    <td class="ds-nx">${x.next ? (x.todo ? esc(x.next) : `<span style="color:var(--gau)">${esc(x.next)}</span>`) : `<span class="ds-okt">${x.done === x.tot ? 'Dossier complet' : 'Rien à faire pour l\'instant'}</span>`}</td></tr>`; }).join('')}</tbody></table></div>`;
}
function dsShort(k, r){ const m = String(r.txt).match(/(\d+) (réponse|apprenant)/); if (m && (k === 'ev' || k === 'pl')) return m[1]; const d = String(r.txt).match(/le (\d{1,2} [a-zéû]+\.?)/i); return d ? d[1] : ''; }
/* ===== Tableau de bord administratif (28/12/2026) : remplace la première feuille du fichier Drive. Même code dans l'application de la direction et dans celle de l'équipe. =====
   Lecture seule : tout vient des sessions, des attestations et des factures. Rien à saisir ici ; un clic sur une ligne ouvre la fiche. */
const TB = {m: ''};
const tbMBA = s => !isMBA(s) || ((s.drv || s.debut >= '2026-12-28') && !/zoom|en ligne/i.test(s.lieu || '')); // modules MBA en présentiel
const tbMois = n => { const d = TB.m ? pd(TB.m + '-01') : today(); d.setDate(1); d.setMonth(d.getMonth() + (n || 0)); return ymd(d).slice(0, 7); };
// Historique repris du fichier Drive (28/12/2026) : champ s.drv {par, le, env, obs, note, rap, l}, en lecture seule ; il complète l'affichage et ne remplace jamais ce qui est saisi dans l'application.
function tbDrive(s, C, d){
  const h = s.drv; if (!h) return;
  if (!d && h.env && !/report|annul/i.test(h.note || '')) C.docs = {st: 'ok', t: h.env};
  const q = h.le ? 'le ' + dsD(h.le) : h.note === 'Imp' ? 'imprimés' : h.note || '';
  C.docs = {...C.docs, h: [q, h.par ? 'par ' + h.par : ''].filter(Boolean).join(', '), o: h.obs || ''};
}
function tbInfo(s){
  const ph = dsInfo(s).ph, tard = k => rgTard(s, k), aF = (k, mot) => tard(k) ? {st: 'todo', t: mot} : {st: 'wait', t: ph === 'avant' || k === 'docs' ? 'Prévu' : mot};
  const C = {}, na = {st: 'na', t: ''}, d = rgDocs(s), j7 = dsSent(s, 'j7'), le = s.j7env || (j7 && j7.le) || s.fpenv || '';
  C.docs = s.docs === 'N/A' ? na : d ? {st: 'ok', t: s.docs || 'Mail', p: le ? 'le ' + dsD(le) : ''} : aF('docs', 'À envoyer');
  C.rapport = s.rapport === 'N/A' ? na : s.rapport === 'Oui' ? {st: 'ok', t: 'Transmis', p: s.daterap ? 'le ' + dsD(s.daterap) : ''} : aF('rapport', 'À transmettre');
  const f = loAtt(s.id) || {}, N = (f.ap || []).filter(a => !a.ann && a.ref).map(a => a.ref), der = s.attfin || N[N.length - 1] || '', num = der ? 'dernier n° ' + der : '', env = loParti(s);
  C.attest = s.attest === 'N/A' ? na : env ? {st: 'ok', t: 'Envoyées', p: [s.dateatt ? 'le ' + dsD(s.dateatt) : '', num].filter(Boolean).join(' · ')} : loPrep(s.id) ? {st: 'part', t: 'Préparées, à envoyer', p: num} : der ? {st: 'part', t: 'À vérifier', p: num} : aF('attest', 'À préparer');
  const fd = typeof facFactDe === 'function' ? facFactDe(s.id) : null, no = s.facture || (fd && fd.num) || '', reg = s.regle === 'Oui' ? 'réglée' : '';
  C.factenv = s.factenv === 'N/A' ? na : s.factenv === 'Oui' ? {st: 'ok', t: 'Envoyée', p: [no, s.datefact ? 'le ' + dsD(s.datefact) : '', reg].filter(Boolean).join(' · ')} : no ? {st: 'part', t: 'Générée, à envoyer', p: no} : aF('factenv', 'À générer');
  if (isMBA(s)){ if (C.docs.st === 'todo') C.docs = {st: 'wait', t: 'À renseigner'}; C.rapport = C.attest = C.factenv = na; } // modules MBA : seulement la logistique des documents
  tbDrive(s, C, d);
  const V = Object.values(C); return {s, ph, C, reste: V.filter(x => x.st === 'todo' || x.st === 'part').length, tard: V.filter(x => x.st === 'todo').length};
}
const TB_COL = [['docs', 'Documents envoyés'], ['rapport', 'Rapport au client'], ['attest', 'Attestations'], ['factenv', 'Facture']];
function tbVue(){
  const m = tbMois(), q = nrm(DS.q || ''), de = x => nrm([x.client, x.titre, x.formateur, x.id, x.facture, x.drv && x.drv.par, x.drv && x.drv.obs].join(' ')).includes(q);
  const T = S.filter(s => !dsExclu(s) && tbMBA(s) && (q ? de(s) : String(s.debut).slice(0, 7) === m)).sort((a, b) => q ? String(b.debut).localeCompare(String(a.debut)) : String(a.debut).localeCompare(String(b.debut))).map(tbInfo);
  const L = T.filter(x => !DS.act || x.reste).slice(0, 80), fini = T.filter(x => !x.reste && x.ph === 'apres').length, r = T.filter(x => x.reste).length, nom = pd(m + '-01').toLocaleDateString('fr-FR', {month: 'long', year: 'numeric'});
  const cel = c => `<td class="ds-c tb-c"><span class="ds-p ds-${c.st}">${DS_ICO[c.st]}</span><b>${esc(c.t)}</b>${c.p ? `<small>${esc(c.p)}</small>` : ''}${c.h ? `<small class="tb-h">📁 ${esc(c.h)}</small>` : ''}${c.o ? `<small class="tb-o" title="${esc(c.o)}">${esc(c.o)}</small>` : ''}</td>`;
  return `<div class="tb-m">${q ? '<b>Résultats de la recherche, toutes les dates</b>' : `<button type="button" data-tbm="-1" aria-label="Mois précédent">←</button><b>${esc(nom)}</b><button type="button" data-tbm="1" aria-label="Mois suivant">→</button>`}<span>${T.length} session${T.length > 1 ? 's' : ''} · ${fini} terminée${fini > 1 ? 's' : ''} et complète${fini > 1 ? 's' : ''} · ${r} à finir</span></div>
  <div class="ds-f"><input type="search" id="ds-q" placeholder="Rechercher un partenaire, une formation, un intervenant, un numéro de facture…" value="${esc(DS.q)}"><label><input type="checkbox" id="ds-act" ${DS.act ? 'checked' : ''}> Seulement ce qui reste à finir</label></div>
  ${L.length ? `<div class="ds-tw"><table class="ds-tb tb-t"><thead><tr><th>Date</th><th>Session</th>${TB_COL.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${L.map(x => { const s = x.s; return `<tr data-dss="${esc(s.id)}" title="Ouvrir la fiche de la session"><td class="ds-dt"><b>${esc(dsD(s.debut))}</b>${q ? `<small>${esc(String(s.debut).slice(0, 4))}</small>` : ''}</td><td class="ds-se"><div>${dsLogo(s.client)}<span><b>${esc(s.client)}</b><small>${esc(s.titre)}</small><small class="ds-iv">${s.formateur ? '👤 ' + esc(s.formateur) : ''}</small></span></div></td>${TB_COL.map(([k]) => cel(x.C[k])).join('')}</tr>`; }).join('')}</tbody></table></div>` : `<p class="note ds-empty">${T.length ? 'Tout est terminé.' : 'Aucune session.'}</p>`}
  <p class="note ds-lg">Rien à saisir ici : ce qui est coché dans la session, les attestations ou la logistique s'affiche tout seul. Cliquez sur une ligne pour ouvrir la fiche. Le dossier 📁 signale ce qui a été repris de l'ancien fichier Drive : date d'envoi, responsable et observation.</p></div>`;
}
/* fin du tableau de bord administratif */
function vDocs(){
  const {sem, sem2, av, en, ap, w0, w1} = dsList();
  const T = {bord: ['📊 Tableau de bord', null], sem: ['Cette semaine', sem, w0], sem2: ['Semaine prochaine', sem2, w1], apres: ['Terminées · à récupérer', ap], plus: ['30 prochains jours', av], journal: ['Envois faits (14 jours)', null]};
  const cur = T[DS.tab] ? DS.tab : 'sem', J = cur === 'journal' ? dsJournal() : null, t = T[cur];
  const nTodo = L => L.filter(x => x.todo).length, k7 = [...sem, ...sem2].filter(x => x.R.j7.st === 'todo' || x.R.j2.st === 'todo').length, rec = ap.filter(x => ['fp', 'ev', 'rp', 'sp', 'at'].some(k => x.R[k].st === 'todo')).length;
  const kpi = [['Sessions cette semaine', sem.length, 'sem', ''], ['Semaine prochaine', sem2.length, 'sem2', ''], ['Envois aux intervenants en retard', k7, 'sem', 'warn'], ['Sessions finies : dossiers en retard', rec, 'apres', 'warn']];
  const qui = ME_M && ME_M.id === 'ouarda' ? 'Bonjour Ouarda. ' : '';
  return `<div class="ds-v"><div class="hd"><h1>Suivi des documents</h1><p class="note">${qui}Vos 15 jours en un coup d'œil : la semaine en cours et la suivante, ce qui est parti aux intervenants et ce qui reste à recevoir. Cliquez sur une ligne pour ouvrir la fiche et ses documents.</p></div>
  <div class="ds-k">${kpi.map(([l, n, tb, w]) => `<button type="button" class="ds-kc${n && w ? ' warn' : ''}${tb === cur ? ' on' : ''}" data-dstab="${tb}"><b>${n}</b><span>${esc(l)}</span></button>`).join('')}</div>
  <div class="ds-tabs">${Object.entries(T).map(([k, [l, L, w]]) => `<button type="button" class="${k === cur ? 'on' : ''}" data-dstab="${k}">${esc(l)}${L ? ` <i>${L.length}</i>` : ''}${L && nTodo(L) ? ` <em>${nTodo(L)} en retard</em>` : ''}</button>`).join('')}</div>
  ${cur === 'bord' ? tbVue() : ''}${cur === 'bord' ? '' : `${t[2] ? `<div class="ds-wk"><b>${esc(t[0])}</b> · ${esc(dsSemTxt(t[2]))}</div>${dsEnvoisSem(t[2])}` : ''}
  ${J ? '' : `<div class="ds-f"><input type="search" id="ds-q" placeholder="Rechercher un partenaire, une formation, un intervenant…" value="${esc(DS.q)}"><label><input type="checkbox" id="ds-act" ${DS.act ? 'checked' : ''}> Seulement les sessions avec quelque chose à faire</label></div>`}
  ${J ? (J.length ? `<div class="ds-j">${J.map(y => `<div class="ds-jr" data-dss="${esc(y.s.id)}"><span class="ds-jd">${esc(new Date(y.le).toLocaleString('fr-FR', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}))}</span><b>${esc(y.lib)}</b><span>${esc(y.s.client)} · ${esc(y.s.titre)}</span><small>${y.to ? 'à ' + esc(y.to) : ''}${y.auto ? ' · automatique' : ''}</small></div>`).join('')}</div>` : '<p class="note ds-empty">Aucun envoi enregistré ces 14 derniers jours.</p>') : dsTable(t[1], !!t[2])}
  <p class="note ds-lg">✓ fait · … en cours · <span class="ds-red">!</span> délai dépassé · ○ prévu plus tard · — non concerné. Passez la souris sur un symbole pour le détail.</p></div>`}`;
}
function bindDocs(m){
  if (view !== 'docs') return;
  m.querySelectorAll('[data-dstab]').forEach(b => b.onclick = () => { DS.tab = b.dataset.dstab; render(); });
  m.querySelectorAll('[data-tbm]').forEach(b => b.onclick = () => { TB.m = tbMois(+b.dataset.tbm); render(); });
  m.querySelectorAll('[data-dss]').forEach(r => r.onclick = () => openS(r.dataset.dss));
  const q = m.querySelector('#ds-q'); if (q) q.oninput = () => { DS.q = q.value; clearTimeout(DS.t); DS.t = setTimeout(() => { render(); const z = racine.getElementById('ds-q'); if (z){ z.focus(); z.setSelectionRange(z.value.length, z.value.length); } }, 250); };
  const a = m.querySelector('#ds-act'); if (a) a.onchange = () => { DS.act = a.checked; render(); };
}
const TEAM_PAL = {sabrina:'#38B6FF', rahim:'#072F61', ouarda:'#7281A4', loudmila:'#A7B4CC', mohamed:'#1F4E9C', akila:'#0FA3A3', radia:'#7B61D9', fethi:'#C3CCDA', hafida:'#C3CCDA', lynda:'#C3CCDA', amine:'#5B8DEF', lylia:'#C3CCDA'};
const PF_MEMB = {Sabrina:'sabrina', Rahim:'rahim'};
const tcol = id => TEAM_PAL[id] || '#7281A4';
function lierEcran(m){
  m.querySelectorAll('[data-pf]').forEach(e => e.addEventListener('click', () => { setPF(e.dataset.pf); render(); }));
  const fpf = m.querySelector('#fpf'); if (fpf) fpf.addEventListener('change', () => { setPF(fpf.value); render(); });
  const bh = m.querySelector('#b-hist'); if (bh) bh.onclick = () => { SHOW_HIST = !SHOW_HIST; try { localStorage.setItem('ev-hist', SHOW_HIST ? '1' : '0'); } catch(e){} render(); };
  m.querySelectorAll('[data-open]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); openS(e.dataset.open); }));
  const pn = m.querySelector('#pl-prev'), px = m.querySelector('#pl-next'), pt = m.querySelector('#pl-today');
  if (pn) pn.onclick = () => { PLM = new Date(PLM.getFullYear(), PLM.getMonth() - 1, 1); render(); };
  if (px) px.onclick = () => { PLM = new Date(PLM.getFullYear(), PLM.getMonth() + 1, 1); render(); };
  if (pt) pt.onclick = () => { const t = today(); PLM = new Date(t.getFullYear(), t.getMonth(), 1); render(); };
  const q = m.querySelector('#q'); if (q) q.addEventListener('input', () => { filt.q = q.value; const pos = q.selectionStart; render(); const n = racine.getElementById('q'); n.focus(); n.setSelectionRange(pos,pos); });
  for (const [id,k] of [['fc','client'],['fs','statut'],['fp','prio']]){ const e = m.querySelector('#'+id); if (e) e.addEventListener('change', () => { filt[k] = e.value; render(); }); }
  const bn = m.querySelector('#b-new'); if (bn) bn.onclick = () => openS('');
}
const premium = (() => {
  const PFC = {Sabrina:'#38B6FF', Rahim:'#072F61'};
  const known = () => (typeof PF_OF !== 'undefined' ? Object.keys(PF_OF) : []).concat((typeof REF !== 'undefined' && REF.clients) ? REF.clients.map(c => c[0]) : []);
  const mini = c => typeof logo === 'function' ? logo(c).replace('class="lg', 'class="prem-lg') : '';
  const pfcOf = c => PFC[(typeof PF_OF !== 'undefined' && PF_OF[c]) || ''] || '';
  function findClient(txt){ const t = String(txt||'').trim(); if (!t) return ''; let best = ''; for (const k of known()){ if ((t === k || t.startsWith(k + ' ')) && k.length > best.length) best = k; } return best || t; }
  function calmPill(p){ p.classList.add('prem-done'); if (/conflit/i.test(p.closest('.box')?.querySelector('h3')?.textContent || '')) return; // conflits : rouge conservé (patch41)
    const txt = p.textContent || '', j = (p.querySelector('.pj')?.textContent || '').trim();
    const hot = /retard/i.test(txt) || /^J-?[01]$/.test(j) || /^J\+/.test(j) || /auj/i.test(j);
    if (p.classList.contains('p-r') || p.classList.contains('p-o')) p.classList.add(hot ? 'prem-hot' : 'prem-calm'); }
  return () => { const main = zoneMain;
    main.querySelectorAll('tr[data-open]:not([data-prem])').forEach(tr => { tr.dataset.prem = 1;
      const b = tr.querySelector('td:not(.d) > b'); if (b && !tr.querySelector('.lg,.prem-lg')) b.insertAdjacentHTML('beforebegin', mini(findClient(b.textContent))); });
    main.querySelectorAll('tr.spr:not([data-prem2])').forEach(tr => { tr.dataset.prem2 = 1; const col = pfcOf(findClient(tr.querySelector('.who')?.textContent || '')); if (col) tr.style.setProperty('--pfc', col); });
    main.querySelectorAll('tr.spr .pill:not(.prem-done)').forEach(p => { p.classList.add('prem-done'); const n = (p.closest('tr').querySelector('.note')?.textContent || '').toLowerCase();
      p.classList.add(/en cours|demain|aujourd|retard|termin/.test(n) ? 'prem-hot' : 'prem-calm'); });
    main.querySelectorAll('.pill:not(.prem-done)').forEach(calmPill);
    main.querySelectorAll('.ev[data-open]:not([data-prem])').forEach(ev => { ev.dataset.prem = 1; const c = findClient((ev.getAttribute('title') || ev.textContent).split(' · ')[0]);
      ev.innerHTML = mini(c) + `<span class="prem-t">${ev.innerHTML}</span>`; });
    };
})();
const pastilles = (() => {
  const owner = c => { try { return PF_MEMB[pfOwner(c)] || ''; } catch(e){ return ''; } };
  function deco(root){
    root.querySelectorAll('.who > b:not([data-pfd]), .cl .who h3:not([data-pfd])').forEach(b => {
      b.setAttribute('data-pfd', '1');
      const k = owner(b.textContent.trim()); if (!k) return;
      const host = b.closest('tr, .card, .cl'); if (host && !host.hasAttribute('data-pfc')){ host.setAttribute('data-pfc', k); host.style.setProperty('--pfc', tcol(k)); }
      b.insertAdjacentHTML('afterend', `<span class="pfdot" data-st="background:${tcol(k)}" title="Portefeuille de ${k === 'rahim' ? 'Rahim' : 'Sabrina'}"></span>`);
    });
  }
  return m => { deco(m); poser(m); };
})();
  // ==== FIN DU CODE REPRIS ====
  // ---------- Données du site → même forme que dans l'application ----------
  const iso_ = x => { const d = new Date(x); return isNaN(d) ? '' : d.toISOString(); };
  const ETAPES_ = ['bc', 'form', 'liste', 'docs', 'pres', 'rapport', 'attest', 'factenv'], DATES_ = ['j7env', 'j2env', 'fprecu', 'fpenv', 'qrenv', 'rprecu', 'rpenv', 'suprecu', 'spenv'];
  loaded = true; let presLues = null, presEn = false;
  function lire() {
    for (const k in PF_OF) delete PF_OF[k]; ENVX = {}; const cree = {}; for (const x of E.nouv || []) if (!cree[x.sess] || x.cree < cree[x.sess]) cree[x.sess] = x.cree;
    REF.formateurs = (E.rep || []).filter(x => x.cat === 'intervenant').map(x => { const d = x.data; return [d.domaine || '', d.nom || '', d.tel || '', d.email || '', d.ville || '', d.spec || '']; });
    const col = (cat, K) => (E.rep || []).filter(x => x.cat === cat).map(x => K.map(k => x.data[k] || '')); REF.contacts = col('contact', ['entreprise', 'nom', 'fonction', 'tel', 'email', 'ville']); REF.prestataires = col('prestataire', ['entreprise', 'nom', 'tel', 'email', 'ville', 'note']);
    S = (E.brut || []).filter(s => deux() || s.esp === SC()).map(s => { const o = { ...s.data, id: s.id, debut: s.debut || '', fin: s.fin || '', statut: s.data.statut || '', client: s.data.client || '', titre: s.data.titre || '' };
      for (const k of ETAPES_) o[k] = valEtape(s, k).v; for (const k of DATES_) { const v = valMarq(s, k).v; if (v) o[k] = v; else delete o[k]; }
      if (cree[s.id]) o.hist = [{ le: iso_(cree[s.id]), quoi: 'Création de la session' }];
      if (s.pf && o.client) PF_OF[o.client] = s.pf;
      const x = s.data.envx; if (x) { ENVX[s.id] = {}; for (const [k, v] of Object.entries(x)) if (v && v.le) ENVX[s.id][k] = { ...v, ...(k === 'fp' && x.j7 && x.j7.le === v.le ? { via: 'j7' } : {}) }; }
      return o; });
    { const deja = new Set(S.map(s => s.id)); for (const x of E.histo || []) if (!deja.has(x.id)) { S.push({ ...x }); if (x.pf) PF_OF[x.client] = PF_OF[x.client] || x.pf; } } // sessions d'avant le 1er novembre, en consultation
    const J = JM.donnees(); EVAL = J.EVAL; RI = J.RI;
    RO = {}; for (const o of E.ouv || []) { const p = o.page === 'rapport' ? 'rapport' : o.page === 'evaluation' ? 'evaluation' : ''; if (!p || !o.session) continue; const x = RO[o.session] = RO[o.session] || { rapport: {}, evaluation: {} }, g = x[p], t = iso_(o.created_at); g.n = (g.n || 0) + 1; if (!g.first || t < g.first) g.first = t; if (!g.last || t > g.last) g.last = t; }
    ATD = {}; for (const a of E.attest || []) { const x = { ...a.data, et: { ...(a.data.et || {}) } }, p = x.pdf || {}; if (!x.titre && p.titre) x.titre = p.titre; if (!x.client && p.client) x.client = p.client; ATD[a.id] = atDocNorm(x); }
    ATC = { dernier: Math.max(+(E.sync && E.sync.details && E.sync.details.compteur) || 0, E.rgDer || 0) };
    const lots = Object.keys(ATD).filter(k => !ATD[k].sid && !S.some(s => s.id === k)).map(id => ({ id, lot: true }));
    for (const s of [...S, ...lots]) if (!s.histo) for (const a of attEnAttente(s.id)) { const id = s.lot ? s.id : atDocFor(s.id), d = ATD[id] = ATD[id] || atDocNorm({ sid: s.id }); if (a.op === 'champ') d[a.f] = a.v || ''; if (a.op === 'et') { d.et[a.k] = { v: !!a.v, d: a.v ? atToday() : '' }; d.ap = d.ap.map(y => y.ann ? y : { ...y, et: { ...y.et, [a.k]: a.v ? y.et[a.k] || atToday() : '' } }); if (a.k === 'envcli') s.attest = a.v ? 'Oui' : 'Non'; } } // saisies pas encore reprises par l'application
    L = (E.logi || []).filter(x => x.data.rub !== 'fact').map(x => ({ ...x.data, id: x.id, ...(x.sess && !x.data.sess ? { sess: x.sess } : {}) }));
    const moi = E.profil.cle; if (!isDirU() && !TN_FC.includes(moi)) TN_FC.push(moi);
    TK = (E.taches || []).map(t => { const x = { ...t.data, id: t.id, pour: t.pour, tags: t.data.tags || [] }, lx = window.LX && !x.conf && x.st !== 'confirme' && LX.etatTache(t.id, x.ev); if (lx && lx.k === 'fait' && !x.fait) { x.fait = lx.le; x.st = 'fait'; } else if (lx && lx.k === 'cours' && !x.st) x.st = 'cours'; if (x.st === 'confirme' && !x.conf) x.conf = ((x.ev || []).filter(e => e.t === 'confirme').pop() || {}).le || x.fait || x.cree;
      for (const r of (E.retours || []).filter(r => r.cible === t.id && !r.traite && /^tache_/.test(r.type)).sort((a, b) => a.id - b.id)) { const le = iso_(r.cree), k = r.type.slice(6); if (x.conf) break; if (k === 'recu') x.recu = x.recu || le; else if (k === 'fait') Object.assign(x, { st: 'fait', fait: le, cr: x.cr || r.texte }); else if (x.fait) continue; else if (k === 'cours') x.st = 'cours'; else if (k === 'bloq') Object.assign(x, { st: 'bloq', bloqMsg: r.texte }); }
      return x; });
    for (const k of new Set([moi, ...TK.flatMap(x => [x.pour, x.parM])])) if (k && k !== 'direction' && !memb(k) && nomComplet(k) !== k) EQ.membres.push({ id: k, nom: nomComplet(k), esp: 'fc', fonc: '', email: '' });
    AT_OK = !!E.attest;
    PRES = {}; for (const r of presLues || []) { const j = +r.jour; if (!r.session || !(j >= 1 && j <= 10)) continue; (PRES[r.session] = PRES[r.session] || { rep: {} }).rep['p' + r.id] = { j, nom: r.nom || '', prenom: r.prenom || '', t: r.created_at }; }
    ME_M = { id: E.profil.cle, nom: E.profil.nom }; ME_NAME = E.profil.nom;
  }
  // ce que l'écran d'origine lit en plus : signatures en ligne et adresses des intervenants
  let logiEn = null;
  async function completer() {
    const m = E.profil.modules || [], att = [], sansLogi = !E.logi && m.includes('logistique'), dessiner = () => { if (VUES[E.vue] && hote.isConnected) { lire(); render(); } };
    if (sansLogi) logiEn = logiEn || chargerLogi().catch(() => { setTimeout(() => { if (!E.logi && hote.isConnected) completer(); }, 5000); }).then(() => { logiEn = null; }); // v100 : jamais retenu par la pause d'une minute
    if (presEn) { if (sansLogi) { await logiEn; await libre(); dessiner(); } return; } presEn = true;
    if (m.includes('presences')) att.push(api('presences?select=id,created_at,session,jour,nom,prenom&order=id.desc&limit=5000').then(r => presLues = r));
    if (!E.rep && m.includes('repertoire')) att.push(api('p_repertoire?select=id,cat,data').then(r => E.rep = r));
    if (sansLogi) att.push(logiEn);
    if (!E.histo) att.push(complements('session').then(r => E.histo = r.map(x => ({ ...x, histo: true }))));
    if (!att.length) return; await Promise.all(att.map(p => p.catch(() => {}))); await libre(); dessiner();
    setTimeout(() => presEn = false, 6e4);
  }
  // ---------- Affichage ----------
  function render() {
    view = VUES[E.vue] || view; if (view === 'attn' && AT.vue === 'reg') { const M = P0.registreAtt(), z = zoneMain.querySelector('#rg-hote'); if (z && z.contains(M.el)) return M.attacher(z); } if (view === 'plan' && racine.activeElement && racine.activeElement.id === 'plr-d') { PLR.att = true; return; }
    if (view === 'logist' && !E.logi && (E.profil.modules || []).includes('logistique')) { zoneMain.textContent = 'Chargement de la logistique…'; return; }
    const m = zoneMain, ae = racine.activeElement, id = ae && ae.id, sel = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
    try {
      m.innerHTML = ({ sessions: vSessionsP, plan: vPlan, docs: vDocs, dossiers: vDossiers, envois: vEnvois, attn: vAttn, logist: vLog, taches: vTaches })[view]().replace(/ style="/g, ' data-st="'); poser(m);
      m.querySelectorAll('.ps-sel [data-client]').forEach(b => { const n = b.dataset.client; b.removeAttribute('data-client'); b.onclick = () => P0.fichePartenaire(n); }); // v71 : fiche du partenaire de l'équipe, sans montant
      bindPs(m); bindDocs(m); bindDp(m); if (view === 'attn') droitsAttn(m); bindAttn(m); if (view === 'logist') { droitsLog(m); bindL(m); } if (view === 'taches') { droitsTk(m); bindTn(m); bindTk2(m); bindTk3(m); } lierEcran(m); applySort(); ubPost(m); if (view === 'plan') plrMark(); premium(); pastilles(m);
      if (id) refocus(id, sel);
    } catch (e) { console.error(e); m.textContent = ''; m.append(h('h1', {}, 'Affichage impossible'), h('p', { class: 'sub' }, 'Vos données n\'ont pas été modifiées. Essayez une autre rubrique, ou rechargez la page.')); }
  }
  // étapes en consultation, et ce qui reste dans l'application de la direction (import du tableau PDF)
  function droitsAttn(m) { const imp = m.querySelector('#at-imp'); if (imp) imp.remove(); const R = new Map();
    m.querySelectorAll('[data-atid]').forEach(e => { const id = e.dataset.atid; if (!R.has(id)) { const r = rangAttest(id); R.set(id, !r ? 'Consultation' : attModifiable(r) ? '' : attRaison(r)); } const x = R.get(id); if (x || e.dataset.atak) { e.disabled = true; e.title = x || e.title + ' : par apprenant, dans l\'application de la direction'; } }); }
  // facturation : pas de mention du montant ; confirmer, reprendre et relancer se font dans l'application de la direction ; en plus : « Bien reçue », détail et note
  function droitsTk(m) { m.querySelectorAll('.tnr b').forEach(e => { if (/ · montant HT à compléter$/.test(e.textContent)) e.lastChild.textContent = e.lastChild.textContent.replace(/ · montant HT à compléter$/, ''); });
    m.querySelectorAll('[data-tkok],[data-q=reprise],[data-q=relance]').forEach(e => { const id = e.dataset.tkok || e.dataset.tka, a = e.parentElement; e.remove(); if (!a.querySelector('[data-plus]')) a.append(plusTk(id, 'Détail', () => tkDetail(id))); });
    m.querySelectorAll('[data-q=fait]').forEach(e => { const x = TK.find(y => y.id === e.dataset.tka); if (!x || x.pour !== E.profil.cle) { e.parentElement.querySelectorAll('[data-tka],[data-tkgo]').forEach(b => b.remove()); return; }
      if (!x.recu) e.parentElement.prepend(plusTk(x.id, '👍 Bien reçue', async () => { try { await tkRetour('tache_recu', x.id); toast('C\'est noté.'); } catch (er) { toast('Échec : ' + er.message); } })); e.parentElement.append(plusTk(x.id, 'Détail', () => tkDetail(x.id))); });
    if (TK_VUE.v === 'conf' || !m.querySelector('.tnsum')) { const p = m.querySelector('.sub'); p.textContent = p.textContent.replace(/ Une tâche achevée attend.*/, ''); } }
  const plusTk = (id, t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm alt'; b.dataset.plus = id; b.textContent = t; b.addEventListener('click', ev => { ev.stopPropagation(); f(); }); return b; };
  // ce qui reste à la direction : coûts, paiements, factures originales, réglages et reports de rappel
  function droitsLog(m) { if (m.querySelector('.lo')) return; m.querySelector('h1').textContent = 'Logistique'; m.querySelectorAll('[data-lt=dash],[data-lt=fact],[data-lga=snz],[data-lga=done],[data-lga=cfg],[data-lga=shipFact]').forEach(e => e.remove());
    m.querySelectorAll('table').forEach(T => { const H = [...T.querySelectorAll('thead th')], K = H.map((e, i) => /^(Coût|Paiement)$/.test(e.textContent.trim()) ? i : -1).filter(i => i >= 0).reverse(); if (K.length) T.querySelectorAll('tr').forEach(r => { if (r.children.length === H.length) K.forEach(i => r.children[i].remove()); else if (r.children.length === 1) r.children[0].colSpan = H.length - K.length; }); });
    m.querySelectorAll('p.note').forEach(e => { if (/^\d+ ligne\(s\) · /.test(e.textContent)) e.textContent = e.textContent.replace(/ · .*/, ''); });
    m.querySelector('.sub').textContent = m.querySelector('.sub').textContent.replace('factures originales et ', '').replace('expéditions, billets', 'expéditions et billets'); }
  zoneMain.addEventListener('click', e => { const t = e.target.closest('[data-lgtrip],[data-lgresto],[data-lgtripnew],[data-lgcopy]'); if (!t) return; const d = t.dataset; if (d.lgcopy) { e.stopPropagation(); navigator.clipboard.writeText(d.lgcopy).then(() => toast('Coordonnées copiées'), () => toast(d.lgcopy)); return; }
    if (d.lgtripnew) return lgTripOpen(lf.form, ''); const [sid, id] = (d.lgtrip || d.lgresto).split('|'); (d.lgtrip ? lgTripOpen : lgRestoOpen)(sid, id); });
  zoneMain.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-lgtrip],[data-lgresto]')) e.target.click(); });
  function refocus(id, sel) { const n = racine.getElementById(id); if (n && racine.activeElement !== n) try { n.focus({ preventScroll: true }); if (sel && n.setSelectionRange) n.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  // une étape de « ← Retour » quand on choisit un partenaire
  racine.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-psc]'); if (t && filt.client !== t.dataset.psc) empiler(); }, true);
  const etatEc = () => ({ filt: { ...filt }, tab: DS.tab, dq: DS.q, act: DS.act, plm: +PLM, plr: { ...PLR, att: false }, dpf: DPV.f, es: ES_F, at: { vue: AT.vue, q: AT.q, cli: AT.cli, form: AT.form, du: AT.du, au: AT.au, st: AT.st, ref: AT.ref, kpi: AT.kpi, avenir: AT.avenir, lim: AT.lim }, lg: { t: lTab, f: { ...lf }, a: lgAct, g: lgGrpF, m: lgMore }, tn: { ...TN, v: TK_VUE.v, p: TK_VUE.p } });
  const remettre = x => { if (!x) { filt = { q: '', client: '', statut: '', prio: '' }; PS_Q = ''; DS.q = ''; return; } filt = { ...x.filt }; DS.tab = x.tab; DS.q = x.dq; DS.act = x.act; PLM = new Date(x.plm); Object.assign(PLR, x.plr); DPV.f = x.dpf; ES_F = x.es; Object.assign(AT, x.at); lTab = x.lg.t; lf = { ...x.lg.f }; lgAct = x.lg.a; lgGrpF = x.lg.g; lgMore = x.lg.m; TN.m = x.tn.m; TN.tag = x.tn.tag; TK_VUE.v = x.tn.v; TK_VUE.p = x.tn.p; };
  function vue(c, v) {
    const nom = { sessions: 'Sessions', planning: 'Planning', documents: 'Suivi des documents', dossiers: 'Dossiers post-formation', envois: 'Envois de la semaine', attestations: 'Attestations', logistique: 'Logistique', traiteur: 'Traiteur', hebergement: 'Hébergement', taches: 'Mes tâches' }[v]; LO.bons = v === 'traiteur'; LO.ht = v === 'hebergement'; if (v === 'taches' && E.tq.cote) { TK_VUE.v = E.tq.cote === 'conf' ? 'conf' : 'mes'; E.tq.cote = ''; }
    if (v === 'sessions' && E.filtres.q) { filt.q = E.filtres.q; E.filtres.q = ''; } if (v === 'documents' && E.docs.tab && E.docs.tab !== 'sem') { DS.tab = { proch: 'sem2', fin: 'apres', j30: 'plus' }[E.docs.tab] || 'sem'; E.docs.tab = 'sem'; }
    hote.dataset.theme = document.documentElement.classList.contains('sombre') ? 'dark' : 'light'; styles();
    ajout(c, h('div', { class: 'fil' }, boutonRetour(), h('span', {}, 'Formation continue › ', h('b', {}, nom))), v === 'sessions' && E.total ? creationsEnAttente() : null, hote);
    if (v === 'sessions') E.majListe = q => { filt.q = q; render(); };
    lire(); render(); completer();
  }
  new MutationObserver(() => { hote.dataset.theme = document.documentElement.classList.contains('sombre') ? 'dark' : 'light'; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const saisie = () => { const a = hote.isConnected && racine.activeElement; return a && a.id ? { id: a.id, sel: typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null } : null; };
  // la cloche d'Ouarda : les mêmes points en instance que dans sa checklist
  const instances = () => { lire(); return loInstances(); }, repondre = (c, v) => { loNoter(c); LO.loc[c] = loVal(v); return LO.file = LO.file.then(() => loGarder(c)); };
  // l'e-mail du matin (fc_matin/logistique72.mjs) : formations qui commencent dans les j jours et ce qui n'est pas coché
  // Compteurs du point du matin d'Ouarda : les mêmes sessions, les mêmes délais et les mêmes couleurs que son écran, de la semaine dernière à la semaine d'après
  const bilan = (t, tr) => { if (t) LE.t = t; if (tr) TR.t = tr; lire(); const R = loRangs(), a = loDim(-1), z = loDim(3); return [...R.av, ...R.ap, ...R.fini].filter(r => r.s.debut < z && (r.s.fin || r.s.debut) >= a).sort((x, y) => x.s.debut.localeCompare(y.s.debut) || x.s.id.localeCompare(y.s.id)).map(r => ({ sess: r.s.id, client: r.s.client, titre: loTitre(r.s), debut: r.s.debut, per: loPer(r.s), fini: r.fini, etat: loCoul(r), reste: (r.fini ? LO_T : LO_AV).filter(k => !loOk(r.c[k].e)).map(k => (r.c[k].t === 'À vérifier' ? 'Vérifier les attestations' : k === 'four' && !r.c[k].m && !r.fini ? 'Fournitures : à cocher' : LO_A[k][2]) + (r.c[k].e === 'cours' ? ' (en cours)' : '')) })); };
  const bientot = (j, t, tr) => { if (t) LE.t = t; if (tr) TR.t = tr; lire(); const T = lgT(); return loRangs().av.filter(r => r.s.debut >= T && r.s.debut <= lgAddD(T, j)).map(r => ({ sess: r.s.id, client: r.s.client, titre: loTitre(r.s), debut: r.s.debut, per: loPer(r.s), reste: LO_AV.filter(k => !loOk(r.c[k].e)).map(k => (k === 'four' && !r.c[k].m ? 'Fournitures : à cocher' : LO_A[k][2]) + (r.c[k].e === 'cours' ? ' (en cours)' : '')), tard: r.tard, cours: LO_AV.some(k => r.c[k].e === 'cours') })).filter(x => x.reste.length); };
  // depuis la cloche ou l'accueil : la case Traiteur de la session, ouverte
  const ouvrirCase = c => { lire(); const s = loS(c.split('|')[0]); if (s){ lTab = 'simple'; loAller(loW(s.debut)); LO.m = c; } }, ouvrirBon = (j, p) => { lire(); lTab = 'simple'; trAller(j, p); };
  return { bientot, bilan, ouvrirCase, ouvrirBon, instances, repondre, icone: k => LO_A[k][0], vue, etat: etatEc, remettre, saisie, refocus, racine };
};
