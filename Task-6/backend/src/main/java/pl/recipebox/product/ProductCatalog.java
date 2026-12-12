package pl.recipebox.product;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import pl.recipebox.common.TextMatch;

/**
 * Słownik produktów z działami sklepu (metafora M8 – „alejki sklepu”).
 * Służy do grupowania listy zakupów i podpowiedzi przy dopisywaniu produktu.
 */
public final class ProductCatalog {

    public static final List<String> DEPARTMENTS = List.of(
            "Warzywa i owoce", "Mięso i ryby", "Nabiał i jajka", "Pieczywo i sypkie", "Przyprawy i dodatki", "Inne");

    public static final int OTHER = 5;

    private static final Map<String, Integer> PRODUCTS = new LinkedHashMap<>();

    static {
        add(0, "ziemniaki", "cebula", "marchew", "pietruszka", "seler", "por", "czosnek", "pomidory", "ogórek", "papryka",
                "cukinia", "bakłażan", "brokuł", "kalafior", "kapusta", "kapusta kiszona", "sałata", "szpinak", "rukola",
                "pieczarki", "boczniaki", "dynia", "burak", "rzodkiewka", "szczypior", "koperek", "natka pietruszki",
                "fasolka szparagowa", "groszek", "kukurydza", "awokado", "cytryna", "limonka", "jabłka", "banan",
                "gruszki", "śliwki", "truskawki", "borówki", "maliny", "pomarańcze", "mandarynki", "winogrona", "imbir");
        add(1, "porcja rosołowa", "filet z kurczaka", "udka z kurczaka", "kurczak", "mięso mielone wieprzowe",
                "mięso mielone wołowe", "łopatka wieprzowa", "schab", "karkówka", "boczek", "kiełbasa", "szynka",
                "parówki", "wołowina", "indyk", "filet z dorsza", "łosoś", "tuńczyk w puszce", "śledzie", "krewetki");
        add(2, "mleko", "masło", "jajka", "jogurt naturalny", "jogurt grecki", "śmietana 18%", "śmietana 30%", "kefir",
                "maślanka", "twaróg", "twaróg sernikowy", "ser żółty", "ser feta", "mozzarella", "parmezan", "serek wiejski",
                "mleko kokosowe", "drożdże świeże");
        add(3, "pieczywo", "chleb", "bułki", "bułka tarta", "mąka pszenna", "mąka ziemniaczana", "cukier", "cukier puder",
                "ryż", "ryż basmati", "ryż arborio", "kasza gryczana", "kasza jaglana", "kasza manna", "płatki owsiane",
                "makaron spaghetti", "makaron penne", "makaron nitki", "makaron tagliatelle", "makaron świderki",
                "ciecierzyca", "soczewica", "fasola czerwona", "orzechy włoskie", "rodzynki", "kakao", "czekolada");
        add(4, "sól", "pieprz", "papryka słodka", "papryka ostra", "oregano", "bazylia", "tymianek", "majeranek",
                "liść laurowy", "ziele angielskie", "curry", "pasta curry", "kurkuma", "cynamon", "cukier waniliowy",
                "proszek do pieczenia", "sos sojowy", "sos teriyaki", "ketchup", "musztarda", "majonez", "ocet",
                "oliwa", "olej rzepakowy", "miód", "koncentrat pomidorowy");
        add(5, "passata pomidorowa", "pomidory w puszce", "bulion warzywny", "oliwki", "papier do pieczenia",
                "folia aluminiowa", "woreczki na mrożonki", "papier toaletowy", "ręczniki papierowe", "płyn do naczyń",
                "woda mineralna", "sok pomarańczowy", "kawa", "herbata");
    }

    private ProductCatalog() {
    }

    private static void add(int department, String... names) {
        for (String n : names) {
            PRODUCTS.put(n, department);
        }
    }

    public static Map<String, Integer> all() {
        return PRODUCTS;
    }

    /**
     * Dział sklepu dla nazwy produktu: najpierw dokładne dopasowanie, potem dopasowanie pierwszego słowa
     * z uwzględnieniem odmiany („ziemniaków” → ziemniaki), na końcu dział „Inne”.
     */
    public static int departmentOf(String name) {
        String n = TextMatch.norm(name);
        Integer exact = PRODUCTS.get(n);
        if (exact != null) {
            return exact;
        }
        for (Map.Entry<String, Integer> e : PRODUCTS.entrySet()) {
            if (n.startsWith(e.getKey() + " ") || TextMatch.norm(e.getKey()).equals(n)) {
                return e.getValue();
            }
        }
        String first = n.split("\\s+")[0];
        for (Map.Entry<String, Integer> e : PRODUCTS.entrySet()) {
            String key = e.getKey();
            if (!key.contains(" ") && TextMatch.stem(key).length() >= 3 && first.startsWith(TextMatch.stem(key))) {
                return e.getValue();
            }
        }
        for (Map.Entry<String, Integer> e : PRODUCTS.entrySet()) {
            String keyFirst = e.getKey().split("\\s+")[0];
            if (TextMatch.stem(keyFirst).length() >= 4 && first.startsWith(TextMatch.stem(keyFirst))) {
                return e.getValue();
            }
        }
        return OTHER;
    }
}
