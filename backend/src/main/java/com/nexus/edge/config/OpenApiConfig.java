package com.nexus.edge.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI nexusEdgeOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Nexus Edge — Task Offloader API")
                        .description("""
                            REST API for the Nexus Edge Distributed Edge Computing Task Offloader.
                            
                            Features:
                            - **Edge Node Management** – Register, monitor, and manage edge compute nodes
                            - **Task Offloading** – Submit tasks for GWO-based offloading decisions
                            - **Real-Time Metrics** – WebSocket STOMP at `/ws` for live node telemetry
                            - **JWT Auth** – Obtain a Bearer token via `POST /api/auth/login`
                            """)
                        .version("1.0.0-SNAPSHOT")
                        .contact(new Contact()
                                .name("Nexus Edge Team")
                                .email("admin@nexus-edge.io"))
                        .license(new License().name("MIT").url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local Development"),
                        new Server().url("https://api.nexus-edge.io").description("Production")
                ))
                .addSecurityItem(new SecurityRequirement().addList("BearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("BearerAuth", new SecurityScheme()
                                .name("BearerAuth")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT token from POST /api/auth/login")));
    }
}
