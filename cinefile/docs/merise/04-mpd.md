# MPD — CinéFile

Modèle physique de données (PostgreSQL) basé sur le MCD réalisé sous Mocodo ([02-mcd.md](02-mcd.md)) et sur le MLD ([03-mld.md](03-mld.md)) : pour chaque table, ses champs, leur type et leurs contraintes. L'ordre des colonnes suit celui du MLD généré par Mocodo.

![MPD de CinéFile](images/mpd.png)

> **Version 3 (15/12/2026)** : clés primaires en `GENERATED ALWAYS AS IDENTITY` (syntaxe PostgreSQL actuelle) ; types `ENUM` pour `type_offre` et `statut_signalement` ; `acteur` et `realisateur` fusionnées dans `personne` ; rôle du double identifiant (interne / TMDB) justifié ; ajout du schéma.

**Légende** : `PK` clé primaire · `FK` clé étrangère · `NOT NULL` obligatoire · `UNIQUE` valeur unique · `DEFAULT` valeur par défaut · `GENERATED ALWAYS AS IDENTITY` numéro généré automatiquement par PostgreSQL · `-` aucune contrainte (champ facultatif)

## Types ENUM

Un type `ENUM` est une liste fermée de valeurs : PostgreSQL refuse toute valeur qui n'en fait pas partie. Ces types se créent avant les tables.

| Type | Valeurs | Utilisé dans |
|---|---|---|
| statut_signalement | 'en attente', 'traité', 'classé sans suite' | signalement.statut_signalement |
| type_offre | 'abonnement', 'location', 'achat' | etre_disponible.type_offre |

```sql
CREATE TYPE statut_signalement AS ENUM ('en attente', 'traité', 'classé sans suite');
CREATE TYPE type_offre AS ENUM ('abonnement', 'location', 'achat');
```

## Choix de conception : identifiant interne et identifiant TMDB

Les tables `film`, `personne` et `plateforme` ont deux identifiants, qui n'ont pas le même rôle :

| Identifiant | Généré par | Rôle |
|---|---|---|
| id_film, id_personne, id_plateforme | Notre base (IDENTITY) | Clé primaire. Toutes les clés étrangères pointent dessus. |
| id_tmdb_film, id_tmdb_personne, id_tmdb_plateforme | TMDB | Référence externe. Sert à importer et à synchroniser les données. |

- **Indépendance :** si TMDB modifie un identifiant, ou si on change de fournisseur, une seule colonne est à corriger. Les avis, listes et favoris gardent leurs liens.
- **Pas de doublon :** la contrainte `UNIQUE` sur l'identifiant TMDB empêche d'importer deux fois le même film, la même personne ou la même plateforme.
- **Cohérence :** toutes les entités suivent la même règle de clé primaire, qu'elles viennent de TMDB ou non.

## Tables issues des entités

### 1. Table : role

| Champ | Type | Contraintes |
|---|---|---|
| id_role | INT GENERATED ALWAYS AS IDENTITY | PK |
| nom_role | VARCHAR(20) | NOT NULL, UNIQUE, valeurs : membre / administrateur |

### 2. Table : genre

| Champ | Type | Contraintes |
|---|---|---|
| id_genre | INT GENERATED ALWAYS AS IDENTITY | PK |
| nom_genre | VARCHAR(50) | NOT NULL, UNIQUE |

### 3. Table : plateforme

| Champ | Type | Contraintes |
|---|---|---|
| id_plateforme | INT GENERATED ALWAYS AS IDENTITY | PK |
| id_tmdb_plateforme | INT | NOT NULL, UNIQUE (provider_id TMDB) |
| nom_plateforme | VARCHAR(50) | NOT NULL, UNIQUE |
| logo_plateforme | VARCHAR(255) | NOT NULL |

### 4. Table : personne

Regroupe les acteurs et les réalisateurs. Une personne qui fait les deux n'est enregistrée qu'une fois : ce sont les tables `jouer` et `realiser` qui indiquent son rôle dans chaque film.

