# Catégorie 3 : user story sans epic ou bug

Skill proposé : `tests-jira-ticket`. Suit intégralement [00-commun.md](00-commun.md).

## Quand l'utiliser

- User story sans epic.
- Bug, y compris hotfix, ticket technique ayant un effet observable, correctif de production, etc. (tous traités comme un ticket isolé).

## Entrée

- Clé du ticket (ex. `PROJ-456`). Obligatoire.
- Optionnel : plusieurs clés, traitées une par une (un fichier par ticket).

## Collecte

1. Lire le ticket.
2. Parcourir ses tickets associés sur 2 niveaux (§3 du commun). Si le ticket a un epic parent, l'epic est lu comme contexte (niveau 1) mais ses autres tickets ne sont pas testés.

## Tickets qui reçoivent des tests

- **Uniquement le ticket en entrée.** Les tickets associés sont du contexte.

## Spécificités de rédaction

Selon le type de ticket :

| Type | Cas attendus |
|---|---|
| User story | Nominal, limites, erreurs, droits (comme le commun) |
| Bug / hotfix | 1. Reproduction du scénario du bug (résultat attendu = comportement corrigé). 2. Variantes proches (autres données, autres rôles, autres navigateurs si pertinent). 3. Régression locale : 1 à 3 cas sur le comportement voisin qui ne doit pas avoir changé, label `regression` |
| Ticket technique | Seulement si un effet est observable (API, comportement, message) ; sinon pas de cas et justification dans le rapport |

Pour un bug, la précondition reprend l'environnement et la version du ticket (champ « Affects Version » ou description) quand ils sont connus.

## Sortie

```
functional/manual/cas-de-test/PROJ-456/
├── _rapport.md
└── PROJ-456.md
```

## Critères de réussite

- Pour un bug : au moins un cas reproduit exactement le scénario signalé.
- Le rapport liste les tickets associés lus et ce qu'ils ont apporté (règle, contrainte, bug lié).
