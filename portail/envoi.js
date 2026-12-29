// EVIDENCIA · envoi rapide (28/12/2026), partagé par l'application de l'équipe et celle de la direction.
// Une barre de visages en haut de chaque écran ; un clic, puis message, tâche ou notification, avec fichiers et vocal.
// Aucune donnée à part : tout part dans la Messagerie (p_messages, p_pj) et dans l'écran Tâches. Rien n'est jamais effacé d'ici.
window.EVR = (() => {
  let A = null, P = null, fini = null, seq = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const jour = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const finSem = () => jour((4 - new Date().getDay() + 7) % 7); // la semaine de travail finit le jeudi
  const fr = iso => iso ? iso.split('-').reverse().join('/') : '';
  const poids = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' Go' : n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
  const duree = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const NB = 20, MAX = 1900, DIRECT = 1048576, VOCAL = 4 * 1048576; // au-delà, le fichier va au stockage et non dans la base
 
  const ext = n => ((/\.([a-z0-9]{1,5})$/i.exec(n || '') || [])[1] || '').toLowerCase();
  const genre = f => { const t = f.type || '', e = ext(f.name || f.nom); return /^image\//.test(t) || /^(heic|heif)$/.test(e) ? 'image' : /^video\//.test(t) || /^(mov|mp4|m4v|webm|mkv|avi)$/.test(e) ? 'video' : /^audio\//.test(t) || /^(mp3|m4a|wav|ogg|aac)$/.test(e) ? 'audio' : 'doc'; };
  const ICO = { pdf: ['PDF', 'r'], doc: ['Word', 'b'], docx: ['Word', 'b'], xls: ['Excel', 'v'], xlsx: ['Excel', 'v'], csv: ['Tableau', 'v'], ppt: ['PowerPoint', 'o'], pptx: ['PowerPoint', 'o'], zip: ['ZIP', 'n'], rar: ['RAR', 'n'], txt: ['Texte', 'n'] };
  const icone = f => { const g = genre(f), i = ICO[ext(f.name || f.nom)] || [g === 'video' ? '🎬' : g === 'audio' ? '🎵' : g === 'image' ? '🖼' : (ext(f.name || f.nom) || 'fichier').toUpperCase(), 'n']; return `<span class="ev-ico ${i[1]}">${esc(i[0])}</span>`; };
  const lireData = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(new Error('« ' + f.name + ' » est illisible')); r.readAsDataURL(f); });

  // ---------- Aperçu et allègement ----------
  const toile = (src, l, h, max, q) => { const k = Math.min(1, max / Math.max(l, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(l * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height); return q ? c.toDataURL('image/jpeg', q) : c; };
  const image = f => createImageBitmap(f).catch(() => new Promise((ok, ko) => { lireData(f).then(d => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = d; }, ko); }));
  function videoDe(f) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(f); return v; }
  const vueVideo = f => new Promise((ok, ko) => {
    const v = videoDe(f), t = setTimeout(() => ko(new Error('délai')), 12000), fin = x => { clearTimeout(t); URL.revokeObjectURL(v.src); ok(x); };
    v.addEventListener('error', () => { clearTimeout(t); ko(new Error('format')); }); v.addEventListener('loadeddata', () => { v.currentTime = Math.min(1, (v.duration || 0) / 3); });
    v.addEventListener('seeked', () => { try { fin({ vig: toile(v, v.videoWidth, v.videoHeight, 480, .72), s: v.duration }); } catch (e) { ko(e); } }, { once: true });
  });
  // Une pièce : { f (fichier choisi), o (fichier à envoyer), vig (petite image), etat, pret (promesse) }
  function piece(f, chg) {
    const p = { n: ++seq, f, o: f, g: genre(f), vig: '', info: '', s: f.__duree || 0, occ: false, dep: null, chg }; chg = x => p.chg && p.chg(x);
    p.pret = (async () => {
      if (p.g === 'image') {
        const b = await image(f).catch(() => null); if (!b) { p.info = 'Aperçu impossible, le fichier part tel quel'; return; }
        const l = b.width || b.naturalWidth, h = b.height || b.naturalHeight; p.vig = toile(b, l, h, 480, .75); chg(p);
        if (!/gif|svg/.test(f.type) && (f.size > 1500000 || !/^image\/(jpeg|png|webp)$/.test(f.type))) { const n = await new Promise(ok => toile(b, l, h, 2560).toBlob(ok, 'image/jpeg', .86)); if (n && (n.size < f.size * .85 || !/^image\/(jpeg|png|webp)$/.test(f.type))) p.o = new File([n], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }); }
      } else if (p.g === 'video') {
        await vueVideo(f).then(x => { p.vig = x.vig; p.s = x.s; chg(p); }, () => {});
        if (f.size > 8 * 1048576 && A.video) {
          p.occ = true; p.pct = 0; chg(p);
          try { const go = await A.video(), n = go && await go(f, x => { const c = Math.round(x * 100); if (c !== p.pct) { p.pct = c; chg(p); } }); if (n && n.size < f.size * .85) p.o = new File([n], f.name.replace(/\.\w+$/, '') + '.mp4', { type: 'video/mp4' }); } catch (e) {}
          p.occ = false;
        }
      } else if (p.g === 'doc') {
        if (/^(doc|xls|ppt)$/.test(ext(f.name))) p.info = 'Ancien format Office : pas d\'aperçu, le fichier part tel quel';
        else if (window.APD && APD.peut(f.type, f.name) && f.size <= 60 * 1048576) { try { p.vig = await APD.mini('evr' + p.n, p.data = await lireData(f), f.type, f.name); } catch (e) { p.info = 'Aperçu impossible, le fichier part tel quel'; } }
      }
      chg(p);
    })().catch(() => {}).then(() => { p.fait = true; chg(p); });
    return p;
  }
  // Petite image enregistrée avec un gros fichier : JPEG, moins de 120 000 caractères
  async function vignette(p) { if (!p.vig) return null; try { const i = new Image(); await new Promise((ok, ko) => { i.onload = ok; i.onerror = ko; i.src = p.vig; }); const d = toile(i, i.naturalWidth, Math.min(i.naturalHeight, i.naturalWidth * 1.5), 340, .66); return d.length < 120000 ? d : null; } catch (e) { return null; } }
  const empreinte = async f => { try { if (f.size > 1e8) return null; return [...new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return null; } };
  // Prépare et dépose une pièce une seule fois ; « nb » = nombre d'exemplaires (un petit fichier est recopié, un gros est partagé)
  async function deposer(p, nb, dire) {
    await p.pret; if (p.dep) return p.dep; const o = p.o, base = { nom: o.name.slice(0, 200), type: (o.type || 'application/octet-stream').split(';')[0].slice(0, 120), taille: o.size };
    if (o.size <= (p.g === 'audio' ? VOCAL : DIRECT) / Math.max(1, nb)) return (p.dep = { ...base, data: await lireData(o), vignette: p.g === 'video' ? await vignette(p) : null });
    // Le même fichier déjà envoyé n'est pas rangé une seconde fois
    const e = await empreinte(p.f), d = e && A.deja ? await A.deja(e).catch(() => null) : null, r = d || await A.deposer(o, dire || (() => {}));
    return (p.dep = { ...base, poids: o.size, vignette: await vignette(p), empreinte: e, ...r });
  }

  // Grand aperçu
  function voir(p) {
    const f = p.o; if (p.g === 'doc') { if (window.APD && APD.peut(f.type, f.name)) (p.data ? Promise.resolve(p.data) : lireData(f)).then(d => APD.voir(d, f.type, f.name)).catch(e => A.toast('Aperçu impossible : ' + e.message)); return; }
    let u = ''; grand(p.g, p.g === 'image' ? lireData(f) : Promise.resolve(u = URL.createObjectURL(f)), f.name, p.vig, () => u && URL.revokeObjectURL(u));
  }
  function grand(g, src, nom, attente, fin) {
    const z = document.createElement('div'), e = document.createElement(g === 'image' ? 'img' : g), b = document.createElement('button'); z.className = 'ev ev-grand'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', nom);
    if (g === 'image') { e.alt = nom; if (attente) e.src = attente; } else { e.controls = e.autoplay = e.playsInline = true; if (attente && g === 'video') e.poster = attente; }
    b.type = 'button'; b.className = 'ev-fer'; b.textContent = 'Fermer'; const avant = document.activeElement, clore = () => { z.remove(); if (fin) fin(); try { avant.focus({ preventScroll: true }); } catch (x) {} };
    Promise.resolve(src).then(s => { e.src = s; }).catch(x => { clore(); A.toast('Fichier indisponible : ' + x.message); }); e.addEventListener('error', () => { if (e.getAttribute('src')) A.toast('Cet appareil ne lit pas ce format : téléchargez le fichier.'); });
    z.append(e, b); z.addEventListener('click', x => { if (x.target === z || x.target === b) clore(); }); z.addEventListener('keydown', x => { if (x.key === 'Escape') { x.stopPropagation(); clore(); } }); document.body.append(z); b.focus();
  }
  // Pièces choisies dans la zone d'écriture de la Messagerie : mêmes aperçus que dans le panneau
  function choix(z, L, retirer) {
    z.classList.add('ev', 'ev-pcs'); z.replaceChildren(); const cl = (e, s, f) => e.querySelectorAll(s).forEach(b => b.addEventListener('click', x => { x.preventDefault(); x.stopPropagation(); f(); }));
    for (const f of L) { const p = f.__p || (f.__p = piece(f)); let ici = null; const poser = () => { const d = document.createElement('div'); d.innerHTML = carte(p); const n = d.firstChild; cl(n, '[data-evv]', () => voir(p)); cl(n, '[data-evs]', () => { p.sup = true; poser(); ici.querySelector('[data-evsn]').focus(); }); cl(n, '[data-evsn]', () => { p.sup = false; poser(); }); cl(n, '[data-evso]', () => { p.sup = false; retirer(f); }); if (ici) ici.replaceWith(n); else z.append(n); ici = n; }; p.chg = () => { if (ici && ici.isConnected) poser(); }; poser(); }
  }
  function carte(p) {
    const f = p.f, peutVoir = p.g !== 'doc' || (window.APD && APD.peut(f.type, f.name)), t = f.__duree != null ? '🎤 Message vocal' : f.name;
    const taille = p.occ ? 'Allègement… ' + (p.pct || 0) + ' %' : p.o !== f ? poids(f.size) + ' → ' + poids(p.o.size) : poids(f.size) + (p.s ? ' · ' + duree(p.s) : '');
    return `<div class="ev-pc${p.sup ? ' sup' : ''}" data-evp="${p.n}"><button type="button" class="ev-vu" data-evv="${p.n}" ${peutVoir ? '' : 'disabled '}aria-label="Voir ${esc(t)}">${p.vig ? `<img src="${esc(p.vig)}" alt="">` : p.fait || p.g === 'audio' ? icone(f) : '<span class="ev-att">⏳</span>'}${p.g === 'video' || p.g === 'audio' ? '<i aria-hidden="true">▶</i>' : ''}</button><b title="${esc(t)}">${esc(t)}</b><small>${esc(taille)}</small>${p.info ? `<small>${esc(p.info)}</small>` : ''}${p.sup ? `<div class="ev-su"><span>Supprimer ?</span><button type="button" data-evso="${p.n}">Oui</button><button type="button" data-evsn="${p.n}">Non</button></div>` : `<div class="ev-su">${peutVoir ? `<button type="button" data-evv="${p.n}">${p.g === 'audio' ? 'Écouter' : 'Voir'}</button>` : ''}<button type="button" data-evs="${p.n}">Supprimer</button></div>`}</div>`;
  }

  // ---------- Vocal, sans limite de durée ----------
  const FV = [['audio/mp4;codecs=mp4a.40.2', 'm4a'], ['audio/mp4', 'm4a'], ['audio/webm;codecs=opus', 'webm'], ['audio/webm', 'webm'], ['audio/ogg;codecs=opus', 'ogg']];
  async function parler() {
    if (!P || P.voc) return; const q = P, er = t => { if (P === q) q.z.querySelector('.ev-er').textContent = t; }; er('');
    if (!navigator.mediaDevices || !window.MediaRecorder) return er('Cet appareil ne permet pas d\'enregistrer ici. Joignez un vocal avec « Fichier ».');
    let flux; q.voc = { att: true }; vocal(); try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { q.voc = null; vocal(); return e && e.name === 'NotFoundError' ? er('Aucun micro détecté sur cet appareil.') : A.aideMicro ? A.aideMicro(e, q.z.querySelector('.ev-er')) : er('Le micro est bloqué : autorisez-le dans les réglages du navigateur, puis réessayez.'); }
    if (P !== q) { flux.getTracks().forEach(t => t.stop()); return; }
    const m = FV.find(x => { try { return MediaRecorder.isTypeSupported(x[0]); } catch (e) { return false; } }); let rec; try { rec = new MediaRecorder(flux, m ? { mimeType: m[0], audioBitsPerSecond: 48000 } : {}); } catch (e) { try { rec = new MediaRecorder(flux); } catch (x) { flux.getTracks().forEach(t => t.stop()); q.voc = null; vocal(); return er('Enregistrement impossible sur ce navigateur.'); } }
    const v = q.voc = { rec, flux, L: [], t0: Date.now() }; let ok; v.fin = new Promise(r => { ok = r; });
    rec.addEventListener('dataavailable', e => { if (e.data && e.data.size) v.L.push(e.data); });
    rec.addEventListener('stop', () => { clearInterval(v.h); flux.getTracks().forEach(t => t.stop()); try { v.ecran && v.ecran.release(); } catch (e) {} const s = Math.max(1, Math.round((Date.now() - v.t0) / 1000)), ty = (rec.mimeType || (m && m[0]) || 'audio/webm').split(';')[0], e = /mp4|aac/.test(ty) ? 'm4a' : /ogg/.test(ty) ? 'ogg' : 'webm'; q.voc = null;
      if (v.L.length && Date.now() - v.t0 > 700 && !v.non) { const f = new File(v.L, 'Message vocal ' + Math.floor(s / 60) + '-' + String(s % 60).padStart(2, '0') + '.' + e, { type: ty }); f.__duree = s; ajouter([f]); } else if (!v.non) er('Vocal trop court : parlez au moins une seconde.'); vocal(); ok(); });
    flux.getTracks().forEach(t => t.addEventListener('ended', () => { if (rec.state === 'recording') { rec.stop(); er('Le micro s\'est coupé : ce que vous avez dit est gardé.'); } }));
    rec.start(1000); v.h = setInterval(() => { const b = q.z.querySelector('.ev-tps'); if (b) b.textContent = duree((Date.now() - v.t0) / 1000); }, 500); vocal(); try { v.ecran = await navigator.wakeLock.request('screen'); } catch (e) {}
  }
  function arreter(non) { const v = P && P.voc; if (!v || !v.rec) return Promise.resolve(); v.non = !!non; if (v.rec.state !== 'inactive') v.rec.stop(); return v.fin; }
  function vocal() { if (!P) return; const z = P.z.querySelector('.ev-voc'); if (!z) return; const v = P.voc; z.innerHTML = !v ? '<button type="button" class="ev-gb" data-evm><i>🎤</i><span><b>Vocal</b><small>Sans limite de durée</small></span></button>' : v.att ? '<div class="ev-gb on"><i>🎤</i><span><b>Autorisez le micro</b><small>Votre appareil vous le demande</small></span></div>' : `<div class="ev-gb on"><i class="ev-pt"></i><span><b class="ev-tps" role="timer">${duree((Date.now() - v.t0) / 1000)}</b><small>Parlez, je vous écoute</small></span><button type="button" data-evmo>■ Terminer</button></div>`; bouton(); }

  // ---------- La barre ----------
  // Un groupe porte la clé « g:numéro » ; les groupes de volet sont dans la barre, les autres dans le panneau
  const VOL = { 'formation continue': ['FC', 'Groupe FC'], mba: ['MBA', 'Groupe MBA'] }, vol = g => VOL[String(g.nom).trim().toLowerCase()];
  const groupes = v => { const L = A.groupes ? A.groupes() : []; return L.filter(g => !v || vol(g)).sort((a, b) => !vol(a) - !vol(b) || a.id - b.id); }, gr = k => String(k).startsWith('g:') ? groupes().find(g => 'g:' + g.id === k) : null, coll = k => k === 'tous' || String(k).startsWith('g:');
  const sigle = k => { const g = gr(k), v = vol(g); return `<em class="ev-sg">${v ? v[0] : esc(g.nom.split(/\s+/).map(x => x[0]).join('').slice(0, 3).toUpperCase())}</em>`; };
  const membres = k => k === 'tous' ? A.dest() : gr(k) ? gr(k).membres.filter(x => x !== A.moi() && A.dest().includes(x)) : [k];
  // Cadre de présence : vert = en ligne ; orange = parti(e) depuis moins d'une heure ; sinon rien
  const pres = k => { const v = !coll(k) && A.actif ? A.actif(k) : 0, m = v ? Math.max(0, Math.floor((Date.now() - v) / 60000)) : 1e9; return v && Date.now() - v < 100000 ? ['ici', '', 'en ligne'] : m < 60 ? ['parti', m + ' min', 'parti(e) depuis ' + m + ' min'] : ['', '', '']; };
  const titreDe = k => k === 'tous' ? 'Écrire un seul message à toute l\'équipe' : gr(k) ? 'Écrire un seul message au groupe « ' + gr(k).nom + ' »' : 'Message, tâche ou notification à ' + A.nom(k);
  function cadres(z) {
    if (!A) return; (z || document).querySelectorAll('.ev-fil [data-evo],.ev-qui [data-eva]').forEach(b => { const k = b.dataset.evo || b.dataset.eva; if (coll(k)) return; const [e, d, t] = pres(k); if ((b.dataset.pres || '') !== e) b.dataset.pres = e;
      let i = b.querySelector('.ev-dp'); if (e === 'parti') { if (!i) { i = document.createElement('i'); i.className = 'ev-dp'; b.append(i); } const h = '<u>depuis </u>' + d; if (i.innerHTML !== h) i.innerHTML = h; } else if (i) i.remove();
      const s = titreDe(k) + (t ? ' · ' + t : ''); if (b.title !== s) b.title = s; });
  }
  setInterval(() => cadres(), 5000);
  const photo = (k, c) => { const p = A.photo(k); return `<span class="ev-ph ${c || ''}">${k === 'tous' ? '👥' : gr(k) ? sigle(k) : p ? `<img src="${esc(p)}" alt="">` : esc(A.nom(k).slice(0, 2))}</span>`; };
  const nom = k => k === 'tous' ? 'Tous' : gr(k) ? (vol(gr(k)) || [0, gr(k).nom])[1] : A.nom(k);
  function barre(z, o) {
    if (!A || !z) return; placeMaj(z); const D = A.dest(), GV = groupes(1).map(g => 'g:' + g.id), s = (o && o.mince ? 'm' : '') + GV.join() + D.map(k => k + (A.photo(k) || '').length).join(); if (z.__s === s && z.firstChild) return cadres(z); z.__s = s; z.className = 'ev ev-bar' + (o && o.mince ? ' mince' : ''); z.hidden = !D.length; z.setAttribute('role', 'region'); z.setAttribute('aria-label', 'Envoyer à un collègue');
    z.innerHTML = `<b class="ev-lib">Envoyer à</b><div class="ev-fil">${[D, ['tous', ...GV]].map((L, i) => (i ? '</div><div class="ev-gr" role="group" aria-label="Message groupé">' : '') + L.map(k => `<button type="button" data-evo="${k}" data-dsrv="1" title="${esc(titreDe(k))}">${photo(k)}<span>${esc(nom(k))}</span></button>`).join('')).join('')}</div>`; cadres(z);
  }

  // La direction est prévenue bien avant que la place soit pleine ; rien n'est effacé
  let PL = null, plLe = 0;
  function placeMaj(z) {
    const ecrire = () => { if (!z.parentNode) return; let l = z.parentNode.querySelector('.ev-esp'); const b = PL ? PL.base / PL.base_max : 0, f = PL ? PL.utilise / PL.total : 0, pc = x => Math.round(x * 100) + ' %', q = [b >= .85 && 'la base est pleine à ' + pc(b), f >= .7 && 'l\'espace des fichiers est plein à ' + pc(f)].filter(Boolean).join(' et ');
      if (!q) { if (l) l.remove(); return; } if (!l) { l = document.createElement('p'); l.setAttribute('role', 'status'); } l.className = 'ev ev-esp' + (Math.max(b, f) >= .93 ? ' fort' : ''); const t = 'Place disponible : ' + q + '. Rien ne sera effacé ; pensez à faire de la place ou à agrandir l\'espace.'; if (l.textContent !== t) l.textContent = t; if (z.nextSibling !== l) z.after(l); };
    if (!A.place) return; if (Date.now() - plLe > 3 * 3600e3) { plLe = Date.now(); A.place().then(x => { PL = x; ecrire(); }).catch(() => { plLe = Date.now() - 2.8 * 3600e3; }); } setTimeout(ecrire, 0);
  }

  // ---------- Le panneau ----------
  const TY = { message: ['💬', 'Message', 'Une discussion', 'Votre message'], tache: ['✅', 'Tâche', 'À faire, suivie', 'Ce qu\'il faut faire'], notif: ['🔔', 'Notification', 'Une info à lire', 'L\'information à transmettre'] };
  function ouvrir(o) {
    if (P || !A || !A.dest().length) return; o = o || {}; fini = document.activeElement; P = { a: new Set(o.a ? [o.a] : []), t: o.t || 'message', x: o.x || '', ech: '', L: [], voc: null, occ: false, ok: new Set(), tid: {} };
    const z = document.createElement('div'); z.id = 'ev-pan'; z.className = 'ev'; z.innerHTML = `<div class="ev-p" role="dialog" aria-modal="true" aria-labelledby="ev-t"><div class="ev-h"><h2 id="ev-t">Nouvel envoi</h2><button type="button" class="ev-x" data-evq>Fermer</button></div><div class="ev-k">
      <div><div class="ev-qui" role="group" aria-label="À qui ?"></div><p class="ev-gi" role="status" hidden></p></div><div class="ev-ty" role="group" aria-label="Que voulez-vous envoyer ?"></div><textarea id="ev-tx" rows="3" maxlength="${MAX}" aria-label="Votre texte"></textarea><div class="ev-ech"></div>
      <div class="ev-dep"><button type="button" class="ev-gb" data-evf><i>📎</i><span><b>Fichier, photo, vidéo</b><small>Tous les formats ; glissez-les ici</small></span></button><div class="ev-voc"></div></div><input type="file" multiple hidden id="ev-fi"><div class="ev-pcs"></div></div><div class="ev-b"><p class="ev-er" role="alert"></p><div class="ev-pr" hidden><i></i></div><button type="button" class="ev-go" data-evgo data-dsrv="1"></button></div></div>`;
    document.body.append(z); P.z = z; z.querySelector('#ev-tx').value = P.x; qui(); type(); vocal(); if (o.f) ajouter(o.f); z.querySelector('#ev-tx').focus({ preventScroll: true });
    z.addEventListener('mousedown', e => { if (e.target === z) fermer(); });
    z.addEventListener('input', e => { if (e.target.id === 'ev-tx') { P.x = e.target.value; P.sur = false; bouton(); } if (e.target.id === 'ev-d') { P.ech = e.target.value; dates(); } });
    z.querySelector('#ev-fi').addEventListener('change', e => { ajouter([...e.target.files]); e.target.value = ''; });
    z.addEventListener('paste', e => { const L = [...(e.clipboardData && e.clipboardData.files || [])]; if (L.length) { e.preventDefault(); ajouter(L); } });
    z.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) envoyer();
      if (e.key === 'Tab') { const L = [...z.querySelectorAll('button,textarea,input')].filter(x => !x.disabled && x.offsetParent), i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } } });
  }
  function fermer(force) {
    if (!P) return; const er = P.z.querySelector('.ev-er'); if (P.occ) { er.textContent = 'L\'envoi est en cours, encore un instant.'; return; }
    if (!force && (P.x.trim() || P.L.length || P.voc) && !P.sur) { P.sur = true; er.textContent = 'Rien n\'est encore parti. Cliquez encore sur « Fermer » pour abandonner cet envoi.'; return; }
    arreter(true); P.z.remove(); P = null; try { fini && fini.focus({ preventScroll: true }); } catch (e) {}
  }
  function qui() { const z = P.z.querySelector('.ev-qui'), x = z.scrollLeft; z.innerHTML = [...A.dest(), 'tous', ...groupes().map(g => 'g:' + g.id)].map(k => `<button type="button" data-eva="${k}" class="${P.a.has(k) ? 'on' : ''}" aria-pressed="${P.a.has(k)}">${photo(k)}<span>${esc(nom(k))}</span></button>`).join(''); z.scrollLeft = x; cadres(P.z); info(); bouton(); if (!P.vu) { P.vu = 1; requestAnimationFrame(() => { const s = z.querySelector('.on'); if (s) z.scrollLeft += s.getBoundingClientRect().right - z.getBoundingClientRect().right + 60; }); } }
  function info() { const z = P && P.z.querySelector('.ev-gi'), k = P && [...P.a].find(coll); if (!z) return; z.hidden = !k; if (!k) return; const M = membres(k), qui = k === 'tous' ? 'toute l\'équipe' : M.map(A.nom).join(', '); z.textContent = P.t === 'tache' ? '✅ Une tâche pour chacun, suivie séparément : ' + qui + '.' : '👥 Un seul message groupé, lu par ' + qui + '.'; }
  function type() { P.z.querySelector('.ev-ty').innerHTML = Object.entries(TY).map(([k, v]) => `<button type="button" data-evt="${k}" class="${P.t === k ? 'on' : ''}" aria-pressed="${P.t === k}"><i>${v[0]}</i><b>${v[1]}</b><small>${v[2]}</small></button>`).join(''); P.z.querySelector('#ev-tx').placeholder = TY[P.t][3]; dates(); bouton(); }
  function dates() { const z = P.z.querySelector('.ev-ech'); z.hidden = P.t !== 'tache'; const L = [['', 'Sans date'], [jour(0), 'Aujourd\'hui'], [jour(1), 'Demain'], [finSem(), 'Jeudi']].filter((x, i, T) => T.findIndex(y => y[0] === x[0]) === i); z.innerHTML = '<b>Pour quand ?</b>' + L.map(x => `<button type="button" data-evd="${x[0]}" class="${P.ech === x[0] ? 'on' : ''}" aria-pressed="${P.ech === x[0]}">${x[1]}</button>`).join('') + `<input type="date" id="ev-d" min="${jour(0)}" value="${esc(P.ech)}" aria-label="Autre date">`; }
  function pieces() { if (P) { P.z.querySelector('.ev-pcs').innerHTML = P.L.map(carte).join(''); bouton(); } }
  function ajouter(L) {
    const q = P; if (!q || q.occ) return; const er = q.z.querySelector('.ev-er'); er.textContent = ''; q.sur = false;
    for (const f of L) { if (!f.size) { er.textContent = '« ' + f.name + ' » est vide ou est un dossier : choisissez un fichier.'; continue; } if (q.L.length >= NB) { er.textContent = NB + ' fichiers au maximum par envoi.'; break; }
      q.L.push(piece(f, p => { if (P !== q || !q.L.includes(p)) return; const a = q.z.querySelector(`[data-evp="${p.n}"]`); if (a) { const d = document.createElement('div'); d.innerHTML = carte(p); if (a.contains(document.activeElement)) { a.querySelector('small').textContent = d.querySelector('small').textContent; if (!p.fait) return; } a.replaceWith(d.firstChild); } })); }
    pieces(); const z = q.z.querySelector('.ev-pcs'); if (L.length) setTimeout(() => z.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  }
  const noms = () => { const L = [...P.a].map(k => k === 'tous' ? 'toute l\'équipe' : gr(k) ? 'groupe « ' + gr(k).nom + ' »' : A.nom(k)); return L.length > 3 ? L.length + ' personnes' : L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0]; };
  function bouton() { if (!P) return; const b = P.z.querySelector('.ev-go'), plein = P.x.trim() || P.L.length || (P.voc && P.voc.rec); b.disabled = P.occ || !P.a.size || !plein; b.textContent = P.occ ? P.msg || 'Envoi en cours…' : !P.a.size ? 'Choisissez à qui' : (P.t === 'tache' ? 'Confier la tâche ' : 'Envoyer ') + aux(); }
  const aux = () => (P.a.size === 1 && gr([...P.a][0]) ? 'au ' : 'à ') + noms();
  async function envoyer() {
    const q = P; if (!q || q.occ || q.z.querySelector('.ev-go').disabled) return; const er = q.z.querySelector('.ev-er'), pr = q.z.querySelector('.ev-pr'), av = (t, x) => { q.msg = t; pr.hidden = x == null; if (x != null) pr.firstChild.style.width = Math.round(x * 100) + '%'; bouton(); };
    er.textContent = ''; if (q.voc) await arreter(); const t0 = q.x.trim(), voc = q.L.length === 1 && q.L[0].f.__duree;
    if (!t0 && !q.L.length) return; if (q.t === 'tache' && q.ech && q.ech < jour(0)) { er.textContent = 'La date est déjà passée.'; return; }
    const texte = t0 || (voc ? '🎤 Message vocal (' + duree(voc) + ')' : '📎 ' + q.L.map(p => p.f.name).join(', ').slice(0, 900)), titre = texte.split('\n')[0].slice(0, 160);
    const cibles = q.t === 'tache' ? [...new Set([...q.a].flatMap(membres))] : [...q.a]; q.occ = true; const G = [...q.z.querySelectorAll('.ev-k button,.ev-k textarea,.ev-k input')]; G.forEach(x => { x.disabled = true; }); av('Préparation…');
    try {
      const tot = q.L.reduce((s, p) => s + p.o.size, 0) || 1, F = []; let fait = 0; for (const p of q.L) { if (p.occ) av('Allègement de la vidéo…'); F.push(await deposer(p, cibles.length, x => av('Envoi des fichiers… ' + Math.round((fait + x * p.o.size) / tot * 100) + ' %', (fait + x * p.o.size) / tot))); fait += p.o.size; }
      av('Envoi en cours…', q.L.length ? 1 : null);
      for (const k of cibles) { if (q.ok.has(k)) continue;
        if (q.t === 'tache' && !q.tid[k]) q.tid[k] = await A.creerTache({ titre, pour: k, ech: q.ech, sess: '', note: texte === titre ? '' : texte.slice(0, 1000) });
        await A.envoyer({ a: gr(k) ? 'groupe' : k, conv: gr(k) ? gr(k).id : null, tache: q.tid[k] || null, texte: (q.t === 'tache' ? '📌 Tâche' + (q.ech ? ' · pour le ' + fr(q.ech) : '') + '\n' : q.t === 'notif' ? '📌 Notification\n' : '') + texte, fichiers: F }); q.ok.add(k); }
      q.occ = false; const n = aux(); fermer(true); A.toast(TY[q.t][0] + ' ' + (q.t === 'tache' ? 'Tâche confiée ' : 'Parti ') + n + '.'); try { A.maj(); } catch (e) {}
    } catch (e) { q.occ = false; pr.hidden = true; G.forEach(x => { x.disabled = false; }); type(); vocal(); const d = [...q.ok].map(nom); if (d.length) { d.length && q.ok.forEach(k => q.a.delete(k)); qui(); } bouton(); er.textContent = (d.length ? 'Parti à ' + d.join(', ') + ', mais pas aux autres : ' : 'Rien n\'est parti : ') + e.message + (/[.!?]$/.test(e.message) ? '' : '.') + ' Votre envoi est gardé, cliquez pour réessayer.'; if (e.lien) { const l = document.createElement('a'); l.href = e.lien; l.target = '_blank'; l.rel = 'noopener'; l.textContent = ' Ouvrir l\'application EVIDENCIA'; er.append(l); } }
  }
  // Fichiers joints à une tâche, à ouvrir depuis l'écran Tâches
  function puces(id) { const L = A && id && A.fichiersTache ? A.fichiersTache(id) : []; return L.length ? `<div class="ev-puces">${L.slice(0, 12).map(p => `<button type="button" class="ev-puce" data-evj="${p.id}" data-dsrv="1">${/^audio/.test(p.type) ? '🎤' : /^video/.test(p.type) ? '🎬' : /^image/.test(p.type) ? '🖼' : '📎'} ${esc(p.nom.slice(0, 48))}</button>`).join('')}</div>` : ''; }

  function clic(e) {
    const b = e.composedPath().find(x => x.dataset && Object.keys(x.dataset).some(k => /^ev(o|j|q|f|m|mo|a|t|d|v|s|so|sn|go)$/.test(k))); if (!b || b.disabled || !A) return; const d = b.dataset, z = P && P.z.contains(b);
    if (d.evo) { e.stopPropagation(); e.preventDefault(); return ouvrir({ a: d.evo }); } if (d.evj) { e.stopPropagation(); e.preventDefault(); return A.ouvrirPj(+d.evj, b); } if (!z) return; e.stopPropagation(); e.preventDefault();
    const p = n => P.L.find(x => x.n === +n); if ('evq' in d) return fermer(); if ('evgo' in d) return envoyer(); if (P.occ) return; P.sur = false;
    const foc = s => { const x = P.z.querySelector(s); if (x) x.focus({ preventScroll: true }); };
    if (d.eva) { const k = d.eva; if (P.a.has(k)) P.a.delete(k); else { if (coll(k)) P.a.clear(); else [...P.a].filter(coll).forEach(x => P.a.delete(x)); P.a.add(k); } qui(); return foc(`[data-eva="${k}"]`); }
    if (d.evt) { P.t = d.evt; type(); info(); return foc('#ev-tx'); } if ('evd' in d) { P.ech = d.evd; dates(); return foc(`[data-evd="${d.evd}"]`); }
    if ('evf' in d) return P.z.querySelector('#ev-fi').click(); if ('evm' in d) return parler(); if ('evmo' in d) return arreter();
    if (d.evv) return p(d.evv) && voir(p(d.evv)); if (d.evs) { P.L.forEach(x => { x.sup = x.n === +d.evs; }); pieces(); return foc('[data-evsn]'); } if (d.evsn) { p(d.evsn).sup = false; pieces(); return foc(`[data-evs="${d.evsn}"]`); } if (d.evso) { P.L = P.L.filter(x => x.n !== +d.evso); pieces(); return foc('[data-evf]'); }
  }
  // Un fichier glissé sur un visage de la barre ouvre l'envoi avec cette personne
  const aFich = e => [...((e.dataTransfer || {}).types || [])].includes('Files'), cible = e => e.composedPath().find(x => x.dataset && x.dataset.evo) || null;
  function glisser(e) {
    if (!A || !aFich(e)) return; const b = cible(e), dans = P && P.z.contains(e.target); document.querySelectorAll('.ev .survol').forEach(x => x !== b && x.classList.remove('survol')); if (!b && !dans) return; e.preventDefault(); e.stopPropagation();
    if (e.type === 'dragover') { if (b) b.classList.add('survol'); else P.z.querySelector('.ev-dep').classList.add('survol'); return; } const L = [...e.dataTransfer.files]; document.querySelectorAll('.ev .survol').forEach(x => x.classList.remove('survol')); if (dans) ajouter(L); else ouvrir({ a: b.dataset.evo, f: L });
  }
  const NUIT = '--ef:#122238;--et:#E6EEF9;--em:#A9B8D4;--el:#2A4468;--es:#17375C;--eg:#8CCBFF;--er:#FFB3AB';
  const CSS = `.ev{--ef:#fff;--et:#072F61;--em:#56648A;--el:#D6E6F5;--es:#EAF6FF;--eg:#1F5FA8;--er:#A9281F;font-family:Nunito,system-ui,sans-serif;color:var(--et);box-sizing:border-box}.ev *{box-sizing:border-box}html.sombre .ev,html[data-theme=dark] .ev{${NUIT}}@media(prefers-color-scheme:dark){html.ev-auto:not([data-theme=light]) .ev{${NUIT}}}
.ev[hidden],.ev [hidden]{display:none!important}.ev button{font:inherit;color:inherit;cursor:pointer}.ev button:disabled{cursor:default}.ev :is(button,input,textarea):focus-visible{outline:3px solid #38B6FF;outline-offset:2px}
.ev-ph{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;overflow:hidden;background:#1F5FA8;color:#fff;font-weight:800;font-size:18px;flex:none}.ev-ph img{width:100%;height:100%;object-fit:cover}
.ev-bar{display:flex;align-items:center;gap:24px;background:var(--ef);border:1px solid var(--el);border-radius:22px;padding:14px 24px;margin:0 0 26px}.ev-esp{margin:-12px 0 24px;padding:12px 20px;border-radius:16px;background:var(--es);font-size:15px;font-weight:700}.ev-esp.fort{color:var(--er)}.ev-cadre .ev-esp{margin:12px 0 0}.ev-lib{font-size:17px;font-weight:900;white-space:nowrap}.ev-fil{display:flex;gap:10px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;justify-content:space-between;padding:4px}.ev-fil::-webkit-scrollbar{display:none}
.ev-fil button,.ev-gr button,.ev-qui button{border:0;background:none;padding:4px;min-width:66px;display:flex;flex-direction:column;align-items:center;gap:7px;border-radius:16px;font-size:14px;font-weight:700;flex:none}.ev-gr [data-evo=tous] .ev-ph,.ev-qui [data-eva=tous] .ev-ph{background:var(--es);font-size:25px}.ev-fil .ev-ph{transition:box-shadow .15s}.ev-fil button,.ev-qui button{position:relative}.ev-fil button:hover,.ev-gr button:hover,.ev-gr .survol,.ev-fil .survol{background:var(--es)}.ev-fil .survol .ev-ph{outline:3px dashed #38B6FF;outline-offset:3px}.ev [data-pres=ici] .ev-ph{box-shadow:0 0 0 2px var(--ef),0 0 0 5px #1DB36B}.ev [data-pres=parti] .ev-ph{box-shadow:0 0 0 2px var(--ef),0 0 0 5px #F28C00}.ev-dp{position:absolute;left:50%;top:48px;transform:translateX(-50%);background:#FFF1DC;color:#8A4B00;border:1px solid #F28C00;border-radius:99px;padding:0 6px;font:800 11.5px/15px Nunito,system-ui,sans-serif;white-space:nowrap}.ev-dp u{text-decoration:none}
.ev-sg{font-style:normal;font-size:17px;font-weight:900}.ev-gr{display:flex;gap:4px;flex:none;padding:4px 0 4px 14px;border-left:1.5px solid var(--el);margin-left:-12px}.ev-bar .ev-fil{gap:2px}.ev-bar .ev-fil button{min-width:60px}.ev-bar .ev-dp u{display:none}@media(min-width:761px) and (max-width:1560px){.ev-bar:not(.mince) .ev-ph{width:50px;height:50px}.ev-bar:not(.mince) .ev-dp{top:44px}.ev-bar .ev-fil button{min-width:56px;font-size:13.5px;padding:4px 1px}.ev-bar{gap:18px}}@media(min-width:761px) and (max-width:1380px){.ev-bar{gap:16px}.ev-bar:not(.mince) .ev-ph{width:46px;height:46px}.ev-bar:not(.mince) .ev-dp{top:40px}.ev-bar .ev-fil button{min-width:54px;font-size:13px;padding:4px 1px}.ev-bar .ev-gr button{font-size:13px}.ev-gr{margin-left:-6px;padding-left:10px}}.ev .ev-gi{margin:8px 0 0;white-space:normal;font-size:15px;font-weight:700;color:var(--em)}
.ev-cadre{max-width:1240px;margin:0 auto;padding:22px 30px 0}.ev-cadre .ev-bar{margin:0}.en-choix .ev-cadre{display:none}.ev-bar.mince{padding:5px 18px;margin-bottom:14px}.ev-bar.mince button>span+span{display:none}.ev-bar.mince .ev-ph{width:38px;height:38px;font-size:14px}.ev-bar.mince .ev-fil button{min-width:46px}.ev-bar.mince .ev-dp{top:32px}.ev-bar.mince .ev-dp u{display:none}.ev-bar.mince .ev-sg{font-size:12.5px}
#ev-pan{position:fixed;inset:0;z-index:9450;background:rgba(7,47,97,.5);display:flex;align-items:center;justify-content:center;padding:16px}.ev-p{background:var(--ef);border-radius:26px;width:min(720px,100%);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(7,47,97,.45);overflow:hidden}.ev-h{display:flex;justify-content:space-between;align-items:center;padding:22px 30px 8px}.ev .ev-h h2{margin:0;font-size:25px;font-weight:900;color:inherit}.ev .ev-x{border:0;background:none;font-weight:800;color:var(--eg);padding:10px 0;min-height:44px}
.ev-k{padding:8px 30px 20px;overflow:auto;display:grid;gap:20px;min-height:0}.ev-k>*{min-width:0}.ev-qui{display:flex;gap:6px;overflow-x:auto;padding:5px 5px 8px;margin:0 -5px;scrollbar-width:thin}.ev-qui button{min-width:78px;padding:9px 4px 7px;opacity:.85}.ev-qui .ev-dp{top:53px}.ev-qui .on{opacity:1;font-weight:900;background:var(--es);box-shadow:inset 0 0 0 2.5px #38B6FF}
.ev-ty{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.ev-ty button{border:2px solid var(--el);background:none;border-radius:18px;padding:13px 8px;display:flex;flex-direction:column;align-items:center;gap:2px}.ev-ty i{font-style:normal;font-size:25px}.ev-ty b{font-size:16.5px}.ev small{color:var(--em);font-size:13px}.ev-ty .on{border-color:#38B6FF;background:var(--es)}
.ev #ev-tx{font:inherit;font-size:17px;width:100%;color:inherit;background:var(--ef);border:1px solid var(--el);border-radius:16px;padding:14px 16px;resize:vertical;min-height:96px;margin:0}.ev-ech{display:flex;flex-wrap:wrap;align-items:center;gap:9px}.ev-ech button,.ev .ev-ech input{border:1px solid var(--el);background:none;border-radius:999px;min-height:42px;padding:6px 16px;font:inherit;font-weight:700;color:inherit;width:auto;margin:0}.ev-ech .on{background:#38B6FF;color:#072F61;border-color:#38B6FF}
.ev-dep{display:grid;grid-template-columns:1fr 1fr;gap:12px;border-radius:18px}.ev-dep.survol{outline:3px dashed #38B6FF;outline-offset:4px}.ev-gb{width:100%;height:100%;min-height:68px;display:flex;align-items:center;gap:13px;text-align:left;border:1px solid var(--el);background:none;border-radius:18px;padding:11px 16px}.ev-gb:is(button):hover{background:var(--es)}.ev-gb i{font-style:normal;font-size:26px}.ev-gb span{flex:1;min-width:0}.ev-gb small{display:block}.ev-gb.on{border-color:#38B6FF;background:var(--es)}.ev-gb button{border:0;border-radius:12px;background:#1F5FA8;color:#fff;font-weight:800;min-height:44px;padding:6px 14px}.ev .ev-pt{width:15px;height:15px;border-radius:50%;background:#D63A2F;animation:ev-pt 1.2s infinite}.ev-tps{font-size:20px;font-variant-numeric:tabular-nums}
.ev-pcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:16px}.ev-pcs:empty{display:none}.pj-choix>.ev-pcs{flex:1 1 100%;max-height:270px;overflow:auto;padding:4px 2px}.pj-choix .ev-vu{height:104px}.ev-pc{display:flex;flex-direction:column;gap:3px;min-width:0}.ev-pc>b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ev-vu{position:relative;border:1px solid var(--el);border-radius:16px;background:var(--es);height:128px;overflow:hidden;padding:0;display:flex;align-items:center;justify-content:center}.ev-vu img{width:100%;height:100%;object-fit:cover;object-position:left top}.ev-vu i{position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(7,47,97,.82);color:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;padding-left:3px}.ev-att{font-size:26px}
.ev-ico{font-weight:900;font-size:17px;color:#fff;background:#56648A;border-radius:10px;padding:9px 13px}.ev-ico.b{background:#1F5FA8}.ev-ico.v{background:#0B7A53}.ev-ico.o{background:#B4530A}.ev-ico.r{background:#A9281F}.ev-su{display:flex;gap:14px;align-items:center;font-size:14px;font-weight:700}.ev-su button{border:0;background:none;padding:7px 0;min-height:36px;color:var(--eg);font-weight:800;text-decoration:underline;text-underline-offset:3px}.ev-su [data-evs],.ev-su [data-evso]{color:var(--er)}
.ev-b{padding:12px 30px calc(24px + env(safe-area-inset-bottom));border-top:1px solid var(--el)}.ev .ev-er{color:var(--er);font-weight:700;margin:0 0 10px;max-height:170px;overflow:auto}.ev .ev-er:empty{display:none}.ev-pr{height:8px;border-radius:9px;background:var(--el);overflow:hidden;margin-bottom:10px}.ev-pr i{display:block;height:100%;width:0;background:#38B6FF;transition:width .3s}.ev .ev-go{width:100%;min-height:56px;border:0;border-radius:16px;background:#1F5FA8;color:#fff;font-size:18.5px;font-weight:900}.ev .ev-go:disabled{opacity:.55}
.ev-grand{position:fixed;inset:0;z-index:9700;background:rgba(4,20,44,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px}.ev-grand :is(img,video){max-width:100%;max-height:calc(100dvh - 110px);border-radius:12px}.ev-grand .ev-fer{border:0;border-radius:14px;background:#fff;color:#072F61;font-weight:900;padding:12px 26px;min-height:48px}
.ev-puces{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.ev-puce{font:700 13.5px Nunito,system-ui,sans-serif;border:1px solid #9CC8EC;background:#EAF6FF;color:#072F61;border-radius:999px;padding:7px 13px;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes ev-pt{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.ev .ev-pt{animation:none}}@media print{.ev{display:none!important}}
@media(max-width:760px){.ev-cadre{padding:12px 12px 0}.ev-cadre:has(.mince){display:none}.ev-bar{padding:12px 6px 10px 14px;gap:0;margin-bottom:18px;display:block}.ev-lib{display:block;margin:0 0 8px 4px;font-size:16px}.ev-fil{justify-content:flex-start;gap:6px}.ev-bar.mince .ev-lib{display:none}.ev-bar{display:flex;flex-wrap:wrap;align-items:center}.ev-bar .ev-lib{margin:0 auto 6px 4px}.ev-gr{order:1;border:0;margin:0 6px 6px 0;padding:0;gap:6px}.ev-bar .ev-fil{order:2;flex:1 1 100%;gap:8px}.ev-gr .ev-ph{display:none}.ev-gr button{min-width:0;background:var(--es);border-radius:99px;padding:8px 11px;font-size:13px;font-weight:800}#ev-pan{padding:0;align-items:flex-end}.ev-p{border-radius:26px 26px 0 0;max-height:95dvh;width:100%}.ev-h{padding:14px 18px 2px}.ev .ev-h h2{font-size:22px}.ev-k{padding:6px 18px 16px;gap:16px}.ev-b{padding:12px 18px calc(16px + env(safe-area-inset-bottom))}.ev-ty{gap:8px}.ev-ty small{display:none}.ev-ty b{font-size:15px}.ev-dep{grid-template-columns:1fr}.ev-pcs{grid-template-columns:1fr 1fr}}`;
  return {
    init(a) { const neuf = !A; A = a; if (!neuf) return; if (a.auto) document.documentElement.classList.add('ev-auto'); try { const f = new CSSStyleSheet(); f.replaceSync(CSS); document.adoptedStyleSheets = [...document.adoptedStyleSheets, f]; } catch (e) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
      document.addEventListener('click', clic, true); for (const t of ['dragover', 'drop']) document.addEventListener(t, glisser, true); addEventListener('beforeunload', e => { if (P && (P.occ || P.voc)) e.preventDefault(); }); },
    barre, ouvrir, puces, piece, deposer, voir, grand, choix, genre, poids, duree, icone, vueVideo, NB, occupe: () => !!P
  };
})();
