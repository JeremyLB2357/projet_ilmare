// Valeurs fixes du module Magic

export const magic_formats = ['Legacy', 'Duel Commander']

// Étapes d'un tournoi, dans l'ordre : les rondes, puis la phase finale.
//   label : texte du bouton
//   title : nom complet (null pour une ronde, qui s'affiche avec son numéro)
//   won_text, lost_text : parcours en phase finale selon le résultat du match
export const phase_options = [
  { value: 'swiss', label: 'Ronde', title: null },
  {
    value: 'quarterfinal',
    label: 'Quart',
    title: 'Quart de finale',
    won_text: 'qualifié pour la demi-finale',
    lost_text: 'éliminé en quart de finale',
  },
  {
    value: 'semifinal',
    label: 'Demi',
    title: 'Demi-finale',
    won_text: 'qualifié pour la finale',
    lost_text: 'éliminé en demi-finale',
  },
  {
    value: 'final',
    label: 'Finale',
    title: 'Finale',
    won_text: 'vainqueur du tournoi',
    lost_text: 'finaliste',
  },
]

// Réponses à « Qui commence ? » (la première manche de la ronde)
export const first_player_options = [
  { label: 'Moi', is_first_player: true },
  { label: 'Adversaire', is_first_player: false },
]

// Scores possibles d'une ronde (au meilleur des 3 manches).
// Une 3e manche non terminée compte comme une manche nulle : c'est le score « Nul ».
// « BYE » : ronde sans adversaire, comptée comme une victoire 2-0.
export const score_options = [
  { label: '2-0', games_won: 2, games_lost: 0, games_drawn: 0, is_bye: false },
  { label: '2-1', games_won: 2, games_lost: 1, games_drawn: 0, is_bye: false },
  { label: '1-2', games_won: 1, games_lost: 2, games_drawn: 0, is_bye: false },
  { label: '0-2', games_won: 0, games_lost: 2, games_drawn: 0, is_bye: false },
  { label: 'Nul', games_won: 1, games_lost: 1, games_drawn: 1, is_bye: false },
  { label: 'BYE', games_won: 2, games_lost: 0, games_drawn: 0, is_bye: true },
]
