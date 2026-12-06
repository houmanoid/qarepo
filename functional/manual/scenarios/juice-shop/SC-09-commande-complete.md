# SC-09 — Commande complète d'un client existant (paiement par carte)

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★★★☆ (4/5) |
| Priorité | P1 |
| Type | Bout en bout |
| Écrans traversés | Search Results → Your Basket → Select an address → Delivery → My Payment Options → Order Summary → Order Completion |
| Durée manuelle estimée | 8 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc09-commande-complete.spec.ts` |

## Objectif
Vérifier le tunnel d'achat complet : du panier au paiement, avec choix d'adresse, de mode de livraison et de carte, jusqu'à la confirmation de commande.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- Client connecté, panier vide, aucune adresse ni carte enregistrée.

## Données de test

| Donnée | Valeur |
|---|---|
| Produit | Apple Juice (1000ml) — 1,99 |
| Adresse | France, Client Test, 0611223344, 33000, 5 avenue Imaginaire, Bordeaux |
| Livraison | One Day Delivery — 0,99 |
| Carte (fictive) | Client Test, 4111 1111 1111 1111, 12/2090 |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ajouter *Apple Juice (1000ml)* au panier, ouvrir **Your Basket**, cliquer **Checkout**. | Écran *Select an address*. |
| 2 | **Add New Address**, saisir l'adresse, **Submit**, sélectionner l'adresse, **Continue**. | Écran *Delivery Address* + *Choose a delivery speed* ; l'adresse choisie est rappelée. |
| 3 | Choisir *One Day Delivery* (0.99¤, 1 jour), **Continue**. | Écran *My Payment Options*. |
| 4 | Déplier *Add new card*, saisir la carte, **Submit**. | Message *Your card ending with 1111 has been saved for your convenience.* ; carte listée masquée (`************1111`). |
| 5 | Sélectionner la carte, **Continue**. | Écran récapitulatif : produit, adresse, livraison, total *2.98¤* (1,99 + 0,99). |
| 6 | Cliquer **Place your order and pay**. | Écran *Thank you for your purchase!* avec le détail de la commande ; compteur du panier à 0. |

## Critères de réussite
- La commande est confirmée avec le bon contenu et le bon total.
- Le panier est vidé après paiement.
- La carte n'est jamais affichée en clair.

## Notes d'automatisation
- Factoriser les étapes du tunnel (adresse, livraison, carte) en fonctions réutilisables : `tests/support/checkout.ts`.
- N'utiliser que des numéros de carte de test, jamais de données réelles.
