# 1. Exploration des données

Le fichier vient de la BAN : <https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/> (téléchargé le 20/11/2026).

On a pris la Gironde (33) parce qu'on est à Bordeaux :

| Fichier                     |  Lignes | `id` distincts | Communes |  Voies |
| --------------------------- | ------: | -------------: | -------: | -----: |
| `adresses-33.csv` (Gironde) | 726 841 |        725 930 |      534 | 47 702 |

## 1.1 Format

- séparateur `;`, UTF-8, 23 colonnes
- une ligne = une position, pas une adresse. Une même adresse peut donc apparaître sur plusieurs lignes.

## 1.2 Les colonnes

| Colonne                                               |   Vides | Remarques                                                                                 |
| ----------------------------------------------------- | ------: | ----------------------------------------------------------------------------------------- |
| `id`                                                  |       0 | identifiant de l'adresse, ex. `33063_0365_00003`. Pas unique à cause des positions multiples |
| `id_fantoir`                                          | 134 286 | code de la voie, vide pour environ 18 % des lignes                                        |
| `numero`                                              |       0 | entier de 0 à 9 999                                                                       |
| `rep`                                                 |    90 % | bis, ter… mais écrit de plein de façons (`bis`, `BIS`, `a`, `appt 12`, `a lot 15`…)        |
| `nom_voie`                                            |       0 |                                                                                           |
| `code_postal`                                         |       0 |                                                                                           |
| `code_insee`, `nom_commune`                           |       0 |                                                                                           |
| `code_insee_ancienne_commune`, `nom_ancienne_commune` |    97 % | communes fusionnées, ex. Caudéran rattachée à Bordeaux                                    |
| `x`, `y`                                              |       0 | Lambert 93                                                                                |
| `lon`, `lat`                                          |       0 | GPS                                                                                       |
| `type_position`                                       |   6 693 | entrée, segment, bâtiment, parcelle…                                                      |
| `alias`                                               |    tout | toujours vide, on ne l'a pas gardée                                                       |
| `nom_ld`                                              |    98 % | lieu-dit                                                                                  |
| `libelle_acheminement`                                |       0 | nom de la commune pour La Poste                                                           |
| `nom_afnor`                                           |       0 | nom de voie en majuscules sans accents                                                    |
| `source_position`, `source_nom_voie`                  |      29 | commune, cadastre, arcep, inconnue                                                        |
| `certification_commune`                               |       0 | 0 ou 1                                                                                    |
| `cad_parcelles`                                       |    57 % | parcelles séparées par `\|`, avec quelques erreurs de format                              |

## 1.3 Doublons

- 2 lignes sont en double exact (même contenu), on ne les compte qu'une fois.
- 841 `id` apparaissent plusieurs fois : c'est la même adresse avec des positions différentes (ex. `33539_0190_00004` a un point « logement » et un point « entrée »). Ce n'est pas une erreur, une adresse peut avoir plusieurs positions.
- Par contre le trio (voie, numéro, rep) est toujours unique, donc on peut s'en servir pour identifier une adresse.

## 1.4 Dépendances fonctionnelles

On a vérifié avec des requêtes si une colonne en détermine une autre :

| Dépendance                                         | Résultat                            | Gardée ?                               |
| -------------------------------------------------- | ----------------------------------- | -------------------------------------- |
| `code_insee → nom_commune`                         | oui                                 | oui                                    |
| `code_insee → code_postal`                         | non (Bordeaux a 5 CP)               | non                                    |
| `code_postal → code_insee`                         | non (le 33190 dessert 28 communes)  | non                                    |
| `(code_insee, code_postal) → libelle_acheminement` | oui, sauf une faute de frappe       | oui                                    |
| `id_voie → nom_voie, code_insee…`                  | oui                                 | oui                                    |
| `id_voie → code_postal`                            | non (186 voies)                     | non, le CP dépend de l'adresse         |
| `id_voie → ancienne commune`                       | non (27 voies)                      | non, ça dépend de l'adresse            |
| `code_insee_ancienne → code_insee`                 | oui                                 | oui                                    |
| `code_insee → certification_commune`               | non (155 communes)                  | non, c'est l'adresse qui est certifiée |

`id_voie` correspond au début de `id` (ex. `33063_0365`). On l'a pris comme identifiant de la voie plutôt que `id_fantoir`, parce qu'il n'est jamais vide.

## 1.5 Entités trouvées

Au départ on a repéré 9 entités possibles : commune, ancienne commune, code postal, voie, adresse, position, parcelle, source et type de position.

On en a gardé **5** : commune, code postal, voie, adresse et position. La source et le type de position sont devenus de simples attributs, et on a laissé de côté les anciennes communes et les parcelles (voir le rapport, Q10, Q12 et Q13).
