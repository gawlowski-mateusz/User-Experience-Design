package pl.recipebox.demo;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import pl.recipebox.config.RecipeBoxProperties;
import pl.recipebox.plan.PlanEntry;
import pl.recipebox.plan.PlanRepository;
import pl.recipebox.recipe.Category;
import pl.recipebox.recipe.Ingredient;
import pl.recipebox.recipe.Recipe;
import pl.recipebox.recipe.RecipeRepository;
import pl.recipebox.recipe.Step;
import pl.recipebox.recipe.Visibility;
import pl.recipebox.user.User;
import pl.recipebox.user.UserRepository;

/**
 * Dane przykładowe do demonstracji i testów użyteczności (te same przepisy co w makiecie z zadania 5):
 * konto demo@recipebox.pl / Obiad2026! z 12 przepisami (5 ulubionych) oraz 7 przepisów od innych użytkowników.
 * Ładowane tylko do pustej bazy, gdy recipebox.demo-data = true.
 */
@Component
public class DemoDataLoader implements ApplicationRunner {

    public static final String DEMO_EMAIL = "demo@recipebox.pl";
    public static final String DEMO_PASSWORD = "Obiad2026!";

    private static final Logger log = LoggerFactory.getLogger(DemoDataLoader.class);

    private final UserRepository users;
    private final RecipeRepository recipes;
    private final PlanRepository plan;
    private final PasswordEncoder encoder;
    private final RecipeBoxProperties props;

    public DemoDataLoader(UserRepository users, RecipeRepository recipes, PlanRepository plan, PasswordEncoder encoder,
                          RecipeBoxProperties props) {
        this.users = users;
        this.recipes = recipes;
        this.plan = plan;
        this.encoder = encoder;
        this.props = props;
    }

    private record I(String qty, String unit, String name, int dep) {
    }

    private record S(String text, Integer timer, List<Integer> refs) {
    }

    private static I i(String qty, String unit, String name, int dep) {
        return new I(qty, unit, name, dep);
    }

    private static S s(String text, Integer timer, Integer... refs) {
        return new S(text, timer, List.of(refs));
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!props.demoData() || users.count() > 0) {
            return;
        }
        User demo = user(DEMO_EMAIL, DEMO_PASSWORD);
        demo.setMealTypes(List.of("Obiad"));
        demo.setMealTypesConfigured(true);

