/**
 * Données de démonstration : deux entreprises FICTIVES.
 * Les réponses sont inventées et ne reproduisent aucune donnée réelle.
 */
import { PrismaClient, type Cause, type MatrixLevel, type MatrixPriority, type Horizon, type ResponseType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { MODELE_MANAGER } from "../src/lib/modele";
import { createReferentialFromModel } from "../src/lib/referentiel";

const db = new PrismaClient();
const PASSWORD = "demo2026";

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(2026);
const COMMENTS = [
  "Besoin surtout dans les périodes de forte affluence.",
  "Je manque d'outils concrets pour préparer ces échanges.",
  "Difficile à appliquer depuis la réorganisation du réseau.",
  "J'aimerais un accompagnement sur le terrain plutôt qu'une formation en salle.",
  "Compétence importante, mais le temps manque pour la pratiquer.",
];
const clamp = (v: number) => Math.max(0, Math.min(5, Math.round(v)));

async function main() {
  await db.company.deleteMany();
  await db.user.deleteMany({ where: { companyId: null } });
  const hash = await bcrypt.hash(PASSWORD, 10);

  // ---------- Consultant EVIDENCIA (toutes entreprises)
  await db.user.create({ data: { email: "consultant@evidencia.demo", name: "Samia Consultante", passwordHash: hash, role: "CONSULTANT" } });

  // ============ ENTREPRISE 1 : banque fictive inspirée du cas d'étude
  const bank = await db.company.create({ data: { name: "Banque Al Nour (fictive)", sector: "Banque participative", confidentialityThreshold: 5 } });
  const model = structuredClone(MODELE_MANAGER);
  model.name = "Référentiel managers d'agence";
  model.positions = ["Chef d'agence", "Responsable en agence"];
  model.axes[2].competencies.splice(1, 0, {
    label: "Accompagner le conseil en banque participative",
    definition: "Clarté des offres et des engagements.",
    behaviors: "Vérifie que l'équipe explique clairement les offres et leurs engagements.",
    target: 4,
  });
  const ref = await createReferentialFromModel(db, bank.id, model);
  // Cibles plus basses pour les responsables sur le pilotage
  const resp = await db.position.findFirstOrThrow({ where: { referentialId: ref.id, name: "Responsable en agence" } });
  const pilot = await db.competency.findMany({ where: { referentialId: ref.id, label: { in: ["Piloter la performance de l'unité", "Animer le développement commercial"] } } });
  await db.positionTarget.updateMany({ where: { positionId: resp.id, competencyId: { in: pilot.map((c) => c.id) } }, data: { targetLevel: 3 } });
  await db.referential.update({ where: { id: ref.id }, data: { frozen: true } });

  await db.user.create({ data: { email: "rh@alnour.demo", name: "Nadia RH", passwordHash: hash, role: "RH", companyId: bank.id } });
  await db.user.create({ data: { email: "direction@alnour.demo", name: "Karim Directeur général", passwordHash: hash, role: "DIRECTION", companyId: bank.id } });

  const agences = ["Alger Centre", "Oran", "Constantine", "Sétif", "Blida", "Annaba"];
  const firstNames = ["Amine", "Lynda", "Yacine", "Sarah", "Walid", "Imane", "Rachid", "Meriem", "Sofiane", "Nassima", "Hichem", "Kenza", "Farid", "Amel", "Mourad", "Asma", "Bilal", "Yasmine"];
  const services = [];
  const people: { id: string; position: string; serviceId: string; role: string }[] = [];
  let fi = 0;
  for (const a of agences) {
    const s = await db.service.create({ data: { name: `Agence ${a}`, companyId: bank.id } });
    services.push(s);
    const slug = a.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
    const chef = await db.user.create({ data: { email: `chef.${slug}@alnour.demo`, name: `${firstNames[fi++]} (chef d'agence ${a})`, passwordHash: hash, role: "MANAGER", companyId: bank.id, serviceId: s.id, positionName: "Chef d'agence" } });
    people.push({ id: chef.id, position: "Chef d'agence", serviceId: s.id, role: "MANAGER" });
    for (const r of ["clientele", "operations"]) {
      const u = await db.user.create({ data: { email: `${r}.${slug}@alnour.demo`, name: `${firstNames[fi++]} (resp. ${r === "clientele" ? "clientèle" : "opérations"}, ${a})`, passwordHash: hash, role: "PARTICIPANT", companyId: bank.id, serviceId: s.id, positionName: "Responsable en agence" } });
      people.push({ id: u.id, position: "Responsable en agence", serviceId: s.id, role: "PARTICIPANT" });
    }
  }

  const campaign = await db.campaign.create({
    data: { companyId: bank.id, referentialId: ref.id, name: "Diagnostic managérial du réseau 2026", status: "OUVERTE", deadline: new Date("2026-12-15"), budget: 1500000 },
  });

  const comps = await db.competency.findMany({ where: { referentialId: ref.id }, orderBy: { order: "asc" } });
  const byLabel = (l: string) => comps.find((c) => c.label.startsWith(l))!;
  // Profil fictif : niveau moyen déclaré et probabilité de demande
  const profile: Record<string, [number, number]> = {
    "Communication claire": [3.5, 0.3], "Leadership": [3.9, 0.74], "Gestion des conflits": [2.9, 0.65],
    "Délégation": [3.1, 0.45], "Développer les collaborateurs": [2.3, 0.7], "Conduite de réunions": [3.4, 0.2],
    "Suivi de la performance": [3.1, 0.4], "Organisation du travail": [2.7, 0.6], "Coordination interservices": [2.6, 0.55],
    "Gestion des imprévus": [3.6, 0.25], "Piloter la performance": [3.1, 0.42], "Intégrer les risques": [3.4, 0.35],
    "Animer le développement": [3.0, 0.4], "Accompagner le conseil": [3.2, 0.38], "Gérer les réclamations": [2.9, 0.55],
    "Accompagner les usages": [3.8, 0.15],
  };
  const skillComps = comps.filter((c) => c.kind === "COMPETENCE");
  const situations = comps.filter((c) => c.kind === "SITUATION");
  for (const [i, p] of people.entries()) {
    if (i === people.length - 1) continue; // une personne n'a pas commencé
    const submitted = i !== people.length - 2; // une personne en brouillon
    const sa = await db.selfAssessment.create({ data: { campaignId: campaign.id, userId: p.id, status: submitted ? "SOUMIS" : "BROUILLON", submittedAt: submitted ? new Date("2026-11-20") : null } });
    for (const c of skillComps) {
      const key = Object.keys(profile).find((k) => c.label.startsWith(k))!;
      const [mean, dem] = profile[key];
      const r = rand();
      await db.selfAnswer.create({
        data: {
          assessmentId: sa.id, competencyId: c.id,
          level: clamp(mean + (rand() - 0.5) * 2.2),
          essential: rand() > 0.12,
          trainingNeed: r < 0.08 ? null : rand() < dem,
          comment: rand() < 0.06 ? COMMENTS[Math.floor(rand() * COMMENTS.length)] : null,
        },
      });
    }
    for (const s of situations) {
      await db.situationAnswer.create({ data: { assessmentId: sa.id, competencyId: s.id, frequent: rand() < 0.6, comfortable: rand() < 0.45, needsSupport: rand() < 0.5 } });
    }
  }

  // ---------- SWOT par agence
  const managers = people.filter((p) => p.role === "MANAGER");
  type It = { cat: "FORCE" | "FAIBLESSE" | "OPPORTUNITE" | "MENACE"; text: string; ev?: string; verify?: boolean; comp?: string; cause?: Cause; ok?: boolean; owner?: string; deadline?: string };
  const swotSets: It[][] = [
    [
      { cat: "FORCE", text: "Relation de proximité et de confiance avec la clientèle locale.", ev: "Taux de réclamation inférieur à la moyenne du réseau." },
      { cat: "FORCE", text: "Entraide et polyvalence favorisant la continuité du service.", ev: "Aucune fermeture de guichet en 2026." },
      { cat: "FAIBLESSE", text: "Répartition des tâches peu claire lors des périodes d'affluence.", ev: "Attente moyenne de 35 minutes les jours de paie.", comp: "Organisation du travail", cause: "MIXTE", ok: true, owner: "Chef d'agence", deadline: "2027-02-28" },
      { cat: "FAIBLESSE", text: "Coaching des collaborateurs et exploitation des indicateurs trop irréguliers.", ev: "Entretiens de suivi tenus pour 2 collaborateurs sur 7.", comp: "Développer les collaborateurs", cause: "PEDAGOGIQUE", ok: true },
      { cat: "OPPORTUNITE", text: "Implantation de nouvelles entreprises dans la zone de chalandise.", ev: "à vérifier", verify: true },
      { cat: "MENACE", text: "Installation de concurrents à proximité.", ev: "Deux agences concurrentes ouvertes en 2026." },
    ],
    [
      { cat: "FORCE", text: "Maîtrise des produits de banque participative et explications claires aux clients." },
      { cat: "FAIBLESSE", text: "Difficultés à gérer les réclamations ou les situations relationnelles tendues.", ev: "12 réclamations escaladées au siège sur le trimestre.", comp: "Gérer les réclamations", cause: "PEDAGOGIQUE", ok: true },
      { cat: "FAIBLESSE", text: "Délais de validation au siège qui s'allongent faute de circuit clair.", ev: "Délai moyen de 9 jours pour un dossier de financement.", comp: "Coordination interservices", cause: "ORGANISATIONNELLE", ok: true, owner: "Direction du réseau", deadline: "2027-01-31" },
      { cat: "OPPORTUNITE", text: "Intérêt de prospects pour les solutions de banque participative." },
      { cat: "MENACE", text: "Fausses informations sur la banque participative créant de la méfiance." },
    ],
    [
      { cat: "FORCE", text: "Rigueur dans la vérification, le traitement et le suivi des dossiers.", ev: "Aucune anomalie majeure au dernier contrôle." },
      { cat: "FAIBLESSE", text: "Tensions récurrentes entre l'accueil et les conseillers.", ev: "Deux conflits remontés aux RH cette année.", comp: "Gestion des conflits", cause: "PEDAGOGIQUE", ok: true },
      { cat: "FAIBLESSE", text: "Relances commerciales et suivi des demandes insuffisamment structurés.", comp: "Animer le développement", cause: "MIXTE", ok: false },
      { cat: "OPPORTUNITE", text: "Adoption croissante des usages numériques par la clientèle locale." },
      { cat: "MENACE", text: "Tentatives de fraude visant les clients.", ev: "3 signalements en octobre.", comp: "Intégrer les risques", cause: "PEDAGOGIQUE", ok: true },
    ],
    [
      { cat: "FORCE", text: "Suivi régulier des objectifs et partage des priorités avec l'équipe." },
      { cat: "FAIBLESSE", text: "Dépendance à un seul collaborateur pour certaines opérations.", ev: "Opérations de change bloquées pendant ses congés.", comp: "Délégation", cause: "ORGANISATIONNELLE", ok: true, owner: "Chef d'agence", deadline: "2027-03-31" },
      { cat: "FAIBLESSE", text: "Maîtrise inégale des produits et difficultés à répondre aux objections des clients." },
      { cat: "MENACE", text: "Ralentissement économique affectant les projets des clients." },
    ],
    [
      { cat: "FORCE", text: "Bonne coordination entre l'accueil, les conseillers et les fonctions opérationnelles." },
      { cat: "FAIBLESSE", text: "Réunions d'équipe sans décisions ni suivi.", ev: "à vérifier", verify: true },
      { cat: "FAIBLESSE", text: "Difficulté à recadrer sans démotiver après la réorganisation.", comp: "Gestion des conflits", cause: "PEDAGOGIQUE", ok: true },
      { cat: "OPPORTUNITE", text: "Présence de réseaux professionnels facilitant la prospection." },
      { cat: "MENACE", text: "Perturbations des télécommunications et de l'alimentation électrique." },
    ],
  ];
  for (const [i, m] of managers.entries()) {
    const set = swotSets[i];
    const swot = await db.swot.create({
      data: {
        campaignId: campaign.id, serviceId: m.serviceId, authorId: m.id,
        status: set ? "SOUMIS" : "BROUILLON", submittedAt: set ? new Date("2026-11-21") : null,
        priorityStrength: set ? set.find((x) => x.cat === "FORCE")?.text : null,
        priorityWeakness: set ? set.find((x) => x.cat === "FAIBLESSE")?.text : null,
        priorityExternal: set ? set.find((x) => x.cat === "MENACE")?.text : null,
        priorityActions: set ? "Clarifier les rôles en période d'affluence et former l'équipe au traitement des réclamations." : null,
      },
    });
    for (const [o, it] of (set ?? [{ cat: "FORCE", text: "Équipe stable et expérimentée." } as It]).entries()) {
      await db.swotItem.create({
        data: {
          swotId: swot.id, category: it.cat, order: o, text: it.text, evidence: it.ev, toVerify: !!it.verify,
          competencyId: it.comp ? byLabel(it.comp).id : null, cause: it.cause ?? null, confirmed: !!it.ok,
          orgOwner: it.owner, orgDeadline: it.deadline ? new Date(it.deadline) : null,
        },
      });
    }
  }

  // ---------- Matrice : groupes d'atelier
  type Row = { comp?: string; free?: string; beh?: string; level: MatrixLevel; prio: MatrixPriority; hz: Horizon; top?: number; resp?: ResponseType };
  const groups: { name: string; rows: Row[]; submitted: boolean }[] = [
    { name: "Groupe A", submitted: true, rows: [
      { comp: "Organisation du travail", beh: "Répartir les rôles dès l'ouverture les jours d'affluence.", level: "MOYEN", prio: "URGENT", hz: "COURT", top: 1, resp: "FORMATION" },
      { comp: "Gérer les réclamations", beh: "Répondre sous 48 h et tracer la résolution.", level: "MOYEN", prio: "URGENT", hz: "COURT", top: 2, resp: "FORMATION" },
      { comp: "Développer les collaborateurs", beh: "Un feedback mensuel structuré.", level: "FAIBLE", prio: "IMPORTANT", hz: "MOYEN", top: 3, resp: "ACCOMPAGNEMENT" },
      { comp: "Accompagner les usages digitaux", level: "FORT", prio: "A_SUIVRE", hz: "LONG" },
    ] },
    { name: "Groupe B", submitted: true, rows: [
      { comp: "Développer les collaborateurs", beh: "Préparer un plan de progrès pour chaque conseiller.", level: "FAIBLE", prio: "IMPORTANT", hz: "MOYEN", top: 1, resp: "FORMATION" },
      { comp: "Gestion des conflits", beh: "Traiter un désaccord avant qu'il ne remonte.", level: "MOYEN", prio: "IMPORTANT", hz: "COURT", top: 2, resp: "FORMATION" },
      { comp: "Organisation du travail", level: "MOYEN", prio: "URGENT", hz: "COURT", top: 3, resp: "ORGANISATION" },
      { free: "Utiliser l'IA générative pour préparer les rendez-vous", level: "NON_DOCUMENTE", prio: "A_SUIVRE", hz: "LONG" },
    ] },
    { name: "Groupe C", submitted: true, rows: [
      { comp: "Gérer les réclamations", level: "MOYEN", prio: "URGENT", hz: "COURT", top: 1, resp: "FORMATION" },
      { free: "Gérer les tensions dans l'équipe", comp: "Gestion des conflits", beh: "Réguler les tensions entre accueil et conseillers.", level: "MOYEN", prio: "IMPORTANT", hz: "COURT", top: 2, resp: "ACCOMPAGNEMENT" },
      { comp: "Intégrer les risques", beh: "Remonter les anomalies le jour même.", level: "MOYEN", prio: "URGENT", hz: "COURT", top: 3, resp: "FORMATION" },
      { comp: "Piloter la performance", level: "MOYEN", prio: "IMPORTANT", hz: "MOYEN" },
    ] },
    { name: "Groupe D", submitted: false, rows: [
      { free: "Animer une équipe à distance", level: "NON_DOCUMENTE", prio: "A_SUIVRE", hz: "LONG" },
    ] },
  ];
  for (const [gi, g] of groups.entries()) {
    const grp = await db.workshopGroup.create({
      data: { campaignId: campaign.id, name: g.name, reporterId: managers[gi].id, status: g.submitted ? "SOUMIS" : "BROUILLON", submittedAt: g.submitted ? new Date("2026-11-22") : null },
    });
    for (const [o, r] of g.rows.entries()) {
      await db.matrixRow.create({
        data: {
          groupId: grp.id, order: o, competencyId: r.comp ? byLabel(r.comp).id : null, freeLabel: r.free ?? null,
          behavior: r.beh, level: r.level, priority: r.prio, horizon: r.hz, topRank: r.top ?? null, response: r.resp ?? null,
        },
      });
    }
  }

  // ---------- Catalogue de modules
  const mods = [
    { comp: "Développer les collaborateurs", title: "Feedback et entretiens de développement", level: "INITIATION", objective: "Conduire un entretien de feedback et formaliser un plan de progrès.", workshop: "Jeux de rôle filmés sur trois cas d'agence.", days: 2, cap: 12, cost: 100000, transfer: "À J+30, le manager présente deux plans de progrès formalisés." },
    { comp: "Gestion des conflits", title: "Réguler les tensions et les désaccords", level: "INITIATION", objective: "Mener un échange factuel pour résoudre un désaccord dans l'équipe.", workshop: "Simulation d'une médiation entre accueil et conseillers.", days: 2, cap: 12, cost: 100000, transfer: "À J+30, un désaccord traité est décrit avec les faits, la règle rappelée et l'accord obtenu." },
    { comp: "Organisation du travail", title: "Arbitrer une priorité partagée", level: "INITIATION", objective: "Arbitrer des demandes concurrentes et consigner la décision.", workshop: "En binôme, négocier un délai et consigner la décision, le responsable et la règle d'escalade.", days: 1, cap: 12, cost: 100000, transfer: "À J+30, le responsable examine trois dossiers : porteur, échéance et règle d'escalade présents." },
    { comp: "Gérer les réclamations", title: "Traiter une réclamation de bout en bout", level: "INITIATION", objective: "Accueillir, répondre et suivre une réclamation jusqu'à sa résolution.", workshop: "Analyse de cinq réclamations réelles anonymisées.", days: 1, cap: 12, cost: 90000, transfer: "À J+30, taux de réclamations traitées sous 48 h." },
    { comp: "Leadership", title: "Leadership : passer au niveau supérieur", level: "PERFECTIONNEMENT", objective: "Mobiliser l'équipe autour d'un objectif difficile.", workshop: "Co-développement entre pairs.", days: 2, cap: 10, cost: null, transfer: "À J+60, un projet d'équipe porté de bout en bout." },
    { comp: "Intégrer les risques", title: "Contrôles et vigilance au quotidien", level: "INITIATION", objective: "Appliquer les contrôles clés et remonter une anomalie sans délai.", workshop: "Étude de cas de fraude.", days: 1, cap: 15, cost: 80000, transfer: "À J+30, délai de remontée des anomalies." },
  ];
  for (const m of mods) {
    const c = byLabel(m.comp);
    await db.catalogModule.create({
      data: { companyId: bank.id, competencyId: c.id, competencyLabel: c.label, title: m.title, level: m.level, objective: m.objective, workshop: m.workshop, durationDays: m.days, capacity: m.cap, costPerGroup: m.cost, transferCheck: m.transfer },
    });
  }

  // ============ ENTREPRISE 2 : PME industrielle fictive, référentiel métier différent
  const pme = await db.company.create({ data: { name: "Mécanova Industrie (fictive)", sector: "Mécanique de précision", confidentialityThreshold: 5 } });
  await createReferentialFromModel(db, pme.id, {
    name: "Chefs d'équipe production",
    positions: ["Chef d'équipe"],
    situations: ["Gérer un arrêt de ligne imprévu", "Faire respecter une consigne de sécurité"],
    axes: [
      { name: "Sécurité et qualité", competencies: [
        { label: "Animer la sécurité au poste", behaviors: "Anime un quart d'heure sécurité chaque semaine.", target: 4 },
        { label: "Traiter une non-conformité", behaviors: "Isole le lot, analyse la cause, trace l'action.", target: 4 },
      ] },
      { name: "Production", competencies: [
        { label: "Piloter les indicateurs de ligne", behaviors: "Suit le TRS et réagit aux dérives.", target: 3 },
        { label: "Résolution de problèmes (5 pourquoi)", target: 3 },
      ] },
      { name: "Management", competencies: [
        { label: "Former un opérateur au poste", target: 4 },
        { label: "Gestion des conflits", target: 3 },
      ] },
    ],
  });
  const atelier = await db.service.create({ data: { name: "Atelier usinage", companyId: pme.id } });
  await db.user.create({ data: { email: "rh@mecanova.demo", name: "Lamia RH", passwordHash: hash, role: "RH", companyId: pme.id } });
  await db.user.create({ data: { email: "direction@mecanova.demo", name: "Omar Directeur", passwordHash: hash, role: "DIRECTION", companyId: pme.id } });
  await db.user.create({ data: { email: "chef.usinage@mecanova.demo", name: "Djamel (chef d'atelier)", passwordHash: hash, role: "MANAGER", companyId: pme.id, serviceId: atelier.id, positionName: "Chef d'équipe" } });

  console.log("Données de démonstration créées. Mot de passe commun :", PASSWORD);
}

main().finally(() => db.$disconnect());
