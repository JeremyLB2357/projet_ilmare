package com.ilmare.ilmare_back.magic.decks;

// Deck tel qu'il est envoyé au front, en JSON.
// Pas de vérifications ici : un deck n'est jamais envoyé seul au serveur, il est créé
// quand on enregistre un tournoi ou une ronde (voir deck_service).
public record deck_data(Long id, String temp_id, String name, String format) {
}
