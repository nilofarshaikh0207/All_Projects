package com.bnt.bcp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.Region;

import java.util.List;

@Repository
public interface RegionRepository extends JpaRepository<Region, Integer> {
    boolean existsByName(String name);
    List<Region> findByDeleted(Character deleted);
}
