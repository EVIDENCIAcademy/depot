import PDFDocument from "pdfkit";
import path from "node:path";
import { loadPlanForExport } from "@/lib/exportData";
import { da, PRIORITY_LABEL, budgetGap } from "@/lib/calculs";
import { planTotals } from "@/lib/plan";

type Sources = { type: string; detail: string }[];
const NUIT = "#0B1F3A", GAULOISE = "#2E5D9F", CIEL = "#87CEEB", CIEL_PALE = "#E3F4FB", GRIS = "#475569";

export async function GET(_: Request, { params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  let data;
  try { data = await loadPlanForExport(planId); } catch { return new Response("Accès refusé", { status: 403 }); }
  const { plan, cons } = data;
  const fonts = path.join(process.cwd(), "assets", "fonts");
  const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true, info: { Title: `Plan de formation v${plan.version}`, Author: "EVIDENCIA" } });
  doc.registerFont("R", path.join(fonts, "Nunito-Regular.ttf"));
  doc.registerFont("B", path.join(fonts, "Nunito-Bold.ttf"));
  doc.registerFont("X", path.join(fonts, "Nunito-ExtraBold.ttf"));
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((r) => doc.on("end", () => r(Buffer.concat(chunks))));
  const W = doc.page.width - 96;
  const t = planTotals(plan.items);
  const gap = budgetGap(t.total, plan.campaign.budget);
  const ensure = (h: number) => { if (doc.y + h > doc.page.height - 60) doc.addPage(); };

  // Couverture
  doc.rect(0, 0, doc.page.width, 210).fill(NUIT);
  doc.fillColor(CIEL).font("B").fontSize(10).text("EVIDENCIA BUSINESS ACADEMY  /  SYNTHÈSE POUR LA DIRECTION", 48, 50, { characterSpacing: 1 });
  doc.fillColor("white").font("X").fontSize(26).text("Plan de formation", 48, 76);
  doc.font("B").fontSize(14).fillColor(CIEL_PALE).text(`${plan.campaign.name} · ${plan.campaign.company.name}`, 48, 112, { width: W });
  doc.font("R").fontSize(11).text(`Version ${plan.version} · ${plan.status === "APPROUVE" ? `approuvée par ${plan.approvedBy} le ${plan.approvedAt?.toLocaleDateString("fr-FR")}` : "brouillon, non approuvé"}`, 48, 150);
  doc.y = 240;

  // Chiffres clés
  const kpis = [["Coût total", da(t.total)], ["Budget", plan.campaign.budget ? da(plan.campaign.budget) : "non fixé"], [gap !== null && gap > 0 ? "Dépassement" : "Marge", gap === null ? "—" : da(Math.abs(gap))], ["Groupes", `${t.groups}`]];
  const kw = (W - 30) / 4;
  kpis.forEach(([l, v], i) => {
    const x = 48 + i * (kw + 10);
    doc.roundedRect(x, 240, kw, 62, 8).fill(CIEL_PALE);
    doc.fillColor(GRIS).font("R").fontSize(9).text(l, x + 10, 250, { width: kw - 20 });
    doc.fillColor(i === 2 && gap !== null && gap > 0 ? "#B91C1C" : NUIT).font("X").fontSize(11.5).text(v, x + 10, 268, { width: kw - 16, lineBreak: false });
  });
  doc.y = 320;
  doc.fillColor(NUIT).font("R").fontSize(10.5).text(
    `${cons.respondents} autodiagnostics, ${cons.groups} matrices d'atelier et ${cons.swots} SWOT de services ont été consolidés. ` +
    `Le plan retient ${plan.items.filter((i) => i.type === "FORMATION").length} modules de formation et ${t.org} actions d'organisation.` +
    (t.toPrice ? ` ${t.toPrice} action(s) restent à chiffrer.` : ""), 48, doc.y, { width: W });
  doc.moveDown(1.2);

  // Priorités
  doc.font("X").fontSize(15).fillColor(NUIT).text("Compétences prioritaires");
  doc.moveDown(0.4);
  for (const r of cons.results.filter((x) => x.level === "HAUTE" || x.level === "INTERMEDIAIRE")) {
    ensure(34);
    const y = doc.y;
    doc.roundedRect(48, y, 110, 18, 9).fill(r.level === "HAUTE" ? NUIT : GAULOISE);
    doc.fillColor("white").font("B").fontSize(8.5).text(PRIORITY_LABEL[r.level], 48, y + 4.5, { width: 110, align: "center" });
    doc.fillColor(NUIT).font("B").fontSize(10.5).text(r.label, 168, y + 2, { width: W - 120 });
    doc.fillColor(GRIS).font("R").fontSize(8.5).text(
      (r.masked ? "Autodiagnostic masqué (confidentialité)" : `Écart moyen ${r.meanGap?.toFixed(2) ?? "—"} · demande ${r.demand.num}/${r.demand.den}`) +
      ` · matrice ${r.matrix.num}/${r.matrix.den} · ${r.signals} signal(s)${r.arbitration ? " · arbitré" : ""}`, 168, doc.y, { width: W - 120 });
    doc.moveDown(0.6);
  }

  // Modules
  doc.addPage();
  doc.font("X").fontSize(15).fillColor(NUIT).text("Modules proposés");
  doc.moveDown(0.5);
  for (const i of plan.items.filter((x) => x.type === "FORMATION")) {
    ensure(120);
    const y0 = doc.y;
    doc.rect(48, y0, 4, 14).fill(CIEL);
    doc.fillColor(GAULOISE).font("B").fontSize(8.5).text(`${i.priority.toUpperCase()} · ${i.competency?.label ?? ""} · ${i.level}`, 58, y0, { width: W - 10 });
    doc.fillColor(NUIT).font("X").fontSize(12).text(i.title + (i.toDesign ? " (à concevoir)" : ""), 58, doc.y, { width: W - 10 });
    doc.font("R").fontSize(9.5).fillColor(NUIT);
    doc.text(`Public : ${i.audience} · ${i.beneficiaries} bénéficiaires, ${i.groups} groupe(s) de ${i.capacity} · ${i.period ?? ""}`, 58, doc.y, { width: W - 10 });
    doc.text(`Objectif : ${i.objective ?? ""}`, { width: W - 10 });
    if (i.workshop) doc.text(`Atelier : ${i.workshop}`, { width: W - 10 });
    if (i.transferCheck) doc.text(`Transfert : ${i.transferCheck}`, { width: W - 10 });
    doc.font("B").text(`Coût : ${da(i.totalCost)}`, { width: W - 10 });
    doc.font("R").fontSize(8).fillColor(GRIS).text("Sources : " + (i.sources as Sources).map((s) => `${s.type} (${s.detail})`).join(" ; "), { width: W - 10 });
    doc.moveDown(0.9);
  }

  // Organisation
  const orgs = plan.items.filter((x) => x.type === "ORGANISATION");
  if (orgs.length) {
    ensure(80);
    doc.moveDown(0.5);
    doc.font("X").fontSize(15).fillColor(NUIT).text("Actions d'organisation (prérequis)");
    doc.font("R").fontSize(9.5).fillColor(GRIS).text("Ces constats relèvent de l'organisation : la formation seule ne les résoudrait pas.", { width: W });
    doc.moveDown(0.4);
    for (const i of orgs) {
      ensure(50);
      doc.fillColor(NUIT).font("B").fontSize(10).text(i.title, { width: W });
      doc.font("R").fontSize(9).text(`Porteur : ${i.owner} · Échéance : ${i.deadline} · ${i.priority}`, { width: W });
      doc.moveDown(0.5);
    }
  }

  // Pied de page
  const range = doc.bufferedPageRange();
  for (let p = range.start; p < range.start + range.count; p++) {
    doc.switchToPage(p);
    doc.page.margins.bottom = 0; // évite qu'un pied de page sous la marge ne crée une page vide
    doc.font("R").fontSize(8).fillColor(GRIS).text(`EVIDENCIA · Plan de formation v${plan.version} · page ${p + 1}/${range.count} · résultats sous ${cons.threshold} répondants masqués`, 48, doc.page.height - 36, { width: W, align: "center", lineBreak: false });
  }
  doc.end();
  const buf = await done;
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="plan-formation-v${plan.version}.pdf"` } });
}
