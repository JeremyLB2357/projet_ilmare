package com.ilmare.ilmare_back.magic.rounds;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Adresses web des rondes
@RestController
@RequestMapping("/api/rounds")
public class round_controller {

    private final round_service service;

    public round_controller(round_service service) {
        this.service = service;
    }

    // Par exemple /api/rounds?tournament_id=3
    @GetMapping
    public List<round_data> get_rounds(@RequestParam(required = false) Long tournament_id) {
        return service.get_rounds(tournament_id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public round_data create(@Valid @RequestBody round_form form) {
        return service.create(form);
    }

    @PutMapping("/{id}")
    public round_data update(@PathVariable Long id, @Valid @RequestBody round_form form) {
        return service.update(id, form);
    }
}
