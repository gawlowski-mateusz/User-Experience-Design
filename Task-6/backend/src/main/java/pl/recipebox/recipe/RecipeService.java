package pl.recipebox.recipe;

import java.io.IOException;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pl.recipebox.common.ApiException;
import pl.recipebox.common.TextMatch;
import pl.recipebox.product.ProductCatalog;
import pl.recipebox.recipe.RecipeDtos.CopyResult;
import pl.recipebox.recipe.RecipeDtos.IngredientDto;
import pl.recipebox.recipe.RecipeDtos.RecipeDto;
import pl.recipebox.recipe.RecipeDtos.RecipeRequest;
import pl.recipebox.recipe.RecipeDtos.RecipeSummaryDto;
import pl.recipebox.recipe.RecipeDtos.StepDto;
import pl.recipebox.user.User;
import pl.recipebox.user.UserRepository;

/** Książka przepisów (F2), przepisy od innych (F3) i wyszukiwanie (F4). */
@Service
@Transactional
public class RecipeService {

    /** Zakres wyszukiwania: „Wszystkie / Moje / Od innych”. */
    public enum Scope { ALL, MINE, OTHERS }

    public record SearchParams(String q, List<String> ingredients, Scope scope, Integer maxTime, Integer maxKcal,
                               Integer minProtein, Category category) {
    }

    /** Przepis, którego można użyć w planie lub na liście; {@code copiedToBook} – czy właśnie utworzono kopię (R10). */
    public record Usable(Recipe recipe, boolean copiedToBook) {
    }

    private static final Comparator<String> PL = Comparator.comparing(s -> s,
            java.text.Collator.getInstance(Locale.forLanguageTag("pl")));

    private final RecipeRepository recipes;
    private final RecipePhotoRepository photos;
    private final UserRepository users;

    public RecipeService(RecipeRepository recipes, RecipePhotoRepository photos, UserRepository users) {
        this.recipes = recipes;
        this.photos = photos;
        this.users = users;
    }

    // ------------------------------------------------------------------ odczyt

    @Transactional(readOnly = true)
    public List<RecipeSummaryDto> listMine(Long uid) {
        return recipes.findByOwnerIdAndDeletedAtIsNullOrderByCreatedAtDescIdDesc(uid).stream()
                .map(r -> summary(r, uid)).toList();
    }

    @Transactional(readOnly = true)
    public RecipeDto get(Long uid, Long id) {
        return toDto(findVisible(uid, id), uid);
    }

    @Transactional(readOnly = true)
    public List<RecipeSummaryDto> search(Long uid, SearchParams p) {
        List<String> tokens = p.ingredients() == null ? List.of()
                : p.ingredients().stream().map(String::trim).filter(s -> !s.isEmpty()).toList();
        return recipes.findSearchable(uid).stream()
                .filter(r -> switch (p.scope() == null ? Scope.ALL : p.scope()) {
                    case ALL -> true;
                    case MINE -> r.isOwnedBy(uid);
                    case OTHERS -> !r.isOwnedBy(uid);
                })
                .filter(r -> p.category() == null || r.getCategory() == p.category())
                .filter(r -> p.maxTime() == null || r.getTimeMinutes() != null && r.getTimeMinutes() <= p.maxTime())
                .filter(r -> p.maxKcal() == null || r.getKcal() != null && r.getKcal() <= p.maxKcal())
                .filter(r -> p.minProtein() == null || r.getProtein() != null && r.getProtein() >= p.minProtein())
                .filter(r -> tokens.stream().allMatch(t -> matchesIngredient(r, t)))
                .filter(r -> p.q() == null || p.q().isBlank() || matchesPhrase(r, p.q()))
                .sorted(Comparator.comparing((Recipe r) -> !r.isOwnedBy(uid))
                        .thenComparing(Recipe::getName, PL))
                .map(r -> summary(r, uid))
                .toList();
    }

    private static boolean matchesIngredient(Recipe r, String token) {
        if (TextMatch.containsWord(r.getName(), token)) {
            return true;
        }
        return r.getIngredients().stream().anyMatch(i -> TextMatch.containsWord(i.getName(), token));
    }

    /**
     * Fraza wpisana bez żetonów (np. „makaron pieczarki”) pasuje, gdy każde jej słowo występuje w nazwie
     * albo w którymś składniku – słowa oddzielone spacją nie dają już pustego wyniku (problem P05).
     */
    private static boolean matchesPhrase(Recipe r, String phrase) {
        String all = r.getName() + " " + r.getIngredients().stream().map(Ingredient::getName)
                .collect(Collectors.joining(" "));
        return TextMatch.containsPhrase(all, phrase);
    }

