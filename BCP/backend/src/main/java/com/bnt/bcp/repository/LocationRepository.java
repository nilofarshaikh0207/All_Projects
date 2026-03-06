package com.bnt.bcp.repository;

import com.bnt.bcp.entity.Location;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LocationRepository extends JpaRepository<Location, Integer> {
    
    @Query("SELECT l FROM Location l WHERE l.merchant.id = :merchantId")
    List<Location> findByMerchantId(@Param("merchantId") Integer merchantId);

    @Transactional
    @Modifying
    @Query("UPDATE Location l SET l.deleted = '1' WHERE l.id = :id")
    void softDeleteById(@Param("id") Integer id);

}