        List<Recipe> mine = new ArrayList<>();
        mine.add(recipe(demo, "Pierogi ruskie", Category.OBIAD, 90, 520, 4, 18, 16, 76, true,
                List.of(i("500", "g", "mąka pszenna", 3), i("2", "szt.", "jajka", 2), i("1", "kg", "ziemniaki", 0),
                        i("250", "g", "twaróg", 2), i("2", "szt.", "cebula", 0), i("1", "łyżeczka", "sól", 4)),
                List.of(s("Ugotuj ziemniaki w osolonej wodzie do miękkości.", 25, 2, 5),
                        s("Zeszklij pokrojoną w kostkę cebulę.", null, 4),
                        s("Przeciśnij ziemniaki i wymieszaj z twarogiem oraz cebulą.", null, 2, 3, 4),
                        s("Zagnieć ciasto z mąki, jajek i ciepłej wody.", null, 0, 1),
                        s("Rozwałkuj ciasto i wykrój szklanką krążki.", null),
                        s("Nałóż farsz na krążki i dokładnie sklej brzegi.", null),
                        s("Gotuj pierogi partiami 3 minuty od wypłynięcia.", 3))));
        mine.add(recipe(demo, "Zupa pomidorowa", Category.ZUPA, 40, 210, 4, 8, 6, 30, true,
                List.of(i("1.5", "l", "bulion warzywny", 5), i("500", "ml", "passata pomidorowa", 5),
                        i("2", "szt.", "marchew", 0), i("200", "ml", "śmietana 18%", 2), i("100", "g", "ryż", 3)),
                List.of(s("Zagotuj bulion z pokrojoną marchewką.", 15, 0, 2), s("Dodaj passatę i ugotowany ryż.", null, 1, 4),
                        s("Zahartuj śmietanę i wlej do zupy.", null, 3))));
        mine.add(recipe(demo, "Kotlety mielone z ziemniakami", Category.OBIAD, 45, 610, 4, 32, 34, 40, true,
                List.of(i("500", "g", "mięso mielone wieprzowe", 1), i("1", "szt.", "jajka", 2),
                        i("50", "g", "bułka tarta", 3), i("1", "szt.", "cebula", 0), i("4", "szt.", "ziemniaki", 0)),
                List.of(s("Wymieszaj mięso z jajkiem, cebulą i bułką tartą.", null, 0, 1, 2, 3),
                        s("Uformuj kotlety i obtocz w bułce.", null, 2),
                        s("Smaż po 5 minut z każdej strony, podawaj z ziemniakami.", 10, 4))));
        mine.add(recipe(demo, "Spaghetti bolognese", Category.OBIAD, 35, 680, 4, 30, 22, 85, false,
                List.of(i("400", "g", "makaron spaghetti", 3), i("400", "g", "mięso mielone wołowe", 1),
                        i("500", "ml", "passata pomidorowa", 5), i("1", "szt.", "cebula", 0), i("2", "ząbki", "czosnek", 0)),
                List.of(s("Podsmaż cebulę z czosnkiem, dodaj mięso.", null, 1, 3, 4), s("Wlej passatę i duś 20 minut.", 20, 2),
                        s("Ugotuj makaron al dente i wymieszaj z sosem.", 9, 0))));
        mine.add(recipe(demo, "Pieczona ryba z warzywami", Category.OBIAD, 40, 390, 2, 34, 14, 28, false,
                List.of(i("400", "g", "filet z dorsza", 1), i("2", "szt.", "marchew", 0), i("1", "szt.", "cukinia", 0),
                        i("2", "łyżki", "oliwa", 4), i("1", "szt.", "cytryna", 0)),
                List.of(s("Pokrój warzywa i ułóż w naczyniu.", null, 1, 2), s("Połóż rybę, skrop oliwą i sokiem z cytryny.", null, 0, 3, 4),
                        s("Piecz 25 minut w 200°C.", 25))));
        Recipe rosol = recipe(demo, "Rosół", Category.ZUPA, 150, 180, 6, 14, 8, 12, true,
                List.of(i("1", "kg", "porcja rosołowa", 1), i("3", "szt.", "marchew", 0), i("2", "szt.", "pietruszka", 0),
                        i("1", "szt.", "seler", 0), i("200", "g", "makaron nitki", 3)),
                List.of(s("Zalej mięso zimną wodą i powoli zagotuj.", 60, 0), s("Dodaj warzywa i gotuj na małym ogniu.", 90, 1, 2, 3),
                        s("Podawaj z ugotowanym makaronem.", null, 4)));
        mine.add(rosol);
        mine.add(recipe(demo, "Ciasto drożdżowe ze śliwkami", Category.DESER, 150, 340, 12, 6, 10, 55, false,
                List.of(i("500", "g", "mąka pszenna", 3), i("25", "g", "drożdże świeże", 2), i("250", "ml", "mleko", 2),
                        i("100", "g", "cukier", 3), i("80", "g", "masło", 2), i("2", "szt.", "jajka", 2), i("1", "kg", "śliwki", 0)),
                List.of(s("Rozpuść drożdże w ciepłym mleku z łyżką cukru.", null, 1, 2, 3),
                        s("Odstaw zaczyn na 10 minut, aż się spieni.", 10),
                        s("Wsyp mąkę do miski, dodaj zaczyn, jajka i resztę cukru.", null, 0, 5, 3),
                        s("Dodaj roztopione masło i wyrabiaj ciasto przez 10 minut.", 10, 4),
                        s("Przykryj ściereczką i odstaw do wyrośnięcia na 40 minut.", 40),
                        s("Przełóż ciasto do formy i ułóż na nim połówki śliwek.", null, 6),
                        s("Piecz 45 minut w 180°C.", 45))));
        mine.add(recipe(demo, "Naleśniki z serem", Category.DESER, 40, 450, 4, 20, 14, 58, false,
                List.of(i("250", "g", "mąka pszenna", 3), i("500", "ml", "mleko", 2), i("2", "szt.", "jajka", 2),
                        i("400", "g", "twaróg", 2)),
                List.of(s("Zmiksuj mąkę, mleko i jajka na gładkie ciasto.", null, 0, 1, 2), s("Smaż cienkie naleśniki.", null),
                        s("Nałóż twaróg i zwiń naleśniki.", null, 3))));
        mine.add(recipe(demo, "Sernik babci", Category.DESER, 80, 380, 12, 12, 20, 36, true,
                List.of(i("1", "kg", "twaróg sernikowy", 2), i("5", "szt.", "jajka", 2), i("200", "g", "cukier", 3),
                        i("100", "g", "masło", 2)),
                List.of(s("Utrzyj masło z cukrem, dodawaj jajka.", null, 1, 2, 3), s("Dodaj twaróg i wymieszaj.", null, 0),
                        s("Piecz 60 minut w 170°C.", 60))));
        mine.add(recipe(demo, "Gulasz wieprzowy", Category.OBIAD, 90, 560, 4, 36, 30, 22, false,
                List.of(i("800", "g", "łopatka wieprzowa", 1), i("2", "szt.", "cebula", 0), i("1", "szt.", "papryka", 0),
                        i("1", "łyżka", "papryka słodka", 4)),
                List.of(s("Obsmaż mięso pokrojone w kostkę.", null, 0), s("Dodaj cebulę, paprykę i przyprawy.", null, 1, 2, 3),
                        s("Duś pod przykryciem 60 minut.", 60))));
        mine.add(recipe(demo, "Sałatka grecka", Category.KOLACJA, 15, 290, 2, 10, 22, 12, false,
                List.of(i("2", "szt.", "pomidory", 0), i("1", "szt.", "ogórek", 0), i("150", "g", "ser feta", 2),
                        i("50", "g", "oliwki", 5)),
                List.of(s("Pokrój warzywa i ser.", null, 0, 1, 2), s("Wymieszaj z oliwkami i oliwą.", null, 3))));
        mine.add(recipe(demo, "Owsianka z owocami", Category.SNIADANIE, 10, 330, 1, 11, 7, 54, false,
                List.of(i("60", "g", "płatki owsiane", 3), i("250", "ml", "mleko", 2), i("1", "szt.", "banan", 0)),
                List.of(s("Zagotuj płatki w mleku.", 5, 0, 1), s("Dodaj pokrojonego banana.", null, 2))));
        // Daty dodania co minutę: „najnowsze” w książce zaczynają się od pierogów, jak w makiecie z zadania 5.
        Instant base = Instant.now();
        for (int k = 0; k < mine.size(); k++) {
            mine.get(k).setCreatedAt(base.minusSeconds(60L * k));
        }
        recipes.saveAll(mine);

