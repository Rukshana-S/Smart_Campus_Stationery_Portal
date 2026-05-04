package com.example.stationery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Smart Campus Stationery Portal - Spring Boot Demo
 *
 * NOTE: This is a demonstration backend only.
 * The actual production backend uses Node.js + Express + PostgreSQL.
 * This module is completely isolated and does NOT affect the running system.
 *
 * Runs on port 9090 (Node.js backend runs on 5000)
 */
@SpringBootApplication
public class StationeryApplication {

    public static void main(String[] args) {
        SpringApplication.run(StationeryApplication.class, args);
        System.out.println("==============================================");
        System.out.println(" Smart Campus Stationery Portal - Spring Demo");
        System.out.println(" Running on: http://localhost:9090");
        System.out.println(" H2 Console: http://localhost:9090/h2-console");
        System.out.println(" NOTE: Demo only. Not connected to production.");
        System.out.println("==============================================");
    }
}
