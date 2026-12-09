# SC-05 — Gestion du panier (ajout, quantités, suppression, total)

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★☆☆☆ (2/5) |
| Priorité | P1 |
| Type | Nominal |
| Écrans traversés | Catalogue → Search Results → Your Basket |
| Durée manuelle estimée | 5 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc05-gestion-panier.spec.ts` |

## Objectif
Vérifier que le panier reflète fidèlement les ajouts, les changements de quantité et les suppressions, et que le total est recalculé à chaque action.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- Client connecté, panier vide.

## Données de test

| Donnée | Valeur |
|---|---|
| Produit 1 | Apple Juice (1000ml) — 1,99 |
| Produit 2 | Banana Juice (1000ml) — 1,99 |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Rechercher `apple juice`, cliquer **Add to Basket** sur *Apple Juice (1000ml)*. | Message *Placed Apple Juice (1000ml) into basket.* ; compteur du panier à 1. |
| 2 | Rechercher `banana`, ajouter *Banana Juice (1000ml)*. | Compteur du panier à 2. |
| 3 | Cliquer sur **Your Basket**. | 2 lignes ; *Total Price: 3.98¤*. |
| 4 | Cliquer **+** sur la ligne Apple Juice. | Quantité 2 ; *Total Price: 5.97¤*. |
| 5 | Cliquer **−** sur la même ligne. | Quantité 1 ; *Total Price: 3.98¤*. |
| 6 | Cliquer sur la corbeille de la ligne Banana Juice. | 1 ligne restante ; *Total Price: 1.99¤* ; compteur du panier à 1. |

## Critères de réussite
- Chaque action met à jour lignes, quantités, total et compteur.
- Aucun écart entre le total affiché et la somme des lignes.

## Notes d'automatisation
- Les boutons −, + et corbeille n'ont pas de libellé accessible : on les cible par position dans la ligne (à signaler au client comme défaut d'accessibilité).
- Voir l'anomalie ANO-01 (arrondi du total) dans SC-10.
