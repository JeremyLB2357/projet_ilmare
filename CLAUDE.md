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
