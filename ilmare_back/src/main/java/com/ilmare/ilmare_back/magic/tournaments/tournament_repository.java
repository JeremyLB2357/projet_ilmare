package com.ilmare.ilmare_back.magic.tournaments;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Accès à la table tournaments
public interface tournament_repository extends JpaRepository<tournament, Long> {

    // Tous les tournois, du plus récent au plus ancien. Requête explicite, car Spring Data
    // n'accepte pas « created_at » dans un Sort : il lit le « _ » comme un séparateur.
    @Query("select t from tournament t order by t.date desc, t.created_at desc")
    List<tournament> find_all_sorted();
}
