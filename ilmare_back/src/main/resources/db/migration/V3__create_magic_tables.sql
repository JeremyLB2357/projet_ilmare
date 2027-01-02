-- Module Magic : decks, tournois et rondes.
-- id et temp_id : voir le script V1.

CREATE TABLE decks (
    id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id text UNIQUE,
    name    text NOT NULL,
    format  text NOT NULL
);

-- Un nom de deck est unique dans son format, sans tenir compte des majuscules
CREATE UNIQUE INDEX decks_format_name_index ON decks (format, lower(name));

CREATE TABLE tournaments (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id    text UNIQUE,
    name       text NOT NULL,
    date       date NOT NULL,
    format     text NOT NULL,
    -- deck joué
    deck_id    bigint NOT NULL REFERENCES decks (id),
    -- départage deux tournois du même jour
    created_at timestamptz NOT NULL
);

CREATE TABLE rounds (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temp_id          text UNIQUE,
    tournament_id    bigint NOT NULL REFERENCES tournaments (id),
    phase            text NOT NULL CHECK (phase IN ('swiss', 'quarterfinal', 'semifinal', 'final')),
    -- numéro de la ronde, null en phase finale
    number           integer,
    -- deck adverse, null si bye (ronde sans adversaire)
    opponent_deck_id bigint REFERENCES decks (id),
    is_bye           boolean NOT NULL,
    -- vrai si je commence la 1re manche, null si non renseigné
    is_first_player  boolean,
    games_won        integer NOT NULL CHECK (games_won BETWEEN 0 AND 2),
    games_lost       integer NOT NULL CHECK (games_lost BETWEEN 0 AND 2),
    games_drawn      integer NOT NULL CHECK (games_drawn >= 0),
    note             text NOT NULL,
    CONSTRAINT rounds_number_check CHECK ((phase = 'swiss') = (number IS NOT NULL)),
    CONSTRAINT rounds_opponent_check CHECK (is_bye = (opponent_deck_id IS NULL)),
    -- en phase finale, il y a un adversaire et un vainqueur
    CONSTRAINT rounds_final_phase_check CHECK (phase = 'swiss' OR (NOT is_bye AND games_won <> games_lost))
);

CREATE INDEX tournaments_deck_id_index ON tournaments (deck_id);
CREATE INDEX rounds_tournament_id_index ON rounds (tournament_id);
CREATE INDEX rounds_opponent_deck_id_index ON rounds (opponent_deck_id);
-- Un tournoi a au plus un quart, une demie et une finale
CREATE UNIQUE INDEX rounds_final_phase_index ON rounds (tournament_id, phase) WHERE phase <> 'swiss';
