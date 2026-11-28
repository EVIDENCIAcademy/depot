/** Au déploiement : charge les données de démonstration uniquement si la base est vide. */
import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";

const db = new PrismaClient();
db.company.count()
  .then((n) => {
    if (n > 0) console.log(`Base déjà initialisée (${n} entreprises) : aucune donnée chargée.`);
    else execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  })
  .finally(() => db.$disconnect());
