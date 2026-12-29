package com.ilmare.ilmare_back;

import java.util.List;

public record workout_session(String name, List<exercise_set> sets) {

    // Additionne le volume de toutes les séries
    public double compute_total_volume() {
        double total = 0;
        for (exercise_set current_set : sets) {
            total = total + current_set.compute_volume();
        }
        return total;
    }

    // Cherche la série la plus lourde
    public exercise_set find_heaviest_set() {
        exercise_set heaviest_set = sets.getFirst();
        for (exercise_set current_set : sets) {
            if (current_set.weight() > heaviest_set.weight()) {
                heaviest_set = current_set;
            }
        }
        return heaviest_set;
    }
}
