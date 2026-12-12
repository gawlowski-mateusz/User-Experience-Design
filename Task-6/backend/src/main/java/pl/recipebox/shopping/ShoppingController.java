package pl.recipebox.shopping;

import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pl.recipebox.shopping.ShoppingDtos.AddItemRequest;
import pl.recipebox.shopping.ShoppingDtos.CheckRequest;
import pl.recipebox.shopping.ShoppingDtos.FromPlanRequest;
import pl.recipebox.shopping.ShoppingDtos.FromRecipeRequest;
import pl.recipebox.shopping.ShoppingDtos.FromRecipeResult;
import pl.recipebox.shopping.ShoppingDtos.ListDto;
import pl.recipebox.shopping.ShoppingDtos.PreviewDto;
import pl.recipebox.shopping.ShoppingDtos.RestoreRequest;
import pl.recipebox.user.CurrentUser;

@RestController
@RequestMapping("/api/shopping")
public class ShoppingController {

    private final ShoppingService service;
    private final CurrentUser currentUser;

    public ShoppingController(ShoppingService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    public ListDto get() {
        return service.get(currentUser.id());
    }

    @GetMapping("/preview")
    public PreviewDto preview(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.preview(currentUser.id(), from, to);
    }

    @PostMapping("/from-plan")
    public ListDto fromPlan(@Valid @RequestBody FromPlanRequest req) {
        return service.fromPlan(currentUser.id(), req.from(), req.to(), req.exclude(), req.mode());
    }

    @PostMapping("/from-recipe")
    public FromRecipeResult fromRecipe(@Valid @RequestBody FromRecipeRequest req) {
        return service.fromRecipe(currentUser.id(), req.recipeId(), req.ingredientIndex());
    }

    @PostMapping("/items")
    public ListDto addItem(@Valid @RequestBody AddItemRequest req) {
        return service.addItem(currentUser.id(), req.name());
    }

    @PatchMapping("/items/{id}")
    public ListDto check(@PathVariable Long id, @RequestBody CheckRequest req) {
        return service.check(currentUser.id(), id, req.checked());
    }

    @DeleteMapping("/items/{id}")
    public ListDto deleteItem(@PathVariable Long id) {
        return service.deleteItem(currentUser.id(), id);
    }

    @DeleteMapping
    public ListDto clear() {
        return service.clear(currentUser.id());
    }

    @PutMapping
    public ListDto restore(@Valid @RequestBody RestoreRequest req) {
        return service.restore(currentUser.id(), req.planFrom(), req.planTo(), req.items());
    }
}
