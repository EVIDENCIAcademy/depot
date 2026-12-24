// EVIDENCIA · v57 : écrans repris TELS QUELS de l'application de la direction. Fichier produit par construire_v57.mjs : ne pas le modifier ici.
// Chaque écran s'affiche dans une zone isolée (shadow DOM) avec les styles de l'application : rien ne déborde sur le reste du site, et inversement.
window.EVIDENCIA_ECRANS = P0 => {
  const { E, h, ajout, vider, api, toast, aller, empiler, boutonRetour, fermerPanneau, ouvrirPanneau, ficheSession, nouvelleSession, creationsEnAttente, valEtape, envoyerRetour, sessionDe, deux, SC, lateral, JM, renvoyer, peutRenvoyer, boutonMarquer, fichePresence, pdfPresence, pdfEval, LOGO_EXT, logoCle, exclue, valMarq, complements, ficheAttest, envoyerAttest, attEnAttente, attModifiable, rangAttest, cibleAt, attRaison, telecharger, imprimer } = P0;
  const hote = document.createElement('div'); hote.className = 'jm2'; const racine = hote.attachShadow({ mode: 'open' });
  const corps = document.createElement('div'); corps.className = 'corps prem'; const zoneMain = document.createElement('main'); zoneMain.id = 'main'; corps.append(zoneMain);
  const feuille = document.createElement('link'); feuille.rel = 'stylesheet'; feuille.href = 'ecrans.css?v=' + P0.version;
  // la feuille est lue une fois : les écrans suivants s'affichent sans clignoter
  let lue = null; const styles = () => lue = lue || fetch(feuille.href).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { const s = new CSSStyleSheet(); s.replaceSync(t); racine.adoptedStyleSheets = [s]; if (feuille.isConnected) feuille.remove(); }).catch(() => { if (!feuille.isConnected) racine.prepend(feuille); });
  racine.append(corps);
  const REF = { logos: Object.fromEntries(Object.entries(LOGO_EXT).map(([k, x]) => [k, 'logos/' + k + '.' + x])), formateurs: [], clients: [] };
  const logoKey = c => { const k = logoCle(c); return k && LOGO_EXT[k] ? k : null; };
  const ROLE = { own: false, adm: false }, isDirU = () => ['direction', 'fethi'].includes(E.profil.cle);
  const evCanVal = () => false; // « Conflit réglé » s'enregistre dans l'application de la direction
  const par = id => S.find(s => s.id === id), closeD = () => fermerPanneau();
  const openS = id => { if (id && sessionDe(id)) ficheSession(id); else if (!id) nouvelleSession(); else toast('Cette session n\'est pas dans votre espace.'); };
  const qrOpen = id => { const s = sessionDe(id); if (s && peutRenvoyer(s, 'ev')) renvoyer(s, 'ev'); else openS(id); };
  const riOpen = id => { const s = sessionDe(id); if (riLast(id)) JM.ri2Go(id, 'int'); else if (s && peutRenvoyer(s, 'rp')) renvoyer(s, 'rp'); else openS(id); };
  const evPdf = id => pdfEval(id), dpVoirScan = s => s && openS(s.id);
  // « Marquer reçue » : la feuille signée, avec confirmation, et ce qui l'accompagne
  function fpOpen(id) { const s = sessionDe(id); if (!s) return; const c = vider(document.getElementById('p-corps')), b = (t, f) => h('button', { type: 'button', class: 'btn btn-petit', onclick: f }, t);
    ajout(c, h('h2', {}, 'Feuille de présence signée'), h('p', { class: 'chapo' }, [s.data.client, s.data.titre, s.data.formateur].filter(Boolean).join(' · ')), h('div', { class: 'puces' }, boutonMarquer(s, 'fp'), b('Présence en ligne', () => fichePresence(s)), b('PDF', () => pdfPresence(s)), peutRenvoyer(s, 'fp') ? b('↻ Renvoyer la feuille à l\'intervenant', () => renvoyer(s, 'fp')) : null, b('Ouvrir la fiche session', () => ficheSession(s.id))));
    ouvrirPanneau(); }
  // seule écriture de ces écrans : « Rapport final transmis au client », par le même chemin que le reste du site
  async function save(coll, id, d) { if (coll !== 'sessions') throw new Error('non prévu'); try { await envoyerRetour('etape', id, JSON.stringify({ k: 'rapport', v: d.rapport === 'Oui' ? 'Oui' : '' })); } catch (e) { aller(E.vue, !E.pile.length); throw e; } setTimeout(() => { if (VUES[E.vue]) aller(E.vue, !E.pile.length); }, 0); }
  const poser = z => { z.querySelectorAll('[data-st]').forEach(e => { e.style.cssText = e.dataset.st; e.removeAttribute('data-st'); }); };
  const VUES = { sessions: 'sessions', planning: 'plan', documents: 'docs', dossiers: 'dossiers', envois: 'envois', attestations: 'attn' };
  // Attestations : chaque saisie passe par le circuit habituel du site (contrôlée et numérotée par l'application)
  const cibleDe = id => { const r = rangAttest(id); return r && attModifiable(r) ? cibleAt(r) : ''; };
  async function atSetStep(id, k, on, aks) { if (aks) return false; const c = cibleDe(id); if (!c) { toast('Cette ligne est en consultation.'); return false; } const ok = await envoyerAttest(c, { op: 'et', k, v: !!on }, 'Enregistré'); lire(); return ok; }
  async function atSetField(id, f, v) { const c = cibleDe(id), old = (ATD[id] && ATD[id][f]) || ''; if (!c || old === v) return; await envoyerAttest(c, { op: 'champ', f, v, a: old }, 'Enregistré'); lire(); }
  async function atSetNom(id, n, nom, pre) { const c = cibleDe(id); if (!c) return 'consultation seulement'; const ok = await envoyerAttest(c, { op: 'nom', n: +n, nom: nom.trim(), pre: pre.trim() }, 'C\'est noté. Le numéro ne change pas.'); lire(); return ok ? '' : 'enregistrement impossible, réessayez'; }
  const atOpen = id => { if (rangAttest(id)) ficheAttest(id); else openS(id); }, atApOpen = atOpen, atFiche = atOpen, atPreview = atOpen, atGenOpen = atOpen, atGenPdf = async id => atOpen(id), atImportPick = () => {}, atJournal = () => {};
  const atTete = ['Intitulé de la formation', 'Client', 'Date de début', 'Date de fin', 'N° de référence', "Nombre d'attestations"], atLigne = r => [r.titre, r.client, r.debut, r.fin, r.refs, r.nb || '', ...AT_ET.map(([k]) => r.et[k] === 'oui' ? 'Oui' : r.et[k] === 'part' ? 'Partiel (' + r.etd[k] + '/' + r.ap.length + ')' : 'Non'), r.d.fedex || '', r.d.obs || '', AT_ST[r.st][0], r.an.join(' ; ')];
  const atExportXlsx = () => telecharger('Suivi_attestations_EVIDENCIA_' + atToday(), [[...atTete, ...AT_ET.map(x => x[1]), 'N° de suivi FedEx', 'Observations', 'Statut', 'Anomalie'], ...atExportRows().map(atLigne)]);
  const atExportPdf = () => { const L = atExportRows(); imprimer('Suivi des attestations de formation', null, '', h('p', { class: 'imp-sous' }, L.length + ' formation(s)'), h('table', { class: 'tab-pres' }, h('thead', {}, h('tr', {}, [...atTete.slice(0, 3), 'N° de référence', 'Nb', ...AT_ET.map(x => x[2]), 'FedEx'].map(x => h('th', {}, x)))), h('tbody', {}, L.map(r => h('tr', {}, [r.titre, r.client, r.debut ? fd(r.debut) : '—', r.refs || '—', String(r.nb || '—'), ...AT_ET.map(([k]) => r.et[k] === 'oui' ? '✔' : r.et[k] === 'part' ? r.etd[k] + '/' + r.ap.length : ''), r.d.fedex || ''].map(x => h('td', {}, x))))))); };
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
    if (!m) return ['Attestations chez Ouarda','s',6,0];
  }
  if (T) return ['En retard','r',0,T];
  if (J) return ['À faire aujourd\'hui','o',1,J];
  if (!m || (st === 'avant' && isDone(s, 'docs'))) return [st === 'avant' && isDone(s, 'docs') ? 'Documents envoyés' : 'OK','g',5,0];
  return ['Dans les délais','s',4,0];
}
const jLabel = s => { const d = days(s.debut); return d === null || d < 0 ? '' : d === 0 ? "aujourd'hui" : 'J-' + d; };
const PSHORT = { 'Validé':'OK', 'Clôturé':'OK', 'À vérifier':'Ancien dossier'};
const pill = s => { const [t,c,,m] = prio(s), j = stage(s) === 'avant' ? jLabel(s) : ''; return `<button type="button" class="pill p-${c} pbtn" data-sv="${prio(s)[2]*100 - m}" data-prio="${esc(s.id)}" title="Voir le détail des actions${j ? ' · début ' + j : ''}">${c === 'g' ? '✔' : '●'} ${esc(PSHORT[t] || t)}${m ? ` · ${m}` : ''}${j ? ` <span class="pj">${j}</span>` : ''}</button>`; };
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
  const ini=String(c||'?').replace(/\(.*\)/,'').split(/[\s–-]+/).filter(w=>w&&!/^(de|du|des|la|le|el|club|hôtel|hotel)$/i.test(w)).map(w=>w[0]).join('').slice(0,3).toUpperCase();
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
let L = [], lTab = 'ma', lf = {q:'', st:'', client:'', form:'', nat:''}, ASSETS = null;
const spanDays = (a,b) => { const x = pd(a), y = pd(b||a); return x && y && y >= x ? Math.round((y-x)/864e5)+1 : null; };
const isNewS = s => { const h = (s.hist || []).find(x => x && /Création de la session/.test(x.quoi || '')); return !!(h && h.le && Date.now() - Date.parse(h.le) < 7 * 864e5); };
const fdr = (s, f) => fd(s) + (f && f !== s ? ' → ' + fd(f) : '');
const fTok = t => gNorm(t).split(' ').filter(w => w.length > 2);
function sameTrainer(a, b){ const A = fTok(a), B = fTok(b); if (!A.length || !B.length) return false; const [x, y] = A.length <= B.length ? [A, B] : [B, A]; return x.length >= 2 ? x.every(w => y.includes(w)) : A.join(' ') === B.join(' '); }
let CF_K = '', CF = [], CF_IDS = new Set();
const cfSig = (a, b) => [a, b].sort((x, y) => x.id < y.id ? -1 : 1).map(s => [s.id, fTok(s.formateur).join(' '), s.debut, s.fin || s.debut].join('~')).join('|');
const cfOk = (a, b) => { const g = cfSig(a, b); return [[a, b], [b, a]].map(([x, y]) => x.cfok && x.cfok[y.id]).find(o => o && o.sig === g) || null; };
function confl(){
  const key = S.length + '|' + S.reduce((a, s) => a + (s.formateur || '') + (s.debut || '') + (s.fin || '') + (s.statut || '').length + (s.cfok ? JSON.stringify(s.cfok) : ''), '');
  if (key === CF_K) return CF;
  const L = S.filter(s => s.formateur && s.debut && !['Annulée','Reportée'].includes(s.statut) && days(s.fin || s.debut) >= 0 && !/définir|confirmer|\?/i.test(s.formateur));
  const out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ const a = L[i], b = L[j];
    if (a.debut <= (b.fin || b.debut) && b.debut <= (a.fin || a.debut) && sameTrainer(a.formateur, b.formateur) && !cfOk(a, b)) out.push([a, b]); }
  CF_K = key; CF = out.sort((x, y) => x[0].debut.localeCompare(y[0].debut)); CF_IDS = new Set(out.flat().map(s => s.id)); return CF;
}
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
    const lanes = [], hid = [0, 0, 0, 0, 0, 0, 0], MAXL = 4;
    for (const g of segs){ let L = lanes.findIndex(u => !u.some(c => c >= g.c0 && c <= g.c1)); if (L < 0){ L = lanes.length; lanes.push([]); }
      if (L >= MAXL){ g.L = -1; for (let c = g.c0; c <= g.c1; c++) hid[c]++; continue; } g.L = L; for (let c = g.c0; c <= g.c1; c++) lanes[L].push(c); }
    const NL = Math.min(lanes.length, MAXL);
    cells += `<div class="cal plw" style="grid-template-rows:22px repeat(${NL}, auto) auto minmax(0, 1fr)">${DD.map((d, j) => `<div class="day ${d.getDay() === 5 || d.getDay() === 6 ? 'we' : ''} ${d.getMonth() !== mo ? 'out' : ''} ${K[j] === td ? 'td' : ''}" data-j="${K[j]}" style="grid-column:${j + 1};grid-row:1 / -1"><span class="dn">${d.getDate()}</span></div>`).join('')}`
      + segs.filter(g => g.L >= 0).map(({s, c0, c1, l, r, n, f, L}) => `<button type="button" class="ev plb ${pfCls(s.client)} ${ids.has(s.id) ? 'cf' : ''} ${l ? 'pl-l' : ''} ${r ? 'pl-r' : ''}" style="grid-column:${c0 + 1} / ${c1 + 2};grid-row:${L + 2}" data-open="${esc(s.id)}" title="${esc(s.client + ' · ' + s.titre + (s.formateur ? ' · ' + s.formateur : '') + ' · ' + (n > 1 ? fdr(s.debut, f) + ' (' + n + ' jours)' : fd(s.debut)) + (ids.has(s.id) ? ' · ⚠ conflit de formateur' : ''))}">${l ? '<span class="pl-ar">◂</span> ' : ''}${esc(s.client)}${n > 1 ? ` <span class="pl-nj">${n} jours</span>` : ''} · ${esc(s.titre)}${r ? ' <span class="pl-ar">▸</span>' : ''}</button>`).join('')
      + hid.map((x, j) => x ? `<span class="ev more" style="grid-column:${j + 1};grid-row:${NL + 2}">+ ${x} autre(s)</span>` : '').join('') + `</div>`; }
  const cf = confl().filter(([a, b]) => !PF || pfOf(a.client) === PF || pfOf(b.client) === PF);
  const nm = base.filter(s => s.debut.slice(0, 7) === iso(first).slice(0, 7)).length;
  return `<h1>Planning</h1><p class="sub">Vue mensuelle des sessions · une session de plusieurs jours forme une seule barre · vendredi et samedi grisés · touchez une session pour ouvrir sa fiche.</p>
  ${plrBar()}
  ${pfBar()}
  ${cf.length ? `<div class="box" style="margin-bottom:16px;border:2px solid #C0392B;background:light-dark(#fff5f3,#2a1414)"><h3 style="color:#C0392B">⚠ ${cf.length} conflit(s) d'intervenant non réglé(s)</h3><p class="note">Même formateur sur deux sessions aux dates qui se chevauchent (sessions à venir). Il peut s'agir d'un doublon de saisie : vérifiez, rien n'a été modifié.</p><div class="alist">${cf.map(([a, b]) => `<div class="arow" style="cursor:default"><span class="pill p-r">${esc(a.formateur)}</span><button type="button" class="btn alt sm" data-open="${esc(a.id)}">${esc(a.client)} · ${fd(a.debut)}</button><button type="button" class="btn alt sm" data-open="${esc(b.id)}">${esc(b.client)} · ${fd(b.debut)}</button>${evCanVal() ? `<button type="button" class="btn sm" data-cfreg="${esc(a.id)}" data-cfo="${esc(b.id)}">✓ Conflit réglé</button>` : ''}</div>`).join('')}</div></div>` : ''}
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
const TN_OFF = ['Annulée', 'Reportée', 'Clôturée'];
const tnOn = s => !TN_OFF.includes(etat(s));
const tnD = x => { const d = pd(x); return d ? d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}) : '—'; };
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
  const sat = Math.round(100 * all.filter(v => v >= 4).length / all.length);
  return {n, reps, e, moy, glob, sat, last: reps[0].t};
}
const SP_ITEMS = [['form', 'Intervenant'], ['liste', 'Liste'], ['prep', 'Préparation'], ['docs', 'Documents'], ['logist', 'Logistique'], ['bc', 'BC'], ['qrenv', 'QR évaluation']];
const spDone = (s, k) => k === 'qrenv' ? !!s.qrenv || isDone(s, 'docs') : (s[k] === 'N/A' || isDone(s, k) || (k === 'prep' && isDone(s, 'docs')));
const spJour = d => { const x = pd(d); return x ? x.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}) : '—'; };
function spBlock(){
  const t = ymd(today()), [a0, a1] = wkRange(0), [b0, b1] = wkRange(1);
  const L = SXQ().filter(s => s.debut && (s.fin || s.debut) >= t && s.debut <= b1 && tnOn(s));
  const row = s => { const miss = SP_ITEMS.filter(([k]) => !spDone(s, k)), d = days(s.debut), pct = Math.round(100 * (SP_ITEMS.length - miss.length) / SP_ITEMS.length);
    const niv = !miss.length ? 'v' : d < 2 ? 'r' : d === 2 ? 'o' : 'i', lib = !miss.length ? 'Prête' : d <= 0 ? 'En cours' : d === 1 ? 'Demain' : 'Dans ' + d + ' j';
    return `<tr class="spr ${niv}" data-open="${esc(s.id)}"><td class="d"><b>${esc(spJour(s.debut))}</b><div class="note">${esc(lib)}</div></td><td><span class="who">${logo(s.client, 's')}<b>${esc(s.client)}</b></span> ${esc(s.titre)}<div class="note">${esc(s.formateur || 'Intervenant à préciser')}${s.lieu ? ' · ' + esc(s.lieu) : ''}</div></td>
      <td class="hide-s">${spPills(miss, niv)}</td><td class="sppct"><span class="evbar"><i style="width:${pct}%;background:${niv === 'v' ? 'var(--grn)' : niv === 'r' ? 'var(--red)' : niv === 'o' ? 'var(--ora)' : 'var(--sky)'}"></i></span><small>${pct} %</small></td></tr>`; };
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
  const lg = k ? `<span class="ps-lg"><img src="${REF.logos[k]}" alt=""></span>` : `<span class="ps-lg mono">${esc(psNom(x.c).replace(/\(.*\)/, '').split(/[\s–-]+/).filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase())}</span>`;
  const info = x.next ? `Prochaine le ${fd(x.next)}` : x.last ? `Dernière le ${fd(x.last)}` : 'Sans date';
  return `<button type="button" class="ps-t${on ? ' on' : ''}${x.next ? ' av' : ''}" data-psc="${esc(x.c)}" data-k="${esc(psKeys(x.c))}" aria-pressed="${on}" title="Voir toutes les sessions de ${esc(psNom(x.c))}">${lg}<b>${esc(psNom(x.c))}</b><small>${x.n} session${x.n > 1 ? 's' : ''} · ${esc(info)}</small></button>`;
}
function psBlock(){
  const L = psList(), cur = filt.client;
  return `<section class="ps-box" aria-label="Rechercher par partenaire"><div class="ps-hd"><h2>🔎 Rechercher par partenaire</h2>
    <div class="ps-sr"><input id="ps-q" type="search" list="ps-dl" autocomplete="off" placeholder="Tapez le nom d'un partenaire (ex. Djezzy, AGB, Biolux…)" aria-label="Nom du partenaire"><datalist id="ps-dl">${L.map(x => `<option value="${esc(psNom(x.c))}">`).join('')}</datalist></div>
    <span class="ps-ctl"><button type="button" class="btn alt sm" id="ps-prev" aria-label="Défiler vers la gauche">‹</button><button type="button" class="btn alt sm" id="ps-play" aria-label="Mettre en pause le défilé">⏸</button><button type="button" class="btn alt sm" id="ps-next" aria-label="Défiler vers la droite">›</button></span></div>
    <div class="ps-trk" id="ps-trk" tabindex="0">${L.map(psTile).join('')}</div>
    <p class="note ps-n" id="ps-n">${L.length} partenaires · ceux qui ont une session à venir passent en premier · touchez un logo pour voir toutes ses sessions, y compris les précédentes.</p></section>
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
  const cE = st && st.n ? dpCell(ended ? 'ok' : 'wait', `${st.n} réponse${st.n > 1 ? 's' : ''}`, `${st.glob.toFixed(1).replace('.', ',')} / 5 · ${st.sat} % satisfaits`, `<button type="button" class="dpa" data-dpev="${esc(s.id)}">PDF</button>`)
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
function vAttn(){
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
      <td class="at-a"><button class="btn alt s" data-atv="${esc(r.id)}" title="Consulter et modifier la fiche">Fiche</button><button class="btn alt s" data-atap="${esc(r.id)}" title="Gérer les apprenants">Apprenants</button><button class="btn s" data-atgen="${esc(r.id)}" title="${AT_MODELE ? 'Générer les attestations' : 'Génération disponible dès que le modèle officiel sera intégré'}" ${r.ap.length && AT_MODELE ? '' : 'disabled'}>Générer</button></td></tr>`;
    if (open) body += `<tr class="at-sub"><td></td><td colspan="${8 + AT_ET.length}">${atSubHtml(r)}</td></tr>`;
  }
  return `<h1>Attestations</h1><p class="sub">Toutes les formations de l'application et l'historique des attestations, de la liste des apprenants jusqu'à la réception par le client.</p>
  <div class="at-cpt"><div><span>Dernier numéro utilisé</span><b>${last ? esc(atRefTxt(String(anC), last)) : '—'}</b>${cptTxt}</div><div><span>Prochain numéro disponible</span><b>${esc(atRefTxt(String(anC), last + 1))}</b></div>
    <p class="note">Compteur unique et permanent : jamais remis à zéro, jamais réutilisé, même après annulation. Format EVIDENCIA « année|numéro ».</p>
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
  on('[data-atk]', 'change', async e => { const c = e.currentTarget; c.disabled = true; await atSetStep(c.dataset.atid, c.dataset.atk, c.checked); render(); });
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
  const bk = v => async () => { const k = m.querySelector('#at-bk').value; if (!k){ toast('Choisissez une étape'); return; } const ids = [...AT.sel].filter(id => m.querySelector(`[data-atsel="${CSS.escape(id)}"]`) || ATD[id] || atSess(id));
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
const AT_MODELE = typeof AT_F !== 'undefined' && typeof AT_IMG !== 'undefined';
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
    const x = m.get(k) || {nom: r.nom, prenom: r.prenom, poste: '', exp: '', email: '', jours: new Set()};
    x.jours.add(+r.j); if (r.poste) x.poste = r.poste; if (r.exp !== '' && r.exp != null) x.exp = r.exp; if (r.email) x.email = r.email; m.set(k, x); }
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
    if (!lim || ymd(today()) <= lim) { v.st = 'part'; v.lib = 'À faire'; v.txt += lim ? ' · dans les délais, jusqu\'au ' + rgJour(lim) : ''; } else if (!v.afaire) { v.st = 'wait'; v.lib = 'Suivi par Ouarda'; } }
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
function vDocs(){
  const {sem, sem2, av, en, ap, w0, w1} = dsList();
  const T = {sem: ['Cette semaine', sem, w0], sem2: ['Semaine prochaine', sem2, w1], apres: ['Terminées · à récupérer', ap], plus: ['30 prochains jours', av], journal: ['Envois faits (14 jours)', null]};
  const cur = T[DS.tab] ? DS.tab : 'sem', J = cur === 'journal' ? dsJournal() : null, t = T[cur];
  const nTodo = L => L.filter(x => x.todo).length, k7 = [...sem, ...sem2].filter(x => x.R.j7.st === 'todo' || x.R.j2.st === 'todo').length, rec = ap.filter(x => ['fp', 'ev', 'rp', 'sp', 'at'].some(k => x.R[k].st === 'todo')).length;
  const kpi = [['Sessions cette semaine', sem.length, 'sem', ''], ['Semaine prochaine', sem2.length, 'sem2', ''], ['Envois aux intervenants en retard', k7, 'sem', 'warn'], ['Sessions finies : dossiers en retard', rec, 'apres', 'warn']];
  const qui = ME_M && ME_M.id === 'ouarda' ? 'Bonjour Ouarda. ' : '';
  return `<div class="ds-v"><div class="hd"><h1>Suivi des documents</h1><p class="note">${qui}Vos 15 jours en un coup d'œil : la semaine en cours et la suivante, ce qui est parti aux intervenants et ce qui reste à recevoir. Cliquez sur une ligne pour ouvrir la fiche et ses documents.</p></div>
  <div class="ds-k">${kpi.map(([l, n, tb, w]) => `<button type="button" class="ds-kc${n && w ? ' warn' : ''}${tb === cur ? ' on' : ''}" data-dstab="${tb}"><b>${n}</b><span>${esc(l)}</span></button>`).join('')}</div>
  <div class="ds-tabs">${Object.entries(T).map(([k, [l, L, w]]) => `<button type="button" class="${k === cur ? 'on' : ''}" data-dstab="${k}">${esc(l)}${L ? ` <i>${L.length}</i>` : ''}${L && nTodo(L) ? ` <em>${nTodo(L)} en retard</em>` : ''}</button>`).join('')}</div>
  ${t[2] ? `<div class="ds-wk"><b>${esc(t[0])}</b> · ${esc(dsSemTxt(t[2]))}</div>${dsEnvoisSem(t[2])}` : ''}
  ${J ? '' : `<div class="ds-f"><input type="search" id="ds-q" placeholder="Rechercher un partenaire, une formation, un intervenant…" value="${esc(DS.q)}"><label><input type="checkbox" id="ds-act" ${DS.act ? 'checked' : ''}> Seulement les sessions avec quelque chose à faire</label></div>`}
  ${J ? (J.length ? `<div class="ds-j">${J.map(y => `<div class="ds-jr" data-dss="${esc(y.s.id)}"><span class="ds-jd">${esc(new Date(y.le).toLocaleString('fr-FR', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}))}</span><b>${esc(y.lib)}</b><span>${esc(y.s.client)} · ${esc(y.s.titre)}</span><small>${y.to ? 'à ' + esc(y.to) : ''}${y.auto ? ' · automatique' : ''}</small></div>`).join('')}</div>` : '<p class="note ds-empty">Aucun envoi enregistré ces 14 derniers jours.</p>') : dsTable(t[1], !!t[2])}
  <p class="note ds-lg">✓ fait · … en cours · <span class="ds-red">!</span> délai dépassé · ○ prévu plus tard · — non concerné. Passez la souris sur un symbole pour le détail.</p></div>`;
}
function bindDocs(m){
  if (view !== 'docs') return;
  m.querySelectorAll('[data-dstab]').forEach(b => b.onclick = () => { DS.tab = b.dataset.dstab; render(); });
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
    ATC = { dernier: +(E.sync && E.sync.details && E.sync.details.compteur) || 0 };
    const lots = Object.keys(ATD).filter(k => !ATD[k].sid && !S.some(s => s.id === k)).map(id => ({ id, lot: true }));
    for (const s of [...S, ...lots]) if (!s.histo) for (const a of attEnAttente(s.id)) { const id = s.lot ? s.id : atDocFor(s.id), d = ATD[id] = ATD[id] || atDocNorm({ sid: s.id }); if (a.op === 'champ') d[a.f] = a.v || ''; if (a.op === 'et') { d.et[a.k] = { v: !!a.v, d: a.v ? atToday() : '' }; d.ap = d.ap.map(y => y.ann ? y : { ...y, et: { ...y.et, [a.k]: a.v ? y.et[a.k] || atToday() : '' } }); if (a.k === 'envcli') s.attest = a.v ? 'Oui' : 'Non'; } } // saisies pas encore reprises par l'application
    AT_OK = !!E.attest;
    PRES = {}; for (const r of presLues || []) { const j = +r.jour; if (!r.session || !(j >= 1 && j <= 10)) continue; (PRES[r.session] = PRES[r.session] || { rep: {} }).rep['p' + r.id] = { j, nom: r.nom || '', prenom: r.prenom || '', t: r.created_at }; }
    ME_M = { id: E.profil.cle, nom: E.profil.nom }; ME_NAME = E.profil.nom;
  }
  // ce que l'écran d'origine lit en plus : signatures en ligne et adresses des intervenants
  async function completer() {
    if (presEn) return; presEn = true; const m = E.profil.modules || [], att = [];
    if (m.includes('presences')) att.push(api('presences?select=id,created_at,session,jour,nom,prenom&order=id.desc&limit=5000').then(r => presLues = r));
    if (!E.rep && m.includes('repertoire')) att.push(api('p_repertoire?select=id,cat,data').then(r => E.rep = r));
    if (!E.histo) att.push(complements('session').then(r => E.histo = r.map(x => ({ ...x, histo: true }))));
    if (!att.length) return; await Promise.all(att.map(p => p.catch(() => {}))); if (VUES[E.vue] && hote.isConnected) { lire(); render(); }
    setTimeout(() => presEn = false, 6e4);
  }
  // ---------- Affichage ----------
  function render() {
    view = VUES[E.vue] || view; if (view === 'plan' && racine.activeElement && racine.activeElement.id === 'plr-d') { PLR.att = true; return; }
    const m = zoneMain, ae = racine.activeElement, id = ae && ae.id, sel = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
    try {
      m.innerHTML = ({ sessions: vSessionsP, plan: vPlan, docs: vDocs, dossiers: vDossiers, envois: vEnvois, attn: vAttn })[view]().replace(/ style="/g, ' data-st="'); poser(m);
      m.querySelectorAll('.ps-sel [data-client]').forEach(b => b.remove()); // fiche du partenaire : montants, réservée à la direction
      bindPs(m); bindDocs(m); bindDp(m); if (view === 'attn') droitsAttn(m); bindAttn(m); lierEcran(m); applySort(); ubPost(m); if (view === 'plan') plrMark(); premium(); pastilles(m);
      if (id) refocus(id, sel);
    } catch (e) { console.error(e); m.textContent = ''; m.append(h('h1', {}, 'Affichage impossible'), h('p', { class: 'sub' }, 'Vos données n\'ont pas été modifiées. Essayez une autre rubrique, ou rechargez la page.')); }
  }
  // étapes en consultation, et ce qui reste dans l'application de la direction (import du tableau PDF)
  function droitsAttn(m) { const imp = m.querySelector('#at-imp'); if (imp) imp.remove(); const R = new Map();
    m.querySelectorAll('[data-atid]').forEach(e => { const id = e.dataset.atid; if (!R.has(id)) { const r = rangAttest(id); R.set(id, !r ? 'Consultation' : attModifiable(r) ? '' : attRaison(r)); } const x = R.get(id); if (x || e.dataset.atak) { e.disabled = true; e.title = x || e.title + ' : par apprenant, dans l\'application de la direction'; } }); }
  function refocus(id, sel) { const n = racine.getElementById(id); if (n && racine.activeElement !== n) try { n.focus({ preventScroll: true }); if (sel && n.setSelectionRange) n.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  // une étape de « ← Retour » quand on choisit un partenaire
  racine.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-psc]'); if (t && filt.client !== t.dataset.psc) empiler(); }, true);
  const etatEc = () => ({ filt: { ...filt }, tab: DS.tab, dq: DS.q, act: DS.act, plm: +PLM, plr: { ...PLR, att: false }, dpf: DPV.f, es: ES_F, at: { q: AT.q, cli: AT.cli, form: AT.form, du: AT.du, au: AT.au, st: AT.st, ref: AT.ref, kpi: AT.kpi, avenir: AT.avenir, lim: AT.lim } });
  const remettre = x => { if (!x) { filt = { q: '', client: '', statut: '', prio: '' }; PS_Q = ''; DS.q = ''; return; } filt = { ...x.filt }; DS.tab = x.tab; DS.q = x.dq; DS.act = x.act; PLM = new Date(x.plm); Object.assign(PLR, x.plr); DPV.f = x.dpf; ES_F = x.es; Object.assign(AT, x.at); };
  function vue(c, v) {
    const nom = { sessions: 'Sessions', planning: 'Planning', documents: 'Suivi des documents', dossiers: 'Dossiers post-formation', envois: 'Envois de la semaine', attestations: 'Attestations' }[v];
    if (v === 'sessions' && E.filtres.q) { filt.q = E.filtres.q; E.filtres.q = ''; } if (v === 'documents' && E.docs.tab && E.docs.tab !== 'sem') { DS.tab = { proch: 'sem2', fin: 'apres', j30: 'plus' }[E.docs.tab] || 'sem'; E.docs.tab = 'sem'; }
    hote.dataset.theme = document.documentElement.classList.contains('sombre') ? 'dark' : 'light'; styles();
    ajout(c, h('div', { class: 'fil' }, boutonRetour(), h('span', {}, 'Formation continue › ', h('b', {}, nom))), v === 'sessions' && E.total ? creationsEnAttente() : null, hote);
    if (v === 'sessions') E.majListe = q => { filt.q = q; render(); };
    lire(); render(); completer();
  }
  new MutationObserver(() => { hote.dataset.theme = document.documentElement.classList.contains('sombre') ? 'dark' : 'light'; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const saisie = () => { const a = hote.isConnected && racine.activeElement; return a && a.id ? { id: a.id, sel: typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null } : null; };
  return { vue, etat: etatEc, remettre, saisie, refocus, racine };
};
