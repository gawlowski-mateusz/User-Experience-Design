package pl.recipebox.recipe;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Obiekty przesyłane między API a aplikacją mobilną. */
public final class RecipeDtos {

    private RecipeDtos() {
    }

    public record IngredientDto(
            @DecimalMin(value = "0", message = "Ilość nie może być ujemna.") BigDecimal quantity,
            @Size(max = 30) String unit,
            @NotBlank(message = "Wpisz nazwę składnika.") @Size(max = 120) String name,
            Integer department) {
    }

    public record StepDto(
            @NotBlank(message = "Krok nie może być pusty.") @Size(max = 1000, message = "Krok jest za długi.") String text,
            @Min(1) @Max(1440) Integer timerMinutes,
            List<Integer> ingredientRefs) {
    }

    /** Dane formularza „Dopisz przepis” / „Edytuj przepis” (W4). */
    public record RecipeRequest(
            @NotBlank(message = "Wpisz nazwę przepisu.") @Size(max = 120, message = "Nazwa jest za długa.") String name,
            @NotNull(message = "Wybierz rodzaj dania.") Category category,
            @Min(value = 1, message = "Czas musi być większy od zera.") @Max(value = 1440, message = "Czas może wynosić najwyżej 1440 minut.") Integer timeMinutes,
            @Min(value = 1, message = "Liczba porcji musi być większa od zera.") @Max(value = 100, message = "Najwyżej 100 porcji.") Integer servings,
            @Min(value = 0, message = "Kalorie nie mogą być ujemne.") @Max(value = 5000, message = "Sprawdź kalorie – wartość jest za duża.") Integer kcal,
            @Min(0) @Max(1000) Integer protein,
            @Min(0) @Max(1000) Integer fat,
            @Min(0) @Max(1000) Integer carbs,
            Visibility visibility,
            @NotEmpty(message = "Dodaj co najmniej jeden składnik.") @Size(max = 60) List<@Valid IngredientDto> ingredients,
            @NotEmpty(message = "Dodaj co najmniej jeden krok.") @Size(max = 60) List<@Valid StepDto> steps) {
    }

    public record RecipeDto(
            Long id,
            String name,
            Category category,
            Integer timeMinutes,
            Integer servings,
            Integer kcal,
            Integer protein,
            Integer fat,
            Integer carbs,
            Visibility visibility,
            boolean favorite,
            boolean mine,
            String author,
            String copiedFromAuthor,
            /** Id mojej kopii, jeśli przepis od innej osoby jest już w mojej książce. */
            Long myCopyId,
            boolean hasPhoto,
            int photoVersion,
            List<IngredientDto> ingredients,
            List<StepDto> steps,
            Instant createdAt,
            Instant updatedAt) {
    }

    public record RecipeSummaryDto(
            Long id,
            String name,
            Category category,
            Integer timeMinutes,
            Integer kcal,
            Integer protein,
            boolean favorite,
            boolean mine,
            String author,
            boolean hasPhoto,
            int photoVersion,
            Instant createdAt) {
    }

    /** Wynik „Przepisz do mojej książki”; {@code created} = false, gdy kopia już istniała. */
    public record CopyResult(RecipeDto recipe, boolean created) {
    }

    public record FavoriteRequest(boolean favorite) {
    }
}
