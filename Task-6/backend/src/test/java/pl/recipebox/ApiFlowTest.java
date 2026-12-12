package pl.recipebox;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pl.recipebox.auth.MailService;
import pl.recipebox.demo.DemoDataLoader;

/** Testy przepływów z przypadków użycia PU1–PU7 na bazie H2 z danymi przykładowymi. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@TestPropertySource(properties = "recipebox.demo-today=2026-11-22")
class ApiFlowTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper json;

    @MockitoBean
    MailService mail;

    // ------------------------------------------------------------------ pomocnicze

    private JsonNode call(MockHttpServletRequestBuilder req, String token, Object body, int expectedStatus) throws Exception {
        if (token != null) {
            req.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            req.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        }
        String out = mvc.perform(req).andExpect(status().is(expectedStatus)).andReturn().getResponse()
                .getContentAsString();
        return out.isEmpty() ? null : json.readTree(out);
    }

    private String login(String email, String password) throws Exception {
        return call(post("/api/auth/login"), null, Map.of("email", email, "password", password), 200)
                .get("token").asText();
    }

    private String demo() throws Exception {
        return login(DemoDataLoader.DEMO_EMAIL, DemoDataLoader.DEMO_PASSWORD);
    }

    private String newUser() throws Exception {
        String email = "u" + UUID.randomUUID().toString().substring(0, 8) + "@poczta.pl";
        return call(post("/api/auth/register"), null, Map.of("email", email, "password", "Obiad2026!"), 201)
                .get("token").asText();
    }

    private long idByName(JsonNode list, String name) {
        for (JsonNode n : list) {
            if (n.get("name").asText().equals(name)) {
                return n.get("id").asLong();
            }
        }
        throw new AssertionError("Brak przepisu " + name);
    }

    // ------------------------------------------------------------------ PU5 konto

    @Test
    void registrationValidatesFieldsInPolish() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"zly-adres\",\"password\":\"krotkie\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.email").value("Wpisz adres e-mail, np. jan@poczta.pl."))
                .andExpect(jsonPath("$.fields.password").exists());
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        call(post("/api/auth/register"), null, Map.of("email", "DEMO@recipebox.pl", "password", "Haslo1234"), 409);
    }

    @Test
    void wrongPasswordGives401AndApiRequiresToken() throws Exception {
        call(post("/api/auth/login"), null, Map.of("email", DemoDataLoader.DEMO_EMAIL, "password", "zle"), 401);
        mvc.perform(get("/api/recipes")).andExpect(status().isUnauthorized());
    }

    @Test
    void passwordResetWithEmailedCode() throws Exception {
        String email = "reset" + UUID.randomUUID().toString().substring(0, 6) + "@poczta.pl";
        call(post("/api/auth/register"), null, Map.of("email", email, "password", "Stare1234"), 201);
        call(post("/api/auth/forgot-password"), null, Map.of("email", email), 200);
        ArgumentCaptor<String> code = ArgumentCaptor.forClass(String.class);
        verify(mail).sendResetCode(eq(email), code.capture(), anyInt());
        assertThat(code.getValue()).matches("\\d{6}");

        String wrong = code.getValue().equals("000000") ? "111111" : "000000";
        call(post("/api/auth/reset-password"), null, Map.of("email", email, "code", wrong, "newPassword", "Nowe12345"), 400);
        call(post("/api/auth/reset-password"), null,
                Map.of("email", email, "code", code.getValue(), "newPassword", "Nowe12345"), 200);
        login(email, "Nowe12345");
        call(post("/api/auth/login"), null, Map.of("email", email, "password", "Stare1234"), 401);
        // kod jest jednorazowy
        call(post("/api/auth/reset-password"), null,
                Map.of("email", email, "code", code.getValue(), "newPassword", "Inne12345"), 400);
    }

    @Test
    void forgotPasswordDoesNotRevealUnknownEmail() throws Exception {
        call(post("/api/auth/forgot-password"), null, Map.of("email", "nikt@poczta.pl"), 200);
        verify(mail, org.mockito.Mockito.never()).sendResetCode(eq("nikt@poczta.pl"), anyString(), anyInt());
    }

    // ------------------------------------------------------------------ PU1 książka przepisów

    @Test
    void recipeCrudWithSoftDeleteAndRestore() throws Exception {
        String t = newUser();
        assertThat(call(get("/api/recipes"), t, null, 200)).isEmpty();

        Map<String, Object> body = Map.of("name", "Placki ziemniaczane", "category", "OBIAD", "timeMinutes", 40,
                "servings", 4, "ingredients", List.of(
                        Map.of("quantity", 1, "unit", "kg", "name", "ziemniaki"),
                        Map.of("quantity", 3, "unit", "łyżki", "name", "mąka pszenna"),
                        Map.of("name", "olej do smażenia")),
                "steps", List.of(Map.of("text", "Zetrzyj ziemniaki."), Map.of("text", "Smaż z obu stron.")));
        JsonNode created = call(post("/api/recipes"), t, body, 201);
        long id = created.get("id").asLong();
        assertThat(created.get("visibility").asText()).isEqualTo("PRIVATE");
        assertThat(created.get("ingredients").get(0).get("department").asInt()).isEqualTo(0);
        assertThat(created.get("ingredients").get(1).get("department").asInt()).isEqualTo(3);

        call(patch("/api/recipes/" + id + "/favorite"), t, Map.of("favorite", true), 200);
        assertThat(call(get("/api/recipes/" + id), t, null, 200).get("favorite").asBoolean()).isTrue();

        call(delete("/api/recipes/" + id), t, null, 204);
        assertThat(call(get("/api/recipes"), t, null, 200)).isEmpty();
        call(post("/api/recipes/" + id + "/restore"), t, null, 200);
        assertThat(call(get("/api/recipes"), t, null, 200)).hasSize(1);
    }

    @Test
    void recipeValidationReportsMissingFields() throws Exception {
        mvc.perform(post("/api/recipes").header("Authorization", "Bearer " + newUser())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"ingredients\":[],\"steps\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.name").value("Wpisz nazwę przepisu."))
                .andExpect(jsonPath("$.fields.category").value("Wybierz rodzaj dania."))
                .andExpect(jsonPath("$.fields.ingredients").value("Dodaj co najmniej jeden składnik."));
    }

    @Test
    void cannotEditSomeoneElsesRecipe() throws Exception {
        String t = demo();
        long curry = idByName(call(get("/api/recipes/search?scope=OTHERS&q=curry"), t, null, 200), "Curry z ciecierzycą");
        call(patch("/api/recipes/" + curry + "/favorite"), t, Map.of("favorite", true), 403);
    }

    // ------------------------------------------------------------------ PU2 wyszukiwanie

    @Test
    void searchByPhraseWithSpacesFindsRecipes() throws Exception {
        String t = demo();
        JsonNode res = call(get("/api/recipes/search?q=makaron pieczarki"), t, null, 200);
        assertThat(res.size()).isGreaterThanOrEqualTo(3);
    }

    @Test
    void searchByIngredientTokensAndFilters() throws Exception {
        String t = demo();
        JsonNode res = call(get("/api/recipes/search?ingredients=makaron,pieczarki&maxTime=30&maxKcal=600"), t, null, 200);
        List<String> names = new ArrayList<>();
        res.forEach(n -> names.add(n.get("name").asText()));
        assertThat(names).contains("Makaron z pieczarkami i szpinakiem", "Penne z sosem pieczarkowym")
                .doesNotContain("Makaron z pieczarkami w sosie śmietanowym");

        JsonNode protein = call(get("/api/recipes/search?minProtein=30&scope=MINE"), t, null, 200);
        protein.forEach(n -> assertThat(n.get("protein").asInt()).isGreaterThanOrEqualTo(30));
        assertThat(protein.size()).isGreaterThan(0);

        JsonNode inflected = call(get("/api/recipes/search?ingredients=ziemniak"), t, null, 200);
        assertThat(inflected.size()).isGreaterThanOrEqualTo(2);
    }

    // ------------------------------------------------------------------ PU6 przepisy od innych

    @Test
    void copyRecipeFromOthersOnlyOnce() throws Exception {
        String t = newUser();
        long curry = idByName(call(get("/api/recipes/search?q=curry"), t, null, 200), "Curry z ciecierzycą");
        JsonNode first = call(post("/api/recipes/" + curry + "/copy"), t, null, 200);
        assertThat(first.get("created").asBoolean()).isTrue();
        assertThat(first.get("recipe").get("copiedFromAuthor").asText()).isEqualTo("marta.wege");
        assertThat(first.get("recipe").get("mine").asBoolean()).isTrue();
        JsonNode second = call(post("/api/recipes/" + curry + "/copy"), t, null, 200);
        assertThat(second.get("created").asBoolean()).isFalse();
        assertThat(call(get("/api/recipes/" + curry), t, null, 200).get("myCopyId").asLong())
                .isEqualTo(first.get("recipe").get("id").asLong());
    }

    // ------------------------------------------------------------------ PU3 plan tygodnia

    @Test
    void planAddMoveWithSwapAndAutoCopy() throws Exception {
        String t = newUser();
        long curry = idByName(call(get("/api/recipes/search?q=curry"), t, null, 200), "Curry z ciecierzycą");
        JsonNode added = call(post("/api/plan"), t, Map.of("date", "2026-11-25", "mealType", "Obiad", "recipeId", curry), 201);
        // R10: przepis od innych trafia do planu jako kopia w książce
        assertThat(added.get("copiedToBook").asBoolean()).isTrue();
        assertThat(added.get("entry").get("recipeId").asLong()).isNotEqualTo(curry);
        assertThat(call(get("/api/recipes"), t, null, 200)).hasSize(1);

        long jajecznica = idByName(call(get("/api/recipes/search?q=jajecznica"), t, null, 200), "Jajecznica ze szczypiorkiem");
        JsonNode second = call(post("/api/plan"), t, Map.of("date", "2026-11-28", "mealType", "Obiad", "recipeId", jajecznica), 201);

        long wedId = added.get("entry").get("id").asLong();
        JsonNode moved = call(put("/api/plan/" + wedId), t, Map.of("date", "2026-11-28"), 200);
        assertThat(moved.get("entry").get("date").asText()).isEqualTo("2026-11-28");
        assertThat(moved.get("swapped").get("id").asLong()).isEqualTo(second.get("entry").get("id").asLong());
        assertThat(moved.get("swapped").get("date").asText()).isEqualTo("2026-11-25");

        JsonNode week = call(get("/api/plan?from=2026-11-23&to=2026-11-29"), t, null, 200);
        assertThat(week).hasSize(2);
        call(delete("/api/plan/" + wedId), t, null, 204);
        assertThat(call(get("/api/plan?from=2026-11-23&to=2026-11-29"), t, null, 200)).hasSize(1);

        call(post("/api/plan"), t, Map.of("date", "2026-11-25", "mealType", "Lunch", "recipeId", jajecznica), 400);
    }

    @Test
    void profileMealTypesAreSaved() throws Exception {
        String t = newUser();
        JsonNode p = call(get("/api/profile"), t, null, 200);
        assertThat(p.get("mealTypesConfigured").asBoolean()).isFalse();
        JsonNode upd = call(put("/api/profile"), t,
                Map.of("mealTypes", List.of("Kolacja", "Obiad"), "mealTypesConfigured", true, "theme", "DARK"), 200);
        assertThat(upd.get("mealTypes").get(0).asText()).isEqualTo("Obiad");
        assertThat(upd.get("theme").asText()).isEqualTo("DARK");
        call(put("/api/profile"), t, Map.of("mealTypes", List.of()), 400);
    }

    // ------------------------------------------------------------------ PU4 lista zakupów

    @Test
    void shoppingListFromPlanSumsQuantitiesAndSkipsWhatIsAtHome() throws Exception {
        String t = demo();
        JsonNode mine = call(get("/api/recipes"), t, null, 200);
        String[][] week = {{"2026-11-23", "Zupa pomidorowa"}, {"2026-11-24", "Kotlety mielone z ziemniakami"},
                {"2026-11-25", "Pierogi ruskie"}, {"2026-11-26", "Spaghetti bolognese"},
                {"2026-11-27", "Pieczona ryba z warzywami"}, {"2026-11-29", "Rosół"}};
        for (String[] d : week) {
            call(post("/api/plan"), t, Map.of("date", d[0], "mealType", "Obiad", "recipeId", idByName(mine, d[1])), 201);
        }
        JsonNode preview = call(get("/api/shopping/preview?from=2026-11-23&to=2026-11-29"), t, null, 200);
        assertThat(preview.get("meals").asInt()).isEqualTo(6);
        String ziemniaki = null;
        String cebula = null;
        String marchew = null;
        for (JsonNode i : preview.get("items")) {
            switch (i.get("name").asText()) {
                case "ziemniaki" -> ziemniaki = i.get("quantityText").asText();
                case "cebula" -> cebula = i.get("quantityText").asText();
                case "marchew" -> marchew = i.get("quantityText").asText();
                default -> { }
            }
        }
        assertThat(ziemniaki).isEqualTo("4 szt. + 1 kg");
        assertThat(cebula).isEqualTo("4 szt.");
        assertThat(marchew).isEqualTo("7 szt.");

        JsonNode list = call(post("/api/shopping/from-plan"), t, Map.of("from", "2026-11-23", "to", "2026-11-29",
                "exclude", List.of("ziemniaki", "jajka"), "mode", "REPLACE"), 200);
        int total = list.get("items").size();
        assertThat(total).isEqualTo(preview.get("items").size() - 2);
        assertThat(list.get("planFrom").asText()).isEqualTo("2026-11-23");

        JsonNode afterAdd = call(post("/api/shopping/items"), t, Map.of("name", "papier do pieczenia"), 200);
        JsonNode paper = afterAdd.get("items").get(total);
        assertThat(paper.get("department").asInt()).isEqualTo(5);

        long first = afterAdd.get("items").get(0).get("id").asLong();
        JsonNode checked = call(patch("/api/shopping/items/" + first), t, Map.of("checked", true), 200);
        assertThat(checked.get("checkedCount").asInt()).isEqualTo(1);

        // „Wyczyść listę” i „Cofnij”
        JsonNode snapshot = checked;
        assertThat(call(delete("/api/shopping"), t, null, 200).get("items")).isEmpty();
        List<Map<String, Object>> items = new ArrayList<>();
        for (JsonNode i : snapshot.get("items")) {
            items.add(Map.of("name", i.get("name").asText(), "department", i.get("department").asInt(),
                    "amounts", json.convertValue(i.get("amounts"), List.class),
                    "sources", json.convertValue(i.get("sources"), List.class), "checked", i.get("checked").asBoolean()));
        }
        JsonNode restored = call(put("/api/shopping"), t,
                Map.of("planFrom", "2026-11-23", "planTo", "2026-11-29", "items", items), 200);
        assertThat(restored.get("items").size()).isEqualTo(total + 1);
        assertThat(restored.get("checkedCount").asInt()).isEqualTo(1);
    }

    @Test
    void addRecipeIngredientsToListMergesAmounts() throws Exception {
        String t = newUser();
        long makaron = idByName(call(get("/api/recipes/search?q=szpinakiem"), t, null, 200),
                "Makaron z pieczarkami i szpinakiem");
        JsonNode r1 = call(post("/api/shopping/from-recipe"), t, Map.of("recipeId", makaron), 200);
        assertThat(r1.get("added").asInt()).isEqualTo(6);
        assertThat(r1.get("copiedToBook").asBoolean()).isTrue();
        long copy = r1.get("recipeId").asLong();
        JsonNode r2 = call(post("/api/shopping/from-recipe"), t, Map.of("recipeId", copy, "ingredientIndex", 1), 200);
        JsonNode pieczarki = null;
        for (JsonNode i : r2.get("list").get("items")) {
            if (i.get("name").asText().equals("pieczarki")) {
                pieczarki = i;
            }
        }
        assertThat(pieczarki).isNotNull();
        assertThat(pieczarki.get("quantityText").asText()).isEqualTo("600 g");
        assertThat(r2.get("list").get("items").size()).isEqualTo(6);
    }

    @Test
    void productsDictionaryContainsDepartments() throws Exception {
        JsonNode p = call(get("/api/products"), demo(), null, 200);
        assertThat(p.get("departments")).hasSize(6);
        assertThat(p.get("products").size()).isGreaterThan(100);
    }
}
