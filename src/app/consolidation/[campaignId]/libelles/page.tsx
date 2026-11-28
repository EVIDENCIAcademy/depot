import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { RoleShell } from "@/components/RoleShell";
import { PageTitle, Empty } from "@/components/ui";
import { mapFreeLabel } from "../../actions";

export default async function FreeLabels({ params }: { params: Promise<{ campaignId: string }> }) {
  await requireRole("CONSULTANT");
  const { campaignId } = await params;
  const c = await db.campaign.findUniqueOrThrow({ where: { id: campaignId }, include: { referential: { include: { competencies: { where: { kind: "COMPETENCE" }, orderBy: { order: "asc" } } } } } });
  const rows = await db.matrixRow.findMany({ where: { group: { campaignId }, freeLabel: { not: null } }, include: { group: true, competency: true }, orderBy: { group: { name: "asc" } } });
  return (
    <RoleShell roles={["CONSULTANT"]}>
      <PageTitle title="Rapprocher les libellés libres" back={{ href: `/consolidation/${campaignId}`, label: "Consolidation" }}
        subtitle="Rattachez chaque formulation libre à une compétence du référentiel. Les mots d'origine sont conservés. Un libellé sans équivalent reste hors calcul et peut justifier une évolution du référentiel." />
      {rows.length === 0 && <Empty>Aucun libellé libre.</Empty>}
      <div className="space-y-3">
        {rows.map((r) => (
          <form key={r.id} action={mapFreeLabel} className="card flex flex-wrap gap-3 items-center">
            <input type="hidden" name="id" value={r.id} />
            <div className="flex-1 min-w-[240px]"><div className="font-semibold">« {r.freeLabel} »</div><div className="muted">{r.group.name}{r.topRank ? ` · priorité ${r.topRank}` : ""}{r.behavior ? ` · ${r.behavior}` : ""}</div></div>
            <select name="competencyId" defaultValue={r.competencyId ?? ""} className="input max-w-sm"><option value="">Sans équivalent dans le référentiel</option>{c.referential.competencies.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
            <button className="btn-secondary">Rattacher</button>
          </form>
        ))}
      </div>
    </RoleShell>
  );
}
