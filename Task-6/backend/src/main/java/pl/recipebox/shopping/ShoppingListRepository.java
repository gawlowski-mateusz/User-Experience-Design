package pl.recipebox.shopping;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShoppingListRepository extends JpaRepository<ShoppingList, Long> {

    Optional<ShoppingList> findByUserId(Long userId);
}
