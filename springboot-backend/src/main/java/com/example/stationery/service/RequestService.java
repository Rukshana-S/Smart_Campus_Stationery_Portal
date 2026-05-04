package com.example.stationery.service;

import com.example.stationery.model.Request;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RequestService {

    public List<Request> getRequests() {
        return List.of(
                new Request(1L, 101L, 201L, 2, "pending"),
                new Request(2L, 102L, 202L, 1, "approved"),
                new Request(3L, 103L, 203L, 3, "rejected"));
    }
}
