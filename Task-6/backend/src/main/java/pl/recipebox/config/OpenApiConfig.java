package pl.recipebox.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/** Dokumentacja API (Swagger UI pod adresem /swagger-ui.html). */
@Configuration
@OpenAPIDefinition(
        info = @Info(title = "RecipeBox API", version = "1.0",
                description = "Konta, książka przepisów, przepisy od innych, plan tygodnia i lista zakupów"),
        security = @SecurityRequirement(name = "bearer"))
@SecurityScheme(name = "bearer", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
