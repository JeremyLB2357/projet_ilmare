package com.ilmare.ilmare_back;

// Décrit une série : son exercice, ses répétitions et sa charge
public record exercise_set(String exercice_name, int repetitions, double weight) {

    public double compute_volume() {
        return repetitions * weight;
    }
}
