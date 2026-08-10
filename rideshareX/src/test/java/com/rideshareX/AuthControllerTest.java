package com.rideshareX;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rideshareX.dto.AuthDto.*;
import com.rideshareX.entity.User;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    private static final String RIDER_EMAIL = "rider@test.com";
    private static final String RIDER_PASS = "password123";

    @Test
    @Order(1)
    public void testRegisterRider_Success() throws Exception {
        RegisterRequest req = RegisterRequest.builder()
            .name("Test Rider")
            .email(RIDER_EMAIL)
            .password(RIDER_PASS)
            .phone("9876543210")
            .role(User.Role.RIDER)
            .build();

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.token").isNotEmpty())
            .andExpect(jsonPath("$.data.role").value("RIDER"));
    }

    @Test
    @Order(2)
    public void testRegisterDuplicateEmail_Fail() throws Exception {
        RegisterRequest req = RegisterRequest.builder()
            .name("Another User")
            .email(RIDER_EMAIL) // duplicate
            .password(RIDER_PASS)
            .phone("9999999999")
            .role(User.Role.RIDER)
            .build();

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @Order(3)
    public void testLogin_Success() throws Exception {
        LoginRequest req = new LoginRequest(RIDER_EMAIL, RIDER_PASS);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.token").isNotEmpty());
    }

    @Test
    @Order(4)
    public void testLogin_WrongPassword() throws Exception {
        LoginRequest req = new LoginRequest(RIDER_EMAIL, "wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @Order(5)
    public void testRegister_InvalidPhone() throws Exception {
        RegisterRequest req = RegisterRequest.builder()
            .name("Test User")
            .email("invalid@test.com")
            .password("pass123")
            .phone("123") // invalid
            .role(User.Role.RIDER)
            .build();

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.data.phone").isNotEmpty());
    }
}
