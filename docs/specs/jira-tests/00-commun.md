# Socle commun aux trois skills de génération de tests depuis JIRA

Ce fichier décrit tout ce qui est partagé par les skills des catégories 1, 2 et 3. Les specs de catégorie ne décrivent que ce qui diffère.

## 1. Accès à JIRA

### Option par défaut : connecteur MCP Atlassian (Rovo MCP Server)

- Serveur officiel Atlassian, authentification OAuth, JIRA **Cloud** uniquement.
- Outils utilisés (noms à vérifier au moment de l'implémentation, la liste évolue) :
  - lecture d'un ticket (`getJiraIssue`) : champs, description, commentaires, liens ;
  - recherche JQL (`searchJiraIssuesUsingJql`) : tickets enfants d'un epic, epics associés ;
  - liens distants (`getJiraIssueRemoteIssueLinks`) : pages Confluence, maquettes, etc. ;
  - lecture Confluence si un ticket pointe vers une spec (optionnel).
- Les skills sont **en lecture seule** sur JIRA : aucune création, modification, transition ni commentaire.

### Alternative : API REST JIRA

- Pour JIRA Data Center / Server, ou si le client refuse le connecteur.
- Endpoints : `GET /rest/api/3/issue/{key}` (Cloud) ou `/rest/api/2/...` (Data Center), `GET /rest/api/3/search/jql` pour le JQL.
- Identifiants lus depuis des variables d'environnement (`JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`), **jamais** écrits dans un fichier du dépôt ni dans un livrable.

### Choix au démarrage

Le skill détecte si les outils MCP Atlassian sont disponibles ; sinon il utilise l'API REST si les variables d'environnement existent ; sinon il s'arrête et explique comment configurer l'un des deux.

## 2. Configuration par client

Chaque client a son propre workflow JIRA. Les skills lisent un fichier de configuration optionnel, par exemple `config/jira-<client>.yml` (non versionné s'il contient des URLs internes) :

```yaml
statuts_termines: ["Done", "Closed", "Fermé", "Approuvé", "Validé"]   # catégorie 2
champ_criteres_acceptation: customfield_10050   # si les CA ne sont pas dans la description
champ_epic: parent                               # "parent" (Cloud récent) ou "Epic Link"
types_liens_ignores: ["clones", "is cloned by"]
profondeur_liens: 2
dossier_sortie: functional/manual/cas-de-test
```

Valeurs par défaut si le fichier est absent : celles ci-dessus, et statuts de la catégorie de statut JIRA `Done` (`statusCategory = Done`).

## 3. Parcours des tickets associés (2 niveaux)

- **Niveau 0** : le ou les tickets cibles (définis par la catégorie).
- **Niveau 1** : tous les tickets liés au niveau 0 (liens « issue links » de tout type, sous-tâches, parent), + liens distants (Confluence, etc.).
- **Niveau 2** : les tickets liés aux tickets du niveau 1.
- On s'arrête au niveau 2. Pas de niveau 3, même si un lien semble important : le signaler dans le rapport.
- Dédoublonner (un ticket vu plusieurs fois n'est lu qu'une fois) ; ignorer les cycles.
- Les tickets associés servent de **contexte** (règles métier, contraintes, historique de bugs, données). On n'écrit pas de tests pour eux, sauf si la catégorie le dit.
- Garde-fou : au-delà de 200 tickets lus, s'arrêter et demander confirmation à l'utilisateur.

Pour chaque ticket lu, retenir : clé, type, statut, résumé, description, critères d'acceptation, composants, labels, version corrigée, priorité, commentaires utiles, pièces jointes (noms seulement), liens.

## 4. Analyse avant rédaction

Pour chaque ticket qui doit recevoir des tests :

1. Extraire les **règles métier** et **critères d'acceptation** (explicites et implicites).
2. Croiser avec les tickets associés : contradictions, dépendances, bugs passés sur la même zone.
3. Identifier les **données de test** nécessaires (fictives, jamais de données réelles du client).
4. Lister les **zones de risque** (intégrations, calculs, droits, migrations).
5. Décider de la couverture : nominal, limites, erreurs, droits/rôles, et pour un bug : reproduction + correction + régression locale.

## 5. Format de sortie md

> **Point ouvert** : ce format est une proposition. Il doit être aligné sur le format que lit le skill existant md → CSV Xray avant implémentation.

### Fichiers

- Dossier : `functional/manual/cas-de-test/<CLE-EPIC-ou-CLE-TICKET>/`
- Un fichier md **par ticket testé** : `<CLE-TICKET>.md` (ex. `PROJ-123.md`).
- Un fichier `_rapport.md` par exécution (voir §7).

### Structure d'un fichier

```markdown
# Cas de test : PROJ-123 Résumé du ticket

- Ticket : PROJ-123
- Epic : PROJ-100
- Type de ticket : Story
- Statut au moment de la génération : In Progress
- Date de génération : 2026-12-07

## TC-PROJ-123-01 : Connexion réussie avec identifiants valides

- Résumé : Connexion réussie avec identifiants valides
- Type de test : Manual
- Priorité : High
- Exigence couverte : PROJ-123
- Composants : Authentification
- Labels : nominal, automatisable
- Précondition : Un compte utilisateur actif existe (utilisateur.test@example.com)

| # | Action | Données | Résultat attendu |
|---|---|---|---|
| 1 | Ouvrir la page de connexion | | La page de connexion s'affiche |
| 2 | Saisir l'e-mail et le mot de passe | utilisateur.test@example.com / MotDePasse!1 | Les champs sont remplis |
| 3 | Cliquer sur « Se connecter » | | L'utilisateur arrive sur le tableau de bord |
```

### Règles du format

- Un cas = un titre `## TC-<CLE>-<NN> : <résumé>`, numérotation à 2 chiffres par ticket.
- Champs obligatoires : Résumé, Type de test, Priorité, Exigence couverte, tableau d'étapes.
- `Exigence couverte` contient la clé JIRA : c'est ce qui permet le lien « Tests » dans Xray.
- `Priorité` : valeurs JIRA standard (Highest, High, Medium, Low, Lowest).
- Labels conseillés : `nominal`, `limite`, `erreur`, `securite-fonctionnelle`, `regression`, `automatisable`.
- Le tableau d'étapes a toujours 4 colonnes, même vides. Pas de `|` dans le contenu des cellules (le remplacer par « / »).
- Pas de HTML, pas d'images.

## 6. Règles de rédaction

- Langue : français (livrable client), termes de l'interface tels qu'ils apparaissent.
- Une étape = une action ; un résultat attendu vérifiable et observable (pas « ça marche »).
- Cas indépendants : chaque cas fixe ses préconditions et ne dépend pas d'un autre cas.
- Chaque critère d'acceptation est couvert par au moins un cas ; la traçabilité CA → cas figure dans le rapport.
- Données fictives uniquement (`example.com`, noms inventés). Jamais de données réelles, d'identifiants ou de secrets lus dans JIRA.
- Ordre de grandeur : 3 à 10 cas par user story, 2 à 5 par bug. Au-delà, regrouper ou justifier.
- Pas de tests de performance ni de sécurité technique : seulement le fonctionnel (les contrôles de droits fonctionnels sont inclus).

## 7. Tickets mal rédigés et rapport

Avant d'écrire, le skill évalue chaque ticket cible :

| Problème | Comportement |
|---|---|
| Pas de critères d'acceptation | Déduire des CA de la description et des tickets liés, les marquer « CA déduit » dans le rapport |
| Description vide ou trop vague | Écrire seulement les cas déductibles, lister les questions à poser au PO |
| Contradiction entre tickets | Ne pas trancher : écrire les cas selon le ticket cible, signaler la contradiction |
| Bug sans étapes de reproduction | Proposer des étapes plausibles, marquer « à confirmer » |

Le fichier `_rapport.md` contient :

- la catégorie, l'entrée, la date, le nombre de tickets lus par niveau ;
- les tickets testés, ignorés (et pourquoi), non lus (limite de profondeur ou de volume) ;
- la matrice de traçabilité : ticket → critère d'acceptation → cas de test ;
- les questions au PO et les risques identifiés.

## 8. Déroulement attendu d'un skill

1. Lire l'entrée (clé(s) JIRA) et la configuration.
2. Vérifier l'accès JIRA (§1).
3. Collecter les tickets selon la catégorie, puis les tickets associés (§3).
4. Afficher un résumé à l'utilisateur (tickets à tester, nombre de tickets de contexte) et demander confirmation si plus de 20 tickets à tester.
5. Analyser (§4), rédiger (§5, §6), écrire le rapport (§7).
6. Indiquer le chemin des fichiers et rappeler l'étape suivante : skill md → CSV Xray.
