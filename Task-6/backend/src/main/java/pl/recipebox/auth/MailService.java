package pl.recipebox.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import pl.recipebox.config.RecipeBoxProperties;

/**
 * Wysyła kod resetu hasła. Gdy serwer poczty nie jest skonfigurowany (spring.mail.host),
 * kod jest zapisywany w logu – tak działa wersja deweloperska i środowisko testów użyteczności.
 */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final ObjectProvider<JavaMailSender> sender;
    private final RecipeBoxProperties props;

    public MailService(ObjectProvider<JavaMailSender> sender, RecipeBoxProperties props) {
        this.sender = sender;
        this.props = props;
    }

    public void sendResetCode(String email, String code, int validMinutes) {
        String text = "Dzień dobry,\n\n"
                + "Twój kod do ustawienia nowego hasła w RecipeBox: " + code + "\n"
                + "Kod jest ważny " + validMinutes + " minut. Jeśli to nie Ty prosisz o zmianę hasła, zignoruj tę wiadomość.\n\n"
                + "Zespół RecipeBox";
        JavaMailSender mail = sender.getIfAvailable();
        if (mail == null) {
            log.info("[RecipeBox] Kod resetu hasła dla {}: {} (serwer poczty nie jest skonfigurowany)", email, code);
            return;
        }
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(props.mail().from());
        msg.setTo(email);
        msg.setSubject("RecipeBox – kod do zmiany hasła");
        msg.setText(text);
        try {
            mail.send(msg);
        } catch (RuntimeException e) {
            log.warn("Nie udało się wysłać e-maila do {}: {}. Kod: {}", email, e.getMessage(), code);
        }
    }
}
