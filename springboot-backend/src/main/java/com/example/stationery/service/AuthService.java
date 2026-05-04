package com.example.stationery.service;

import com.example.stationery.model.User;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthService {

    public Map<String, Object> getAuthStatus() {
        User demoUser = new User(1L, "Demo Student", "student@example.com", "password", "student", "Computer Science",
                250.0);
        return Map.of(
                "authenticated", true,
                "user", demoUser,
                "message", "Demo user session active");
    }
}
