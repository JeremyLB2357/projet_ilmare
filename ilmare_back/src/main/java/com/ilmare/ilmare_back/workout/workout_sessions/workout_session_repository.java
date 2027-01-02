package com.ilmare.ilmare_back.workout.workout_sessions;

import org.springframework.data.jpa.repository.JpaRepository;

// Accès à la table workout_sessions
public interface workout_session_repository extends JpaRepository<workout_session, Long> {
}
