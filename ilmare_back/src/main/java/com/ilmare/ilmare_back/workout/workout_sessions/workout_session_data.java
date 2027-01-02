package com.ilmare.ilmare_back.workout.workout_sessions;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;

// Séance telle qu'elle est échangée avec le front, en JSON.
// La date est au format ISO, celui de toISOString() en JavaScript.
public record workout_session_data(
        Long id,
        String temp_id,
        @NotNull(message = "La date de la séance est obligatoire.")
        Instant date) {
}
