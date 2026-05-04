package com.example.stationery.service;

import com.example.stationery.model.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    public List<User> getUsers() {
        return List.of(
                new User(101L, "Alice Student", "alice@example.com", "password", "student", "Science", 125.0),
                new User(102L, "Bob Admin", "bob@example.com", "password", "stationeryAdmin", "Administration", 0.0),
                new User(103L, "Carol Amenity", "carol@example.com", "password", "amenityAdmin", "Facilities", 0.0));
    }
}
