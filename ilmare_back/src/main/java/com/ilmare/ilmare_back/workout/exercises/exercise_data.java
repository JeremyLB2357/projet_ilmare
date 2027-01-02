package com.ilmare.ilmare_back.workout.exercises;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

// Exercice tel qu'il est échangé avec le front, en JSON.
// À la création et à la modification, l'id du JSON est ignoré.
public record exercise_data(
        Long id,
        String temp_id,
        @NotBlank(message = "Le nom de l'exercice est obligatoire.")
        String name,
        @NotNull(message = "Le groupe musculaire est obligatoire.")
        Long muscle_group_id,
        @NotNull(message = "Le nombre de séries minimum est obligatoire.")
        @Positive(message = "Le nombre de séries minimum doit être supérieur à 0.")
        Integer min_sets,
        // La liste ne doit pas être vide, et chacune de ses valeurs est vérifiée aussi
        @NotEmpty(message = "Il faut au moins un temps de repos.")
        List<@NotNull(message = "Un temps de repos est vide.")
             @Positive(message = "Un temps de repos doit être supérieur à 0.") Integer> rest_times) {
}
