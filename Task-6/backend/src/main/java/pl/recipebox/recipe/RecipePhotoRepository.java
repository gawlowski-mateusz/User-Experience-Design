package pl.recipebox.recipe;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RecipePhotoRepository extends JpaRepository<RecipePhoto, Long> {
}
