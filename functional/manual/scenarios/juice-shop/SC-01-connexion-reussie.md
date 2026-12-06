# SC-01 — Connexion réussie puis déconnexion

| Champ | Valeur |
|---|---|
| Application | OWASP Juice Shop v17.3.0 (`targets/juice-shop/`, http://localhost:3000) |
| Complexité | ★☆☆☆☆ (1/5) |
| Priorité | P1 |
| Type | Nominal |
| Écrans traversés | Login → Catalogue (All Products) → menu Account |
| Durée manuelle estimée | 2 min |
| Automatisation | Oui — `functional/automated/juice-shop/tests/scenarios/sc01-connexion-reussie.spec.ts` |

## Objectif
Vérifier qu'un client enregistré peut se connecter, que la session est bien ouverte (identité visible, panier accessible) puis qu'il peut se déconnecter proprement.

## Préconditions
- Un compte client fictif existe (créé à la main via l'écran *User Registration* ou par l'API `POST /api/Users`).
- L'utilisateur n'est pas connecté.
- Bannière de bienvenue et bandeau cookies fermés.

## Données de test

| Donnée | Valeur |
|---|---|
| Email | client.sc01@example.com (à adapter au compte créé) |
| Mot de passe | Qa#Demo2026 |

## Étapes

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Ouvrir http://localhost:3000/#/login. | L'écran **Login** s'affiche avec les champs *Email*, *Password* et le bouton **Log in**. |
| 2 | Saisir l'email et le mot de passe, cliquer **Log in**. | Redirection vers le catalogue (`#/search`). L'icône **Your Basket** apparaît dans la barre d'outils. |
| 3 | Cliquer sur **Account**. | Le menu affiche l'email du client, *Orders & Payment*, *Privacy & Security* et **Logout**. |
| 4 | Cliquer **Logout**. | Retour à la page d'accueil (`#/`) ; l'icône **Your Basket** disparaît. |
| 5 | Cliquer de nouveau sur **Account**. | Le menu propose **Login** : la session est bien fermée. |

## Critères de réussite
- La connexion ouvre une session identifiée (email visible).
- La déconnexion ferme la session (panier masqué, option Login proposée).

## Notes d'automatisation
- Compte créé par API dans une *fixture* : chaque exécution a son propre client.
- Sélecteurs stables : `#email`, `#password`, `#loginButton`, `#navbarAccount`, `#navbarLogoutButton`.
