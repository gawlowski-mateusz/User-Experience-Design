package pl.recipebox.auth;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import pl.recipebox.config.RecipeBoxProperties;
import pl.recipebox.user.User;

/** Wydaje tokeny JWT. Aplikacja zapisuje token w expo-secure-store, więc użytkownik nie loguje się przy każdym uruchomieniu. */
@Service
public class TokenService {

    private final JwtEncoder encoder;
    private final RecipeBoxProperties props;

    public TokenService(JwtEncoder encoder, RecipeBoxProperties props) {
        this.encoder = encoder;
        this.props = props;
    }

    public String issue(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("recipebox")
                .issuedAt(now)
                .expiresAt(now.plus(props.jwt().validityDays(), ChronoUnit.DAYS))
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
