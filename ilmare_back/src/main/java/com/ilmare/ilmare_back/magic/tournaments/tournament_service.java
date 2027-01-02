package com.ilmare.ilmare_back.magic.tournaments;

import com.ilmare.ilmare_back.magic.decks.deck_service;
import com.ilmare.ilmare_back.magic.rounds.round_repository;
import com.ilmare.ilmare_back.shared.invalid_data_exception;
import com.ilmare.ilmare_back.shared.not_found_exception;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les tournois
@Service
@Transactional
public class tournament_service {

    private final tournament_repository repository;
    private final round_repository round_repository;
    private final deck_service deck_service;

    public tournament_service(
            tournament_repository repository, round_repository round_repository, deck_service deck_service) {
        this.repository = repository;
        this.round_repository = round_repository;
        this.deck_service = deck_service;
    }

    // Tous les tournois, du plus récent au plus ancien
    public List<tournament_data> get_all() {
        Map<Long, String> deck_names = deck_service.get_names();
        return repository.find_all_sorted().stream()
                .map(tournament -> tournament.to_data(deck_names.get(tournament.get_deck_id())))
                .toList();
    }

    public tournament_data get_one(Long id) {
        return add_deck_name(find_tournament(id));
    }

    public tournament_data create(tournament_form form) {
        Long deck_id = deck_service.find_or_create(form.format(), form.deck_name());
        Instant created_at = Instant.now().truncatedTo(ChronoUnit.MILLIS);
        tournament new_tournament =
                new tournament(null, form.name().trim(), form.date(), form.format(), deck_id, created_at);
        return add_deck_name(repository.save(new_tournament));
    }

    public tournament_data update(Long id, tournament_form form) {
        tournament current_tournament = find_tournament(id);
        // Les decks adverses appartiennent à un format : on ne le change plus après la 1re ronde
        boolean is_format_changed = !current_tournament.get_format().equals(form.format());
        if (is_format_changed && !round_repository.find_by_tournament(id).isEmpty()) {
            throw new invalid_data_exception("Le format ne peut plus changer : le tournoi a déjà des rondes.");
        }
        Long deck_id = deck_service.find_or_create(form.format(), form.deck_name());
        current_tournament.update(form.name().trim(), form.date(), form.format(), deck_id);
        return add_deck_name(current_tournament);
    }

    private tournament find_tournament(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Ce tournoi n'existe pas."));
    }

    private tournament_data add_deck_name(tournament tournament) {
        return tournament.to_data(deck_service.get_names().get(tournament.get_deck_id()));
    }
}
