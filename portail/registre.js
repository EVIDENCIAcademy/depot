// EVIDENCIA · Registre des attestations (28/12/2026) : le tableau que la direction et l'équipe remplissent, repris du fichier Drive.
// Même fichier dans l'application de la direction et sur le site de l'équipe. Il s'affiche dans une zone isolée et n'écrit que par les fonctions reçues.
window.EVIDENCIA_REGISTRE = api => {
  const CSS = `
*{box-sizing:border-box}
.r{--n:#072F61;--s:#38B6FF;--g:#7281A4;--fond:#fff;--carte:#fff;--enc:#0f1b33;--gris:#5c6785;--trait:#e3e7ef;--pale:#F3F8FD;font-family:Nunito,system-ui,sans-serif;color:var(--enc);font-size:14px;line-height:1.35}
:host([data-theme=dark]) .r{--fond:#0b1424;--carte:#13203a;--enc:#e8eef8;--gris:#9fb0cc;--trait:#223253;--pale:#172844}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--s);outline-offset:1px}
.saisie{background:var(--carte);border:1px solid var(--trait);border-radius:16px;padding:16px 18px;margin:0 0 14px;display:grid;grid-template-columns:auto minmax(150px,1fr) minmax(190px,1.7fr) 92px auto;gap:12px;align-items:end;width:auto}
.saisie label{font-weight:700;font-size:13.5px}
.saisie input{margin-top:5px;min-height:46px}
.saisie .b{min-height:46px;padding:9px 20px}
.suiv{background:var(--s);color:#072F61;border-radius:12px;padding:7px 16px 8px;min-width:172px;align-self:stretch;display:flex;flex-direction:column;justify-content:center}
.suiv span{font-size:12.5px;font-weight:700}.suiv b{font-size:25px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap}
.pied{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;color:var(--gris);font-size:13px;margin-top:-2px}
.lien{border:0;background:none;padding:6px 0;color:var(--n);font-weight:800;text-decoration:underline;min-height:32px;font-size:13px}:host([data-theme=dark]) .lien{color:#9fd8ff}
.sync:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#1E9E5A;margin-right:7px}.sync.ko:before{background:#c0362c}.sync.vieux:before{background:#E8891C}
.alerte{border:1px solid #F0B7B2;border-left:5px solid #c0362c;background:#FFF5F4;color:#5b1a15;border-radius:12px;padding:10px 14px;margin:0 0 12px}
:host([data-theme=dark]) .alerte{background:#3a1d1d;color:#ffd9d5;border-color:#6d2f2a}
.alerte summary{font-weight:800;cursor:pointer}.alerte ul{margin:8px 0 2px;padding-left:20px}.alerte li{margin:3px 0}
.alerte button{border:0;background:none;padding:0;text-decoration:underline;font-weight:800}
.barre{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
.barre input[type=search]{flex:1 1 240px;min-height:42px;border:1px solid var(--trait);background:var(--carte);border-radius:11px;padding:8px 12px}
.p{border:1px solid var(--trait);background:var(--carte);border-radius:20px;padding:7px 13px;font-weight:700;min-height:42px}
.p b{font-weight:900;margin-left:5px;font-variant-numeric:tabular-nums}
.p.on{background:var(--n);border-color:var(--n);color:#fff}
:host([data-theme=dark]) .p.on{background:var(--s);border-color:var(--s);color:#072F61}
.b{border:1px solid var(--n);background:var(--n);color:#fff;border-radius:11px;padding:9px 16px;font-weight:800;min-height:42px}
.b:hover{background:#0d4488}.b[disabled]{opacity:.55}
.b.c{background:var(--carte);color:var(--enc);border-color:var(--trait)}.b.c:hover{border-color:var(--s)}
:host([data-theme=dark]) .b:not(.c){background:var(--s);border-color:var(--s);color:#072F61}
.zone{border:1px solid var(--trait);border-radius:14px;overflow:auto;background:var(--carte)}
table{border-collapse:separate;border-spacing:0;width:100%;min-width:700px}
th{position:sticky;top:0;background:var(--n);color:#fff;text-align:left;font-size:13px;font-weight:800;padding:10px 9px;white-space:nowrap}
td{padding:10px 9px;border-top:1px solid var(--trait);vertical-align:top}
tbody tr:nth-child(even) td{background:var(--pale)}tbody tr.neuf td{background:#DDF3E6}:host([data-theme=dark]) tbody tr.neuf td{background:#14301f}
td:first-child{border-left:6px solid var(--c)}
.ver{--c:#1E9E5A}.ora{--c:#E8891C}.rou{--c:#c0362c}.gri{--c:#A9B4C9}
.ser{font-weight:900;font-size:16px;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--n)}:host([data-theme=dark]) .ser{color:#9fd8ff}
.ser.v{font-weight:700;font-size:13px;color:var(--gris)}
.cli{font-weight:800;display:block}.obj{color:var(--enc)}.pt{display:block;color:var(--gris);font-size:13px}
.ty{display:inline-block;border-radius:6px;padding:1px 8px;font-size:12px;font-weight:800;margin-top:4px;background:#E1E5EE;color:#33405e}
.ty.certificat{background:var(--s);color:var(--n)}.ty.bonne{background:#5d6c90;color:#fff}
.nb{text-align:center;font-weight:800;font-variant-numeric:tabular-nums}
.et{min-width:104px}.t-obj{min-width:240px}
.ck{border:1.5px solid var(--trait);background:var(--carte);border-radius:20px;padding:5px 12px;font-weight:800;font-size:13px;min-height:34px;white-space:nowrap;color:var(--gris)}
.ck.oui{background:#DDF3E6;border-color:#8FD1AB;color:#0F6A39}:host([data-theme=dark]) .ck.oui{background:#14301f;border-color:#2f7a4d;color:#8fe0b0}
.ck:hover{border-color:var(--s)}
.mod{border:1px solid var(--trait);background:var(--carte);border-radius:9px;padding:6px 12px;font-weight:800;min-height:34px}.mod:hover{border-color:var(--s)}
.lie{grid-column:1/-1;background:var(--pale);border-radius:10px;padding:9px 13px}.lie[hidden]{display:none}.rl{margin:0}.saisie .lie select{display:block;width:100%;margin-top:5px;min-height:44px;border:1.5px solid var(--s);background:var(--fond);border-radius:10px;padding:8px 11px;font-weight:700}
.rel{display:inline-block;margin-top:4px;font-size:12.5px;font-weight:800;color:#1F5FA8}:host([data-theme=dark]) .rel{color:#8cc8ff}
.vide{padding:26px;text-align:center;color:var(--gris)}
.plus{display:block;margin:12px auto}
.leg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:10px 0 0;color:var(--gris);font-size:13px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--c);margin-right:6px;vertical-align:-1px}
.voile{position:fixed;inset:0;background:rgba(7,25,55,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:4vh 14px;overflow:auto}
form{background:var(--carte);border-radius:18px;padding:22px 24px;width:min(640px,100%);display:grid;grid-template-columns:1fr 1fr;gap:14px}
form h3{grid-column:1/-1;margin:0;font-size:21px;font-weight:900}
form .l{grid-column:1/-1}
form label{font-weight:700;display:block}
form input,form select,form textarea{display:block;width:100%;margin-top:5px;border:1.5px solid var(--trait);background:var(--fond);border-radius:10px;padding:9px 11px;min-height:44px;font-weight:400}
form textarea{min-height:64px;resize:vertical}
form details{grid-column:1/-1}form summary{font-weight:800;cursor:pointer;padding:6px 0;min-height:36px}.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px}
.tys,.cks{display:flex;flex-wrap:wrap;gap:8px}
.res{grid-column:1/-1;background:var(--pale);border-radius:10px;padding:10px 13px;font-weight:700}.res b{font-weight:900}
.er{grid-column:1/-1;color:#c0362c;font-weight:800}:host([data-theme=dark]) .er{color:#ff9d94}.er:empty{display:none}
.acts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.acts .g{margin-right:auto}
@media(max-width:720px){
.t-obj,.et{min-width:0}
.saisie{grid-template-columns:1fr 96px;padding:14px}.saisie .suiv,.saisie .l2,.saisie .b{grid-column:1/-1}.saisie .suiv{padding:10px 14px}
.zone{border:0;background:none;overflow:visible}table,tbody{display:block;min-width:0}thead{display:none}
tbody tr{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;border:1px solid var(--trait);border-left:6px solid var(--c);border-radius:14px;background:var(--carte);padding:12px;margin:0 0 10px}
td,td:first-child,tbody tr:nth-child(even) td{display:block;border:0;padding:0;background:none}
.t-ser{order:1}.t-nb{order:2;text-align:right}.t-obj{grid-column:1/-1;order:3}.t-p{order:4}.t-e{order:5}.t-m{order:8;grid-column:1/-1}
.t-nb:after{content:" attestation(s)";font-weight:600;color:var(--gris)}.ck,.mod{width:100%;min-height:44px}
form:not(.saisie){grid-template-columns:1fr;padding:18px 16px}}
@media(prefers-reduced-motion:no-preference){.ck,.mod,.b{transition:background .15s,border-color .15s}}`;
  const el = document.createElement('div'), R = el.attachShadow({mode: 'open'}), F = new CSSStyleSheet(); F.replaceSync(CSS); R.adoptedStyleSheets = [F];
  const z = document.createElement('div'); z.className = 'r'; R.append(z);
  const E = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), sa = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const S = {client: '', objet: '', nb: ''}, typ = v => /^\s*certificat/i.test(v) ? 'certificat' : /bonne\s+ex/i.test(v) ? 'bonne' : 'formation';
  const o = {q: '', f: '', lim: 40, x: null, err: '', form: null, busy: false};
  const TY = {formation: 'Attestation de formation', certificat: 'Certificat', bonne: 'Bonne exécution'}, MO = ['E-mail', 'FedEx', 'UPS', 'Remis sur place'];
  const ref = (l, n) => l.an + '|' + n, date = d => d ? d.split('-').reverse().join('/') : '', auj = () => new Date().toLocaleDateString('fr-CA', {timeZone: 'Africa/Algiers'});
  const plage = l => l.pl.map(([a, b]) => a === b ? ref(l, a) : ref(l, a) + ' à ' + b).join(', ');
  const heure = t => new Date(t).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers'}).replace(':', ' h ');
  function lignes(){ return (o.x ? o.x.lignes : []).filter(l => !l.retire); }
  // doublons (deux lots se partagent un numéro) et numéros absents, année par année
  function controle(){ const ko = new Map(), msg = [], T = lignes().filter(l => l.pl.length), nom = l => [l.d.client, l.d.objet].filter(Boolean).join(' · ').slice(0, 70);
    for (const an of new Set(T.map(l => l.an))){ const P = T.filter(l => l.an === an).flatMap(l => l.pl.map(([a, b]) => ({a, b, l}))).sort((x, y) => x.a - y.a); let fin = null, av = null;
      for (const p of P){ if (fin != null && p.a <= fin.b && p.l !== fin.l){ const a = p.a, b = Math.min(p.b, fin.b); ko.set(p.l.id, 1); ko.set(fin.l.id, 1); msg.push({ids: [fin.l.id, p.l.id], t: `${a === b ? 'Le ' + a + ' est donné' : 'Les numéros ' + a + ' à ' + b + ' sont donnés'} deux fois : « ${nom(fin.l)} » et « ${nom(p.l)} »`}); }
        else if (av != null && p.a > av + 1) msg.push({ids: [], t: av + 1 === p.a - 1 ? `Le ${av + 1} n'est inscrit nulle part` : `Les numéros ${av + 1} à ${p.a - 1} ne sont inscrits nulle part`});
        if (!fin || p.b > fin.b) fin = p; av = Math.max(av ?? 0, p.b); } }
    return {ko, msg}; }
  // sessions sans numéro du même client : la ligne et la session se relient (31/12)
  const mots = c => sa(c).split(/[^a-z0-9]+/).filter(w => w.length > 2), per = s => s.debut ? (s.fin && s.fin !== s.debut ? 'du ' + date(s.debut) + ' au ' + date(s.fin) : 'le ' + date(s.debut)) : '';
  const candid = c => { const m = mots(c); return m.length && api.sessions ? api.sessions().filter(s => mots(s.client).some(w => m.includes(w))).slice(0, 30) : []; };
  const choixS = (L, v, non) => `<option value="">${non}</option>` + L.map(s => `<option value="${E(s.id)}"${s.id === v ? ' selected' : ''}>${E([s.titre, per(s)].filter(Boolean).join(' · ').slice(0, 120))}</option>`).join('');
  const etat = (l, ko) => ko.has(l.id) ? 'rou' : l.d.env === 'oui' ? (l.pl.length ? 'ver' : 'gri') : l.pl.length || l.d.prep === 'oui' ? 'ora' : 'gri';
  const FI = [['', 'Toutes', () => true], ['env', 'À envoyer', l => l.d.env !== 'oui'], ['sans', 'Sans numéro', l => !l.pl.length], ['ko', 'Numéros à vérifier', (l, ko) => ko.has(l.id)]];
  function rendre(){
    const a = R.activeElement, ici = a && a.id && !o.form ? [a.id, a.selectionStart] : null;
    if (!o.x){ z.innerHTML = `<p class="vide">${o.err ? E(o.err) : 'Chargement du registre…'}</p>${o.err ? '<button class="b plus" id="re">Réessayer</button>' : ''}`; const b = R.getElementById('re'); if (b) b.onclick = () => charger(true); return; }
    const {ko, msg} = controle(), T = lignes(), q = sa(o.q).split(/\s+/).filter(Boolean), der = o.x.dernier, an = o.x.an, f = FI.find(x => x[0] === o.f) || FI[0];
    const nq = /^\d+$/.test(o.q.trim()) ? +o.q : null, V = T.filter(l => f[2](l, ko) && (!q.length || (nq && l.pl.some(([a, b]) => nq >= a && nq <= b)) || q.every(m => sa([l.d.client, l.d.objet, l.d.obs, l.d.mode, l.d.interv, l.d.form, l.d.drv, TY[l.d.type], plage(l)].join(' ')).includes(m))));
    V.sort((x, y) => (y.pl.length ? 1 : 0) - (x.pl.length ? 1 : 0) || y.an - x.an || (y.pl.length ? y.pl[y.pl.length > 1 ? 0 : 0][1] - x.pl[0][1] : 0));
    const age = o.x.lu ? (Date.now() - Date.parse(o.x.lu)) / 6e4 : 1e9, s = api.sync ? api.sync() : {};
    const cl = [...new Set(T.map(l => l.d.client).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'fr'));
    z.innerHTML = `<form class="saisie" id="sa" novalidate autocomplete="off"><div class="suiv" aria-live="polite"><span id="su-t"></span><b id="su"></b></div>
      <label class="l2">Client ou bénéficiaire<input id="s-client" maxlength="160" list="cls" value="${E(S.client)}" placeholder="Ex. BIOLUX"></label><datalist id="cls">${cl.map(c => `<option value="${E(c)}">`).join('')}</datalist>
      <label class="l2">Formation ou objet<input id="s-objet" maxlength="300" value="${E(S.objet)}" placeholder="Ex. Commerce extérieur"></label>
      <label>Nombre<input id="s-nb" inputmode="numeric" maxlength="3" value="${E(S.nb)}" placeholder="1"></label><button class="b" id="s-ok">Enregistrer</button>
      <label class="lie" id="s-lie" hidden>Pour quelle session de ce client ?<select id="s-ses"></select></label>
      <div class="er" id="s-er" role="alert"></div>
      <div class="pied"><span>Le numéro se met tout seul, à la suite du dernier : <b>${der ? E(an + '|' + der) : 'aucun en ' + an}</b>.</span><button type="button" class="lien" id="aj">L'attestation a déjà un numéro</button>
      <span class="sync ${s.err ? 'ko' : age > (api.direct ? 5 : 90) ? 'vieux' : ''}">${s.err ? 'Fichier Drive non lu : ' + E(s.err) : o.x.lu ? 'Fichier Drive lu ' + (age > 1200 ? 'le ' + new Date(o.x.lu).toLocaleDateString('fr-FR', {timeZone: 'Africa/Algiers'}) + ' ' : '') + 'à ' + heure(o.x.lu) : 'Fichier Drive pas encore lu'}</span></div></form>
      <div class="barre"><input type="search" id="q" placeholder="Rechercher un client, un nom, un numéro…" value="${E(o.q)}" aria-label="Rechercher dans le registre">${FI.map(([k, t, g]) => { const n = T.filter(l => g(l, ko)).length; return k && !n && !(k === 'ko' && msg.length) ? '' : `<button type="button" class="p${o.f === k ? ' on' : ''}" data-f="${k}" aria-pressed="${o.f === k}">${t}<b>${k === 'ko' ? msg.length : n}</b></button>`; }).join('')}</div>
      ${o.f === 'ko' && msg.length ? `<div class="alerte"><ul>${msg.map((m, i) => `<li>${E(m.t)}${m.ids.length ? ` <button type="button" data-voir="${i}">Voir les deux lignes</button>` : ''}</li>`).join('')}</ul></div>` : ''}
      <div class="zone"><table><thead><tr><th>Numéros</th><th>Client et formation</th><th>Nombre</th><th>Préparée</th><th>Envoyée</th><th></th></tr></thead><tbody>${V.slice(0, o.lim).map(l => { const d = l.d, p = d.prep === 'oui', e = d.env === 'oui';
        return `<tr class="${etat(l, ko)}${o.neuf === l.id ? ' neuf' : ''}"><td class="t-ser"><span class="ser${l.pl.length ? '' : ' v'}">${l.pl.length ? l.pl.map(([a, b]) => a === b ? E(ref(l, a)) : E(ref(l, a)) + ' à ' + b).join('<br>') : 'Sans numéro'}</span></td>
        <td class="t-obj">${d.client ? `<span class="cli">${E(d.client)}</span>` : ''}<span class="${d.client ? 'obj' : 'cli'}">${E(d.objet)}</span>${d.interv || d.form ? `<span class="pt">${E([d.interv, d.form].filter(Boolean).join(' · '))}</span>` : ''}${d.date || d.mode || d.obs ? `<span class="pt">${E([d.date || d.mode ? ['Envoi', d.date ? 'le ' + date(d.date) : '', d.mode ? 'par ' + d.mode : ''].filter(Boolean).join(' ') : '', d.obs].filter(Boolean).join(' · ').replace('par Remis sur place', ': remis sur place'))}</span>` : ''}${d.type && d.type !== 'formation' ? `<span class="ty ${E(d.type)}">${E(TY[d.type] || '')}</span>` : ''}${l.ses ? ' <span class="rel">✓ Reliée à sa session</span>' : ''}</td>
        <td class="nb t-nb">${E(d.nb || '—')}</td><td class="et t-p"><button type="button" class="ck${p ? ' oui' : ''}" data-k="prep" data-id="${E(l.id)}" aria-pressed="${p}">${p ? '✓ Préparée' : 'À vérifier'}</button></td><td class="et t-e"><button type="button" class="ck${e ? ' oui' : ''}" data-k="env" data-id="${E(l.id)}" aria-pressed="${e}">${e ? '✓ Envoyée' : 'À envoyer'}</button></td><td class="t-m"><button type="button" class="mod" data-mod="${E(l.id)}">Modifier</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="vide">Aucune ligne ne correspond. Effacez la recherche ou choisissez « Toutes ».</td></tr>'}</tbody></table></div>
      ${V.length > o.lim ? `<button type="button" class="b c plus" id="pl">Afficher les ${V.length - o.lim} autres lignes</button>` : ''}
      <div class="leg"><span class="ver"><i></i>Envoyée</span><span class="ora"><i></i>Préparée, à envoyer</span><span class="rou"><i></i>Numéro à vérifier</span><span class="gri"><i></i>Sans numéro</span></div>`;
    const $ = i => R.getElementById(i), T2 = (s, g) => z.querySelectorAll(s).forEach(g);
    $('q').oninput = e => { o.q = e.target.value; o.f = ''; o.lim = 40; clearTimeout(o.t); o.t = setTimeout(rendre, 180); }; $('aj').onclick = () => ouvrir(null);
    const pl = $('pl'); if (pl) pl.onclick = () => { o.lim = 1e4; rendre(); };
    const suite = () => { const n = /^\d+$/.test(S.nb.trim()) && +S.nb ? +S.nb : 1, a = der + 1; $('su-t').textContent = n > 1 ? 'Prochains numéros' : 'Prochain numéro'; $('su').textContent = an + '|' + a + (n > 1 ? ' à ' + (a + n - 1) : ''); };
    const lieS = () => { const L = candid(S.client), x = $('s-ses'); if (!L.some(s => s.id === o.lier)) o.lier = ''; $('s-lie').hidden = !L.length; x.innerHTML = choixS(L, o.lier, 'Aucune, attestation hors session'); };
    for (const k in S) $('s-' + k).oninput = e => { S[k] = e.target.value; $('s-er').textContent = ''; suite(); if (k === 'client') lieS(); }; suite(); lieS();
    $('s-ses').onchange = e => { o.lier = e.target.value; const s = candid(S.client).find(x => x.id === o.lier); if (s){ $('s-client').value = S.client = s.client; $('s-objet').value = S.objet = String(s.titre || '').slice(0, 300); if (+s.nb) $('s-nb').value = S.nb = String(s.nb); suite(); } };
    $('sa').onsubmit = async e => { e.preventDefault(); const er = $('s-er'), nb = S.nb.trim() || '1'; if (!S.client.trim() && !S.objet.trim()){ er.textContent = 'Indiquez le client et la formation.'; return $('s-client').focus(); } if (!/^\d{1,3}$/.test(nb) || !+nb || +nb > 200){ er.textContent = 'Le nombre s\'écrit en chiffres, de 1 à 200.'; return $('s-nb').focus(); }
      const lier = o.lier || ''; if (!lier && candid(S.client).length && !await api.confirmer('Des sessions de ce client attendent leurs numéros, et aucune n\'est choisie. Enregistrer sans relier à une session ?')) return;
      const b = $('s-ok'); b.disabled = true; o.envoi = true; try { if (api.direct){ await charger(true); if (api.sync && api.sync().err && !await api.confirmer('Le fichier Drive n\'a pas pu être lu. Le numéro suit le registre de l\'application. Continuer ?')) return; }
        const x = await ecrire({auto: true, ...(lier ? {lier} : {}), c: {client: S.client.trim(), objet: S.objet.trim(), type: typ(S.objet), nb}});
        if (x.ok){ S.client = S.objet = S.nb = o.lier = ''; o.q = o.f = ''; o.neuf = x.ok; api.toast((x.a > x.de ? 'Numéros ' + x.an + '|' + x.de + ' à ' + x.a : 'Numéro ' + x.an + '|' + x.de) + ' enregistré' + (x.a > x.de ? 's' : '')); } else o.er = x.err || x.ecart || 'Non enregistré, réessayez.'; } finally { o.envoi = false; rendre(); const m = $('s-er'); if (m && o.er) m.textContent = o.er; o.er = ''; const c = $('s-client'); if (c && el.isConnected) c.focus({preventScroll: true}); } };
    T2('[data-f]', b => b.onclick = () => { o.f = b.dataset.f; o.lim = 40; rendre(); });
    T2('[data-voir]', b => b.onclick = () => { const m = msg[+b.dataset.voir], l = T.find(y => y.id === m.ids[1]); o.f = 'ko'; o.q = String((l.pl.find(([a, c]) => controleDans(m.ids[0], a, c)) || l.pl[0])[0]); rendre(); });
    T2('[data-mod]', b => b.onclick = () => ouvrir(b.dataset.mod));
    T2('[data-k]', b => b.onclick = async () => { const l = T.find(y => y.id === b.dataset.id), k = b.dataset.k, on = l.d[k] === 'oui', c = {[k]: on ? '' : 'oui'}; if (k === 'prep' && api.prep && !api.prep()) return api.toast('« Préparée » se coche par Ouarda, Rahim, Sabrina ou Loudmila.'); if (k === 'env' && !on && !l.d.date) c.date = auj(); if (on && !await api.confirmer(k === 'env' ? 'Remettre cette ligne « À envoyer » ?' : 'Remettre cette ligne « À vérifier » ?')) return;
      b.disabled = true; const r = await ecrire({id: l.id, c}); if (r.err) { api.toast(r.err); b.disabled = false; } });
    if (ici){ const n = $(ici[0]); if (n){ n.focus({preventScroll: true}); try { n.setSelectionRange(ici[1], ici[1]); } catch(e){} } }
  }
  const controleDans = (id, a, c) => { const l = lignes().find(y => y.id === id); return !!l && l.pl.some(([x, y]) => a <= y && c >= x); };
  async function ecrire(p){ let r; try { r = await api.ecrire(p); } catch(e){ return {err: 'Non enregistré : ' + (e && e.message || 'connexion impossible')}; } if (r && r.ok){ if (api.apres) try { await api.apres(r, p); } catch(e){} await charger(); } return r || {err: 'Non enregistré, réessayez.'}; }
  async function charger(dir){ if (o.busy) return o.busy; o.busy = (async () => { try { o.x = await api.lire(!!dir); o.err = ''; } catch(e){ o.err = 'Le registre n\'a pas pu être lu : ' + (e && e.message || 'connexion impossible'); } })(); await o.busy; o.busy = false; if (!o.form && !o.envoi && el.isConnected) rendre(); return o.x; }
  async function ouvrir(id, pre){
    if (!id){ pre = {client: S.client, objet: S.objet, type: typ(S.objet), nb: S.nb || '1'}; await charger(true); if (!o.x) return; }
    const l = id ? o.x.lignes.find(y => y.id === id) : null, d = l ? l.d : {type: 'formation', nb: '1', ...(pre || {})}, multi = !!l && (l.pl.length > 1), v = document.createElement('div'); v.className = 'voile'; o.form = v;
    const deb = l ? (l.pl[0] || [''])[0] : '', ty = {v: d.type || 'formation'}, ck = {prep: d.prep === 'oui', env: d.env === 'oui'};
    v.innerHTML = `<form novalidate><h3>${l ? 'Modifier la ligne' : 'Inscrire une attestation déjà numérotée'}</h3>
      <div class="l tys" role="group" aria-label="Type">${Object.entries(TY).map(([k, t]) => `<button type="button" class="p${ty.v === k ? ' on' : ''}" data-ty="${k}">${t}</button>`).join('')}</div>
      <label class="l">Client ou bénéficiaire<input name="client" maxlength="160" value="${E(d.client)}" placeholder="Ex. BIOLUX, ou Mme Taous SALHI"></label>
      <label class="l">Formation ou objet<input name="objet" maxlength="300" value="${E(d.objet)}" placeholder="Intitulé de la formation ou motif"></label>
      <label>Nombre d'attestations<input name="nb" inputmode="numeric" maxlength="3" value="${E(d.nb)}"></label>
      ${multi ? `<label>Numéros (lot en plusieurs parties)<input name="num" value="${E(d.num)}"></label>` : `<label>Premier numéro<input name="deb" inputmode="numeric" maxlength="6" value="${E(deb)}" placeholder="Ex. 1085"></label>`}
      <div class="res" id="res" aria-live="polite"></div>
      ${l && l.ses ? `<p class="l lie rl">Reliée à la session « ${E(api.nomSes ? api.nomSes(l.ses) : l.ses)} ». Si vous changez les numéros ici, ils changent aussi dans la session.</p>` : `<label class="l lie" id="r-lie" hidden>Session de ce client (elle recevra ces numéros)<select name="lier"></select></label>`}
      <div class="l cks"><button type="button" class="ck" data-ck="prep"></button><button type="button" class="ck" data-ck="env"></button></div>
      <details${d.date || d.mode || d.obs ? ' open' : ''}><summary>Envoi et observations</summary><div class="g2"><label>Date d'envoi<input type="date" name="date" value="${E(d.date)}"></label>
      <label>Mode d'envoi<select name="mode"><option value=""></option>${[...new Set([...MO, d.mode].filter(Boolean))].map(m => `<option${m === d.mode ? ' selected' : ''}>${E(m)}</option>`).join('')}</select></label>
      <label class="l">Observations<textarea name="obs" maxlength="500">${E(d.obs)}</textarea></label></div></details>
      <div class="er" id="er" role="alert"></div>
      <div class="acts">${l && api.retirer ? '<button type="button" class="b c g" id="rt">Retirer du registre</button>' : ''}<button type="button" class="b c" id="an">Annuler</button><button class="b">Enregistrer</button></div></form>`;
    R.append(v); v.className = 'voile r'; const f = v.querySelector('form'), q = s => v.querySelector(s), fermer = () => { v.remove(); o.form = null; rendre(); };
    const val = n => f.elements[n] ? f.elements[n].value.trim() : '', chiffre = n => /^\d+$/.test(val(n)) ? +val(n) : null;
    const maj = () => { const n = chiffre('nb'), a = chiffre('deb'); if (!multi) q('#res').innerHTML = a && n ? (n === 1 ? `Numéro <b>${E((l ? l.an : o.x.an) + '|' + a)}</b>` : `Numéros <b>${E((l ? l.an : o.x.an) + '|' + a)}</b> à <b>${a + n - 1}</b>`) + (!l && a === o.x.dernier + 1 ? ', à la suite du dernier connu' : '') : 'Aucun numéro pour l\'instant'; else q('#res').textContent = 'Numéros ' + plage(l);
      v.querySelectorAll('[data-ck]').forEach(b => { const k = b.dataset.ck, on = ck[k]; b.classList.toggle('oui', on); b.setAttribute('aria-pressed', on); b.textContent = k === 'prep' ? (on ? '✓ Préparée' : 'À vérifier') : on ? '✓ Envoyée' : 'À envoyer'; }); };
    const lieR = () => { const x = q('#r-lie'); if (!x) return; const L = multi ? [] : candid(val('client')), s = f.elements.lier, v = s.value; x.hidden = !L.length; s.innerHTML = choixS(L, v, 'Ne pas relier'); }; lieR(); f.elements.client.addEventListener('input', lieR);
    maj(); f.oninput = maj; v.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { const k = b.dataset.ck; if (k === 'prep' && api.prep && !api.prep()) return api.toast('« Préparée » se coche par Ouarda, Rahim, Sabrina ou Loudmila.'); ck[k] = !ck[k]; if (k === 'env' && ck.env && !val('date')) f.elements.date.value = auj(); maj(); });
    v.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { ty.v = b.dataset.ty; v.querySelectorAll('[data-ty]').forEach(c => c.classList.toggle('on', c === b)); });
    q('#an').onclick = fermer; v.onkeydown = e => { if (e.key === 'Escape'){ e.stopPropagation(); fermer(); } }; f.elements.client.focus();
    const rt = q('#rt'); if (rt) rt.onclick = async () => { if (!await api.confirmer('Retirer cette ligne du registre ? Elle reste conservée et peut être remise.')) return; const r = await api.retirer(l.id); if (r && r.ok){ await charger(); fermer(); api.toast('Ligne retirée'); } else q('#er').textContent = 'Non enregistré, réessayez.'; };
    f.onsubmit = async e => { e.preventDefault(); const er = q('#er'), n = chiffre('nb'), a = chiffre('deb'); er.textContent = '';
      if (!val('client') && !val('objet')){ er.textContent = 'Indiquez le client ou le bénéficiaire, et l\'objet.'; return; } if (!l && !a){ er.textContent = 'Indiquez le premier numéro.'; return; } if (!multi && val('deb') && (!a || !n)){ er.textContent = 'Le nombre et le premier numéro s\'écrivent en chiffres.'; return; }
      const c = {client: val('client'), objet: val('objet'), type: ty.v, nb: val('nb'), prep: ck.prep ? 'oui' : '', env: ck.env ? 'oui' : '', date: val('date'), mode: val('mode'), obs: val('obs')}; if (multi) c.num = val('num'); else c.num = a && n ? String(a + n - 1) : '';
      const lie = val('lier') ? {lier: val('lier')} : {}; if (lie.lier && !c.num){ er.textContent = 'Indiquez le nombre et le premier numéro avant de relier la ligne à une session.'; return; }
      if (l) for (const k in c) if (c[k] === String(l.d[k] ?? '')) delete c[k]; if (l && !Object.keys(c).length && !lie.lier) return fermer();
      const b = f.querySelector('.acts .b:last-child'); b.disabled = true; let r = await ecrire({...(l ? {id: l.id} : {}), ...lie, c}); if (r.ecart){ if (await api.confirmer(r.ecart + '\n\nEnregistrer quand même ?')) r = await ecrire({...(l ? {id: l.id} : {}), ...lie, c, force: true}); else { b.disabled = false; return; } }
      if (r.ok){ if (!l){ S.client = S.objet = S.nb = ''; o.neuf = r.ok; } fermer(); api.toast('Enregistré dans le registre'); } else { b.disabled = false; er.textContent = r.err || 'Non enregistré, réessayez.'; } };
  }
  // l'écran d'accueil peut être redessiné pendant une saisie : le curseur revient où il était
  R.addEventListener('focusin', e => { o.act = e.target; }); R.addEventListener('focusout', () => { const a = o.act; setTimeout(() => { if (el.isConnected && !R.activeElement && o.act === a) o.act = null; }, 0); });
  function attacher(p){ const a = o.act, s = a && typeof a.selectionStart === 'number' ? a.selectionStart : null; p.append(el); if (!o.form) rendre(); const n = a && a.isConnected ? a : a && a.id ? R.getElementById(a.id) : null; if (n) try { n.focus({preventScroll: true}); if (s != null) n.setSelectionRange(s, s); } catch(e){} }
  return {el, attacher, charger, ouvrir, rendre: () => { if (!o.form) rendre(); }, theme: t => { el.dataset.theme = t; }, donnees: () => o.x, occupe: () => !!o.form,
    dernier: an => { let m = 0; for (const l of lignes()) if (String(l.an) === String(an)) for (const [, b] of l.pl) m = Math.max(m, b); return o.x && String(o.x.an) === String(an) ? Math.max(m, o.x.dernier) : m; }};
};