| Champ | Type | Contraintes |
|---|---|---|
| id_personne | INT GENERATED ALWAYS AS IDENTITY | PK |
| id_tmdb_personne | INT | NOT NULL, UNIQUE (id TMDB de la personne) |
| nom_personne | VARCHAR(200) | NOT NULL (nom complet, champ name de TMDB) |
| image_personne | VARCHAR(255) | - |

### 5. Table : film

| Champ | Type | Contraintes |
|---|---|---|
| id_film | INT GENERATED ALWAYS AS IDENTITY | PK |
| id_tmdb_film | INT | NOT NULL, UNIQUE |
| titre_film | VARCHAR(100) | NOT NULL |
| date_sortie_film | DATE | NOT NULL |
| resume_film | VARCHAR(2000) | NOT NULL |
| bandeannonce_film | VARCHAR(20) | - |
| affiche_film | VARCHAR(255) | NOT NULL |

### 6. Table : membre

| Champ | Type | Contraintes |
|---|---|---|
| id_membre | INT GENERATED ALWAYS AS IDENTITY | PK |
| pseudo_membre | VARCHAR(50) | NOT NULL, UNIQUE |
| nom_membre | VARCHAR(100) | NOT NULL |
| prenom_membre | VARCHAR(100) | NOT NULL |
| email_membre | VARCHAR(255) | NOT NULL, UNIQUE, format email |
| mdp_membre | CHAR(60) | NOT NULL (hash bcrypt) |
| avatar_membre | VARCHAR(255) | - |
| date_inscription_membre | TIMESTAMP | NOT NULL, DEFAULT date du jour |
| biographie_membre | VARCHAR(500) | - |
| id_role | INT | FK → role(id_role), NOT NULL, DEFAULT 1 (membre) |

### 7. Table : avis

| Champ | Type | Contraintes |
|---|---|---|
| id_avis | INT GENERATED ALWAYS AS IDENTITY | PK |
| note_avis | DECIMAL(2,1) | NOT NULL, de 0,5 à 5 par pas de 0,5 |
| critique_avis | VARCHAR(2000) | - |
| date_creation_avis | TIMESTAMP | NOT NULL, DEFAULT date du jour |
| date_modification_avis | TIMESTAMP | - |
| masque_avis | BOOLEAN | NOT NULL, DEFAULT false |
| id_membre | INT | FK → membre(id_membre), NOT NULL, ON DELETE CASCADE |
| id_film | INT | FK → film(id_film), NOT NULL |

> Contrainte de table : UNIQUE (id_membre, id_film) — un seul avis par membre et par film.

### 8. Table : liste

