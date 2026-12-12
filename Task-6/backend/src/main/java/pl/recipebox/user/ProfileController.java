package pl.recipebox.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pl.recipebox.common.ApiException;
import pl.recipebox.plan.MealTypes;

/** Profil (W9): pory posiłków w planie, wielkość liter, motyw. */
@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    public record ProfileDto(String email, String displayName, List<String> mealTypes, boolean mealTypesConfigured,
                             User.FontScale fontScale, User.Theme theme) {
        static ProfileDto of(User u) {
            return new ProfileDto(u.getEmail(), u.getDisplayName(), u.getMealTypes(), u.isMealTypesConfigured(),
                    u.getFontScale(), u.getTheme());
        }
    }

    public record ProfileUpdate(@Size(min = 1, message = "Zostaw co najmniej jeden posiłek.") List<String> mealTypes,
                                Boolean mealTypesConfigured, User.FontScale fontScale, User.Theme theme) {
    }

    private final CurrentUser currentUser;

    public ProfileController(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ProfileDto get() {
        return ProfileDto.of(currentUser.get());
    }

    @PutMapping
    @Transactional
    public ProfileDto update(@Valid @RequestBody ProfileUpdate req) {
        User u = currentUser.get();
        if (req.mealTypes() != null) {
            for (String m : req.mealTypes()) {
                if (!MealTypes.ALL.contains(m)) {
                    throw ApiException.badRequest("Nieznana pora posiłku: " + m);
                }
            }
            u.setMealTypes(MealTypes.ALL.stream().filter(req.mealTypes()::contains).toList());
        }
        if (req.mealTypesConfigured() != null) u.setMealTypesConfigured(req.mealTypesConfigured());
        if (req.fontScale() != null) u.setFontScale(req.fontScale());
        if (req.theme() != null) u.setTheme(req.theme());
        return ProfileDto.of(u);
    }
}
