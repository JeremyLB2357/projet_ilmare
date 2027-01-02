package com.ilmare.ilmare_back.workout.muscle_groups;

import com.ilmare.ilmare_back.shared.not_found_exception;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les groupes musculaires.
// @Transactional : chaque méthode publique s'exécute dans une transaction, annulée
// si une exception est levée.
@Service
@Transactional
public class muscle_group_service {

    private final muscle_group_repository repository;

    public muscle_group_service(muscle_group_repository repository) {
        this.repository = repository;
    }

    // Tous les groupes, triés par nom
    public List<muscle_group_data> get_all() {
        // stream().map(...).toList() : comme .map(...) sur un tableau JavaScript.
        // muscle_group::to_data est un raccourci pour « group -> group.to_data() ».
        return repository.findAll(Sort.by("name")).stream().map(muscle_group::to_data).toList();
    }

    public muscle_group_data create(muscle_group_data data) {
        muscle_group new_group =
                new muscle_group(data.temp_id(), data.name().trim(), data.preferred_day());
        return repository.save(new_group).to_data();
    }

    public muscle_group_data update(Long id, muscle_group_data data) {
        // findById renvoie un « Optional » : une boîte qui contient la ligne, ou rien
        muscle_group group = repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Ce groupe musculaire n'existe pas."));
        // Pas de save() : à la fin de la transaction, Hibernate voit que l'objet a changé
        // et exécute lui-même l'UPDATE
        group.update(data.name().trim(), data.preferred_day());
        return group.to_data();
    }
}
