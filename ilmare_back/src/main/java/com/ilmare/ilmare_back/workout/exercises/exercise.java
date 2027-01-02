package com.ilmare.ilmare_back.workout.exercises;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;

// Entité : une ligne de la table exercises
@Entity
@Table(name = "exercises")
public class exercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private String name;
    // On garde seulement l'id du groupe, comme dans le front. JPA permet aussi de mettre
    // ici un objet muscle_group (@ManyToOne), inutile tant qu'on n'en a pas besoin.
    private Long muscle_group_id;
    private Integer min_sets;
    // Colonne PostgreSQL de type integer[]
    private List<Integer> rest_times;

    protected exercise() {
    }

    public exercise(
            String temp_id, String name, Long muscle_group_id, Integer min_sets, List<Integer> rest_times) {
        this.temp_id = temp_id;
        update(name, muscle_group_id, min_sets, rest_times);
    }

    // Change les valeurs modifiables. id et temp_id ne changent jamais.
    public void update(String name, Long muscle_group_id, Integer min_sets, List<Integer> rest_times) {
        this.name = name;
        this.muscle_group_id = muscle_group_id;
        this.min_sets = min_sets;
        this.rest_times = rest_times;
    }

    public exercise_data to_data() {
        // List.copyOf : copie indépendante de l'entité
        return new exercise_data(
                id, temp_id, name, muscle_group_id, min_sets, List.copyOf(rest_times));
    }
}
