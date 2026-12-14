# 2. Règles de gestion et dictionnaire de données

## 2.1 Règles de gestion

Chaque règle est issue d'une observation des données (cf. [01-exploration.md](01-exploration.md)) et se traduit soit par une cardinalité du MCD, soit par une contrainte du MPD.

| N° | Règle | Traduction |
|---|---|---|
| RG1 | Une commune est identifiée par son code INSEE ; son nom n'est pas forcément unique en France. | `COMMUNE` (PK `code_insee`) |
| RG2 | Une commune est desservie par un ou plusieurs codes postaux, et un code postal dessert une ou plusieurs communes ; le libellé d'acheminement dépend du couple. | `DESSERVIR` (1,N)–(1,N), attribut `libelle_acheminement` |
| RG3 | Une voie appartient à une seule commune ; elle est identifiée par la clé `INSEE_xxxx`, son code FANTOIR est facultatif mais unique. | `APPARTENIR` (1,1)–(1,N), `id_fantoir` UNIQUE NULL |
| RG4 | Une adresse est située sur une seule voie ; sur une voie, le couple (numéro, indice de répétition) est unique, l'indice étant stocké en minuscules (`BIS` = `bis`). | `SITUER` (1,1)–(1,N) + UNIQUE + trigger |
| RG5 | Le code postal d'une adresse est facultatif, mais il doit desservir la commune de sa voie. | `DISTRIBUER` (0,1)–(1,N) + trigger |
| RG6 | Une adresse a une ou plusieurs positions ; la source d'une position ou d'un nom de voie est obligatoire et vaut commune, cadastre, arcep ou inconnue. | `LOCALISER` (1,1)–(1,N) + CHECK |

## 2.2 Dictionnaire de données

Légende : **I** = identifiant, **O** = obligatoire. *Origine* = colonne du CSV.

| Code | Libellé | Type | Taille | I | O | Entité / association | Origine | Règle / contrainte |
|---|---|---|---|---|---|---|---|---|
| code_insee | Code officiel géographique de la commune | AN | 5 | ✔ | ✔ | COMMUNE | `code_insee` | `^[0-9][0-9AB][0-9]{3}$` (Corse 2A/2B) |
| nom_commune | Nom de la commune | A | 100 | | ✔ | COMMUNE | `nom_commune` | |
| code_postal | Code postal | N | 5 | ✔ | ✔ | CODE_POSTAL | `code_postal` | `^[0-9]{5}$` |
| libelle_acheminement | Libellé d'acheminement La Poste | A | 100 | | ✔ | DESSERVIR | `libelle_acheminement` | |
| id_voie | Identifiant de la voie | AN | 20 | ✔ | ✔ | VOIE | préfixe de `id` | commence par le code INSEE |
| id_fantoir | Code FANTOIR de la voie | AN | 10 | | | VOIE | `id_fantoir` | unique |
| nom_voie | Nom de la voie | A | 200 | | ✔ | VOIE | `nom_voie` | |
| nom_afnor | Nom normalisé AFNOR | A | 100 | | | VOIE | `nom_afnor` | |
| source_nom_voie | Source du nom de voie | A | 20 | | ✔ | VOIE | `source_nom_voie` | CHECK, vide → `inconnue` (RG6) |
| id_adresse | Clé d'interopérabilité de l'adresse | AN | 40 | ✔ | ✔ | ADRESSE | `id` | |
| numero | Numéro dans la voie | N | – | | ✔ | ADRESSE | `numero` | 0 ≤ numero ≤ 99 999 |
| rep | Indice de répétition | AN | 20 | | | ADRESSE | `rep` | minuscules (RG4) |
| nom_ld | Lieu-dit complémentaire | A | 200 | | | ADRESSE | `nom_ld` | |
| certification_commune | Adresse certifiée par la commune | Booléen | – | | ✔ | ADRESSE | `certification_commune` | `1` → vrai |
| date_maj | Date de dernière mise à jour | Date-heure | – | | ✔ | ADRESSE | *calculée* | mise à jour par trigger |
| id_position | Identifiant technique de la position | N | – | ✔ | ✔ | POSITION | *généré* | identité auto-incrémentée |
| longitude | Longitude WGS84 | N décimal | 9,6 | | ✔ | POSITION | `lon` | −180 à 180 |
| latitude | Latitude WGS84 | N décimal | 8,6 | | ✔ | POSITION | `lat` | −90 à 90 |
| x lambert93 | Abscisse Lambert 93 | N décimal | 10,2 | | | POSITION | `x` | |
| y lambert93 | Ordonnée Lambert 93 | N décimal | 10,2 | | | POSITION | `y` | |
| type_position | Type de position (entrée, bâtiment…) | A | 30 | | | POSITION | `type_position` | |
| source_position | Source de la position | A | 20 | | ✔ | POSITION | `source_position` | CHECK, vide → `inconnue` (RG6) |

**Colonnes du CSV non reprises :** `alias` (toujours vide), `code_insee_ancienne_commune` et `nom_ancienne_commune` (97 % vides), `cad_parcelles` (parcelles cadastrales). Voir le rapport, Q10 et Q13.
