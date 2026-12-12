package pl.recipebox.user;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import pl.recipebox.common.ApiException;

/** Odczytuje zalogowanego użytkownika z tokenu JWT (pole „sub” = id użytkownika). */
@Component
public class CurrentUser {

    private final UserRepository users;

    public CurrentUser(UserRepository users) {
        this.users = users;
    }

    public Long id() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Zaloguj się ponownie.");
        }
        return Long.valueOf(jwt.getSubject());
    }

    public User get() {
        return users.findById(id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Konto nie istnieje. Zaloguj się ponownie."));
    }
}
