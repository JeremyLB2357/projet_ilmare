package com.ilmare.ilmare_back.shared;

// Levée quand les données reçues ne respectent pas une règle (réponse 400)
public class invalid_data_exception extends RuntimeException {

    public invalid_data_exception(String message) {
        super(message);
    }
}
