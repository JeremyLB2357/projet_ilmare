package com.ilmare.ilmare_back.workout.exercises;

import org.springframework.data.jpa.repository.JpaRepository;

// Accès à la table exercises
public interface exercise_repository extends JpaRepository<exercise, Long> {
}
