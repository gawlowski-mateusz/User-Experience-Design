package pl.recipebox.recipe;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import pl.recipebox.recipe.RecipeDtos.CopyResult;
import pl.recipebox.recipe.RecipeDtos.FavoriteRequest;
import pl.recipebox.recipe.RecipeDtos.RecipeDto;
import pl.recipebox.recipe.RecipeDtos.RecipeRequest;
import pl.recipebox.recipe.RecipeDtos.RecipeSummaryDto;
import pl.recipebox.user.CurrentUser;

@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService service;
    private final CurrentUser currentUser;

    public RecipeController(RecipeService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    /** „Moje przepisy” (W2). */
    @GetMapping
    public List<RecipeSummaryDto> mine() {
        return service.listMine(currentUser.id());
    }

    /** Wyszukiwanie (W5): fraza, żetony składników, filtry i zakres „Wszystkie / Moje / Od innych”. */
    @GetMapping("/search")
    public List<RecipeSummaryDto> search(@RequestParam(required = false) String q,
                                         @RequestParam(required = false) List<String> ingredients,
                                         @RequestParam(defaultValue = "ALL") RecipeService.Scope scope,
                                         @RequestParam(required = false) Integer maxTime,
                                         @RequestParam(required = false) Integer maxKcal,
                                         @RequestParam(required = false) Integer minProtein,
                                         @RequestParam(required = false) Category category) {
        return service.search(currentUser.id(),
                new RecipeService.SearchParams(q, ingredients, scope, maxTime, maxKcal, minProtein, category));
    }

    @GetMapping("/{id}")
    public RecipeDto get(@PathVariable Long id) {
        return service.get(currentUser.id(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecipeDto create(@Valid @RequestBody RecipeRequest req) {
        return service.create(currentUser.id(), req);
    }

    @PutMapping("/{id}")
    public RecipeDto update(@PathVariable Long id, @Valid @RequestBody RecipeRequest req) {
        return service.update(currentUser.id(), id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(currentUser.id(), id);
    }

    /** „Cofnij” po usunięciu przepisu. */
    @PostMapping("/{id}/restore")
    public RecipeDto restore(@PathVariable Long id) {
        return service.restore(currentUser.id(), id);
    }

    @PatchMapping("/{id}/favorite")
    public RecipeDto favorite(@PathVariable Long id, @RequestBody FavoriteRequest req) {
        return service.setFavorite(currentUser.id(), id, req.favorite());
    }

    /** „Przepisz do mojej książki” (F3). */
    @PostMapping("/{id}/copy")
    public CopyResult copy(@PathVariable Long id) {
        return service.copy(currentUser.id(), id);
    }

    @PutMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public RecipeDto uploadPhoto(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return service.savePhoto(currentUser.id(), id, file);
    }

    @DeleteMapping("/{id}/photo")
    public RecipeDto deletePhoto(@PathVariable Long id) {
        return service.deletePhoto(currentUser.id(), id);
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@PathVariable Long id) {
        RecipePhoto p = service.photo(currentUser.id(), id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(p.getContentType()))
                .cacheControl(CacheControl.noCache())
                .body(p.getData());
    }
}
