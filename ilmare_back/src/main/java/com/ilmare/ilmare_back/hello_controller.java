package com.ilmare.ilmare_back;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Indique à Spring que cette classe répond à des requêtes web
@RestController
public class hello_controller {

    // Cette méthode est appelée quand on ouvre /api/hello
    @GetMapping("/api/hello")
    public String say_hello() {
        return "Bonjour depuis Ilmarë !";
    }

    // Cette méthode est appelée quand on ouvre /api/hello
    @GetMapping("/api/goodbye")
    public String say_goodbye() {
        return "A bientôt !";
    }
}
