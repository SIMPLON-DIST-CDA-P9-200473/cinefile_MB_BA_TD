-- Migration vers le modèle v3 (docs/merise/04-mpd.md).
-- Les anciennes tables (noms en PascalCase, acteur/realisateur séparés) sont
-- supprimées puis recréées selon le MPD. Aucune donnée réelle n'existait encore.

-- ─── Suppression de l'ancien schéma ─────────────────────────────────────────
DROP TABLE IF EXISTS "Podium", "Favori", "Suivre", "Historique", "EtreDisponible",
  "Appartenir", "Signalement", "Avis", "FilmRealisateur", "FilmActeur",
  "Realisateur", "Acteur", "Contenir", "Liste", "Plateforme", "Genre", "Film",
  "Membre", "Role" CASCADE;


-- CreateEnum
CREATE TYPE "type_offre" AS ENUM ('abonnement', 'location', 'achat');

-- CreateEnum
CREATE TYPE "statut_signalement" AS ENUM ('en attente', 'traité', 'classé sans suite');

-- CreateTable
CREATE TABLE "role" (
    "id_role" INTEGER GENERATED ALWAYS AS IDENTITY,
    "nom_role" VARCHAR(20) NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id_role")
);

-- CreateTable
CREATE TABLE "genre" (
    "id_genre" INTEGER GENERATED ALWAYS AS IDENTITY,
    "nom_genre" VARCHAR(50) NOT NULL,

    CONSTRAINT "genre_pkey" PRIMARY KEY ("id_genre")
);

-- CreateTable
CREATE TABLE "plateforme" (
    "id_plateforme" INTEGER GENERATED ALWAYS AS IDENTITY,
    "id_tmdb_plateforme" INTEGER NOT NULL,
    "nom_plateforme" VARCHAR(50) NOT NULL,
    "logo_plateforme" VARCHAR(255) NOT NULL,

    CONSTRAINT "plateforme_pkey" PRIMARY KEY ("id_plateforme")
);

-- CreateTable
CREATE TABLE "personne" (
    "id_personne" INTEGER GENERATED ALWAYS AS IDENTITY,
    "id_tmdb_personne" INTEGER NOT NULL,
    "nom_personne" VARCHAR(200) NOT NULL,
    "image_personne" VARCHAR(255),

    CONSTRAINT "personne_pkey" PRIMARY KEY ("id_personne")
);

-- CreateTable
CREATE TABLE "film" (
    "id_film" INTEGER GENERATED ALWAYS AS IDENTITY,
    "id_tmdb_film" INTEGER NOT NULL,
    "titre_film" VARCHAR(100) NOT NULL,
    "date_sortie_film" DATE NOT NULL,
    "resume_film" VARCHAR(2000) NOT NULL,
    "bandeannonce_film" VARCHAR(20),
    "affiche_film" VARCHAR(255) NOT NULL,

    CONSTRAINT "film_pkey" PRIMARY KEY ("id_film")
);

-- CreateTable
CREATE TABLE "membre" (
    "id_membre" INTEGER GENERATED ALWAYS AS IDENTITY,
    "pseudo_membre" VARCHAR(50) NOT NULL,
    "nom_membre" VARCHAR(100) NOT NULL,
    "prenom_membre" VARCHAR(100) NOT NULL,
    "email_membre" VARCHAR(255) NOT NULL,
    "mdp_membre" CHAR(60) NOT NULL,
    "avatar_membre" VARCHAR(255),
    "date_inscription_membre" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "biographie_membre" VARCHAR(500),
    "id_role" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "membre_pkey" PRIMARY KEY ("id_membre")
);

-- CreateTable
CREATE TABLE "avis" (
    "id_avis" INTEGER GENERATED ALWAYS AS IDENTITY,
    "note_avis" DECIMAL(2,1) NOT NULL,
    "critique_avis" VARCHAR(2000),
    "date_creation_avis" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_modification_avis" TIMESTAMP(3),
    "masque_avis" BOOLEAN NOT NULL DEFAULT false,
    "id_membre" INTEGER NOT NULL,
    "id_film" INTEGER NOT NULL,

    CONSTRAINT "avis_pkey" PRIMARY KEY ("id_avis")
);

-- CreateTable
CREATE TABLE "liste" (
    "id_liste" INTEGER GENERATED ALWAYS AS IDENTITY,
    "nom_liste" VARCHAR(100) NOT NULL,
    "visibilite_liste" BOOLEAN NOT NULL DEFAULT true,
    "par_defaut_liste" BOOLEAN NOT NULL DEFAULT false,
    "date_creation_liste" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_membre" INTEGER NOT NULL,

    CONSTRAINT "liste_pkey" PRIMARY KEY ("id_liste")
);

