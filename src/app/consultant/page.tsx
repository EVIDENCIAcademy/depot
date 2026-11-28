import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { participationByTool } from "@/lib/consolidation";
import { RoleShell } from "@/components/RoleShell";
import { PageTitle, Progress, StatusBadge } from "@/components/ui";

export default async function ConsultantHome() {
  await requireRole("CONSULTANT");
  const campaigns = await db.campaign.findMany({ include: { company: true }, orderBy: { createdAt: "desc" } });
  const parts = await Promise.all(campaigns.map((c) => participationByTool(c.id)));
  return (
    <RoleShell roles={["CONSULTANT"]}>
      <PageTitle title="Campagnes clients" subtitle="Rapprochez les formulations, contrôlez la couverture, analysez les divergences et préparez un plan argumenté." />
      <div className="space-y-4">
        {campaigns.map((c, i) => (
          <div key={c.id} className="card">
            <div className="flex flex-wrap gap-3 items-start mb-3"><div className="flex-1"><h2 className="font-bold text-lg">{c.name}</h2><p className="muted">{c.company.name}</p></div><StatusBadge status={c.status} /></div>
            <div className="grid sm:grid-cols-3 gap-4 mb-3">
              <Progress label="Autodiagnostics" num={parts[i].self.num} den={parts[i].self.den} />
              <Progress label="SWOT" num={parts[i].swot.num} den={parts[i].swot.den} />
              <Progress label="Matrices" num={parts[i].matrix.num} den={parts[i].matrix.den} />
            </div>
            <div className="flex gap-2"><Link className="btn-primary" href={`/consolidation/${c.id}`}>Consolider</Link><Link className="btn-secondary" href={`/plan/${c.id}`}>Plan</Link></div>
          </div>
        ))}
      </div>
    </RoleShell>
  );
}
