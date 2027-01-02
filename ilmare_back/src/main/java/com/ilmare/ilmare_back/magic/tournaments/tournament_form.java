package com.ilmare.ilmare_back.magic.tournaments;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

// Formulaire reçu du front pour créer ou modifier un tournoi.
// Il diffère de tournament_data : le deck y est donné par son nom, pas par son id.
public record tournament_form(
        @NotBlank(message = "Le nom du tournoi est obligatoire.")
        String name,
        @NotNull(message = "La date du tournoi est obligatoire.")
        LocalDate date,
        @NotBlank(message = "Le format est obligatoire.")
        String format,
        @NotBlank(message = "Le deck joué est obligatoire.")
        String deck_name) {
}
