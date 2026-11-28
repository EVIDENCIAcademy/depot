import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/auth";
import { logout } from "@/app/login/actions";

const NAV: Record<string, { href: string; label: string }[]> = {
  RH: [
    { href: "/rh", label: "Tableau de bord" },
    { href: "/rh/referentiels", label: "Référentiels" },
    { href: "/rh/catalogue", label: "Catalogue" },
  ],
  CONSULTANT: [{ href: "/consultant", label: "Campagnes" }],
  DIRECTION: [{ href: "/direction", label: "Plans de formation" }],
  PARTICIPANT: [{ href: "/mes-questionnaires", label: "Mes questionnaires" }],
  MANAGER: [{ href: "/mes-questionnaires", label: "Mes questionnaires" }],
};

export function Shell({ user, company, children }: { user: SessionUser; company?: string | null; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="bg-nuit text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/" className="text-white font-extrabold tracking-wide">EVIDENCIA<span className="text-ciel font-semibold"> · Compétences</span></Link>
          <nav className="flex flex-wrap gap-4 text-sm">
            {(NAV[user.role] ?? []).map((n) => <Link key={n.href} href={n.href} className="text-ciel-100 hover:text-white">{n.label}</Link>)}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-ciel-100 hidden sm:inline">{user.name} · {ROLE_LABEL[user.role]}{company ? ` · ${company}` : ""}</span>
            <form action={logout}><button className="rounded-md border border-ciel/50 px-3 py-1 text-ciel-100 hover:bg-white/10">Déconnexion</button></form>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
