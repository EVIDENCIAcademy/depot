// EVIDENCIA · aperçu du contenu d'un document (23/12/2026), partagé par l'application de l'équipe et celle de la direction.
// PDF : vraies pages. Word, Excel, PowerPoint, texte, CSV : le contenu, avec une mise en page simplifiée. Rien n'est envoyé ailleurs : tout se fait dans la page.
window.APD = (() => {
  const genre = (ty, nom) => { ty = String(ty || ''); nom = String(nom || ''); return /pdf/.test(ty) || /\.pdf$/i.test(nom) ? 'pdf' : /\.docx$/i.test(nom) || /wordprocessingml/.test(ty) ? 'docx' : /\.xlsx$/i.test(nom) || /spreadsheetml/.test(ty) ? 'xlsx' : /\.pptx$/i.test(nom) || /presentationml/.test(ty) ? 'pptx' : /\.csv$/i.test(nom) || /text\/csv/.test(ty) ? 'csv' : /\.txt$/i.test(nom) || /^text\/plain/.test(ty) ? 'txt' : null; };
  const octets = d => { const b = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const texte = u => { try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { return new TextDecoder('windows-1252').decode(u); } };
  // --- lecture d'un fichier Office (archive zip)
  function zip(u) {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength); let f = -1; for (let i = u.length - 22; i >= 0 && i > u.length - 66000; i--) if (v.getUint32(i, true) === 0x06054b50) { f = i; break; }
    if (f < 0) throw new Error('fichier illisible ou protégé'); const M = new Map(); let o = v.getUint32(f + 16, true);
    for (let n = v.getUint16(f + 10, true); n > 0 && o + 46 <= u.length && v.getUint32(o, true) === 0x02014b50; n--) { const ln = v.getUint16(o + 28, true); M.set(new TextDecoder().decode(u.subarray(o + 46, o + 46 + ln)), { m: v.getUint16(o + 10, true), t: v.getUint32(o + 20, true), o: v.getUint32(o + 42, true) }); o += 46 + ln + v.getUint16(o + 30, true) + v.getUint16(o + 32, true); }
    const lire = async nom => { const x = M.get(nom); if (!x) return null; const d = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), b = u.subarray(d, d + x.t); if (!x.m) return b;
      const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), S = []; let T = 0; for (;;) { const { done, value } = await r.read(); if (done) break; T += value.length; if (T > 40e6) { r.cancel(); throw new Error('document trop lourd'); } S.push(value); }
      const R = new Uint8Array(T); let p = 0; for (const s of S) { R.set(s, p); p += s.length; } return R; };
    return { noms: [...M.keys()], lire, xml: async nom => { const b = await lire(nom); return b && new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml'); } };
  }
  const T = (n, l) => [...n.getElementsByTagNameNS('*', l)], enf = (n, l) => [...n.children].filter(x => x.localName === l);
  // --- dessin de pages
  const L = 900, H = 1240, MG = 70;
  const police = (g, t) => (g ? '800 ' : '400 ') + t + 'px Nunito, "Helvetica Neue", Arial, sans-serif';
  function feuille(l, h) { const c = document.createElement('canvas'); c.width = l; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, l, h); g.textBaseline = 'top'; return [c, g]; }
  const image = c => c.toDataURL('image/jpeg', 0.9);
  function couper(g, tx, l) { const S = []; for (const para of String(tx).split('\n')) { let x = ''; for (let m of para.split(/\s+/)) { while (g.measureText(m).width > l && m.length > 1) { let k = m.length - 1; while (k > 1 && g.measureText(m.slice(0, k)).width > l) k--; if (x) { S.push(x); x = ''; } S.push(m.slice(0, k)); m = m.slice(k); } const y = x ? x + ' ' + m : m; if (g.measureText(y).width > l) { S.push(x); x = m; } else x = y; } S.push(x); } return S; }
  function rediger(blocs, max) { // blocs : [texte, niveau (0 texte, 1 titre, 2 sous-titre), ligne de tableau]
    const R = []; let [c, g] = feuille(L, H), y = MG, vide = true; const suite = () => { R.push(image(c)); [c, g] = feuille(L, H); y = MG; vide = true; };
    for (const [tx, niv, tab] of blocs) { if (R.length >= max) break; const t = niv === 1 ? 32 : niv === 2 ? 25 : 20, lh = Math.round(t * 1.45); g.font = police(niv > 0, t);
      if (tab) { const n = Math.min(tab.length, 6), lc = (L - 2 * MG) / n; g.font = police(false, 17); const C = tab.slice(0, n).map(x => couper(g, x, lc - 16).slice(0, 6)), h = Math.max(1, ...C.map(x => x.length)) * 24 + 12; if (y + h > H - MG) { suite(); if (R.length >= max) break; g.font = police(false, 17); }
        g.strokeStyle = '#9CCBF0'; g.fillStyle = '#0B2A55'; C.forEach((x, i) => { g.strokeRect(MG + i * lc, y, lc, h); x.forEach((s, j) => g.fillText(s, MG + i * lc + 8, y + 7 + j * 24)); }); y += h; vide = false; continue; }
      if (!String(tx).trim()) { y += 12; continue; } g.fillStyle = niv ? '#072F61' : '#1B2B44';
      for (const s of couper(g, tx, L - 2 * MG)) { if (y + lh > H - MG) { suite(); if (R.length >= max) break; g.font = police(niv > 0, t); g.fillStyle = niv ? '#072F61' : '#1B2B44'; } g.fillText(s, MG, y); y += lh; vide = false; } y += 8; }
    if (!vide && R.length < max) R.push(image(c)); return R;
  }
  function tableau(titre, lignes, max) {
    const nc = Math.min(12, Math.max(1, ...lignes.map(l => l.length))), larg = Array(nc).fill(60), [, m] = feuille(1, 1); m.font = police(false, 17);
    for (const l of lignes.slice(0, 200)) for (let i = 0; i < nc; i++) larg[i] = Math.min(260, Math.max(larg[i], m.measureText(l[i] || '').width + 20));
    const W = Math.max(700, Math.round(larg.reduce((a, b) => a + b, 0)) + 40), PL = 34, R = [];
    for (let d = 0; d < lignes.length && R.length < max; d += PL) { const X = lignes.slice(d, d + PL), [c, g] = feuille(W, Math.max(420, 70 + X.length * 30 + 20)); g.font = police(true, 22); g.fillStyle = '#072F61'; g.fillText(titre, 20, 20);
      X.forEach((l, j) => { let x = 20; const y = 60 + j * 30, tete = d + j === 0; if (tete) { g.fillStyle = '#EAF6FF'; g.fillRect(20, y, larg.reduce((a, b) => a + b, 0), 30); }
        for (let i = 0; i < nc; i++) { g.strokeStyle = '#C9D8EA'; g.strokeRect(x, y, larg[i], 30); g.save(); g.beginPath(); g.rect(x, y, larg[i] - 4, 30); g.clip(); g.font = police(tete, 17); g.fillStyle = '#0B2A55'; g.fillText(String(l[i] || '').replace(/\s+/g, ' '), x + 8, y + 6); g.restore(); x += larg[i]; } }); R.push(image(c)); }
    return R;
  }
  // --- formats
  async function docx(u, max) {
    const z = zip(u), x = await z.xml('word/document.xml'); if (!x) throw new Error('document Word illisible'); const B = [];
    const para = p => [...p.getElementsByTagNameNS('*', '*')].map(n => n.localName === 't' ? n.textContent : n.localName === 'tab' && n.parentNode.localName === 'r' ? '   ' : n.localName === 'br' ? '\n' : '').join('');
    const lire = n => { for (const e of n.children) { if (B.length > 1500) return; if (e.localName === 'p') { const st = (T(e, 'pStyle')[0] || { getAttributeNS: () => '' }), s = st.attributes ? [...st.attributes].map(a => a.value).join('') : '', liste = T(e, 'numPr').length, t = para(e); B.push([(liste && t ? '• ' : '') + t, /^(title|titre)$/i.test(s) || /(heading|titre)1/i.test(s) ? 1 : /(heading|titre)\d/i.test(s) ? 2 : 0]); }
      else if (e.localName === 'tbl') for (const l of enf(e, 'tr')) B.push(['', 0, enf(l, 'tc').map(c => T(c, 'p').map(para).join(' '))]); else if (e.localName === 'sdt') enf(e, 'sdtContent').forEach(lire); } };
    lire(T(x, 'body')[0]); return rediger(B, max);
  }
  async function xlsx(u, max) {
    const z = zip(u), S = await z.xml('xl/sharedStrings.xml'), C = S ? T(S, 'si').map(s => T(s, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('')) : [], W = await z.xml('xl/workbook.xml'), F = W ? T(W, 'sheet').filter(s => !/hidden/i.test(s.getAttribute('state') || '')) : [], RL = await z.xml('xl/_rels/workbook.xml.rels'), Q = new Map(RL ? T(RL, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]) : []), ST = await z.xml('xl/styles.xml');
    const fm = new Map(ST ? T(ST, 'numFmt').map(n => [n.getAttribute('numFmtId'), n.getAttribute('formatCode') || '']) : []), xf = ST && T(ST, 'cellXfs')[0] ? enf(T(ST, 'cellXfs')[0], 'xf').map(n => n.getAttribute('numFmtId')) : [];
    const date = s => { const f = xf[+s]; return !!f && ((+f >= 14 && +f <= 17) || +f === 22 || /[dy]/i.test((fm.get(f) || '').replace(/"[^"]*"|\[[^\]]*\]/g, ''))); }, R = [];
    for (const s of F) { if (R.length >= max) break; const id = [...s.attributes].find(a => a.localName === 'id' && a.name !== 'sheetId'), c = Q.get(id && id.value) || ''; const f = await z.xml(c.startsWith('/') ? c.slice(1) : 'xl/' + c); if (!f) continue; const LG = [];
      for (const r of T(f, 'row').slice(0, 300)) { const l = []; for (const k of enf(r, 'c')) { const a = (k.getAttribute('r') || '').replace(/\d+/g, ''), i = a ? [...a].reduce((n, h) => n * 26 + h.charCodeAt(0) - 64, 0) - 1 : l.length; if (i > 11) break; const ty = k.getAttribute('t'), v = enf(k, 'v')[0]; let x = ty === 'inlineStr' ? T(k, 't').map(t => t.textContent).join('') : v ? v.textContent : ''; if (ty === 's') x = C[+x] || ''; else if (ty === 'b') x = x === '1' ? 'VRAI' : 'FAUX'; else if (!ty || ty === 'n') { if (x !== '') { const n = +x; x = date(k.getAttribute('s')) ? new Date(Math.round((n - 25569) * 864e5)).toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : n.toLocaleString('fr-FR', { maximumFractionDigits: 2, useGrouping: Math.abs(n) >= 1e4 }); } } l[i] = x; } if (l.some(x => x)) LG.push(Array.from(l, x => x || '')); }
      if (LG.length) R.push(...tableau(s.getAttribute('name') || 'Feuille', LG, max - R.length)); }
    if (!R.length) throw new Error('classeur vide'); return R;
  }
  async function pptx(u, max) {
    const z = zip(u), N = z.noms.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]).slice(0, max), R = [];
    for (const n of N) { const x = await z.xml(n), [c, g] = feuille(1200, 675); g.fillStyle = '#072F61'; g.fillRect(0, 0, 1200, 12); let y = 50;
      const rl = await z.xml(n.replace('slides/', 'slides/_rels/') + '.rels'), im = rl && T(rl, 'Relationship').map(r => r.getAttribute('Target') || '').find(t => /media\/.*\.(png|jpe?g)$/i.test(t)); let l = 1100;
      if (im) try { const p = 'ppt/' + im.replace(/^(\.\.\/|\/ppt\/)/, ''), b = await z.lire(p), i = new Image(), bin = []; for (let k = 0; k < b.length; k += 32768) bin.push(String.fromCharCode.apply(null, b.subarray(k, k + 32768))); i.src = 'data:image/' + (/png$/i.test(p) ? 'png' : 'jpeg') + ';base64,' + btoa(bin.join('')); await i.decode(); const e = Math.min(420 / i.width, 520 / i.height, 1.5); g.drawImage(i, 1150 - i.width * e, 90, i.width * e, i.height * e); l = 650; } catch (e) {}
      for (const s of T(x, 'sp')) { const ph = T(s, 'ph')[0], tt = ph && /title/i.test(ph.getAttribute('type') || ''), t = T(s, 'p').map(p => T(p, 't').map(k => k.textContent).join('')).filter(k => k.trim()); if (!t.length) continue; const k = tt ? 40 : 24; g.font = police(tt, k); g.fillStyle = tt ? '#072F61' : '#1B2B44'; for (const p of t) for (const r of couper(g, p, l)) { if (y > 630) break; g.fillText(r, 50, y); y += Math.round(k * 1.4); } y += 12; }
      R.push(image(c)); }
    if (!R.length) throw new Error('présentation vide'); return R;
  }
  function csv(tx) { const s = (tx.split('\n')[0].match(/;/g) || []).length >= (tx.split('\n')[0].match(/,/g) || []).length ? ';' : ','; return tx.replace(/^\ufeff/, '').split(/\r?\n/).filter(Boolean).slice(0, 300).map(l => (l.match(new RegExp('("([^"]|"")*"|[^' + s + ']*)(' + s + '|$)', 'g')) || []).map(x => x.replace(new RegExp(s + '$'), '').replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, 12)); }
  async function pdf(u, max, larg) { if (!String.fromCharCode.apply(null, u.subarray(0, 1024)).includes('%PDF-')) throw new Error('fichier PDF illisible'); const lib = await A.pdfjs(), t = lib.getDocument({ data: u, isEvalSupported: false }), d = await t.promise, R = []; try { for (let i = 1; i <= Math.min(max, d.numPages); i++) { const p = await d.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: Math.min(3, larg / v0.width) }), [c, g] = feuille(Math.round(v.width), Math.round(v.height)); await p.render({ canvasContext: g, viewport: v }).promise; R.push(image(c)); } R.total = d.numPages; } finally { t.destroy(); } return R; }
  const MINI = new Map();
  const A = {
    pdfjs: () => Promise.reject(new Error('lecteur PDF absent')), // fourni par chaque application
    genre, peut: (ty, nom) => !!genre(ty, nom),
    async pages(d, ty, nom, max, larg) { if (/^image\//.test(ty) || /\.(png|jpe?g|webp|gif|hei[cf]|bmp)$/i.test(nom)) { const i = new Image(); await new Promise((ok, ko) => { i.onload = ok; i.onerror = () => ko(new Error('ce format d\'image ne s\'affiche pas ici')); i.src = d; }); return [d]; } const u = octets(d), g = genre(ty, nom); return g === 'pdf' ? pdf(u, max, larg || 1100) : g === 'docx' ? docx(u, max) : g === 'xlsx' ? xlsx(u, max) : g === 'pptx' ? pptx(u, max) : g === 'csv' ? tableau(nom, csv(texte(u)), max) : g === 'txt' ? rediger(texte(u).slice(0, 60000).split(/\r?\n/).map(x => [x, 0]), max) : Promise.reject(new Error('format sans aperçu')); },
    mini(cle, d, ty, nom) { if (!MINI.has(cle)) MINI.set(cle, A.pages(d, ty, nom, 1, 760).then(R => { if (!R.length) throw new Error('document vide'); return R[0]; })); return MINI.get(cle); },
    dl(b, nom) { const h = URL.createObjectURL(b), a = document.createElement('a'); a.href = h; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(h), 6e4); },
    async voir(d, ty, nom, tel) { const f = document.createElement('div'), t = document.createElement('div'), b = document.createElement('button'), z = document.createElement('div'); f.className = 'apd'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', nom); t.className = 'apd-t'; z.className = 'apd-p'; b.type = 'button'; b.textContent = '✕ Fermer'; const n = document.createElement('b'), s = document.createElement('small'); n.textContent = nom; s.textContent = 'Ouverture…'; t.append(n, s); if (tel) { const q = document.createElement('button'); q.type = 'button'; q.className = 'apd-dl'; q.textContent = '⬇ Télécharger'; q.addEventListener('click', async e => { e.stopPropagation(); try { A.dl(new Blob([octets(await d)], { type: ty || 'application/octet-stream' }), nom); } catch (x) { s.textContent = 'Téléchargement impossible : ' + x.message; } }); t.append(q); } t.append(b); f.append(t, z);
      const fin = () => { f.remove(); document.removeEventListener('keydown', k, true); }, k = e => { if (e.key === 'Escape') { e.stopPropagation(); fin(); } }; b.addEventListener('click', e => { e.stopPropagation(); fin(); }); f.addEventListener('click', e => { if (e.target === f || e.target === z) fin(); }); document.addEventListener('keydown', k, true); document.body.append(f); if (tel) b.focus();
      try { const R = await A.pages(await d, ty, nom, 20, 1300); for (const x of R) { const i = document.createElement('img'); i.src = x; i.alt = nom; z.append(i); } s.textContent = genre(ty, nom) === 'pdf' ? (R.total > R.length ? R.length + ' premières pages sur ' + R.total : R.length + ' page' + (R.length > 1 ? 's' : '')) : R[0] && !genre(ty, nom) ? '' : 'Aperçu du contenu : la mise en page exacte est dans le fichier (⬇)'; if (!R.length) s.textContent = 'Document vide'; } catch (e) { s.textContent = 'Aperçu impossible (' + (e && e.name === 'PasswordException' ? 'document protégé par mot de passe' : (e && e.message) || e) + ') : téléchargez le fichier avec ⬇'; } }
  };
  return A;
})();
/* ===== Vignettes des pièces jointes (28/12/2026) ===== */
// Même code dans l'application de l'équipe et celle de la direction. VGN.html(cle, nom, type, lire) donne un bouton avec l'aperçu
// (image, première page d'un PDF, contenu d'un Word, Excel ou PowerPoint), agrandi d'un clic. lire() rend un fichier, un Blob ou une adresse data:.
// Rien n'est gardé en dehors de la page. Sans aperçu possible (ancien Word, vidéo…) : une icône claire avec le type.
window.VGN = (() => {
  const R = new Map(), CLE = new WeakMap(), N = {no: 0, file: Promise.resolve(), rac: new Set()}, S = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const ext = n => (/\.([a-z0-9]{1,5})$/i.exec(String(n || '')) || [])[1]?.toLowerCase() || '', img = x => /^image\//.test(x.type) || /^(png|jpe?g|webp|gif|hei[cf]|bmp)$/.test(ext(x.nom));
  const ico = x => { const e = ext(x.nom), t = x.type; return img(x) ? ['🖼️', e || 'image'] : e === 'pdf' || /pdf/.test(t) ? ['📕', 'PDF'] : /^(docx?|odt|rtf)$/.test(e) || /word/.test(t) ? ['📘', 'Word'] : /^(xlsx?|ods|csv)$/.test(e) || /sheet|excel|csv/.test(t) ? ['📗', 'Excel'] : /^(pptx?|odp)$/.test(e) || /presentation|powerpoint/.test(t) ? ['📙', 'PowerPoint'] : /^video\//.test(t) ? ['🎬', 'Vidéo'] : /^audio\//.test(t) ? ['🎵', 'Audio'] : ['📄', e || 'fichier']; };
  const texte = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => ko(new Error('fichier illisible')); r.readAsDataURL(b); });
  const donnees = x => x.d || (x.d = Promise.resolve().then(x.lire).then(async v => { const d = v instanceof Blob ? await texte(v) : String(v || ''); if (!/^data:/.test(d)) throw new Error('fichier illisible'); if (!x.type) x.type = (/^data:([^;,]+)/.exec(d) || [])[1] || ''; if (d.length > 3e6) setTimeout(() => { x.d = null; }, 60000); return d; }).catch(e => { x.d = null; throw e; }));
  const reduire = d => new Promise((ok, ko) => { const i = new Image(); i.onerror = () => ko(new Error('format sans aperçu')); i.onload = () => { const z = Math.min(1, 760 / Math.max(i.naturalWidth, 1)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * z)); c.height = Math.max(1, Math.round(i.naturalHeight * z)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .85)); }; i.src = d; });
  const faire = async x => { const d = await donnees(x); if (img(x)) return reduire(d); const P = await APD.pages(d, x.type, x.nom, 1, 760); if (!P.length) throw new Error('document vide'); return P[0]; };
  const dedans = x => x.m ? `<img src="${x.m}" alt=""${x.l ? ' class="l"' : ''}>` : `<span class="vgn-i${x.t ? ' att' : ''}" aria-hidden="true">${ico(x)[0]}<small>${S(ico(x)[1])}</small></span>`;
  const tous = q => [document, ...N.rac].flatMap(r => [...r.querySelectorAll(q)]);
  const partout = x => tous('.vgn').forEach(b => { if (b.dataset.vgn === x.cle) { b.innerHTML = dedans(x); if (x.m) b.dataset.ok = 1; } });
  // Les fichiers déjà enregistrés sont lus l'un après l'autre, pour ne pas charger la connexion
  const lancer = x => { if (x.m || x.ko || x.t || !(img(x) || APD.peut(x.type, x.nom) || (!x.type && !ext(x.nom)))) return; x.t = 1; partout(x); const f = () => faire(x).then(async m => { const i = new Image(); i.src = m; await i.decode(); x.l = i.naturalWidth > i.naturalHeight; x.m = m; }, () => { x.ko = 1; }).then(() => { x.t = 0; partout(x); }); if (x.local) f(); else N.file = N.file.then(f); };
  const vue = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(o => { if (o.isIntersecting) { vue.unobserve(o.target); const x = R.get(o.target.dataset.vgn); if (x) lancer(x); } }), {rootMargin: '200px'}) : null;
  const poser = () => tous('.vgn:not([data-ok])').forEach(b => { b.dataset.ok = 1; const x = R.get(b.dataset.vgn); if (!x || x.m || x.ko) return; if (x.local || !vue) lancer(x); else vue.observe(b); });
  const suivi = new MutationObserver(poser); suivi.observe(document.documentElement, {childList: true, subtree: true});
  const ouvrir = cle => { const x = R.get(cle); if (!x) return; const f = () => { APD.voir(donnees(x), x.type, x.nom, true); const g = A.sup && A.sup(cle), h = [...document.querySelectorAll('.apd')].pop(), z = h && h.querySelector('.apd-t'); if (!g || !z) return; const s = document.createElement('button'), q = z.lastElementChild; s.type = 'button'; s.className = 'apd-su'; s.textContent = '🗑 Supprimer'; s.addEventListener('click', e => { e.stopPropagation(); q.click(); g(); }); q.before(s); }; if (x.type || ext(x.nom)) f(); else donnees(x).then(f, f); };
  document.addEventListener('click', e => { const c = e.composedPath()[0], b = c && c.closest && c.closest('.vgn'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); ouvrir(b.dataset.vgn); }, true);
  const A = {
    racine(r) { if (r === document || N.rac.has(r)) return; N.rac.add(r); suivi.observe(r, {childList: true, subtree: true}); poser(); }, // écran isolé (portail)
    html(cle, nom, type, lire, cls) { let x = R.get(cle); if (!x) R.set(cle, x = {cle, nom: String(nom || 'Document'), type: String(type || ''), lire}); return `<button type="button" class="vgn${cls ? ' ' + cls : ''}" data-vgn="${S(cle)}" title="Agrandir ${S(x.nom)}" aria-label="Agrandir ${S(x.nom)}">${dedans(x)}</button>`; },
    // un fichier que la personne vient de choisir : aperçu immédiat, avant tout envoi
    local(cle, f, nom) { R.set(cle, {cle, nom: nom || f.name || 'Document', type: f.type || '', lire: () => f, local: 1}); return cle; },
    fichier(f, cls) { if (!CLE.has(f)) CLE.set(f, A.local('f' + ++N.no, f)); return A.html(CLE.get(f), '', '', null, cls); },
    noeud(h) { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild; }, ouvrir
  };
  return A;
})();
/* ===== fin des vignettes ===== */
