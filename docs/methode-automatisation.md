# Méthode d'automatisation des scénarios de test

Ce document décrit la démarche suivie pour transformer un scénario manuel rédigé en français en un test Playwright fiable, maintenable et exécuté chaque nuit. Elle a été appliquée aux 10 scénarios Juice Shop (`functional/manual/scenarios/juice-shop/`) : les tests obtenus sont dans `functional/automated/juice-shop/tests/scenarios/` et passent tous.

Elle s'inscrit dans la stratégie d'automatisation proposée pour l'offre : **l'IA écrit et répare les tests, une personne valide, l'exécution reste du Playwright classique sans IA**. Le client garde des tests standards qui lui appartiennent, sans dépendance à un outil propriétaire.

## 1. Principe : du scénario au test en 7 étapes

```
 Scénario FR ──► 1. Qualifier ──► 2. Préparer les données ──► 3. Explorer l'écran
                                                                    │
 Exécution nocturne ◄── 7. Industrialiser ◄── 6. Fiabiliser ◄── 5. Relire ◄── 4. Générer le test
        │
        └──► échec ──► triage (anomalie / test à réparer / incident) ──► réparation proposée en PR
```

| Étape | Qui | Livrable |
|---|---|---|
| 1. Qualifier | Ingénieur QA | Liste priorisée des scénarios à automatiser |
| 2. Préparer les données | QA (+ IA) | Fixtures : comptes, produits, données uniques |
| 3. Explorer l'écran | IA ou QA | Sélecteurs et libellés réels, relevés sur l'application |
| 4. Générer le test | IA (Claude Code, agents Playwright) | Fichier `.spec.ts` structuré en `test.step` |
| 5. Relire | Ingénieur QA | Revue de PR : assertions fidèles au scénario |
| 6. Fiabiliser | QA (+ IA) | Test vert 2 fois de suite, sans attente fixe |
| 7. Industrialiser | QA | Étiquettes, exécution planifiée, rapport |

## 2. Étape 1 — Qualifier les scénarios

On n'automatise pas tout. Un scénario est candidat s'il coche au moins trois de ces critères :

