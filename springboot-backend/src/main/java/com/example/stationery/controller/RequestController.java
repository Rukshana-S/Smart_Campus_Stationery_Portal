package com.example.stationery.controller;

import com.example.stationery.model.Request;
import com.example.stationery.service.RequestService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @GetMapping
    public List<Request> getRequests() {
        return requestService.getRequests();
    }

    @PostMapping
    public Map<String, String> createRequest() {
        return Map.of("message", "Request submitted successfully (demo)", "status", "success");
    }
}
