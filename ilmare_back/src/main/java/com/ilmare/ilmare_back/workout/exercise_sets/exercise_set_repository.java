package com.ilmare.ilmare_back.workout.exercise_sets;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Accès à la table exercise_sets.
// @Query contient du JPQL : proche du SQL, mais avec les noms des classes et des champs
// Java. « :nom » est remplacé par le paramètre de même nom, sans risque d'injection SQL.
public interface exercise_set_repository extends JpaRepository<exercise_set, Long> {

    // Séries dans l'ordre de saisie. Un paramètre null ne filtre pas.
    @Query("""
            select s from exercise_set s
            where (:workout_session_id is null or s.workout_session_id = :workout_session_id)
              and (:exercise_id is null or s.exercise_id = :exercise_id)
            order by s.created_at, s.id
            """)
    List<exercise_set> find_sets(Long workout_session_id, Long exercise_id);

    // Vrai si la séance contient au moins une série
    @Query("select count(s) > 0 from exercise_set s where s.workout_session_id = :workout_session_id")
    boolean has_sets(Long workout_session_id);
}