- il sera rejoué souvent (non-régression, chaque livraison) ;
- il est stable fonctionnellement (l'écran ne va pas être refondu le mois prochain) ;
- son résultat est vérifiable sans jugement humain (un texte, un montant, une URL) ;
- il est long ou fastidieux à la main (tunnel de commande, saisies multiples) ;
- il couvre un risque métier élevé (paiement, inscription, connexion).

Ordre conseillé : **tests de fumée → P1 → parcours bout en bout → P2**. Commencer petit (SC-01 à SC-03) pose les fondations (configuration, fixtures, connexion) réutilisées par les scénarios complexes.

À garder manuel : l'exploratoire, l'ergonomie, les contrôles visuels subjectifs, les fonctions qui changent encore chaque semaine.

## 3. Étape 2 — Préparer les données de test

C'est la première cause d'instabilité. Règles appliquées :

1. **Chaque test crée ses propres données.** Un client neuf par test, avec un email horodaté (`client.<horodatage>@example.com`). Les tests peuvent tourner en parallèle et être relancés sans nettoyage.
2. **Créer les préconditions par l'API, pas par l'écran.** Le compte client est créé par `POST /api/Users` dans une *fixture* (`tests/support/fixtures.ts`) : c'est 10 fois plus rapide, et un défaut de l'écran d'inscription ne fait pas échouer les 8 autres scénarios. L'écran d'inscription n'est testé que là où c'est l'objet du test (SC-04, SC-10).
3. **Données fictives uniquement** : domaine `example.com`, carte de test `4111 1111 1111 1111`, adresses imaginaires. Aucun identifiant réel, aucun secret dans le code ; les secrets d'un client passent par des variables d'environnement.
4. **Environnement remis à zéro** avant une campagne (pour Juice Shop : `docker compose down && up`).

## 4. Étape 3 — Explorer l'écran réel

Avant d'écrire une ligne, on relève sur l'application ce que voit vraiment l'utilisateur : libellés exacts, messages, rôles des éléments, enchaînement des écrans. Trois moyens :

- `npx playwright codegen http://localhost:3000` : on joue le scénario à la main, Playwright propose le code et les sélecteurs ;
- `npm run test:ui` : mode interactif avec chronologie et sélecteur d'éléments ;
- l'agent **planner** de Playwright (voir section 10), qui explore l'application et produit un plan de test en Markdown.

Ce relevé corrige souvent le scénario lui-même. Sur Juice Shop, il a révélé par exemple que la loupe de recherche ouvre **et ferme** le champ, que le message d'avis contient une coquille (« You review has been saved. ») et que le total du panier n'est pas arrondi (ANO-01).

### Choisir ses sélecteurs (par ordre de préférence)

| Rang | Sélecteur | Exemple | Pourquoi |
|---|---|---|---|
| 1 | Rôle + nom accessible | `getByRole('button', { name: 'Proceed to review' })` | Ce que voit l'utilisateur, robuste aux refontes CSS |
| 2 | Libellé, texte d'aide | `getByLabel('Card Number')`, `getByPlaceholder('Please provide a city.')` | Lié au formulaire |
| 3 | Identifiant de test ou `id` stable | `#loginButton`, `#checkoutButton` | Posé exprès par les développeurs |
| 4 | Texte | `getByText('Thank you for your purchase!')` | Pour les assertions |
| 5 | CSS / position | `mat-row … getByRole('button').nth(1)` | Dernier recours, à commenter |

Proscrits : XPath absolus, classes générées (`.ng-c2529363319`), identifiants auto-incrémentés (`#mat-input-5`). Quand on est réduit au rang 5 (boutons −/+ du panier sans nom), on le signale au client comme défaut d'accessibilité (ANO-03) : un bouton testable est aussi un bouton accessible.

## 5. Étape 4 — Générer le test

### Structure imposée

Un fichier par scénario, même numéro que la fiche, et le test reprend les étapes de la fiche :

```ts
import { test, expect, login, search, addToBasket, basketBadge } from '../support/fixtures';
import { addAndSelectAddress, chooseDelivery, addAndSelectCard } from '../support/checkout';

// SC-09 — Commande complète d'un client existant (paiement par carte)
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-09-commande-complete.md
test('SC-09 commande complète avec paiement par carte', { tag: ['@P1', '@e2e'] }, async ({ page, customer }) => {
  await login(page, customer);

  await test.step('Mettre un produit au panier et lancer la commande', async () => { /* … */ });
  await test.step('Adresse de livraison', async () => addAndSelectAddress(page));
  await test.step('Mode de livraison : One Day Delivery (0,99)', async () => { /* … */ });
  await test.step('Paiement par carte', async () => addAndSelectCard(page));
  await test.step('Récapitulatif : produits, livraison et total', async () => { /* … */ });
  await test.step('Valider et payer', async () => {
    await page.getByRole('button', { name: 'Complete your purchase' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
  });
});
```

Règles :

- **`test.step` = une étape métier de la fiche.** Le rapport affiche alors « échec à l'étape *Paiement par carte* », compréhensible par un non-développeur.
- **Une assertion par résultat attendu** de la fiche. Un test sans `expect` ne teste rien.
- **Actions métier factorisées** dans `tests/support/` : `login`, `search`, `addToBasket`, `addAndSelectAddress`, `chooseDelivery`, `addAndSelectCard`. Le tunnel de commande est écrit une fois et sert à SC-09 et SC-10. Quand un écran change, on répare une fonction, pas dix tests.
- Pas de *Page Object* lourd au départ : des fonctions métier suffisent jusqu'à 30-50 tests. On passe aux Page Objects quand plusieurs fonctions partagent les mêmes sélecteurs d'écran.

### Générer avec l'IA

Avec Claude Code ouvert à la racine du dépôt, la consigne type est :

> Automatise le scénario `functional/manual/scenarios/juice-shop/SC-09-commande-complete.md` en Playwright dans `functional/automated/juice-shop/tests/scenarios/`. Réutilise `tests/support/`, un `test.step` par étape de la fiche, une assertion par résultat attendu, sélecteurs par rôle. Vérifie les libellés sur l'application en cours d'exécution, puis lance le test deux fois.

L'IA dispose ainsi du scénario (le *quoi*), des conventions du dépôt (le *comment*) et de l'application réelle (la *vérité terrain*). Les 10 tests Juice Shop ont été produits de cette manière. Au premier passage, 4 sur 10 ont échoué pour des raisons propres au test (champ de recherche refermé par un second clic, curseur de note non actionné) ; les passages suivants ont corrigé le comptage des résultats de recherche et mis au jour une vraie anomalie de l'application (ANO-01). Tout a été corrigé à l'étape 6.

## 6. Étape 5 — Relire (porte humaine obligatoire)

Tout test généré arrive en **pull request** et est relu par un ingénieur QA avant fusion. Grille de relecture :

- [ ] chaque étape et chaque résultat attendu de la fiche ont leur équivalent dans le test ;
- [ ] les assertions vérifient le **métier** (montant, statut, message), pas seulement « la page s'affiche » ;
- [ ] aucune assertion n'a été affaiblie pour faire passer le test ;
- [ ] données fictives, aucun secret ;
- [ ] sélecteurs conformes au tableau de la section 4, exceptions commentées ;
- [ ] pas de `waitForTimeout` (attente fixe).

C'est cette relecture qui fait la valeur de l'offre : l'IA accélère l'écriture, l'expert garantit que le test vérifie la bonne chose.

## 7. Étape 6 — Fiabiliser

Un test instable (*flaky*) coûte plus cher qu'aucun test : il apprend à l'équipe à ignorer le rouge.

- **Jamais d'attente fixe.** Les assertions Playwright (`await expect(...).toBeVisible()`) attendent d'elles-mêmes jusqu'au délai configuré.
- **Vérifier l'état avant d'agir** quand l'interface bascule (la loupe de recherche n'est cliquée que si le champ est fermé).
- **Isolation** : aucun test ne dépend d'un autre ni de l'ordre d'exécution.
- **Critère de sortie** : le test passe **2 fois de suite**, en parallèle avec les autres (`npx playwright test --repeat-each=2`).
- **Parcours longs** : `test.slow()` (SC-10) plutôt qu'un délai global augmenté.

