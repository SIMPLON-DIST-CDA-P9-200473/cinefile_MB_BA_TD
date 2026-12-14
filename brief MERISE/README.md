# BAN — Base Adresse Nationale : modélisation MERISE

Brief CDA : importer un fichier départemental de la [Base Adresse Nationale](https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/), le modéliser avec MERISE (MCD, MLD, MPD), le normaliser, l'indexer, puis écrire les procédures et les triggers.

## Livrables

| Livrable | Fichier(s) |
|---|---|
| Exploration des données (colonnes, vides, doublons, dépendances fonctionnelles) | [docs/01-exploration.md](docs/01-exploration.md) |
| Règles de gestion et dictionnaire de données | [docs/02-regles-gestion-dictionnaire.md](docs/02-regles-gestion-dictionnaire.md) |
| **Modélisation MERISE : MCD, MLD, MPD** | [docs/03-mcd-mld-mpd.md](docs/03-mcd-mld-mpd.md), [merise/](merise/) |
| **Rapport de questionnement** | [docs/04-rapport-questionnement.md](docs/04-rapport-questionnement.md) |
| **Requêtes de création de tables** | [sql/01_creation_tables.sql](sql/01_creation_tables.sql) |
| Procédures stockées et triggers | [sql/02_procedures_triggers.sql](sql/02_procedures_triggers.sql) |
| Vérification des contraintes et triggers | [sql/03_verifications.sql](sql/03_verifications.sql) |
| Environnement Docker (PostgreSQL + pgAdmin) | [docker-compose.yml](docker-compose.yml) |

Les bonus (migration des données brutes, requêtes d'analyse) n'ont pas été réalisés, faute de temps : ils sont décrits dans les perspectives du rapport.

## MCD et MLD

![MCD](merise/mcd.png)

```
COMMUNE   (code_insee, nom_commune)
DESSERTE  (#code_insee, code_postal, libelle_acheminement)
VOIE      (id_voie, id_fantoir?, nom_voie, nom_afnor?, source_nom_voie, #code_insee)
ADRESSE   (id_adresse, numero, rep?, nom_ld?, certification_commune, date_maj, #id_voie, code_postal?)
POSITION  (id_position, lon, lat, x?, y?, type_position?, source_position, #id_adresse)
```

## Démarrer

Prérequis : Docker.

```bash
docker compose up -d
```

* PostgreSQL 18 : `localhost:5433` depuis le Mac (5432 est pris par la base cinefile), base `brief`, utilisateur / mot de passe `admin`.
* pgAdmin : <http://localhost>, connexion `user@domain.com` / `SuperSecret`. Ajouter un serveur avec l'hôte `db` (nom du service Docker), port `5432` (port interne à Docker), utilisateur `admin`.

Dans pgAdmin (Query Tool sur la base `brief`), exécuter dans l'ordre :

1. [sql/01_creation_tables.sql](sql/01_creation_tables.sql) : schéma `ban`, tables, contraintes, index ;
2. [sql/02_procedures_triggers.sql](sql/02_procedures_triggers.sql) : triggers et fonctions ;
3. [sql/03_verifications.sql](sql/03_verifications.sql) : tests des contraintes (tout doit afficher « OK » dans l'onglet Messages, la base reste vide).

Ou en ligne de commande :

```bash
docker compose exec -T db psql -U admin -d brief < sql/01_creation_tables.sql
docker compose exec -T db psql -U admin -d brief < sql/02_procedures_triggers.sql
```

## Arborescence

```
brief MERISE/
├── README.md
├── docker-compose.yml        PostgreSQL 18 (port 5433) + pgAdmin (port 80)
├── data/                     CSV BAN étudiés (ignorés par git)
├── docs/                     exploration, règles, MERISE, rapport
├── merise/                   ban.mcd (Mocodo), ban.svg, mcd.png
└── sql/                      01 création des tables, 02 triggers et fonctions, 03 vérifications
```
