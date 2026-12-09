# Plan de test : OWASP Juice Shop — 10 scénarios fonctionnels

Campagne de démonstration du toolkit : 10 scénarios rédigés en français, du plus simple (connexion) au plus complexe (parcours complet d'un nouveau client sur 8 écrans). Chaque scénario est exécutable à la main **et** déjà automatisé avec Playwright.

Plan rédigé selon le modèle `functional/manual/templates/plan-de-test.md` ; chaque fiche suit `functional/manual/templates/scenario-de-test.md`.

## Index des scénarios

| ID | Scénario | Complexité | Priorité | Étapes | Durée manuelle |
|---|---|---|---|---|---|
| [SC-01](SC-01-connexion-reussie.md) | Connexion réussie puis déconnexion | ★☆☆☆☆ | P1 | 5 | 2 min |
| [SC-02](SC-02-connexion-refusee.md) | Connexion refusée et contrôles du formulaire | ★☆☆☆☆ | P1 | 4 | 3 min |
| [SC-03](SC-03-recherche-produits.md) | Recherche de produits (trouvé / aucun résultat) | ★☆☆☆☆ | P1 | 3 | 2 min |
| [SC-04](SC-04-inscription.md) | Inscription d'un nouveau client | ★★☆☆☆ | P1 | 5 | 5 min |
| [SC-05](SC-05-gestion-panier.md) | Gestion du panier (ajout, quantités, suppression, total) | ★★☆☆☆ | P1 | 6 | 5 min |
| [SC-06](SC-06-feedback-client.md) | Envoi d’un avis client (Customer Feedback) avec CAPTCHA | ★★☆☆☆ | P2 | 5 | 3 min |
| [SC-07](SC-07-avis-produit.md) | Publication d'un avis sur un produit | ★★★☆☆ | P2 | 4 | 4 min |
| [SC-08](SC-08-carnet-adresses.md) | Ajout d'une adresse dans le carnet d'adresses | ★★★☆☆ | P2 | 4 | 4 min |
| [SC-09](SC-09-commande-complete.md) | Commande complète d'un client existant (paiement par carte) | ★★★★☆ | P1 | 6 | 8 min |
| [SC-10](SC-10-parcours-nouveau-client.md) | Parcours de bout en bout d'un nouveau client | ★★★★★ | P1 | 9 | 15 min |

Durée totale d'une campagne manuelle : environ 51 minutes. Durée automatisée : environ 25 secondes.

## 1. Périmètre

**Inclus** : authentification (connexion, déconnexion, inscription), catalogue et recherche, panier, avis produit, avis client, carnet d'adresses, tunnel de commande (adresse, livraison, paiement par carte, confirmation), historique et suivi de commande.

**Exclus** : tests de sécurité (failles volontaires de Juice Shop, voir `security/`), performance, portefeuille (*Digital Wallet*), coupons, abonnement *Deluxe*, connexion Google, multilingue, mobile.

## 2. Stratégie

- Progression du simple au complexe : SC-01 à SC-03 vérifient les fondations, SC-04 à SC-08 les fonctions unitaires, SC-09 et SC-10 les parcours métier de bout en bout.
- Chaque scénario couvre le cas nominal et, quand c'est pertinent, les erreurs de saisie (SC-02, SC-04, SC-06, SC-08).
- Exécution manuelle pour la première campagne et l'exploratoire ; exécution automatisée (Playwright) pour la non-régression.
- Étiquettes d'automatisation : `@smoke` (SC-01, SC-03), `@P1`, `@P2`, `@e2e` (SC-09, SC-10).

## 3. Environnements et données

- Application : Juice Shop v17.3.0 lancée en local (`targets/juice-shop/`, `docker compose up -d`), navigateur Chromium récent.
- Remise à zéro : `docker compose down && docker compose up -d` (Juice Shop ne conserve rien entre deux démarrages).
- Données : **uniquement fictives** (emails `@example.com`, carte de test 4111 1111 1111 1111, adresses imaginaires). Chaque exécution crée ses propres comptes avec un email horodaté, ce qui rend les scénarios rejouables sans nettoyage.

## 4. Critères d'entrée / sortie

**Entrée** : application démarrée et « healthy », tests de fumée verts (`npm run test:smoke`).

**Sortie** : 100 % des scénarios P1 passés, aucune anomalie bloquante ou majeure ouverte, anomalies mineures documentées.

**Suspension** : échec d'un test de fumée ou indisponibilité de l'application.

## 5. Risques

| Risque | Effet | Parade |
|---|---|---|
| Libellés de l'interface modifiés par une nouvelle version | Tests automatisés en échec | Version figée (v17.3.0), sélecteurs par rôle, réparation assistée (voir `docs/methode-automatisation.md`) |
| Données partagées entre tests | Tests instables | Un client neuf par test, créé par API |
| CAPTCHA sur un site client | Automatisation bloquée | Demander un CAPTCHA désactivable en recette |

## 6. Planning et livrables

- Fiches de scénarios : ce dossier.
- Tests automatisés : `functional/automated/juice-shop/tests/scenarios/` (un fichier par scénario, même numéro).
- Rapport d'exécution : `npm run report` (HTML avec captures et traces des échecs).

## Anomalies relevées

| ID | Scénario | Gravité | Description |
|---|---|---|---|
| ANO-01 | SC-10 (étape 4) | Mineure (affichage) | Le total du panier s'affiche `6.970000000000001¤` au lieu de `6.97¤` pour 2 × 1,99 + 2,99 : arrondi en virgule flottante non appliqué à l'affichage. |
| ANO-02 | SC-07 (étape 3) | Cosmétique | Message de confirmation « You review has been saved. » au lieu de « Your review… ». |
| ANO-03 | SC-05 | Mineure (accessibilité) | Les boutons −, + et corbeille du panier n'ont pas de nom accessible (lecteurs d'écran). |
