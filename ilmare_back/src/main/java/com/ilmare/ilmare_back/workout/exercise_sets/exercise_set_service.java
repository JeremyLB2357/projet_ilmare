package com.ilmare.ilmare_back.workout.exercise_sets;

import com.ilmare.ilmare_back.shared.invalid_data_exception;
import com.ilmare.ilmare_back.shared.not_found_exception;
import com.ilmare.ilmare_back.workout.exercises.exercise_repository;
import com.ilmare.ilmare_back.workout.workout_sessions.workout_session_repository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les séries
@Service
@Transactional
public class exercise_set_service {

    private final exercise_set_repository repository;
    private final workout_session_repository session_repository;
    private final exercise_repository exercise_repository;

    public exercise_set_service(
            exercise_set_repository repository,
            workout_session_repository session_repository,
            exercise_repository exercise_repository) {
        this.repository = repository;
        this.session_repository = session_repository;
        this.exercise_repository = exercise_repository;
    }

    // Séries d'une séance, d'un exercice, des deux, ou toutes si les deux sont null
    public List<exercise_set_data> get_sets(Long workout_session_id, Long exercise_id) {
        return repository.find_sets(workout_session_id, exercise_id).stream()
                .map(exercise_set::to_data)
                .toList();
    }

    public exercise_set_data create(exercise_set_data data) {
        if (!session_repository.existsById(data.workout_session_id())) {
            throw new invalid_data_exception("La séance de cette série n'existe pas.");
        }
        if (!exercise_repository.existsById(data.exercise_id())) {
            throw new invalid_data_exception("L'exercice de cette série n'existe pas.");
        }
        exercise_set new_set = new exercise_set(
                data.temp_id(),
                data.workout_session_id(),
                data.exercise_id(),
                data.repetitions(),
                data.weight(),
                data.rest_time(),
                data.created_at() != null ? data.created_at() : get_current_time());
        return repository.save(new_set).to_data();
    }

    public exercise_set_data correct(Long id, exercise_set_correction correction) {
        exercise_set current_set = find_set(id);
        current_set.correct(correction.repetitions(), correction.weight());
        return current_set.to_data();
    }

    public void delete(Long id) {
        repository.delete(find_set(id));
    }

    private exercise_set find_set(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Cette série n'existe pas."));
    }

    // Heure actuelle à la milliseconde, comme en JavaScript
    private Instant get_current_time() {
        return Instant.now().truncatedTo(ChronoUnit.MILLIS);
    }
}
