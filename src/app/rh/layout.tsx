import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";

export default async function RhLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole("RH");
  const c = u.companyId ? await db.company.findUnique({ where: { id: u.companyId } }) : null;
  return <Shell user={u} company={c?.name}>{children}</Shell>;
}
