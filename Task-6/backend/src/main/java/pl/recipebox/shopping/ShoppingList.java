package pl.recipebox.shopping;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Lista zakupów użytkownika („kartka z listą” – metafora M7). Każdy użytkownik ma jedną listę. */
@Entity
@Table(name = "shopping_lists")
public class ShoppingList {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long userId;

    /** Zakres planu, z którego zrobiono listę („z planu pn 23 – nd 29 listopada”). */
    private LocalDate planFrom;
    private LocalDate planTo;

    @OneToMany(mappedBy = "list", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ShoppingItem> items = new ArrayList<>();

    protected ShoppingList() {
    }

    public ShoppingList(Long userId) {
        this.userId = userId;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public LocalDate getPlanFrom() { return planFrom; }
    public LocalDate getPlanTo() { return planTo; }
    public void setPlanRange(LocalDate from, LocalDate to) {
        this.planFrom = from;
        this.planTo = to;
    }
    public List<ShoppingItem> getItems() { return items; }

    public int nextPosition() {
        return items.stream().mapToInt(ShoppingItem::getPosition).max().orElse(-1) + 1;
    }
}
