package com.ilmare.ilmare_back.workout.muscle_groups;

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

// Adresses web des groupes musculaires. Aucune règle ici : tout est dans le service.
@RestController
@RequestMapping("/api/muscle_groups")
public class muscle_group_controller {

    private final muscle_group_service service;

    public muscle_group_controller(muscle_group_service service) {
        this.service = service;
    }

    @GetMapping
    public List<muscle_group_data> get_all() {
        return service.get_all();
    }

    // @RequestBody convertit le JSON reçu en objet Java, @Valid vérifie ses annotations
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public muscle_group_data create(@Valid @RequestBody muscle_group_data data) {
        return service.create(data);
    }

    // @PathVariable : l'id est lu dans l'adresse, par exemple /api/muscle_groups/3
    @PutMapping("/{id}")
    public muscle_group_data update(@PathVariable Long id, @Valid @RequestBody muscle_group_data data) {
        return service.update(id, data);
    }
}
