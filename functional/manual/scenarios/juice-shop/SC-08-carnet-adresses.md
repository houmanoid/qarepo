# SC-08 — Ajout d'une adresse dans le carnet d'adresses

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★★☆☆ (3/5) |
| Priorité | P2 |
| Type | Nominal + Erreur |
| Écrans traversés | menu Account → Orders & Payment → My saved addresses → Add New Address |
| Durée manuelle estimée | 4 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc08-carnet-adresses.spec.ts` |

## Objectif
Vérifier qu'un client peut enregistrer une adresse de livraison complète, réutilisable lors de ses commandes, et qu'une adresse incomplète est refusée.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- Client connecté, sans adresse enregistrée.

## Données de test

| Donnée | Valeur |
|---|---|
| Country | France |
| Name | Client Test SC08 |
| Mobile Number | 0612345678 |
| ZIP Code | 69001 |
| Address | 10 rue Fictive |
| City | Lyon |
| State | (vide, facultatif) |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Menu **Account** → **Orders & Payment** → **My saved addresses**. | Écran *My saved addresses*, liste vide. |
| 2 | Cliquer **Add New Address**, saisir seulement *Country* et *Name*. | **Submit** reste désactivé. |
| 3 | Compléter mobile, code postal, adresse et ville, cliquer **Submit**. | Message *The address at Lyon has been successfully added to your addresses.* ; retour sur *My saved addresses*. |
| 4 | Contrôler la ligne créée. | Nom, *10 rue Fictive, Lyon*, *69001* et *France* sont affichés. |

## Critères de réussite
- L'adresse est enregistrée avec toutes ses données.
- Une adresse incomplète ne peut pas être envoyée.

## Notes d'automatisation
- Les champs n'ont pas d'identifiant stable : les cibler par leur texte d'aide (*Please provide a city.*…).
