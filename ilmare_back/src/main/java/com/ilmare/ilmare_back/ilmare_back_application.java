package com.ilmare.ilmare_back;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Point de départ du serveur. Au lancement, Spring parcourt ce package et ses
// sous-packages pour trouver les classes annotées (@RestController, @Service...),
// puis il les crée et les relie entre elles.
@SpringBootApplication
public class ilmare_back_application {

    static void main(String[] args) {
        SpringApplication.run(ilmare_back_application.class, args);
    }
}
