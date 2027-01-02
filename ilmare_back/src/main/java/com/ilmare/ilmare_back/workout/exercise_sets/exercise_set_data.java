package com.ilmare.ilmare_back.workout.exercise_sets;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.Instant;

// Série telle qu'elle est échangée avec le front, en JSON.
// created_at est facultatif à la création : le serveur met alors l'heure actuelle.
public record exercise_set_data(
        Long id,
        String temp_id,
        @NotNull(message = "La séance est obligatoire.")
        Long workout_session_id,
        @NotNull(message = "L'exercice est obligatoire.")
        Long exercise_id,
        @NotNull(message = "Le nombre de répétitions est obligatoire.")
        @Positive(message = "Le nombre de répétitions doit être supérieur à 0.")
        Integer repetitions,
        @NotNull(message = "Le poids est obligatoire.")
        @PositiveOrZero(message = "Le poids ne peut pas être négatif.")
        @Digits(integer = 4, fraction = 2, message = "Le poids doit avoir 4 chiffres et 2 décimales au plus.")
        BigDecimal weight,
        @NotNull(message = "Le temps de repos est obligatoire.")
        @Positive(message = "Le temps de repos doit être supérieur à 0.")
        Integer rest_time,
        Instant created_at) {
}