### Anomalie détectée pendant l'automatisation

Quand le test révèle un vrai défaut, on ne le « rend pas vert » en silence. Deux options :

1. le test échoue et une anomalie est ouverte (cas par défaut pour un défaut bloquant ou majeur) ;
2. pour un défaut mineur connu, le test vérifie la règle métier et **trace** l'anomalie dans le rapport :

```ts
// ANO-01 : total affiché « 6.970000000000001¤ » au lieu de « 6.97¤ »
test.info().annotations.push({ type: 'anomalie', description: 'ANO-01 : total panier affiché sans arrondi' });
expect(total).toBeCloseTo(6.97, 2);
```

L'anomalie est aussi reportée dans le plan de test (`functional/manual/scenarios/juice-shop/README.md`). Dès sa correction, on remet l'assertion stricte sur le texte affiché.

## 8. Étape 7 — Industrialiser

- **Étiquettes** : `@smoke` (avant toute campagne, < 1 min), `@P1` (chaque nuit), `@P2` (hebdomadaire), `@e2e` (avant mise en production). Exécution : `npx playwright test --grep @P1`.
- **Exécution nocturne déterministe** : Playwright seul, sans IA, sur un environnement remis à zéro (cron ou CI, voir `docs/playwright-deploiement.md`). Même entrée, même résultat : c'est ce qui rend un verdict opposable.
- **Preuves en cas d'échec** : capture d'écran, trace complète et rapport HTML (configurés dans `playwright.config.ts`).
- **Relance unique** en CI (`retries: 1`) : un test qui passe à la relance est marqué *flaky* et traité, pas ignoré.

## 9. Maintenance : trier, réparer, gouverner

Le matin, chaque échec est trié dans l'une de trois catégories :

| Catégorie | Exemple | Action |
|---|---|---|
| Anomalie applicative | Total faux, bouton qui ne répond plus | Ticket d'anomalie avec trace et capture |
| Test à réparer | Libellé renommé, écran réorganisé | Réparation par l'IA, proposée en PR, validée par un QA |
| Incident d'environnement | Application arrêtée, réseau | Relance, alerte à l'équipe d'exploitation |

La réparation suit la même porte que la création : l'IA (agent **healer** de Playwright ou Claude Code) rejoue le test, identifie l'élément qui a changé, propose le correctif **en pull request** ; un QA vérifie qu'il ne masque pas une vraie anomalie avant de fusionner. L'IA ne modifie jamais directement la branche principale.

Indicateurs suivis par campagne : taux de réussite, nombre de tests *flaky*, délai de triage (objectif : moins de 24 h), part des tests générés utilisables au premier jet.

## 10. Outillage IA disponible dans le dépôt

| Outil | Usage |
|---|---|
| Claude Code à la racine du dépôt | Générer, lancer, corriger les tests à partir des fiches (consigne en section 5) |
| Agent `testeur-fonctionnel` (`.claude/agents/`) | Écrire de nouveaux cas de test à partir d'une user story |
| Skill `plan-de-test` (`.claude/skills/`) | Produire le plan de test d'une campagne |
| `npx playwright init-agents --loop=claude` | Installe les agents Playwright **planner** (explore et planifie), **generator** (écrit le test) et **healer** (répare un test en échec) pour Claude Code |
| `npx playwright codegen` | Enregistrement manuel d'un parcours, utile pour un relevé rapide de sélecteurs |

## 11. Appliquer la méthode chez un client

1. **Cadrage** (1 à 2 jours) : périmètre écrit, environnement de recette dédié, comptes de test, données fictives, accès au code ou aux identifiants de test (`data-testid`) si possible, CAPTCHA désactivable en recette.
2. **Socle** (1 jour) : `./scripts/installer-playwright.sh --nouveau-projet <dossier>`, configuration, fixtures de connexion et de données.
3. **Lot pilote** : 10 scénarios du simple au complexe, comme pour Juice Shop. Mesurer le temps passé et le taux de tests utilisables au premier jet.
4. **Montée en charge** par lots de 10 à 20, toujours fiche → test → relecture → fiabilisation.
5. **Exécution nocturne et triage quotidien**, rapport hebdomadaire au client.

Les tests livrés sont du Playwright standard, dans le dépôt du client : il peut les reprendre en interne à tout moment.
