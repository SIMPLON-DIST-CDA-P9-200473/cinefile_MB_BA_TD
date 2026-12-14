-- Tests des règles de gestion (à lancer après 01 et 02)
-- tout est annulé à la fin avec le ROLLBACK
-- les résultats OK / ÉCHEC sont dans l'onglet Messages
SET search_path TO ban, public;
BEGIN;

-- 1. on doit avoir 5 tables
SELECT count(*) AS nb_tables_attendu_5
FROM information_schema.tables
WHERE table_schema = 'ban';

-- 2. quelques données de test
INSERT INTO commune VALUES ('33063', 'Bordeaux'), ('33281', 'Mérignac');
INSERT INTO desserte VALUES ('33063', '33000', 'BORDEAUX'), ('33281', '33700', 'MERIGNAC');
INSERT INTO voie (id_voie, nom_voie, code_insee, source_nom_voie)
VALUES ('33063_0365', 'Cours de l''Argonne', '33063', 'commune');
INSERT INTO adresse (id_adresse, numero, rep, id_voie, code_postal)
VALUES ('33063_0365_00003', 3, NULL, '33063_0365', '33000');
INSERT INTO position (id_adresse, type_position, source_position, lon, lat)
VALUES ('33063_0365_00003', 'entrée', 'commune', -0.573002, 44.830267),
       ('33063_0365_00003', 'bâtiment', 'commune', -0.572900, 44.830300);

-- 3. test des fonctions
SELECT libelle_adresse('33063_0365_00003') AS libelle;   -- 3 Cours de l'Argonne, 33000 Bordeaux
SELECT * FROM adresses_commune('angeot');

-- 4. ces requêtes doivent toutes être refusées
DO $$
DECLARE
    tests text[][] := ARRAY[
      ['code INSEE mal formé (CHECK)',
       $q$INSERT INTO commune VALUES ('9A', 'Test')$q$],
      ['code postal mal formé (trigger, qui passe avant le CHECK)',
       $q$INSERT INTO adresse (id_adresse, numero, id_voie, code_postal) VALUES ('33063_0365_00005', 5, '33063_0365', '3300')$q$],
      ['voie inexistante (clé étrangère)',
       $q$INSERT INTO adresse (id_adresse, numero, id_voie) VALUES ('x', 1, '33063_9999')$q$],
      ['voie dont la clé ne commence pas par le code INSEE (CHECK)',
       $q$INSERT INTO voie (id_voie, nom_voie, code_insee, source_nom_voie) VALUES ('33281_0001', 'Rue X', '33063', 'commune')$q$],
      ['source qui n''existe pas (CHECK)',
       $q$INSERT INTO voie (id_voie, nom_voie, code_insee, source_nom_voie) VALUES ('33063_0020', 'Rue Y', '33063', 'n_importe_quoi')$q$],
      ['doublon numéro + indice sur la même voie (UNIQUE)',
       $q$INSERT INTO adresse (id_adresse, numero, id_voie) VALUES ('33063_0365_00003_bis', 3, '33063_0365')$q$],
      ['code postal qui ne dessert pas la commune (trigger)',
       $q$INSERT INTO adresse (id_adresse, numero, id_voie, code_postal) VALUES ('33063_0365_00007', 7, '33063_0365', '33700')$q$],
      ['latitude hors limites (CHECK)',
       $q$INSERT INTO position (id_adresse, source_position, lon, lat) VALUES ('33063_0365_00003', 'commune', -0.57, 95)$q$],
      ['suppression d''une desserte encore utilisée (trigger)',
       $q$DELETE FROM desserte WHERE code_insee = '33063' AND code_postal = '33000'$q$]
    ];
    i int;
BEGIN
    FOR i IN 1 .. array_length(tests, 1) LOOP
        BEGIN
            EXECUTE tests[i][2];
            RAISE NOTICE 'ÉCHEC : % -> accepté alors qu''il devait être refusé', tests[i][1];
        EXCEPTION WHEN others THEN
            RAISE NOTICE 'OK : % -> refusé (%)', tests[i][1], SQLERRM;
        END;
    END LOOP;
END $$;

-- 5. ' BIS ' doit devenir 'bis'
INSERT INTO adresse (id_adresse, numero, rep, id_voie, code_postal)
VALUES ('33063_0365_00003_bis', 3, ' BIS ', '33063_0365', '33000');
SELECT numero, rep AS rep_attendu_bis FROM adresse WHERE id_adresse = '33063_0365_00003_bis';

-- 6. si on supprime l'adresse, ses positions partent aussi
DELETE FROM adresse WHERE id_adresse = '33063_0365_00003';
SELECT count(*) AS positions_attendu_0 FROM position;

ROLLBACK;
