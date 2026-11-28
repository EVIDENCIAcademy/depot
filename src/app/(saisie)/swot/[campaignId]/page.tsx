import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle, StatusBadge } from "@/components/ui";
import { SwotForm } from "./SwotForm";
import { confirmQualification } from "../../actions";

const CAUSE: Record<string, string> = { PEDAGOGIQUE: "Pédagogique (alimente le plan de formation)", ORGANISATIONNELLE: "Organisationnelle (action avec un porteur et une échéance)", MIXTE: "Mixte (formation et action d'organisation)" };

export default async function SwotPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const u = await requireRole("MANAGER");
  const { campaignId } = await params;
  const c = await db.campaign.findUnique({ where: { id: campaignId } });
  if (!c || c.companyId !== u.companyId || !u.serviceId) notFound();
  const service = await db.service.findUniqueOrThrow({ where: { id: u.serviceId } });
  const swot = await db.swot.findUnique({ where: { campaignId_serviceId: { campaignId: c.id, serviceId: u.serviceId } }, include: { items: { orderBy: { order: "asc" }, include: { competency: true } } } });
  const toConfirm = (swot?.items ?? []).filter((i) => i.cause);
  return (
    <>
      <PageTitle title={`Diagnostic SWOT · ${service.name}`} back={{ href: "/mes-questionnaires", label: "Mes questionnaires" }}
        subtitle="Analysez les atouts et les difficultés de votre service, puis les opportunités et les menaces de son environnement. Appuyez-vous sur des faits concrets." />
      {swot?.status === "SOUMIS" && <div className="mb-4"><StatusBadge status="SOUMIS" /></div>}
      <SwotForm campaignId={c.id} readOnly={swot?.status === "SOUMIS" || c.status !== "OUVERTE"}
        initial={{ items: (swot?.items ?? []).map((i) => ({ category: i.category, text: i.text, evidence: i.evidence, toVerify: i.toVerify })), priorityStrength: swot?.priorityStrength ?? null, priorityWeakness: swot?.priorityWeakness ?? null, priorityExternal: swot?.priorityExternal ?? null, priorityActions: swot?.priorityActions ?? null }} />
      {toConfirm.length > 0 && (
        <section className="card mt-6">
          <h2 className="text-lg font-bold">Qualification proposée par le consultant</h2>
          <p className="muted mb-3">Confirmez ou corrigez la cause de chaque constat. Seules les causes confirmées sont prises en compte.</p>
          <div className="space-y-3">
            {toConfirm.map((i) => (
              <div key={i.id} className="rounded-lg border border-ciel-100 p-3">
                <div className="font-semibold">« {i.text} »</div>
                <div className="text-sm mt-1">Compétence liée : <b>{i.competency?.label ?? "aucune"}</b> · Cause : <b>{CAUSE[i.cause!]}</b></div>
                {i.confirmed ? <div className="text-emerald-700 text-sm font-semibold mt-2">Confirmé</div> : (
                  <div className="flex flex-wrap gap-2 mt-2">
                    <form action={confirmQualification}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="confirm" /><button className="btn-primary">Confirmer</button></form>
                    <form action={confirmQualification} className="flex gap-2"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="decision" value="correct" />
                      <select name="cause" defaultValue={i.cause!} className="input"><option value="PEDAGOGIQUE">Pédagogique</option><option value="ORGANISATIONNELLE">Organisationnelle</option><option value="MIXTE">Mixte</option></select>
                      <button className="btn-secondary">Corriger</button></form>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