-- CreateTable
CREATE TABLE "signalement" (
    "id_signalement" INTEGER GENERATED ALWAYS AS IDENTITY,
    "motif_signalement" VARCHAR(255) NOT NULL,
    "date_signalement" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statut_signalement" "statut_signalement" NOT NULL DEFAULT 'en attente',
    "id_avis" INTEGER NOT NULL,
    "id_membre" INTEGER NOT NULL,

    CONSTRAINT "signalement_pkey" PRIMARY KEY ("id_signalement")
);

-- CreateTable
CREATE TABLE "historique" (
    "id_historique" INTEGER GENERATED ALWAYS AS IDENTITY,
    "date_visionnage" DATE NOT NULL,
    "id_membre" INTEGER NOT NULL,
    "id_film" INTEGER NOT NULL,

    CONSTRAINT "historique_pkey" PRIMARY KEY ("id_historique")
);

-- CreateTable
CREATE TABLE "appartenir" (
    "id_film" INTEGER NOT NULL,
    "id_genre" INTEGER NOT NULL,

    CONSTRAINT "appartenir_pkey" PRIMARY KEY ("id_film","id_genre")
);

-- CreateTable
CREATE TABLE "etre_disponible" (
    "id_film" INTEGER NOT NULL,
    "id_plateforme" INTEGER NOT NULL,
    "type_offre" "type_offre" NOT NULL,

    CONSTRAINT "etre_disponible_pkey" PRIMARY KEY ("id_film","id_plateforme","type_offre")
);

-- CreateTable
CREATE TABLE "jouer" (
    "id_film" INTEGER NOT NULL,
    "id_personne" INTEGER NOT NULL,

    CONSTRAINT "jouer_pkey" PRIMARY KEY ("id_film","id_personne")
);

-- CreateTable
CREATE TABLE "realiser" (
    "id_film" INTEGER NOT NULL,
    "id_personne" INTEGER NOT NULL,

    CONSTRAINT "realiser_pkey" PRIMARY KEY ("id_film","id_personne")
);

-- CreateTable
CREATE TABLE "contenir" (
    "id_liste" INTEGER NOT NULL,
    "id_film" INTEGER NOT NULL,
    "position_film_liste" INTEGER NOT NULL,
    "date_ajout_liste" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contenir_pkey" PRIMARY KEY ("id_liste","id_film")
);

-- CreateTable
CREATE TABLE "suivre" (
    "id_membre_suiveur" INTEGER NOT NULL,
    "id_membre_suivi" INTEGER NOT NULL,
    "date_suivi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "suivre_pkey" PRIMARY KEY ("id_membre_suiveur","id_membre_suivi")
);

-- CreateTable
CREATE TABLE "mettre_en_favori" (
    "id_membre" INTEGER NOT NULL,
    "id_film" INTEGER NOT NULL,
    "date_ajout_favori" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mettre_en_favori_pkey" PRIMARY KEY ("id_membre","id_film")
);

-- CreateTable
CREATE TABLE "podium" (
    "id_membre" INTEGER NOT NULL,
    "id_film" INTEGER NOT NULL,
    "rang_podium" SMALLINT NOT NULL,

    CONSTRAINT "podium_pkey" PRIMARY KEY ("id_membre","id_film")
);

-- CreateIndex
CREATE UNIQUE INDEX "role_nom_role_key" ON "role"("nom_role");

-- CreateIndex
CREATE UNIQUE INDEX "genre_nom_genre_key" ON "genre"("nom_genre");

-- CreateIndex
CREATE UNIQUE INDEX "plateforme_id_tmdb_plateforme_key" ON "plateforme"("id_tmdb_plateforme");

-- CreateIndex
CREATE UNIQUE INDEX "plateforme_nom_plateforme_key" ON "plateforme"("nom_plateforme");

-- CreateIndex
CREATE UNIQUE INDEX "personne_id_tmdb_personne_key" ON "personne"("id_tmdb_personne");

-- CreateIndex
CREATE UNIQUE INDEX "film_id_tmdb_film_key" ON "film"("id_tmdb_film");

-- CreateIndex
CREATE UNIQUE INDEX "membre_pseudo_membre_key" ON "membre"("pseudo_membre");

-- CreateIndex
CREATE UNIQUE INDEX "membre_email_membre_key" ON "membre"("email_membre");

