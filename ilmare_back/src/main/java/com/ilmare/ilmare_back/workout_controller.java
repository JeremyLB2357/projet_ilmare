package com.ilmare.ilmare_back;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class workout_controller {

    // Calcule le volume : séries x répétitions x charge
    @GetMapping("/api/volume")
    public double calculate_volume(
            @RequestParam int sets,
            @RequestParam int reps,
            @RequestParam double weight) {
        return sets * reps * weight;
    }

    // Renvoie une série d'exemple, convertie en JSON par Spring
    @GetMapping("/api/set")
    public exercise_set get_example_set() {
        exercise_set example_set = new exercise_set("Squat", 10, 100);
        return example_set;
    }

    // Renvoie le volume de la série d'exemple
    @GetMapping("/api/set/volume")
    public double get_example_volume() {
        exercise_set example_set = new exercise_set("Squat", 10, 100);
        return example_set.compute_volume();
    }

    // Prépare une séance d'exemple, utilisée par les méthodes ci-dessous
    private workout_session create_example_session() {
        return new workout_session("Jambes", List.of(
                new exercise_set("Squat", 10, 80),
                new exercise_set("Squat", 8, 90),
                new exercise_set("Squat", 6, 100)));
    }

    @GetMapping("/api/session")
    public workout_session get_example_session() {
        return create_example_session();
    }

    @GetMapping("/api/session/volume")
    public double get_session_volume() {
        return create_example_session().compute_total_volume();
    }

    @GetMapping("/api/session/heaviest")
    public exercise_set get_heaviest_set() {
        return create_example_session().find_heaviest_set();
    }
}
