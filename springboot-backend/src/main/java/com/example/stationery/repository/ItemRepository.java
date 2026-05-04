package com.example.stationery.repository;

import com.example.stationery.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByQuantityLessThanEqual(Integer quantity);
}
