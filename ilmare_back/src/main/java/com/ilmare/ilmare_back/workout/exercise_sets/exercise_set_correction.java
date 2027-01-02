package com.ilmare.ilmare_back.workout.exercise_sets;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

// Correction d'une série : seuls ces deux champs sont modifiables
public record exercise_set_correction(
        @NotNull(message = "Le nombre de répétitions est obligatoire.")
        @Positive(message = "Le nombre de répétitions doit être supérieur à 0.")
        Integer repetitions,
        @NotNull(message = "Le poids est obligatoire.")
        @PositiveOrZero(message = "Le poids ne peut pas être négatif.")
        @Digits(integer = 4, fraction = 2, message = "Le poids doit avoir 4 chiffres et 2 décimales au plus.")
        BigDecimal weight) {
}
