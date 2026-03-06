package com.bnt.bcp.repository;

import com.bnt.bcp.entity.LocationAtm;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LocationAtmRepository extends JpaRepository<LocationAtm, Integer> {
    
    Optional<LocationAtm> findByLocationId(Integer locationId);

    @Transactional
    @Modifying
    @Query("UPDATE LocationAtm la SET la.deleted = '1' WHERE la.id = :id")
    void softDeleteById(Integer id);
}