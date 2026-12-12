package pl.recipebox.shopping;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.math.BigDecimal;

/** Jedna ilość produktu na liście (np. 4 szt.); produkt może mieć kilka ilości w różnych jednostkach. */
@Embeddable
public class Amount {

    @Column(name = "amount_value", precision = 12, scale = 3)
    private BigDecimal value;

    @Column(name = "amount_unit", length = 30)
    private String unit;

    protected Amount() {
    }

    public Amount(BigDecimal value, String unit) {
        this.value = value;
        this.unit = unit;
    }

    public BigDecimal getValue() { return value; }
    public String getUnit() { return unit; }
}
