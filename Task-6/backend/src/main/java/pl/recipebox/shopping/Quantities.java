package pl.recipebox.shopping;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import pl.recipebox.common.TextMatch;

/**
 * Sumowanie ilości z kilku przepisów. Jednostki tej samej wielkości są przeliczane
 * (500 g + 1 kg = 1,5 kg), a ilości w różnych jednostkach zostają osobno („4 szt. + 1 kg”).
 */
public final class Quantities {

    private record Unit(String key, BigDecimal factor) {
    }

    /** Formy liczebnika: 1 łyżka, 2 łyżki, 5 łyżek. */
    private static final Map<String, String[]> FORMS = new LinkedHashMap<>();
    private static final Map<String, Unit> UNITS = new LinkedHashMap<>();

    static {
        forms("łyżka", "łyżki", "łyżek");
        forms("łyżeczka", "łyżeczki", "łyżeczek");
        forms("szklanka", "szklanki", "szklanek");
        forms("ząbek", "ząbki", "ząbków");
        forms("puszka", "puszki", "puszek");
        forms("opakowanie", "opakowania", "opakowań");
        forms("pęczek", "pęczki", "pęczków");
        forms("plaster", "plastry", "plastrów");
        forms("kostka", "kostki", "kostek");
        forms("garść", "garści", "garści");
        unit("g", "g", "1");
        unit("dag", "g", "10");
        unit("kg", "g", "1000");
        unit("ml", "ml", "1");
        unit("l", "ml", "1000");
        unit("szt", "szt.", "1");
        unit("szt.", "szt.", "1");
        unit("sztuka", "szt.", "1");
        unit("sztuki", "szt.", "1");
        unit("sztuk", "szt.", "1");
    }

    private Quantities() {
    }

    private static void forms(String one, String few, String many) {
        String[] f = {one, few, many};
        for (String s : f) {
            FORMS.put(s, f);
            UNITS.put(s, new Unit(one, BigDecimal.ONE));
        }
    }

    private static void unit(String name, String key, String factor) {
        UNITS.put(name, new Unit(key, new BigDecimal(factor)));
    }

    /** Dodaje ilość do listy ilości produktu, sumując zgodne jednostki. */
    public static List<Amount> add(List<Amount> amounts, BigDecimal value, String unit) {
        Map<String, BigDecimal> sums = new LinkedHashMap<>();
        Map<String, Boolean> hasValue = new LinkedHashMap<>();
        for (Amount a : amounts) {
            put(sums, hasValue, a.getValue(), a.getUnit());
        }
        put(sums, hasValue, value, unit);
        List<Amount> out = new ArrayList<>();
        sums.forEach((key, sum) -> out.add(new Amount(Boolean.TRUE.equals(hasValue.get(key)) ? sum : null,
                key.isEmpty() ? null : key)));
        return out;
    }

    private static void put(Map<String, BigDecimal> sums, Map<String, Boolean> hasValue, BigDecimal value, String unit) {
        String u = TextMatch.norm(unit);
        Unit known = UNITS.get(u);
        String key = known != null ? known.key() : u;
        BigDecimal v = value == null ? null : known != null ? value.multiply(known.factor()) : value;
        sums.merge(key, v == null ? BigDecimal.ZERO : v, BigDecimal::add);
        hasValue.merge(key, v != null, Boolean::logicalOr);
    }

    /** Tekst ilości, np. „1,5 kg + 2 szt.”. */
    public static String format(List<Amount> amounts) {
        List<String> parts = new ArrayList<>();
        for (Amount a : amounts) {
            String s = format(a.getValue(), a.getUnit());
            if (!s.isEmpty()) {
                parts.add(s);
            }
        }
        return String.join(" + ", parts);
    }

    static String format(BigDecimal value, String unit) {
        String u = unit == null ? "" : unit;
        BigDecimal v = value;
        if (v != null && "g".equals(u) && v.compareTo(BigDecimal.valueOf(1000)) >= 0) {
            v = v.divide(BigDecimal.valueOf(1000), 3, RoundingMode.HALF_UP);
            u = "kg";
        } else if (v != null && "ml".equals(u) && v.compareTo(BigDecimal.valueOf(1000)) >= 0) {
            v = v.divide(BigDecimal.valueOf(1000), 3, RoundingMode.HALF_UP);
            u = "l";
        }
        if (v == null) {
            return u;
        }
        String[] f = FORMS.get(u);
        if (f != null) {
            u = plural(v, f);
        }
        String num = v.setScale(2, RoundingMode.HALF_UP).stripTrailingZeros().toPlainString().replace('.', ',');
        return u.isEmpty() ? num : num + " " + u;
    }

    private static String plural(BigDecimal v, String[] f) {
        if (v.stripTrailingZeros().scale() > 0) {
            return f[1];
        }
        long n = v.longValue();
        if (n == 1) {
            return f[0];
        }
        long d = n % 10;
        long t = n % 100;
        return d >= 2 && d <= 4 && (t < 12 || t > 14) ? f[1] : f[2];
    }
}
