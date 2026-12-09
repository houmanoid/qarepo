# SC-03 — Recherche de produits (trouvé / aucun résultat)

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★☆☆☆☆ (1/5) |
| Priorité | P1 |
| Type | Nominal + Erreur |
| Écrans traversés | Catalogue → Search Results |
| Durée manuelle estimée | 2 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc03-recherche-produits.spec.ts` |

## Objectif
Vérifier que la recherche filtre le catalogue sur le terme saisi et gère proprement l'absence de résultat.

## Préconditions
- Application démarrée, utilisateur connecté ou non (la recherche est publique).

## Données de test

| Donnée | Valeur |
|---|---|
| Terme existant | apple |
| Terme inexistant | produitinexistant |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir la page d'accueil, cliquer sur la loupe, saisir `apple`, valider par Entrée. | L'URL devient `#/search?q=apple` ; le titre indique *Search Results - apple*. |
| 2 | Observer la liste. | Exactement 2 produits : *Apple Juice (1000ml)* et *Apple Pomace*. |
| 3 | Remplacer le terme par `produitinexistant`, valider. | Message *No results found* et *Try adjusting your search…* ; aucun produit ; pagination *0 of 0*. |

## Critères de réussite
- Les résultats correspondent au terme.
- L'absence de résultat est signalée, sans erreur technique.

## Notes d'automatisation
- La loupe ouvre/ferme le champ : n'y cliquer que si le champ est fermé.
- Ne compter les produits que par tuile (`mat-grid-tile`) : la carte « No results found » est aussi une `mat-card`.
