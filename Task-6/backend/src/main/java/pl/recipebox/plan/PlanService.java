package pl.recipebox.plan;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.recipebox.common.ApiException;
import pl.recipebox.recipe.Recipe;
import pl.recipebox.recipe.RecipeService;

/** Plan tygodnia (F5). */
@Service
@Transactional
public class PlanService {

    public record PlanEntryDto(Long id, LocalDate date, String mealType, Long recipeId, String recipeName,
                               boolean recipeAvailable) {
    }

    /** Wynik dodania: nowa karteczka, karteczka zastąpiona w tym miejscu (do „Cofnij”), czy utworzono kopię (R10). */
    public record AddResult(PlanEntryDto entry, PlanEntryDto replaced, boolean copiedToBook) {
    }

    /** Wynik przeniesienia; {@code swapped} – karteczka, która zamieniła się miejscem z przenoszoną. */
    public record MoveResult(PlanEntryDto entry, PlanEntryDto swapped) {
    }

    private final PlanRepository plan;
    private final RecipeService recipes;

    public PlanService(PlanRepository plan, RecipeService recipes) {
        this.plan = plan;
        this.recipes = recipes;
    }

    @Transactional(readOnly = true)
    public List<PlanEntryDto> list(Long uid, LocalDate from, LocalDate to) {
        checkRange(from, to);
        List<PlanEntry> entries = plan.findByUserIdAndDateBetweenOrderByDateAsc(uid, from, to);
        Map<Long, Recipe> byId = recipes.byIds(entries.stream().map(PlanEntry::getRecipeId).distinct().toList());
        return entries.stream().map(e -> dto(e, byId.get(e.getRecipeId()))).toList();
    }

    public AddResult add(Long uid, LocalDate date, String mealType, Long recipeId) {
        checkMealType(mealType);
        RecipeService.Usable usable = recipes.usableRecipe(uid, recipeId);
        Optional<PlanEntry> existing = plan.findFirstByUserIdAndDateAndMealType(uid, date, mealType);
        PlanEntryDto replaced = null;
        if (existing.isPresent()) {
            replaced = dto(existing.get(), recipes.byIds(List.of(existing.get().getRecipeId()))
                    .get(existing.get().getRecipeId()));
            plan.delete(existing.get());
            plan.flush();
        }
        PlanEntry e = plan.save(new PlanEntry(uid, date, mealType, usable.recipe().getId()));
        return new AddResult(dto(e, usable.recipe()), replaced, usable.copiedToBook());
    }

    /** Zmiana przepisu albo przeniesienie na inny dzień / porę. Zajęte miejsce zamienia się z przenoszoną karteczką. */
    public MoveResult update(Long uid, Long id, LocalDate date, String mealType, Long recipeId) {
        PlanEntry e = findOwn(uid, id);
        if (recipeId != null && !recipeId.equals(e.getRecipeId())) {
            e.setRecipeId(recipes.usableRecipe(uid, recipeId).recipe().getId());
        }
        PlanEntry swapped = null;
        LocalDate newDate = date != null ? date : e.getDate();
        String newMeal = mealType != null ? mealType : e.getMealType();
        checkMealType(newMeal);
        if (!newDate.equals(e.getDate()) || !newMeal.equals(e.getMealType())) {
            Optional<PlanEntry> other = plan.findFirstByUserIdAndDateAndMealType(uid, newDate, newMeal);
            if (other.isPresent() && !other.get().getId().equals(e.getId())) {
                swapped = other.get();
                swapped.setDate(e.getDate());
                swapped.setMealType(e.getMealType());
            }
            e.setDate(newDate);
            e.setMealType(newMeal);
        }
        Map<Long, Recipe> byId = recipes.byIds(swapped == null ? List.of(e.getRecipeId())
                : List.of(e.getRecipeId(), swapped.getRecipeId()));
        return new MoveResult(dto(e, byId.get(e.getRecipeId())),
                swapped == null ? null : dto(swapped, byId.get(swapped.getRecipeId())));
    }

    public void delete(Long uid, Long id) {
        plan.delete(findOwn(uid, id));
    }

    private PlanEntry findOwn(Long uid, Long id) {
        return plan.findById(id).filter(e -> e.getUserId().equals(uid))
                .orElseThrow(() -> ApiException.notFound("Nie znaleziono pozycji planu."));
    }

    private static void checkMealType(String mealType) {
        if (!MealTypes.ALL.contains(mealType)) {
            throw ApiException.badRequest("Nieznana pora posiłku: " + mealType);
        }
    }

    static void checkRange(LocalDate from, LocalDate to) {
        if (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > 62) {
            throw ApiException.badRequest("Nieprawidłowy zakres dat.");
        }
    }

    static PlanEntryDto dto(PlanEntry e, Recipe r) {
        boolean ok = r != null && !r.isDeleted();
        return new PlanEntryDto(e.getId(), e.getDate(), e.getMealType(), e.getRecipeId(), r == null ? null : r.getName(), ok);
    }
}
