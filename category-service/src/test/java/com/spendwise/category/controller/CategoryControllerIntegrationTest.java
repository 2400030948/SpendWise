package com.spendwise.category.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spendwise.category.dto.CategoryDto;
import com.spendwise.category.security.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Full Spring context, real H2 database, real security filter chain.
// This is the integration test: it proves the JWT filter + controller +
// repository all work together, not just each piece in isolation.
@SpringBootTest
@AutoConfigureMockMvc
class CategoryControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String validToken() {
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .subject("testuser")
                .claim("role", "USER")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 3600000))
                .signWith(key)
                .compact();
    }

    @Test
    void createCategory_withoutToken_isRejected() throws Exception {
        CategoryDto dto = new CategoryDto();
        dto.name = "Food";

        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isForbidden());
    }

    @Test
    void createCategory_withValidToken_succeeds() throws Exception {
        CategoryDto dto = new CategoryDto();
        dto.name = "Utilities";

        mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + validToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Utilities"))
                .andExpect(jsonPath("$.categoryId").exists());
    }

    @Test
    void getAllCategories_withValidToken_returnsList() throws Exception {
        mockMvc.perform(get("/api/categories")
                        .header("Authorization", "Bearer " + validToken()))
                .andExpect(status().isOk());
    }

    @Test
    void getCategoryById_returns404_whenNotFound() throws Exception {
        mockMvc.perform(get("/api/categories/999999")
                        .header("Authorization", "Bearer " + validToken()))
                .andExpect(status().isNotFound());
    }
}
