package pl.recipebox;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import pl.recipebox.common.TextMatch;
import pl.recipebox.product.ProductCatalog;
import pl.recipebox.shopping.Amount;
import pl.recipebox.shopping.Quantities;

class QuantitiesTest {

    private static List<Amount> sum(Object... valueUnit) {
        List<Amount> out = List.of();
        for (int i = 0; i < valueUnit.length; i += 2) {
            BigDecimal v = valueUnit[i] == null ? null : new BigDecimal(valueUnit[i].toString());
            out = Quantities.add(out, v, (String) valueUnit[i + 1]);
        }
        return out;
    }

    @Test
    void sumsCompatibleUnits() {
        assertThat(Quantities.format(sum("500", "g", "1", "kg"))).isEqualTo("1,5 kg");
        assertThat(Quantities.format(sum("200", "ml", "300", "ml"))).isEqualTo("500 ml");
        assertThat(Quantities.format(sum("1.5", "l", "500", "ml"))).isEqualTo("2 l");
        assertThat(Quantities.format(sum("4", "szt.", "1", "kg"))).isEqualTo("4 szt. + 1 kg");
    }

    @Test
    void usesPolishPluralForms() {
        assertThat(Quantities.format(sum("1", "łyżka"))).isEqualTo("1 łyżka");
        assertThat(Quantities.format(sum("1", "łyżka", "2", "łyżki"))).isEqualTo("3 łyżki");
        assertThat(Quantities.format(sum("3", "łyżki", "2", "łyżki"))).isEqualTo("5 łyżek");
        assertThat(Quantities.format(sum("0.5", "szklanki"))).isEqualTo("0,5 szklanki");
        assertThat(Quantities.format(sum("12", "ząbki"))).isEqualTo("12 ząbków");
        assertThat(Quantities.format(sum("22", "ząbki"))).isEqualTo("22 ząbki");
    }

    @Test
    void keepsItemsWithoutQuantity() {
        assertThat(Quantities.format(sum(null, "szczypta"))).isEqualTo("szczypta");
        assertThat(Quantities.format(sum(null, null))).isEmpty();
    }

    @Test
    void matchesPolishInflection() {
        assertThat(TextMatch.containsWord("Risotto z pieczarkami", "pieczarki")).isTrue();
        assertThat(TextMatch.containsWord("ziemniaków", "ziemniaki")).isTrue();
        assertThat(TextMatch.containsWord("Wsyp mąkę do miski", "mąka")).isTrue();
        assertThat(TextMatch.containsWord("seler", "ser")).isFalse();
        assertThat(TextMatch.containsPhrase("Makaron z pieczarkami i szpinakiem", "makaron pieczarki")).isTrue();
    }

    @Test
    void assignsStoreDepartments() {
        assertThat(ProductCatalog.departmentOf("ziemniaków")).isEqualTo(0);
        assertThat(ProductCatalog.departmentOf("Mąka pszenna")).isEqualTo(3);
        assertThat(ProductCatalog.departmentOf("jajka")).isEqualTo(2);
        assertThat(ProductCatalog.departmentOf("papier do pieczenia")).isEqualTo(5);
        assertThat(ProductCatalog.departmentOf("cos zupelnie innego")).isEqualTo(ProductCatalog.OTHER);
    }
}
