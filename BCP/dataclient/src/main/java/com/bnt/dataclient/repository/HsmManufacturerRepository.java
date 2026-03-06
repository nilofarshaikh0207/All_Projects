package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.dataclient.entity.HsmManufacturer;

@Repository
public interface HsmManufacturerRepository extends JpaRepository<HsmManufacturer, Integer> {
}
