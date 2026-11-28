import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/ui";
import { createFromModel, createEmpty } from "../actions";
import { ImportForm } from "./ImportForm";

export default async function Referentials() {
  const u = await requireRole("RH");
  const refs = await db.referential.findMany({
    where: { companyId: u.companyId! },
    include: { _count: { select: { competencies: true, positions: true, campaigns: true } } },
    orderBy: [{ name: "asc" }, { version: "desc" }],
  });
  return (
    <>
      <PageTitle title="Référentiels de compétences" subtitle="Votre référentiel décrit les compétences, les postes et les niveaux attendus. Il génère automatiquement les questionnaires." back={{ href: "/rh", label: "Tableau de bord" }} />
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <h2 className="font-bold">Partir du modèle EVIDENCIA</h2>
          <p className="muted my-2">« Manager de proximité » : 15 compétences en 3 axes et 6 situations sensibles, issues des supports terrain.</p>
          <form action={createFromModel}><button className="btn-primary">Utiliser le modèle</button></form>
        </div>
        <div className="card">
          <h2 className="font-bold">Partir de zéro</h2>
          <form action={createEmpty} className="space-y-3 mt-2">
            <input name="name" placeholder="Ex. : Conseillers clientèle" className="input" />
            <button className="btn-secondary">Créer</button>
          </form>
        </div>
        <div className="card">
          <h2 className="font-bold">Importer un fichier Excel</h2>
          <p className="muted my-2">Colonnes : Axe, Compétence, Type, Définition, Comportements, puis une colonne par poste (cible 0 à 5).</p>
          <ImportForm />
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Référentiel</th><th>Version</th><th>Compétences et situations</th><th>Postes</th><th>Campagnes</th><th>État</th></tr></thead>
          <tbody>
            {refs.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/rh/referentiels/${r.id}`} className="font-semibold">{r.name}</Link></td>
                <td>v{r.version}</td><td>{r._count.competencies}</td><td>{r._count.positions}</td><td>{r._count.campaigns}</td>
                <td>{r.frozen ? <span className="badge bg-slate-200">Figé</span> : <span className="badge bg-ciel-100 text-gauloise">Modifiable</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
