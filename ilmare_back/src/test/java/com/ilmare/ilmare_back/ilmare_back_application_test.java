package com.ilmare.ilmare_back;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

// @SpringBootTest démarre toute l'application, base comprise.
// MockMvc envoie de fausses requêtes web, sans ouvrir de port.
@SpringBootTest
@AutoConfigureMockMvc
class ilmare_back_application_test {

    // Dans un test, Spring remplit directement ce champ
    @Autowired
    private MockMvc mock_mvc;

    // Vérifie que le serveur démarre, répond, et que les tests n'utilisent pas la vraie base
    @Test
    void status_uses_test_database() throws Exception {
        mock_mvc.perform(get("/api/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.application").value("ilmare_back"))
                .andExpect(jsonPath("$.database_name").value("ilmare_test"));
    }
}
