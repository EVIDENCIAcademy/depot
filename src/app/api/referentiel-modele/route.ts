import ExcelJS from "exceljs";
import { MODELE_MANAGER } from "@/lib/modele";

export async function GET() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Référentiel");
  ws.addRow(["Axe", "Compétence", "Type", "Définition", "Comportements attendus", "Manager de proximité", "Autre poste"]);
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1F3A" } };
  for (const a of MODELE_MANAGER.axes) for (const c of a.competencies) ws.addRow([a.name, c.label, "Compétence", c.definition ?? "", c.behaviors ?? "", c.target, ""]);
  for (const s of MODELE_MANAGER.situations) ws.addRow(["", s, "Situation", "", "", "", ""]);
  ws.columns.forEach((col, i) => (col.width = [26, 44, 12, 34, 50, 20, 14][i]));
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="modele-referentiel-evidencia.xlsx"',
    },
  });
}
