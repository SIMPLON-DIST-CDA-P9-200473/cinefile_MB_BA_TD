-- Création des tables (schéma ban)
-- on supprime et on recrée le schéma à chaque fois

DROP SCHEMA IF EXISTS ban CASCADE;
CREATE SCHEMA ban;
SET search_path TO ban, public;

-- communes
CREATE TABLE commune (
    code_insee   char(5)      PRIMARY KEY,
    nom_commune  varchar(100) NOT NULL,
    -- 2A / 2B pour la Corse
    CONSTRAINT ck_commune_code_insee CHECK (code_insee ~ '^[0-9][0-9AB][0-9]{3}$')
);
COMMENT ON TABLE commune IS 'Commune actuelle, identifiée par son code officiel géographique INSEE.';

-- association commune / code postal
CREATE TABLE desserte (
    code_insee           char(5)      NOT NULL REFERENCES commune (code_insee),
    code_postal          char(5)      NOT NULL,
    libelle_acheminement varchar(100) NOT NULL,
    PRIMARY KEY (code_insee, code_postal),
    CONSTRAINT ck_desserte_code_postal CHECK (code_postal ~ '^[0-9]{5}$')
);
COMMENT ON TABLE desserte IS 'Association N-N commune / code postal. Le libellé d''acheminement dépend du couple.';

-- voies
CREATE TABLE voie (
    id_voie         varchar(20)  PRIMARY KEY,           -- ex : 33063_0365
    id_fantoir      varchar(10)  UNIQUE,                -- peut être vide
    nom_voie        varchar(200) NOT NULL,
    nom_afnor       varchar(100),
    code_insee      char(5)      NOT NULL REFERENCES commune (code_insee),
    source_nom_voie varchar(20)  NOT NULL DEFAULT 'inconnue',
    -- l'id de la voie commence par le code INSEE
    CONSTRAINT ck_voie_prefixe_insee CHECK (left(id_voie, 5) = code_insee),
    CONSTRAINT ck_voie_source CHECK (source_nom_voie IN ('commune', 'cadastre', 'arcep', 'inconnue'))
);
COMMENT ON TABLE voie IS 'Voie ou lieu-dit adressé d''une commune.';

-- adresses
CREATE TABLE adresse (
    id_adresse            varchar(40)  PRIMARY KEY,
    numero                integer      NOT NULL,
    rep                   varchar(20),                   -- bis, ter...
    nom_ld                varchar(200),                  -- lieu-dit
    certification_commune boolean      NOT NULL DEFAULT false,
    id_voie               varchar(20)  NOT NULL REFERENCES voie (id_voie),
    code_postal           char(5),                       -- peut être vide
    date_maj              timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT ck_adresse_numero      CHECK (numero BETWEEN 0 AND 99999),
    CONSTRAINT ck_adresse_code_postal CHECK (code_postal ~ '^[0-9]{5}$'),
    -- pas deux fois le même numéro + rep sur une voie
    CONSTRAINT uq_adresse_voie_numero_rep UNIQUE NULLS NOT DISTINCT (id_voie, numero, rep)
);
COMMENT ON TABLE adresse IS 'Adresse postale : numéro (+ indice) sur une voie.';
COMMENT ON COLUMN adresse.code_postal IS 'Cohérence (commune de la voie, code postal) contrôlée par trigger contre la table desserte.';

-- positions (une adresse peut en avoir plusieurs)
CREATE TABLE position (
    id_position        bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_adresse         varchar(40)  NOT NULL REFERENCES adresse (id_adresse) ON DELETE CASCADE,
    type_position      varchar(30),             -- entrée, bâtiment, segment...
    source_position    varchar(20)  NOT NULL DEFAULT 'inconnue',
    lon                numeric(9,6) NOT NULL,   -- WGS84
    lat                numeric(8,6) NOT NULL,
    x                  numeric(10,2),           -- Lambert 93
    y                  numeric(10,2),
    CONSTRAINT ck_position_lon CHECK (lon BETWEEN -180 AND 180),
    CONSTRAINT ck_position_lat CHECK (lat BETWEEN -90 AND 90),
    CONSTRAINT ck_position_source CHECK (source_position IN ('commune', 'cadastre', 'arcep', 'inconnue'))
);
COMMENT ON TABLE position IS 'Point géographique d''une adresse (une adresse peut en avoir plusieurs : entrée, bâtiment…).';

-- index sur les clés étrangères (postgres ne les crée pas tout seul)
CREATE INDEX ix_desserte_code_postal   ON desserte (code_postal);
CREATE INDEX ix_voie_code_insee        ON voie (code_insee);
CREATE INDEX ix_adresse_code_postal    ON adresse (code_postal);
CREATE INDEX ix_position_adresse       ON position (id_adresse);

-- pour chercher une commune par son nom
CREATE INDEX ix_commune_nom_lower ON commune (lower(nom_commune));

-- index pour les recherches LIKE '%mot%' sur le nom de voie (si pg_trgm est dispo)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_trgm') THEN
        CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;
        EXECUTE 'CREATE INDEX ix_voie_nom_trgm ON ban.voie USING gin (lower(nom_voie) public.gin_trgm_ops)';
    ELSE
        RAISE NOTICE 'pg_trgm indisponible : index trigramme non créé';
    END IF;
END $$;
