# MLD — CinéFile

Modèle logique de données obtenu à partir du MCD réalisé sous Mocodo ([02-mcd.md](02-mcd.md)).

![MLD de CinéFile](images/mld.png)

> **Version 3 (15/12/2026)** : ACTEUR et RÉALISATEUR fusionnées dans PERSONNE, reliée à FILM par JOUER et REALISER ; `type_offre` et `statut_signalement` limités par des types `ENUM` ; rôle du double identifiant (interne / TMDB) justifié.

## Notation

- **Clé primaire** : en gras et soulignée dans le schéma, notée <u>**ainsi**</u> ci-dessous.
- **Clé étrangère** : préfixée par `#`.
- Une clé primaire composée de clés étrangères est notée <u>**#ainsi**</u>.

---

## Tables issues des entités

**FILM** (<u>**id_film**</u>, id_tmdb_film, titre_film, date_sortie_film, resume_film, bandeannonce_film, affiche_film)

**GENRE** (<u>**id_genre**</u>, nom_genre)

**PLATEFORME** (<u>**id_plateforme**</u>, id_tmdb_plateforme, nom_plateforme, logo_plateforme)

**PERSONNE** (<u>**id_personne**</u>, id_tmdb_personne, nom_personne, image_personne)

**ROLE** (<u>**id_role**</u>, nom_role)

