package com.tasktracker;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:tasktests;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@Transactional
class TaskApiTests {
    @Autowired MockMvc api;

    private static final String VALID = """
            {"title":"  Viết báo cáo  ","description":"Tuần 1","status":"TODO",
             "priority":"HIGH","dueDate":"2028-02-29","category":"Công việc"}
            """;

    @Test
    void taskLifecycle() throws Exception {
        String location = api.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.title").value("Viết báo cáo"))
                .andExpect(jsonPath("$.dueDate").value("2028-02-29"))
                .andReturn().getResponse().getHeader("Location");

        api.perform(get("/api/tasks")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].category").value("Công việc"));

        api.perform(patch(location + "/status").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.description").value("Tuần 1"))
                .andExpect(jsonPath("$.priority").value("HIGH"));

        api.perform(put(location).contentType(MediaType.APPLICATION_JSON).content("""
                {"title":"Gửi báo cáo","status":"DONE","priority":"LOW"}
                """)).andExpect(status().isOk());

        api.perform(get(location)).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.title").value("Gửi báo cáo"))
                .andExpect(jsonPath("$.dueDate").isEmpty())
                .andExpect(jsonPath("$.category").value(""));

        api.perform(delete(location)).andExpect(status().isNoContent());
        api.perform(get(location)).andExpect(status().isNotFound()).andExpect(jsonPath("$.message").isString());
        api.perform(get("/api/tasks")).andExpect(jsonPath("$").isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{}", "{\"title\":\"Task\"}", "{\"title\":\"  \",\"status\":\"TODO\",\"priority\":\"MEDIUM\"}",
            "{\"title\":\"Task\",\"status\":\"OTHER\",\"priority\":\"HIGH\"}",
            "{\"title\":\"Task\",\"status\":1,\"priority\":\"HIGH\"}",
            "{\"title\":\"Task\",\"status\":\"TODO\",\"priority\":\"HIGH\",\"dueDate\":\"2027-02-29\"}"
    })
    void rejectsBadInput(String body) throws Exception {
        api.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").isString());
        api.perform(get("/api/tasks")).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void rejectsLongFieldsAndMissingStatus() throws Exception {
        api.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON)
                        .content(VALID.replace("Viết báo cáo", "a".repeat(161))))
                .andExpect(status().isBadRequest());
        api.perform(patch("/api/tasks/99/status").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void doesNotCreateMissingTasksOnUpdate() throws Exception {
        api.perform(put("/api/tasks/99").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isNotFound());
        api.perform(patch("/api/tasks/99/status").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"DONE\"}"))
                .andExpect(status().isNotFound());
        api.perform(delete("/api/tasks/99")).andExpect(status().isNotFound());
        api.perform(get("/api/tasks")).andExpect(jsonPath("$").isEmpty());
    }
}
