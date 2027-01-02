package com.ilmare.ilmare_back.magic.decks;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// Adresse web des decks, en lecture seule
@RestController
@RequestMapping("/api/decks")
public class deck_controller {

    private final deck_service service;

    public deck_controller(deck_service service) {
        this.service = service;
    }

    // Par exemple /api/decks?format=Legacy
    @GetMapping
    public List<deck_data> get_by_format(@RequestParam String format) {
        return service.get_by_format(format);
    }
}
