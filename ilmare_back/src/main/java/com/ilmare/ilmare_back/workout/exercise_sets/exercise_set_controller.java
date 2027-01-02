package com.ilmare.ilmare_back.workout.exercise_sets;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Adresses web des séries
@RestController
@RequestMapping("/api/exercise_sets")
public class exercise_set_controller {

    private final exercise_set_service service;

    public exercise_set_controller(exercise_set_service service) {
        this.service = service;
    }

    // @RequestParam lit les filtres dans l'adresse, par exemple
    // /api/exercise_sets?workout_session_id=3&exercise_id=12
    @GetMapping
    public List<exercise_set_data> get_sets(
            @RequestParam(required = false) Long workout_session_id,
            @RequestParam(required = false) Long exercise_id) {
        return service.get_sets(workout_session_id, exercise_id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public exercise_set_data create(@Valid @RequestBody exercise_set_data data) {
        return service.create(data);
    }

    // PATCH et non PUT : on ne modifie qu'une partie de la série
    @PatchMapping("/{id}")
    public exercise_set_data correct(
            @PathVariable Long id, @Valid @RequestBody exercise_set_correction correction) {
        return service.correct(id, correction);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
