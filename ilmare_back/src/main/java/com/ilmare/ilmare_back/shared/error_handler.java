package com.ilmare.ilmare_back.shared;

import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.support.DefaultMessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Transforme les exceptions de tous les controllers en réponses JSON.
// Spring appelle la méthode dont @ExceptionHandler correspond à l'exception levée.
@RestControllerAdvice
public class error_handler {

    private static final Logger logger = LoggerFactory.getLogger(error_handler.class);

    @ExceptionHandler(not_found_exception.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public error_data handle_not_found(not_found_exception exception) {
        return new error_data(exception.getMessage());
    }

    @ExceptionHandler(invalid_data_exception.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public error_data handle_invalid_data(invalid_data_exception exception) {
        return new error_data(exception.getMessage());
    }

    // Une annotation (@NotBlank, @Positive...) n'est pas respectée
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public error_data handle_validation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getAllErrors().stream()
                .map(DefaultMessageSourceResolvable::getDefaultMessage)
                .distinct()
                .sorted()
                .collect(Collectors.joining(" "));
        return new error_data(message);
    }

    // Le JSON est mal écrit, ou une valeur n'a pas le bon type
    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public error_data handle_unreadable_json(HttpMessageNotReadableException exception) {
        return new error_data("Les données reçues sont illisibles.");
    }

    // PostgreSQL refuse l'enregistrement (par exemple un temp_id déjà utilisé).
    // Le détail est écrit dans la console du serveur.
    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public error_data handle_conflict(DataIntegrityViolationException exception) {
        logger.warn("Enregistrement refusé par la base", exception);
        return new error_data("La base a refusé l'enregistrement : il contredit des données existantes.");
    }
}
