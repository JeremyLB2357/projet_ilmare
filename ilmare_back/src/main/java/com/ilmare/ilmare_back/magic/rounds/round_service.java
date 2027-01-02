package com.ilmare.ilmare_back.magic.rounds;

// Importe la constante elle-même, pour écrire swiss_phase au lieu de round.swiss_phase
import static com.ilmare.ilmare_back.magic.rounds.round.swiss_phase;

import com.ilmare.ilmare_back.magic.decks.deck_service;
import com.ilmare.ilmare_back.magic.tournaments.tournament;
import com.ilmare.ilmare_back.magic.tournaments.tournament_repository;
import com.ilmare.ilmare_back.shared.invalid_data_exception;
import com.ilmare.ilmare_back.shared.not_found_exception;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les rondes, les mêmes que celles du téléphone (queries.js et Round_screen.jsx)
@Service
@Transactional
public class round_service {

    private final round_repository repository;
    private final tournament_repository tournament_repository;
    private final deck_service deck_service;

    public round_service(
            round_repository repository, tournament_repository tournament_repository, deck_service deck_service) {
        this.repository = repository;
        this.tournament_repository = tournament_repository;
        this.deck_service = deck_service;
    }

    // Rondes d'un tournoi, ou toutes si tournament_id est null
    public List<round_data> get_rounds(Long tournament_id) {
        Map<Long, String> deck_names = deck_service.get_names();
        return repository.find_by_tournament(tournament_id).stream()
                .map(round -> round.to_data(deck_names.get(round.get_opponent_deck_id())))
                .toList();
    }

    public round_data create(round_form form) {
        tournament tournament = tournament_repository.findById(form.tournament_id())
                .orElseThrow(() -> new invalid_data_exception("Le tournoi de cette ronde n'existe pas."));
        return save(new round(null, form.tournament_id()), tournament, form);
    }

    public round_data update(Long id, round_form form) {
        round current_round = repository.findById(id)
                .orElseThrow(() -> new not_found_exception("Cette ronde n'existe pas."));
        // La clé étrangère garantit que le tournoi existe
        tournament tournament =
                tournament_repository.findById(current_round.get_tournament_id()).orElseThrow();
        return save(current_round, tournament, form);
    }

    // Remplit la ronde avec le formulaire et l'enregistre
    private round_data save(round round, tournament tournament, round_form form) {
        List<round> other_rounds = repository.find_by_tournament(tournament.get_id()).stream()
                .filter(other_round -> !other_round.get_id().equals(round.get_id()))
                .toList();
        check_form(form, other_rounds);

        // Le deck est cherché avant de modifier la ronde : ainsi, Hibernate ne peut pas
        // enregistrer une ronde à moitié remplie pendant cette recherche
        Long opponent_deck_id = form.is_bye()
                ? null
                : deck_service.find_or_create(tournament.get_format(), form.opponent_name());
        round.set_position(form.phase(), choose_number(round, form.phase(), other_rounds));
        if (form.is_bye()) {
            round.set_bye();
        } else {
            round.set_match(
                    opponent_deck_id, form.is_first_player(),
                    form.games_won(), form.games_lost(), form.games_drawn());
        }
        round.set_note(form.note() == null ? "" : form.note().trim());
        round saved_round = repository.save(round);
        return saved_round.to_data(deck_service.get_names().get(saved_round.get_opponent_deck_id()));
    }

    // Règles qui portent sur plusieurs champs ou sur les autres rondes
    private void check_form(round_form form, List<round> other_rounds) {
        boolean has_opponent = form.opponent_name() != null && !form.opponent_name().isBlank();
        if (!form.is_bye() && !has_opponent) {
            throw new invalid_data_exception("Le deck adverse est obligatoire.");
        }
        if (form.phase().equals(swiss_phase)) return;

        // equals et non == : sur des objets Integer, == compare les références, pas les valeurs
        if (form.is_bye() || form.games_won().equals(form.games_lost())) {
            throw new invalid_data_exception("En phase finale, il faut un adversaire et un vainqueur.");
        }
        boolean is_phase_used =
                other_rounds.stream().anyMatch(other_round -> other_round.get_phase().equals(form.phase()));
        if (is_phase_used) {
            throw new invalid_data_exception("Cette étape de la phase finale est déjà saisie.");
        }
    }

    // Numéro à donner à une ronde : null en phase finale, son numéro actuel si elle en a
    // déjà un, sinon le suivant. Si une ronde passe en phase finale (erreur de saisie
    // corrigée), les rondes d'après sont décalées pour ne pas laisser de trou.
    private Integer choose_number(round round, String phase, List<round> other_rounds) {
        List<round> other_swiss_rounds = other_rounds.stream().filter(other -> other.is_swiss()).toList();
        Integer current_number = round.get_number();

        if (phase.equals(swiss_phase)) {
            return current_number != null ? current_number : other_swiss_rounds.size() + 1;
        }
        if (current_number != null) {
            for (round other_round : other_swiss_rounds) {
                if (other_round.get_number() > current_number) {
                    other_round.set_position(swiss_phase, other_round.get_number() - 1);
                }
            }
        }
        return null;
    }
}
