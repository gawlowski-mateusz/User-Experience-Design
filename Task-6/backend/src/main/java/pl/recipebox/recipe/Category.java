package pl.recipebox.recipe;

/** Rodzaj dania – „przekładka” w książce przepisów (metafora M2). */
public enum Category {
    SNIADANIE("Śniadanie"),
    ZUPA("Zupa"),
    OBIAD("Obiad"),
    DESER("Deser"),
    KOLACJA("Kolacja");

    private final String label;

    Category(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
