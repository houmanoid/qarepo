# CLAUDE.md

Ce dépôt est une boîte à outils QA destinée à être vendue comme service aux entreprises.

## Conventions
- Langue : français pour la documentation et les livrables clients ; anglais accepté dans le code.
- Chaque skill vit dans `.claude/skills/<nom>/SKILL.md` avec un frontmatter `name` et `description`.
- Chaque agent vit dans `.claude/agents/<nom>.md` avec un frontmatter `name`, `description` et `tools`.
- Les livrables clients ne doivent jamais contenir de données réelles, d'identifiants ou de secrets.
- Tests fonctionnels dans `functional/`, performance dans `performance/`, sécurité dans `security/`.
- Applications cibles de démonstration dans `targets/<app>/` (docker-compose + README), lancées uniquement en local.

## Sécurité
- Ne lancer des tests de sécurité ou de charge que sur des cibles explicitement autorisées par le client (périmètre écrit).
