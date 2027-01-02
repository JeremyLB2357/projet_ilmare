package com.ilmare.ilmare_back.workout;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ilmare.ilmare_back.shared.api_test_base;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

// Teste l'API des séances et des séries
class workout_session_api_test extends api_test_base {

    private long squat_id;
    private long lunge_id;
    private long session_id;

    // Exécuté avant chaque test : deux exercices et une séance
    @BeforeEach
    void create_test_data() throws Exception {
        long group_id = create_row("/api/muscle_groups", "{'name': 'Jambes'}");
        String exercise_json = "{'name': '%s', 'muscle_group_id': %d, 'min_sets': 3, 'rest_times': [60]}";
        squat_id = create_row("/api/exercises", exercise_json.formatted("Squat", group_id));
        lunge_id = create_row("/api/exercises", exercise_json.formatted("Fentes", group_id));
        session_id = create_session("2027-01-02T10:00:00.000Z");
    }

    @Test
    void lists_sessions_from_newest_to_oldest() throws Exception {
        create_session("2027-01-09T14:30:15.250Z");
        create_session("2026-12-28T19:00:00.000Z");
        reload_from_database();

        mock_mvc.perform(get("/api/workout_sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].date", contains(
                        "2027-01-09T14:30:15.250Z", "2027-01-02T10:00:00Z", "2026-12-28T19:00:00Z")));
        mock_mvc.perform(get("/api/workout_sessions/" + session_id))
                .andExpect(jsonPath("$.date").value("2027-01-02T10:00:00Z"));
    }

    @Test
    void filters_sets_and_keeps_creation_order() throws Exception {
        long other_session_id = create_session("2027-01-09T10:00:00.000Z");
        // La deuxième série est envoyée avant la première
        long second_id = create_set(session_id, squat_id, "2027-01-02T10:05:00.000Z");
        long first_id = create_set(session_id, squat_id, "2027-01-02T10:01:00.000Z");
        long lunge_set_id = create_set(session_id, lunge_id, "2027-01-02T10:10:00.000Z");
        long later_id = create_set(other_session_id, squat_id, "2027-01-09T10:01:00.000Z");
        reload_from_database();

        check_set_ids("?workout_session_id=" + session_id, first_id, second_id, lunge_set_id);
        check_set_ids("?exercise_id=" + squat_id, first_id, second_id, later_id);
        check_set_ids("?workout_session_id=" + session_id + "&exercise_id=" + squat_id, first_id, second_id);
        check_set_ids("", first_id, second_id, lunge_set_id, later_id);
    }

    @Test
    void corrects_only_repetitions_and_weight() throws Exception {
        long id = create_set(session_id, squat_id, "2027-01-02T10:01:00.000Z");

        send(patch("/api/exercise_sets/" + id), "{'repetitions': 8, 'weight': 42.5, 'rest_time': 999}")
                .andExpect(status().isOk());
        reload_from_database();

        mock_mvc.perform(get("/api/exercise_sets"))
                .andExpect(jsonPath("$[0].repetitions").value(8))
                .andExpect(jsonPath("$[0].weight").value(42.5))
                .andExpect(jsonPath("$[0].rest_time").value(60))
                .andExpect(jsonPath("$[0].created_at").value("2027-01-02T10:01:00Z"));
    }

    @Test
    void sets_creation_time_when_missing() throws Exception {
        send(post("/api/exercise_sets"), set_json(session_id, squat_id, "null"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.created_at").isNotEmpty());
    }

    @Test
    void deletes_session_only_when_empty() throws Exception {
        long set_id = create_set(session_id, squat_id, "2027-01-02T10:01:00.000Z");
        mock_mvc.perform(delete("/api/workout_sessions/" + session_id)).andExpect(status().isBadRequest());

        mock_mvc.perform(delete("/api/exercise_sets/" + set_id)).andExpect(status().isNoContent());
        mock_mvc.perform(delete("/api/workout_sessions/" + session_id)).andExpect(status().isNoContent());
        reload_from_database();

        mock_mvc.perform(get("/api/workout_sessions")).andExpect(jsonPath("$.length()").value(0));
        mock_mvc.perform(get("/api/workout_sessions/" + session_id)).andExpect(status().isNotFound());
        mock_mvc.perform(delete("/api/exercise_sets/" + set_id)).andExpect(status().isNotFound());
    }

    @Test
    void refuses_invalid_sets() throws Exception {
        send(post("/api/exercise_sets"), set_json(999999, squat_id, "null"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("La séance de cette série n'existe pas."));
        send(post("/api/exercise_sets"), set_json(session_id, 999999, "null"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("L'exercice de cette série n'existe pas."));
        long id = create_set(session_id, squat_id, "2027-01-02T10:01:00.000Z");
        for (String values : new String[] {
                "'repetitions': 0, 'weight': 40", "'repetitions': 5, 'weight': -1",
                "'repetitions': 5, 'weight': 40.125", "'repetitions': 5"}) {
            send(patch("/api/exercise_sets/" + id), "{" + values + "}").andExpect(status().isBadRequest());
        }
        send(post("/api/workout_sessions"), "{}").andExpect(status().isBadRequest());
    }

    // ---------- Outils des tests ----------

    private long create_session(String date) throws Exception {
        return create_row("/api/workout_sessions", "{'date': '%s'}".formatted(date));
    }

    private long create_set(long workout_session_id, long exercise_id, String created_at) throws Exception {
        return create_row(
                "/api/exercise_sets", set_json(workout_session_id, exercise_id, "'" + created_at + "'"));
    }

    private String set_json(long workout_session_id, long exercise_id, String created_at) {
        return """
                {'workout_session_id': %d, 'exercise_id': %d, 'repetitions': 10, 'weight': 40,
                 'rest_time': 60, 'created_at': %s}
                """.formatted(workout_session_id, exercise_id, created_at);
    }

    // Vérifie les id des séries renvoyées, dans l'ordre. « long... » : nombre variable de valeurs.
    private void check_set_ids(String filters, long... expected_ids) throws Exception {
        var result = mock_mvc.perform(get("/api/exercise_sets" + filters))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(expected_ids.length));
        for (int index = 0; index < expected_ids.length; index++) {
            result.andExpect(jsonPath("$[" + index + "].id").value(expected_ids[index]));
        }
    }
}
