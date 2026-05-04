package com.example.stationery.service;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AnalyticsService {

    public Map<String, Object> getAnalyticsDashboard() {
        return Map.of(
                "totalUsers", 120,
                "totalRequests", 78,
                "totalTransactions", 65,
                "pendingRequests", 12);
    }
}
