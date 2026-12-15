# Dictionnaire de données — CinéFile

> Version 3 (15/12/2026). Version tableur : [dictionnaire-donnees.xlsx](dictionnaire-donnees.xlsx).

## FILM

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_film` | Numéro du film | N | - | E | Identifiant, automatique (identifiant interne, généré par notre base) |
| `id_tmdb_film` | Identifiant TMDB du film | N | - | E | Obligatoire, unique ; référence externe, sert à importer et synchroniser sans doublon |
| `titre_film` | Titre du film | A | 100 | E | Obligatoire |
| `date_sortie_film` | Date de sortie du film | D | - | E | Obligatoire |
| `resume_film` | Résumé du film | A | 2000 | E | Obligatoire |
| `affiche_film` | Affiche du film (URL) | AN | 255 | E | Obligatoire, lien URL |
| `bandeannonce_film` | Clé YouTube de la bande-annonce | AN | 20 | E | Facultatif (certains films n'en ont pas) |

## GENRE — association Film–Genre : Appartenir

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_genre` | Numéro du genre | N | - | E | Identifiant, automatique |
| `nom_genre` | Nom du genre | A | 50 | E | Obligatoire, unique |

## PLATEFORME

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_plateforme` | Numéro de la plateforme | N | - | E | Identifiant, automatique |
| `id_tmdb_plateforme` | Identifiant TMDB de la plateforme | N | - | E | Obligatoire, unique (provider_id TMDB ; évite les doublons à l'import) |
| `nom_plateforme` | Nom de la plateforme | A | 50 | E | Obligatoire, unique |
| `logo_plateforme` | Logo de la plateforme (URL) | AN | 255 | E | Obligatoire, lien URL |

## Association Film–Plateforme : Être disponible

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `type_offre` | Type d'offre de la plateforme | ENUM | - | E | Obligatoire, valeurs : abonnement / location / achat ; fait partie de l'identifiant (une plateforme peut proposer location et achat pour un même film) |

## PERSONNE — associations Film–Personne : Jouer ; Réaliser

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_personne` | Numéro de la personne | N | - | E | Identifiant, automatique ; acteurs et réalisateurs réunis, le rôle est donné par les associations Jouer et Réaliser |
| `id_tmdb_personne` | Identifiant TMDB de la personne | N | - | E | Obligatoire, unique (réutilise la personne si elle est déjà importée) |
| `nom_personne` | Nom complet de la personne | A | 200 | E | Obligatoire ; champ name de TMDB enregistré tel quel (pas de découpage prénom / nom) |
| `image_personne` | Photo de la personne (URL) | AN | 255 | E | Facultatif, lien URL |

