package pl.recipebox.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    static final String EMAIL_MSG = "Wpisz adres e-mail, np. jan@poczta.pl.";
    static final String PASSWORD_LEN_MSG = "Hasło musi mieć co najmniej 8 znaków.";
    static final String PASSWORD_DIGIT_MSG = "Hasło musi zawierać co najmniej jedną cyfrę.";

    public record RegisterRequest(
            @NotBlank(message = EMAIL_MSG) @Email(message = EMAIL_MSG) @Size(max = 254) String email,
            @NotBlank(message = PASSWORD_LEN_MSG) @Size(min = 8, max = 100, message = PASSWORD_LEN_MSG)
            @Pattern(regexp = ".*\\d.*", message = PASSWORD_DIGIT_MSG) String password) {
    }

    public record LoginRequest(@NotBlank(message = EMAIL_MSG) String email,
                               @NotBlank(message = "Wpisz hasło.") String password) {
    }

    public record ForgotRequest(@NotBlank(message = EMAIL_MSG) @Email(message = EMAIL_MSG) String email) {
    }

    public record ResetRequest(
            @NotBlank(message = EMAIL_MSG) @Email(message = EMAIL_MSG) String email,
            @NotBlank(message = "Wpisz kod z e-maila.") @Pattern(regexp = "\\s*\\d{6}\\s*", message = "Kod ma 6 cyfr.") String code,
            @NotBlank(message = PASSWORD_LEN_MSG) @Size(min = 8, max = 100, message = PASSWORD_LEN_MSG)
            @Pattern(regexp = ".*\\d.*", message = PASSWORD_DIGIT_MSG) String newPassword) {
    }

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthService.AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req.email(), req.password());
    }

    @PostMapping("/login")
    public AuthService.AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req.email(), req.password());
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgot(@Valid @RequestBody ForgotRequest req) {
        auth.forgotPassword(req.email());
        return Map.of("message", "Jeśli konto z tym adresem istnieje, wysłaliśmy na nie 6-cyfrowy kod. Kod jest ważny 30 minut.");
    }

    @PostMapping("/reset-password")
    public AuthService.AuthResponse reset(@Valid @RequestBody ResetRequest req) {
        return auth.resetPassword(req.email(), req.code(), req.newPassword());
    }
}
