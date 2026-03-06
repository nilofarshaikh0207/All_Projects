package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.Region;

public interface RegionRepository extends JpaRepository<Region,Integer> {
}
