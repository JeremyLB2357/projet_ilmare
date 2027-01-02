package com.ilmare.ilmare_back.magic.decks;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Accès à la table decks
public interface deck_repository extends JpaRepository<deck, Long> {

    // Decks d'un format, triés par nom
    @Query("select d from deck d where d.format = :format order by d.name")
    List<deck> find_by_format(String format);

    // Deck qui porte ce nom dans ce format, sans tenir compte des majuscules
    @Query("select d from deck d where d.format = :format and lower(d.name) = lower(:name)")
    Optional<deck> find_by_name(String format, String name);
}
