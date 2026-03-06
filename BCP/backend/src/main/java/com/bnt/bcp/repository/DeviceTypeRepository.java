package com.bnt.bcp.repository;

import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.DeviceType;

import java.util.List;

@Repository
public interface DeviceTypeRepository extends JpaRepository<DeviceType, Integer> {

    boolean existsByCode(String code);

    @Query("SELECT d FROM DeviceType d WHERE d.deleted = '0'")
    List<DeviceType> findAllActive();

    @Modifying
    @Transactional
    @Query("UPDATE DeviceType d SET d.deleted = '1', d.updatedOn = CURRENT_TIMESTAMP WHERE d.id = :id")
    void softDeleteById(Integer id);
}

