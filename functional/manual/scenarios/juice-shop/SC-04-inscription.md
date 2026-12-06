# SC-04 — Inscription d'un nouveau client

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★★☆☆☆ (2/5) |
| Priorité | P1 |
| Type | Nominal + Erreur |
| Écrans traversés | User Registration → Login → Catalogue |
| Durée manuelle estimée | 5 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc04-inscription.spec.ts` |

## Objectif
Vérifier les règles de validation du formulaire d'inscription, la création du compte, la première connexion et l'unicité de l'email.

## Préconditions
- L'utilisateur n'est pas connecté.
- L'email de test n'existe pas encore (utiliser un email unique à chaque passage).

## Données de test

| Donnée | Valeur |
|---|---|
| Email invalide | pas-un-email |
| Mot de passe trop court | abc |
| Confirmation différente | abd |
| Email valide | inscription.<horodatage>@example.com |
| Mot de passe valide | Qa#Demo2026 |
| Question de sécurité | Mother's maiden name? |
| Réponse | Lyon |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir `#/register`, saisir l'email invalide, le mot de passe `abc`, la confirmation `abd`, puis cliquer dans *Answer*. | Messages *Email address is not valid.*, *Password must be 5-40 characters long.*, *Passwords do not match* ; bouton **Register** désactivé. |
| 2 | Corriger : email valide, mot de passe et confirmation identiques, choisir la question de sécurité, saisir la réponse. | Les messages d'erreur disparaissent ; **Register** devient actif. |
| 3 | Cliquer **Register**. | Message *Registration completed successfully. You can now log in.* ; redirection vers **Login**. |
| 4 | Se connecter avec le nouvel email et le mot de passe. | Connexion réussie, redirection vers le catalogue. |
| 5 | Se déconnecter, revenir sur `#/register` et réinscrire le même email. | Message *Email must be unique* ; aucun second compte créé. |

## Critères de réussite
- Les saisies invalides sont bloquées avec un message explicite.
- Le compte créé est immédiatement utilisable.
- Un email ne peut être inscrit qu'une fois.

## Notes d'automatisation
- Générer un email unique par exécution (horodatage) pour rendre le test rejouable.
- La liste des questions de sécurité est un `mat-select` : la sélectionner par son rôle *combobox* puis *option*.
