# Spécifications : génération de cas de test depuis JIRA

Statut : **planification** (2026-12-07). Ces fichiers sont des spécifications à donner à Claude Code pour implémenter les skills. Ils ne sont pas eux-mêmes des skills.

## Les trois catégories

| # | Situation | Tickets analysés | Tickets pour lesquels on écrit des tests | Spec |
|---|---|---|---|---|
| 1 | Nouvel epic (nouvelle fonctionnalité de plusieurs mois/homme) | L'epic et tous ses tickets enfants, + tickets liés (2 niveaux) | Tous les tickets enfants de l'epic | [01-nouvel-epic.md](01-nouvel-epic.md) |
| 2 | Epic existant enrichi (nouveaux tickets ou nouvel epic complémentaire) | L'epic, ses tickets, les epics associés et leurs tickets, + tickets liés (2 niveaux) | Uniquement les tickets **non approuvés et non fermés** | [02-epic-enrichi.md](02-epic-enrichi.md) |
| 3 | User story sans epic, bug (y compris hotfix, ticket technique, etc.) | Le ticket et ses tickets liés (2 niveaux) | Le ticket lui-même | [03-ticket-isole.md](03-ticket-isole.md) |

Tout ce qui est commun aux trois (accès JIRA, parcours des liens, format de sortie, règles de rédaction, tickets mal rédigés) est dans [00-commun.md](00-commun.md). Chaque skill **doit** suivre ce fichier commun.

## Skills à créer

| Skill | Dossier | Entrée |
|---|---|---|
| `tests-jira-epic-nouveau` | `.claude/skills/tests-jira-epic-nouveau/` | Clé d'un epic (ex. `PROJ-100`) |
| `tests-jira-epic-enrichi` | `.claude/skills/tests-jira-epic-enrichi/` | Clé d'un epic (+ éventuellement clés d'epics associés) |
| `tests-jira-ticket` | `.claude/skills/tests-jira-ticket/` | Clé d'une US ou d'un bug |

Les noms sont des propositions. Les trois skills partagent un fichier de référence commun (`.claude/skills/_commun-jira/REFERENCE.md` ou équivalent) issu de `00-commun.md`, pour ne pas dupliquer les règles.

## Chaîne complète

```
JIRA ──(skill catégorie 1/2/3)──> fichiers md de cas de test
     ──(skill existant md → CSV)──> CSV prêt pour Xray
     ──(skill existant CSV → Xray)──> cas de test créés dans Xray
```

## Ordre d'implémentation conseillé

1. Le socle commun (`00-commun.md`) : accès JIRA, parcours des liens, écriture du md.
2. Catégorie 3 (la plus simple, un seul ticket cible) : valide le socle.
3. Catégorie 1 (boucle sur les tickets d'un epic).
4. Catégorie 2 (ajoute le filtrage par statut et les epics associés).

## Points ouverts (à trancher par Houman)

1. **Format md exact** : les skills existants md → CSV Xray ne sont pas dans ce dépôt. Le format décrit dans `00-commun.md` §5 est une proposition ; il faut l'aligner sur le format qu'attend le skill md → CSV (le plus simple : ajouter ce skill au dépôt ou y copier un exemple de md accepté).
2. **Accès JIRA** : par défaut le connecteur MCP Atlassian (Rovo MCP Server) ; alternative API REST JIRA avec jeton. Voir `00-commun.md` §1.
3. **Statuts « approuvé / fermé »** : la liste des statuts dépend du workflow JIRA du client. À rendre configurable (voir `00-commun.md` §2).
4. **Champs personnalisés** : critères d'acceptation souvent dans un champ personnalisé (`customfield_xxxxx`) selon l'instance. À rendre configurable.
5. **JIRA Cloud ou Data Center** : impacte l'accès (le MCP Atlassian ne couvre que Cloud).