    // ------------------------------------------------------------------ zapis

    public RecipeDto create(Long uid, RecipeRequest req) {
        User owner = users.getReferenceById(uid);
        Recipe r = new Recipe(owner);
        apply(r, req);
        return toDto(recipes.save(r), uid);
    }

    public RecipeDto update(Long uid, Long id, RecipeRequest req) {
        Recipe r = findOwn(uid, id);
        apply(r, req);
        r.touch();
        return toDto(r, uid);
    }

    private void apply(Recipe r, RecipeRequest req) {
        r.setName(req.name().trim());
        r.setCategory(req.category());
        r.setTimeMinutes(req.timeMinutes());
        r.setServings(req.servings());
        r.setKcal(req.kcal());
        r.setProtein(req.protein());
        r.setFat(req.fat());
        r.setCarbs(req.carbs());
        r.setVisibility(req.visibility() == null ? Visibility.PRIVATE : req.visibility());
        r.setIngredients(req.ingredients().stream().map(i -> new Ingredient(i.quantity(), blankToNull(i.unit()),
                i.name().trim(), i.department() != null && i.department() >= 0 && i.department() <= ProductCatalog.OTHER
                        ? i.department() : ProductCatalog.departmentOf(i.name()))).toList());
        r.setSteps(req.steps().stream().map(s -> new Step(s.text().trim(), s.timerMinutes(), s.ingredientRefs())).toList());
    }

    public void delete(Long uid, Long id) {
        Recipe r = findOwn(uid, id);
        r.setDeletedAt(Instant.now());
    }

    public RecipeDto restore(Long uid, Long id) {
        Recipe r = recipes.findById(id).filter(x -> x.isOwnedBy(uid))
                .orElseThrow(() -> ApiException.notFound("Nie znaleziono przepisu."));
        r.setDeletedAt(null);
        return toDto(r, uid);
    }

    public RecipeDto setFavorite(Long uid, Long id, boolean favorite) {
        Recipe r = findOwn(uid, id);
        r.setFavorite(favorite);
        return toDto(r, uid);
    }

    /** „Przepisz do mojej książki” – niezależna kopia z informacją o autorze oryginału (metafora M4). */
    public CopyResult copy(Long uid, Long id) {
        Recipe src = findVisible(uid, id);
        if (src.isOwnedBy(uid)) {
            throw ApiException.badRequest("Ten przepis jest już w Twojej książce.");
        }
        Optional<Recipe> existing = recipes.findFirstByOwnerIdAndCopiedFromRecipeIdAndDeletedAtIsNull(uid, src.getId());
        if (existing.isPresent()) {
            return new CopyResult(toDto(existing.get(), uid), false);
        }
        return new CopyResult(toDto(makeCopy(uid, src), uid), true);
    }

    private Recipe makeCopy(Long uid, Recipe src) {
        Recipe c = new Recipe(users.getReferenceById(uid));
        c.setName(src.getName());
        c.setCategory(src.getCategory());
        c.setTimeMinutes(src.getTimeMinutes());
        c.setServings(src.getServings());
        c.setKcal(src.getKcal());
        c.setProtein(src.getProtein());
        c.setFat(src.getFat());
        c.setCarbs(src.getCarbs());
        c.setVisibility(Visibility.PRIVATE);
        c.setIngredients(src.getIngredients());
        c.setSteps(src.getSteps());
        c.setCopiedFromRecipeId(src.getId());
        c.setCopiedFromAuthor(src.getOwner().getDisplayName());
        c = recipes.save(c);
        Optional<RecipePhoto> photo = photos.findById(src.getId());
        if (photo.isPresent()) {
            photos.save(new RecipePhoto(c.getId(), photo.get().getContentType(), photo.get().getData()));
            c.setHasPhoto(true);
            c.setPhotoVersion(1);
        }
        return c;
    }

    /**
     * Zwraca własny przepis do użycia w planie lub na liście. Przepis od innej osoby jest najpierw
     * zapisywany w książce użytkownika (poprawka R10), aby plan nie tracił dania, gdy autor je usunie.
     */
    public Usable usableRecipe(Long uid, Long id) {
        Recipe r = findVisible(uid, id);
        if (r.isOwnedBy(uid)) {
            return new Usable(r, false);
        }
        Optional<Recipe> existing = recipes.findFirstByOwnerIdAndCopiedFromRecipeIdAndDeletedAtIsNull(uid, r.getId());
        return existing.map(e -> new Usable(e, false)).orElseGet(() -> new Usable(makeCopy(uid, r), true));
    }

