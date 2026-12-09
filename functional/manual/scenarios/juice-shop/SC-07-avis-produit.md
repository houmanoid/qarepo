# SC-07 — Publication d'un avis sur un produit

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★★☆☆ (3/5) |
| Priorité | P2 |
| Type | Nominal |
| Écrans traversés | Search Results → fiche produit (fenêtre) → Reviews |
| Durée manuelle estimée | 4 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc07-avis-produit.spec.ts` |

## Objectif
Vérifier qu'un client connecté peut publier un avis sur un produit et que cet avis est affiché sous la fiche avec son auteur.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- Client connecté.

## Données de test

| Donnée | Valeur |
|---|---|
| Produit | Banana Juice (1000ml) |
| Avis | Avis de test SC-07 <horodatage> |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Rechercher `banana` et cliquer sur l'image de *Banana Juice (1000ml)*. | La fiche produit s'ouvre dans une fenêtre (titre, description, prix, zone *Reviews*). |
| 2 | Observer le bouton **Submit** sans saisie. | **Submit** est désactivé. |
| 3 | Saisir l'avis dans *What did you like or dislike?* puis cliquer **Submit**. | Message *You review has been saved.* (faute d'orthographe d'origine de l'application). |
| 4 | Déplier la section *Reviews*. | L'avis apparaît avec l'email de l'auteur. |

## Critères de réussite
- L'avis est enregistré, visible et attribué au bon client.

## Notes d'automatisation
- Horodater le texte de l'avis pour le retrouver sans ambiguïté.
- Le message d'origine contient la coquille « You review » : l'assertion le reprend tel quel, la coquille peut être signalée au client.
