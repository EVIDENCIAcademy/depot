/**
 * Modèle de départ EVIDENCIA « Manager de proximité ».
 * Construit à partir des supports terrain : diagnostic managérial personnel (9 compétences,
 * 6 situations sensibles) et matrice des compétences prioritaires (chefs d'agence).
 */
export const DEFAULT_SCALE = [
  "Aucune pratique",
  "Découvre la pratique",
  "Agit avec appui",
  "Agit en autonomie",
  "Traite les cas complexes",
  "Accompagne ses pairs",
];

export type ModelCompetency = { label: string; definition?: string; behaviors?: string; target: number };
export type ModelAxis = { name: string; competencies: ModelCompetency[] };

export const MODELE_MANAGER: { name: string; axes: ModelAxis[]; situations: string[]; positions: string[] } = {
  name: "Manager de proximité (modèle EVIDENCIA)",
  positions: ["Manager de proximité"],
  axes: [
    {
      name: "Management d'équipe",
      competencies: [
        { label: "Communication claire & assertive", behaviors: "Formule des attentes précises, dit non sans agressivité, vérifie la compréhension.", target: 4 },
        { label: "Leadership & mobilisation des équipes", behaviors: "Donne du sens aux objectifs, entraîne l'équipe dans les périodes difficiles.", target: 4 },
        { label: "Gestion des conflits", behaviors: "Repère les tensions tôt, organise un échange factuel, fait respecter les règles.", target: 4 },
        { label: "Délégation & suivi", behaviors: "Confie une mission avec un objectif, un délai et des points de suivi.", target: 4 },
        { label: "Développer les collaborateurs", definition: "Feedback, délégation progressive, accompagnement.", behaviors: "Fait un feedback régulier et prépare un plan de progrès individuel.", target: 4 },
        { label: "Conduite de réunions efficaces", behaviors: "Prépare un ordre du jour, tient le temps, conclut par des décisions et des porteurs.", target: 3 },
        { label: "Suivi de la performance individuelle", behaviors: "Fixe des objectifs mesurables, mène les entretiens de suivi.", target: 4 },
      ],
    },
    {
      name: "Organisation et pilotage",
      competencies: [
        { label: "Organisation du travail & gestion des priorités", behaviors: "Répartit la charge lors des pics d'affluence et des absences.", target: 4 },
        { label: "Coordination interservices", behaviors: "Transmet des demandes complètes, suit les blocages avec le siège.", target: 4 },
        { label: "Gestion des imprévus & flexibilité opérationnelle", behaviors: "Réorganise rapidement l'activité et informe l'équipe.", target: 3 },
        { label: "Piloter la performance de l'unité", definition: "Indicateurs, écarts, actions correctives.", behaviors: "Analyse les écarts chaque mois et engage des actions correctives.", target: 4 },
        { label: "Intégrer les risques et la conformité", definition: "Contrôles, vigilance, remontée des anomalies.", behaviors: "Applique les contrôles et remonte les anomalies sans délai.", target: 4 },
      ],
    },
    {
      name: "Relation client et développement",
      competencies: [
        { label: "Animer le développement commercial", definition: "Prospection, suivi, accompagnement.", behaviors: "Fixe et suit des objectifs de prospection avec l'équipe.", target: 3 },
        { label: "Gérer les réclamations clients", definition: "Écoute, réponse, suivi de résolution.", behaviors: "Traite une réclamation de bout en bout et en tire une action corrective.", target: 4 },
        { label: "Accompagner les usages digitaux", behaviors: "Aide l'équipe et les clients à adopter les outils numériques.", target: 3 },
      ],
    },
  ],
  situations: [
    "Gérer une équipe sous pression",
    "Recadrer un collaborateur sans démotiver",
    "Gérer une insatisfaction client liée à un dysfonctionnement interne",
    "Motiver une équipe après une réorganisation",
    "Préparer un brief opérationnel clair pour son équipe",
    "Manager des profils différents",
  ],
};
