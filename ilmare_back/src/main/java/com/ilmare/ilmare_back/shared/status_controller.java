package com.ilmare.ilmare_back.shared;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Permet de vérifier que le serveur tourne et qu'il est bien relié à PostgreSQL
@RestController
public class status_controller {

    private final String application_name;
    private final JdbcClient jdbc_client;

    // Injection de dépendances : on ne fait jamais « new status_controller(...) ».
    // Spring appelle ce constructeur et fournit lui-même les paramètres.
    // @Value va chercher une valeur dans application.yaml.
    public status_controller(
            @Value("${spring.application.name}") String application_name,
            JdbcClient jdbc_client) {
        this.application_name = application_name;
        this.jdbc_client = jdbc_client;
    }

    @GetMapping("/api/status")
    public server_status get_status() {
        return new server_status(
                application_name,
                read_text("select current_database()"),
                read_text("show server_version"));
    }

    // Exécute une requête SQL qui renvoie une seule valeur texte
    private String read_text(String sql) {
        return jdbc_client.sql(sql).query(String.class).single();
    }
}
