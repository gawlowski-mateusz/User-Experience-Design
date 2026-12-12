package pl.recipebox.recipe;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    List<Recipe> findByOwnerIdAndDeletedAtIsNullOrderByCreatedAtDescIdDesc(Long ownerId);

    /** Przepisy, które użytkownik może znaleźć: własne oraz publiczne przepisy innych osób. */
    @Query("select r from Recipe r join fetch r.owner where r.deletedAt is null "
            + "and (r.owner.id = :uid or r.visibility = pl.recipebox.recipe.Visibility.PUBLIC)")
    List<Recipe> findSearchable(@Param("uid") Long userId);

    Optional<Recipe> findFirstByOwnerIdAndCopiedFromRecipeIdAndDeletedAtIsNull(Long ownerId, Long copiedFromRecipeId);

    List<Recipe> findByOwnerIdAndCopiedFromRecipeIdInAndDeletedAtIsNull(Long ownerId, Collection<Long> sourceIds);
}
