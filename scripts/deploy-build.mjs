/**
 * Construction pour l'hébergement (Netlify ou autre).
 * Si DATABASE_URL n'est pas fourni, l'adresse du pooler Supabase est déduite de
 * SUPABASE_REF, SUPABASE_REGION, DB_USER et DB_PASSWORD, en testant les grappes possibles.
 */
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import pg from "pg";

const env = { ...process.env };
if (!env.DATABASE_URL) {
  const { SUPABASE_REF: ref, SUPABASE_REGION: region = "eu-west-3", DB_USER: user = "app_demo", DB_PASSWORD: pw, DB_SCHEMA: schema = "appli" } = env;
  if (!ref || !pw) throw new Error("Renseignez DATABASE_URL, ou SUPABASE_REF et DB_PASSWORD.");
  let host = null;
  for (const n of [0, 1, 2]) {
    const h = `aws-${n}-${region}.pooler.supabase.com`;
    const c = new pg.Client({ host: h, port: 5432, user: `${user}.${ref}`, password: pw, database: "postgres", ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 });
    try { await c.connect(); await c.query("select 1"); await c.end(); host = h; break; }
    catch (e) { console.log(`Pooler ${h} : ${e.message}`); try { await c.end(); } catch {} }
  }
  if (!host) throw new Error("Aucun pooler Supabase joignable.");
  const auth = `${encodeURIComponent(`${user}.${ref}`)}:${encodeURIComponent(pw)}`;
  env.DATABASE_URL = `postgresql://${auth}@${host}:6543/postgres?pgbouncer=true&connection_limit=1&schema=${schema}`;
  env.DIRECT_URL = `postgresql://${auth}@${host}:5432/postgres?schema=${schema}`;
  console.log(`Base de données : ${host} (schéma ${schema})`);
}
// Adresse transmise au code serveur (fichier non versionné)
writeFileSync("src/lib/db-url.generated.json", JSON.stringify({ url: env.DATABASE_URL }));
const run = (cmd) => execSync(cmd, { stdio: "inherit", env });
run("npx prisma generate");
run("npx prisma db push --skip-generate");
run("npx tsx prisma/seed-if-empty.ts");
run("npx next build");