    // ------------------------------------------------------------------ zdjęcia

    public RecipeDto savePhoto(Long uid, Long id, MultipartFile file) {
        Recipe r = findOwn(uid, id);
        String type = file.getContentType();
        if (type == null || !type.startsWith("image/")) {
            throw ApiException.badRequest("Wybierz plik ze zdjęciem (JPG lub PNG).");
        }
        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw ApiException.badRequest("Nie udało się odczytać zdjęcia.");
        }
        photos.findById(id).ifPresentOrElse(p -> p.update(type, data),
                () -> photos.save(new RecipePhoto(id, type, data)));
        r.setHasPhoto(true);
        r.setPhotoVersion(r.getPhotoVersion() + 1);
        r.touch();
        return toDto(r, uid);
    }

    public RecipeDto deletePhoto(Long uid, Long id) {
        Recipe r = findOwn(uid, id);
        photos.deleteById(id);
        r.setHasPhoto(false);
        r.setPhotoVersion(r.getPhotoVersion() + 1);
        return toDto(r, uid);
    }

    @Transactional(readOnly = true)
    public RecipePhoto photo(Long uid, Long id) {
        findVisible(uid, id);
        return photos.findById(id).orElseThrow(() -> ApiException.notFound("Przepis nie ma zdjęcia."));
    }

    // ------------------------------------------------------------------ pomocnicze

    public Recipe findOwn(Long uid, Long id) {
        Recipe r = recipes.findById(id).filter(x -> !x.isDeleted())
                .orElseThrow(() -> ApiException.notFound("Nie znaleziono przepisu."));
        if (!r.isOwnedBy(uid)) {
            throw ApiException.forbidden("Możesz zmieniać tylko przepisy z własnej książki.");
        }
        return r;
    }

    private Recipe findVisible(Long uid, Long id) {
        Recipe r = recipes.findById(id).filter(x -> !x.isDeleted())
                .orElseThrow(() -> ApiException.notFound("Nie znaleziono przepisu. Mógł zostać usunięty."));
        if (!r.isOwnedBy(uid) && r.getVisibility() != Visibility.PUBLIC) {
            throw ApiException.notFound("Nie znaleziono przepisu. Autor mógł go ukryć.");
        }
        return r;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    RecipeSummaryDto summary(Recipe r, Long uid) {
        return new RecipeSummaryDto(r.getId(), r.getName(), r.getCategory(), r.getTimeMinutes(), r.getKcal(),
                r.getProtein(), r.isFavorite(), r.isOwnedBy(uid), r.getOwner().getDisplayName(), r.isHasPhoto(),
                r.getPhotoVersion(), r.getCreatedAt());
    }

    RecipeDto toDto(Recipe r, Long uid) {
        boolean mine = r.isOwnedBy(uid);
        Long myCopyId = mine ? null : recipes.findFirstByOwnerIdAndCopiedFromRecipeIdAndDeletedAtIsNull(uid, r.getId())
                .map(Recipe::getId).orElse(null);
        return new RecipeDto(r.getId(), r.getName(), r.getCategory(), r.getTimeMinutes(), r.getServings(), r.getKcal(),
                r.getProtein(), r.getFat(), r.getCarbs(), r.getVisibility(), r.isFavorite(), mine,
                r.getOwner().getDisplayName(), r.getCopiedFromAuthor(), myCopyId, r.isHasPhoto(), r.getPhotoVersion(),
                r.getIngredients().stream().map(i -> new IngredientDto(i.getQuantity(), i.getUnit(), i.getName(),
                        i.getDepartment())).toList(),
                r.getSteps().stream().map(s -> new StepDto(s.getText(), s.getTimerMinutes(), s.getIngredientRefs()))
                        .toList(),
                r.getCreatedAt(), r.getUpdatedAt());
    }

    /** Nazwy przepisów według id (dla planu), z pominięciem usuniętych. */
    @Transactional(readOnly = true)
    public Map<Long, Recipe> byIds(List<Long> ids) {
        return recipes.findAllById(ids).stream().collect(Collectors.toMap(Recipe::getId, Function.identity()));
    }
}
