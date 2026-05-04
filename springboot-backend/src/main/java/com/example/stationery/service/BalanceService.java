package com.example.stationery.service;

import com.example.stationery.model.BalanceLog;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BalanceService {

    public List<BalanceLog> getBalanceLogs() {
        return List.of(
                new BalanceLog(1L, 101L, 150.0, "add"),
                new BalanceLog(2L, 102L, 200.0, "add"),
                new BalanceLog(3L, 103L, 100.0, "add"));
    }
}
