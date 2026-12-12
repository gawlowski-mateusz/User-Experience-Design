package pl.recipebox;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class RecipeBoxApplication {

    public static void main(String[] args) {
        SpringApplication.run(RecipeBoxApplication.class, args);
    }
}
