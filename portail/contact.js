// EVIDENCIA · contact direct entre Ouarda et les chargés de compte (28/12/2026), partagé par l'application de l'équipe et celle de la direction.
// Aucune donnée à part : un envoi est un message de la Messagerie (p_messages) ; une tâche est une tâche de l'écran Tâches, annoncée par un message.
// La première ligne du message porte le type et le client, lisible partout : « 📌 Tâche · AGB · pour le 05/01/2027 ».
window.LX = (() => {
  let A = null, P = null, fini = null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const auj = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fr = iso => iso ? iso.split('-').reverse().join('/') : '', iso = f => f ? f.split('/').reverse().join('-') : '';
  const heure = d => { const x = new Date(d), h = x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); return x.toDateString() === new Date().toDateString() ? h : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ', ' + h; };
  const MAX = 900, RX = /^📌 (Message|Tâche|Notification)(?: · (.+?))?(?: · pour le (\d\d\/\d\d\/\d{4}))?\n([\s\S]+)$/;
  // Réponses en un clic : clé, émoji, texte, couleur, retour correspondant dans l'écran Tâches
  const REP = [['note', '👍', 'C\'est noté', 'cours', 'tache_recu'], ['moi', '🙋', 'Je m\'en occupe', 'cours', 'tache_recu'], ['cours', '⏳', 'En cours', 'cours', 'tache_cours'], ['fait', '✅', 'C\'est fait', 'fait', 'tache_fait']];
  const repTexte = r => r[1] + ' ' + r[2], repDe = t => REP.find(r => repTexte(r) === String(t || '').split('\n')[0].trim()) || null;
  const IDEES = { message: ['Merci de me confirmer.', 'Merci de me rappeler.', 'Avez-vous du nouveau ?'], tache: ['Envoyer le bon de commande', 'Envoyer la liste des participants', 'Confirmer le lieu et les horaires', 'Confirmer l\'intervenant'] };

  function lire(m) { if (!m || m.supprime) return null; const r = RX.exec(m.texte || ''); return r ? { tache: r[1] === 'Tâche', info: r[1] === 'Notification', client: r[2] || '', ech: iso(r[3]), texte: r[4] } : null; }
  const ecrire = o => '📌 ' + (o.tache ? 'Tâche' : 'Message') + (o.client ? ' · ' + o.client : '') + (o.tache && o.ech ? ' · pour le ' + fr(o.ech) : '') + '\n' + o.texte;
  const parId = id => A.msgs().find(x => x.id === id);
  const origine = m => { const o = m && m.repond && parId(m.repond); return o && lire(o) ? o : null; };
  const pourMoi = m => (m.a === A.moi() || m.a === 'tous' || (m.a === 'groupe' && (!A.voit || A.voit(m)))) && m.de !== A.moi(), typ = x => x.tache ? 'Tâche' : x.info ? 'Notification' : 'Message';
  // État d'un envoi : dernière réponse en un clic du destinataire, sinon « Vu », sinon « Envoyé » ; rouge seulement si le délai est dépassé
  function etat(m) {
    const x = lire(m); if (!x) return null;
    if (['tous', 'groupe'].includes(m.a) && m.de === A.moi()) { const N = new Set(A.msgs().filter(r => r.repond === m.id && !r.supprime && repDe(r.texte)).map(r => r.de)).size, V = A.vu(m.id).filter(v => v.cle !== m.de).length; return { k: 'parti', cls: N ? 'cours' : '', t: N ? '👍 ' + N + ' réponse' + (N > 1 ? 's' : '') : V ? '👀 Vu par ' + V : '✓ Envoyé', le: m.cree }; }
    const lui = ['tous', 'groupe'].includes(m.a) ? A.moi() : m.a;
    const R = A.msgs().filter(r => r.repond === m.id && r.de === lui && !r.supprime && repDe(r.texte)).sort((a, b) => String(a.cree).localeCompare(String(b.cree))).pop(), q = R && repDe(R.texte);
    if (q && q[0] === 'fait') return { k: 'fait', cls: 'fait', t: repTexte(q), le: R.cree };
    const tard = x.tache && x.ech && x.ech < auj();
    if (q) return { k: q[0], cls: tard ? 'tard' : q[3], t: repTexte(q) + (tard ? ' · délai dépassé' : ''), le: R.cree };
    const v = A.vu(m.id).find(z => z.cle === m.a);
    return { k: v ? 'vu' : 'parti', cls: tard ? 'tard' : '', t: (v ? '👀 Vu' : '✓ Envoyé') + (tard ? ' · délai dépassé' : ''), le: v ? v.vu : m.cree };
  }
  // Pour l'écran Tâches : la réponse « C'est fait » la plus récente compte aussitôt, sans attendre l'intégration
  function etatTache(id, ev) { if (!A || !id) return null; const m = A.msgs().find(x => x.tache === id && lire(x)); const e = m && etat(m); return e && ['fait', 'cours', 'moi', 'note'].includes(e.k) && !(ev || []).some(x => Date.parse(x.le) > Date.parse(e.le) + 60000) ? e : null; }

  // Ligne d'une session dans la Logistique : dernier échange direct sur cette session
  const COURT = { note: 'Noté', moi: 'Prévu', cours: 'En cours', fait: 'Fait', vu: 'Vu', parti: 'Envoyé' };
  function ligne(sid) { if (!A || !sid) return ['', 'Écrire']; const m = A.msgs().filter(x => x.sess === sid && lire(x) && (x.de === A.moi() || x.a === A.moi())).sort((a, b) => b.id - a.id)[0], e = m && etat(m); return e ? [e.cls, m.a === A.moi() && !['fait', 'cours', 'moi', 'note'].includes(e.k) ? 'Reçu' : COURT[e.k]] : ['', 'Écrire']; }

  const photo = (cle, cls) => { const p = A.photo(cle); return `<span class="lx-ph ${cls || ''}" title="${esc(A.nom(cle))}">${p ? `<img src="${esc(p)}" alt="">` : esc(A.nom(cle).slice(0, 2).toUpperCase())}</span>`; };
  const logo = (c, cls) => { const s = c && A.logo(c); return !c ? '' : s ? `<span class="lx-lg ${cls || ''}"><img src="${esc(s)}" alt="${esc(c)}"></span>` : `<span class="lx-lg sans ${cls || ''}">${esc(c.slice(0, 12))}</span>`; };
  const duo = (m, c) => `<span class="lx-duo">${photo(m.de)}${logo(c, 'mini')}</span>`;
  const boutons = m => { const e = etat(m); return `<div class="lx-rep${lire(m).info ? ' un' : ''}" role="group" aria-label="Répondre en un clic">${(lire(m).info ? REP.slice(0, 1) : REP).map(r => `<button type="button" data-lxr="${m.id}|${r[0]}" data-dsrv="1" class="${r[3]}${e && e.k === r[0] ? ' on' : ''}" aria-pressed="${!!(e && e.k === r[0])}"><span aria-hidden="true">${r[1]}</span> ${esc(r[2])}</button>`).join('')}</div>`; };
  const puce = e => e ? `<span class="lx-et ${e.cls}">${esc(e.t)} · ${esc(heure(e.le))}</span>` : '';

  // Bulle de la Messagerie : le logo, le texte, puis les réponses en un clic (destinataire) ou l'état (expéditeur)
  function bulle(m) {
    const x = lire(m); if (!x) return '';
    return `<div class="lx-b"><div class="lx-bt">${logo(x.client)}<span><b>${x.tache ? '✅ ' : x.info ? '🔔 ' : '💬 '}${typ(x)}${x.client ? ' · ' + esc(x.client) : ''}</b>${x.ech ? `<small>Pour le ${esc(fr(x.ech))}</small>` : ''}</span></div><div class="lx-tx">${esc(x.texte)}</div>${pourMoi(m) ? boutons(m) : puce(etat(m))}</div>`;
  }
  // Cloche : titre, texte et image d'une notification liée à un envoi
  function notif(m) {
    if (!pourMoi(m) || m.supprime) return null; const x = lire(m);
    if (x) return { type: 'demande', titre: typ(x) + ' de ' + A.nom(m.de) + (x.client ? ' · ' + x.client : ''), sous: x.texte + (x.ech ? ' · pour le ' + fr(x.ech) : ''), pic: duo(m, x.client), rep: boutons(m) };
    const o = origine(m), y = o && lire(o); if (!y || o.de !== A.moi()) return null;
    return { type: 'reponse', titre: A.nom(m.de) + (repDe(m.texte) ? ' : ' : ' vous répond : ') + String(m.texte).slice(0, 120), sous: (y.client ? y.client + ' · ' : '') + y.texte, pic: duo(m, y.client), rep: '' };
  }

  // Carte qui arrive à l'écran, avec la photo, le logo et la cloche. Renvoie les messages montrés, pour ne pas les annoncer deux fois.
  function arrivee(L) {
    const vus = []; if (!A) return vus;
    for (const m of L.slice().sort((a, b) => a.id - b.id)) {
      const n = notif(m); if (!n) continue; vus.push(m); if (document.querySelector(`[data-lxc="${m.id}"]`)) continue;
      let z = document.getElementById('lx-pile'); if (!z) { z = document.createElement('div'); z.id = 'lx-pile'; z.className = 'lx'; z.setAttribute('role', 'region'); z.setAttribute('aria-label', 'Nouvelles demandes'); z.setAttribute('aria-live', 'polite'); document.body.append(z); }
      const c = document.createElement('div'), x = lire(m) || {}; c.className = 'lx-c ' + n.type; c.dataset.lxc = m.id; const s = (m.sess || (origine(m) || {}).sess) && A.session(m.sess || origine(m).sess);
      c.innerHTML = `<div class="lx-ct">${n.pic}<div class="lx-cx"><b>${esc(n.titre)}</b><p>${esc((x.texte || n.sous).slice(0, 260))}</p>${x.ech ? `<small>Pour le ${esc(fr(x.ech))}</small>` : ''}</div><span class="lx-cl" aria-hidden="true">🔔</span><button type="button" class="lx-x" data-lxf="${m.id}" aria-label="Fermer">×</button></div>${n.rep}<div class="lx-ca">${s ? `<button type="button" data-lxs="${esc(s.id)}">Ouvrir la session</button>` : ''}<button type="button" data-lxd="${m.id}" data-dsrv="1">${n.type === 'demande' ? '✏️ Répondre autrement' : 'Voir la discussion'}</button></div>`;
      z.append(c); [...z.children].slice(0, -3).forEach(e => e.remove()); if (n.type === 'reponse') setTimeout(() => c.remove(), 15000);
    }
    return vus;
  }
  const oter = id => document.querySelectorAll(`[data-lxc="${id}"]`).forEach(e => e.remove());

  const enCours = new Set();
  async function repondre(id, k, b) {
    const m = parId(id), r = REP.find(x => x[0] === k), e = m && etat(m); if (!m || !r || enCours.has(id)) return; if (e && e.k === k) return A.toast('Déjà répondu : ' + repTexte(r) + '.');
    enCours.add(id); const G = b && b.parentNode ? [...b.parentNode.children] : []; G.forEach(x => { x.disabled = true; });
    try {
      let ok = true; if (m.tache) try { await A.etatTache(m.tache, r[4]); } catch (x) { ok = false; }
      await A.envoyer({ a: m.de, sess: m.sess, tache: m.tache, texte: repTexte(r), repond: m.id }); try { await A.lu([m.id]); } catch (x) {}
      oter(id); G.forEach(y => { y.disabled = false; y.classList.toggle('on', y === b); }); A.toast(repTexte(r) + ' : ' + A.nom(m.de) + ' est prévenu(e).' + (ok ? '' : ' L\'écran Tâches n\'a pas suivi : cochez-y la tâche.')); A.maj();
    } catch (x) { G.forEach(y => { y.disabled = false; }); A.toast('Réponse non partie : ' + x.message); } finally { enCours.delete(id); }
  }
  // Une tâche achevée ou commencée depuis l'écran Tâches prévient aussi la personne qui l'a confiée
  async function suivreTache(id, type, note) {
    const r = { tache_recu: REP[0], tache_cours: REP[2], tache_fait: REP[3] }[type], m = r && A.msgs().find(x => x.tache === id && lire(x) && pourMoi(x)); if (!m) return; const e = etat(m); if (e && e.k === r[0]) return;
    await A.envoyer({ a: m.de, sess: m.sess, tache: m.tache, texte: repTexte(r) + (note ? '\n' + String(note).slice(0, 1000) : ''), repond: m.id }); oter(m.id);
  }

  // ---------- Le panneau ----------
  const dest = () => A ? A.dest() : [];
  const libelle = () => { const N = dest().map(A.nom); return N.length ? 'Écrire à ' + (N.length > 1 ? N.slice(0, -1).join(', ') + ' ou ' + N[N.length - 1] : N[0]) : ''; };
  const charge = c => { const p = c && nrm(A.pf(c)), D = dest(); return D.includes(p) ? p : ''; };
  const sessDe = c => A.sessions().filter(s => s.client === c && (s.fin || s.debut || '') >= auj()).sort((a, b) => String(a.debut).localeCompare(String(b.debut))).slice(0, 30);
  function ouvrir(o) {
    if (P || !dest().length) return; o = o || {}; const s = o.sess && A.session(o.sess), D = dest(); fini = document.activeElement;
    P = { client: s ? s.client : o.client || '', sess: s ? s.id : '', tache: false, texte: '', ech: '', q: '', a: '', main: false, tid: '', occ: false }; P.a = charge(P.client) || (D.length === 1 ? D[0] : ''); P.choix = !P.client;
    const z = document.createElement('div'); z.id = 'lx-pan'; z.className = 'lx'; z.innerHTML = `<div class="lx-p" role="dialog" aria-modal="true" aria-labelledby="lx-t"><div class="lx-h"><h2 id="lx-t">${esc(libelle())}</h2><button type="button" class="lx-x" data-lxq aria-label="Fermer">×</button></div><div class="lx-k"></div></div>`;
    document.body.append(z); P.z = z; dessiner(); (z.querySelector(P.a ? '#lx-tx' : '[data-lxa]') || z.querySelector('.lx-x')).focus();
    z.addEventListener('mousedown', e => { if (e.target === z) fermer(); });
    z.addEventListener('input', e => { const i = e.target.id; if (i === 'lx-tx') { P.texte = e.target.value; maj(); } if (i === 'lx-q') { P.q = e.target.value; z.querySelector('.lx-gr').innerHTML = grille(); } if (i === 'lx-ech') P.ech = e.target.value; if (i === 'lx-ss') P.sess = e.target.value; });
    z.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) envoyer();
      if (e.key === 'Tab') { const L = [...z.querySelectorAll('button,input,select,textarea')].filter(x => !x.disabled && x.offsetParent), i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } } });
  }
  function fermer(force) { if (!P || P.occ) return; if (!force && P.texte.trim() && !P.sur) { P.sur = true; P.z.querySelector('.lx-er').textContent = 'Votre texte n\'est pas parti. Cliquez encore sur × pour fermer sans l\'enregistrer.'; return; } P.z.remove(); P = null; try { fini && fini.focus({ preventScroll: true }); } catch (e) {} }
  function clients() { const M = new Map(); for (const s of A.sessions()) { if (!s.client) continue; const k = A.logo(s.client) || nrm(s.client), x = M.get(k); if (!x) M.set(k, { nom: s.client, n: 1, av: (s.fin || s.debut || '') >= auj() ? 1 : 0 }); else { x.n++; if ((s.fin || s.debut || '') >= auj()) { if (!x.av) x.nom = s.client; x.av++; } } } return [...M.values()].sort((a, b) => (b.av > 0) - (a.av > 0) || a.nom.localeCompare(b.nom)); }
  const grille = () => { const q = nrm(P.q), L = clients().filter(c => !q || nrm(c.nom).includes(q)); return L.map(c => `<button type="button" data-lxl="${esc(c.nom)}" title="${esc(c.nom)}">${logo(c.nom)}<small>${esc(c.nom)}</small></button>`).join('') || '<p class="lx-n">Aucun client à ce nom.</p>'; };
  function derniers() {
    const L = A.msgs().filter(m => m.de === A.moi() && lire(m)).sort((a, b) => b.id - a.id).slice(0, 6); if (!L.length) return '';
    return `<details class="lx-de"${P.texte ? '' : ' open'}><summary>Vos derniers envois</summary>${L.map(m => { const x = lire(m); return `<button type="button" data-lxd="${m.id}" data-dsrv="1">${photo(m.a, 'p')}${logo(x.client, 'mini')}<span class="lx-dx">${x.tache ? '✅ ' : ''}${esc(x.texte.slice(0, 70))}</span>${puce(etat(m))}</button>`; }).join('')}</details>`;
  }
  function dessiner() {
    const S = P.client ? sessDe(P.client) : [], s = P.sess && A.session(P.sess); if (s && !S.some(x => x.id === s.id)) S.unshift(s); const T = P.tache ? 'tache' : 'message';
    P.z.querySelector('.lx-k').innerHTML = `<div class="lx-qui" role="group" aria-label="Destinataire">${dest().map(k => `<button type="button" data-lxa="${k}" class="${P.a === k ? 'on' : ''}" aria-pressed="${P.a === k}">${photo(k, 'g')}<b>${esc(A.nom(k))}</b></button>`).join('')}</div>
    ${P.choix ? `<label class="lx-l" for="lx-q">Choisissez le client</label><input id="lx-q" type="search" placeholder="Chercher un client" value="${esc(P.q)}" autocomplete="off"><div class="lx-gr">${grille()}</div>${P.sansc ? '' : '<button type="button" class="lx-li" data-lxl="">Continuer sans client</button>'}`
    : `<div class="lx-cli">${P.client ? logo(P.client) + `<b>${esc(P.client)}</b>` : '<b>Sans client</b>'}<button type="button" class="lx-li" data-lxch>${P.client ? 'Changer' : 'Choisir un client'}</button></div>${S.length ? `<select id="lx-ss" aria-label="Session concernée"><option value="">Toutes ses sessions</option>${S.map(x => `<option value="${esc(x.id)}"${x.id === P.sess ? ' selected' : ''}>${esc((fr(x.debut) + ' · ' + (x.titre || x.id)).slice(0, 90))}</option>`).join('')}</select>` : ''}`}
    <div class="lx-ty" role="group" aria-label="Type d'envoi"><button type="button" data-lxt="0" class="${P.tache ? '' : 'on'}" aria-pressed="${!P.tache}">💬 Message</button><button type="button" data-lxt="1" class="${P.tache ? 'on' : ''}" aria-pressed="${P.tache}">✅ Tâche</button></div>
    <textarea id="lx-tx" maxlength="${MAX}" rows="3" aria-label="Votre texte" placeholder="${P.tache ? 'Ce qu\'il faut faire' : 'Votre petit mot'}">${esc(P.texte)}</textarea>
    <div class="lx-id">${IDEES[T].map(t => `<button type="button" data-lxi="${esc(t)}" data-dsrv="1">${esc(t)}</button>`).join('')}</div>
    ${P.tache ? `<label class="lx-l lx-da">Pour le <input id="lx-ech" type="date" min="${auj()}" value="${esc(P.ech)}"> <small>facultatif</small></label>` : ''}
    <p class="lx-er" role="alert"></p><button type="button" class="lx-go" data-lxgo data-dsrv="1"></button>${derniers()}`; maj();
  }
  function maj() { const b = P.z.querySelector('.lx-go'); b.disabled = P.occ || !P.a || !P.texte.trim(); b.textContent = P.occ ? 'Envoi en cours…' : !P.a ? 'Choisissez le destinataire' : (P.tache ? 'Confier la tâche à ' : 'Envoyer à ') + A.nom(P.a); }
  async function envoyer() {
    if (!P || P.occ || !P.a || !P.texte.trim()) return; const q = P, er = q.z.querySelector('.lx-er'), t = q.texte.trim(), titre = t.split('\n')[0].slice(0, 160); er.textContent = '';
    if (q.tache && q.ech && q.ech < auj()) { er.textContent = 'La date est déjà passée.'; return; }
    q.occ = true; maj(); const champs = [...q.z.querySelectorAll('.lx-k button,.lx-k input,.lx-k select,.lx-k textarea')]; champs.forEach(x => { x.disabled = true; });
    try {
      if (q.tache && !q.tid) q.tid = await A.creerTache({ titre: (q.client ? q.client + ' : ' : '') + titre, pour: q.a, ech: q.ech, sess: q.sess, note: t === titre ? '' : t });
      await A.envoyer({ a: q.a, sess: q.sess, tache: q.tid, texte: ecrire({ tache: q.tache, client: q.client, ech: q.ech, texte: t }), repond: null });
      q.occ = false; fermer(true); A.toast((q.tache ? '✅ Tâche confiée à ' : '💬 Message parti à ') + A.nom(q.a) + '.'); A.maj();
    } catch (e) { q.occ = false; if (q.tid) { q.z.querySelector('.lx-go').disabled = false; q.z.querySelector('.lx-go').textContent = 'Réessayer la notification'; er.textContent = 'La tâche est créée, mais ' + A.nom(q.a) + ' n\'est pas encore prévenu(e) : ' + e.message; } else { champs.forEach(x => { x.disabled = false; }); maj(); er.textContent = 'Rien n\'est parti : ' + e.message; } }
  }
  function clic(e) {
    const b = e.composedPath().find(x => x.dataset && Object.keys(x.dataset).some(k => /^lx/.test(k) && k !== 'lxc')); if (!b || b.disabled || !A) return; const d = b.dataset, z = P && P.z.contains(b); e.stopPropagation(); e.preventDefault();
    if ('lxo' in d) return ouvrir({ sess: d.lxo, client: d.lxoc });
    if (d.lxr) { const [i, k] = d.lxr.split('|'); return repondre(+i, k, b); }
    if (d.lxf) return oter(d.lxf);
    if (d.lxs) { const c = b.closest('[data-lxc]'); if (c) c.remove(); return A.ouvrirSession(d.lxs); }
    if (d.lxd) { const m = parId(+d.lxd); if (z) { fermer(); if (P) return; } oter(d.lxd); return m && A.ouvrirDiscussion(m); }
    if (!z) return;
    if ('lxq' in d) return fermer(); if ('lxgo' in d) return envoyer(); P.sur = false;
    const foc = s => { const x = P.z.querySelector(s); if (x) x.focus({ preventScroll: true }); };
    if (d.lxa) { P.a = d.lxa; P.main = true; dessiner(); return foc('#lx-tx'); }
    if ('lxch' in d) { P.choix = true; dessiner(); return foc('#lx-q'); }
    if ('lxl' in d) { P.client = d.lxl; P.sess = ''; P.choix = false; const c = charge(P.client); if (c && !P.main) P.a = c; dessiner(); return foc('#lx-tx'); }
    if (d.lxt) { P.tache = d.lxt === '1'; dessiner(); return foc('#lx-tx'); }
    if (d.lxi) { P.texte = (P.texte.trim() ? P.texte.trimEnd() + '\n' : '') + d.lxi; P.texte = P.texte.slice(0, MAX); dessiner(); return foc('#lx-tx'); }
  }
  const CSS = `.lx,.lx-b,.lx-duo,.lx-rep{--xf:#fff;--xt:#072F61;--xm:#56648A;--xl:#D6E6F5;--xs:#EAF6FF;--xg:#1F5FA8;--xv:#E6F7F1;--xvt:#08694A;--xr:#FDECEA;--xrt:#A9281F;font-family:Nunito,system-ui,sans-serif}
html.sombre :is(.lx,.lx-b,.lx-duo,.lx-rep),html[data-theme=dark] :is(.lx,.lx-b,.lx-duo,.lx-rep){--xf:#122238;--xt:#E6EEF9;--xm:#A9B8D4;--xl:#2A4468;--xs:#17375C;--xg:#8CCBFF;--xv:#0F3A2E;--xvt:#8CE3C2;--xr:#3A1C1F;--xrt:#FFB3AB}
@media(prefers-color-scheme:dark){html.lx-auto:not([data-theme=light]) :is(.lx,.lx-b,.lx-duo,.lx-rep){--xf:#122238;--xt:#E6EEF9;--xm:#A9B8D4;--xl:#2A4468;--xs:#17375C;--xg:#8CCBFF;--xv:#0F3A2E;--xvt:#8CE3C2;--xr:#3A1C1F;--xrt:#FFB3AB}}
.lx button,.lx-rep button{font:inherit;color:inherit;cursor:pointer}.lx button:focus-visible,.lx-rep button:focus-visible,.lx :is(input,select,textarea):focus-visible{outline:3px solid #38B6FF;outline-offset:2px}
.lx-ph{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;overflow:hidden;background:#1F5FA8;color:#fff;font-weight:800;flex:none}.lx-ph img{width:100%;height:100%;object-fit:cover}.lx-ph.g{width:64px;height:64px;font-size:20px}.lx-ph.p{width:32px;height:32px;font-size:12px}
.lx-lg{display:inline-flex;align-items:center;justify-content:center;width:64px;height:40px;padding:4px;box-sizing:border-box;border-radius:9px;background:#fff;border:1px solid var(--xl);flex:none;overflow:hidden}.lx-lg img{max-width:100%;max-height:100%;object-fit:contain}.lx-lg.sans{color:#072F61;font-size:11px;font-weight:800;text-align:center;line-height:1.1}.lx-lg.mini{width:42px;height:26px;padding:2px;border-radius:7px;font-size:9px}
.lx-duo{position:relative;display:inline-block;width:62px;height:62px;flex:none}.lx-duo .lx-lg{position:absolute;right:-4px;bottom:-2px;box-shadow:0 2px 6px rgba(7,47,97,.25)}
.lx-rep{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.lx-rep.un{grid-template-columns:1fr}.lx-rep button{min-height:44px;border:1px solid var(--xl);border-radius:12px;background:var(--xs);color:var(--xt);font-weight:800;font-size:14.5px;padding:6px 8px}.lx-rep button.fait{background:var(--xv);color:var(--xvt)}.lx-rep button.on{outline:2px solid #38B6FF}.lx-rep button.fait.on{outline-color:#0E9F6E}.lx-rep button:disabled{opacity:.55;cursor:default}
.lx-et{display:inline-block;padding:3px 10px;border-radius:999px;background:var(--xl);color:var(--xt);font-size:12.5px;font-weight:800}.lx-et.cours{background:#38B6FF;color:#072F61}.lx-et.fait{background:var(--xv);color:var(--xvt)}.lx-et.tard{background:var(--xr);color:var(--xrt)}
.lx-b{color:var(--xt);min-width:min(290px,66vw)}.lx-bt{display:flex;gap:10px;align-items:center}.lx-bt small{display:block;color:var(--xm);font-weight:700}.lx-tx{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0;font-size:15.5px}
#lx-pile{position:fixed;bottom:calc(max(var(--h-rates,0px),env(safe-area-inset-bottom)) + 14px);right:14px;z-index:9400;width:min(410px,calc(100vw - 28px));display:grid;gap:12px}.lx-c{background:var(--xf);color:var(--xt);border:1px solid var(--xl);border-radius:18px;padding:16px;box-shadow:0 16px 44px rgba(7,47,97,.28);animation:lx-in .25s ease-out}.lx-ct{display:flex;gap:14px;align-items:flex-start}.lx-cx{flex:1;min-width:0}.lx-cx b{font-size:16.5px;overflow-wrap:anywhere}.lx-cx p{margin:4px 0 0;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}.lx-cx small{color:var(--xm);font-weight:700}.lx-cl{font-size:22px;transform-origin:50% 0;animation:lx-cl .5s ease-in-out 5}
.lx-x{border:0;background:none;font-size:26px!important;line-height:1;min-width:36px;min-height:36px;border-radius:10px;padding:0}.lx-ca{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px}.lx-ca button,.lx-li{border:0;background:none;padding:6px 0;color:var(--xg)!important;font-weight:800!important;text-decoration:underline;text-underline-offset:3px}
#lx-pan{position:fixed;inset:0;z-index:9500;background:rgba(7,47,97,.5);display:flex;align-items:center;justify-content:center;padding:14px}.lx-p{background:var(--xf);color:var(--xt);border-radius:22px;width:min(560px,100%);max-height:calc(100dvh - 28px);overflow:auto;padding:20px 22px 22px;box-sizing:border-box;box-shadow:0 24px 70px rgba(7,47,97,.45)}.lx-h{display:flex;justify-content:space-between;gap:12px;align-items:center}.lx-h h2{margin:0;font-size:22px;font-weight:900;color:inherit}
.lx-qui{display:flex;gap:12px;margin:14px 0}.lx-qui button{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:16px;border:2px solid var(--xl);background:none;font-size:16px}.lx-qui .on{border-color:#38B6FF;background:var(--xs)}
.lx-l{display:block;font-weight:800;margin:0 0 6px}.lx-k input,.lx-k select,.lx-k textarea{font:inherit;color:inherit;background:var(--xf);border:1px solid var(--xl);border-radius:12px;padding:10px 12px;box-sizing:border-box;width:100%;min-height:44px}.lx-k textarea{resize:vertical;font-size:16px}.lx-da input{width:auto}.lx-da small{color:var(--xm)}.lx-da{margin-top:10px;display:flex;align-items:center;gap:10px}.lx .lx-da input{width:auto}
.lx-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;max-height:218px;overflow:auto;margin:8px 0;padding:3px}.lx-gr button{display:flex;flex-direction:column;align-items:center;gap:5px;border:1px solid var(--xl);border-radius:12px;background:none;padding:8px 4px;min-width:0}.lx-gr small{font-size:11.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lx-gr button:hover{background:var(--xs)}.lx-n{grid-column:1/-1;color:var(--xm)}
.lx-cli{display:flex;align-items:center;gap:12px;margin-bottom:10px}.lx-cli .lx-li{margin-left:auto}.lx-ty{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:12px 0 10px;padding:4px;border-radius:14px;background:var(--xs)}.lx-ty button{border:0;border-radius:11px;background:none;min-height:42px;font-weight:800}.lx-ty .on{background:var(--xf);box-shadow:0 1px 5px rgba(7,47,97,.2)}
.lx-id{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.lx-id button{border:1px solid var(--xl);background:none;border-radius:999px;padding:7px 12px;font-size:13.5px;font-weight:700}.lx-er{color:var(--xrt);font-weight:700;margin:8px 0;min-height:0}.lx-er:empty{margin:6px 0}
.lx .lx-go{width:100%;min-height:50px;border:0;border-radius:14px;background:#1F5FA8;color:#fff;font-size:17px;font-weight:900}.lx .lx-go:disabled{opacity:.5;cursor:default}
.lx-de{margin-top:16px}.lx-de summary{font-weight:800;cursor:pointer;padding:6px 0}.lx-de button{display:flex;align-items:center;gap:8px;width:100%;border:0;border-top:1px solid var(--xl);background:none;padding:8px 0;text-align:left;flex-wrap:wrap}.lx-dx{flex:1;min-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes lx-in{from{transform:translateY(12px);opacity:0}}@keyframes lx-cl{0%,100%{transform:none}25%{transform:rotate(18deg)}75%{transform:rotate(-18deg)}}@media(prefers-reduced-motion:reduce){.lx-c,.lx-cl{animation:none}}
@media(max-width:560px){#lx-pan{padding:0;align-items:flex-end}.lx-p{border-radius:22px 22px 0 0;max-height:94dvh;padding:16px}.lx-dx{white-space:normal}#lx-pile .lx-c:not(:last-child){display:none}}`;
  return { init(a) { if (A) { A = a; return; } A = a; if (a.auto) document.documentElement.classList.add('lx-auto'); try { const f = new CSSStyleSheet(); f.replaceSync(CSS); document.adoptedStyleSheets = [...document.adoptedStyleSheets, f]; } catch (e) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); } document.addEventListener('click', clic, true); },
    ouvrir, lire, bulle, notif, arrivee, etat, etatTache, suivreTache, ligne, libelle, oter, occupe: () => !!P, peut: () => dest().length > 0 };
})();
