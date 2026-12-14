# 3. Modélisation MERISE

## 3.1 MCD

![MCD BAN](../merise/mcd.png)

Le MCD est fait avec [Mocodo](https://www.mocodo.net), le fichier source est [merise/ban.mcd](../merise/ban.mcd). Pour le régénérer :

```bash
pip install mocodo
mocodo -i merise/ban.mcd --language fr
```

On a gardé **5 entités** : COMMUNE, CODE_POSTAL, VOIE, ADRESSE et POSITION.

| Association | Entité A | Entité B | En clair |
|---|---|---|---|
| APPARTENIR | VOIE (1,1) | COMMUNE (1,N) | une voie est dans une seule commune |
| DESSERVIR | COMMUNE (1,N) | CODE_POSTAL (1,N) | une commune a un ou plusieurs CP et inversement, avec le libellé d'acheminement |
| SITUER | ADRESSE (1,1) | VOIE (1,N) | une adresse est sur une seule voie |
| DISTRIBUER | ADRESSE (0,1) | CODE_POSTAL (1,N) | une adresse a un code postal (ou pas) |
| LOCALISER | POSITION (1,1) | ADRESSE (1,N) | une adresse a une ou plusieurs positions |

Au début on avait 9 entités, on a simplifié :
- **SOURCE** et **TYPE_POSITION** n'avaient qu'un seul attribut, ce sont devenus de simples attributs de VOIE et POSITION ;
- **ANCIENNE_COMMUNE** et **PARCELLE** ont été retirées, elles ne servaient pas pour le brief (voir le rapport, Q10 et Q13).

## 3.2 MLD

`#` = clé étrangère, `?` = peut être vide.

```
COMMUNE   (code_insee, nom_commune)
DESSERTE  (#code_insee, code_postal, libelle_acheminement)
VOIE      (id_voie, id_fantoir?, nom_voie, nom_afnor?, source_nom_voie, #code_insee)
ADRESSE   (id_adresse, numero, rep?, nom_ld?, certification_commune, date_maj, #id_voie, code_postal?)
POSITION  (id_position, lon, lat, x?, y?, type_position?, source_position, #id_adresse)
```

Comment on passe du MCD au MLD :
1. chaque entité devient une table, son identifiant devient la clé primaire ;
2. pour une association (1,1) ou (0,1), on met une clé étrangère du côté du 1 (ex. `#id_voie` dans ADRESSE) ;
3. une association N-N devient une table (DESSERVIR → DESSERTE) ;
4. CODE_POSTAL n'a que son identifiant, donc pas de table à part : le code postal est directement dans DESSERTE et ADRESSE.

Contraintes en plus :
- `id_fantoir` est unique ;
- sur une voie, (numéro, rep) est unique ;
- le code postal d'une adresse doit desservir la commune de sa voie. Ce n'est pas une simple clé étrangère (la commune est dans VOIE, pas dans ADRESSE), donc on le vérifie avec un **trigger**.

### Formes normales

- **1FN** : toutes les valeurs sont simples. Les positions multiples d'une adresse sont dans la table POSITION au lieu d'être répétées.
- **2FN** : DESSERTE est la seule table avec une clé composée, et le libellé dépend bien des deux (commune + CP).
- **3FN** : pas de dépendance transitive. Le nom de la commune n'est pas recopié dans VOIE ou ADRESSE, et la commune d'une adresse se retrouve par sa voie.

Petite exception : `x` / `y` peuvent se calculer à partir de `lon` / `lat`, mais il faudrait PostGIS, donc on les garde (rapport Q14).

## 3.3 MPD (PostgreSQL)

Script : [sql/01_creation_tables.sql](../sql/01_creation_tables.sql).

| Table | Clé primaire | Clés étrangères | Autres contraintes |
|---|---|---|---|
| commune | `code_insee` | | CHECK format INSEE |
| desserte | (`code_insee`, `code_postal`) | `code_insee → commune` | CHECK format CP |
| voie | `id_voie` | `code_insee → commune` | `id_fantoir` UNIQUE, CHECK l'id commence par le code INSEE, CHECK source |
| adresse | `id_adresse` | `id_voie → voie` | UNIQUE (voie, numéro, rep), CHECK numéro, CHECK CP, trigger |
| position | `id_position` (auto) | `id_adresse → adresse` (suppression en cascade) | CHECK lon / lat, CHECK source |

Choix des types :
- `char(5)` pour les codes INSEE et postaux, pour garder le 0 du début (`01001`), un entier l'enlèverait ;
- `numeric` pour lon / lat, pour garder exactement les 6 décimales ;
- `boolean` pour la certification (`0` / `1` dans le CSV).

Triggers et fonctions ([sql/02_procedures_triggers.sql](../sql/02_procedures_triggers.sql)) :

| Nom | Type | Ce que ça fait |
|---|---|---|
| `trg_adresse_coherence` | trigger sur adresse | met `rep` en minuscules, vérifie que le CP dessert la commune (RG5), met à jour `date_maj` |
| `trg_desserte_protection` | trigger sur desserte | empêche de supprimer un couple commune / CP encore utilisé |
| `adresses_commune(text)` | fonction | liste les adresses d'une commune |
| `libelle_adresse(id)` | fonction | renvoie l'adresse complète : `3 Cours de l'Argonne, 33000 Bordeaux` |
