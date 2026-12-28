// EVIDENCIA · lecteur d'un gros fichier de la Messagerie, ouvert par un lien signé qui expire (28/12/2026).
(async () => {
  const $ = i => document.getElementById(i), j = new URLSearchParams(location.search).get('j') || '', dit = t => { $('e').hidden = !t; $('e').textContent = t; };
  const C = window.PORTAIL || {}, u = (C.url || 'https://kmjmmyymmkczlaauyzlx.supabase.co') + '/functions/v1/fichiers?j=' + encodeURIComponent(j);
  if (!j) return dit('Ce lien est incomplet. Rouvrez le fichier depuis la Messagerie.');
  try {
    const t = await fetch(u, { method: 'HEAD' }); if (!t.ok) return dit(t.status === 403 ? 'Ce lien a expiré. Rouvrez le fichier depuis la Messagerie.' : 'Fichier introuvable.');
    const type = (t.headers.get('content-type') || '').split(';')[0], nom = decodeURIComponent((/filename\*=UTF-8''([^;]+)/.exec(t.headers.get('content-disposition') || '') || [])[1] || 'Fichier'), taille = +(t.headers.get('content-length') || 0);
    $('n').textContent = document.title = nom; $('dl').href = u + '&dl=1'; $('dl').hidden = false; const poser = e => { dit(''); $('m').append(e); };
    if (/^(video|audio)\//.test(type)) { const v = document.createElement(type.slice(0, 5)); v.controls = v.playsInline = true; v.src = u; v.onerror = () => dit('Ce navigateur ne lit pas ce format : téléchargez le fichier.'); return poser(v); }
    if (/^image\/(png|jpeg|gif|webp|svg\+xml|avif)/.test(type)) { const i = new Image(); i.alt = nom; i.src = u; return poser(i); }
    if (!APD.peut(type, nom) || taille > 80 * 1048576) return dit('Pas d\'aperçu pour ce fichier : cliquez sur « Télécharger ».');
    APD.pdfjs = () => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'pdfjs/pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs/pdf.worker.min.js'; ok(pdfjsLib); }; s.onerror = ko; document.head.append(s); });
    const b = await (await fetch(u)).blob(), d = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(new Blob([b], { type })); }), P = await APD.pages(d, type, nom, 30, 1300);
    if (!P.length) throw new Error('vide'); dit(''); for (const x of P) { const i = new Image(); i.alt = nom; i.src = x; $('m').append(i); } if (P.total > P.length) { const p = document.createElement('p'); p.textContent = P.length + ' premières pages sur ' + P.total + '. Téléchargez le fichier pour tout lire.'; $('m').append(p); }
  } catch (e) { dit('Aperçu impossible ici : cliquez sur « Télécharger ».'); }
})();
