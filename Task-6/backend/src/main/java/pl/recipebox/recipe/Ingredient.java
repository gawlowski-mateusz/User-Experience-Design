package pl.recipebox.recipe;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.math.BigDecimal;

/** Składnik przepisu: ilość, jednostka (np. „łyżki”), nazwa produktu i dział sklepu. */
@Embeddable
public class Ingredient {

    @Column(precision = 10, scale = 3)
    private BigDecimal quantity;

    @Column(length = 30)
    private String unit;

    @Column(nullable = false, length = 120)
    private String name;

    /** Indeks działu sklepu z {@link pl.recipebox.product.ProductCatalog#DEPARTMENTS}. */
    private int department;

    protected Ingredient() {
    }

    public Ingredient(BigDecimal quantity, String unit, String name, int department) {
        this.quantity = quantity;
        this.unit = unit;
        this.name = name;
        this.department = department;
    }

    public BigDecimal getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public String getName() { return name; }
    public int getDepartment() { return department; }
}
