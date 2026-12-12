package pl.recipebox.plan;

import java.util.List;

/** Pory posiłków, które użytkownik może planować (kolejność jak w ciągu dnia). */
public final class MealTypes {

    public static final List<String> ALL = List.of("Śniadanie", "Drugie śniadanie", "Obiad", "Podwieczorek", "Kolacja");

    private MealTypes() {
    }
}
