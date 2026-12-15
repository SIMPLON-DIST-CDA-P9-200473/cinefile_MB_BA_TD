# MCD — CinéFile

Modèle conceptuel de données réalisé avec [Mocodo](https://www.mocodo.net).

> **Version 3 (15/12/2026)** : ACTEUR et RÉALISATEUR fusionnées dans PERSONNE, reliée à FILM par JOUER et REALISER.

![MCD de CinéFile](images/mcd.png)

## Modifier le schéma

Coller le contenu de [mcd-source-mocodo.mcd](mcd-source-mocodo.mcd) dans Mocodo, puis remplacer `images/mcd.png`.

## Points à connaître

- **PERSONNE** est en 0,N côté JOUER et côté REALISER : une personne peut jouer sans réaliser, et inversement.
- **TYPE_OFFRE** est réduite à son identifiant : elle ne donne pas de table dans le MLD, son identifiant rejoint la clé de ETRE_DISPONIBLE.
- **MEMBRE** est en 1,N côté APPARTIENT : chaque membre reçoit sa liste « À voir » à l'inscription.
