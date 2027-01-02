package com.ilmare.ilmare_back.workout.workout_sessions;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Adresses web des séances
@RestController
@RequestMapping("/api/workout_sessions")
public class workout_session_controller {

    private final workout_session_service service;

    public workout_session_controller(workout_session_service service) {
        this.service = service;
    }

    @GetMapping
    public List<workout_session_data> get_all() {
        return service.get_all();
    }

    @GetMapping("/{id}")
    public workout_session_data get_one(@PathVariable Long id) {
        return service.get_one(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public workout_session_data create(@Valid @RequestBody workout_session_data data) {
        return service.create(data);
    }

    // NO_CONTENT (204) : réussi, et la réponse est vide
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
