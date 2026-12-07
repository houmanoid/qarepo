# Catégorie 2 : epic existant enrichi

Skill proposé : `tests-jira-epic-enrichi`. Suit intégralement [00-commun.md](00-commun.md).

## Quand l'utiliser

Un epic a déjà été développé, ses tickets ont été approuvés et ses bugs corrigés. On lui a ajouté de nouveaux tickets, ou un nouvel epic vient le compléter.

## Entrée

- Clé de l'epic de référence (ex. `PROJ-100`). Obligatoire.
- Optionnel : clés d'epics associés à inclure explicitement (sinon détectés par les liens).

## Collecte

1. Lire l'epic de référence et ses tickets enfants (tous statuts).
2. Identifier les **epics associés** : epics liés à l'epic de référence (liens JIRA de tout type) + ceux fournis en entrée. Lire leurs tickets enfants (tous statuts).
3. Parcourir les tickets associés sur 2 niveaux (§3 du commun) à partir de tous ces tickets.
4. Classer chaque ticket enfant (de l'epic de référence et des epics associés) :
   - **terminé** : statut dans `statuts_termines` de la configuration (approuvé, fermé, done, etc.) ;
   - **à tester** : tous les autres statuts.

## Tickets qui reçoivent des tests

- **Uniquement les tickets « à tester »** (non approuvés et non fermés), de l'epic de référence et des epics associés.
- Les tickets terminés servent de **contexte** : ils décrivent le comportement existant que les nouveaux tickets modifient ou complètent.
- **Non-régression : hors périmètre** de ce skill. Le périmètre de non-régression est défini par le testeur. Le skill peut toutefois **signaler** dans le rapport les tickets terminés qui semblent impactés (même composant, même écran, lien direct), sans écrire de tests pour eux.

## Spécificités de rédaction

- Pour chaque ticket à tester, indiquer dans la précondition ou en note ce qui existe déjà (fonctionnalité livrée par tel ticket terminé) pour que le testeur parte du bon état.
- Si un nouveau ticket modifie un comportement existant, écrire explicitement le cas « nouveau comportement » et mentionner l'ancien dans le rapport.
- Ne pas réécrire de cas pour des tickets terminés, même s'ils n'ont jamais eu de cas de test.

## Sortie

```
functional/manual/cas-de-test/PROJ-100/
├── _rapport.md          # inclut la section « Tickets terminés possiblement impactés »
├── PROJ-131.md          # ticket non fermé de l'epic de référence
├── PROJ-210.md          # ticket non fermé d'un epic associé
└── ...
```

Si le dossier existe déjà (exécution précédente), ne pas écraser les fichiers existants : créer un sous-dossier daté ou demander à l'utilisateur.

## Critères de réussite

- Aucun cas écrit pour un ticket au statut terminé.
- Chaque ticket à tester a un fichier ou une justification dans le rapport.
- Le rapport liste les epics associés trouvés et les tickets terminés possiblement impactés.
