package com.example.stationery.controller;

import com.example.stationery.model.User;
import com.example.stationery.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/status")
    public Map<String, Object> getAuthStatus() {
        return authService.getAuthStatus();
    }

    @PostMapping("/login")
    public Map<String, String> login() {
        return Map.of("message", "Login successful (demo)", "status", "success");
    }
}
