import ExcelJS from "exceljs";
import { loadPlanForExport } from "@/lib/exportData";
import { PRIORITY_LABEL } from "@/lib/calculs";
import { planTotals } from "@/lib/plan";

type Sources = { type: string; detail: string }[];
const NUIT = "FF0B1F3A", CIEL = "FFE3F4FB";

export async function GET(_: Request, { params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  let data;
  try { data = await loadPlanForExport(planId); } catch { return new Response("Accès refusé", { status: 403 }); }
  const { plan, cons } = data;
  const wb = new ExcelJS.Workbook();
  wb.creator = "EVIDENCIA";
  const style = (ws: ExcelJS.Worksheet, widths: number[]) => {
    const h = ws.getRow(1);
    h.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Nunito" };
    h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NUIT } };
    h.alignment = { vertical: "middle", wrapText: true };
    ws.columns.forEach((c, i) => (c.width = widths[i] ?? 18));
    ws.eachRow((r, n) => { if (n > 1) { r.alignment = { vertical: "top", wrapText: true }; if (n % 2 === 0) r.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CIEL } }; } });
    ws.views = [{ state: "frozen", ySplit: 1 }];
  };

  // 1. Besoins (consolidation, avec masquage)
  const b = wb.addWorksheet("Besoins");
  b.addRow(["Compétence", "Axe", "Réponses valides", "Niveau moyen", "Cible moyenne", "Écart moyen", "Demande (oui/valides)", "Demande %", "Fiches matrice top 3", "SWOT confirmé", "Signaux", "Classement", "Arbitrage"]);
  for (const r of cons.results) {
    const m = r.masked;
    b.addRow([
      r.label, r.axis ?? "", r.n,
      m ? "Masqué" : r.meanLevel === null ? "" : Number(r.meanLevel.toFixed(2)),
      m ? "Masqué" : r.meanTarget === null ? "" : Number(r.meanTarget.toFixed(2)),
      m ? "Masqué" : r.meanGap === null ? "" : Number(r.meanGap.toFixed(2)),
      m ? "Masqué" : `${r.demand.num}/${r.demand.den}`,
      m ? "Masqué" : r.demand.value === null ? "" : Number((r.demand.value * 100).toFixed(1)),
      `${r.matrix.num}/${r.matrix.den}`, r.swotSignal ? "Oui" : "Non", r.signals,
      PRIORITY_LABEL[r.level] + (r.provisional ? " (provisoire)" : ""), r.arbitration ? `${r.arbitration.reason} (${r.arbitration.source})` : "",
    ]);
  }
  style(b, [40, 24, 10, 10, 10, 10, 12, 10, 12, 10, 8, 18, 40]);
  b.addRow([]);
  b.addRow([`Résultats portant sur moins de ${cons.threshold} répondants masqués (règle de confidentialité).`]);

  // 2. Modules
  const m = wb.addWorksheet("Modules");
  m.addRow(["Priorité", "Compétence", "Module", "Niveau", "Public", "Objectif observable", "Atelier", "Évaluation du transfert", "Durée (j)", "Période", "Sources"]);
  for (const i of plan.items.filter((x) => x.type === "FORMATION")) {
    m.addRow([i.priority, i.competency?.label ?? "", i.title + (i.toDesign ? " (à concevoir)" : ""), i.level, i.audience, i.objective, i.workshop, i.transferCheck, i.durationDays, i.period, (i.sources as Sources).map((s) => `${s.type} : ${s.detail}`).join("\n")]);
  }
  style(m, [16, 30, 36, 16, 26, 40, 36, 36, 8, 16, 70]);

  // 3. Budget
  const bu = wb.addWorksheet("Budget");
  bu.addRow(["Module", "Bénéficiaires", "Places par groupe", "Groupes", "Coût par groupe (DA HT)", "Coût total (DA HT)", "Statut"]);
  const formations = plan.items.filter((x) => x.type === "FORMATION");
  formations.forEach((i, k) => {
    const row = k + 2;
    bu.addRow([i.title, i.beneficiaries, i.capacity, { formula: `IF(C${row}>0,ROUNDUP(B${row}/C${row},0),0)`, result: i.groups }, i.costPerGroup ?? null,
      i.costPerGroup === null ? null : { formula: `D${row}*E${row}`, result: i.totalCost ?? 0 }, i.toPrice ? "À chiffrer" : ""]);
  });
  const last = formations.length + 1;
  const t = planTotals(plan.items);
  bu.addRow(["Total", null, null, { formula: `SUM(D2:D${last})`, result: t.groups }, null, { formula: `SUM(F2:F${last})`, result: t.total }, t.toPrice ? `${t.toPrice} à chiffrer` : ""]);
  bu.addRow(["Budget de la campagne", null, null, null, null, plan.campaign.budget ?? null]);
  bu.addRow(["Écart (positif = dépassement)", null, null, null, null, plan.campaign.budget ? { formula: `F${last + 1}-F${last + 2}`, result: t.total - plan.campaign.budget } : null]);
  style(bu, [44, 14, 14, 10, 20, 20, 14]);
  [last + 1, last + 2, last + 3].forEach((r) => (bu.getRow(r).font = { bold: true, name: "Nunito" }));
  bu.getColumn(5).numFmt = "# ##0"; bu.getColumn(6).numFmt = "# ##0";

  // 4. Actions organisationnelles
  const o = wb.addWorksheet("Actions organisationnelles");
  o.addRow(["Action", "Cause", "Service", "Porteur", "Échéance", "Objectif", "Source"]);
  for (const i of plan.items.filter((x) => x.type === "ORGANISATION")) o.addRow([i.title, i.priority, i.audience, i.owner, i.deadline, i.objective, (i.sources as Sources).map((s) => s.detail).join("\n")]);
  style(o, [50, 22, 22, 22, 14, 40, 60]);

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="plan-formation-v${plan.version}.xlsx"`,
    },
  });
}
