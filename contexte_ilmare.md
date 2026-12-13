# Ilmarë : contexte à reprendre

Rédigé le 8 décembre 2026 à partir d'une discussion avec Claude Code, pour poursuivre dans le projet Claude « Ilmare ».
Ce document résume la discussion puis reproduit les fichiers du projet. Il s'agit d'une copie à cette date : les originaux sont sur mon PC, dans `E:\Users\Utilisateur\Documents\DevInfo\projet_ilmare`.

## Où on en est

- Nom choisi, idées notées, planning et organisation de la semaine établis.
- Première version du module musculation validée.
- D'après `planning.json`, l'examen d'`appli_muscu` (tâche 1.3) et l'installation des outils (tâche 3.1) sont en cours. La discussion résumée ici ne contient aucun détail sur ces deux tâches.
- Aucun code n'a été écrit dans cette discussion.

## Choix du nom

Je voulais un nom en elfique de Tolkien pour un assistant personnel.

- Tolkien n'a pas de mot pour « assistant ». Les premières propositions (Maia, Restar, Núro) ne m'ont pas plu.
- Piste « intendant / gouvernante » : Mardil, Arandur, Heri, Hiril.
- J'ai préféré un nom féminin et choisi **Ilmarë**, la suivante de Varda.
- Prononciation : « IL-ma-rè » (accent sur la première syllabe, ë final prononcé). On écrit `ilmare` dans le code.

## Décisions

- Application ouvrable sur ordinateur et sur téléphone, données locales avec synchronisation.
- Back en Java EE (Jakarta EE), front en JavaScript avec React.
- Claude doit pouvoir lire et écrire les données de l'application.
- La musculation est le premier module, à finir pour le 13 décembre 2026.
- Échéance de tous les modules : d'abord fin décembre, jugée peu réaliste, puis repoussée au **31 janvier 2027**.

## Pistes techniques proposées (pas encore arrêtées)

- Un serveur Java EE ne tourne pas sur un téléphone : application React installable (PWA) avec stockage sur l'appareil, le serveur Java servant à la synchronisation.
- Serveur MCP pour connecter Claude, ce qui suppose des données accessibles depuis la machine où Claude tourne.
- Données bancaires par import de relevés CSV, sans identifiants.
- World of Warcraft : API officielle de Blizzard, conseil uniquement.

## Temps disponible

Environ 15 h par semaine (lundi et jeudi 20h-22h, samedi 14h-18h, dimanche 9h-12h et 14h-18h), soit environ 105 h entre le 14 décembre et le 31 janvier, un peu moins avec les fêtes. Les hypothèses de `organisation.json` restent à confirmer.

## Questions ouvertes

- Ordre des modules 2 à 5.
- Mon expérience en Java et en JavaScript (question posée, sans réponse).
- Architecture, hébergement et méthode de synchronisation.

---

## Annexe : CLAUDE.md

```markdown
# Ilmarë : consignes générales du projet

## Le projet

Ilmarë est un assistant personnel : une application utilisable sur ordinateur et sur téléphone. Le nom vient de la suivante de Varda chez Tolkien. On écrit `ilmare` (sans tréma) dans le code et les noms de dossiers.

Deux objectifs d'égale importance : obtenir une application utile, et apprendre Java EE et React en la construisant.

## Fichiers de référence

| Fichier | Contenu |
|---|---|
| `idees.json` | Idées et exigences |
| `planning.json` | Phases, tâches, statuts et échéances |
| `organisation.json` | Semaine type et créneaux disponibles pour le projet |

## Technologies

- Back : Java EE, aujourd'hui appelé Jakarta EE (paquets `jakarta.*`)
- Front : React en JavaScript

## Exigences

- Les données sont enregistrées localement sur l'appareil. L'application doit fonctionner hors ligne.
- Une synchronisation entre appareils est possible.
- Claude doit pouvoir se connecter à l'application pour lire et écrire des données (piste : serveur MCP).

## Modules

1. Musculation (en premier)
2. Dépenses et analyse bancaire
3. Planification de projets, avec Google Agenda
4. Tournois Magic: The Gathering
5. Assistant World of Warcraft (hôtel des ventes, métiers)

L'ordre des modules 2 à 5 n'est pas encore décidé.

### Musculation, première version

- Créer une séance avec ses exercices, séries, répétitions et charges
- Consulter l'historique des séances
- Fonctionner hors ligne sur le téléphone
- Synchroniser avec l'ordinateur

Plus tard : graphiques de progression et programmes d'entraînement.

## Échéances

- Module musculation : 13 décembre 2026
- Tous les modules : 31 janvier 2027

## Consignes de travail

- Communiquer en français.
- Expliquer les notions Java EE et React au moment où elles apparaissent dans le code.
- Avancer par petites étapes qui fonctionnent et se testent.
- Commencer chaque module par une version simple.
- Tenir `planning.json` à jour quand une tâche avance.

## Sécurité

- Ne jamais enregistrer d'identifiants bancaires. Les données bancaires arrivent par import de relevés (CSV).
- Garder les clés d'API et mots de passe hors du code et hors de Git.
- World of Warcraft : analyser et conseiller uniquement, via l'API officielle de Blizzard. Aucune automatisation en jeu.

```

