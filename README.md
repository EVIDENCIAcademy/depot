# EVIDENCIA · Du diagnostic des compétences au plan de formation

Application de démonstration : une entreprise construit **son propre référentiel de compétences**, recueille trois diagnostics (autodiagnostic, SWOT de service, matrice d'atelier), obtient un **classement transparent** des compétences prioritaires, puis un **plan de formation chiffré et traçable**, exportable en PDF et en Excel.

> Toutes les entreprises et réponses de démonstration sont **fictives**.

## Parcours de démonstration (15 minutes)

Mot de passe commun : `demo2026`. La page de connexion liste les comptes ; un clic remplit le formulaire.

| Étape | Compte | Ce qu'on montre |
| --- | --- | --- |
| 1. Référentiel | `rh@alnour.demo` | Référentiels → modèle EVIDENCIA, création vierge ou import Excel ; postes et cibles 0-5 |
| 2. Campagne | `rh@alnour.demo` | Tableau de bord : participation par outil ; paramètres, seuils, groupes d'atelier |
| 3. Saisie | `operations.annaba@alnour.demo` | Autodiagnostic : brouillon enregistré automatiquement, puis soumission |
| 4. SWOT et matrice | `chef.oran@alnour.demo` | SWOT de l'agence, confirmation des causes proposées, matrice du groupe B |
| 5. Consolidation | `consultant@evidencia.demo` | Carte maîtrise × demande, signaux, qualification SWOT, libellés libres, arbitrage |
| 6. Plan | `consultant@evidencia.demo` ou RH | Générer le plan : modules, groupes, coûts en DA HT, actions d'organisation, sources |
| 7. Validation | `direction@alnour.demo` | Approuver ou demander une révision ; export PDF et Excel |
| 8. Isolement | `rh@mecanova.demo` | Une autre entreprise, un autre référentiel ; aucun accès aux données d'Al Nour |

## Règles de calcul

Voir `src/lib/calculs.ts` (testé dans `tests/calculs.test.ts`) :

- écart individuel = max(0, cible − niveau) ; signal autodiagnostic si écart moyen ≥ 1 **ou** demande ≥ 50 % des réponses valides ;
- signal matrice si ≥ 25 % des fiches d'atelier citent la compétence dans leur top 3 (une répétition dans une fiche compte une fois) ;
- signal SWOT si un service confirme un constat de cause pédagogique ou mixte ;
- 3 signaux = haute priorité, 2 = intermédiaire, 1 = à examiner, 0 avec trois sources = veille ; source manquante = provisoire ;
- matrice : Faible = 1, Moyen = 3, Fort = 5, « Non documenté » exclu ;
- groupes = plafond(bénéficiaires / places) ; tout résultat sous le seuil de confidentialité (5 par défaut) est masqué à l'écran et dans les exports.

Les seuils sont réglables par campagne. Aucune clé d'IA n'est nécessaire.

## Lancer en local

Prérequis : Node.js 20+, PostgreSQL.

```bash
cp .env.example .env        # renseigner DATABASE_URL, DIRECT_URL, AUTH_SECRET
npm install
npx prisma db push          # crée les tables
npm run db:seed             # charge les données fictives (efface les données existantes)
npm run dev                 # http://localhost:3000
npm test                    # tests des calculs et des critères de recette
```

Test de bout en bout (navigateur, Playwright) sur une base fraîchement chargée : `BASE_URL=http://localhost:3000 node tests/e2e/parcours.cjs`.

## Mise en ligne gratuite : Supabase + Vercel

1. **Supabase** (base de données) : créer un projet, région Europe. Dans *Project Settings → Database → Connection string*, copier l'URI du *pooler* en mode transaction (port 6543, ajouter `?pgbouncer=true`) pour `DATABASE_URL`, et en mode session (port 5432) pour `DIRECT_URL`.
2. **Vercel** : *Add New → Project*, importer ce dépôt GitHub. Dans *Environment Variables*, ajouter `DATABASE_URL`, `DIRECT_URL` et `AUTH_SECRET` (chaîne aléatoire de 32 caractères ou plus). Déployer.
3. Au premier déploiement, le script `vercel-build` crée les tables et charge les données fictives si la base est vide. Les déploiements suivants ne touchent pas aux données.

Chaque envoi sur la branche `main` redéploie automatiquement. Offre gratuite : le projet Supabase se met en veille après 7 jours sans visite ; l'offre Vercel Hobby est réservée à un usage non commercial.

## Architecture

- Next.js 15 (App Router, actions serveur), Tailwind, police Nunito, palette bleu nuit / bleu gauloise / bleu ciel.
- PostgreSQL via Prisma (`prisma/schema.prisma`). Un référentiel est **figé** dès qu'une campagne l'ouvre ; le modifier crée une nouvelle version.
- Sessions signées (cookie HTTP-only). Contrôle des rôles et de l'entreprise **côté serveur** sur chaque page, action et export.
- Plan versionné : une régénération remplace le brouillon et conserve la version approuvée ; modifier un plan approuvé crée une nouvelle version.
- Chaque ligne du plan garde ses **sources** (réponses agrégées, fiches d'atelier, constats SWOT, arbitrages).

## Limites de la démo

Pas d'envoi d'e-mails d'invitation, pas de réinitialisation de mot de passe, pas de rédaction par IA. Les comptes de démonstration partagent un mot de passe connu : ne pas y saisir de données réelles.

Police Nunito : SIL Open Font License (`assets/fonts`).

## Application macOS

Une version Mac (fenêtre native autour de la démo en ligne) se trouve dans `desktop/`.
Téléchargement et installation : voir [`desktop/README.md`](desktop/README.md).
