package com.ilmare.ilmare_back.magic.rounds;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Entité : une ligne de la table rounds
@Entity
@Table(name = "rounds")
public class round {

    // Étape « ronde normale » d'un tournoi ; les autres valeurs sont celles de la phase finale.
    // Un enum Java n'est pas possible ici : « final » est un mot réservé du langage.
    public static final String swiss_phase = "swiss";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private Long tournament_id;
    private String phase;
    private Integer number;
    private Long opponent_deck_id;
    private Boolean is_bye;
    private Boolean is_first_player;
    private Integer games_won;
    private Integer games_lost;
    private Integer games_drawn;
    private String note;

    protected round() {
    }

    public round(String temp_id, Long tournament_id) {
        this.temp_id = temp_id;
        this.tournament_id = tournament_id;
    }

    // Place la ronde dans le tournoi. number est null en phase finale.
    public void set_position(String phase, Integer number) {
        this.phase = phase;
        this.number = number;
    }

    // Ronde jouée contre un adversaire
    public void set_match(
            Long opponent_deck_id, Boolean is_first_player, Integer games_won, Integer games_lost, Integer games_drawn) {
        this.is_bye = false;
        this.opponent_deck_id = opponent_deck_id;
        this.is_first_player = is_first_player;
        this.games_won = games_won;
        this.games_lost = games_lost;
        this.games_drawn = games_drawn;
    }

    // Ronde sans adversaire, comptée comme une victoire 2-0
    public void set_bye() {
        this.is_bye = true;
        this.opponent_deck_id = null;
        this.is_first_player = null;
        this.games_won = 2;
        this.games_lost = 0;
        this.games_drawn = 0;
    }

    public void set_note(String note) {
        this.note = note;
    }

    public boolean is_swiss() {
        return swiss_phase.equals(phase);
    }

    public Long get_id() {
        return id;
    }

    public Long get_tournament_id() {
        return tournament_id;
    }

    public String get_phase() {
        return phase;
    }

    public Integer get_number() {
        return number;
    }

    public Long get_opponent_deck_id() {
        return opponent_deck_id;
    }

    // opponent_name : nom du deck adverse, null si bye
    public round_data to_data(String opponent_name) {
        return new round_data(
                id, temp_id, tournament_id, phase, number, opponent_deck_id, opponent_name,
                is_bye, is_first_player, games_won, games_lost, games_drawn, note);
    }
}
