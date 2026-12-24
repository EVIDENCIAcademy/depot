// Application EVIDENCIA · affichage téléphone (22/12/2026) : barre de boutons, messagerie plein écran,
// touche retour, guide d'installation iPhone / Android. N'écrit rien en base ; s'appuie sur les boutons existants.
(() => {
  'use strict';
  const $ = id => document.getElementById(id), tel = matchMedia('(max-width:700px)'), corps = document.body;
  const el = (t, a, ...x) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a || {})) k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); e.append(...x); return e; };
  const ua = navigator.userAgent, ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const ios = /iPhone|iPad|iPod/.test(ua) || ipad, android = /Android/.test(ua), mobile = ios || android;
  const installe = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const adresse = location.origin + location.pathname.replace(/index\.html$/, '');

  // ---------- Messagerie : liste d'abord, discussion ensuite ----------
  // conv = une discussion est ouverte en plein écran. portail.js demande listeSeule() avant de marquer « lu » ou « vu » :
  // tant que la personne ne voit que la liste, aucun message n'est marqué.
  let conv = !/^#messages/.test(location.hash);
  const menuBt = v => document.querySelector('#menu button[data-v="' + v + '"]');
  window.EVM = { listeSeule: () => tel.matches && !conv };
  document.addEventListener('click', e => {
    if (!tel.matches || !(e.target instanceof Element)) return;
    if (e.target.closest('#menu button[data-v=messages]')) conv = false;
    if (e.target.closest('.wa-item')) conv = true;
  }, true);
  document.addEventListener('click', e => { // « Membres / nom » : le formulaire s'affiche dans la liste
    if (tel.matches && e.target instanceof Element && e.target.closest('.wa-tete .btn') && document.querySelector('.wa-liste .wa-form')) { conv = false; appliquer(); }
    if (tel.matches && $('ecran-portail').classList.contains('menu-ouvert') && e.target instanceof Element && !e.target.closest('.lateral,#onglets-m')) $('ecran-portail').classList.remove('menu-ouvert');
  });
  const versListe = () => { const b = menuBt('messages'); if (b) b.click(); };
  function appliquer() {
    const wa = document.querySelector('#contenu .wa');
    if (!wa) conv = true; // un message ouvert depuis une alerte ou une tâche arrive directement dans la discussion
    const plein = !!wa && conv && tel.matches; corps.classList.toggle('m-conv', plein);
    if (wa) { const t = wa.querySelector('.wa-tete'); if (t && !t.querySelector('.m-retour')) t.prepend(el('button', { class: 'm-retour', type: 'button', 'aria-label': 'Retour aux discussions', onclick: versListe }, '‹'));
      const ta = wa.querySelector('.wa-saisie textarea'); if (ta && tel.matches) { ta.placeholder = 'Message'; ta.setAttribute('enterkeyhint', 'send'); }
      if (plein) requestAnimationFrame(() => { const z = wa.querySelector('.wa-msgs'); if (z) z.scrollTop = z.scrollHeight; }); }
  }
  new MutationObserver(appliquer).observe($('contenu'), { childList: true });

  // ---------- Barre de boutons du bas ----------
  const barre = el('nav', { id: 'onglets-m', 'aria-label': 'Navigation' });
  $('ecran-portail').append(barre);
  const CHOIX = [[['accueil', 'journee'], '🏠', 'Accueil'], [['monplanning', 'planning'], '📅', 'Planning'], [['messages'], '💬', 'Messages'], [['taches', 'prospection'], '✅', 'Tâches']];
  function onglets() {
    barre.replaceChildren(); let trouve = false;
    for (const [cles, ico, lib] of CHOIX) {
      const v = cles.find(menuBt); if (!v) continue;
      const src = menuBt(v), n = src.querySelector('.compteur'), on = src.classList.contains('actif'); trouve = trouve || on;
      barre.append(el('button', { type: 'button', class: on ? 'actif' : '', onclick: () => { menuBt(v).click(); } }, el('i', {}, v === 'prospection' ? '📈' : ico), v === 'prospection' ? 'Prospects' : lib, ...(n ? [el('em', {}, n.textContent)] : [])));
    }
    barre.append(el('button', { type: 'button', class: trouve ? '' : 'actif', onclick: e => { e.stopPropagation(); $('ecran-portail').classList.toggle('menu-ouvert'); } }, el('i', {}, '☰'), 'Menu'));
  }
  new MutationObserver(onglets).observe($('menu'), { childList: true });

  // ---------- Clavier du téléphone : la discussion garde la hauteur visible ----------
  const vv = window.visualViewport;
  const taille = () => { if (!vv) return; const r = document.documentElement.style; r.setProperty('--m-h', vv.height + 'px'); r.setProperty('--m-haut', vv.offsetTop + 'px'); };
  if (vv) { vv.addEventListener('resize', taille); vv.addEventListener('scroll', taille); taille(); }
  const champ = e => e && e.matches && e.matches('textarea,select,input:not([type=checkbox]):not([type=file]):not([type=radio])');
  document.addEventListener('focusin', e => corps.classList.toggle('m-saisie', !!champ(e.target)));
  document.addEventListener('focusout', () => setTimeout(() => corps.classList.toggle('m-saisie', !!champ(document.activeElement)), 50));

  // ---------- Touche ou geste « retour » : revient d'un écran au lieu de fermer l'application ----------
  const armer = () => history.pushState({ evm: 1 }, '', location.href);
  if (tel.matches && mobile) {
    let arme = false; addEventListener('pointerup', () => { if (!arme) { arme = true; armer(); } });
    addEventListener('popstate', () => {
      if ($('ecran-portail').hidden) { arme = false; return; }
      const ret = document.querySelector('#contenu .fil .btn');
      if ($('jf-lec')) $('jf-fermer').click(); else if (!$('voile').hidden) ($('p-retour') || $('p-fermer')).click();
      else if ($('ecran-portail').classList.contains('menu-ouvert')) $('ecran-portail').classList.remove('menu-ouvert');
      else if (corps.classList.contains('m-conv')) versListe();
      else if (ret && /Retour/.test(ret.textContent)) ret.click();
      else { const a = menuBt('accueil'); if (a && !a.classList.contains('actif')) a.click(); else { arme = false; return; } }
      armer();
    });
  }

  // ---------- Installation sur le téléphone ----------
  let invite = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
  const PARTAGE = () => { const n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'), p = document.createElementNS(n, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    for (const [k, v] of Object.entries({ d: 'M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v); s.append(p); return s; };
  const etapes = L => el('ol', { class: 'm-etapes' }, ...L.map(x => el('li', {}, el('span', {}, ...[].concat(x)))));
  const guideIos = () => [el('h3', {}, 'iPhone ou iPad, avec Safari'), etapes([['Touchez Partager ', PARTAGE(), '. S\'il n\'est pas visible, ouvrez d\'abord le menu dans la barre d\'adresse.'], 'Choisissez « Sur l\'écran d\'accueil ».', 'Laissez « Ouvrir comme app web » activé, puis touchez « Ajouter ».'])];
  const guideAndroid = () => [el('h3', {}, 'Android, avec Chrome'), etapes(['Touchez ⋮ en haut à droite.', 'Choisissez « Ajouter à l\'écran d\'accueil » ou « Installer l\'application ».', 'Touchez « Installer ».'])];
  function guide() {
    const c = $('p-corps'); c.replaceChildren(el('h2', {}, '📲 Installer EVIDENCIA sur mon téléphone'));
    if (installe()) c.append(el('p', {}, '✓ C\'est déjà installé : vous utilisez l\'application EVIDENCIA.'));
    else {
      if (invite) c.append(el('button', { class: 'btn btn-plein m-direct', type: 'button', onclick: async () => { const e = invite; invite = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); if (r.outcome === 'accepted') $('p-fermer').click(); else guide(); } }, '📥 Installer maintenant'));
      else c.append(...(ios ? guideIos() : guideAndroid()));
      c.append(el('p', {}, el('b', {}, 'Ensuite : '), 'touchez l\'icône EVIDENCIA et connectez-vous une fois. Les mises à jour arrivent toutes seules.'));
      const cp = el('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(adresse); cp.textContent = '✓ Adresse copiée'; } catch (e) { cp.textContent = adresse; } } }, 'Copier l\'adresse');
      c.append(el('p', {}, 'Le bouton n\'apparaît pas ? Copiez l\'adresse et ouvrez-la dans ' + (ios ? 'Safari' : 'Chrome') + '.'), cp);
    }
    $('voile').hidden = false;
  }
  if (mobile) {
    const gros = el('button', { class: 'm-install', type: 'button', onclick: guide }, '📲 Installer sur mon téléphone'); gros.hidden = installe();
    const ligne = $('b-install-c') && $('b-install-c').closest('p'); if (ligne) { ligne.hidden = true; ligne.before(gros); }
    const b = $('b-install'); if (b) { b.textContent = '📲 Installer sur mon téléphone'; b.addEventListener('click', e => { e.stopImmediatePropagation(); $('ecran-portail').classList.remove('menu-ouvert'); guide(); }, true); }
    addEventListener('appinstalled', () => { gros.hidden = true; });
    if (/[?&]installer\b/.test(location.search) && !installe()) guide(); // lien direct : …/app/?installer
  }
  tel.addEventListener('change', appliquer); onglets(); appliquer();
})();
