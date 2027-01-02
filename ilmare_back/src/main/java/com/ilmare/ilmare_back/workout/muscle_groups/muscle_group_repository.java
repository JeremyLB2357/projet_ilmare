package com.ilmare.ilmare_back.workout.muscle_groups;

import org.springframework.data.jpa.repository.JpaRepository;

// Accès à la table muscle_groups. On écrit seulement l'interface : Spring Data fournit
// l'implémentation (findAll, findById, save...). <entité, type de son id>
public interface muscle_group_repository extends JpaRepository<muscle_group, Long> {
}
