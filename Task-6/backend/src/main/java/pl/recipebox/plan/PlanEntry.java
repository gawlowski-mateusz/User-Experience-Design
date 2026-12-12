package pl.recipebox.plan;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.LocalDate;

/** „Karteczka” w planie tygodnia: przepis przypisany do dnia i pory posiłku (metafora M6). */
@Entity
@Table(name = "plan_entries", indexes = @Index(name = "ix_plan_user_date", columnList = "userId,date"))
public class PlanEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false, length = 40)
    private String mealType;

    @Column(nullable = false)
    private Long recipeId;

    protected PlanEntry() {
    }

    public PlanEntry(Long userId, LocalDate date, String mealType, Long recipeId) {
        this.userId = userId;
        this.date = date;
        this.mealType = mealType;
        this.recipeId = recipeId;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getMealType() { return mealType; }
    public void setMealType(String mealType) { this.mealType = mealType; }
    public Long getRecipeId() { return recipeId; }
    public void setRecipeId(Long recipeId) { this.recipeId = recipeId; }
}
