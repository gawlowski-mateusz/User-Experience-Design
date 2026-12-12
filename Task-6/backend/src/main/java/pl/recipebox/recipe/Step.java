package pl.recipebox.recipe;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.util.Arrays;
import java.util.List;

/**
 * Krok przepisu. {@code timerMinutes} – czas minutnika w trybie gotowania,
 * {@code ingredientRefs} – numery składników potrzebnych w kroku (ramka „Potrzebujesz”).
 */
@Embeddable
public class Step {

    @Column(nullable = false, length = 1000)
    private String text;

    private Integer timerMinutes;

    @Column(length = 120)
    private String ingredientRefs;

    protected Step() {
    }

    public Step(String text, Integer timerMinutes, List<Integer> refs) {
        this.text = text;
        this.timerMinutes = timerMinutes;
        this.ingredientRefs = refs == null || refs.isEmpty() ? null
                : String.join(",", refs.stream().map(String::valueOf).toList());
    }

    public String getText() { return text; }
    public Integer getTimerMinutes() { return timerMinutes; }

    public List<Integer> getIngredientRefs() {
        if (ingredientRefs == null || ingredientRefs.isBlank()) {
            return null;
        }
        return Arrays.stream(ingredientRefs.split(",")).map(String::trim).map(Integer::valueOf).toList();
    }
}