---

## Annexe : idees.json

```json
{
  "projet": {
    "nom": "Ilmarë",
    "identifiant": "ilmare",
    "description": "Assistant personnel : une application utilisable sur ordinateur et sur téléphone",
    "origine_du_nom": "La suivante de Varda dans l'œuvre de Tolkien",
    "prononciation": "IL-ma-rè"
  },
  "objectifs": [
    "Disposer d'une application qui s'ouvre sur ordinateur et sur téléphone",
    "Apprendre Java EE et React en la construisant"
  ],
  "exigences": [
    "Les données sont enregistrées localement sur l'appareil",
    "Une synchronisation entre appareils est possible",
    "Claude peut se connecter à l'application pour lire et écrire des données"
  ],
  "technologies": {
    "back": "Java EE",
    "front": "JavaScript avec React"
  },
  "idees": [
    {
      "id": 1,
      "titre": "Dépenses et analyse bancaire",
      "description": "Suivre les dépenses et analyser les données bancaires",
      "categorie": "finances",
      "priorite": "à définir",
      "statut": "idée"
    },
    {
      "id": 2,
      "titre": "Entraînements de musculation",
      "description": "Suivre les entraînements de musculation",
      "categorie": "sport",
      "priorite": "à définir",
      "statut": "idée"
    },
    {
      "id": 3,
      "titre": "Planification de projets",
      "description": "Outils de planification de projets, connectés à Google Agenda",
      "categorie": "organisation",
      "priorite": "à définir",
      "statut": "idée"
    },
    {
      "id": 4,
      "titre": "Tournois Magic: The Gathering",
      "description": "Suivre et analyser les résultats de tournois",
      "categorie": "loisirs",
      "priorite": "à définir",
      "statut": "idée"
    },
    {
      "id": 5,
      "titre": "Assistant World of Warcraft",
      "description": "Aide pour l'hôtel des ventes, l'artisanat des métiers, etc.",
      "categorie": "loisirs",
      "priorite": "à définir",
      "statut": "idée"
    }
  ]
}

```

---

## Annexe : planning.json

