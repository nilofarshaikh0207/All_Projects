package com.bnt.bcp.repository;

import com.bnt.bcp.entity.Device;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.DeviceType;

import java.util.List;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Integer> {

    boolean existsByCode(String code);

    @Query("SELECT d FROM Device d WHERE d.deleted = '0'")
    List<Device> findAllActive();

    @Modifying
    @Transactional
    @Query("UPDATE Device d SET d.deleted = '1', d.updatedOn = CURRENT_TIMESTAMP WHERE d.id = :id")
    void softDeleteById(Integer id);
}
