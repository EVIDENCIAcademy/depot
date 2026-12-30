// EVIDENCIA · écrire un e-mail depuis la messagerie (23/12/2026), partagé par l'application de l'équipe et celle de la direction.
// COURRIEL.ouvrir({ appel(action, donnees), boite(motDePasse) ou null, lien, pour: 'cle' ou null, toast })
window.COURRIEL = (() => {
  const MAX = 10 * 1048576, NB = 10, MORCEAU = 300000, OK = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  const CAT = { equipe: 'Équipe', intervenant: 'Intervenant', contact: 'Chargé de formation', prestataire: 'Prestataire' };
  const D = {}; // brouillon par personne : rien n'est perdu si la fenêtre est fermée
  const h = (t, a, ...e) => { const x = document.createElement(t); for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) x.addEventListener(k.slice(2), v); else if (k === 'class') x.className = v; else x.setAttribute(k, v === true ? '' : v); } x.append(...e.flat().filter(y => y != null)); return x; };
  const sans = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const prenom = n => String(n || '').replace(/^(Dr|M\.|Mme|Mr|Pr)\.? /, '').split(' ')[0];
  const poids = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
  const quand = t => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const vierge = () => ({ a: [], cc: [], objet: '', texte: '', fich: [], copie: true, ref: uuid(), monte: 0 });
  const lire = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).slice(String(r.result).indexOf(',') + 1)); r.onerror = () => ko(new Error('fichier illisible : ' + f.name)); r.readAsDataURL(f); });

  // --- dictée : la parole devient du texte modifiable, aucun son n'est joint à l'e-mail
  function ponctuer(t) {
    return t.replace(/\s*\bnouveau paragraphe\b\s*/gi, '\n\n').replace(/\s*\bpoint à la ligne\b\s*/gi, '.\n').replace(/(^|\s+)(retour )?à la ligne(?=\s|$)\s*/gi, '\n').replace(/\s*\bpoint d['’ ]interrogation\b/gi, ' ?').replace(/\s*\bpoint d['’ ]exclamation\b/gi, ' !')
      .replace(/\s*\bvirgule\b/gi, ',').replace(/\s*\bdeux[- ]points\b/gi, ' :').replace(/(^|\S+)\s+point\s*$/i, (m, av) => /^(le|un|ce|au|du|son|mon|notre|votre|premier|dernier|bon)$/i.test(av) ? m : av + '.');
  }
  function coller(avant, dit) {
    let t = ponctuer(dit.trim()); if (!t) return avant;
    if (!avant || /[.!?]\s*$|\n\s*$/.test(avant)) t = t.replace(/^(\s*)(\S)/, (m, e, c) => e + c.toUpperCase());
    t = t.replace(/([.!?]\s+|\n)(\S)/g, (m, e, c) => e + c.toUpperCase());
    return avant + (avant && !/\s$/.test(avant) && !/^[\s,.]/.test(t) ? ' ' : '') + t;
  }
  function dictee(zone, bouton, etat) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, aide = 'Dictée indisponible ici. Cliquez dans le texte puis utilisez la dictée de votre appareil : touche 🎤 du clavier sur téléphone, touche Dictée (F5) ou deux fois Ctrl sur Mac.';
    let rec = null, voulu = false, base = '', rates = 0;
    const dire = (t, k) => { etat.textContent = t; etat.className = 'ecml-dict' + (k ? ' ' + k : ''); };
    const rendre = () => { bouton.classList.toggle('on', voulu); bouton.textContent = voulu ? '⏹ Arrêter la dictée' : '🎤 Dicter'; bouton.setAttribute('aria-pressed', String(voulu)); };
    const poser = v => { zone.value = v; zone.dispatchEvent(new Event('input')); zone.scrollTop = zone.scrollHeight; };
    const arreter = () => { voulu = false; rendre(); if (rec) { try { rec.stop(); } catch (e) {} } };
    function lancer() {
      rec = new R(); rec.lang = 'fr-FR'; rec.interimResults = true; rec.continuous = !/Android/i.test(navigator.userAgent); base = zone.value; let fin = ''; const moi = rec;
      rec.onresult = e => { if (rec !== moi) return; rates = 0; fin = ''; let cours = ''; for (const r of e.results) { if (r.isFinal) fin = coller(fin, r[0].transcript); else cours += r[0].transcript; } poser(coller(base, fin + (cours ? ' ' + cours : ''))); dire('🔴 Je vous écoute… dites « virgule », « point », « à la ligne ».', 'vif'); };
      rec.onerror = e => { if (e.error === 'no-speech' || e.error === 'aborted') return; voulu = false; rendre(); dire(e.error === 'not-allowed' ? '⚠ Micro refusé. Autorisez-le pour ce site, ou utilisez la dictée de votre appareil (touche 🎤 du clavier, touche Dictée sur Mac).' : aide, 'ko'); };
      rec.onend = () => { if (rec !== moi) return; if (voulu && ++rates < 30) { try { lancer(); return; } catch (e) {} } rec = null; const actif = voulu; voulu = false; rendre(); if (actif || !etat.classList.contains('ko')) dire('Relisez et corrigez si besoin avant d\'envoyer.'); };
      rec.start();
    }
    bouton.addEventListener('click', () => { if (voulu) return arreter(); if (!R) { zone.focus(); return dire(aide, 'ko'); } voulu = true; rates = 0; rendre(); dire('🔴 Parlez, le texte s\'écrit.', 'vif'); try { lancer(); } catch (e) { voulu = false; rendre(); dire(aide, 'ko'); } });
    zone.addEventListener('keydown', () => { if (voulu) arreter(); }); // corriger à la main arrête la dictée : elle n'écrase jamais une correction
    rendre(); return { arreter: () => { const r = rec; rec = null; voulu = false; if (r) { try { r.abort(); } catch (e) {} } rendre(); } };
  }

  async function ouvrir(o) {
    document.querySelector('.ecml')?.remove();
    const avant = document.activeElement, corps = h('div', { class: 'ecml-c' }), titre = h('h2', {}, '✉ Nouvel e-mail'), bN = h('button', { type: 'button', class: 'on' }, 'Écrire'), bL = h('button', { type: 'button' }, 'Mes e-mails'), x = h('button', { type: 'button', class: 'ecml-x', 'aria-label': 'Fermer', title: 'Fermer (le brouillon est gardé)' }, '✕');
    const fen = h('div', { class: 'ecml', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'E-mail' }, h('div', { class: 'ecml-f' }, h('div', { class: 'ecml-h' }, titre, h('div', { class: 'ecml-nav' }, bN, bL), x), corps));
    let dic = null, occupe = false;
    const fermer = () => { if (occupe) return; dic?.arreter(); fen.remove(); if (avant?.isConnected) avant.focus?.(); };
    x.onclick = fermer; fen.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fermer(); });
    const onglet = i => { dic?.arreter(); dic = null; bN.classList.toggle('on', !i); bL.classList.toggle('on', !!i); };
    document.body.append(fen); corps.append(h('p', { class: 'ecml-n' }, 'Chargement de vos contacts…'));
    let C; try { C = await o.appel('carnet', {}); } catch (e) { corps.replaceChildren(h('p', { class: 'ecml-er' }, '⚠ ' + (e.message || e)), h('button', { type: 'button', class: 'ecml-b', onclick: () => ouvrir(o) }, 'Réessayer')); return; }
    const moi = C.moi, G = [...C.equipe.map(p => ({ ...p, cat: 'equipe' })), ...C.rep].map(p => ({ ...p, email: p.email.toLowerCase(), q: sans([p.nom, p.entreprise, p.email, CAT[p.cat]].join(' ')) }));
    const K0 = moi.cle + (o.vers ? '|' + (o.cle || o.vers.email.toLowerCase()) : ''); // un brouillon par prospect ou par document
    const B = () => D[K0] || (D[K0] = vierge());
    if (o.vers) { const b = B(); if (!b.a.length) b.a.push({ nom: o.vers.nom || '', email: o.vers.email.toLowerCase() }); if (o.objet && !b.objet) b.objet = o.objet; if (o.texte && !b.texte) b.texte = o.texte; if (o.fichiers) b.fich = [...o.fichiers]; }
    if (o.pour) { const p = G.find(y => y.cle === o.pour); if (p && !B().a.length) B().a.push(p); }
    const signature = [moi.nom, moi.fonction, 'EVIDENCIA Business Academy'].filter(Boolean);

    function raccorder() {
      onglet(0); titre.textContent = '✉ Raccorder ma boîte';
      if (!o.boite) return corps.replaceChildren(h('p', {}, 'Pour envoyer depuis ', h('b', {}, moi.adresse), ', raccordez votre boîte une seule fois dans l\'application EVIDENCIA, avec votre compte.'), h('a', { class: 'ecml-b plein', href: o.lien, target: '_blank', rel: 'noopener' }, 'Ouvrir l\'application EVIDENCIA'));
      const m = h('input', { type: 'password', autocomplete: 'off', id: 'ecml-mdp' }), er = h('p', { class: 'ecml-er', role: 'alert' }), b = h('button', { type: 'submit', class: 'ecml-b plein' }, 'Raccorder ma boîte');
      corps.replaceChildren(h('form', { onsubmit: async e => { e.preventDefault(); if (b.disabled) return; if (!m.value) { er.textContent = 'Saisissez le mot de passe de votre boîte e-mail.'; return; } b.disabled = true; er.textContent = ''; b.textContent = 'Vérification…';
        try { await o.boite(m.value); m.value = ''; moi.pret = true; o.toast('Votre boîte ' + moi.adresse + ' est raccordée.'); ecrire(); } catch (z) { er.textContent = '⚠ ' + (z.message || z); b.disabled = false; b.textContent = 'Raccorder ma boîte'; } } },
        h('p', {}, 'À faire une seule fois. Vos e-mails partiront de ', h('b', {}, moi.adresse), ' et les réponses arriveront dans votre boîte.'), h('label', { for: 'ecml-mdp' }, 'Mot de passe de votre boîte e-mail'), m, h('p', { class: 'ecml-n' }, 'C\'est le mot de passe de la boîte e-mail, pas celui de l\'application. Il est gardé chiffré et ne sert qu\'à envoyer vos e-mails.'), er, b)); m.focus();
    }

    function champ(cle, lib) { // destinataires : étiquettes à cliquer, recherche dans le Répertoire, ou adresse saisie
      const L = B()[cle], z = h('div', { class: 'ecml-et' }), inp = h('input', { type: 'text', id: 'ecml-' + cle, placeholder: cle === 'cc' ? 'N\'importe quelle adresse e-mail, ou un nom' : 'Nom, entreprise ou adresse', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), pr = h('div', { class: 'ecml-pr' }), er = h('small', { class: 'ecml-er' });
      const pris = p => [...B().a, ...B().cc].some(y => y.email === p.email);
      const ajouter = p => { if (!pris(p)) L.push(p); inp.value = ''; er.textContent = ''; maj(); inp.focus(); };
      const adr = () => { const l = inp.value.replace(/[^<>;,]*<([^<>]*)>/g, ' $1 ').split(/[;,\s]+/).filter(Boolean); return l.every(x => OK.test(x)) ? [...new Set(l.map(x => x.toLowerCase()))] : null; }; // une ou plusieurs adresses, même absentes du CRM ; null si l'une n'est pas valable
      const saisi = () => { const l = adr(); if (!l) return false; l.forEach(e => ajouter(G.find(p => p.email === e) || { nom: '', email: e })); return true; };
      function maj() {
        if (!inp.isConnected && inp.parentNode !== z) z.append(inp); z.querySelectorAll('.ecml-e').forEach(x => x.remove()); inp.before(...L.map(p => h('span', { class: 'ecml-e' }, h('b', {}, p.nom || p.email), p.nom ? h('small', {}, p.email) : null, h('button', { type: 'button', 'aria-label': 'Retirer ' + (p.nom || p.email), onclick: () => { L.splice(L.indexOf(p), 1); maj(); } }, '✕'))));
        const m = sans(inp.value.replace(/^@/, '')).split(/\s+/).filter(Boolean), l = m.length ? G.filter(p => m.every(k => p.q.includes(k)) && !pris(p)).slice(0, 8) : cle === 'a' ? G.filter(p => p.cat === 'equipe' && !pris(p)) : [];
        pr.className = 'ecml-pr' + (m.length ? ' liste' : ''); pr.replaceChildren(...l.map(p => m.length ? h('button', { type: 'button', onclick: () => ajouter(p) }, h('b', {}, p.nom), h('span', {}, [CAT[p.cat], p.entreprise].filter(Boolean).join(' · ')), h('small', {}, p.email)) : h('button', { type: 'button', class: 'ecml-tag', title: p.nom + ' · ' + p.email, onclick: () => ajouter(p) }, '@' + prenom(p.nom))));
        const nv = m.length ? (adr() || []).filter(e => !l.some(p => p.email === e)) : []; if (nv.length) pr.prepend(h('button', { type: 'button', onclick: () => { saisi(); } }, h('b', {}, '+ Ajouter ' + nv.join(', ')), h('small', {}, 'ou touche Entrée')));
        else if (m.length && !l.length) pr.append(h('p', { class: 'ecml-n' }, 'Aucun contact avec une adresse e-mail à ce nom. Vous pouvez saisir l\'adresse complète.'));
      }
      inp.addEventListener('input', () => { er.textContent = ''; /[;,]$/.test(inp.value) ? saisi() || maj() : maj(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const p = pr.querySelector('.liste > button, button'); if (!saisi() && pr.classList.contains('liste') && p) p.click(); } else if (e.key === 'Backspace' && !inp.value && L.length) { L.pop(); maj(); } });
      maj(); return { n: h('div', { class: 'ecml-l' }, h('label', { for: 'ecml-' + cle }, lib), z, er, pr), valider: () => { const ok = saisi(); er.textContent = ok ? '' : '« ' + inp.value.trim() + ' » n\'est pas une adresse : choisissez un contact ou effacez.'; if (!ok) inp.focus(); return ok; } };
    }

    function ecrire() {
      if (!moi.pret) return raccorder(); onglet(0); titre.textContent = '✉ Nouvel e-mail'; const b = B();
      const A = champ('a', 'À'), K = champ('cc', 'Copie (Cc), facultatif');
      const ob = h('input', { type: 'text', id: 'ecml-ob', maxlength: '250' }), tx = h('textarea', { id: 'ecml-tx', rows: '9', maxlength: '20000', placeholder: 'Écrivez votre message, ou cliquez sur 🎤 Dicter et parlez.' }), er = h('p', { class: 'ecml-er', role: 'alert' });
      ob.value = b.objet; tx.value = b.texte; ob.oninput = () => { b.objet = ob.value; }; tx.addEventListener('input', () => { b.texte = tx.value; });
      const bd = h('button', { type: 'button', class: 'ecml-b' }), et = h('p', { class: 'ecml-dict', role: 'status' }); dic = dictee(tx, bd, et);
      const zf = h('div', { class: 'ecml-pj' }), fi = h('input', { type: 'file', multiple: true, hidden: true });
      const majF = () => zf.replaceChildren(...b.fich.map(f => h('span', { class: 'ecml-e' }, VGN.noeud(VGN.fichier(f)), h('b', {}, f.name), h('small', {}, poids(f.size)), h('button', { type: 'button', class: 'pj-s', 'aria-label': 'Supprimer ' + f.name, onclick: () => { b.fich.splice(b.fich.indexOf(f), 1); majF(); } }, 'Supprimer'))));
      const joindre = l => { er.textContent = ''; for (const f of l) { if (!f.size) { er.textContent = '« ' + f.name + ' » est vide.'; continue; } if (b.fich.length >= NB) { er.textContent = NB + ' pièces jointes au maximum.'; break; } if (b.fich.reduce((s, y) => s + y.size, f.size) > MAX) { er.textContent = '« ' + f.name + ' » non ajouté : 10 Mo au maximum au total.'; continue; } b.fich.push(f); } majF(); };
      fi.onchange = () => { joindre([...fi.files]); fi.value = ''; }; majF();
      const suite = () => { if (!A.valider() || !K.valider()) return; er.textContent = !b.a.length ? 'Choisissez au moins un destinataire.' : b.a.length + b.cc.length > 15 ? '15 destinataires au maximum.' : !b.objet.trim() ? 'Ajoutez un objet.' : !b.texte.trim() ? 'Écrivez ou dictez votre message.' : ''; if (er.textContent) return; relire(); };
      const f = h('div', { class: 'ecml-w' }, h('p', { class: 'ecml-de' }, 'De : ', h('b', {}, moi.nom), ' · ' + moi.adresse), moi.cle === 'direction' ? null : h('p', { class: 'ecml-n' }, h('button', { type: 'button', class: 'ecml-b', onclick: () => raccorder() }, '🔑 Ressaisir le mot de passe de ma boîte')), A.n, K.n, h('div', { class: 'ecml-l' }, h('label', { for: 'ecml-ob' }, 'Objet'), ob), h('div', { class: 'ecml-l' }, h('label', { for: 'ecml-tx' }, 'Message'), tx), et, zf, fi, er,
        h('div', { class: 'ecml-ft' }, bd, h('button', { type: 'button', class: 'ecml-b', onclick: () => fi.click() }, '📎 Joindre'), h('button', { type: 'button', class: 'ecml-b plein', onclick: suite }, 'Relire avant l\'envoi →')));
      f.addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); }); f.addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); joindre([...e.dataTransfer.files]); } });
      tx.addEventListener('paste', e => { const l = [...(e.clipboardData?.files || [])]; if (l.length) { e.preventDefault(); joindre(l); } });
      corps.replaceChildren(f); (b.a.length ? b.objet ? tx : ob : document.getElementById('ecml-a')).focus();
    }

    async function relire() {
      dic?.arreter(); dic = null; titre.textContent = '✋ Confirmer l\'envoi'; const b = B(), noms = l => l.map(p => h('div', {}, h('b', {}, p.nom || p.email), p.nom ? ' · ' + p.email : ''));
      const dj = h('div', { role: 'status' }, h('p', { class: 'ecml-n' }, 'Vérification de vos envois récents…')), er = h('p', { class: 'ecml-er', role: 'alert' }), cb = h('input', { type: 'checkbox', disabled: true }), lib = h('span', {}, 'J\'ai vérifié les destinataires et je confirme l\'envoi.'), cp = h('input', { type: 'checkbox' }), go = h('button', { type: 'button', class: 'ecml-b plein', 'data-dsrv': '1', disabled: true }, 'Confirmer l\'envoi'), rt = h('button', { type: 'button', class: 'ecml-b', onclick: () => ecrire() }, '← Modifier');
      cp.checked = b.copie; cp.onchange = () => { b.copie = cp.checked; }; cb.onchange = () => { go.disabled = !cb.checked; };
      corps.replaceChildren(h('div', { class: 'ecml-w' }, h('dl', {}, h('dt', {}, 'De'), h('dd', {}, h('b', {}, moi.nom), ' · ' + moi.adresse), h('dt', {}, 'À'), h('dd', {}, noms(b.a)), ...(b.cc.length ? [h('dt', {}, 'Copie'), h('dd', {}, noms(b.cc))] : []), h('dt', {}, 'Objet'), h('dd', {}, b.objet), ...(b.fich.length ? [h('dt', {}, 'Joint'), h('dd', {}, b.fich.map(f => h('div', { class: 'vgn-l' }, VGN.noeud(VGN.fichier(f)), f.name + ' · ' + poids(f.size))))] : [])),
        h('div', { class: 'ecml-ap' }, b.texte, h('div', { class: 'ecml-si' }, h('b', {}, signature[0]), signature.slice(1).map(s => h('div', {}, s)))), dj, h('label', { class: 'ecml-k' }, cp, 'Recevoir une copie dans ma boîte'), h('label', { class: 'ecml-k' }, cb, lib), er, h('div', { class: 'ecml-ft' }, rt, go)));
      go.onclick = async () => {
        if (go.disabled || occupe) return; occupe = true; go.disabled = cb.disabled = rt.disabled = true; er.textContent = '';
        try {
          const pj = []; for (const [i, f] of b.fich.entries()) { go.textContent = 'Pièce ' + (i + 1) + ' sur ' + b.fich.length + '…'; const d = await lire(f), n = Math.ceil(d.length / MORCEAU); let k = 0, fait = 0;
            // petits morceaux, trois à la fois, chacun essayé trois fois ; (ref, i, n) est unique : une reprise ne double rien
            await Promise.all([0, 1, 2].map(async () => { while (k < n) { const m = k++; for (let e = 1; ; e++) try { await o.appel('piece', { ref: b.ref, i, n: m, part: d.slice(m * MORCEAU, (m + 1) * MORCEAU) }); break; } catch (x) { if (e >= 3) { k = n; throw x; } await new Promise(z => setTimeout(z, 700 * e)); }
              go.textContent = 'Pièce ' + (i + 1) + ' sur ' + b.fich.length + ' · ' + Math.round(100 * ++fait / n) + ' %'; } })); pj.push({ i, n, nom: f.name.slice(0, 200), type: (f.type || 'application/octet-stream').slice(0, 120), taille: f.size }); }
          go.textContent = 'Envoi…'; const r = await o.appel('envoyer', { ref: b.ref, a: b.a.map(p => p.email), cc: b.cc.map(p => p.email), copie: b.copie, objet: b.objet.trim(), texte: b.texte.trim(), pj });
          occupe = false; D[K0] = vierge(); suivre(r.id);
        } catch (e) { occupe = false; er.textContent = '⚠ Envoi non confirmé : ' + (e.message || e) + '. Votre texte est gardé ; réessayer ne crée pas de doublon.'; go.textContent = 'Réessayer'; go.disabled = cb.disabled = rt.disabled = false; }
      };
      let l = null; try { l = await o.appel('liste', {}); } catch (e) {}
      if (!dj.isConnected) return; const dest = b.a.map(p => p.email), rec = (l || []).filter(m => m.statut !== 'erreur' && Date.now() - Date.parse(m.cree) < 864e5 && m.a.some(e => dest.includes(e))), p = rec.find(m => sans(m.objet) === sans(b.objet.trim())) || rec[0];
      dj.replaceChildren(!l ? h('p', { class: 'ecml-av' }, '⚠ Vos envois récents n\'ont pas pu être vérifiés.') : p ? h('p', { class: 'ecml-av' }, '⚠ Vous avez déjà écrit à ' + p.a.filter(e => dest.includes(e)).join(', ') + ' le ' + quand(p.cree) + ' : « ' + p.objet + ' ». Voulez-vous envoyer à nouveau ?') : '');
      if (p) lib.textContent = 'J\'ai vérifié les destinataires et je confirme ce nouvel envoi.'; cb.disabled = false;
    }

    async function suivre(id) {
      titre.textContent = '✉ Envoi en cours'; const z = h('p', { class: 'ecml-gr', role: 'status' }, '⏳ Votre e-mail part…'); corps.replaceChildren(h('div', { class: 'ecml-w' }, z, h('div', { class: 'ecml-ft' }, h('button', { type: 'button', class: 'ecml-b', onclick: () => liste() }, 'Voir mes e-mails'), h('button', { type: 'button', class: 'ecml-b plein', onclick: fermer }, 'Fermer'))));
      for (let i = 0; i < 25; i++) { await new Promise(r => setTimeout(r, i < 8 ? 1500 : 3000)); let m = null; try { m = (await o.appel('liste', {})).find(y => y.id === id); } catch (e) {}
        if (m && m.statut === 'envoye') { if (o.vers && o.envoye && m.a.includes(o.vers.email.toLowerCase())) o.envoye(m); z.textContent = '✅ E-mail envoyé à ' + m.a.join(', ') + '.'; titre.textContent = '✉ E-mail envoyé'; if (!z.isConnected) o.toast('✅ E-mail « ' + m.objet + ' » envoyé.'); return; }
        if (m && m.statut === 'erreur') { z.textContent = '⚠ E-mail non envoyé : ' + m.erreur + '. Il est gardé dans « Mes e-mails », où vous pouvez réessayer.'; titre.textContent = '✉ E-mail non envoyé'; if (!z.isConnected) o.toast('⚠ E-mail « ' + m.objet + ' » non envoyé : voir Mes e-mails.'); return; } }
      z.textContent = '⏳ L\'envoi prend plus de temps que prévu. Vérifiez son état dans « Mes e-mails » avant de le renvoyer.';
    }

    async function liste() {
      onglet(1); titre.textContent = '✉ Mes e-mails'; corps.replaceChildren(h('p', { class: 'ecml-n' }, 'Chargement…')); let l; try { l = await o.appel('liste', {}); } catch (e) { corps.replaceChildren(h('p', { class: 'ecml-er' }, '⚠ ' + (e.message || e))); return; }
      if (!bL.classList.contains('on')) return; const E = { envoye: ['ok', 'Envoyé'], erreur: ['ko', 'Non envoyé'], attente: ['', 'En attente'], envoi: ['', 'En cours'], incertain: ['ko', 'À vérifier'] };
      if (!l.length) return corps.replaceChildren(h('p', { class: 'ecml-n' }, 'Aucun e-mail envoyé depuis la messagerie pour l\'instant.'));
      corps.replaceChildren(h('div', { class: 'ecml-w' }, l.map(m => { const s = E[m.statut] || ['', m.statut], er = h('small', { class: 'ecml-er' }), vieux = m.statut === 'attente' && Date.now() - Date.parse(m.cree) > 9e4;
        return h('details', { class: 'ecml-m' }, h('summary', {}, h('span', { class: 'ecml-s ' + s[0] }, s[1]), h('b', {}, m.objet), h('small', {}, 'À ' + m.a.join(', ') + ' · ' + quand(m.envoye || m.cree))), m.cc.length ? h('p', { class: 'ecml-n' }, 'Copie : ' + m.cc.join(', ')) : null, h('div', { class: 'ecml-ap' }, m.texte), m.pj.length ? h('p', { class: 'ecml-n' }, '📎 ' + m.pj.map(f => f.nom).join(', ')) : null,
          m.statut === 'erreur' ? h('div', {}, h('p', { class: 'ecml-er' }, m.erreur), /mot de passe/.test(m.erreur || '') && moi.cle !== 'direction' ? h('button', { type: 'button', class: 'ecml-b', onclick: () => raccorder() }, '🔑 Ressaisir le mot de passe de ma boîte') : null) : m.statut === 'incertain' ? h('p', { class: 'ecml-er' }, 'Le serveur n\'a pas confirmé. Regardez si la copie est arrivée dans votre boîte avant d\'écrire à nouveau.') : null,
          m.statut === 'erreur' || vieux ? h('button', { type: 'button', class: 'ecml-b', 'data-dsrv': '1', onclick: async e => { e.target.disabled = true; try { await o.appel('relancer', { id: m.id }); suivre(m.id); } catch (z) { er.textContent = '⚠ ' + (z.message || z); e.target.disabled = false; } } }, '↻ Réessayer l\'envoi') : null, er); })));
    }
    bN.onclick = () => { if (!occupe) ecrire(); }; bL.onclick = () => { if (!occupe) liste(); }; ecrire();
  }
  return { ouvrir, _: { ponctuer, coller } };
})();
