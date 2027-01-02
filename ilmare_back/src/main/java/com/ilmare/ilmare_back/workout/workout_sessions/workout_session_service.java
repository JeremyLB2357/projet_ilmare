package com.ilmare.ilmare_back.workout.workout_sessions;

import com.ilmare.ilmare_back.shared.invalid_data_exception;
import com.ilmare.ilmare_back.shared.not_found_exception;
import com.ilmare.ilmare_back.workout.exercise_sets.exercise_set_repository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les séances
@Service
@Transactional
public class workout_session_service {

    private final workout_session_repository repository;
    private final exercise_set_repository set_repository;

    public workout_session_service(
            workout_session_repository repository, exercise_set_repository set_repository) {
        this.repository = repository;
        this.set_repository = set_repository;
    }

    // Toutes les séances, de la plus récente à la plus ancienne
    public List<workout_session_data> get_all() {
        return repository.findAll(Sort.by("date").descending()).stream()
                .map(workout_session::to_data)
                .toList();
    }

    public workout_session_data get_one(Long id) {
        return find_session(id).to_data();
    }

    public workout_session_data create(workout_session_data data) {
        return repository.save(new workout_session(data.temp_id(), data.date())).to_data();
    }

    // Supprime une séance vide. Si elle contient des séries, la suppression est refusée
    // pour ne pas perdre de données par erreur.
    public void delete(Long id) {
        workout_session session = find_session(id);
        if (set_repository.has_sets(id)) {
            throw new invalid_data_exception("Cette séance contient des séries : elle ne peut pas être supprimée.");
        }
        repository.delete(session);
    }

    private workout_session find_session(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Cette séance n'existe pas."));
    }
}
