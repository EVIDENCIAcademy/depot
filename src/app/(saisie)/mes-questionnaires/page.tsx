import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle, StatusBadge, Empty } from "@/components/ui";

export default async function MyForms() {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const campaigns = await db.campaign.findMany({
    where: { companyId: u.companyId!, status: { in: ["OUVERTE", "CLOTUREE"] } },
    include: { selfAssessments: { where: { userId: u.id } }, swots: { where: { serviceId: u.serviceId ?? "-" } }, groups: { where: { reporterId: u.id } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageTitle title={`Bonjour ${u.name.split(" ")[0]}`} subtitle="Vos réponses sont enregistrées en brouillon à chaque modification. Vous pouvez reprendre plus tard, puis soumettre avant l'échéance." />
      {campaigns.length === 0 && <Empty>Aucune campagne ouverte pour le moment.</Empty>}
      {campaigns.map((c) => {
        const open = c.status === "OUVERTE";
        const tasks = [
          { title: "Diagnostic managérial personnel", desc: "Vos compétences clés et vos situations sensibles. 10 minutes environ.", href: `/autodiagnostic/${c.id}`, status: c.selfAssessments[0]?.status ?? "A_FAIRE" },
          ...(u.role === "MANAGER" ? [{ title: "Diagnostic SWOT de votre service", desc: "Forces, faiblesses, opportunités et menaces, avec des faits.", href: `/swot/${c.id}`, status: c.swots[0]?.status ?? "A_FAIRE" }] : []),
          ...c.groups.map((g) => ({ title: `Matrice des compétences prioritaires · ${g.name}`, desc: "Vous êtes rapporteur : saisissez la matrice de votre groupe d'atelier.", href: `/matrice/${g.id}`, status: g.status as string })),
        ];
        return (
          <section key={c.id} className="mb-8">
            <h2 className="text-lg font-bold">{c.name}</h2>
            <p className="muted mb-3">{open ? `À compléter avant le ${c.deadline?.toLocaleDateString("fr-FR") ?? "—"}` : "Campagne clôturée"}</p>
            <div className="grid md:grid-cols-2 gap-4">
              {tasks.map((t) => (
                <Link key={t.href} href={t.href} className="card hover:border-gauloise transition block no-underline">
                  <div className="flex items-start gap-2"><h3 className="font-bold flex-1 text-nuit">{t.title}</h3><StatusBadge status={t.status} /></div>
                  <p className="muted mt-1">{t.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
