package pl.recipebox.shopping;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.recipebox.common.ApiException;
import pl.recipebox.common.TextMatch;
import pl.recipebox.plan.PlanEntry;
import pl.recipebox.plan.PlanRepository;
import pl.recipebox.product.ProductCatalog;
import pl.recipebox.recipe.Ingredient;
import pl.recipebox.recipe.Recipe;
import pl.recipebox.recipe.RecipeService;
import pl.recipebox.shopping.ShoppingDtos.AmountDto;
import pl.recipebox.shopping.ShoppingDtos.FromRecipeResult;
import pl.recipebox.shopping.ShoppingDtos.ItemDto;
import pl.recipebox.shopping.ShoppingDtos.ListDto;
import pl.recipebox.shopping.ShoppingDtos.Mode;
import pl.recipebox.shopping.ShoppingDtos.PreviewDto;
import pl.recipebox.shopping.ShoppingDtos.RestoreItem;

/** Lista zakupów (F6): z planu tygodnia, ze składników przepisu i dopisywana ręcznie. */
@Service
@Transactional
public class ShoppingService {

    /** Produkt zebrany z kilku przepisów przed zapisaniem na listę. */
    private static final class Draft {
        final String name;
        final int department;
        List<Amount> amounts = new ArrayList<>();
        final List<String> sources = new ArrayList<>();

        Draft(String name, int department) {
            this.name = name;
            this.department = department;
        }
    }

    private final ShoppingListRepository lists;
    private final PlanRepository plan;
    private final RecipeService recipes;

    public ShoppingService(ShoppingListRepository lists, PlanRepository plan, RecipeService recipes) {
        this.lists = lists;
        this.plan = plan;
        this.recipes = recipes;
    }

    @Transactional
    public ListDto get(Long uid) {
        return dto(list(uid));
    }

    @Transactional(readOnly = true)
    public PreviewDto preview(Long uid, LocalDate from, LocalDate to) {
        List<PlanEntry> entries = plan.findByUserIdAndDateBetweenOrderByDateAsc(uid, from, to);
        Map<Long, Recipe> byId = recipes.byIds(entries.stream().map(PlanEntry::getRecipeId).distinct().toList());
        int meals = 0;
        Map<String, Draft> drafts = new LinkedHashMap<>();
        for (PlanEntry e : entries) {
            Recipe r = byId.get(e.getRecipeId());
            if (r == null || r.isDeleted()) {
                continue;
            }
            meals++;
            for (Ingredient i : r.getIngredients()) {
                Draft d = drafts.computeIfAbsent(TextMatch.norm(i.getName()), k -> new Draft(i.getName(), i.getDepartment()));
                d.amounts = Quantities.add(d.amounts, i.getQuantity(), i.getUnit());
                if (!d.sources.contains(r.getName())) {
                    d.sources.add(r.getName());
                }
            }
        }
        List<ItemDto> items = drafts.values().stream()
                .sorted(Comparator.comparingInt((Draft d) -> d.department))
                .map(d -> new ItemDto(null, d.name, d.department, Quantities.format(d.amounts), amountDtos(d.amounts),
                        d.sources, false))
                .toList();
        return new PreviewDto(from, to, meals, items);
    }

    /** „Zrób listę” po kroku „Co masz w domu?” – produkty oznaczone „Mam” nie trafiają na listę. */
    public ListDto fromPlan(Long uid, LocalDate from, LocalDate to, List<String> exclude, Mode mode) {
        Set<String> skip = new HashSet<>();
        if (exclude != null) {
            exclude.forEach(n -> skip.add(TextMatch.norm(n)));
        }
        PreviewDto preview = preview(uid, from, to);
        ShoppingList list = list(uid);
        if (mode != Mode.APPEND) {
            list.getItems().clear();
            lists.flush();
        }
        for (ItemDto i : preview.items()) {
            if (skip.contains(TextMatch.norm(i.name()))) {
                continue;
            }
            List<Amount> amounts = i.amounts().stream().map(a -> new Amount(a.value(), a.unit())).toList();
            merge(list, i.name(), i.department(), amounts, i.sources());
        }
        list.setPlanRange(from, to);
        return dto(list);
    }

