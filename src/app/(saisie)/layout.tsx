import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";

export default async function SaisieLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole("PARTICIPANT", "MANAGER");
  const c = u.companyId ? await db.company.findUnique({ where: { id: u.companyId } }) : null;
  return <Shell user={u} company={c?.name}>{children}</Shell>;
}
