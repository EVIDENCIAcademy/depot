const { chromium } = require('playwright');
const B = process.env.BASE_URL || 'http://localhost:3000';
const out = require('os').tmpdir();
(async () => {
  const browser = await chromium.launch();
  const login = async (email) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('PAGEERROR', email, e.message));
    await p.goto(B + '/login');
    await p.fill('#email', email); await p.fill('#password', 'demo2026');
    await Promise.all([p.waitForURL(u => !u.toString().includes('/login')), p.click('button:has-text("Se connecter")')]);
    return p;
  };
  // 1. Participant n'ayant pas commencé : remplit et soumet l'autodiagnostic
  let p = await login('operations.annaba@alnour.demo');
  console.log('participant home', p.url());
  await p.click('text=Diagnostic managérial personnel');
  await p.waitForURL(/autodiagnostic/);
  const groups = await p.locator('[role=radiogroup]').count();
  for (let i = 0; i < groups; i++) await p.locator('[role=radiogroup]').nth(i).locator('button').nth(2 + (i % 3)).click();
  await p.screenshot({ path: out + '/autodiag.png', fullPage: false });
  await p.waitForTimeout(2000);
  console.log('autosave:', await p.locator('.sticky span').first().innerText());
  await p.click('button:has-text("Soumettre mon diagnostic")');
  await p.waitForSelector('text=Questionnaire soumis');
  console.log('autodiag soumis, compétences:', groups);
  await p.context().close();

  // 2. Manager : matrice et SWOT
  p = await login('chef.oran@alnour.demo');
  await p.screenshot({ path: out + '/manager-home.png' });
  await p.goto(B + '/mes-questionnaires');
  console.log('manager tasks:', await p.locator('h3').allInnerTexts());
  await p.context().close();

  // 3. Consultant : consolidation
  p = await login('consultant@evidencia.demo');
  const camp = await p.locator('a:has-text("Consolider")').first().getAttribute('href');
  await p.goto(B + camp);
  await p.screenshot({ path: out + '/consolidation.png', fullPage: true });
  const rows = await p.locator('table tbody tr').allInnerTexts();
  console.log('classement:\n' + rows.map(r => r.replace(/\s+/g, ' ').slice(0, 160)).join('\n'));
  // filtre agence -> masquage
  await p.selectOption('select[name=service]', { index: 2 });
  await p.click('button:has-text("Filtrer")');
  await p.waitForLoadState('networkidle');
  console.log('masqué présent avec filtre:', await p.locator('text=Masqué').count());
  await p.goto(B + camp);
  // libellés
  await p.goto(B + camp + '/libelles');
  console.log('libellés libres:', await p.locator('form.card').count());
  // Générer le plan
  const cid = camp.split('/').pop();
  await p.goto(B + '/plan/' + cid);
  await p.click('button:has-text("Générer le plan")');
  await p.waitForURL(/\?v=1/);
  await p.screenshot({ path: out + '/plan.png', fullPage: true });
  console.log('plan cards:', await p.locator('h3').allInnerTexts());
  console.log('totaux:', (await p.locator('.card').nth(1).innerText()).replace(/\s+/g, ' '), '|', (await p.locator('.card').nth(2).innerText()).replace(/\s+/g, ' '));
  await p.context().close();

  // 4. Direction : approuve et exporte
  p = await login('direction@alnour.demo');
  await p.goto(B + '/plan/' + cid);
  await p.click('button:has-text("Approuver cette version")');
  await p.waitForSelector('text=Approuvé');
  const [pdf] = await Promise.all([p.waitForEvent('download'), p.click('text=Exporter le PDF de direction')]);
  await pdf.saveAs(out + '/plan.pdf');
  const [xl] = await Promise.all([p.waitForEvent('download'), p.click('text=Exporter le classeur Excel')]);
  await xl.saveAs(out + '/plan.xlsx');
  console.log('exports OK');
  await p.context().close();

  // 5. RH modifie après approbation -> v2 brouillon, v1 conservée
  p = await login('rh@alnour.demo');
  await p.screenshot({ path: out + '/rh-home.png', fullPage: true });
  await p.goto(B + '/plan/' + cid);
  await p.click('button:has-text("Modifier (crée une nouvelle version)")');
  await p.waitForURL(/\?v=2/);
  console.log('versions:', await p.locator('a.badge:has-text("v")').allInnerTexts());
  await p.context().close();

  // 6. Isolement : RH d'une autre entreprise
  p = await login('rh@mecanova.demo');
  const r1 = await p.goto(B + '/plan/' + cid);
  console.log('isolement page plan:', r1.status(), (await p.locator('body').innerText()).slice(0, 120).replace(/\s+/g, ' '));
  const planId = null;
  await p.context().close();
  // participant tente la page RH
  p = await login('clientele.alger-centre@alnour.demo');
  await p.goto(B + '/rh');
  console.log('participant -> /rh :', p.url());
  await p.context().close();
  // mobile screenshot
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const mp = await m.newPage(); await mp.goto(B + '/login'); await mp.screenshot({ path: out + '/mobile-login.png', fullPage: true });
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
