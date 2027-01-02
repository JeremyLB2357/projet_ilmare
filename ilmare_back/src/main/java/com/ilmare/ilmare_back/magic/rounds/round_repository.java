package com.ilmare.ilmare_back.magic.rounds;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Accès à la table rounds
public interface round_repository extends JpaRepository<round, Long> {

    // Rondes d'un tournoi, ou toutes si tournament_id est null. Le front les range lui-même
    // par étape (sort_by_phase).
    @Query("""
            select r from round r
            where :tournament_id is null or r.tournament_id = :tournament_id
            order by r.id
            """)
    List<round> find_by_tournament(Long tournament_id);
}
