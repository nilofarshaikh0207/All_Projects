package com.bnt.bcp.repository;

import com.bnt.bcp.entity.AcquirerMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AcquirerMappingRepository extends JpaRepository<AcquirerMapping, Integer> {
}