        User ola = user("ola.gotuje@recipebox.pl", "Autor2026!");
        User student = user("kuchnia_studenta@recipebox.pl", "Autor2026!");
        User pyszne = user("pyszne.domowe@recipebox.pl", "Autor2026!");
        User marta = user("marta.wege@recipebox.pl", "Autor2026!");
        User michal = user("fit.michal@recipebox.pl", "Autor2026!");

        List<Recipe> others = new ArrayList<>();
        others.add(pub(recipe(ola, "Makaron z pieczarkami i szpinakiem", Category.OBIAD, 25, 520, 2, 19, 18, 68, false,
                List.of(i("200", "g", "makaron penne", 3), i("300", "g", "pieczarki", 0), i("100", "g", "szpinak", 0),
                        i("2", "ząbki", "czosnek", 0), i("100", "ml", "śmietana 18%", 2), i("30", "g", "parmezan", 2)),
                List.of(s("Ugotuj makaron al dente.", 10, 0), s("Podsmaż pieczarki z czosnkiem.", null, 1, 3),
                        s("Dodaj szpinak i śmietanę, duś 3 minuty.", 3, 2, 4), s("Wymieszaj z makaronem i posyp parmezanem.", null, 5)))));
        others.add(pub(recipe(student, "Penne z sosem pieczarkowym", Category.OBIAD, 30, 580, 2, 18, 22, 74, false,
                List.of(i("250", "g", "makaron penne", 3), i("250", "g", "pieczarki", 0), i("1", "szt.", "cebula", 0),
                        i("150", "ml", "śmietana 30%", 2)),
                List.of(s("Ugotuj makaron.", 10, 0), s("Podsmaż cebulę i pieczarki.", null, 1, 2),
                        s("Dodaj śmietanę i połącz z makaronem.", null, 3)))));
        others.add(pub(recipe(pyszne, "Makaron z pieczarkami w sosie śmietanowym", Category.OBIAD, 25, 720, 2, 20, 34, 80, false,
                List.of(i("250", "g", "makaron tagliatelle", 3), i("300", "g", "pieczarki", 0), i("200", "ml", "śmietana 30%", 2),
                        i("50", "g", "masło", 2)),
                List.of(s("Ugotuj makaron.", 8, 0), s("Podsmaż pieczarki na maśle.", null, 1, 3), s("Dodaj śmietanę i makaron.", null, 2)))));
        others.add(pub(recipe(marta, "Curry z ciecierzycą", Category.OBIAD, 35, 480, 4, 17, 14, 62, false,
                List.of(i("2", "puszki", "ciecierzyca", 3), i("400", "ml", "mleko kokosowe", 2), i("1", "szt.", "cebula", 0),
                        i("2", "łyżki", "pasta curry", 4), i("200", "g", "ryż basmati", 3)),
                List.of(s("Podsmaż cebulę z pastą curry.", null, 2, 3), s("Dodaj ciecierzycę i mleko kokosowe, gotuj 15 minut.", 15, 0, 1),
                        s("Podawaj z ugotowanym ryżem.", 12, 4)))));
        others.add(pub(recipe(michal, "Kurczak teriyaki z ryżem", Category.OBIAD, 25, 550, 2, 40, 12, 60, false,
                List.of(i("300", "g", "filet z kurczaka", 1), i("150", "g", "ryż", 3), i("3", "łyżki", "sos teriyaki", 4),
                        i("1", "szt.", "brokuł", 0)),
                List.of(s("Ugotuj ryż.", 12, 1), s("Podsmaż kurczaka, dodaj sos teriyaki.", null, 0, 2),
                        s("Dodaj brokuł i duś 5 minut.", 5, 3)))));
        others.add(pub(recipe(student, "Jajecznica ze szczypiorkiem", Category.SNIADANIE, 10, 350, 1, 22, 26, 3, false,
                List.of(i("3", "szt.", "jajka", 2), i("10", "g", "masło", 2), i("1", "pęczek", "szczypior", 0)),
                List.of(s("Rozpuść masło na patelni.", null, 1), s("Wbij jajka i mieszaj do ścięcia.", 3, 0),
                        s("Posyp szczypiorem.", null, 2)))));
        others.add(pub(recipe(ola, "Risotto z pieczarkami", Category.OBIAD, 40, 550, 3, 14, 16, 82, false,
                List.of(i("250", "g", "ryż arborio", 3), i("300", "g", "pieczarki", 0), i("1", "l", "bulion warzywny", 5),
                        i("40", "g", "parmezan", 2)),
                List.of(s("Podsmaż ryż i pieczarki.", null, 0, 1), s("Dolewaj bulion i mieszaj 20 minut.", 20, 2),
                        s("Dodaj parmezan.", null, 3)))));
        recipes.saveAll(others);

