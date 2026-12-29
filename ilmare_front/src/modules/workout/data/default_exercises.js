// Groupes musculaires et exercices ajoutés par le bouton « exercices par défaut ».
//
// Les id sont fixes (et non aléatoires) : chargée sur le téléphone et sur le PC,
// la liste donne les mêmes id des deux côtés, donc pas de doublon lors d'un échange.
// On peut changer un nom ou ajouter une ligne, mais il ne faut jamais changer un id
// ni redonner à un exercice l'id d'un autre.
export const default_muscle_groups = [
  {
    id: 'default_group_chest',
    name: 'Pectoraux',
    exercises: [
      { id: 'default_bench_press', name: 'Développé couché' },
      { id: 'default_incline_dumbbell_press', name: 'Développé incliné haltères' },
      { id: 'default_cable_fly', name: 'Écarté à la poulie' },
      { id: 'default_dips', name: 'Dips' },
    ],
  },
  {
    id: 'default_group_back',
    name: 'Dos',
    exercises: [
      { id: 'default_pull_up', name: 'Tractions' },
      { id: 'default_lat_pulldown', name: 'Tirage vertical' },
      { id: 'default_barbell_row', name: 'Rowing barre' },
      { id: 'default_seated_row', name: 'Tirage horizontal' },
    ],
  },
  {
    id: 'default_group_shoulders',
    name: 'Épaules',
    exercises: [
      { id: 'default_overhead_press', name: 'Développé militaire' },
      { id: 'default_lateral_raise', name: 'Élévations latérales' },
      { id: 'default_reverse_fly', name: 'Oiseau' },
    ],
  },
  {
    id: 'default_group_biceps',
    name: 'Biceps',
    exercises: [
      { id: 'default_barbell_curl', name: 'Curl barre' },
      { id: 'default_dumbbell_curl', name: 'Curl haltères' },
      { id: 'default_hammer_curl', name: 'Curl marteau' },
    ],
  },
  {
    id: 'default_group_triceps',
    name: 'Triceps',
    exercises: [
      { id: 'default_triceps_pushdown', name: 'Extension à la poulie' },
      { id: 'default_skull_crusher', name: 'Barre au front' },
    ],
  },
  {
    id: 'default_group_legs',
    name: 'Jambes',
    exercises: [
      { id: 'default_squat', name: 'Squat' },
      { id: 'default_leg_press', name: 'Presse à cuisses' },
      { id: 'default_romanian_deadlift', name: 'Soulevé de terre roumain' },
      { id: 'default_leg_curl', name: 'Leg curl' },
      { id: 'default_leg_extension', name: 'Leg extension' },
      { id: 'default_standing_calf_raise', name: 'Mollets debout' },
    ],
  },
  {
    id: 'default_group_abs',
    name: 'Abdominaux',
    exercises: [
      { id: 'default_crunch', name: 'Crunch' },
      { id: 'default_leg_raise', name: 'Relevé de jambes' },
    ],
  },
]
