import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import { MatrixForm } from "./MatrixForm";

export default async function MatrixPage({ params }: { params: Promise<{ groupId: string }> }) {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const { groupId } = await params;
  const g = await db.workshopGroup.findUnique({ where: { id: groupId }, include: { campaign: { include: { referential: { include: { competencies: { where: { kind: "COMPETENCE" }, orderBy: { order: "asc" } } } } } }, rows: { orderBy: { order: "asc" } } } });
  if (!g || g.reporterId !== u.id) notFound();
  return (
    <>
      <PageTitle title={`Matrice des compétences prioritaires · ${g.name}`} back={{ href: "/mes-questionnaires", label: "Mes questionnaires" }}
        subtitle="Complétez la matrice à partir des constats de terrain, sans nommer de clients ni de collaborateurs. Retenez ensuite trois priorités distinctes et la réponse adaptée." />
      <MatrixForm groupId={g.id} comps={g.campaign.referential.competencies.map((c) => ({ id: c.id, label: c.label }))} readOnly={g.status === "SOUMIS" || g.campaign.status !== "OUVERTE"}
        initial={g.rows.map(({ competencyId, freeLabel, behavior, level, priority, horizon, topRank, response }) => ({ competencyId, freeLabel, behavior, level, priority, horizon, topRank, response }))} />
    </>
  );
}
