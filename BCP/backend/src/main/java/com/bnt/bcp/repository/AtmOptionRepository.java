package com.bnt.bcp.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.bcp.entity.AtmOptionEntity;

public interface AtmOptionRepository extends JpaRepository<AtmOptionEntity, Integer> {

    AtmOptionEntity findByMerchantId(int id);
}