-- CreateIndex
CREATE UNIQUE INDEX "avis_id_membre_id_film_key" ON "avis"("id_membre", "id_film");

-- CreateIndex
CREATE UNIQUE INDEX "signalement_id_membre_id_avis_key" ON "signalement"("id_membre", "id_avis");

-- CreateIndex
CREATE UNIQUE INDEX "contenir_id_liste_position_film_liste_key" ON "contenir"("id_liste", "position_film_liste");

-- CreateIndex
CREATE UNIQUE INDEX "podium_id_membre_rang_podium_key" ON "podium"("id_membre", "rang_podium");

-- AddForeignKey
ALTER TABLE "membre" ADD CONSTRAINT "membre_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "role"("id_role") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avis" ADD CONSTRAINT "avis_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avis" ADD CONSTRAINT "avis_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liste" ADD CONSTRAINT "liste_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signalement" ADD CONSTRAINT "signalement_id_avis_fkey" FOREIGN KEY ("id_avis") REFERENCES "avis"("id_avis") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signalement" ADD CONSTRAINT "signalement_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique" ADD CONSTRAINT "historique_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique" ADD CONSTRAINT "historique_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appartenir" ADD CONSTRAINT "appartenir_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appartenir" ADD CONSTRAINT "appartenir_id_genre_fkey" FOREIGN KEY ("id_genre") REFERENCES "genre"("id_genre") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etre_disponible" ADD CONSTRAINT "etre_disponible_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etre_disponible" ADD CONSTRAINT "etre_disponible_id_plateforme_fkey" FOREIGN KEY ("id_plateforme") REFERENCES "plateforme"("id_plateforme") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jouer" ADD CONSTRAINT "jouer_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jouer" ADD CONSTRAINT "jouer_id_personne_fkey" FOREIGN KEY ("id_personne") REFERENCES "personne"("id_personne") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "realiser" ADD CONSTRAINT "realiser_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "realiser" ADD CONSTRAINT "realiser_id_personne_fkey" FOREIGN KEY ("id_personne") REFERENCES "personne"("id_personne") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contenir" ADD CONSTRAINT "contenir_id_liste_fkey" FOREIGN KEY ("id_liste") REFERENCES "liste"("id_liste") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contenir" ADD CONSTRAINT "contenir_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suivre" ADD CONSTRAINT "suivre_id_membre_suiveur_fkey" FOREIGN KEY ("id_membre_suiveur") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suivre" ADD CONSTRAINT "suivre_id_membre_suivi_fkey" FOREIGN KEY ("id_membre_suivi") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mettre_en_favori" ADD CONSTRAINT "mettre_en_favori_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mettre_en_favori" ADD CONSTRAINT "mettre_en_favori_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "podium" ADD CONSTRAINT "podium_id_membre_fkey" FOREIGN KEY ("id_membre") REFERENCES "membre"("id_membre") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "podium" ADD CONSTRAINT "podium_id_film_fkey" FOREIGN KEY ("id_film") REFERENCES "film"("id_film") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ─── Contraintes non exprimables dans schema.prisma ─────────────────────────

-- Note de 0,5 à 5 par pas de 0,5
ALTER TABLE "avis" ADD CONSTRAINT "avis_note_check"
  CHECK ("note_avis" BETWEEN 0.5 AND 5 AND "note_avis" * 2 = TRUNC("note_avis" * 2));

-- Position dans une liste : entier ≥ 1
ALTER TABLE "contenir" ADD CONSTRAINT "contenir_position_check" CHECK ("position_film_liste" >= 1);

-- Un membre ne peut pas se suivre lui-même (POST /membres/{id}/abonnement → 400)
ALTER TABLE "suivre" ADD CONSTRAINT "suivre_pas_soi_meme_check" CHECK ("id_membre_suiveur" <> "id_membre_suivi");

-- Podium : rang de 1 à 3
ALTER TABLE "podium" ADD CONSTRAINT "podium_rang_check" CHECK ("rang_podium" BETWEEN 1 AND 3);

-- Une seule liste par défaut (« À voir ») par membre
CREATE UNIQUE INDEX "liste_une_par_defaut_par_membre_key" ON "liste"("id_membre") WHERE "par_defaut_liste" = true;

-- ─── Données de référence ───────────────────────────────────────────────────
-- Ordre important : membre.id_role a DEFAULT 1, qui doit être le rôle « membre ».
INSERT INTO "role" ("nom_role") VALUES ('membre'), ('administrateur');
