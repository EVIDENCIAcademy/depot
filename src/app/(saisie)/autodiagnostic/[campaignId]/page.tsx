import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import { SelfForm } from "./SelfForm";

export default async function SelfPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const { campaignId } = await params;
  const c = await db.campaign.findUnique({
    where: { id: campaignId },
    include: { referential: { include: { competencies: { include: { axis: true }, orderBy: [{ axis: { order: "asc" } }, { order: "asc" }] }, positions: { include: { targets: true } } } } },
  });
  if (!c || c.companyId !== u.companyId) notFound();
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  const position = c.referential.positions.find((p) => p.name === me.positionName);
  const comps = c.referential.competencies
    .filter((x) => x.kind === "COMPETENCE" && (!position || position.targets.some((t) => t.competencyId === x.id)))
    .map((x) => ({ id: x.id, label: x.label, axis: x.axis?.name ?? null, behaviors: x.behaviors, target: position?.targets.find((t) => t.competencyId === x.id)?.targetLevel ?? null }));
  const situations = c.referential.competencies.filter((x) => x.kind === "SITUATION").map((x) => ({ id: x.id, label: x.label }));
  const sa = await db.selfAssessment.findUnique({ where: { campaignId_userId: { campaignId: c.id, userId: u.id } }, include: { answers: true, situations: true } });
  return (
    <>
      <PageTitle title="Diagnostic managérial personnel" back={{ href: "/mes-questionnaires", label: "Mes questionnaires" }}
        subtitle="Ce document vous aide à identifier vos compétences clés, vos situations sensibles et vos besoins de formation. Vos réponses individuelles ne sont jamais affichées à votre hiérarchie." />
      <SelfForm campaignId={c.id} comps={comps} situations={situations} scale={c.referential.scaleLabels as string[]}
        initial={(sa?.answers ?? []).map(({ competencyId, level, essential, trainingNeed, notConcerned, comment }) => ({ competencyId, level, essential, trainingNeed, notConcerned, comment }))}
        initialSit={(sa?.situations ?? []).map(({ competencyId, frequent, comfortable, needsSupport }) => ({ competencyId, frequent, comfortable, needsSupport }))}
        readOnly={sa?.status === "SOUMIS" || c.status !== "OUVERTE"} />
    </>
  );
}
