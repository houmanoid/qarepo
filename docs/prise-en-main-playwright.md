# Prise en main de Playwright : parcours guidé en 4 exercices

**Objectif** : en une demi-journée environ, découvrir Playwright en le pratiquant soi-même sur Juice Shop, puis juger sur pièces ce qu'il vaut pour l'offre QA. Le parcours se termine par une grille de bilan à remplir.

| Étape | Contenu | Durée indicative |
|---|---|---|
| 0 | Vérifier le poste | 5 min |
| 1 | Lancer une suite existante, lire le rapport | 15 min |
| 2 | Le mode UI | 15 min |
| 3 | Enregistrer un parcours avec codegen | 15 min |
| Ex. 1 | Sélecteurs et assertions (SC-02, connexion refusée) | 30 min |
| Ex. 2 | Formulaire riche (SC-04, inscription) | 45 min |
| Ex. 3 | API + UI + réseau (SC-05, panier) | 60 min |
| Ex. 4 | Simulation serveur et comparaison visuelle (SC-03, recherche) | 45 min |
| 4 | Casser, déboguer, lire une trace | 20 min |
| 5 | Mesurer la stabilité, remplir le bilan | 30 min |

Les exercices sont dans `functional/automated/juice-shop/apprentissage/exercices/` : chaque fichier contient des `TODO` à compléter. Une solution testée de chaque exercice se trouve dans `apprentissage/solutions/`. Essayez sans la regarder, puis comparez.

Toutes les commandes se lancent depuis `functional/automated/juice-shop/`.

## 0. Vérifier le poste

Juice Shop doit tourner (Windows : Docker Desktop lancé ; Linux : `docker compose up -d` dans `targets/juice-shop/`), et <http://127.0.0.1:3000> doit afficher la boutique.

```powershell
# Windows (PowerShell)
cd $env:USERPROFILE\qarepo\functional\automated\juice-shop
git pull ; npm ci
```

```bash
# Linux
cd ~/qarepo/functional/automated/juice-shop
git pull && npm ci
```

L'adresse par défaut est `http://127.0.0.1:3000`. Si Juice Shop tourne ailleurs, définir `JUICE_SHOP_URL` (`$env:JUICE_SHOP_URL = "http://127.0.0.1:3001"` sous PowerShell, `export JUICE_SHOP_URL=...` sous Linux).

Recommandé : installer l'extension VS Code **Playwright Test for VSCode** (éditeur Microsoft). Elle permet de lancer un test d'un clic, de poser des points d'arrêt et de choisir des sélecteurs à la souris.

## 1. Lancer une suite existante et lire le rapport

```bash
npm test             # 14 tests : 4 de fumée + les 10 scénarios SC-01 à SC-10
npm run report       # ouvre le rapport HTML
```

À observer :

- la durée totale (environ 30 s pour 14 tests qui ouvrent un vrai navigateur) et le nombre de *workers* en parallèle ;
- dans le rapport, ouvrez **SC-10** : chaque `test.step` apparaît comme une étape lisible ; l'annotation « anomalie » affichée en tête du test signale ANO-01 tracée sans faire échouer le test ;
- filtrez par étiquette : `npx playwright test --grep @smoke`.

## 2. Le mode UI

```bash
npx playwright test --ui
```

C'est l'outil de travail au quotidien. À essayer :

1. lancer **SC-09** (commande complète) et suivre la chronologie en haut : chaque action a sa capture avant/après ;
2. cliquer une action dans la liste de gauche : l'onglet **Network** montre les requêtes, **Console** les logs du navigateur ;
3. activer le mode **watch** (icône œil) sur un test, modifier le fichier dans l'éditeur : le test se relance seul ;
4. utiliser **Pick locator** (icône cible) et survoler la page : Playwright propose le meilleur sélecteur pour chaque élément.

## 3. Enregistrer un parcours avec codegen

```bash
npx playwright codegen http://127.0.0.1:3000/#/login
```

Une fenêtre de navigateur et une fenêtre de code s'ouvrent. Fermez la bannière d'accueil, tentez une connexion avec un faux compte, puis regardez le code produit.

À retenir pour le bilan : le code généré est un **bon point de départ pour les sélecteurs**, pas un test fini. Il n'y a ni assertion métier, ni donnée unique, ni structure en étapes : c'est le travail des exercices.

## Exercice 1 : sélecteurs et assertions (SC-02, connexion refusée)

**Fichier** : `apprentissage/exercices/ex1-premiers-pas.spec.ts` · **Lancer** : `npm run ex -- ex1` (ou `npm run ex:ui`)

