# SC-06 — Envoi d’un avis client (Customer Feedback) avec CAPTCHA

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★☆☆☆ (2/5) |
| Priorité | P2 |
| Type | Nominal |
| Écrans traversés | Menu latéral → Customer Feedback |
| Durée manuelle estimée | 3 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc06-feedback-client.spec.ts` |

## Objectif
Vérifier qu'un client peut envoyer un avis général sur la boutique, avec note et CAPTCHA, et que le formulaire bloque un envoi incomplet.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- Client connecté.

## Données de test

| Donnée | Valeur |
|---|---|
| Commentaire | Site clair, commande simple. Scénario SC-06. |
| Note | 4 étoiles |
| CAPTCHA | résultat du calcul affiché (ex. `3+2*6` → 15) |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir `#/contact` (menu latéral → *Customer Feedback*). | Le champ *Author* est prérempli avec l'email du client, partiellement masqué (`***…@example.com`) ; **Submit** est désactivé. |
| 2 | Saisir le commentaire. | **Submit** reste désactivé tant que note et CAPTCHA manquent. |
| 3 | Placer le curseur *Rating* sur 4. | *4★* s'affiche. |
| 4 | Calculer l'opération du CAPTCHA et saisir le résultat. | **Submit** devient actif. |
| 5 | Cliquer **Submit**. | Message *Thank you for your feedback.*. |

## Critères de réussite
- L'avis est accepté uniquement quand commentaire, note et CAPTCHA sont valides.

## Notes d'automatisation
- Le CAPTCHA de Juice Shop est un calcul affiché en clair : l'automate le lit et le calcule. Sur un site client, demander un CAPTCHA désactivé ou une clé de test en recette.
- Le curseur de note est un `slider` : le piloter avec `fill('4')`.
