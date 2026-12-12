package pl.recipebox.shopping;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class ShoppingDtos {

    private ShoppingDtos() {
    }

    public enum Mode { REPLACE, APPEND }

    public record AmountDto(BigDecimal value, String unit) {
    }

    public record ItemDto(Long id, String name, int department, String quantityText, List<AmountDto> amounts,
                          List<String> sources, boolean checked) {
    }

    public record ListDto(LocalDate planFrom, LocalDate planTo, List<ItemDto> items, int checkedCount) {
    }

    /** Krok „Co masz w domu?” (W7a): produkty z planu przed utworzeniem listy. */
    public record PreviewDto(LocalDate from, LocalDate to, int meals, List<ItemDto> items) {
    }

    public record FromPlanRequest(@NotNull LocalDate from, @NotNull LocalDate to, List<String> exclude, Mode mode) {
    }

    public record FromRecipeRequest(@NotNull Long recipeId, Integer ingredientIndex) {
    }

    public record FromRecipeResult(ListDto list, int added, boolean copiedToBook, Long recipeId) {
    }

    public record AddItemRequest(@NotBlank(message = "Wpisz nazwę produktu.") @Size(max = 120) String name) {
    }

    public record CheckRequest(boolean checked) {
    }

    /** Pełny stan listy – używany do „Cofnij” po wyczyszczeniu lub dodaniu produktów. */
    public record RestoreRequest(LocalDate planFrom, LocalDate planTo, @NotNull List<@Valid RestoreItem> items) {
    }

    public record RestoreItem(@NotBlank String name, int department, List<AmountDto> amounts, List<String> sources,
                              boolean checked) {
    }
}
