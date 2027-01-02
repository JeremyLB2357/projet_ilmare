package com.ilmare.ilmare_back.magic.tournaments;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

// Entité : une ligne de la table tournaments
@Entity
@Table(name = "tournaments")
public class tournament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private String name;
    // LocalDate : un jour sans heure, comme « date » en SQL
    private LocalDate date;
    private String format;
    private Long deck_id;
    private Instant created_at;

    protected tournament() {
    }

    public tournament(
            String temp_id, String name, LocalDate date, String format, Long deck_id, Instant created_at) {
        this.temp_id = temp_id;
        this.created_at = created_at;
        update(name, date, format, deck_id);
    }

    // Change les valeurs modifiables
    public void update(String name, LocalDate date, String format, Long deck_id) {
        this.name = name;
        this.date = date;
        this.format = format;
        this.deck_id = deck_id;
    }

    public Long get_id() {
        return id;
    }

    public String get_format() {
        return format;
    }

    public Long get_deck_id() {
        return deck_id;
    }

    // Le nom du deck est dans une autre table : c'est le service qui le fournit
    public tournament_data to_data(String deck_name) {
        return new tournament_data(id, temp_id, name, date, format, deck_id, deck_name, created_at);
    }
}
