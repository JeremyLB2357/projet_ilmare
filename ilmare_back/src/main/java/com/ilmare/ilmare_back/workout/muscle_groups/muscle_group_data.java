package com.ilmare.ilmare_back.workout.muscle_groups;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

// Groupe musculaire tel qu'il est échangé avec le front, en JSON.
// Les annotations sont vérifiées à la réception (voir @Valid dans le controller).
// À la création et à la modification, l'id du JSON est ignoré.
public record muscle_group_data(
        Long id,
        String temp_id,
        @NotBlank(message = "Le nom du groupe est obligatoire.")
        String name,
        @Min(value = 0, message = "Le jour de préférence doit être entre 0 et 6.")
        @Max(value = 6, message = "Le jour de préférence doit être entre 0 et 6.")
        Integer preferred_day) {
}
