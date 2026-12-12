package pl.recipebox.plan;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlanRepository extends JpaRepository<PlanEntry, Long> {

    List<PlanEntry> findByUserIdAndDateBetweenOrderByDateAsc(Long userId, LocalDate from, LocalDate to);

    Optional<PlanEntry> findFirstByUserIdAndDateAndMealType(Long userId, LocalDate date, String mealType);
}
