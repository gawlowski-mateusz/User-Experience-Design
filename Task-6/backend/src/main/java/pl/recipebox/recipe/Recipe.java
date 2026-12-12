package pl.recipebox.recipe;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.BatchSize;
import pl.recipebox.user.User;

/**
 * Przepis w książce użytkownika. Przepis publiczny widzą wszyscy w sekcji „Od innych”.
 * Kopia przepisu od innej osoby pamięta autora oryginału ({@code copiedFromAuthor}).
 * Usunięcie jest miękkie ({@code deletedAt}), aby działało „Cofnij”.
 */
@Entity
@Table(name = "recipes")
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id")
    private User owner;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Category category;

    private Integer timeMinutes;
    private Integer servings;
    /** Kalorie na porcję (R07). */
    private Integer kcal;
    private Integer protein;
    private Integer fat;
    private Integer carbs;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Visibility visibility = Visibility.PRIVATE;

    private boolean favorite;

    private Long copiedFromRecipeId;

    @Column(length = 64)
    private String copiedFromAuthor;

    private boolean hasPhoto;
    private int photoVersion;

    @ElementCollection
    @CollectionTable(name = "recipe_ingredients", joinColumns = @JoinColumn(name = "recipe_id"))
    @OrderColumn(name = "position")
    @BatchSize(size = 50)
    private List<Ingredient> ingredients = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "recipe_steps", joinColumns = @JoinColumn(name = "recipe_id"))
    @OrderColumn(name = "position")
    @BatchSize(size = 50)
    private List<Step> steps = new ArrayList<>();

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    private Instant deletedAt;

    protected Recipe() {
    }

    public Recipe(User owner) {
        this.owner = owner;
    }

    public boolean isOwnedBy(Long userId) {
        return owner.getId().equals(userId);
    }

    public boolean isDeleted() {
        return deletedAt != null;
    }

    public void touch() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public User getOwner() { return owner; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
    public Integer getTimeMinutes() { return timeMinutes; }
    public void setTimeMinutes(Integer timeMinutes) { this.timeMinutes = timeMinutes; }
    public Integer getServings() { return servings; }
    public void setServings(Integer servings) { this.servings = servings; }
    public Integer getKcal() { return kcal; }
    public void setKcal(Integer kcal) { this.kcal = kcal; }
    public Integer getProtein() { return protein; }
    public void setProtein(Integer protein) { this.protein = protein; }
    public Integer getFat() { return fat; }
    public void setFat(Integer fat) { this.fat = fat; }
    public Integer getCarbs() { return carbs; }
    public void setCarbs(Integer carbs) { this.carbs = carbs; }
    public Visibility getVisibility() { return visibility; }
    public void setVisibility(Visibility visibility) { this.visibility = visibility; }
    public boolean isFavorite() { return favorite; }
    public void setFavorite(boolean favorite) { this.favorite = favorite; }
    public Long getCopiedFromRecipeId() { return copiedFromRecipeId; }
    public void setCopiedFromRecipeId(Long copiedFromRecipeId) { this.copiedFromRecipeId = copiedFromRecipeId; }
    public String getCopiedFromAuthor() { return copiedFromAuthor; }
    public void setCopiedFromAuthor(String copiedFromAuthor) { this.copiedFromAuthor = copiedFromAuthor; }
    public boolean isHasPhoto() { return hasPhoto; }
    public void setHasPhoto(boolean hasPhoto) { this.hasPhoto = hasPhoto; }
    public int getPhotoVersion() { return photoVersion; }
    public void setPhotoVersion(int photoVersion) { this.photoVersion = photoVersion; }
    public List<Ingredient> getIngredients() { return ingredients; }
    public void setIngredients(List<Ingredient> ingredients) { this.ingredients = new ArrayList<>(ingredients); }
    public List<Step> getSteps() { return steps; }
    public void setSteps(List<Step> steps) { this.steps = new ArrayList<>(steps); }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public Instant getDeletedAt() { return deletedAt; }
    public void setDeletedAt(Instant deletedAt) { this.deletedAt = deletedAt; }
}