```json
{
  "projet": "Ilmarë",
  "mis_a_jour_le": "2026-12-07",
  "statuts_possibles": [
    "à faire",
    "en cours",
    "terminé"
  ],
  "phases": [
    {
      "id": 0,
      "titre": "Idées et nom du projet",
      "statut": "terminé",
      "taches": [
        {
          "id": "0.1",
          "titre": "Choisir le nom",
          "statut": "terminé"
        },
        {
          "id": "0.2",
          "titre": "Rassembler les idées dans idees.json",
          "statut": "terminé"
        }
      ]
    },
    {
      "id": 1,
      "titre": "Cadrage",
      "statut": "en cours",
      "taches": [
        {
          "id": "1.1",
          "titre": "Définir les priorités des modules",
          "statut": "à faire"
        },
        {
          "id": "1.2",
          "titre": "Décrire ce que doit faire la première version du module musculation",
          "statut": "terminé"
        },
        {
          "id": "1.3",
          "titre": "Regarder le dossier appli_muscu et décider quoi reprendre",
          "statut": "en cours"
        }
      ]
    },
    {
      "id": 2,
      "titre": "Conception",
      "statut": "à faire",
      "taches": [
        {
          "id": "2.1",
          "titre": "Choisir l'architecture (application sur ordinateur et téléphone, serveur, hébergement)",
          "statut": "à faire"
        },
        {
          "id": "2.2",
          "titre": "Définir le stockage local et la méthode de synchronisation",
          "statut": "à faire"
        },
        {
          "id": "2.3",
          "titre": "Concevoir le modèle de données de la musculation",
          "statut": "à faire"
        },
        {
          "id": "2.4",
          "titre": "Dessiner les écrans principaux",
          "statut": "à faire"
        }
      ]
    },
    {
      "id": 3,
      "titre": "Mise en place et bases de l'apprentissage",
      "statut": "en cours",
      "taches": [
        {
          "id": "3.1",
          "titre": "Installer les outils (JDK, serveur Jakarta EE, Node.js, Git)",
          "statut": "en cours"
        },
        {
          "id": "3.2",
          "titre": "Créer un premier service Java EE",
          "statut": "à faire"
        },
        {
          "id": "3.3",
          "titre": "Créer un premier écran React qui appelle ce service",
          "statut": "à faire"
        }
      ]
    },
    {
      "id": 4,
      "titre": "Module musculation, première version",
      "statut": "à faire",
      "taches": [
        {
          "id": "4.1",
          "titre": "Saisir et consulter des entraînements avec stockage local",
          "statut": "à faire"
        },
        {
          "id": "4.2",
          "titre": "Installer l'application sur le téléphone et l'utiliser hors ligne",
          "statut": "à faire"
        },
        {
          "id": "4.3",
          "titre": "Synchroniser entre le téléphone et l'ordinateur",
          "statut": "à faire"
        }
      ]
    },
    {
      "id": 5,
      "titre": "Connexion de Claude",
      "statut": "à faire",
      "taches": [
        {
          "id": "5.1",
          "titre": "Créer un serveur MCP pour lire les données",
          "statut": "à faire"
        },
        {
          "id": "5.2",
          "titre": "Autoriser l'écriture des données",
          "statut": "à faire"
        }
      ]
    },
    {
      "id": 6,
      "titre": "Modules suivants (ordre à définir)",
      "statut": "à faire",
      "taches": [
        {
          "id": "6.1",
          "titre": "Dépenses et analyse bancaire",
          "statut": "à faire"
        },
        {
          "id": "6.2",
          "titre": "Planification de projets et Google Agenda",
          "statut": "à faire"
        },
        {
          "id": "6.3",
          "titre": "Tournois Magic: The Gathering",
          "statut": "à faire"
        },
        {
          "id": "6.4",
          "titre": "Assistant World of Warcraft",
          "statut": "à faire"
        }
      ]
    }
  ],
  "echeances": [
    {
      "titre": "Module musculation terminé",
      "date": "2026-12-13"
    },
    {
      "titre": "Tous les modules terminés",
      "date": "2027-01-31"
    }
  ],
  "cette_semaine": [
    {
      "date": "2026-12-07",
      "creneau": "20:00-22:00",
      "objectif": "Cadrage de la musculation et examen d'appli_muscu"
    },
    {
      "date": "2026-12-10",
      "creneau": "20:00-22:00",
      "objectif": "Conception et installation des outils"
    },
    {
      "date": "2026-12-12",
      "creneau": "14:00-18:00",
      "objectif": "Saisie et consultation des entraînements"
    },
    {
      "date": "2026-12-13",
      "creneau": "09:00-12:00 et 14:00-18:00",
      "objectif": "Application sur le téléphone et synchronisation"
    }
  ]
}
```

---

## Annexe : organisation.json

```json
{
  "mis_a_jour_le": "2026-12-07",
  "hypotheses_a_confirmer": [
    "Sommeil de 22h30 à 6h30",
    "Repas et douche de 19h à 20h",
    "Les promenades du chien ont les mêmes horaires le week-end",
    "WoW le mercredi et le vendredi soir"
  ],
  "contraintes": {
    "tous_les_jours": [
      "Promenade du chien le matin (avant le travail en semaine)",
      "Promenade du chien de 18h30 à 19h",
      "Promenade du chien de 22h à 22h30",
      "8h de sommeil"
    ],
    "lundi_au_vendredi": [
      "Travail de 8h à 17h (aucun travail sur le projet)",
      "Salle de sport de 17h à 18h30"
    ],
    "mardi": ["Magic à partir de 19h30"],
    "samedi": ["Entretien de la maison le matin"],
    "loisirs": ["WoW au moins 2 soirs par semaine"]
  },
  "semaine_type": {
    "lundi": { "soiree": "Projet", "creneaux_projet": [{ "debut": "20:00", "fin": "22:00" }] },
    "mardi": { "soiree": "Magic", "creneaux_projet": [] },
    "mercredi": { "soiree": "WoW", "creneaux_projet": [] },
    "jeudi": { "soiree": "Projet", "creneaux_projet": [{ "debut": "20:00", "fin": "22:00" }] },
    "vendredi": { "soiree": "WoW", "creneaux_projet": [] },
    "samedi": { "soiree": "Libre", "creneaux_projet": [{ "debut": "14:00", "fin": "18:00" }] },
    "dimanche": {
      "soiree": "Libre",
      "creneaux_projet": [
        { "debut": "09:00", "fin": "12:00" },
        { "debut": "14:00", "fin": "18:00" }
      ]
    }
  }
}

```
