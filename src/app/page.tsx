import { redirect } from "next/navigation";
import { getUser, homeFor } from "@/lib/auth";

export default async function Home({ searchParams }: { searchParams: Promise<{ refus?: string }> }) {
  const u = await getUser();
  if (!u) redirect("/login");
  const sp = await searchParams;
  if (sp.refus) {
    return (
      <div className="max-w-xl mx-auto mt-20 card text-center">
        <h1 className="text-xl font-bold">Accès refusé</h1>
        <p className="muted mt-2">Votre compte ne permet pas d&apos;ouvrir cette page (rôle ou entreprise différents).</p>
        <a className="btn-primary mt-4" href={homeFor(u.role)}>Retour à mon espace</a>
      </div>
    );
  }
  redirect(homeFor(u.role));
}
