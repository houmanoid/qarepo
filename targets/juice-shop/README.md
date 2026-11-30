# OWASP Juice Shop (application cible)

[OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) est une boutique en ligne **volontairement vulnérable**, maintenue par l'OWASP. C'est l'application cible « fil rouge » du toolkit : elle sert à démontrer et à valider les tests fonctionnels (`functional/`), de performance (`performance/`) et de sécurité (`security/`) sans toucher à un système client.

> ⚠️ **Sécurité** : Juice Shop contient des failles réelles. Lancez-la uniquement en local (le port est lié à `127.0.0.1`), ne l'exposez jamais sur Internet ou sur un réseau partagé.

## Prérequis

- Docker et Docker Compose (Docker Desktop sous Windows/macOS)
- Port `3000` libre (modifiable, voir plus bas)

## Démarrer

Depuis ce dossier (`targets/juice-shop/`) :

```bash
docker compose up -d
```

Le premier démarrage télécharge l'image (environ 150 Mo). Vérifier que l'application est prête :

```bash
docker compose ps        # la colonne STATUS doit indiquer "healthy"
```

Puis ouvrir <http://localhost:3000>.

## Arrêter et réinitialiser

```bash
docker compose down      # arrête et supprime le conteneur
```

Juice Shop ne conserve pas de données entre deux démarrages : un `down` puis un `up` remet l'application dans son état initial (utile avant une campagne de test).

## Changer le port

```bash
JUICE_SHOP_PORT=3001 docker compose up -d
```

Penser à pointer les tests vers la même adresse avec la variable `JUICE_SHOP_URL` (voir `functional/automated/juice-shop/README.md`).

## Version

L'image est figée sur `bkimminich/juice-shop:v17.3.0` pour que les tests restent reproductibles. Pour monter de version, modifier `docker-compose.yml` puis relancer la suite de tests.

## Tests disponibles

| Type | Emplacement |
|---|---|
| Fonctionnel automatisé (Playwright) | `functional/automated/juice-shop/` |
| Performance | à venir dans `performance/` |
| Sécurité | à venir dans `security/` |
