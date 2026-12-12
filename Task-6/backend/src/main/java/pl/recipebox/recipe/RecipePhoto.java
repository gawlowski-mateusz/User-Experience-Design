package pl.recipebox.recipe;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Zdjęcie dania przechowywane osobno, aby nie wczytywać go razem z przepisem. */
@Entity
@Table(name = "recipe_photos")
public class RecipePhoto {

    @Id
    private Long recipeId;

    @Column(nullable = false, length = 60)
    private String contentType;

    /** PostgreSQL: bytea; H2: duży typ binarny. */
    @JdbcTypeCode(SqlTypes.LONG32VARBINARY)
    @Column(nullable = false)
    private byte[] data;

    protected RecipePhoto() {
    }

    public RecipePhoto(Long recipeId, String contentType, byte[] data) {
        this.recipeId = recipeId;
        this.contentType = contentType;
        this.data = data;
    }

    public Long getRecipeId() { return recipeId; }
    public String getContentType() { return contentType; }
    public byte[] getData() { return data; }
    public void update(String contentType, byte[] data) {
        this.contentType = contentType;
        this.data = data;
    }
}
