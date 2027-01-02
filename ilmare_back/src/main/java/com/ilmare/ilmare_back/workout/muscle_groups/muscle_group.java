package com.ilmare.ilmare_back.workout.muscle_groups;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Entité : une ligne de la table muscle_groups.
// Hibernate associe chaque champ à la colonne de même nom.
@Entity
@Table(name = "muscle_groups")
public class muscle_group {

    // L'id est attribué par PostgreSQL au moment de l'insertion (null avant)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String temp_id;
    private String name;
    // « Integer » (objet) et non « int » : le jour peut être null
    private Integer preferred_day;

    // Constructeur vide exigé par Hibernate, qui remplit ensuite les champs lui-même
    protected muscle_group() {
    }

    public muscle_group(String temp_id, String name, Integer preferred_day) {
        this.temp_id = temp_id;
        update(name, preferred_day);
    }

    // Change les valeurs modifiables. id et temp_id ne changent jamais.
    public void update(String name, Integer preferred_day) {
        this.name = name;
        this.preferred_day = preferred_day;
    }

    // Copie la ligne dans l'objet envoyé au front
    public muscle_group_data to_data() {
        return new muscle_group_data(id, temp_id, name, preferred_day);
    }
}
