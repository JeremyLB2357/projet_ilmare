package com.ilmare.ilmare_back.magic.rounds;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

// Formulaire reçu du front pour créer ou modifier une ronde. Le numéro n'y est pas :
// c'est le serveur qui le choisit. tournament_id est ignoré lors d'une modification.
// Pour un bye, l'adversaire, le premier joueur et le score sont ignorés.
public record round_form(
        @NotNull(message = "Le tournoi est obligatoire.")
        Long tournament_id,
        @NotNull(message = "L'étape du tournoi est obligatoire.")
        @Pattern(regexp = "swiss|quarterfinal|semifinal|final", message = "Cette étape de tournoi n'existe pas.")
        String phase,
        String opponent_name,
        @NotNull(message = "Il faut indiquer si la ronde est un bye.")
        Boolean is_bye,
        Boolean is_first_player,
        @NotNull(message = "Le score est obligatoire.")
        @Min(value = 0, message = "Le score n'est pas valable.")
        @Max(value = 2, message = "Le score n'est pas valable.")
        Integer games_won,
        @NotNull(message = "Le score est obligatoire.")
        @Min(value = 0, message = "Le score n'est pas valable.")
        @Max(value = 2, message = "Le score n'est pas valable.")
        Integer games_lost,
        @NotNull(message = "Le score est obligatoire.")
        @Min(value = 0, message = "Le score n'est pas valable.")
        Integer games_drawn,
        String note) {
}
