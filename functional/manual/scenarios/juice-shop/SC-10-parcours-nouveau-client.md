# SC-10 — Parcours de bout en bout d'un nouveau client

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★★★★ (5/5) |
| Priorité | P1 |
| Type | Bout en bout |
| Écrans traversés | User Registration → Login → Search Results → Your Basket → tunnel de commande → Order History → Track Order → Logout/Login |
| Durée manuelle estimée | 15 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc10-parcours-nouveau-client.spec.ts` |

## Objectif
Rejouer la vie complète d'un nouveau client : inscription, premier achat de plusieurs produits, consultation et suivi de la commande, puis reconnexion. C'est le scénario « chemin critique » à exécuter avant chaque mise en production.

## Préconditions
- L'utilisateur n'est pas connecté.
- Email de test unique (jamais inscrit).

## Données de test

| Donnée | Valeur |
|---|---|
| Email | e2e.<horodatage>@example.com |
| Mot de passe | Qa#Demo2026 |
| Produits | 2 × Apple Juice (1000ml) à 1,99 + 1 × Lemon Juice (500ml) à 2,99 |
| Livraison | Standard Delivery — 0,00 |
| Adresse et carte | identiques à SC-09 (fictives) |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | S'inscrire (voir SC-04, étapes 2-3). | *Registration completed successfully.* |
| 2 | Se connecter. | Catalogue affiché, compteur du panier à 0. |
| 3 | Ajouter 2 fois *Apple Juice (1000ml)* puis 1 *Lemon Juice (500ml)*. | Second ajout : *Added another Apple Juice (1000ml) to basket.* ; compteur à 3. |
| 4 | Ouvrir **Your Basket**. | 2 lignes (Apple Juice × 2, Lemon Juice × 1) ; total **6.97¤**. |
| 5 | **Checkout** : créer l'adresse, choisir *Standard Delivery*, enregistrer et choisir la carte. | Chaque écran du tunnel s'enchaîne sans erreur. |
| 6 | **Place your order and pay**. | *Thank you for your purchase!* ; noter le numéro de commande dans l'URL (`#/order-completion/<n°>`). |
| 7 | Menu **Account** → **Orders & Payment** → **Order History**. | La commande (même numéro) est listée avec *Lemon Juice (500ml)*. |
| 8 | Cliquer l'icône camion **Track Your Order**. | Écran de suivi affichant le même numéro de commande. |
| 9 | Se déconnecter puis se reconnecter. | Panier à 0 ; la commande est toujours dans l'historique. |

## Critères de réussite
- Le parcours complet se déroule sans blocage.
- Montants, numéro de commande et historique sont cohérents d'un écran à l'autre.
- Les données survivent à une reconnexion.

## Notes d'automatisation
- **ANO-01 constatée le 06/12/2026** : à l'étape 4, le total s'affiche *6.970000000000001¤* (erreur d'arrondi en virgule flottante). Le test automatisé vérifie le montant calculé (6,97 à 0,01 près) et trace l'anomalie en annotation ; le testeur manuel la déclare en anomalie mineure (affichage).
- Parcours long : marquer le test `test.slow()` et le découper en `test.step` pour que le rapport montre l'étape en échec.
