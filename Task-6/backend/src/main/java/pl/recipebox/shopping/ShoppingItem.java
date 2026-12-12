package pl.recipebox.shopping;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.BatchSize;
import pl.recipebox.common.StringListConverter;

/** Pozycja listy zakupów: produkt, ilości, przepisy, z których pochodzi, i znacznik „w koszyku”. */
@Entity
@Table(name = "shopping_items")
public class ShoppingItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "list_id")
    private ShoppingList list;

    @Column(nullable = false, length = 120)
    private String name;

    private int department;

    @ElementCollection
    @CollectionTable(name = "shopping_item_amounts", joinColumns = @JoinColumn(name = "item_id"))
    @BatchSize(size = 100)
    private List<Amount> amounts = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(length = 1000)
    private List<String> sources = new ArrayList<>();

    private boolean checked;

    private int position;

    protected ShoppingItem() {
    }

    public ShoppingItem(ShoppingList list, String name, int department) {
        this.list = list;
        this.name = name;
        this.department = department;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public int getDepartment() { return department; }
    public List<Amount> getAmounts() { return amounts; }
    public void setAmounts(List<Amount> amounts) { this.amounts = new ArrayList<>(amounts); }
    public List<String> getSources() { return sources; }
    public void setSources(List<String> sources) { this.sources = new ArrayList<>(sources); }
    public boolean isChecked() { return checked; }
    public void setChecked(boolean checked) { this.checked = checked; }
    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
}
