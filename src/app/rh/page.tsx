import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { participationByTool } from "@/lib/consolidation";
import { PageTitle, Progress, StatusBadge, Empty } from "@/components/ui";
import { da } from "@/lib/calculs";

export default async function RhHome() {
  const u = await requireRole("RH");
  const campaigns = await db.campaign.findMany({ where: { companyId: u.companyId! }, include: { referential: true, plans: { orderBy: { version: "desc" }, take: 1 } }, orderBy: { createdAt: "desc" } });
  const refCount = await db.referential.count({ where: { companyId: u.companyId! } });
  const parts = await Promise.all(campaigns.map((c) => participationByTool(c.id)));
  return (
    <>
      <PageTitle title="Pilotage des campagnes" subtitle="Suivez la participation par outil, puis passez à la consolidation et au plan de formation." />
      <div className="flex flex-wrap gap-3 mb-6">
        <Link href="/rh/campagnes/nouvelle" className="btn-primary">Nouvelle campagne</Link>
        <Link href="/rh/referentiels" className="btn-secondary">Référentiels ({refCount})</Link>
        <Link href="/rh/catalogue" className="btn-secondary">Catalogue de modules</Link>
      </div>
      {campaigns.length === 0 && <Empty>Aucune campagne. Créez d&apos;abord un référentiel, puis une campagne.</Empty>}
      <div className="space-y-4">
        {campaigns.map((c, i) => (
          <div key={c.id} className="card">
            <div className="flex flex-wrap items-start gap-3">
              <div className="flex-1 min-w-[240px]">
                <h2 className="text-lg font-bold">{c.name}</h2>
                <p className="muted">Référentiel : {c.referential.name} (v{c.referential.version}) · Échéance : {c.deadline ? c.deadline.toLocaleDateString("fr-FR") : "non fixée"} · Budget : {c.budget ? da(c.budget) : "non fixé"}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="grid sm:grid-cols-3 gap-4 my-4">
              <Progress label="Autodiagnostics" num={parts[i].self.num} den={parts[i].self.den} />
              <Progress label="SWOT des services" num={parts[i].swot.num} den={parts[i].swot.den} />
              <Progress label="Matrices d'atelier" num={parts[i].matrix.num} den={parts[i].matrix.den} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/rh/campagnes/${c.id}`} className="btn-secondary">Paramètres</Link>
              <Link href={`/consolidation/${c.id}`} className="btn-secondary">Consolidation</Link>
              <Link href={`/plan/${c.id}`} className="btn-primary">Plan de formation{c.plans[0] ? ` (v${c.plans[0].version})` : ""}</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
