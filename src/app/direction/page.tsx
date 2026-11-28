import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { RoleShell } from "@/components/RoleShell";
import { PageTitle, StatusBadge, Empty } from "@/components/ui";
import { da } from "@/lib/calculs";
import { planTotals } from "@/lib/plan";

export default async function DirectionHome() {
  const u = await requireRole("DIRECTION");
  const campaigns = await db.campaign.findMany({ where: { companyId: u.companyId! }, include: { plans: { orderBy: { version: "desc" }, include: { items: true } } }, orderBy: { createdAt: "desc" } });
  return (
    <RoleShell roles={["DIRECTION"]}>
      <PageTitle title="Plans de formation" subtitle="Examinez le budget et les prérequis, demandez une révision ou approuvez une version exportable." />
      {campaigns.every((c) => c.plans.length === 0) && <Empty>Aucun plan n&apos;a encore été préparé par la RH.</Empty>}
      <div className="space-y-4">
        {campaigns.filter((c) => c.plans.length).map((c) => {
          const p = c.plans[0];
          const t = planTotals(p.items);
          return (
            <div key={c.id} className="card flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-[240px]"><h2 className="font-bold text-lg">{c.name}</h2><p className="muted">Version {p.version} · {t.groups} groupes · {da(t.total)}{t.toPrice ? ` + ${t.toPrice} action(s) à chiffrer` : ""} · budget {c.budget ? da(c.budget) : "non fixé"}</p></div>
              <StatusBadge status={p.status} />
              <Link href={`/plan/${c.id}`} className="btn-primary">Examiner</Link>
            </div>
          );
        })}
      </div>
    </RoleShell>
  );
}