    /** „Na listę” w karcie przepisu (wszystkie składniki) albo koszyk przy jednym składniku. */
    public FromRecipeResult fromRecipe(Long uid, Long recipeId, Integer ingredientIndex) {
        RecipeService.Usable usable = recipes.usableRecipe(uid, recipeId);
        Recipe r = usable.recipe();
        List<Ingredient> ingredients = r.getIngredients();
        if (ingredientIndex != null) {
            if (ingredientIndex < 0 || ingredientIndex >= ingredients.size()) {
                throw ApiException.badRequest("Nie ma takiego składnika.");
            }
            ingredients = List.of(ingredients.get(ingredientIndex));
        }
        ShoppingList list = list(uid);
        for (Ingredient i : ingredients) {
            merge(list, i.getName(), i.getDepartment(), Quantities.add(List.of(), i.getQuantity(), i.getUnit()),
                    List.of(r.getName()));
        }
        return new FromRecipeResult(dto(list), ingredients.size(), usable.copiedToBook(), r.getId());
    }

    public ListDto addItem(Long uid, String name) {
        ShoppingList list = list(uid);
        String n = name.trim();
        ShoppingItem item = new ShoppingItem(list, n, ProductCatalog.departmentOf(n));
        item.setPosition(list.nextPosition());
        list.getItems().add(item);
        return dto(list);
    }

    public ListDto check(Long uid, Long itemId, boolean checked) {
        ShoppingList list = list(uid);
        findItem(list, itemId).setChecked(checked);
        return dto(list);
    }

    public ListDto deleteItem(Long uid, Long itemId) {
        ShoppingList list = list(uid);
        list.getItems().remove(findItem(list, itemId));
        return dto(list);
    }

    public ListDto clear(Long uid) {
        ShoppingList list = list(uid);
        list.getItems().clear();
        list.setPlanRange(null, null);
        return dto(list);
    }

    /** Przywraca wcześniejszy stan listy („Cofnij”). */
    public ListDto restore(Long uid, LocalDate planFrom, LocalDate planTo, List<RestoreItem> items) {
        ShoppingList list = list(uid);
        list.getItems().clear();
        lists.flush();
        int pos = 0;
        for (RestoreItem ri : items) {
            ShoppingItem item = new ShoppingItem(list, ri.name(), ri.department());
            if (ri.amounts() != null) {
                item.setAmounts(ri.amounts().stream().map(a -> new Amount(a.value(), a.unit())).toList());
            }
            if (ri.sources() != null) {
                item.setSources(ri.sources());
            }
            item.setChecked(ri.checked());
            item.setPosition(pos++);
            list.getItems().add(item);
        }
        list.setPlanRange(planFrom, planTo);
        return dto(list);
    }

    // ------------------------------------------------------------------ pomocnicze

    private void merge(ShoppingList list, String name, int department, List<Amount> amounts, List<String> sources) {
        String key = TextMatch.norm(name);
        ShoppingItem item = list.getItems().stream()
                .filter(x -> !x.isChecked() && TextMatch.norm(x.getName()).equals(key))
                .findFirst().orElse(null);
        if (item == null) {
            item = new ShoppingItem(list, name, department);
            item.setPosition(list.nextPosition());
            list.getItems().add(item);
        }
        List<Amount> merged = item.getAmounts();
        for (Amount a : amounts) {
            merged = Quantities.add(merged, a.getValue(), a.getUnit());
        }
        item.setAmounts(merged);
        List<String> src = new ArrayList<>(item.getSources());
        for (String s : sources) {
            if (!src.contains(s)) {
                src.add(s);
            }
        }
        item.setSources(src);
    }

    private ShoppingList list(Long uid) {
        return lists.findByUserId(uid).orElseGet(() -> lists.save(new ShoppingList(uid)));
    }

    private static ShoppingItem findItem(ShoppingList list, Long itemId) {
        return list.getItems().stream().filter(i -> i.getId().equals(itemId)).findFirst()
                .orElseThrow(() -> ApiException.notFound("Nie znaleziono produktu na liście."));
    }

    private static List<AmountDto> amountDtos(List<Amount> amounts) {
        return amounts.stream().map(a -> new AmountDto(a.getValue(), a.getUnit())).toList();
    }

    private ListDto dto(ShoppingList list) {
        lists.flush();
        List<ItemDto> items = list.getItems().stream()
                .sorted(Comparator.comparingInt(ShoppingItem::getPosition))
                .map(i -> new ItemDto(i.getId(), i.getName(), i.getDepartment(), Quantities.format(i.getAmounts()),
                        amountDtos(i.getAmounts()), i.getSources(), i.isChecked()))
                .toList();
        int checked = (int) items.stream().filter(ItemDto::checked).count();
        return new ListDto(list.getPlanFrom(), list.getPlanTo(), items, checked);
    }
}