**MEMBRE** (<u>**id_membre**</u>, pseudo_membre, nom_membre, prenom_membre, email_membre, mdp_membre, avatar_membre, date_inscription_membre, biographie_membre, #id_role)

**AVIS** (<u>**id_avis**</u>, note_avis, critique_avis, date_creation_avis, date_modification_avis, masque_avis, #id_membre, #id_film)

**LISTE** (<u>**id_liste**</u>, nom_liste, visibilite_liste, par_defaut_liste, date_creation_liste, #id_membre)

**SIGNALEMENT** (<u>**id_signalement**</u>, motif_signalement, date_signalement, statut_signalement, #id_avis, #id_membre)

**HISTORIQUE** (<u>**id_historique**</u>, date_visionnage, #id_membre, #id_film)

L'entité TYPE_OFFRE du MCD, réduite à son identifiant, ne donne pas de table : son identifiant `type_offre` entre dans la clé de ETRE_DISPONIBLE.

## Tables issues des associations (0,n – 0,n / 1,n)

**APPARTENIR** (<u>**#id_film, #id_genre**</u>)

**ETRE_DISPONIBLE** (<u>**#id_film, #id_plateforme, type_offre**</u>)

**JOUER** (<u>**#id_film, #id_personne**</u>)

**REALISER** (<u>**#id_film, #id_personne**</u>)

**CONTENIR** (<u>**#id_liste, #id_film**</u>, position_film_liste, date_ajout_liste)

**SUIVRE** (<u>**#id_membre_suiveur, #id_membre_suivi**</u>, date_suivi)

**METTRE_EN_FAVORI** (<u>**#id_membre, #id_film**</u>, date_ajout_favori)

**PODIUM** (<u>**#id_membre, #id_film**</u>, rang_podium)

---

## Clés étrangères

| Table | Clé étrangère | Référence | Issue de l'association |
|---|---|---|---|
| MEMBRE | `id_role` | ROLE (`id_role`) | Affecter (1,1) |
| AVIS | `id_membre` | MEMBRE (`id_membre`) | Rédiger (1,1) |
| AVIS | `id_film` | FILM (`id_film`) | Concerner (1,1) |
| LISTE | `id_membre` | MEMBRE (`id_membre`) | Appartient (1,1) |
| SIGNALEMENT | `id_avis` | AVIS (`id_avis`) | Recevoir (1,1) |
| SIGNALEMENT | `id_membre` | MEMBRE (`id_membre`) | Envoyer (1,1) |
| HISTORIQUE | `id_membre` | MEMBRE (`id_membre`) | Effectuer (1,1) |
| HISTORIQUE | `id_film` | FILM (`id_film`) | Porter sur (1,1) |
| APPARTENIR | `id_film` / `id_genre` | FILM / GENRE | Appartenir |
| ETRE_DISPONIBLE | `id_film` / `id_plateforme` | FILM / PLATEFORME | Être disponible (ternaire, avec TYPE_OFFRE) |
| JOUER | `id_film` / `id_personne` | FILM / PERSONNE | Jouer |
| REALISER | `id_film` / `id_personne` | FILM / PERSONNE | Réaliser |
| CONTENIR | `id_liste` / `id_film` | LISTE / FILM | Contenir |
| SUIVRE | `id_membre_suiveur` / `id_membre_suivi` | MEMBRE / MEMBRE | Suivre (réflexive) |
| METTRE_EN_FAVORI | `id_membre` / `id_film` | MEMBRE / FILM | Mettre en favori |
| PODIUM | `id_membre` / `id_film` | MEMBRE / FILM | Podium |

## Règles de passage MCD → MLD appliquées

- **Entité** → table ; son identifiant devient la clé primaire.
- **Association avec une cardinalité (1,1)** (Affecter, Rédiger, Concerner, Appartient, Envoyer, Recevoir, Effectuer, Porter sur) → pas de table : l'identifiant de l'autre entité devient une clé étrangère du côté (1,1).
- **Association (0,n / 1,n) de tous les côtés** → table dont la clé primaire est composée des clés étrangères ; les attributs de l'association y sont ajoutés.
- **Entité réduite à son identifiant** (TYPE_OFFRE) → pas de table : son identifiant rejoint directement la clé de l'association ternaire Être disponible. Une plateforme peut ainsi proposer un même film en location et en achat.
- **Association réflexive** (Suivre) → table avec deux clés étrangères vers MEMBRE, renommées selon le rôle (`id_membre_suiveur`, `id_membre_suivi`).

## Choix de conception

- **PERSONNE au lieu d'ACTEUR et RÉALISATEUR** : les deux entités avaient les mêmes attributs, et une personne qui joue et réalise aurait été enregistrée deux fois. Son rôle dépend du film, il est donc porté par les associations JOUER et REALISER.
- **Deux identifiants sur FILM, PERSONNE et PLATEFORME** : `id_film`, `id_personne` et `id_plateforme` sont générés par notre base et servent de clés primaires, donc de cibles aux clés étrangères. Les `id_tmdb_…` sont des références externes, qui servent à importer et à synchroniser les données sans créer de doublon (`UNIQUE`). Si TMDB change un identifiant, nos relations restent intactes.

## Contraintes à poser en base

- `UNIQUE (id_membre, id_film)` sur **AVIS** : un seul avis par membre et par film.
- `UNIQUE (id_membre, id_avis)` sur **SIGNALEMENT** : un membre ne signale qu'une fois le même avis.
- `CHECK (id_membre_suivi <> id_membre_suiveur)` sur **SUIVRE**.
- `UNIQUE (id_membre, rang_podium)` et `CHECK (rang_podium BETWEEN 1 AND 3)` sur **PODIUM**.
- `UNIQUE (id_liste, position_film_liste)` sur **CONTENIR** : deux films ne peuvent pas avoir la même position dans une liste.
- `UNIQUE (id_membre) WHERE par_defaut_liste = true` sur **LISTE** : une seule liste « À voir » par membre.
- Type `ENUM` pour `type_offre` sur **ETRE_DISPONIBLE** : abonnement, location, achat.
- Type `ENUM` pour `statut_signalement` sur **SIGNALEMENT** : en attente, traité, classé sans suite.
- `UNIQUE` sur `id_tmdb_film`, `id_tmdb_plateforme`, `id_tmdb_personne`, `nom_genre`, `nom_plateforme`, `pseudo_membre`, `email_membre`, `nom_role`.
- `ON DELETE CASCADE` sur les clés étrangères vers **MEMBRE** (AVIS, LISTE, SUIVRE, SIGNALEMENT, METTRE_EN_FAVORI, PODIUM, HISTORIQUE), vers **LISTE** (CONTENIR) et vers **AVIS** (SIGNALEMENT) : la suppression d'un compte efface toutes ses données (RGPD).
