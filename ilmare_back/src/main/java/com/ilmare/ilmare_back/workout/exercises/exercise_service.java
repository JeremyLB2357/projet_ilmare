package com.ilmare.ilmare_back.workout.exercises;

import com.ilmare.ilmare_back.shared.invalid_data_exception;
import com.ilmare.ilmare_back.shared.not_found_exception;
import com.ilmare.ilmare_back.workout.muscle_groups.muscle_group_repository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les exercices
@Service
@Transactional
public class exercise_service {

    private final exercise_repository repository;
    private final muscle_group_repository group_repository;

    public exercise_service(exercise_repository repository, muscle_group_repository group_repository) {
        this.repository = repository;
        this.group_repository = group_repository;
    }

    // Tous les exercices, triés par nom
    public List<exercise_data> get_all() {
        return repository.findAll(Sort.by("name")).stream().map(exercise::to_data).toList();
    }

    public exercise_data create(exercise_data data) {
        check_muscle_group(data.muscle_group_id());
        exercise new_exercise = new exercise(
                data.temp_id(), data.name().trim(), data.muscle_group_id(), data.min_sets(), data.rest_times());
        return repository.save(new_exercise).to_data();
    }

    public exercise_data update(Long id, exercise_data data) {
        exercise current_exercise = repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Cet exercice n'existe pas."));
        check_muscle_group(data.muscle_group_id());
        current_exercise.update(
                data.name().trim(), data.muscle_group_id(), data.min_sets(), data.rest_times());
        return current_exercise.to_data();
    }

    // La clé étrangère refuserait aussi un groupe inconnu, mais avec un message moins clair
    private void check_muscle_group(Long muscle_group_id) {
        if (!group_repository.existsById(muscle_group_id)) {
            throw new invalid_data_exception("Le groupe musculaire choisi n'existe pas.");
        }
    }
}
