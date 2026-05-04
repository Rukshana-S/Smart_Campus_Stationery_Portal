package com.example.stationery.controller;

import com.example.stationery.service.AnalyticsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getAnalyticsDashboard() {
        return analyticsService.getAnalyticsDashboard();
    }

    @PostMapping("/report")
    public Map<String, String> createAnalyticsReport() {
        return Map.of("message", "Analytics report created successfully", "status", "demo");
    }
}
