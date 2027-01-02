package com.ilmare.ilmare_back.workout.exercises;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Adresses web des exercices
@RestController
@RequestMapping("/api/exercises")
public class exercise_controller {

    private final exercise_service service;

    public exercise_controller(exercise_service service) {
        this.service = service;
    }

    @GetMapping
    public List<exercise_data> get_all() {
        return service.get_all();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public exercise_data create(@Valid @RequestBody exercise_data data) {
        return service.create(data);
    }

    @PutMapping("/{id}")
    public exercise_data update(@PathVariable Long id, @Valid @RequestBody exercise_data data) {
        return service.update(id, data);
    }
}
