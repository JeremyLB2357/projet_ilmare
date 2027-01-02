-- Module musculation : groupes musculaires et exercices.
-- Flyway exécute ce script une seule fois. Il ne faut plus le modifier ensuite :
-- pour changer une table, on ajoute un script V2, V3...

-- id : identifiant définitif, attribué par PostgreSQL.
-- temp_id : identifiant donné par le téléphone, ou « default_... » pour les exercices
-- par défaut ; null si la ligne a été créée sur le PC.
CREATE TABLE muscle_groups (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id       text UNIQUE,
    name          text NOT NULL,
    -- jour de préférence, comme en JavaScript : 0 = dimanche ... 6 = samedi
    preferred_day integer CHECK (preferred_day BETWEEN 0 AND 6)
);

CREATE TABLE exercises (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id         text UNIQUE,
    name            text NOT NULL,
    muscle_group_id bigint NOT NULL REFERENCES muscle_groups (id),
    min_sets        integer NOT NULL CHECK (min_sets > 0),
    -- temps de repos proposés, en secondes
    rest_times      integer[] NOT NULL
);

-- PostgreSQL ne crée pas d'index sur les clés étrangères
CREATE INDEX exercises_muscle_group_id_index ON exercises (muscle_group_id);
