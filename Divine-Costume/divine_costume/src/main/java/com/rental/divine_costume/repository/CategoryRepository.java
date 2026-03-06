package com.rental.divine_costume.repository;

import com.rental.divine_costume.entity.items.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByCategoryNameIgnoreCase(String categoryName);

    Page<Category> findAllByIsDeletedFalse(Pageable pageable);

    List<Category> findAllByOrderByIdDesc(); //no longer

    List<Category> findAllByIsActiveTrueAndIsDeletedFalseOrderByIdDesc();
    List<Category> findAllByIsActiveTrueAndIsDeletedFalse();

    Long countByIsActiveTrueAndIsDeletedFalse();
}
