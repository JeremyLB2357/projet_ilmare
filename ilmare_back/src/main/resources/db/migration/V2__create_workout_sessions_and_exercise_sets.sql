-- Module musculation : séances et séries.
-- id et temp_id : voir le script V1.

CREATE TABLE workout_sessions (
    id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id text UNIQUE,
    -- date et heure de début (timestamptz : un instant précis, quel que soit le fuseau)
    date    timestamptz NOT NULL
);

CREATE TABLE exercise_sets (
    id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id            text UNIQUE,
    -- Pas de ON DELETE CASCADE : une séance qui contient des séries ne peut pas être supprimée
    workout_session_id bigint NOT NULL REFERENCES workout_sessions (id),
    exercise_id        bigint NOT NULL REFERENCES exercises (id),
    repetitions        integer NOT NULL CHECK (repetitions > 0),
    -- en kg, avec 2 décimales au plus
    weight             numeric(6, 2) NOT NULL CHECK (weight >= 0),
    -- repos choisi après la série, en secondes
    rest_time          integer NOT NULL CHECK (rest_time > 0),
    -- donne l'ordre des séries dans la séance
    created_at         timestamptz NOT NULL
);

CREATE INDEX exercise_sets_workout_session_id_index ON exercise_sets (workout_session_id);
CREATE INDEX exercise_sets_exercise_id_index ON exercise_sets (exercise_id);
