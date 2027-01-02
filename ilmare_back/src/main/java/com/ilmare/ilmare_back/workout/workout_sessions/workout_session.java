package com.ilmare.ilmare_back.workout.workout_sessions;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

// Entité : une ligne de la table workout_sessions.
// Une séance ne se modifie pas : il n'y a donc pas de méthode update.
@Entity
@Table(name = "workout_sessions")
public class workout_session {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    // Instant : un moment précis en temps universel, comme Date en JavaScript
    private Instant date;

    protected workout_session() {
    }

    public workout_session(String temp_id, Instant date) {
        this.temp_id = temp_id;
        this.date = date;
    }

    public workout_session_data to_data() {
        return new workout_session_data(id, temp_id, date);
    }
}