## MEMBRE

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_membre` | Numéro du membre | N | - | E | Identifiant, automatique |
| `pseudo_membre` | Pseudo du membre | AN | 50 | E | Obligatoire, unique (recherche de membres) |
| `nom_membre` | Nom du membre | A | 100 | E | Obligatoire |
| `prenom_membre` | Prénom du membre | A | 100 | E | Obligatoire |
| `email_membre` | Email du membre | AN | 255 | E | Obligatoire, unique, format email |
| `mdp_membre` | Mot de passe du membre (haché) | AN | 60 | E | Obligatoire, haché avec bcrypt |
| `avatar_membre` | Image du membre (URL) | AN | 255 | E | Facultatif, avatar par défaut si vide |
| `date_inscription_membre` | Date d'inscription du membre | D | - | E | Par défaut : date du jour |
| `biographie_membre` | Biographie du membre | A | 500 | E | Facultatif — V2 (profils enrichis) |

## ROLE — association Membre–Rôle : Affecter

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_role` | Numéro du rôle | N | - | E | Identifiant, automatique |
| `nom_role` | Nom du rôle | A | 20 | E | Obligatoire, unique ; valeurs : membre / administrateur (rôle « membre » attribué par défaut à l'inscription) |

## AVIS — associations Membre–Avis : Rédiger ; Avis–Film : Concerner

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_avis` | Numéro de l'avis | N | - | E | Identifiant, automatique ; un seul avis par membre et par film |
| `note_avis` | Note donnée au film | N | 2,1 | E | Obligatoire, de 0,5 à 5 par pas de 0,5 |
| `critique_avis` | Critique écrite | A | 2000 | E | Facultatif |
| `date_creation_avis` | Date de publication de l'avis | D | - | E | Par défaut : date du jour |
| `date_modification_avis` | Date de dernière modification | D | - | E | Facultatif, mise à jour à chaque modification |
| `masque_avis` | Avis masqué par un admin | B | - | E | Par défaut : faux (modération admin) |

## LISTE — association Membre–Liste : Appartient

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_liste` | Numéro de la liste | N | - | E | Identifiant, automatique |
| `nom_liste` | Nom de la liste | A | 100 | E | Obligatoire |
| `visibilite_liste` | Liste publique ou privée | B | - | E | Par défaut : publique |
| `par_defaut_liste` | Liste par défaut « À voir » | B | - | E | Par défaut : faux ; vrai pour la liste « À voir » créée à l'inscription (une seule par membre, ni renommable ni supprimable) |
| `date_creation_liste` | Date de création de la liste | D | - | E | Par défaut : date du jour |

## Association Liste–Film : Contenir

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `position_film_liste` | Position du film dans la liste | N | - | E | Obligatoire, entier ≥ 1 (permet de réordonner) |
| `date_ajout_liste` | Date d'ajout du film à la liste | D | - | E | Par défaut : date du jour |

## Association réflexive Membre–Membre : Suivre (rôles Suiveur / Suivi)

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `date_suivi` | Date de début du suivi | D | - | E | Par défaut : date du jour ; un membre ne peut pas se suivre lui-même |

## Association Membre–Film : Mettre en favori

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `date_ajout_favori` | Date d'ajout aux favoris | D | - | E | Par défaut : date du jour |

## Association Membre–Film : Podium

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `rang_podium` | Rang du film sur le podium | N | - | E | Obligatoire, 1 à 3, un seul film par rang |

## HISTORIQUE (journal de visionnage, V2) — associations Membre–Historique : Effectuer ; Historique–Film : Porter sur

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_historique` | Numéro du visionnage | N | - | E | Identifiant, automatique ; plusieurs visionnages possibles pour un même film |
| `date_visionnage` | Date à laquelle le film a été vu | D | - | E | Obligatoire |

## SIGNALEMENT — V2, associations Membre–Signalement : Envoyer ; Avis–Signalement : Recevoir

| Code | Désignation | Type | Taille | Nature | Contraintes / règles |
|---|---|---|---|---|---|
| `id_signalement` | Numéro du signalement | N | - | E | Identifiant, automatique |
| `motif_signalement` | Motif du signalement | A | 255 | E | Obligatoire |
| `date_signalement` | Date du signalement | D | - | E | Par défaut : date du jour |
| `statut_signalement` | Statut du signalement | ENUM | - | E | Par défaut : en attente ; valeurs : en attente / traité / classé sans suite |

## Notes

- Légende — Type : N = numérique, A = alphabétique, AN = alphanumérique, D = date, B = booléen (vrai/faux), ENUM = liste fermée de valeurs. Nature : E = élémentaire.
- Les lignes « Association … » correspondent aux associations du MCD : leurs attributs sont stockés sur le lien, pas sur les entités reliées.
- Les clés étrangères n'apparaissent pas dans le dictionnaire : elles seront déduites du MCD.

## Historique des changements

| Avant | Après | Pourquoi |
|---|---|---|
| note_film, avis_film, note_membre, avis_membre | Objet AVIS (note_avis, critique_avis, dates, masque_avis) | Un avis relie un membre ET un film ; un seul avis par membre et par film |
| genre_film, plateforme_film, acteur_film, realisateur_film, film_acteur, film_realisateur | Supprimés → liens du MCD (appartenir, être disponible, jouer, réaliser) | Plusieurs valeurs possibles : ce sont des associations, pas des attributs |
| playlist_membre | Objet LISTE + lien contenir (position, date d'ajout) | Un membre a plusieurs listes ; il faut pouvoir réordonner les films |
| abonement_membre | Lien suivre (date_suivi) | Un membre suit plusieurs membres |
| abones_membre, activite_membre | Supprimés | Valeurs calculées (nombre d'abonnés, fil d'activité) : on ne les stocke pas |
| favoris_membre, podium_membre, historique_membre | Liens Membre–Film (date_ajout_favori, rang_podium, date_visionnage) | Plusieurs films par membre ; à ajouter au cahier des charges |
| avis_signalement, membre_signalement | Supprimés → liens vers Avis et Membre ; ajout motif, date, statut | Ce sont des références ; il faut pouvoir traiter le signalement |
| ADMINISTRATEUR (id_admin, nom_admin, email_admin, mdp_admin, date_creation_admin) | Supprimé → entité ROLE (id_role, nom_role) + association Affecter | Un administrateur est un membre avec le rôle « administrateur » : une seule table pour la connexion |
| date_sortie_film : Obligatoire, unique | Obligatoire | Plusieurs films peuvent sortir le même jour |
| — | pseudo_membre, mdp_membre, id_tmdb_film, type_offre | Données nécessaires au MVP (recherche, connexion, TMDB, abonnement/location/achat) |
| note : 0 à 5 | 0,5 à 5 par pas de 0,5 | Conforme au cahier des charges |
| Images en type A, tailles 200 | URL en AN 255 ; résumé et critique en 2000 | Cohérence des types ; textes longs |
| image_membre, bandannonce_film obligatoires | Facultatifs | Avatar par défaut ; certains films n'ont pas de bande-annonce |
| nom_film, date_film, Résume, Falcultatif… | titre_film, date_sortie_film, fautes corrigées | Noms plus clairs, alignés sur le doc |
| nom_acteur + prenom_acteur, nom_realisateur + prenom_realisateur | nom_acteur, nom_realisateur (nom complet, A 200) | TMDB renvoie le nom complet dans un seul champ name ; le découpage prénom / nom n'est pas fiable (« Zendaya », « Guillermo del Toro ») |
| — | id_tmdb_acteur, id_tmdb_realisateur, id_tmdb_plateforme | Retrouver une personne ou une plateforme déjà importée au lieu de la créer en double |
| type_offre : attribut de l'association Être disponible | type_offre dans l'identifiant de l'association | Une plateforme peut proposer un même film en location et en achat |
| Historique : association Membre–Film (un seul visionnage par film) | Entité HISTORIQUE avec id_historique | Un membre doit pouvoir noter plusieurs visionnages du même film |
| — | Note moyenne de la semaine (films tendance) | Valeur calculée à partir de note_avis et date_creation_avis : on ne la stocke pas |
| — | par_defaut_liste (liste « À voir ») | Reconnaître la liste créée à l'inscription sans se fier à son nom, et empêcher de la renommer ou de la supprimer |
| ACTEUR et RÉALISATEUR : deux entités avec les mêmes attributs | Entité PERSONNE (id_personne, id_tmdb_personne, nom_personne, image_personne), reliée à FILM par Jouer et Réaliser | Une personne qui joue et réalise (ex. Clint Eastwood) n'est enregistrée qu'une seule fois |
| type_offre, statut_signalement : type A, taille 20 | Type ENUM (liste fermée de valeurs) | Les valeurs sont connues à l'avance : la base refuse toute autre valeur |
| id_film et id_tmdb_film : double identifiant non expliqué | Conservés tous les deux, rôle précisé | id_film est l'identifiant interne, utilisé par toutes les relations ; id_tmdb_film est la référence chez TMDB. Même principe pour PERSONNE et PLATEFORME |
