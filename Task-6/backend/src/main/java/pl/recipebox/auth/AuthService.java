package pl.recipebox.auth;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.recipebox.common.ApiException;
import pl.recipebox.common.TextMatch;
import pl.recipebox.config.RecipeBoxProperties;
import pl.recipebox.user.User;
import pl.recipebox.user.UserRepository;

/** Konto użytkownika (F1, PU5): rejestracja, logowanie i odzyskanie hasła (poprawka R03). */
@Service
@Transactional
public class AuthService {

    public record AuthResponse(String token, String email, String displayName) {
    }

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;
    private final PasswordResetCodeRepository codes;
    private final MailService mail;
    private final RecipeBoxProperties props;

    public AuthService(UserRepository users, PasswordEncoder encoder, TokenService tokens,
                       PasswordResetCodeRepository codes, MailService mail, RecipeBoxProperties props) {
        this.users = users;
        this.encoder = encoder;
        this.tokens = tokens;
        this.codes = codes;
        this.mail = mail;
        this.props = props;
    }

    public AuthResponse register(String email, String password) {
        String e = TextMatch.norm(email);
        if (users.existsByEmailIgnoreCase(e)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Konto z tym adresem już istnieje. Zaloguj się albo użyj innego adresu.", "email");
        }
        User u = users.save(new User(e, encoder.encode(password), displayNameFor(e)));
        return response(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(String email, String password) {
        User u = users.findByEmailIgnoreCase(TextMatch.norm(email))
                .filter(x -> encoder.matches(password, x.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED,
                        "Nieprawidłowy e-mail lub hasło. Sprawdź dane albo użyj „Nie pamiętam hasła”."));
        return response(u);
    }

    /** Wysyła kod, jeśli konto istnieje. Odpowiedź jest zawsze taka sama, aby nie zdradzać, czy adres ma konto. */
    public void forgotPassword(String email) {
        users.findByEmailIgnoreCase(TextMatch.norm(email)).ifPresent(u -> {
            codes.findByUserIdAndUsedFalse(u.getId()).forEach(PasswordResetCode::markUsed);
            String code = String.format("%06d", RANDOM.nextInt(1_000_000));
            int minutes = props.passwordReset().codeValidityMinutes();
            codes.save(new PasswordResetCode(u.getId(), encoder.encode(code),
                    Instant.now().plus(minutes, ChronoUnit.MINUTES)));
            mail.sendResetCode(u.getEmail(), code, minutes);
        });
    }

    /** Licznik błędnych prób musi zostać zapisany mimo zgłoszenia błędu, stąd {@code noRollbackFor}. */
    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse resetPassword(String email, String code, String newPassword) {
        ApiException invalid = new ApiException(HttpStatus.BAD_REQUEST,
                "Kod jest nieprawidłowy albo wygasł. Sprawdź e-mail lub poproś o nowy kod.", "code");
        User u = users.findByEmailIgnoreCase(TextMatch.norm(email)).orElseThrow(() -> invalid);
        PasswordResetCode c = codes.findFirstByUserIdAndUsedFalseOrderByIdDesc(u.getId()).orElseThrow(() -> invalid);
        if (c.getExpiresAt().isBefore(Instant.now()) || c.getAttempts() >= props.passwordReset().maxAttempts()) {
            c.markUsed();
            throw invalid;
        }
        if (!encoder.matches(code.trim(), c.getCodeHash())) {
            c.addAttempt();
            throw invalid;
        }
        c.markUsed();
        u.setPasswordHash(encoder.encode(newPassword));
        return response(u);
    }

    private AuthResponse response(User u) {
        return new AuthResponse(tokens.issue(u), u.getEmail(), u.getDisplayName());
    }

    static String displayNameFor(String email) {
        String name = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
        return name.length() > 60 ? name.substring(0, 60) : name;
    }
}
