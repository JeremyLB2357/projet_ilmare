package com.ilmare.ilmare_back.shared;

// Levée quand la ligne demandée n'existe pas (réponse 404).
// RuntimeException : Java n'oblige pas à la déclarer ni à l'attraper partout.
public class not_found_exception extends RuntimeException {

    public not_found_exception(String message) {
        super(message);
    }
}
