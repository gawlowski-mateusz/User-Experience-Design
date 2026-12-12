package pl.recipebox.user;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import pl.recipebox.common.StringListConverter;

/** Konto użytkownika wraz z ustawieniami profilu (W9). */
@Entity
@Table(name = "users")
public class User {

    public enum FontScale { STANDARD, LARGE }

    public enum Theme { SYSTEM, LIGHT, DARK }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    /** Nazwa wyświetlana przy przepisach udostępnionych innym (część adresu przed znakiem @). */
    @Column(nullable = false, length = 64)
    private String displayName;

    /** Pory posiłków widoczne w planie tygodnia (R14). */
    @Convert(converter = StringListConverter.class)
    @Column(nullable = false, length = 200)
    private List<String> mealTypes = new ArrayList<>(List.of("Obiad"));

    /** Czy użytkownik odpowiedział już na pytanie „Które posiłki chcesz planować?” (R14). */
    private boolean mealTypesConfigured;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private FontScale fontScale = FontScale.STANDARD;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Theme theme = Theme.SYSTEM;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected User() {
    }

    public User(String email, String passwordHash, String displayName) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getDisplayName() { return displayName; }
    public List<String> getMealTypes() { return mealTypes; }
    public void setMealTypes(List<String> mealTypes) { this.mealTypes = new ArrayList<>(mealTypes); }
    public boolean isMealTypesConfigured() { return mealTypesConfigured; }
    public void setMealTypesConfigured(boolean mealTypesConfigured) { this.mealTypesConfigured = mealTypesConfigured; }
    public FontScale getFontScale() { return fontScale; }
    public void setFontScale(FontScale fontScale) { this.fontScale = fontScale; }
    public Theme getTheme() { return theme; }
    public void setTheme(Theme theme) { this.theme = theme; }
    public Instant getCreatedAt() { return createdAt; }
}
