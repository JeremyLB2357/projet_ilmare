package com.ilmare.ilmare_back.workout.exercise_sets;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;

// Entité : une ligne de la table exercise_sets
@Entity
@Table(name = "exercise_sets")
public class exercise_set {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private Long workout_session_id;
    private Long exercise_id;
    private Integer repetitions;
    // BigDecimal : nombre décimal exact, l'équivalent de « numeric » en SQL
    // (un double arrondit certaines valeurs, comme 0.1)
    private BigDecimal weight;
    private Integer rest_time;
    private Instant created_at;

    protected exercise_set() {
    }

    public exercise_set(
            String temp_id,
            Long workout_session_id,
            Long exercise_id,
            Integer repetitions,
            BigDecimal weight,
            Integer rest_time,
            Instant created_at) {
        this.temp_id = temp_id;
        this.workout_session_id = workout_session_id;
        this.exercise_id = exercise_id;
        this.rest_time = rest_time;
        this.created_at = created_at;
        correct(repetitions, weight);
    }

    // Corrige une erreur de saisie. Le reste de la série ne change jamais.
    public void correct(Integer repetitions, BigDecimal weight) {
        this.repetitions = repetitions;
        this.weight = weight;
    }

    public exercise_set_data to_data() {
        return new exercise_set_data(
                id, temp_id, workout_session_id, exercise_id, repetitions, weight, rest_time, created_at);
    }
}
