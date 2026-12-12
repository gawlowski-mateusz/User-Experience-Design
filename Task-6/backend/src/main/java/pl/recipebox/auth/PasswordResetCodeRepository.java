package pl.recipebox.auth;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetCodeRepository extends JpaRepository<PasswordResetCode, Long> {

    Optional<PasswordResetCode> findFirstByUserIdAndUsedFalseOrderByIdDesc(Long userId);

    List<PasswordResetCode> findByUserIdAndUsedFalse(Long userId);
}