**Ce que vous apprenez** : les sélecteurs par rôle (`getByRole`, `getByLabel`), les assertions « web-first » (`toBeDisabled`, `toBeVisible`, `toHaveURL`) qui attendent d'elles-mêmes, sans `sleep`.

1. Retirez `.fixme` de `test.fixme(...)` pour activer le test.
2. Utilisez codegen ou *Pick locator* pour trouver les sélecteurs des deux champs et du bouton.
3. Complétez les 4 `TODO`, lancez, recommencez jusqu'au vert.

**Point d'attention** : le bouton « Log in » a pour nom accessible `Login`. Si `getByRole('button', { name: 'Login' })` trouve deux éléments, Playwright refuse d'agir (mode *strict*) : ajoutez `exact: true`. C'est une protection, pas un bug.

**Pour aller plus loin** : remplacez vos sélecteurs par des sélecteurs CSS (`#email`), puis comparez la lisibilité.

## Exercice 2 : formulaire riche (SC-04, inscription)

**Fichier** : `apprentissage/exercices/ex2-formulaire.spec.ts` · **Lancer** : `npm run ex -- ex2`

**Ce que vous apprenez** : les messages de validation, une liste déroulante Angular Material (ce n'est pas un `<select>` HTML), `test.step` pour un rapport lisible, des données uniques pour un test rejouable.

1. Retirez `.fixme`, complétez les 5 `TODO`.
2. Lancez le test **3 fois de suite** : grâce à l'email horodaté, il reste vert. Remplacez ensuite l'email par une valeur fixe et relancez 2 fois : le second passage échoue (« Email must be unique »). Vous venez de voir la première cause d'instabilité des tests : les données partagées.

**Point d'attention** : la liste des questions de sécurité s'ouvre par `getByRole('combobox', ...)`, puis on choisit `getByRole('option', { name: ... })`. `selectOption()` ne fonctionne que sur un vrai `<select>`.

## Exercice 3 : API + UI + réseau (SC-05, panier)

**Fichier** : `apprentissage/exercices/ex3-api-et-ui.spec.ts` · **Lancer** : `npm run ex -- ex3`

**Ce que vous apprenez** : c'est l'exercice qui montre le mieux ce qui distingue Playwright.

- La fixture `request` appelle l'API **sans navigateur** pour créer les préconditions (compte, connexion) en quelques millisecondes.
- La session obtenue par l'API est injectée dans le navigateur (cookie + `localStorage`) : le test démarre directement connecté.
- `page.waitForResponse` intercepte la requête déclenchée par un clic : on vérifie le statut HTTP et le JSON renvoyé, pas seulement l'écran.
- On termine par une vérification côté serveur (contenu du panier lu par l'API).

1. Retirez `.fixme`, complétez les 5 `TODO`.
2. Lancez en mode UI et ouvrez l'onglet **Network** pour voir le `POST /api/BasketItems`.

**Point d'attention** : préparez `page.waitForResponse(...)` **avant** le clic, puis attendez-la après ; sinon la réponse peut arriver avant que vous ne l'écoutiez.

**À noter pour le bilan** : comparez la durée de ce test avec SC-05 (connexion par l'écran).

## Exercice 4 : simulation serveur et comparaison visuelle (SC-03, recherche)

**Fichier** : `apprentissage/exercices/ex4-reseau-et-visuel.spec.ts` · **Lancer** : `npm run ex -- ex4`

**Ce que vous apprenez** :

- **4a** : `page.route` + `route.fulfill` remplacent la réponse du serveur par des données fabriquées. Vous testez un cas rare (prix énorme, nom très long) sans toucher à la base.
- **4b** : simuler une panne (erreur 500) et observer comment l'application se comporte. Notez votre constat : c'est typiquement un défaut qu'aucun test manuel ne trouve sans aide technique.
- **4c** : `toHaveScreenshot` compare la page à une capture de référence. Le **premier lancement échoue volontairement** et crée la référence ; les suivants comparent. Ajoutez ensuite `await page.addStyleTag({ content: 'mat-card { background: red !important }' })` avant la capture : le rapport affiche l'attendu, l'obtenu et l'image des différences.

**Point d'attention** : les captures de référence dépendent du système (polices, rendu). Celle créée sous Windows ne vaut pas pour Linux : le nom du fichier contient la plateforme (`ecran-login-win32.png`). En CI, on génère les références dans le même conteneur que celui qui exécute les tests. Elles sont ignorées par git dans ce dossier d'exercices.

## 4. Casser, déboguer, lire une trace

1. Dans votre exercice 1, changez le message attendu en `'Invalid email or password!'`, puis lancez : l'erreur indique la valeur attendue, la valeur reçue et la ligne en cause.
2. `npm run ex:report` : ouvrez le test en échec, regardez la capture puis cliquez sur la **trace**. Vous rejouez le test pas à pas : DOM, réseau et console à chaque instant. On peut aussi l'ouvrir sur <https://trace.playwright.dev> sans rien installer (le fichier reste sur votre poste).
3. `npm run ex -- ex1 --debug` : le test s'exécute pas à pas dans l'inspecteur. Ajoutez `await page.pause();` dans le code pour vous arrêter à un endroit précis.
4. Remettez le bon message.

## 5. Mesurer, puis remplir le bilan

Mesures à faire vous-même :

```bash
# Stabilité : chaque scénario exécuté 10 fois, 4 en parallèle
npx playwright test tests/scenarios --repeat-each=10 --workers=4

# Multi-navigateurs : installer Firefox et WebKit, puis ajouter les projets
# correspondants dans playwright.config.ts (devices['Desktop Firefox'], devices['Desktop Safari'])
npx playwright install firefox webkit
```

### Grille de bilan

Notez de 1 (mauvais) à 5 (excellent). La colonne « Repère » indique ce que l'on observe habituellement, à confirmer ou contredire par votre expérience.

| Critère | Repère | Note /5 | Votre constat |
|---|---|---|---|
| Installation du poste | Une commande (`installer-playwright.sh` / `installer-windows.ps1`) | | |
| Prise en main (premier test vert) | Moins d'une heure avec codegen et le mode UI | | |
| Lisibilité du code | TypeScript lisible, sélecteurs proches du langage utilisateur | | |
| Robustesse des sélecteurs | Bonne avec `getByRole` ; fragile si l'application n'a pas de noms accessibles (boutons du panier, ANO-03) | | |
| Attentes automatiques | Pas de `sleep` nécessaire dans les 10 scénarios | | |
| Stabilité (`--repeat-each=10`) | Objectif : 0 échec intermittent | | |
| Vitesse d'exécution | ~2 s par scénario, parallèle par défaut | | |
| Débogage (trace, mode UI, `--debug`) | Point fort reconnu | | |
| Rapport HTML (lisible par un client ?) | Étapes, captures, traces ; en anglais | | |
| Tests API (fixture `request`) | Intégré, sans autre outil | | |
| Interception et simulation réseau | Intégré (`page.route`) | | |
| Comparaison visuelle | Intégrée, mais références propres à chaque système | | |
| Multi-navigateurs | Chromium, Firefox, WebKit (moteur de Safari, pas Safari lui-même) | | |
| Intégration CI / exécution de nuit | Image Docker officielle, sortie JUnit/HTML | | |
| Génération et réparation par IA | Agents planner / generator / healer (`npx playwright init-agents --loop=claude`) | | |
| Coût | Gratuit, open source (licence Apache 2.0) | | |

### Limites à vérifier pendant le parcours

| Limite connue | Constaté ? | Impact pour l'offre |
|---|---|---|
| Pas d'applications mobiles natives (seulement l'émulation mobile d'un navigateur) | | |
| Pas d'applications de bureau (hors Electron) | | |
| CAPTCHA et authentification forte (SMS, MFA) : il faut des comptes ou des modes de test côté client | | |
| Il faut savoir coder (TypeScript, JavaScript, Python, Java ou C#) : pas d'outil « sans code » | | |
| Rapport technique : un rapport client en français reste à produire | | |
| Captures visuelles dépendantes de l'OS | | |

### Mesures

| Mesure | Valeur |
|---|---|
| Temps passé sur chaque exercice (1 / 2 / 3 / 4) | |
| Exercices réussis sans regarder la solution | |
| Durée de la suite complète (14 tests) | |
| Échecs intermittents sur 10 répétitions | |
| Durée Ex. 3 (connexion par API) vs SC-05 (connexion par l'écran) | |

### Verdict

- Playwright convient-il comme moteur de l'offre ? Oui / Non / Sous conditions :
- Les 3 points forts à mettre en avant auprès des clients :
- Les 3 limites à annoncer dès l'avant-vente :
- Prochaine étape : (par exemple automatiser un parcours réel d'un client pilote, comparer avec un outil du marché, brancher l'exécution de nuit)
