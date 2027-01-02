package com.ilmare.ilmare_back.shared;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.transaction.annotation.Transactional;

// Classe mère des tests de l'API : elle fournit l'application démarrée et quelques outils.
// Les tests vont de la requête web jusqu'à PostgreSQL.
// @Transactional sur un test : tout est annulé à la fin, la base de test reste vide.
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public abstract class api_test_base {

    @Autowired
    protected MockMvc mock_mvc;

    @Autowired
    private EntityManager entity_manager;

    // Envoie du JSON. On l'écrit avec des apostrophes, plus lisibles que \" en Java.
    protected ResultActions send(MockHttpServletRequestBuilder request, String json) throws Exception {
        return mock_mvc.perform(
                request.contentType(MediaType.APPLICATION_JSON).content(json.replace('\'', '"')));
    }

    // Crée une ligne et renvoie son id
    protected long create_row(String url, String json) throws Exception {
        ResultActions result = send(MockMvcRequestBuilders.post(url), json).andExpect(status().isCreated());
        Number id = JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }

    // Hibernate garde les objets en mémoire pendant la transaction : on écrit tout en
    // base et on vide cette mémoire, pour que la lecture suivante vienne de PostgreSQL
    protected void reload_from_database() {
        entity_manager.flush();
        entity_manager.clear();
    }
}
