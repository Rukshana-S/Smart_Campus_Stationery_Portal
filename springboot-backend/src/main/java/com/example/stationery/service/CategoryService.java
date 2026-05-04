package com.example.stationery.service;

import com.example.stationery.model.Category;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    public List<Category> getCategories() {
        return List.of(
                new Category(1L, "Pens", "Writing instruments"),
                new Category(2L, "Notebooks", "Note-taking supplies"),
                new Category(3L, "Accessories", "Stationery accessories"));
    }
}
