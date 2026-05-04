package com.example.stationery.controller;

import com.example.stationery.model.BalanceLog;
import com.example.stationery.service.BalanceService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/balance")
public class BalanceController {

    private final BalanceService balanceService;

    public BalanceController(BalanceService balanceService) {
        this.balanceService = balanceService;
    }

    @GetMapping("/logs")
    public List<BalanceLog> getBalanceLogs() {
        return balanceService.getBalanceLogs();
    }

    @PostMapping("/add")
    public Map<String, String> addBalance() {
        return Map.of("message", "Balance added successfully (demo)", "status", "success");
    }
}
