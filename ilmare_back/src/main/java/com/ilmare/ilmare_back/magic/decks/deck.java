package com.ilmare.ilmare_back.magic.decks;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Entité : une ligne de la table decks (le nom d'un deck, pas sa liste de cartes)
@Entity
@Table(name = "decks")
public class deck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private String name;
    private String format;

    protected deck() {
    }

    public deck(String temp_id, String name, String format) {
        this.temp_id = temp_id;
        this.name = name;
        this.format = format;
    }

    public Long get_id() {
        return id;
    }

    public String get_name() {
        return name;
    }

    public deck_data to_data() {
        return new deck_data(id, temp_id, name, format);
    }
}
