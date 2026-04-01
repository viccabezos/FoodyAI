PRD : App de Meal Planning avec IA
Vision
Une app web simple qui génère des plans de repas personnalisés en tenant compte des contraintes alimentaires, préférences et contexte de chaque membre du foyer.

Problème
Planifier les repas de la semaine quand on a des contraintes alimentaires (régime anti-inflammatoire, intolérances, recommandations médicales) est fastidieux :

Croiser les contraintes de plusieurs personnes dans un foyer
Respecter des recommandations diététiques précises
Varier les repas d'une semaine à l'autre
Générer une liste de courses cohérente
Ne pas exploser le budget

Les apps existantes sont soit trop génériques, soit demandent de tout configurer manuellement.

Solution
Une app qui :

Ingère les contraintes alimentaires (upload de PDF de diététicien, saisie manuelle, préférences)
Génère des plans de repas hebdomadaires via LLM
Apprend les préférences au fil du temps ("je déteste les oeufs durs")
Produit une liste de courses consolidée
S'adapte au nombre de personnes et à leurs contextes différents


Utilisateurs cibles

Couples/foyers avec au moins une personne ayant des contraintes alimentaires
Personnes suivant un protocole nutritionnel médical
Gens qui veulent manger mieux sans y passer des heures


Fonctionnalités MVP
1. Gestion du foyer

Créer un foyer avec N personnes
Pour chaque personne :

Nom
Contraintes alimentaires (texte libre ou upload PDF)
Préférences (aime/déteste)
Repas concernés (ex: "ne mange pas le matin")
Objectifs spécifiques (perte de poids, anti-inflammatoire, aucun)



2. Génération de plan de repas

Sélectionner la semaine
Paramètres :

Budget approximatif
Niveau d'effort cuisine (rapide/normal/élaboré)
Nombre de repas à l'extérieur prévus


Génération IA du plan :

Petit-déjeuner (par personne si différent)
Déjeuner (commun)
Dîner (commun)
Snacks (par personne si différent)


Possibilité de régénérer un repas spécifique
Possibilité de remplacer un ingrédient

3. Liste de courses

Générée automatiquement depuis le plan
Consolidée (pas de doublons)
Organisée par rayon (protéines, légumes, épicerie...)
Quantités ajustées au nombre de personnes
Export en texte/markdown/PDF
Estimation du budget

4. Feedback et apprentissage

Après chaque semaine : "Comment ça s'est passé ?"
Marquer les repas réussis/ratés
Ajouter des préférences découvertes ("finalement j'aime pas le fenouil")
L'IA intègre ce feedback pour les prochaines générations


Fonctionnalités V2 (post-MVP)

Recettes détaillées pour chaque repas
Intégration courses en ligne (Leclerc, Carrefour)
Mode batch cooking avec planning de prep
Suggestions basées sur les promos en cours
Partage de plan entre foyers
Historique des semaines passées
Scan de tickets de caisse pour tracker le budget réel


Stack technique

Frontend : Next.js + TypeScript + Tailwind
Backend + DB + Storage : Convex (realtime, serverless, stockage fichiers intégré)
Auth + Paiement : Clerk (auth native Convex, Stripe intégré si besoin)
IA : AI SDK (Vercel) - permet de switch entre Claude, GPT, Mistral, etc.
Hosting : Vercel (Next.js) + Convex (backend managé)


Modèle de données Convex
typescript// schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  households: defineTable({
    name: v.string(),
    ownerId: v.string(), // Clerk user ID
  }),

  persons: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    constraints: v.optional(v.string()), // contraintes alimentaires
    constraintsFileId: v.optional(v.id("_storage")), // PDF diététicien
    preferences: v.object({
      likes: v.array(v.string()),
      dislikes: v.array(v.string()),
    }),
    mealsConfig: v.object({
      breakfast: v.boolean(),
      lunch: v.boolean(),
      dinner: v.boolean(),
      snacks: v.boolean(),
    }),
    goals: v.optional(v.string()),
  }).index("by_household", ["householdId"]),

  mealPlans: defineTable({
    householdId: v.id("households"),
    weekStart: v.string(), // ISO date
    budgetTarget: v.optional(v.number()),
    effortLevel: v.union(v.literal("quick"), v.literal("normal"), v.literal("elaborate")),
    plan: v.any(), // generated plan JSON
    shoppingList: v.any(), // generated shopping list
  }).index("by_household", ["householdId"]),

  feedback: defineTable({
    mealPlanId: v.id("mealPlans"),
    personId: v.id("persons"),
    mealDate: v.string(),
    mealType: v.union(v.literal("breakfast"), v.literal("lunch"), v.literal("dinner"), v.literal("snack")),
    rating: v.number(),
    notes: v.optional(v.string()),
  }).index("by_meal_plan", ["mealPlanId"]),
});

Flow utilisateur principal
1. Inscription/Connexion
         │
         ▼
2. Créer son foyer + ajouter les personnes
         │
         ▼
3. Configurer chaque personne (contraintes, préférences)
         │
         ▼
4. Générer un plan pour la semaine
         │
         ▼
5. Ajuster si besoin (régénérer un repas, changer un ingrédient)
         │
         ▼
6. Exporter la liste de courses
         │
         ▼
7. Fin de semaine : donner du feedback
         │
         ▼
8. Semaine suivante : générer un nouveau plan (l'IA a appris)

Génération IA avec AI SDK
typescript// convex/actions/generatePlan.ts
import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
// ou: import { openai } from "@ai-sdk/openai";
// ou: import { mistral } from "@ai-sdk/mistral";

const { object: mealPlan } = await generateObject({
  model: anthropic("claude-sonnet-4-20250514"),
  schema: mealPlanSchema, // zod schema pour structured output
  prompt: `
    Contexte du foyer :
    - Personne 1 : [contraintes, préférences, repas concernés]
    - Personne 2 : [contraintes, préférences, repas concernés]

    Paramètres semaine :
    - Budget : X€
    - Effort : rapide
    - Repas extérieurs : samedi soir

    Historique :
    - Feedback semaines précédentes
    - Plats déjà faits récemment (éviter répétition)

    Génère un plan de repas pour la semaine avec liste de courses.
  `,
});
L'avantage d'AI SDK : si Claude est trop cher ou trop lent, tu switches vers GPT-4o ou Mistral en changeant une ligne.

Métriques de succès

Nombre de plans générés par utilisateur/mois
Taux de complétion (plan généré -> liste exportée)
Rétention semaine après semaine
Score de satisfaction sur les repas (feedback)


Risques et mitigations
RisqueMitigationGénération IA incohérenteStructured output via AI SDK + zod schema, validation Convex, possibilité de régénérerCoût API LLMAI SDK permet de switch vers un modèle moins cher, caching Convex, quotas via ClerkContraintes médicales mal interprétéesDisclaimer clair "ne remplace pas un avis médical", upload du doc diététicien pour contexte précisLimites Convex (actions async)Les générations IA passent par des actions Convex, bien gérer les timeoutsAdoption faibleMVP très simple, friction minimale, valeur immédiate dès le premier plan

Timeline estimée
PhaseDuréeContenuV0.11-2 semainesFlow complet sans auth, 1 personne, génération basiqueV0.21 semaineMulti-personnes, gestion foyerV0.31 semaineFeedback, apprentissage, historiqueV1.01 semaineAuth, polish UI, déploiement public

Questions ouvertes

Freemium ou payant dès le départ ?
Limiter le nombre de générations gratuites par mois ?
Partenariats avec diététiciens pour valider l'approche ?
Nom de l'app ?