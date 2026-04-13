package com.nexus.edge.auth;

import jakarta.validation.constraints.NotBlank;

public class AuthDTOs {

    public record LoginRequest(
            @NotBlank String username,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            String tokenType,
            long expiresIn,
            String username,
            String role
    ) {}

    public record RegisterRequest(
            @NotBlank String username,
            @NotBlank String password,
            @NotBlank String email
    ) {}
}
