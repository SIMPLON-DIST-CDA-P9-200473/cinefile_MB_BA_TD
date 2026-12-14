-- Triggers et fonctions
SET search_path TO ban, public;

-- 1. trigger sur adresse
-- on a besoin d'un trigger car un CHECK ne peut pas lire une autre table
CREATE OR REPLACE FUNCTION trg_adresse_coherence() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    v_insee char(5);
BEGIN
    -- rep en minuscules (' BIS ' -> 'bis')
    NEW.rep    := nullif(lower(btrim(NEW.rep)), '');
    NEW.nom_ld := nullif(btrim(NEW.nom_ld), '');

    SELECT code_insee INTO v_insee FROM voie WHERE id_voie = NEW.id_voie;

    -- le code postal doit desservir la commune (RG5)
    IF NEW.code_postal IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM desserte d
        WHERE d.code_insee = v_insee AND d.code_postal = NEW.code_postal
    ) THEN
        RAISE EXCEPTION 'Adresse % : le code postal % ne dessert pas la commune %',
            NEW.id_adresse, NEW.code_postal, v_insee
            USING ERRCODE = 'check_violation';
    END IF;

    -- date de mise à jour
    IF TG_OP = 'UPDATE' THEN
        NEW.date_maj := now();
    END IF;

    RETURN NEW;
END $$;

CREATE TRIGGER adresse_coherence
    BEFORE INSERT OR UPDATE ON adresse
    FOR EACH ROW EXECUTE FUNCTION trg_adresse_coherence();

-- 2. trigger sur desserte
-- empêche de supprimer un couple commune / CP encore utilisé par une adresse
CREATE OR REPLACE FUNCTION trg_desserte_protection() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM adresse a JOIN voie v ON v.id_voie = a.id_voie
        WHERE v.code_insee = OLD.code_insee AND a.code_postal = OLD.code_postal
    ) THEN
        RAISE EXCEPTION 'Desserte (% , %) encore utilisée par des adresses',
            OLD.code_insee, OLD.code_postal
            USING ERRCODE = 'foreign_key_violation';
    END IF;
    RETURN OLD;
END $$;

CREATE TRIGGER desserte_protection
    BEFORE DELETE OR UPDATE OF code_insee, code_postal ON desserte
    FOR EACH ROW EXECUTE FUNCTION trg_desserte_protection();

-- 3. fonctions

-- renvoie l'adresse complète, ex : 3 Cours de l'Argonne, 33000 Bordeaux
CREATE OR REPLACE FUNCTION libelle_adresse(p_id_adresse varchar)
RETURNS text LANGUAGE sql STABLE AS $$
    SELECT concat_ws(' ', a.numero::text, a.rep, v.nom_voie)
           || ', ' || concat_ws(' ', a.code_postal, c.nom_commune)
    FROM adresse a
    JOIN voie v    ON v.id_voie = a.id_voie
    JOIN commune c ON c.code_insee = v.code_insee
    WHERE a.id_adresse = p_id_adresse
$$;

-- liste des adresses d'une commune (par nom ou code INSEE)
CREATE OR REPLACE FUNCTION adresses_commune(p_commune text)
RETURNS TABLE (id_adresse varchar, numero integer, rep varchar,
               nom_voie varchar, code_postal char(5), nom_commune varchar)
LANGUAGE sql STABLE AS $$
    SELECT a.id_adresse, a.numero, a.rep, v.nom_voie, a.code_postal, c.nom_commune
    FROM commune c
    JOIN voie v    ON v.code_insee = c.code_insee
    JOIN adresse a ON a.id_voie = v.id_voie
    WHERE c.code_insee = p_commune OR lower(c.nom_commune) = lower(p_commune)
    ORDER BY v.nom_voie, a.numero, a.rep NULLS FIRST
$$;
