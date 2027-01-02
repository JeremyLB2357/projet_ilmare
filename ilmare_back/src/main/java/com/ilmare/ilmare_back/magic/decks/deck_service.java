package com.ilmare.ilmare_back.magic.decks;

import com.ilmare.ilmare_back.shared.invalid_data_exception;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Règles sur les decks. Ce service est aussi utilisé par ceux des tournois et des rondes :
// leurs appels se font alors dans la même transaction.
@Service
@Transactional
public class deck_service {

    // Les mêmes formats que dans le front (constants.js)
    private static final List<String> magic_formats = List.of("Legacy", "Duel Commander");

    private final deck_repository repository;

    public deck_service(deck_repository repository) {
        this.repository = repository;
    }

    public List<deck_data> get_by_format(String format) {
        return repository.find_by_format(format).stream().map(deck::to_data).toList();
    }

    // Tous les noms de decks, rangés par id : une « Map » Java, comme en JavaScript
    public Map<Long, String> get_names() {
        return repository.findAll().stream().collect(Collectors.toMap(deck::get_id, deck::get_name));
    }

    // Renvoie l'id du deck qui porte ce nom dans ce format.
    // S'il est inconnu, il est ajouté à la liste.
    public Long find_or_create(String format, String name) {
        if (!magic_formats.contains(format)) {
            throw new invalid_data_exception("Ce format n'existe pas.");
        }
        String clean_name = name.trim();
        // orElseGet : n'exécute la création que si la recherche n'a rien trouvé
        return repository.find_by_name(format, clean_name)
                .orElseGet(() -> repository.save(new deck(null, clean_name, format)))
                .get_id();
    }
}
