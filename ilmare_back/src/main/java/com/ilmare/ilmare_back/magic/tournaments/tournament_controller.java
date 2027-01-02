package com.ilmare.ilmare_back.magic.tournaments;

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

// Adresses web des tournois
@RestController
@RequestMapping("/api/tournaments")
public class tournament_controller {

    private final tournament_service service;

    public tournament_controller(tournament_service service) {
        this.service = service;
    }

    @GetMapping
    public List<tournament_data> get_all() {
        return service.get_all();
    }

    @GetMapping("/{id}")
    public tournament_data get_one(@PathVariable Long id) {
        return service.get_one(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public tournament_data create(@Valid @RequestBody tournament_form form) {
        return service.create(form);
    }

    @PutMapping("/{id}")
    public tournament_data update(@PathVariable Long id, @Valid @RequestBody tournament_form form) {
        return service.update(id, form);
    }
}
