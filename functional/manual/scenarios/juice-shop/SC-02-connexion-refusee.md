# SC-02 — Connexion refusée et contrôles du formulaire

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★☆☆☆☆ (1/5) |
| Priorité | P1 |
| Type | Erreur |
| Écrans traversés | Login |
| Durée manuelle estimée | 3 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc02-connexion-refusee.spec.ts` |

## Objectif
Vérifier que la connexion est impossible avec des identifiants faux, sans indiquer lequel des deux champs est erroné (bonne pratique de sécurité), et que le formulaire bloque un envoi incomplet.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- L'utilisateur n'est pas connecté.

## Données de test

| Donnée | Valeur |
|---|---|
| Email existant | client.sc02@example.com |
| Mot de passe erroné | MauvaisMotDePasse1! |
| Email inconnu | inconnu.sc02@example.com |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir l'écran **Login** sans rien saisir. | Le bouton **Log in** est désactivé. |
| 2 | Saisir uniquement l'email existant. | Le bouton **Log in** reste désactivé. |
| 3 | Saisir le mot de passe erroné et cliquer **Log in**. | Message *Invalid email or password.* ; l'utilisateur reste sur `#/login`. |
| 4 | Remplacer l'email par l'email inconnu, saisir le bon mot de passe du compte existant, cliquer **Log in**. | Exactement le même message *Invalid email or password.* ; aucune session ouverte (pas d'icône panier). |

## Critères de réussite
- Aucune connexion n'est accordée.
- Le message ne permet pas de deviner si l'email existe (même texte dans les deux cas).

## Notes d'automatisation
- Bon candidat à l'automatisation : rapide, sans dépendance.
- Vérifier aussi l'absence de l'icône panier, pas seulement le message.
