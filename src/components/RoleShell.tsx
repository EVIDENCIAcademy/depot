import type { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Shell } from "./Shell";

export async function RoleShell({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const u = await requireRole(...roles);
  const c = u.companyId ? await db.company.findUnique({ where: { id: u.companyId } }) : null;
  return <Shell user={u} company={c?.name}>{children}</Shell>;
}
