package com.ilmare.ilmare_back.magic.tournaments;

import java.time.Instant;
import java.time.LocalDate;

// Tournoi tel qu'il est envoyé au front, avec le nom du deck joué
public record tournament_data(
        Long id,
        String temp_id,
        String name,
        LocalDate date,
        String format,
        Long deck_id,
        String deck_name,
        Instant created_at) {
}