        LocalDate today = props.demoToday() == null || props.demoToday().isBlank()
                ? LocalDate.now(ZoneId.of("Europe/Warsaw")) : LocalDate.parse(props.demoToday());
        plan.save(new PlanEntry(demo.getId(), today, "Obiad", rosol.getId()));

        log.info("[RecipeBox] Załadowano dane przykładowe. Konto demonstracyjne: {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
    }

    private User user(String email, String password) {
        String name = email.substring(0, email.indexOf('@'));
        return users.save(new User(email, encoder.encode(password), name));
    }

    private static Recipe pub(Recipe r) {
        r.setVisibility(Visibility.PUBLIC);
        return r;
    }

    private static Recipe recipe(User owner, String name, Category cat, int time, int kcal, int servings, int b, int t, int w,
                                 boolean fav, List<I> ingredients, List<S> steps) {
        Recipe r = new Recipe(owner);
        r.setName(name);
        r.setCategory(cat);
        r.setTimeMinutes(time);
        r.setKcal(kcal);
        r.setServings(servings);
        r.setProtein(b);
        r.setFat(t);
        r.setCarbs(w);
        r.setFavorite(fav);
        r.setIngredients(ingredients.stream()
                .map(x -> new Ingredient(new BigDecimal(x.qty()), x.unit(), x.name(), x.dep())).toList());
        r.setSteps(steps.stream().map(x -> new Step(x.text(), x.timer(), x.refs())).toList());
        return r;
    }
}
