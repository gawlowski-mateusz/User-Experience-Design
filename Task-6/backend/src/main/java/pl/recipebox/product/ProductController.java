package pl.recipebox.product;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pl.recipebox.common.TextMatch;
import pl.recipebox.recipe.Ingredient;
import pl.recipebox.recipe.Recipe;
import pl.recipebox.recipe.RecipeRepository;
import pl.recipebox.user.CurrentUser;

/**
 * Słownik produktów: podpowiedzi przy dopisywaniu produktu do listy oraz rozpoznawanie składników
 * w polu wyszukiwania (żeton po spacji – poprawka R05).
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    public record ProductDto(String name, int department) {
    }

    public record ProductsResponse(List<String> departments, List<ProductDto> products) {
    }

    private final RecipeRepository recipes;
    private final CurrentUser currentUser;

    public ProductController(RecipeRepository recipes, CurrentUser currentUser) {
        this.recipes = recipes;
        this.currentUser = currentUser;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ProductsResponse list() {
        Map<String, Integer> all = new LinkedHashMap<>(ProductCatalog.all());
        for (Recipe r : recipes.findSearchable(currentUser.id())) {
            for (Ingredient i : r.getIngredients()) {
                all.putIfAbsent(TextMatch.norm(i.getName()), i.getDepartment());
            }
        }
        List<ProductDto> products = new ArrayList<>();
        all.forEach((name, dep) -> products.add(new ProductDto(name, dep)));
        products.sort((a, b) -> a.name().compareTo(b.name()));
        return new ProductsResponse(ProductCatalog.DEPARTMENTS, products);
    }
}
