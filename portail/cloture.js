/* Dossier de clôture d'une session (27/12/2026, demande de la direction).
   Même fichier dans l'application de la direction et dans celle de l'équipe : le rapport final et la feuille de présence
   avec le cachet de l'école (cachet seul), prêts à transmettre au partenaire par une personne. Aucun envoi d'ici.
   Une feuille n'est cachetée que si la liste est sûre, ou si une personne l'a vérifiée. Le cachet reste dans la base, jamais dans ce fichier. */
window.EVIDENCIA_CLOTURE = (() => {
  const pl = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const cle = s => pl(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
  const maj = s => pl(s).toLocaleUpperCase('fr');
  function dist(a, b) { // Levenshtein
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = n; }
    return p[b.length];
  }
  const jourLib = (iso, court) => new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', court ? { weekday: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const jma = iso => iso.split('-').reverse().join('/');
  function periode(a, b) {
    if (!b || a === b) return 'Le ' + jourLib(a);
    const x = new Date(a + 'T12:00:00Z'), y = new Date(b + 'T12:00:00Z'), o = x.getUTCFullYear() !== y.getUTCFullYear() ? { day: 'numeric', month: 'long', year: 'numeric' } : x.getUTCMonth() !== y.getUTCMonth() ? { day: 'numeric', month: 'long' } : { day: 'numeric' };
    return 'Du ' + x.toLocaleDateString('fr-FR', { ...o, timeZone: 'UTC' }) + ' au ' + jourLib(b);
  }
  function parties(s) {
    let t = String(s.titre || '').replace(/\s+/g, ' ').trim(), interv = '', groupe = '';
    const cli = cle(s.client);
    // 1. préfixe « Partenaire | » ou « Partenaire : » (déjà dans la case Partenaire et le logo)
    const m0 = t.match(/^([^|:]{2,40}?)\s*[|]\s*/);
    if (m0 && cli && (cle(m0[1]) === cli || cle(m0[1]).includes(cli) || cli.includes(cle(m0[1])))) t = t.slice(m0[0].length);
    // 2. segment « | Dr. X & M. Y » (intervenants après une barre)
    t = t.replace(/\s*\|\s*(Dr|Mme|Mr|M)\.?\s[^|]*$/i, m => { interv = interv || m.replace(/^\s*\|\s*/, '').trim(); return ''; });
    // 3. « (Intervention de Mme X) », « ( M.Fethi FERHANE) », « – Intervention de M. X »
    t = t.replace(/\(\s*(?:intervention\s+de\s+)?((?:Mme|Mr|Dr|M)(?:\.\s*|\s+)[^)]*)\)/gi, (m, n) => { interv = interv || n.trim(); return ''; });
    t = t.replace(/\(\s*intervention\s+de\s+([^)]*)\)/gi, (m, n) => { interv = interv || n.trim(); return ''; });
    t = t.replace(/\s*[–—-]\s*intervention\s+de\s+(.*)$/i, (m, n) => { interv = interv || n.trim(); return ''; });
    // 4. « Formation : » / « Conférence : » en tête (le type est déjà affiché)
    t = t.replace(/^\s*(formation|conf[ée]rence)\s*:\s*/i, '');
    // 5. « – Groupe 1 » en fin d'intitulé : déplacé dans les informations de la feuille
    t = t.replace(/\s*[–—-]\s*(groupe\s*\d+[a-z]?)\s*$/i, (m, g) => { groupe = g.replace(/^g/, 'G').replace(/\s+/, ' '); return ''; });
    t = t.replace(/\s*:\s*/g, ' : ').replace(/\s+([,)])/g, '$1').replace(/\(\s+/g, '(').replace(/\s{2,}/g, ' ').replace(/[\s|–—:-]+$/, '').trim();
    return { titre: t || String(s.titre || '').trim(), groupe, interv: interv.replace(/^M\.(?=\S)/, 'M. ').replace(/\s{2,}/g, ' ') };
  }
  function intitule(s) { const p = parties(s), conf = /conf[ée]rence/i.test(String(s.titre || '').slice(0, 60)); return { ...p, libelle: (conf ? 'Conférence : ' : 'Formation : ') + p.titre }; }
  const client = s => pl(s.client).split(' ').map(w => /^[a-zà-ÿ]/.test(w) && w === w.toLowerCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w).join(' ');
  // La civilité vient du titre quand il nomme la même personne que la fiche ; le nom de famille s'écrit en majuscules.
  function intervenant(s) {
    const f = pl(s.formateur), i = pl(parties(s).interv).replace(/^(Dr|Mme|Mr|M)\.?\s*/i, (m, c) => ({ dr: 'Dr ', mme: 'Mme ', mr: 'M. ', m: 'M. ' })[c.toLowerCase()]), n = !f || cle(i).includes(cle(f)) ? i || f : f;
    return n ? n.replace(/(\S+)$/, x => x.toLocaleUpperCase('fr')) : 'À préciser';
  }
  // Journées de la session, numérotées comme les codes du jour. Vendredi et samedi ne comptent que s'ils portent une signature ou si la session s'y tient seule.
  function journees(s, P) {
    const L = [], d = new Date(s.debut + 'T12:00:00Z'), f = new Date((s.fin || s.debut) + 'T12:00:00Z');
    for (let i = 1; d <= f && i <= 31; i++) { L.push({ j: i, iso: d.toISOString().slice(0, 10), we: [5, 6].includes(d.getUTCDay()) }); d.setUTCDate(d.getUTCDate() + 1); }
    const sign = new Set(P.map(p => +p.jour)), G = L.filter(x => !x.we || sign.has(x.j));
    return G.length ? G : L;
  }
  const plusFrequent = L => { const m = new Map(); for (const x of L) if (x) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] || ''; };
  // Les signatures (P : jour, nom, prenom, poste) deviennent une ligne par personne ; ce qui demande un œil humain va dans « points ».
  function analyser(s, P) {
    const J = journees(s, P), form = cle(s.formateur), M = new Map(), ecartes = new Set(), points = [];
    for (const p of P) {
      const nom = maj(p.nom), prenom = pl(p.prenom); if (!nom && !prenom) continue;
      const k = cle(nom + ' ' + prenom).split(' ').sort().join(' ');
      if (/^(formateur|formatrice|intervenante?|animateur|animatrice)\b/.test(cle(p.poste)) || (form && k === form.split(' ').sort().join(' '))) { ecartes.add(prenom + ' ' + nom); continue; }
      const x = M.get(k) || M.set(k, { noms: [], prenoms: [], postes: [], jours: new Set(), n: 0 }).get(k);
      x.noms.push(nom); x.prenoms.push(prenom); x.postes.push(pl(p.poste)); x.jours.add(+p.jour); x.n++;
    }
    let L = [...M.entries()].map(([k, x]) => ({ k, nom: plusFrequent(x.noms), prenom: plusFrequent(x.prenoms), poste: plusFrequent(x.postes), jours: [...x.jours], n: x.n }));
    // Deux orthographes très proches = sans doute la même personne : on les réunit et on demande de vérifier.
    L.sort((a, b) => b.n - a.n);
    const R = [];
    for (const x of L) {
      const y = R.find(r => Math.min(r.k.length, x.k.length) > 6 && Math.min(dist(r.k, x.k), dist(cle(r.nom + r.prenom), cle(x.nom + x.prenom))) <= 2);
      if (!y) { R.push(x); continue; }
      points.push({ t: 'nom', x: `« ${x.prenom} ${x.nom} » et « ${y.prenom} ${y.nom} » : sans doute la même personne. L'orthographe retenue est ${y.prenom} ${y.nom}.` });
      y.jours = [...new Set([...y.jours, ...x.jours])]; y.poste = y.poste || x.poste;
    }
    L = R.map(({ nom, prenom, poste, jours }) => ({ nom, prenom, poste, jours: jours.filter(j => J.some(d => d.j === j)).sort((a, b) => a - b) }));
    trier(L);
    if (!L.length) points.push({ t: 'vide', x: 'Aucune signature en ligne pour cette session. Saisissez la liste à partir de la feuille papier signée.' });
    else {
      const sans = J.filter(d => !L.some(x => x.jours.includes(d.j)));
      for (const d of sans) points.push({ t: 'jour', x: `Aucune signature en ligne le ${jourLib(d.iso, true)} ${jma(d.iso)}. Cochez les présents d'après la feuille papier signée.` });
      for (const x of L) { const m = J.filter(d => !sans.includes(d) && !x.jours.includes(d.j)); if (m.length) points.push({ t: 'absent', x: `${x.prenom} ${x.nom} n'a pas signé le ${m.map(d => jma(d.iso)).join(' et le ')}. Absence réelle ou oubli ?` }); }
      const nb = parseInt(s.nbapp, 10); if (nb > 0 && nb !== L.length) points.push({ t: 'nombre', x: `${nb} apprenants sont prévus dans la fiche, ${L.length} ont signé.` });
    }
    return { J, L, points, ecartes: [...ecartes], n: P.length };
  }
  const trier = L => L.sort((a, b) => (a.nom + ' ' + a.prenom).localeCompare(b.nom + ' ' + b.prenom, 'fr'));
  // Une liste enregistrée vient de la base : on n'en garde que ce qui est attendu.
  function lireListe(v) {
    const L = v && v.data && Array.isArray(v.data.L) ? v.data.L : null; if (!L) return null;
    return trier(L.slice(0, 300).map(x => ({ nom: maj(x.nom).slice(0, 80), prenom: pl(x.prenom).slice(0, 80), poste: pl(x.poste).slice(0, 120), jours: (Array.isArray(x.jours) ? x.jours : []).map(Number).filter(j => j >= 1 && j <= 31) })).filter(x => x.nom || x.prenom));
  }
  function etat(s, P, v) {
    const a = analyser(s, P), L = lireListe(v);
    if (L && L.length) return { ...a, L, papier: !!v.data.papier, st: P.length > (+v.n || 0) ? 'revoir' : 'ok', valide: v };
    return { ...a, papier: false, st: a.points.length ? 'verifier' : 'ok', valide: null };
  }

  // ---------- Le PDF, A4 paysage, texte net ----------
  const net = s => String(s ?? '').normalize('NFC').replace(/[\u202f\u2009]/g, '\u00a0').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\u2026/g, '...').replace(/[^\n\x20-\x7e\xa0-\xffŒœŸ€]/g, '');
  const image = url => new Promise(ok => { if (!url) return ok(null); const i = new Image(); i.onload = () => { try { const w = i.naturalWidth || 400, h = i.naturalHeight || 200, z = Math.min(3, 900 / w), c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok({ d: c.toDataURL('image/png'), r: c.width / c.height }); } catch (e) { ok(null); } }; i.onerror = () => ok(null); i.src = url; });
  async function pdf(A, s, e, cachet) {
    const [x, evi, cli, sceau] = [await A.jsPDF(), await image(A.logoEvi), await image(A.logoClient(s)), await image('data:image/png;base64,' + cachet)];
    if (!sceau) throw new Error('cachet illisible');
    const N = '#072F61', B = '#1F5FA8', C = '#38B6FF', G = 15, D = 282, police = (g, t, c) => { x.setFont('N', g ? 'bold' : 'normal'); x.setFontSize(t); x.setTextColor(c || N); };
    const T = (t, X, Y, o = {}) => { police(o.g, o.t || 10, o.c); x.text(net(t), X, Y, { align: o.a || 'left' }); };
    const tient = (t, l, z, g) => { police(g, z); let u = net(t); if (x.getTextWidth(u) <= l) return u; while (u.length > 1 && x.getTextWidth(u + '...') > l) u = u.slice(0, -1); return u.trim() + '...'; };
    const taille = (t, l, z, min, g) => { police(g, z); while (z > min && x.getTextWidth(net(t)) > l) { z -= .25; x.setFontSize(z); } return z; };
    const pose = (i, X, Y, l, h, a) => { if (!i) return; let w = l, k = l / i.r; if (k > h) { k = h; w = h * i.r; } x.addImage(i.d, 'PNG', a === 'd' ? X + l - w : a === 'c' ? X + (l - w) / 2 : X, Y + (h - k) / 2, w, k, undefined, 'FAST'); };
    const p = intitule(s), J = e.J, L = e.L, fem = /^(mme|mlle)\b/i.test(pl(s.formateur)) || /\bMme\b/.test(s.titre || '');
    const n = L.length, HL = n <= 9 ? 8.6 : n <= 12 ? 6.8 : 7, pages = [];
    if (n <= 12) pages.push(n); else { let q = n - Math.min(15, n - 4); pages.push(n - q); while (q > 15) { const k = Math.min(19, q - 5); pages.push(k); q -= k; } pages.push(q); } // la page du cachet porte toujours des noms
    x.setProperties({ title: 'Feuille de présence - ' + net(client(s)) + ' - ' + net(p.titre), author: 'EVIDENCIA Business Academy' });
    const lT = 20, lJ = Math.min(38, 120 / J.length), reste = D - G - 11 - lT - lJ * J.length, lNom = reste * .54, X = [G, G + 11, G + 11 + lNom, G + 11 + reste];
    let y;
    const tete = premiere => {
      pose(evi, G, 10, 58, 13); pose(cli, D - 58, 8, 58, 17, 'd');
      T('Feuille de présence', 148.5, 19, { t: 23, g: 1, a: 'center' }); T('Organisme de formation agréé · N° 39/2022', G, 27, { t: 7.8, c: B, g: 1 });
      x.setDrawColor(N); x.setLineWidth(.6); x.line(G, 30, D, 30); y = 35;
      if (premiere) {
        const z = taille(p.libelle, D - G, 14, 9, 1); T(p.libelle, 148.5, 38, { t: z, g: 1, c: B, a: 'center' });
        const I = [['Partenaire', client(s)], [fem ? 'Intervenante' : 'Intervenant', intervenant(s)], ['Dates', periode(s.debut, s.fin)], ['Durée', J.length + ' jour' + (J.length > 1 ? 's' : '')], [p.groupe || 'Participants', n + ' participant' + (n > 1 ? 's' : '')]], W = [55, 66, 72, 27, 35]; let X0 = G;
        I.forEach(([a, b], i) => { x.setFillColor('#EAF6FF'); x.roundedRect(X0, 43, W[i], 13, 2, 2, 'F'); T(a, X0 + 3, 47.6, { t: 8, c: '#4A6388', g: 1 }); const z = taille(b, W[i] - 6, 10.5, 7, 1); T(tient(b, W[i] - 6, z, 1), X0 + 3, 53, { t: z, g: 1 }); X0 += W[i] + 3; });
        y = 60;
      }
      x.setFillColor(N); x.rect(G, y, D - G, 11, 'F'); T('N°', G + 5.5, y + 6.8, { g: 1, c: '#FFFFFF', a: 'center' }); T('Nom et prénom', X[1] + 3, y + 6.8, { g: 1, c: '#FFFFFF' }); T('Fonction', X[2] + 3, y + 6.8, { g: 1, c: '#FFFFFF' }); T('Total', D - lT / 2, y + 6.8, { g: 1, c: '#FFFFFF', a: 'center' });
      J.forEach((d, i) => { const a = X[3] + i * lJ; x.setFillColor(B); x.rect(a + .2, y, lJ - .4, 11, 'F'); T('Jour ' + (i + 1), a + lJ / 2, y + 4.6, { g: 1, c: '#FFFFFF', a: 'center', t: lJ < 14 ? 7 : 10 }); const l = lJ >= 30 ? jourLib(d.iso, true).replace(/^./, c => c.toUpperCase()) + ' ' + jma(d.iso) : lJ >= 19 ? jma(d.iso) : jma(d.iso).slice(0, 5); T(l, a + lJ / 2, y + 9, { c: '#FFFFFF', a: 'center', t: lJ < 14 ? 6.5 : lJ < 34 ? 7.6 : 8.4 }); });
      y += 11;
    };
    tete(true); let dansPage = 0;
    L.forEach((l, i) => {
      if (dansPage >= pages[0]) { x.addPage('a4', 'landscape'); tete(false); dansPage = 0; pages.shift(); }
      const m = y + HL / 2 + 1.3; T(String(i + 1).padStart(2, '0'), G + 5.5, m, { g: 1, c: B, a: 'center' });
      const nomC = l.nom + ' ' + l.prenom, z = taille(nomC, lNom - 5, 10.8, 7.5, 1), coupe = tient(nomC, lNom - 5, z, 1); T(coupe, X[1] + 3, m, { t: z, g: 1 });
      const lf = X[3] - X[2] - 5, zf = taille(l.poste, lf, 9.8, 7.2); T(tient(l.poste, lf, zf), X[2] + 3, m, { t: zf });
      J.forEach((d, k) => { const a = X[3] + k * lJ + lJ / 2, ok = l.jours.includes(d.j);
        if (!ok) return T(lJ < 14 ? 'Abs.' : 'Absent', a, m, { a: 'center', c: '#8A94A6', t: lJ < 14 ? 7 : 9.5 });
        const large = lJ >= 20, r = 2.1, cx = large ? a - 8.2 : a, cy = m - 1.3; x.setFillColor(B); x.circle(cx, cy, r, 'F'); x.setDrawColor('#FFFFFF'); x.setLineWidth(.5); x.line(cx - .95, cy + .1, cx - .25, cy + .8); x.line(cx - .25, cy + .8, cx + 1.05, cy - .7);
        if (large) T('Présent', cx + 3.3, m, { g: 1, t: 9.8 }); });
      T(J.filter(d => l.jours.includes(d.j)).length + ' / ' + J.length, D - lT / 2, m, { g: 1, a: 'center' });
      y += HL; x.setDrawColor('#BFD9F2'); x.setLineWidth(.25); x.line(G, y, D, y); dansPage++;
    });
    if (y > 154) { x.addPage('a4', 'landscape'); tete(false); }
    x.setFillColor(N); x.rect(G, y, D - G, 9, 'F'); T('Nombre de présents', G + 3, y + 5.8, { g: 1, c: '#FFFFFF' });
    let tot = 0; J.forEach((d, k) => { const c = L.filter(l => l.jours.includes(d.j)).length; tot += c; T(c + ' / ' + n, X[3] + k * lJ + lJ / 2, y + 5.8, { g: 1, c: '#FFFFFF', a: 'center', t: lJ < 14 ? 7.5 : 10 }); });
    T(Math.floor(100 * tot / (n * J.length || 1)) + ' %', D - lT / 2, y + 5.8, { g: 1, c: '#FFFFFF', a: 'center' });
    x.setDrawColor(B); x.setLineWidth(.3); x.roundedRect(D - 78, 163, 78, 38, 2, 2, 'S'); T("Cachet de l'école", D - 75, 169, { g: 1, t: 9 }); pose(sceau, D - 40, 164.5, 37, 35, 'c');
    const src = e.papier ? (e.n ? 'Liste établie à partir des feuilles de présence signées par les participants, en ligne et sur papier.' : 'Liste établie à partir de la feuille de présence papier signée par les participants.') : 'Liste établie à partir des feuilles de présence en ligne, signées chaque jour par les participants.';
    T(src, G, 193, { t: 8.6, c: '#3D4F6E' }); T('EVIDENCIA Business Academy · Réf. ' + (s.ref || s.id) + ' · Document établi le ' + jourLib(new Date().toISOString().slice(0, 10)), G, 198, { t: 8.6, c: '#3D4F6E' });
    const np = x.getNumberOfPages(); if (np > 1) for (let i = 1; i <= np; i++) { x.setPage(i); T('Page ' + i + ' / ' + np, G, 203, { t: 8, c: '#3D4F6E' }); }
    return x.output('blob');
  }
  const nomFichier = (A, s) => ('Feuille de présence - ' + client(s) + ' - ' + (intitule(s).titre + ' ').slice(0, 71).replace(/\s+\S*$/, '') + (intitule(s).groupe ? ' ' + intitule(s).groupe : '') + ' - ' + jma(s.fin || s.debut).replace(/\//g, '-') + '.pdf').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s{2,}/g, ' ');

  // ---------- Le bloc dans la fiche ----------
  function E(t, a, ...c) { const e = document.createElement(t); for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v; else e.setAttribute(k, v === true ? '' : v); } for (const x of c.flat(Infinity)) if (x != null && x !== false) e.append(x instanceof Node ? x : document.createTextNode(String(x))); return e; }
  const concernee = (s, mba) => !mba && !!s.debut && !['Annulée', 'Reportée'].includes(s.statut) && !/^(DEMO|TEST)/i.test(s.id || '');
  function terminee(s) { // le dernier jour à partir de 16 h (heure d'Alger), ou dès que la fiche est clôturée
    const d = new Date(Date.now() + 3600e3).toISOString(), f = s.fin || s.debut; return f < d.slice(0, 10) || (f === d.slice(0, 10) && (+d.slice(11, 13) >= 16 || s.statut === 'Clôturée'));
  }
  function bloc(A, s) {
    const z = E('section', { class: 'clo', 'aria-label': 'Dossier de clôture' }), corps = E('div', { class: 'clo-c' });
    z.append(E('div', { class: 'clo-h' }, E('b', {}, '📦 Dossier de clôture'), E('span', {}, 'à transmettre au partenaire')), corps);
    let P = null, v = null, err = '', edit = null, occupe = false;
    const btn = (t, f, c, off) => E('button', { type: 'button', class: A.cls + (c ? ' ' + c : ''), disabled: off || occupe, onclick: f }, t);
    const ligne = (st, lib, titre, txt, ...b) => E('div', { class: 'clo-l ' + st }, E('span', { class: 'clo-i', 'aria-hidden': 'true' }, st === 'ok' ? '✓' : st === 'bad' ? '!' : '…'), E('div', { class: 'clo-t' }, E('b', {}, titre), E('span', {}, txt)), E('span', { class: 'clo-e' }, lib), E('div', { class: 'clo-b' }, b));
    async function fabriquer(e) { const c = await A.cachet(s.id); if (!c) throw new Error('cachet indisponible'); return pdf(A, s, e, c); }
    async function agir(f) { if (occupe) return; occupe = true; dessiner(); try { await f(); } catch (e) { A.toast('Action impossible pour le moment : ' + (e && e.message || 'réessayez dans un instant')); } occupe = false; dessiner(); }
    const telecharger = e => agir(async () => { A.toast('Préparation de la feuille cachetée…'); await A.telecharger(await fabriquer(e), nomFichier(A, s)); });
    function dessiner() {
      if (edit) return;
      corps.replaceChildren();
      if (!terminee(s)) { corps.append(E('p', { class: 'clo-n' }, 'Le rapport final et la feuille de présence cachetée se trouveront ici à la fin de la session.')); return; }
      const r = A.rapport(s), e = P ? etat(s, P, v) : null;
      corps.append(ligne(r.st, r.lib, 'Rapport final', r.txt, r.voir ? btn('👁 Lire', r.voir) : null, r.telecharger ? btn('⬇ PDF', r.telecharger) : null, r.avis ? btn('Donner mon avis', r.avis, 'clo-p') : null));
      if (err) corps.append(ligne('bad', 'À relire', 'Feuille de présence cachetée', err, btn('Réessayer', charger)));
      else if (!e) corps.append(ligne('wait', 'Lecture…', 'Feuille de présence cachetée', 'Lecture des signatures en cours.'));
      else {
        const peut = A.peutValider(s), n = e.L.length, npart = n + ' participant' + (n > 1 ? 's' : '');
        if (e.st === 'ok') corps.append(ligne('ok', 'Cachetée', 'Feuille de présence cachetée', npart + (e.valide ? ' · liste vérifiée par ' + (pl(e.valide.par).replace(/^Dr\.? /, '').split(' ')[0] || 'la direction') + ' le ' + new Date(e.valide.le).toLocaleDateString('fr-FR') : ' · toutes les signatures sont complètes'), btn('⬇ PDF', () => telecharger(e)), peut ? btn('Corriger la liste', () => editer(e)) : null));
        else corps.append(ligne('bad', 'À vérifier', 'Feuille de présence cachetée', e.st === 'revoir' ? 'De nouvelles signatures sont arrivées depuis la vérification.' : e.points.length === 1 ? e.points[0].x : e.points.length + ' points à vérifier avant de poser le cachet.', peut ? btn('Vérifier la liste', () => editer(e), 'clo-p') : null));
        if (e.st === 'ok' && r.st === 'ok' && r.telecharger) corps.append(E('div', { class: 'clo-f' }, E('span', {}, 'Le dossier est prêt à transmettre.'), btn('⬇ Télécharger les deux documents', () => agir(async () => { const f = await fabriquer(e); await r.telecharger(); await A.telecharger(f, nomFichier(A, s)); }), 'clo-p')));
      }
    }
    function editer(e0) {
      const a = analyser(s, P), L = e0.L.map(x => ({ ...x, jours: [...x.jours] })), J = a.J; edit = true;
      const msg = E('p', { class: 'clo-m', role: 'status' });
      const fini = () => { edit = null; dessiner(); };
      const tab = E('tbody', {}), champ = (x, k, l) => E('input', { type: 'text', value: x[k], maxlength: k === 'poste' ? 120 : 80, 'aria-label': l, oninput: ev => { x[k] = ev.target.value; } });
      const rang = x => { const tr = E('tr', {}, E('td', {}, champ(x, 'nom', 'Nom')), E('td', {}, champ(x, 'prenom', 'Prénom')), E('td', {}, champ(x, 'poste', 'Fonction')), J.map((d, i) => E('td', { class: 'clo-j' }, E('input', { type: 'checkbox', checked: x.jours.includes(d.j), 'aria-label': 'Présent le jour ' + (i + 1), onchange: ev => { x.jours = ev.target.checked ? [...new Set([...x.jours, d.j])] : x.jours.filter(j => j !== d.j); } }))), E('td', {}, E('button', { type: 'button', class: 'clo-x', 'aria-label': 'Retirer cette ligne', title: 'Retirer cette ligne', onclick: () => { L.splice(L.indexOf(x), 1); tr.remove(); } }, '✕'))); return tr; };
      L.forEach(x => tab.append(rang(x)));
      const ajouter = () => { const x = { nom: '', prenom: '', poste: '', jours: J.map(d => d.j) }; L.push(x); const tr = rang(x); tab.append(tr); tr.querySelector('input').focus(); };
      if (!L.length) ajouter();
      const ok = E('button', { type: 'button', class: A.cls + ' clo-p', onclick: async () => {
        const F = L.map(x => ({ nom: maj(x.nom), prenom: pl(x.prenom), poste: pl(x.poste), jours: x.jours.filter(j => J.some(d => d.j === j)).sort((p, q) => p - q) })).filter(x => x.nom || x.prenom);
        const inc = F.find(x => !x.nom || !x.prenom), vides = F.find(x => !x.jours.length), dbl = F.find((x, i) => F.findIndex(y => cle(y.nom + ' ' + y.prenom) === cle(x.nom + ' ' + x.prenom)) !== i);
        if (!F.length) { msg.textContent = 'Ajoutez au moins un participant.'; return; }
        if (inc) { msg.textContent = 'Complétez le nom et le prénom de « ' + (inc.nom || inc.prenom) + ' ».'; return; }
        if (vides) { msg.textContent = vides.prenom + ' ' + vides.nom + ' n\'a aucun jour coché : cochez ses jours ou retirez la ligne.'; return; }
        if (dbl) { msg.textContent = dbl.prenom + ' ' + dbl.nom + ' figure deux fois : retirez une des deux lignes.'; return; }
        const signe = (x, j) => P.some(p => +p.jour === j && dist(cle(p.nom + ' ' + p.prenom), cle(x.nom + ' ' + x.prenom)) <= 2);
        ok.disabled = true; msg.textContent = 'Enregistrement…';
        try { v = await A.valider(s.id, { L: F, papier: F.some(x => x.jours.some(j => !signe(x, j))) }, P.length); A.toast('Liste vérifiée : la feuille est cachetée.'); fini(); }
        catch (er) { ok.disabled = false; msg.textContent = 'La liste n\'a pas pu être enregistrée. Réessayez dans un instant.'; }
      } }, 'Valider la liste et poser le cachet');
      corps.replaceChildren(E('div', { class: 'clo-ed' }, E('b', {}, 'Vérifier la liste des participants'),
        a.points.length ? E('ul', {}, a.points.map(p => E('li', {}, p.x))) : null,
        a.ecartes.length ? E('p', { class: 'clo-n' }, 'Non compté dans les participants, car signé comme intervenant : ' + a.ecartes.join(', ') + '.') : null,
        E('div', { class: 'clo-s' }, E('table', {}, E('thead', {}, E('tr', {}, ['Nom', 'Prénom', 'Fonction'].map(t => E('th', {}, t)), J.map((d, i) => E('th', { class: 'clo-j' }, 'J' + (i + 1), E('small', {}, jma(d.iso).slice(0, 5)))), E('th', {}))), tab)),
        E('div', { class: 'clo-b' }, E('button', { type: 'button', class: A.cls, onclick: ajouter }, '+ Ajouter un participant')), msg,
        E('div', { class: 'clo-b' }, ok, E('button', { type: 'button', class: A.cls, onclick: fini }, 'Annuler'))));
    }
    async function charger() { err = ''; P = null; dessiner(); if (!terminee(s)) return; try { [P, v] = await Promise.all([A.presences(s.id), A.lire(s.id)]); } catch (e) { P = null; err = 'Lecture impossible pour le moment.'; } if (A.libre) await A.libre(); dessiner(); }
    charger(); return z;
  }
  return { analyser, intitule, client, intervenant, etat, pdf, bloc, concernee, terminee, nomFichier, periode };
})();
