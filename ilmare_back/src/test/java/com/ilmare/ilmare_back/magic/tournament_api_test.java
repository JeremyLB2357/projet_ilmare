package com.ilmare.ilmare_back.magic;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ilmare.ilmare_back.shared.api_test_base;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

// Teste l'API de Magic : decks, tournois et rondes
class tournament_api_test extends api_test_base {

    private long tournament_id;

    @BeforeEach
    void create_test_tournament() throws Exception {
        tournament_id = create_row("/api/tournaments", tournament_json("Tournoi A", "2027-01-05", "Legacy", "Delver"));
    }

    @Test
    void lists_tournaments_from_newest_to_oldest() throws Exception {
        create_row("/api/tournaments", tournament_json("Tournoi B", "2027-01-12", "Duel Commander", "Yoshimaru"));
        create_row("/api/tournaments", tournament_json("Tournoi C", "2026-12-20", "Legacy", "Lands"));
        reload_from_database();

        mock_mvc.perform(get("/api/tournaments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Tournoi B", "Tournoi A", "Tournoi C")))
                .andExpect(jsonPath("$[0].date").value("2027-01-12"))
                .andExpect(jsonPath("$[0].deck_name").value("Yoshimaru"));
        mock_mvc.perform(get("/api/tournaments/999999")).andExpect(status().isNotFound());
    }

    @Test
    void reuses_known_deck_whatever_the_case() throws Exception {
        create_row("/api/rounds", round_json("swiss", " DELVER ", 2, 1));
        create_row("/api/rounds", round_json("swiss", "Lands", 0, 2));
        create_row("/api/tournaments", tournament_json("Tournoi B", "2027-01-12", "Duel Commander", "Delver"));

        mock_mvc.perform(get("/api/decks?format=Legacy"))
                .andExpect(jsonPath("$[*].name", contains("Delver", "Lands")));
        mock_mvc.perform(get("/api/decks?format=Duel Commander"))
                .andExpect(jsonPath("$[*].name", contains("Delver")));
    }

    @Test
    void locks_format_after_first_round() throws Exception {
        String url = "/api/tournaments/" + tournament_id;
        send(put(url), tournament_json("Renommé", "2027-01-06", "Duel Commander", "Yoshimaru"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Renommé"))
                .andExpect(jsonPath("$.deck_name").value("Yoshimaru"));
        create_row("/api/rounds", round_json("swiss", "Lands", 2, 0));

        send(put(url), tournament_json("Renommé", "2027-01-06", "Legacy", "Delver"))
                .andExpect(status().isBadRequest());
        send(put(url), tournament_json("Autre nom", "2027-01-06", "Duel Commander", "Yoshimaru"))
                .andExpect(status().isOk());
    }

    @Test
    void numbers_rounds_and_closes_gaps() throws Exception {
        create_row("/api/rounds", round_json("swiss", "Lands", 2, 0));
        long second_id = create_row("/api/rounds", round_json("swiss", "Storm", 2, 1));
        create_row("/api/rounds", round_json("swiss", "Painter", 1, 2));
        check_numbers(1, 2, 3);

        // La ronde 2 était en fait un quart de finale : la ronde 3 devient la 2
        send(put("/api/rounds/" + second_id), round_json("quarterfinal", "Storm", 2, 1)).andExpect(status().isOk());
        check_numbers(1, null, 2);

        // Retour en ronde normale : elle prend le numéro suivant, et le garde ensuite
        send(put("/api/rounds/" + second_id), round_json("swiss", "Storm", 2, 1)).andExpect(status().isOk());
        send(put("/api/rounds/" + second_id), round_json("swiss", "Storm", 2, 0)).andExpect(status().isOk());
        check_numbers(1, 3, 2);
    }

    @Test
    void bye_has_no_opponent_and_counts_as_win() throws Exception {
        long id = create_row("/api/rounds", """
                {'tournament_id': %d, 'phase': 'swiss', 'is_bye': true, 'opponent_name': 'Lands',
                 'is_first_player': true, 'games_won': 0, 'games_lost': 0, 'games_drawn': 0}
                """.formatted(tournament_id));
        reload_from_database();
        mock_mvc.perform(get("/api/rounds"))
                .andExpect(jsonPath("$[0].opponent_name").value(nullValue()))
                .andExpect(jsonPath("$[0].is_first_player").value(nullValue()))
                .andExpect(jsonPath("$[0].games_won").value(2))
                .andExpect(jsonPath("$[0].note").value(""));

        // Saisie corrigée : c'était un quart de finale
        send(put("/api/rounds/" + id), round_json("quarterfinal", "Storm", 2, 1)).andExpect(status().isOk());
        reload_from_database();
        mock_mvc.perform(get("/api/rounds"))
                .andExpect(jsonPath("$[0].is_bye").value(false))
                .andExpect(jsonPath("$[0].opponent_name").value("Storm"));
    }

    @Test
    void refuses_invalid_rounds() throws Exception {
        create_row("/api/rounds", round_json("quarterfinal", "Lands", 2, 0));
        check_refused(round_json("quarterfinal", "Storm", 2, 0), "Cette étape de la phase finale est déjà saisie.");
        check_refused(round_json("semifinal", "Storm", 1, 1), "En phase finale, il faut un adversaire et un vainqueur.");
        check_refused(round_json("swiss", " ", 2, 0), "Le deck adverse est obligatoire.");
        check_refused(round_json("demi", "Storm", 2, 0), "Cette étape de tournoi n'existe pas.");
        check_refused(round_json("swiss", "Storm", 3, 0), "Le score n'est pas valable.");
        send(post("/api/tournaments"), tournament_json("X", "2027-01-05", "Vintage", "Delver"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Ce format n'existe pas."));
    }

    // ---------- Outils des tests ----------

    private String tournament_json(String name, String date, String format, String deck_name) {
        return "{'name': '%s', 'date': '%s', 'format': '%s', 'deck_name': '%s'}"
                .formatted(name, date, format, deck_name);
    }

    private String round_json(String phase, String opponent_name, int games_won, int games_lost) {
        return """
                {'tournament_id': %d, 'phase': '%s', 'opponent_name': '%s', 'is_bye': false,
                 'is_first_player': true, 'games_won': %d, 'games_lost': %d, 'games_drawn': 0, 'note': 'RAS'}
                """.formatted(tournament_id, phase, opponent_name, games_won, games_lost);
    }

    private void check_refused(String json, String message) throws Exception {
        send(post("/api/rounds"), json)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(message));
    }

    // Vérifie les numéros des rondes du tournoi, dans l'ordre de leur création
    private void check_numbers(Integer... expected_numbers) throws Exception {
        reload_from_database();
        mock_mvc.perform(get("/api/rounds?tournament_id=" + tournament_id))
                .andExpect(jsonPath("$[*].number", contains(expected_numbers)));
    }
}
