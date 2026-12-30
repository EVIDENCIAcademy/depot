/* Rapport final d'une session (30/12/2026, demande de la direction).
   Même fichier dans l'application de la direction et dans celle de l'équipe. Trois rubriques par session :
   1. le rapport en ligne de l'intervenant ; 2. « Rapport post-formation IA », la version préparée automatiquement ;
   3. « Rapport final » : Loudmila importe sa version corrigée (PDF) ou garde la version préparée, puis coche « Rapport corrigé et final ».
   L'import est ouvert aussi à Rahim, Sabrina et Ouarda (A.importe) ; garder, retirer et cocher restent à Loudmila et à la direction (A.juge).
   La coche prévient la personne chargée de compte. Rien ne part au client d'ici. Rien ne s'efface : un fichier retiré reste dans la corbeille. */
window.EVIDENCIA_RAPFIN = A => {
  let ETAT = {}, FICH = {}, prets = false; const PCT = {};
  const esc = A.esc, B = A.btn, P = A.p, MO = 1048576, MAX = A.max;
  const poids = n => n >= MO ? (n / MO).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
  const le = x => { const d = new Date(x); return isNaN(d) ? '' : 'le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Africa/Algiers' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' }).replace(':', ' h '); };
  const importe = () => !!(A.juge() || A.importe && A.importe());
  // ---------- État d'une session ----------
  function poser(etats, fichiers) { ETAT = {}; FICH = {}; for (const e of etats || []) ETAT[e.sid] = e; for (const f of fichiers || []) (FICH[f.sid] = FICH[f.sid] || []).push(f); prets = true; }
  function maj(r) { if (!r || !r.sid) return; if (r.etat) ETAT[r.sid] = r.etat; const av = FICH[r.sid] || []; FICH[r.sid] = (r.fichiers || []).map(f => ({ ...av.find(x => x.id === f.id), ...f })); }
  const L = (sid, g) => (FICH[sid] || []).filter(f => f.genre === g), actif = (sid, g) => L(sid, g).find(f => !f.retire) || null;
  const imp = sid => actif(sid, 'final');
  const garde = sid => { const e = ETAT[sid], f = A.ia(sid); return !!(e && f && e.garde_version && +e.garde_version === +f.version && !imp(sid)); };
  const iaRetiree = sid => { const e = ETAT[sid], f = A.ia(sid); return !!(e && f && e.ia_retire_version && +e.ia_retire_version === +f.version); };
  const source = sid => imp(sid) ? 'import' : garde(sid) ? 'ia' : '';
  const fini = sid => { const e = ETAT[sid]; return e && e.final_le && source(sid) ? e : null; };
  const etat = sid => fini(sid) ? 'fini' : source(sid) ? 'depo' : '';
  const modif = sid => { const f = A.ia(sid), m = actif(sid, 'modif'); return m && f && +m.version === +f.version ? m : null; };
  // ---------- Boutons ----------
  const b = (act, sid, t, c, plus) => `<button type="button" class="${B}${c ? ' ' + c : ''}" data-rfx="${act}" data-sid="${esc(sid)}" data-dsrv="1"${plus || ''}>${t}</button>`;
  const lire = (sid, c) => b('lire', sid, '👁 Lire', c || 'sm') + b('pdf', sid, '⇩ PDF', 'sm alt');
  const pastille = sid => !prets ? '<span class="rx-pl att">Lecture…</span>' : fini(sid) ? '<span class="rx-pl ok">✓ Corrigé et final</span>' : source(sid) ? '<span class="rx-pl val">À cocher</span>' : '<span class="rx-pl att">Attendu</span>';
  const attente = 'Loudmila prépare la version finale. Attendez la coche « Rapport corrigé et final » avant de l\'adresser au client.';
  function doc(sid) { // le document retenu
    const f = imp(sid), e = ETAT[sid] || {}, ia = A.ia(sid);
    if (f) return `<div class="rx-doc"><span class="rx-ic" aria-hidden="true">PDF</span><div><b>${esc(f.nom)}</b><small>${poids(+f.poids)} · importé par ${esc(f.par)} ${esc(le(f.cree))}</small></div></div>`;
    return `<div class="rx-doc"><span class="rx-ic" aria-hidden="true">PDF</span><div><b>${esc(ia.nom || 'Rapport post-formation.pdf')}</b><small>version préparée, gardée telle quelle par ${esc(e.garde_par || '')} ${esc(le(e.garde_le))}</small></div></div>`;
  }
  // ---------- Carte de la liste ----------
  function carte(x) {
    const sid = x.sid, s = source(sid), e = fini(sid), j = A.juge(), im = importe();
    const tete = `<div class="${P}-dh"><i>3</i><b>Rapport final</b>${pastille(sid)}</div>`;
    if (!s) return `<section class="${P}-doc def ${A.vide}">${tete}<div class="${P}-db"><p>${!prets ? 'Lecture en cours…' : x.trans ? 'Dossier déjà marqué « transmis au client ».' : j ? 'Importez votre version corrigée, ou gardez la version préparée si elle convient.' : im ? 'Vous pouvez importer la version corrigée. Loudmila la relit, puis coche « Rapport corrigé et final ».' : attente}</p></div>${im ? `<div class="${P}-da">${b('ouvrir', sid, x.trans ? 'Ouvrir' : j ? 'Déposer le rapport final' : 'Importer le rapport final', 'sm' + (x.trans ? ' alt' : ''))}</div>` : ''}</section>`;
    return `<section class="${P}-doc def">${tete}<div class="${P}-db">${doc(sid)}<p class="rx-ck${e ? ' on' : ''}"><i aria-hidden="true">${e ? '✓' : ''}</i><span>${e ? `Rapport corrigé et final, par ${esc(e.final_par)} ${esc(le(e.final_le))}` : 'Rapport corrigé et final : à cocher'}</span></p></div><div class="${P}-da">${lire(sid)}${j && !e ? b('ouvrir', sid, 'Cocher', 'sm alt') : ''}</div></section>`;
  }
  // ---------- Rubrique complète ----------
  function panneau(x) {
    const sid = x.sid, s = source(sid), e = fini(sid), j = A.juge(), im = importe(), ia = A.ia(sid), pc = PCT[sid];
    const corb = L(sid, 'final').filter(f => f.retire), aide = '<p class="rx-aide">Votre document est dans PowerPoint ou Word ? Choisissez « Enregistrer sous », puis PDF. C\'est le format que le client reçoit.</p>';
    let h = '';
    if (pc != null) h = `<div class="rx-env" role="status"><b>Import en cours : <span data-rxpct="${esc(sid)}">${pc}</span> %</b><progress max="100" value="${pc}" data-rxbar="${esc(sid)}"></progress><small>Gardez cette page ouverte jusqu'à la fin.</small></div>`;
    else if (!s) {
      const peutG = ia && !iaRetiree(sid) && x.avis !== 'corriger';
      h = j ? `<p>Deux possibilités, selon que le rapport a été corrigé ou non.</p><div class="rx-2"><div class="rx-o"><b>J'ai corrigé le rapport</b><span>Textes revus, photos ajoutées : importez votre PDF depuis l'ordinateur.</span>${b('importer', sid, '⇧ Importer le rapport final')}</div>${peutG ? `<div class="rx-o"><b>Le rapport est bon tel quel</b><span>Pas de photo à ajouter, rien à corriger : gardez la version préparée.</span>${b('garder', sid, '✓ Garder cette version', 'alt')}</div>` : ''}</div>${aide}` : im ? `<p>La version corrigée est prête ? Importez-la ici. Loudmila la relit, puis coche « Rapport corrigé et final ».</p><div class="rx-2"><div class="rx-o"><b>Le rapport corrigé</b><span>Textes revus, photos ajoutées : importez le PDF depuis l'ordinateur.</span>${b('importer', sid, '⇧ Importer le rapport final')}</div></div>${aide}` : `<p>${attente}</p>`;
    } else {
      h = doc(sid) + `<div class="ev2-acts">${lire(sid, ' ')}${im && !e ? b('importer', sid, imp(sid) ? '⇧ Remplacer' : '⇧ Importer une autre version', 'sm alt') : ''}${j && !e ? b(imp(sid) ? 'retirer_import' : 'ne_pas_garder', sid, imp(sid) ? 'Retirer ce fichier' : 'Ne plus la garder', 'sm alt') : ''}</div>`;
      h += j ? `<button type="button" class="rx-coche${e ? ' on' : ''}" role="checkbox" aria-checked="${!!e}" data-rfx="${e ? 'rouvrir' : 'finaliser'}" data-sid="${esc(sid)}" data-dsrv="1"><i aria-hidden="true">${e ? '✓' : ''}</i><span><b>Oui, rapport corrigé et final</b><small>${e ? `Coché par ${esc(e.final_par)} ${esc(le(e.final_le))}` : 'Cochez pour prévenir la personne chargée de compte : le rapport est prêt pour le client.'}</small></span></button>`
        : e ? `<p class="rx-ck on"><i aria-hidden="true">✓</i><span>Rapport corrigé et final, par ${esc(e.final_par)} ${esc(le(e.final_le))}</span></p>` : `<p class="rx-al">${attente}</p>`;
      if (e) h += x.trans ? '<p class="rx-fin">Déjà transmis au client.</p>' : `<div class="rx-fin"><p><b>Prêt pour le client.</b> Téléchargez le PDF, adressez-le vous-même au client, puis marquez l'étape. L'application n'écrit jamais au client.</p>${A.transmis(x)}</div>`;
    }
    if (corb.length && j) h += `<details class="rx-corb"><summary>Corbeille (${corb.length})</summary><ul>${corb.slice().reverse().map(f => `<li><span><b>${esc(f.nom)}</b><small>${poids(+f.poids)} · retiré par ${esc(f.retire_par || '')} ${esc(le(f.retire))}</small></span>${e ? '' : b('retablir_import', sid, '↺ Rétablir', 'sm alt', ` data-id="${+f.id}"`)}</li>`).join('')}</ul></details>`;
    return `<div class="${P}-pan rx-pan"><div class="rx-t"><h3>Rapport final</h3>${pastille(sid)}</div>${prets ? h : '<p>Lecture en cours… Si rien ne s\'affiche, ouvrez la session sur evidencia.dz/app.</p>'}</div>`;
  }
  // Sous la version préparée : version modifiable, retrait, retour
  function sousIA(x) {
    const sid = x.sid, m = modif(sid), j = A.juge(), e = ETAT[sid] || {}; if (!A.ia(sid)) return '';
    if (iaRetiree(sid)) return `<div class="rx-ret"><p>Version retirée par ${esc(e.ia_retire_par)} ${esc(le(e.ia_retire_le))}. Elle est gardée dans la corbeille.</p>${j && !fini(sid) ? b('retablir_ia', sid, '↺ Rétablir cette version', 'sm alt') : ''}</div>`;
    const bm = m && importe() ? b('modif', sid, '✎ Version modifiable (PowerPoint)', 'sm alt') : '', br = j && !fini(sid) ? b('retirer_ia', sid, 'Retirer cette version', 'sm alt') : '';
    return bm || br ? `<div class="rx-ia">${bm}${br}</div>` : '';
  }
  // ---------- Confirmation ----------
  function confirmer(titre, texte, oui) {
    return new Promise(ok => {
      const z = document.createElement('div'), av = document.activeElement; z.className = 'rx-dlg' + (A.dlg ? ' ' + A.dlg : ''); z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', titre);
      z.innerHTML = `<div><h3>${esc(titre)}</h3><p>${esc(texte)}</p><div class="rx-db"><button type="button" class="${B}" data-dsrv="1" data-o="1">${esc(oui)}</button><button type="button" class="${B} alt" data-o="">Annuler</button></div></div>`;
      const fin = r => { document.removeEventListener('keydown', k, true); z.remove(); if (av && av.isConnected) av.focus(); ok(r); }, k = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); fin(false); } };
      z.addEventListener('click', ev => { ev.stopPropagation(); const t = ev.target.closest('[data-o]'); if (t) fin(!!t.dataset.o); else if (ev.target === z) fin(false); });
      document.addEventListener('keydown', k, true); document.body.append(z); z.querySelector('[data-o="1"]').focus();
    });
  }
  // ---------- Actions ----------
  let occupe = false;
  async function agir(sid, action, p, dit) {
    if (occupe) return false; occupe = true; let r = false;
    try { maj(await A.agir(sid, action, p || {})); A.toast(dit); r = true; } catch (e) { A.toast('Action impossible : ' + (e && e.message || 'réessayez dans un instant')); }
    occupe = false; A.rendre(); return r;
  }
  const nomDe = sid => A.nom(sid);
  function choisir(sid) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,.pdf'; i.className = 'rx-fi'; i.setAttribute('aria-label', 'Choisir le rapport final'); document.body.append(i);
    i.addEventListener('change', () => { const f = i.files[0]; i.remove(); if (f) importer(sid, f); }); i.addEventListener('cancel', () => i.remove()); i.click();
  }
  async function importer(sid, f) {
    if (PCT[sid] != null) return;
    if (!/\.pdf$/i.test(f.name)) return void confirmerInfo('Il faut un PDF', '« ' + f.name + ' » n\'est pas un PDF. Dans PowerPoint ou Word, choisissez « Enregistrer sous », puis PDF, et importez ce fichier.');
    const debut = new Uint8Array(await f.slice(0, 1024).arrayBuffer().catch(() => new ArrayBuffer(0))); if (!String.fromCharCode(...debut).includes('%PDF-')) return void confirmerInfo('Fichier illisible', '« ' + f.name + ' » ne s\'ouvre pas comme un PDF. Enregistrez-le de nouveau, puis importez-le.');
    if (f.size > MAX) return void confirmerInfo('Fichier trop lourd', '« ' + f.name + ' » pèse ' + poids(f.size) + '. D\'ici, le maximum est de ' + poids(MAX) + '. Réduisez le poids des photos, puis réessayez.');
    if (!await confirmer(imp(sid) ? 'Remplacer le rapport final ?' : 'Importer ce rapport final ?', '« ' + f.name + ' » (' + poids(f.size) + ') pour ' + nomDe(sid) + '.' + (imp(sid) ? ' Le fichier actuel ira dans la corbeille.' : ''), imp(sid) ? 'Oui, remplacer' : 'Oui, importer')) return;
    PCT[sid] = 0; A.rendre();
    const dire = t => { PCT[sid] = Math.min(99, Math.round(t * 100)); document.querySelectorAll(`[data-rxpct="${CSS.escape(sid)}"]`).forEach(e => e.textContent = PCT[sid]); document.querySelectorAll(`[data-rxbar="${CSS.escape(sid)}"]`).forEach(e => e.value = PCT[sid]); };
    try { const d = await A.deposer(f, dire); maj(await A.agir(sid, 'importer', { nom: f.name, type: 'application/pdf', poids: f.size, chemin: d.chemin, parts: d.parts, morceau: d.morceau })); A.toast(A.juge() ? 'Rapport final importé. Relisez-le, puis cochez « Oui, rapport corrigé et final ».' : 'Rapport final importé. Loudmila est prévenue : il lui reste à le relire et à le cocher.'); }
    catch (e) { A.toast('Import impossible : ' + (e && e.message || 'réessayez dans un instant')); }
    delete PCT[sid]; A.rendre();
  }
  async function confirmerInfo(t, x) { const p = confirmer(t, x, 'J\'ai compris'); const z = document.querySelector('.rx-dlg [data-o=""]'); if (z) z.remove(); await p; }
  const Q = {
    garder: ['Garder la version préparée ?', sid => 'Elle devient le rapport final de ' + nomDe(sid) + '. Il restera à cocher « Oui, rapport corrigé et final ».', 'Oui, la garder', 'Version gardée. Il reste à cocher « Oui, rapport corrigé et final ».'],
    ne_pas_garder: ['Ne plus garder cette version ?', () => 'Vous pourrez importer votre version corrigée, ou la garder de nouveau plus tard.', 'Oui', 'C\'est noté.'],
    retirer_ia: ['Retirer cette version ?', sid => 'La version préparée de ' + nomDe(sid) + ' ne sera plus proposée. Elle reste dans la corbeille et peut être rétablie.', 'Oui, retirer', 'Version retirée. Vous pouvez la rétablir à tout moment.'],
    retablir_ia: ['Rétablir cette version ?', () => 'La version préparée sera de nouveau visible.', 'Oui, rétablir', 'Version rétablie.'],
    retirer_import: ['Retirer ce fichier ?', () => 'Il ira dans la corbeille et pourra être rétabli.', 'Oui, retirer', 'Fichier retiré. Il reste dans la corbeille.'],
    retablir_import: ['Rétablir ce fichier ?', () => 'Il redevient le rapport final de la session.', 'Oui, rétablir', 'Fichier rétabli.'],
    finaliser: ['Rapport corrigé et final ?', sid => 'La personne chargée de compte saura que le rapport de ' + nomDe(sid) + ' est prêt pour le client. Aucun e-mail ne part au client.', 'Oui, corrigé et final', 'C\'est coché : la personne chargée de compte est prévenue dans l\'application.'],
    rouvrir: ['Décocher « corrigé et final » ?', () => 'Le rapport pourra de nouveau être modifié. La personne chargée de compte verra qu\'il faut attendre.', 'Oui, décocher', 'Case décochée.']
  };
  async function clic(t) {
    const act = t.dataset.rfx, sid = t.dataset.sid;
    if (act === 'ouvrir') return A.ouvrir(sid);
    if (act === 'lire' || act === 'pdf') { const f = imp(sid); return f ? A[act === 'lire' ? 'lireFichier' : 'dlFichier'](sid, f) : A[act === 'lire' ? 'lireIA' : 'dlIA'](sid); }
    if (act === 'modif') { const m = modif(sid); return m && A.dlFichier(sid, m); }
    if (act === 'importer') return importe() && choisir(sid); if (!A.juge()) return;
    const q = Q[act]; if (!q || occupe || !await confirmer(q[0], q[1](sid), q[2])) return;
    return agir(sid, act, act === 'garder' ? { version: +A.ia(sid).version } : t.dataset.id ? { id: +t.dataset.id } : {}, q[3]);
  }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rfx]'); if (!t) return; e.preventDefault(); e.stopPropagation(); clic(t); }, true);
  const lireFinal = sid => clic({ dataset: { rfx: 'lire', sid } }), dlFinal = sid => clic({ dataset: { rfx: 'pdf', sid } });
  const aCocher = () => Object.keys(FICH).filter(s => imp(s) && !fini(s)).map(imp); // importés, pas encore cochés
  return { aCocher, poser, maj, etat, fini, source, imp, iaRetiree, carte, panneau, sousIA, lireFinal, dlFinal, le, tous: () => Object.values(ETAT).filter(e => fini(e.sid)), prets: () => prets, empreinte: () => prets + JSON.stringify([ETAT, Object.values(FICH).flat().map(f => ({ ...f, lien: 0 }))]) };
};
