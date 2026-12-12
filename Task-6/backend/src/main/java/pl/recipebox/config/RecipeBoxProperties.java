package pl.recipebox.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Ustawienia aplikacji z sekcji {@code recipebox} pliku application.yml. */
@ConfigurationProperties(prefix = "recipebox")
public record RecipeBoxProperties(
        Jwt jwt,
        PasswordReset passwordReset,
        Mail mail,
        boolean demoData,
        String demoToday,
        String corsOrigins) {

    public record Jwt(String secret, int validityDays) {
    }

    public record PasswordReset(int codeValidityMinutes, int maxAttempts) {
    }

    public record Mail(String from) {
    }
}
