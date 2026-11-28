import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { db } from "./db";

const COOKIE = "session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me-dev-secret-change-me");

export type SessionUser = { id: string; name: string; email: string; role: Role; companyId: string | null; serviceId: string | null };

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const u = await db.user.findUnique({ where: { id: String(payload.sub) } });
    if (!u) return null;
    return { id: u.id, name: u.name, email: u.email, role: u.role, companyId: u.companyId, serviceId: u.serviceId };
  } catch {
    return null;
  }
}

/** Contrôle d'accès côté serveur : rôle autorisé. */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect("/login");
  if (roles.length && !roles.includes(u.role)) redirect("/?refus=1");
  return u;
}

/**
 * Isolement des entreprises : un utilisateur rattaché à une entreprise
 * ne peut lire ou modifier que les données de celle-ci. Le consultant EVIDENCIA voit toutes les entreprises.
 */
export function assertCompany(u: SessionUser, companyId: string) {
  if (u.role === "CONSULTANT") return;
  // Redirection vers une page « Accès refusé » (aucune donnée de l'autre entreprise n'est lue)
  if (u.companyId !== companyId) redirect("/?refus=1");
}

export const ROLE_LABEL: Record<Role, string> = {
  RH: "RH du client",
  PARTICIPANT: "Participant",
  MANAGER: "Manager",
  CONSULTANT: "Consultant EVIDENCIA",
  DIRECTION: "Direction",
};

export function homeFor(role: Role) {
  switch (role) {
    case "RH": return "/rh";
    case "CONSULTANT": return "/consultant";
    case "DIRECTION": return "/direction";
    default: return "/mes-questionnaires";
  }
}