| Champ | Type | Contraintes |
|---|---|---|
| id_liste | INT GENERATED ALWAYS AS IDENTITY | PK |
| nom_liste | VARCHAR(100) | NOT NULL |
| visibilite_liste | BOOLEAN | NOT NULL, DEFAULT true (publique) |
| par_defaut_liste | BOOLEAN | NOT NULL, DEFAULT false (true = liste « À voir » créée à l'inscription) |
| date_creation_liste | TIMESTAMP | NOT NULL, DEFAULT date du jour |
| id_membre | INT | FK → membre(id_membre), NOT NULL, ON DELETE CASCADE |

> Index unique partiel : `UNIQUE (id_membre) WHERE par_defaut_liste = true` — une seule liste « À voir » par membre. Elle ne peut être ni renommée ni supprimée (contrôle dans l'API).

### 9. Table : signalement

| Champ | Type | Contraintes |
|---|---|---|
| id_signalement | INT GENERATED ALWAYS AS IDENTITY | PK |
| motif_signalement | VARCHAR(255) | NOT NULL |
| date_signalement | TIMESTAMP | NOT NULL, DEFAULT date du jour |
| statut_signalement | statut_signalement (ENUM) | NOT NULL, DEFAULT 'en attente' |
| id_avis | INT | FK → avis(id_avis), NOT NULL, ON DELETE CASCADE |
| id_membre | INT | FK → membre(id_membre), NOT NULL, ON DELETE CASCADE |

> Contrainte de table : UNIQUE (id_membre, id_avis) — un membre ne signale qu'une fois le même avis.

### 10. Table : historique

Journal de visionnage (V2). Devenue une entité pour permettre plusieurs visionnages d'un même film par un membre.

| Champ | Type | Contraintes |
|---|---|---|
| id_historique | INT GENERATED ALWAYS AS IDENTITY | PK |
| date_visionnage | DATE | NOT NULL |
| id_membre | INT | FK → membre(id_membre), NOT NULL, ON DELETE CASCADE |
| id_film | INT | FK → film(id_film), NOT NULL |

## Tables issues des associations

### 11. Table : appartenir

| Champ | Type | Contraintes |
|---|---|---|
| id_film | INT | PK, FK → film(id_film) |
| id_genre | INT | PK, FK → genre(id_genre) |

### 12. Table : etre_disponible

| Champ | Type | Contraintes |
|---|---|---|
| id_film | INT | PK, FK → film(id_film) |
| id_plateforme | INT | PK, FK → plateforme(id_plateforme) |
| type_offre | type_offre (ENUM) | PK |

> Clé primaire : (id_film, id_plateforme, type_offre) — une plateforme peut proposer un même film en location et en achat, mais jamais deux fois la même offre. `type_offre` vient de l'entité TYPE_OFFRE du MCD, réduite à son identifiant : elle ne donne pas de table, c'est le type `ENUM` qui limite les valeurs possibles.

### 13. Table : jouer

| Champ | Type | Contraintes |
|---|---|---|
| id_film | INT | PK, FK → film(id_film) |
| id_personne | INT | PK, FK → personne(id_personne) |

### 14. Table : realiser

| Champ | Type | Contraintes |
|---|---|---|
| id_film | INT | PK, FK → film(id_film) |
| id_personne | INT | PK, FK → personne(id_personne) |

### 15. Table : contenir

| Champ | Type | Contraintes |
|---|---|---|
| id_liste | INT | PK, FK → liste(id_liste), ON DELETE CASCADE |
| id_film | INT | PK, FK → film(id_film) |
| position_film_liste | INT | NOT NULL, ≥ 1 |
| date_ajout_liste | TIMESTAMP | NOT NULL, DEFAULT date du jour |

> Contrainte de table : UNIQUE (id_liste, position_film_liste) — deux films ne peuvent pas avoir la même position dans une liste.

### 16. Table : suivre

| Champ | Type | Contraintes |
|---|---|---|
| id_membre_suiveur | INT | PK, FK → membre(id_membre), ON DELETE CASCADE |
| id_membre_suivi | INT | PK, FK → membre(id_membre), ON DELETE CASCADE, différent de id_membre_suiveur |
| date_suivi | TIMESTAMP | NOT NULL, DEFAULT date du jour |

### 17. Table : mettre_en_favori

| Champ | Type | Contraintes |
|---|---|---|
| id_membre | INT | PK, FK → membre(id_membre), ON DELETE CASCADE |
| id_film | INT | PK, FK → film(id_film) |
| date_ajout_favori | TIMESTAMP | NOT NULL, DEFAULT date du jour |

### 18. Table : podium

| Champ | Type | Contraintes |
|---|---|---|
| id_membre | INT | PK, FK → membre(id_membre), ON DELETE CASCADE |
| id_film | INT | PK, FK → film(id_film) |
| rang_podium | SMALLINT | NOT NULL, entre 1 et 3 |

> Contrainte de table : UNIQUE (id_membre, rang_podium) — un seul film par rang.

## Suppressions en cascade (RGPD)

La suppression d'un membre (`DELETE /api/membres/moi`) efface toutes ses données grâce aux clés étrangères `ON DELETE CASCADE` :

| Table supprimée | Supprime aussi |
|---|---|
| membre | avis, liste, suivre (dans les deux sens), signalement, mettre_en_favori, podium, historique |
| liste | contenir |
| avis | signalement |
