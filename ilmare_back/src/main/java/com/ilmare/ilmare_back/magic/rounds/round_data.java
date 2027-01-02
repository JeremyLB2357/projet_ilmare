package com.ilmare.ilmare_back.magic.rounds;

// Ronde telle qu'elle est envoyée au front, avec le nom du deck adverse
public record round_data(
        Long id,
        String temp_id,
        Long tournament_id,
        String phase,
        Integer number,
        Long opponent_deck_id,
        String opponent_name,
        Boolean is_bye,
        Boolean is_first_player,
        Integer games_won,
        Integer games_lost,
        Integer games_drawn,
        String note) {
}
