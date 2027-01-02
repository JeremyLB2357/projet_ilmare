package com.ilmare.ilmare_back.workout;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ilmare.ilmare_back.shared.api_test_base;
import org.junit.jupiter.api.Test;

// Teste l'API des groupes et des exercices. « extends » : hérite des outils de la classe mère.
class exercise_api_test extends api_test_base {

    @Test
    void creates_and_lists_groups_by_name() throws Exception {
        create_group("{'name': '  Pectoraux ', 'preferred_day': 1, 'temp_id': 'default_group_chest'}");
        create_group("{'name': 'Dos', 'preferred_day': null}");
        reload_from_database();

        mock_mvc.perform(get("/api/muscle_groups"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Dos", "Pectoraux")))
                .andExpect(jsonPath("$[1].preferred_day").value(1))
                .andExpect(jsonPath("$[1].temp_id").value("default_group_chest"));
    }

    @Test
    void updates_group_but_keeps_ids() throws Exception {
        long id = create_group("{'name': 'Dos', 'temp_id': 'abc'}");

        send(put("/api/muscle_groups/" + id), "{'id': 999999, 'name': 'Jambes', 'preferred_day': 0, 'temp_id': 'xyz'}")
                .andExpect(status().isOk());
        reload_from_database();

        mock_mvc.perform(get("/api/muscle_groups"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].temp_id").value("abc"))
                .andExpect(jsonPath("$[0].name").value("Jambes"))
                .andExpect(jsonPath("$[0].preferred_day").value(0));
    }

    @Test
    void creates_and_updates_exercise() throws Exception {
        long group_id = create_group("{'name': 'Jambes'}");
        long id = create_row("/api/exercises", exercise_json("Squat", group_id, "[60, 90]"));

        send(put("/api/exercises/" + id), exercise_json("Front squat", group_id, "[120]"))
                .andExpect(status().isOk());
        reload_from_database();

        mock_mvc.perform(get("/api/exercises"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].name").value("Front squat"))
                .andExpect(jsonPath("$[0].muscle_group_id").value(group_id))
                .andExpect(jsonPath("$[0].min_sets").value(3))
                .andExpect(jsonPath("$[0].rest_times", contains(120)));
    }

    @Test
    void refuses_invalid_data() throws Exception {
        send(post("/api/muscle_groups"), "{'name': ' ', 'preferred_day': 7}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Le nom du groupe est obligatoire.")))
                .andExpect(jsonPath("$.message", containsString("entre 0 et 6")));
        long group_id = create_group("{'name': 'Dos'}");
        send(post("/api/exercises"), exercise_json("Rowing", group_id, "[]"))
                .andExpect(status().isBadRequest());
        send(post("/api/exercises"), exercise_json("Rowing", group_id, "[60, -5]"))
                .andExpect(status().isBadRequest());
        send(post("/api/exercises"), exercise_json("Rowing", 999999, "[60]"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Le groupe musculaire choisi n'existe pas."));
        send(post("/api/exercises"), "pas du json").andExpect(status().isBadRequest());
    }

    @Test
    void refuses_unknown_row() throws Exception {
        send(put("/api/muscle_groups/999999"), "{'name': 'Dos'}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Ce groupe musculaire n'existe pas."));
    }

    @Test
    void refuses_known_temp_id() throws Exception {
        create_group("{'name': 'Dos', 'temp_id': 'abc'}");
        send(post("/api/muscle_groups"), "{'name': 'Jambes', 'temp_id': 'abc'}")
                .andExpect(status().isConflict());
    }

    // ---------- Outils des tests ----------

    private long create_group(String json) throws Exception {
        return create_row("/api/muscle_groups", json);
    }

    private String exercise_json(String name, long group_id, String rest_times) {
        return "{'name': '%s', 'muscle_group_id': %d, 'min_sets': 3, 'rest_times': %s}"
                .formatted(name, group_id, rest_times);
    }
}
