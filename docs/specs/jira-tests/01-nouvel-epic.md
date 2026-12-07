# Catégorie 1 : nouvel epic

Skill proposé : `tests-jira-epic-nouveau`. Suit intégralement [00-commun.md](00-commun.md).

## Quand l'utiliser

Un nouvel epic représente une nouvelle fonctionnalité globale (plusieurs mois/homme) avec plusieurs user stories. Rien n'a encore été testé.

## Entrée

- Clé de l'epic (ex. `PROJ-100`). Obligatoire.
- Optionnel : filtre sur un sous-ensemble de tickets (liste de clés ou JQL) pour générer par lots.

## Collecte

1. Lire l'epic : objectif, périmètre, CA globaux, liens Confluence.
2. Lister ses tickets enfants : JQL `parent = PROJ-100` (ou `"Epic Link" = PROJ-100` selon la config), tous types et **tous statuts**.
3. Inclure les sous-tâches des tickets enfants comme contexte de leur ticket parent.
4. Parcourir les tickets associés sur 2 niveaux (§3 du commun), à partir de l'epic et de chaque ticket enfant.

## Tickets qui reçoivent des tests

- **Tous** les tickets enfants de l'epic (stories, tâches fonctionnelles, bugs rattachés).
- Les tickets purement techniques sans comportement observable (ex. « monter la version de la librairie X ») : pas de cas dédiés, mais mention dans le rapport avec la raison.
- Les tickets associés hors epic : contexte uniquement.

## Spécificités de rédaction

- Commencer par une **vue d'ensemble** de l'epic dans `_rapport.md` : parcours utilisateur principaux, dépendances entre stories.
- Ajouter, en plus des fichiers par ticket, un fichier `<CLE-EPIC>-bout-en-bout.md` avec quelques cas qui traversent plusieurs stories (parcours complet), en indiquant toutes les clés couvertes dans `Exigence couverte` (séparées par des virgules).
- Éviter les doublons entre stories : un comportement partagé est testé une fois, dans la story qui l'introduit.

## Sortie

```
functional/manual/cas-de-test/PROJ-100/
├── _rapport.md
├── PROJ-100-bout-en-bout.md
├── PROJ-101.md
├── PROJ-102.md
└── ...
```

## Critères de réussite

- Chaque ticket enfant a un fichier ou une justification dans le rapport.
- Chaque CA de chaque ticket est tracé vers au moins un cas.
