package com.spendwise.auth.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public static class RegisterRequest {
        @NotBlank
        public String username;
        @NotBlank
        public String password;
        public String role = "USER";
    }

    public static class LoginRequest {
        @NotBlank
        public String username;
        @NotBlank
        public String password;
    }

    public static class AuthResponse {
        public String token;
        public String username;
        public String role;

        public AuthResponse(String token, String username, String role) {
            this.token = token;
            this.username = username;
            this.role = role;
        }
    }
}
