package pl.recipebox.plan;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pl.recipebox.user.CurrentUser;

@RestController
@RequestMapping("/api/plan")
public class PlanController {

    public record AddRequest(@NotNull(message = "Wybierz dzień.") LocalDate date,
                             @NotBlank(message = "Wybierz posiłek.") String mealType,
                             @NotNull(message = "Wybierz przepis.") Long recipeId) {
    }

    public record UpdateRequest(LocalDate date, String mealType, Long recipeId) {
    }

    private final PlanService service;
    private final CurrentUser currentUser;

    public PlanController(PlanService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<PlanService.PlanEntryDto> list(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.list(currentUser.id(), from, to);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlanService.AddResult add(@Valid @RequestBody AddRequest req) {
        return service.add(currentUser.id(), req.date(), req.mealType(), req.recipeId());
    }

    @PutMapping("/{id}")
    public PlanService.MoveResult update(@PathVariable Long id, @RequestBody UpdateRequest req) {
        return service.update(currentUser.id(), id, req.date(), req.mealType(), req.recipeId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(currentUser.id(), id);
    }
}
